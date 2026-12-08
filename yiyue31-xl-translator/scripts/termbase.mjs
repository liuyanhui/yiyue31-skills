// termbase.mjs — xl-translator 术语一致性的地基模块（术语表 / 裁定台账 / 精选表解析 + 形态归一 + sha 锚 / 原子写
//                + 术语候选提取 / 候选件渲染）
//
// 依赖纪律（D1 / S1）：import 只允许 node:fs、node:path、node:crypto、node:url、./cli-guard.mjs。
// 为什么：handoff.mjs 已 import status.mjs，本模块若反向 import status / handoff / verify-mech /
// final-gate 即成环——所有 import 方只能指向本模块，方向单一。
//
// 单一事实源（D2）：parseGlossary / enVariants 自 handoff.mjs 迁入，parseLedger / parseSpecialPhrases
// 自 final-gate.mjs 迁入；原处改为再导出，调用方与测试的 import 路径不动。迁入函数对同一输入输出
// 不变；parseGlossary 只在表头识别上变（字面比对 → 结构化识别，S2）。
//
// 确定性：产物无时间戳（sha 锚是内容派生），同输入重跑字节相同（M5 同款纪律）。
// CLI：node termbase.mjs <workdir> --verb candidates [--json]（S7；文末）；被 import 时零副作用。

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { symlinkCliGuard } from "./cli-guard.mjs";

// ---------- 小工具：sha 锚 + 原子写 ----------

// 内容派生的 12 位 sha1 锚（与 handoff / final-gate / status 的 sha12 同算法）——产物靠它锚定源内容，不用时间戳
export function sha12(s) {
  return crypto.createHash("sha1").update(s, "utf-8").digest("hex").slice(0, 12);
}

// 原子写：先写 <file>.tmp 再 rename 覆盖——任一中断时刻目标文件要么旧内容要么新内容，不产生撕裂件。
// 与 status.mjs 的 writeAtomic 同义但各自自带：本模块不得 import status.mjs（D1）。
// 写失败时清掉半截 .tmp 再抛：产物目录里不留易被误认成品的残件。
export function writeAtomic(file, data) {
  const tmp = `${file}.tmp`;
  try {
    fs.writeFileSync(tmp, data, "utf-8");
  } catch (e) {
    try { fs.rmSync(tmp, { force: true }); } catch { /* 清理 best-effort，不遮蔽原始错误 */ }
    throw e;
  }
  fs.renameSync(tmp, file);
}

// ---------- glossary 解析（表格式 `| English | Translation | Context |`；S2） ----------

// 表格行（以 `|` 开头）的首列去空白；非表格行返回 null
function firstCell(line) {
  return line.startsWith("|") ? line.split("|")[1].trim() : null;
}

// 分隔行：首列去空白后只含 `-` 与 `:`（`|---|`、`| :---: |`）
const SEPARATOR_RE = /^[-:]+$/;
// 无分隔行时，第一表格行的首列字面命中即视为表头
const HEADER_WORD_RE = /english|term|英文|术语/i;

// 表头识别走结构而非字面：字面比对会把表头解析成幻影条目 `English :: Translation` 并带进投影。
//   有分隔行：第一条分隔行及其之上的表格行全是表头；
//   无分隔行：仅第一表格行按首列字面判，其余照常。
// 其余现行为保留：[KEEP] 条目跳过（归 keep-list 硬判）；第二列按 `/` 拆主译名与别名；首列或次列为空的行跳过。
export function parseGlossary(text) {
  const lines = String(text ?? "").split(/\r?\n/);
  const rows = lines.flatMap((line, i) => {
    const cell = firstCell(line);
    return cell === null ? [] : [{ i, cell }];
  });
  let headerEnd = -1; // ≤ 此下标的行不入条目（表头之上的非表格行本就不成条目，一并跳过无差别）
  const sep = rows.find((r) => SEPARATOR_RE.test(r.cell));
  if (sep) headerEnd = sep.i;
  else if (rows.length && HEADER_WORD_RE.test(rows[0].cell)) headerEnd = rows[0].i;

  const out = [];
  for (const line of lines.slice(headerEnd + 1)) {
    const m = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/);
    if (!m || m[1].startsWith("-")) continue; // 非表格行 / 数据区内再出现的分隔行（多表并列）
    const en = m[1].trim();
    const zhRaw = m[2].trim();
    if (!en || !zhRaw || /^\[KEEP\]$/i.test(zhRaw)) continue; // [KEEP] 归 keep-list 硬判
    const parts = zhRaw.split("/").map((s) => s.trim()).filter(Boolean);
    out.push({ en, zh: parts[0], aliases: parts.slice(1) });
  }
  return out;
}

// ---------- 形态归一 ----------

// 大小写/单复数归一变体（R8-b）：term / term+s / term+es / 末尾 y→ies（全部小写——供原文扫描的词边界匹配）
export function enVariants(en) {
  const t = en.toLowerCase();
  const vs = new Set([t]);
  if (/y$/.test(t)) vs.add(t.slice(0, -1) + "ies");
  else if (/(?:[sxz]|ch|sh)$/.test(t)) vs.add(t + "es");
  else vs.add(t + "s");
  return [...vs];
}

// 大小写保持的表面形态变体（S10：keep-list 条目在译文正文是否保留）：term 本身、复数形（词尾 y → ies；
// s/x/z/ch/sh 结尾加 es；其余加 s）、单数形（小写 s 结尾且前一字符不是 s/i/u 时去 s）。去重。
// 为什么不归一小写：keep-list 条目（如 `IDs`）与译文比的是原样大小写形态。
export function surfaceVariants(term) {
  const t = String(term ?? "");
  const vs = new Set([t]);
  if (/y$/i.test(t)) vs.add(t.slice(0, -1) + "ies");
  else if (/(?:[sxz]|ch|sh)$/i.test(t)) vs.add(t + "es");
  else vs.add(t + "s");
  // 单数形：长度 ≥ 2 保证去 s 后非空（空串变体会匹配一切）
  if (t.length >= 2 && t.endsWith("s") && !/[siu]/i.test(t[t.length - 2])) vs.add(t.slice(0, -1));
  return [...vs];
}

// 括注归一键（S9 括注重复判定）：小写后，以 s 结尾、前一字符不是 s/i/u、长度 >3 时去词尾 s——
// 让 «agent» 与 «Agents» 同判（D6）。长度门槛挡住 bus / gas 这类本身以 s 结尾的短词。
export function annoKey(s) {
  const t = String(s ?? "").toLowerCase();
  if (t.length > 3 && t.endsWith("s") && !/[siu]/.test(t[t.length - 2])) return t.slice(0, -1);
  return t;
}

// ---------- 结构化解析（M1c 冻结契约；自 final-gate.mjs 迁入，原处再导出） ----------

// 裁定台账行 `- «english» → 保留|删除`（→ 与 -> 均认）；keep / drop 是集合——相同的行被折叠
export function parseLedger(text) {
  const keep = new Set();
  const drop = new Set();
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^-\s*«(.+?)»\s*(?:→|->)\s*(保留|删除)/);
    if (m) (m[2] === "保留" ? keep : drop).add(m[1].trim());
  }
  return { keep, drop };
}

// 精选表 `<英文原句> :: <既定中文>`（# 注释 / 空行忽略——R23 M1b 冻结）
export function parseSpecialPhrases(text) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("::");
    if (i > 0) out.push({ en: t.slice(0, i).trim(), zh: t.slice(i + 2).trim() });
  }
  return out;
}

// ---------- 术语候选提取（术语一致性批 A；S3 / S4 / S7 的 candidates 部分） ----------
//
// 为什么：长文正文首次出现的专有名词要由评审者逐条决定落位（glossary / keep-list / ignored），前提是
// 先有一份可复现的候选清单。生成（candidates，写盘）与判定（coverage，只读；TC-A-03）是两个动词（D3）
// ——本节只管生成。

// 停用表（初稿全文；终稿由 TC-A-04 标定后只增删；按候选原样匹配）。
// 停用词若在文档里另作专名（如姓氏 May），标定时人工补登，不改表。
export const STOP = new Set([
  // 月份
  "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December",
  // 月份缩写
  "Jan", "Feb", "Mar", "Apr", "Jun", "Jul", "Aug", "Sep", "Sept", "Oct", "Nov", "Dec",
  // 星期
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
  // 国名、地区、族名
  "Africa", "African", "America", "American", "Americans", "Asia", "Asian", "Britain", "British", "California", "China",
  "Chinese", "England", "English", "Europe", "European", "France", "French", "Germany", "German", "India", "Indian",
  "Italy", "Italian", "Japan", "Japanese", "Korea", "Korean", "Middle", "East", "Russia", "Russian", "Spain", "Spanish",
  "Taiwan", "Taiwanese", "Texas", "Washington", "United", "States",
  // 全大写常用词
  "AI", "OK",
]);

// 候选视图：剥机械结构 + 分离标题行 → { body, headings }（headings 是剥过机械结构的标题行数组）。
// 导出供 TC-A-05（终检重推导）与 TC-A-08（原文出现次数）复用——避免出现第三份正则拷贝。
// 剥离正则抄自 verify-mech.mjs stripMechanical 的 :220-235（围栏 :220、行内代码 :222、URL :223、
// 裸域名 :227、HTML 标签 :234）——termbase 不得 import verify-mech（D1，否则成环），两处须保持一致：
// 改其一必须同改另一。每项替换为空格而非空串：防止拼接出新的伪相邻。
// 只剥 S3 列出的这五步；stripMechanical 另有的 SVG / 链接定义行 / 括注 / keep-list 条目不在此剥。
// 标题行（^#{1,6}\s 起）单独存放：不产生候选（D13——只在标题里出现的专名归标题树预译与 consistency ④ 管）。
export function candidateView(text) {
  let s = String(text ?? "");
  s = s.replace(/```[^\n`]*\n?[\s\S]*?```/g, " ").replace(/~~~[^\n~]*\n?[\s\S]*?~~~/g, " ");
  s = s.replace(/`[^`\n]+`/g, " ");
  s = s.replace(/https?:\/\/[^\s)"'`，。、）]+/g, " ");
  s = s.replace(/(?<![A-Za-z0-9.-])((?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,})(\/[^\s)"'`，。、）]*)?/g, " ");
  s = s.replace(/<\/?[a-zA-Z][^>]*>/g, " ");
  const headings = [];
  const body = [];
  for (const line of s.split("\n")) (/^#{1,6}\s/.test(line) ? headings : body).push(line);
  return { body: body.join("\n"), headings };
}

// 三类规则（初稿；终稿由 TC-A-04 标定定）。三类形状互斥：一个词只有一种类别。
const CAMEL_RE = /(?<![A-Za-z0-9])[A-Z][a-z0-9]+(?:[A-Z][A-Za-z0-9]*)+(?![A-Za-z0-9])/g; // 内部含大写的鸟形词
const CAPS_RE = /(?<![A-Za-z0-9])[A-Z]{2,}(?![A-Za-z0-9])/g; // 全大写缩写，两个字母起
const MEDIAL_RE = /(?<![A-Za-z])[A-Z][a-z]{2,}(?![A-Za-z-])/g; // 句中大写词——只看正文、逐行
// medial 命中处左侧文本（右去空白）为空 → 行首，跳过；左端字符落在此集合 → 句首、列表标记后、
// 表格单元首、引用首，跳过。为什么：行首 / 句首的大写词绝大多数是普通词（The、This），不是专名。
const MEDIAL_SKIP_LEFT_RE = /[.!?…:;(\["“‘'*|>/\-—–]/;

// 候选提取（S3）：chunks = [{ nn, text }]（约定按 nn 升序；此处再排一次，firstNn 不依赖调用方）→
// { candidates: [{ term, count, firstNn, kind }] }，按 term 码位序。
//   count：该候选（原样、整词——字母数字为边界）在全部 chunk 的正文视图 + 标题行里的出现次数（D13）。
//          只在正文产生候选，计数不看位置——行首 / 句首 / 标题里的那次都算出现。
//   firstNn：首次出现（正文或标题）的 chunk 号。
export function extractTermCandidates(chunks) {
  const views = (Array.isArray(chunks) ? chunks : [])
    .map((c) => ({ nn: Number(c.nn), ...candidateView(c.text) }))
    .sort((a, b) => a.nn - b.nn);

  const kinds = new Map(); // term → kind（首个命中的规则）
  for (const v of views) {
    for (const m of v.body.matchAll(CAMEL_RE)) if (!kinds.has(m[0])) kinds.set(m[0], "camel");
    for (const m of v.body.matchAll(CAPS_RE)) if (!kinds.has(m[0])) kinds.set(m[0], "caps");
    for (const line of v.body.split("\n")) {
      for (const m of line.matchAll(MEDIAL_RE)) {
        const left = line.slice(0, m.index).trimEnd();
        if (!left || MEDIAL_SKIP_LEFT_RE.test(left[left.length - 1])) continue;
        if (!kinds.has(m[0])) kinds.set(m[0], "medial");
      }
    }
  }

  const candidates = [];
  for (const [term, kind] of kinds) {
    if (STOP.has(term)) continue;
    const re = new RegExp(`(?<![A-Za-z0-9])${term}(?![A-Za-z0-9])`, "g"); // 候选只含 [A-Za-z0-9]，无需转义
    let count = 0;
    let firstNn = null;
    for (const v of views) {
      const n = (v.body.match(re) ?? []).length + (v.headings.join("\n").match(re) ?? []).length;
      if (n > 0 && firstNn === null) firstNn = v.nn;
      count += n;
    }
    candidates.push({ term, count, firstNn, kind });
  }
  // 码位序：候选全是 ASCII，UTF-16 码元序即码位序
  candidates.sort((a, b) => (a.term < b.term ? -1 : a.term > b.term ? 1 : 0));
  return { candidates };
}

// 候选件（S4 冻结格式）：列出全部候选（不限频次）；首现 chunk 两位补零。
// 终检（TC-A-05）拿落盘件与本函数的重渲染结果做字节比较——本函数是唯一渲染口径。
export function renderCandidates(candidates, { originalSha, chunkCount } = {}) {
  const head = [
    "# 机器生成（termbase.mjs）——勿手改；重跑覆盖",
    `# 源锚：原文 sha ${originalSha}｜chunk ${chunkCount} 个｜候选 ${candidates.length} 个`,
    "| 候选 | 频次 | 首现 chunk | 类别 |",
    "|---|---|---|---|",
  ];
  const rows = candidates.map((c) => `| ${c.term} | ${c.count} | ${String(c.firstNn).padStart(2, "0")} | ${c.kind} |`);
  return [...head, ...rows, ""].join("\n");
}

// ---------- CLI（S7） ----------
//
// node termbase.mjs <workdir> --verb candidates [--json]
// 目录自读，不经 scanWorkdir（D1：不得 import status.mjs）。

// 工作目录自读：original-<title>.md 定 title 与源锚；chunks/ 下文件名匹配 chunk-(\d{2,3})X?- 的按 NN 排序
// （带 X 的是超限原子块，segment.mjs:18）。出错返回 { errors }，否则 { title, originalFile, originalSha, chunks }。
function readWorkdir(dir) {
  if (!fs.existsSync(dir)) return { errors: ["缺 original-<title>.md（未初始化的工作目录？）"] };
  const original = fs.readdirSync(dir).find((f) => /^original-.*\.md$/.test(f));
  if (!original) return { errors: ["缺 original-<title>.md（未初始化的工作目录？）"] };
  const originalFile = path.join(dir, original);
  // 源锚与 status.mjs 的 fileSha（:71）同算法同值：sha12(readFileSync(p, "utf-8"))。为什么：终检手里只有
  // inv.originalSha，它重渲染后与落盘件做字节比较——两处必须逐字相等。
  const originalSha = sha12(fs.readFileSync(originalFile, "utf-8"));
  const cdir = path.join(dir, "chunks");
  const names = fs.existsSync(cdir) ? fs.readdirSync(cdir) : [];
  const chunks = names
    .map((f) => ({ f, m: f.match(/^chunk-(\d{2,3})X?-/) }))
    .filter((x) => x.m)
    .sort((a, b) => Number(a.m[1]) - Number(b.m[1]))
    .map((x) => ({ nn: Number(x.m[1]), text: fs.readFileSync(path.join(cdir, x.f), "utf-8") }));
  if (!chunks.length) return { errors: ["chunks/ 下无 chunk-<NN[X]>-<slug>.md（Step 1 未跑？）"] };
  return { title: original.replace(/^original-(.*)\.md$/, "$1"), originalFile, originalSha, chunks };
}

// candidates 动词：生成候选件 termbase/candidates-<title>.md（先建目录，再 writeAtomic 原子写）
function runCandidates(dir) {
  const w = readWorkdir(dir);
  if (w.errors) return { exitCode: 2, errors: w.errors };
  const { candidates } = extractTermCandidates(w.chunks);
  const outPath = path.join(dir, "termbase", `candidates-${w.title}.md`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  writeAtomic(outPath, renderCandidates(candidates, { originalSha: w.originalSha, chunkCount: w.chunks.length }));
  return { exitCode: 0, candidates, outPath, chunkCount: w.chunks.length };
}

function parseArgs(argv) {
  const pos = [];
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--verb") opts.verb = argv[++i];
    else if (a === "--json") opts.json = true;
    else if (a === "--help" || a === "-h") opts.help = true;
    else pos.push(a);
  }
  return { pos, opts };
}

const __help = `termbase.mjs — 术语一致性地基模块 + 候选件生成（术语一致性批 A）

用法:
  node termbase.mjs <workdir> --verb candidates [--json]

动词:
  candidates   从 chunks/ 原文抽术语候选（camel / caps / medial 三类，停用表过滤），计频次与首现 chunk，
               写 termbase/candidates-<title>.md（幂等重生成：同输入字节相同、无时间戳）。
               目录自读：original-<title>.md 定 title；chunks/ 下 chunk-<NN[X]>-<slug>.md 按 NN 排序。

--json: { candidates, outPath }（出错时 { exitCode, errors }）

退出码: 0 正常 / 1 用法错（缺 --verb、未知动词）/ 2 工作目录异常（缺 original-<title>.md 或 chunks/ 无 chunk）/
       4 symlink 调用防呆（S3⑤）`;

// S3⑤ symlink 调用防呆：经 symlink 调用（argv[1] ≠ realpath）时 CLI 守卫将静默失配——前置拦截
{ const g = symlinkCliGuard(process.argv[1]); if (g) { console.error(g.msg); process.exit(4); } }
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const { pos, opts } = parseArgs(process.argv.slice(2));
  if (opts.help || pos.length < 1) {
    console.log(__help);
    process.exit(pos.length < 1 && !opts.help ? 1 : 0);
  }
  if (!opts.verb) { console.error("❌ 缺 --verb（candidates）"); process.exit(1); }
  if (opts.verb !== "candidates") { console.error(`❌ 未知动词：${opts.verb}`); process.exit(1); }
  const workdir = path.resolve(pos[0]);
  const r = runCandidates(workdir);
  if (opts.json) {
    console.log(JSON.stringify(r.exitCode === 0 ? { candidates: r.candidates, outPath: r.outPath } : { exitCode: r.exitCode, errors: r.errors }, null, 2));
  } else if (r.exitCode === 0) {
    console.log(`✅ 候选件已写入 ${path.relative(workdir, r.outPath)}（chunk ${r.chunkCount} 个｜候选 ${r.candidates.length} 个）`);
  } else for (const e of r.errors) console.error(`❌ ${e}`);
  process.exit(r.exitCode);
}
