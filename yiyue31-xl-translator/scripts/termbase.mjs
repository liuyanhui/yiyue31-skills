// termbase.mjs — xl-translator 术语一致性的地基模块（术语表 / 裁定台账 / 精选表解析 + 形态归一 + sha 锚 / 原子写
//                + 术语候选提取（名字跨度）/ 候选件渲染 + 登记表读取 / 覆盖判定（含语境内的词级包含）+ 括注匹配 / 粗体标签段上的括注定位（S34）/ 括注重复聚合
//                + 批 B：glossary 义项读取 / 译者回传台账解析 / 回传归并判定 / 投影正文 / 选术语表文件）
//
// 依赖纪律（D1 / S1）：import 只允许 node:fs、node:path、node:crypto、node:url、./cli-guard.mjs。
// 为什么：handoff.mjs 已 import status.mjs，本模块若反向 import status / handoff / verify-mech /
// final-gate 即成环——所有 import 方只能指向本模块，方向单一。
//
// 单一事实源（D2）：parseGlossary / enVariants 自 handoff.mjs 迁入，parseLedger / parseSpecialPhrases
// 自 final-gate.mjs 迁入，括注匹配 englishAnnotationMatches / fenceAwareAnnotationMatches 自 verify-mech.mjs
// 迁入（TC-A-06），标题双语锚行剥离 stripHeadingAnchors 自 verify-mech.mjs 迁入（TC-A-13——括注重复的同 chunk
// 判定要剥锚行，而本模块不能反向 import）；原处改为再导出，调用方与测试的 import 路径不动。迁入函数对同一输入输出
// 不变；parseGlossary 只在表头识别与条目行判定上变（字面比对 → 结构化识别，S2；无分隔行分支的表头判定收紧为整格，执行计划 §1.4 #9；
// 次列只有 `/` 的行不成条目、第二张表的表头行不成条目，S28 / TC-D-03），stripHeadingAnchors 另在围栏识别上变（围栏内的 `#` 行不当标题，
// S28 / TC-D-03——迁入时没动，此后由本模块独自演进；verify-mech.mjs 再导出的仍是同一个函数）。
//
// 确定性：产物无时间戳（sha 锚是内容派生），同输入重跑字节相同（M5 同款纪律）。
// CLI：node termbase.mjs <workdir> --verb candidates [--json]
//      node termbase.mjs <workdir> --verb coverage [--min-freq N] [--json]（S7；文末；另读 termbase/return-chunk-<NN>.md，S18）；
//      被 import 时零副作用。
// 生成与判定分开（D3）：candidates 写盘，coverage 只读、零副作用。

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
// 首列是不是分隔行——glossaryRows 的三处（第一条分隔行、数据区跳行、第二张表的表头判定）同一条（S43；TC-F-04）：去掉所有空白后命中
// SEPARATOR_RE。为什么去所有空白：分隔行常带对齐用的内部空格（短横之间夹空格），只去首尾空白的话它在两处表头判定里都不是分隔行，
// 表头行会成幻影条目（S38.1 只换了数据区那一处）。去空白只去空白——别的字符（=、字母）不会因去空白变成分隔行。
const isSep = (cell) => SEPARATOR_RE.test(cell.replace(/\s+/g, ""));
// 无分隔行时，第一表格行的首列**整格**是表头词才算表头：由 english / term / 英文 / 术语 构成（大小写不敏感，
// 可组合——English term、英文术语；词间允许空白）。
// 为什么整格判定（执行计划 §1.4 #9，用户 2026-12-11 同意）：未锚定的 /english|term|英文|术语/i 会把 Terminal、
// Determinantal 这类首行条目当成表头丢掉——条目被静默吞掉就得不到 glossary 硬判，比多留一行表头危险。
const HEADER_CELL_RE = /^(?:english|term|英文|术语)(?:\s*(?:english|term|英文|术语))*$/i;

// 数据行：首列、次列非空，第三格（义项，S14）可选——须以 `|` 收尾才取，多出的格丢。第三格做成行匹配正则的可选组而不是
// 另写一条正则：parseGlossary 与 parseGlossaryContexts 共用同一次行匹配，两个解析器对"哪些行是条目"的判定不可能分叉。
// 可选组只在首二格匹配完之后才尝试、失败即跳过，不回头改首二格的取值（m[1] / m[2] 与扩出第三格之前逐字相同）。
const GLOSSARY_ROW_RE = /^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|(?:\s*([^|]*?)\s*\|)?/;
const KEEP_CELL_RE = /^\[KEEP\]$/i;

// 表头识别走结构而非字面：字面比对会把表头解析成幻影条目 `English :: Translation` 并带进投影。
//   有分隔行：第一条分隔行及其之上的表格行全是表头；
//   无分隔行：仅第一表格行按首列整格判（firstCell 已去空白；正则大小写不敏感），其余照常；
//   第二张表的表头（S28 / TC-D-03，多表并列）：第二条及以后的分隔行，其正上方紧邻的一行若是表格行且首列整格命中表头判据
//   （HEADER_CELL_RE，与无分隔行分支同一个判据）→ 那一行不成条目。为什么收窄到表头判据、只认正上方紧邻的一行：数据行紧贴
//   第二条分隔行是既有夹具钉住的形态（two-cells），"凡紧邻分隔行的表格行都当表头"会把它吞掉；而不认表头字面的真条目被静默
//   吞掉，比多留一行表头危险。实现上从表格行往下看（下一行是分隔行 ⇔ 分隔行的正上方是本行），单次遍历即可。
// 为什么把行迭代抽出来：parseGlossary 的返回形状被二十多条 deepEqual 断言与终检 / coverage 的输入冻结（S2），义项只能
// 另出一个函数读——两个函数读同一批行，键才能与 parseGlossary 的 en 逐字相同（S14）。
// 术语表的数据行 → [{ en, zhRaw, ctx }]：非表格行 / 数据区内再出现的分隔行（多表并列）/ 第二张表的表头行不成行；ctx 是第三格
// 去首尾空白后的串，没有以 `|` 收尾的第三格 → undefined。
function glossaryRows(text) {
  const lines = String(text ?? "").split(/\r?\n/);
  const rows = lines.flatMap((line, i) => {
    const cell = firstCell(line);
    return cell === null ? [] : [{ i, cell }];
  });
  let headerEnd = -1; // ≤ 此下标的行不入条目（表头之上的非表格行本就不成条目，一并跳过无差别）
  const sep = rows.find((r) => isSep(r.cell));
  if (sep) headerEnd = sep.i;
  else if (rows.length && HEADER_CELL_RE.test(rows[0].cell)) headerEnd = rows[0].i;

  const out = [];
  for (let i = headerEnd + 1; i < lines.length; i++) {
    const m = lines[i].match(GLOSSARY_ROW_RE);
    // 数据区内再出现的分隔行（多表并列）：首列是不是分隔行，三处同一条 isSep（S38.1 换了数据区这一处，S43 把两处表头判定也统一）——
    // 带内部空白的分隔行（短横之间夹空格）在哪一处都认，不再有"数据区跳、表头判定不认"的分叉。
    // 为什么不再用"首列以 - 起头就跳"：带对齐冒号的分隔行（| :---: | ---: |）漏过去成了幻影条目，而首列以 - 起头的真条目被顺带跳掉（那不是规则，只是碰巧）；去掉所有空白是为了 | - - - | 这种写法也认得分隔行。
    if (!m || isSep(m[1])) continue;
    // 第二张表的表头：本行首列整格是表头词，且下一行是分隔行（同一条 isSep）
    const below = i + 1 < lines.length ? firstCell(lines[i + 1]) : null;
    if (below !== null && isSep(below) && HEADER_CELL_RE.test(m[1])) continue;
    out.push({ en: m[1].trim(), zhRaw: m[2].trim(), ctx: m[3] === undefined ? undefined : m[3].trim() });
  }
  return out;
}

// 条目行 = 首列、次列都非空、次列拆得出主译名、且次列不是 [KEEP]（[KEEP] 归 keep-list 硬判）——parseGlossary 与 parseGlossaryContexts
// 同一条判据。"拆得出主译名"：次列按 `/` 拆开、逐段去空白后至少一段非空——`/`、`//`、`/ /` 都拆不出，不是条目行（S28 / TC-D-03）。
// 为什么在解析层跳过：`zh: undefined` 的条目要进投影之后才会炸；跳过后这个术语由覆盖关卡报"未落位"，不会无声漏网。
const isEntryRow = (en, zhRaw) =>
  en !== "" && zhRaw !== "" && zhRaw.split("/").some((s) => s.trim() !== "") && !KEEP_CELL_RE.test(zhRaw);

// 其余现行为保留：[KEEP] 条目跳过（归 keep-list 硬判）；第二列按 `/` 拆主译名与别名；首列或次列为空的行、次列只有 `/` 的行跳过。
export function parseGlossary(text) {
  const out = [];
  for (const { en, zhRaw } of glossaryRows(text)) {
    if (!isEntryRow(en, zhRaw)) continue;
    const parts = zhRaw.split("/").map((s) => s.trim()).filter(Boolean);
    out.push({ en, zh: parts[0], aliases: parts.slice(1) });
  }
  return out;
}

// glossary 的义项读取（S14；批 B 的投影带义项用）→ Map<en, 义项>：键与 parseGlossary 的 en 逐字相同，值是第三列去首尾空白后的串。
// 为什么不直接给 parseGlossary 加字段：TA1 等二十多条断言用 deepEqual 比较 [{ en, zh, aliases }]，加字段全部变红；S2 又把这个
// 形状冻结成了终检与 coverage 的输入。
// 收哪些行：条目行（与 parseGlossary 同一条判据——[KEEP] 与空列的行不收，键才能在 parseGlossary 的结果里按 en 找到）且第三格
// 去空白后非空；第三格须以 `|` 收尾才取（与行匹配正则一致；真实表 0 例无尾竖线）；只取第三格，多出的格丢；同一 en 两行都有
// 义项时后者覆盖（一条一译的表本就该被双选打回）。
// 已知局限：第三格里的 `\|` 让值在反斜杠处截断（HANDOFF §1.2 #7 一族的既有问题）。纯函数，入参任意。
export function parseGlossaryContexts(text) {
  const out = new Map();
  for (const { en, zhRaw, ctx } of glossaryRows(text)) {
    if (!ctx || !isEntryRow(en, zhRaw)) continue;
    out.set(en, ctx);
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

// 条目的整词匹配正则（S27；纯函数、导出）：verify-mech 第 4.5 项（keep-list-body）原文侧与译文侧都按它比，取证脚本
// docs/term-consistency/measure/measure-d.mjs 也 import 这一个（不留第二份）。
// 条目先转义；以字母 / 数字 / 下划线起头的那一头要求边界（串首或非字母数字下划线），收尾的那一头同理；另一头不要求。
// 为什么两头分别判：`.github/workflows/`、`C++` 这类条目头尾不是词字符，无条件要求边界会漏判（C++ 对 C++11 该算出现）。
// 为什么整词：子串包含有盲区——原文里条目只以更长单词的一部分出现（lint 在 linter 里）时检查形同虚设，译文里的 linter
// 又被当成保留了 lint。空串 / 非字符串入参不设防（调用方都先 trim 并滤空）。无 g 标志，只用 .test()。
const WORD_CHAR = /[A-Za-z0-9_]/;
export function wholeRe(term) {
  const t = String(term ?? "");
  return new RegExp(`${WORD_CHAR.test(t[0]) ? "(^|[^A-Za-z0-9_])" : ""}${escRe(t)}${WORD_CHAR.test(t.at(-1)) ? "($|[^A-Za-z0-9_])" : ""}`);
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

// ---------- 译者回传台账（S17；批 B） ----------

// 回传台账 `termbase/return-chunk-<NN>.md` 的解析（纯函数）→ { entries: [{ en, zh }], bad: [string] }。
// 为什么要有台账：译者在本 chunk 自定的表外术语只有译者知道，回传之后才能归并进术语表 / keep-list / ignored（S18）；
// 解析不了的行进 bad 而不是静默丢掉——自定译法无声丢失正是这一关要防的。
// 行语法与投影相同：`English :: 译法`，取第一个 `::`，两侧去空白后都非空才算一条；zh 里的 `|` 不拆别名（它就是这个 chunk
// 的译法写法）；`#` 起头的行（含缩进的）与空行忽略；缺 `::` 或一侧为空的非注释行进 bad（trim 后原文照录）。
// 同一英文在一个文件里出现两行照收（两行都是译文的台账，归并判定逐条判）。null / 空文本 → 空台账。
export function parseReturnLedger(text) {
  const entries = [];
  const bad = [];
  for (const line of String(text ?? "").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("::");
    const en = i < 0 ? "" : t.slice(0, i).trim();
    const zh = i < 0 ? "" : t.slice(i + 2).trim();
    if (en && zh) entries.push({ en, zh });
    else bad.push(t);
  }
  return { entries, bad };
}

// ---------- 括注匹配（fork 源继承；TC-A-06 做法B 自 verify-mech.mjs 迁入，原处再导出） ----------
//
// 为什么在这里：括注重复判定（duplicateAnnotations）与 status.mjs 的状态推导都要用同一套围栏感知匹配，
// 而 verify-mech.mjs 已 import status.mjs——匹配函数留在那边，status 要么反向 import 成环，要么另抄一份正则。
// 迁入后只有这一份实现；自 S34（TC-E-04）起 englishAnnotationMatches 是 scanAnnotations 的薄封装——取法只此一处，
// 对同一输入输出不变（迁移前实取的输出钉在 termbase.test.mjs）。

// 括注（英文）定义：半角 ( ) 与全角（ ）都计入，括注内须含 ≥2 个连续 ASCII 字母。
// final-gate G3 括注对账复用同一匹配（同源——两处口径不一致时对账必误伤）。
// 括注匹配的内核（模块私有）：在 text 上逐个取括注 → [{ s, index }]——s 是括号内的原串（不 trim），index 是左括号在 text 里的位置。
// 为什么单独成一层：S34 的 labelAnnotationMatches 要行号与列，得有 index；而取法（正则 +"≥2 个字母"）只许有一份——这一批治的
// 就是"各抄一份、改其一必须同改其余"（S32），所以 englishAnnotationMatches 与 labelAnnotationMatches 都做成它的薄封装，
// 不让新函数再抄一份正则。
function scanAnnotations(text) {
  const out = [];
  const re = /[（(]([^()（）]*?)[)）]/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (/[a-zA-Z]{2,}/.test(m[1])) out.push({ s: m[1], index: m.index });
  }
  return out;
}
export function englishAnnotationMatches(text) {
  return scanAnnotations(String(text)).map((a) => a.s);
}

// B1 围栏豁免（2026-09-14 M3 回写）：G3 括注对账时剥离围栏代码块——块内英文括注
// 是代码本体而非译文注释，计入集合则必然 extra 误报（M3 实证 39 项，靠兜底台账人力消解）。
// 与 stripMechanical 的围栏剥离同源（``` 和 ~~~）——围栏取共用常量（S32 共用件第二步；TC-E-02），但仅替换为空格不做其他剥离。
export function fenceAwareAnnotationMatches(text) {
  const stripped = String(text ?? "")
    .replace(FENCE_BACKTICK_RE, " ")
    .replace(FENCE_TILDE_RE, " ");
  return englishAnnotationMatches(stripped);
}

// 标题双语锚行剥离（S10）：每个标题行（^#{1,6}\s 起）之后的首个非空行（中间的空行跳过）若为独占一行的 *…*，该行置为空格。
// 锚 = 标题行之后的第一个非空行且整行 *English Heading* 形态（M3 首跑实测死锁缺陷，2026-09-02）。锚是 brief 默认开的
// 契约性英文——终检硬判其存在，计入散文残留则 ≥6 词的锚行必误报，与锚判互相死锁（删锚违契约，留锚过不了本判）。
// 函数体自 verify-mech.mjs 迁入（TC-A-13）：括注重复的同 chunk 判定也要剥锚行，而本模块不能反向 import verify-mech；
// verify-mech.mjs 原处再导出，stripMechanical 的第 ① 步与 keep-list 正文保留调的仍是同一个函数。
// 围栏（S28 / TC-D-03）：围栏内的 `#` 行不是标题，其后的斜体行不是锚行，不剥——按行跟踪开合：trim 后以 ``` 或 ~~~ 起头的行是围栏行
// （可带信息串，如 ```md）；不在围栏里 → 开（记住字符），在围栏里且字符相同 → 关；没闭合的围栏到文末都算围栏内。
// 为什么：围栏里的 `# 注释` 后跟 `*斜体*`（代码 / 示例里的强调）以前会被当锚行置空——而这个函数也进 verify-mech 的散文视图（第 6–9 项）、
// keep-list 正文保留与 consistency 的译名计数，剥错了三处都跟着错。CommonMark 的其余细节（围栏长度、缩进上限）不做。
export function stripHeadingAnchors(text) {
  const lines = text.split("\n");
  let fence = null; // 当前围栏的字符（"`" 或 "~"）；null = 不在围栏里
  for (let i = 0; i < lines.length; i++) {
    const f = lines[i].trim().match(/^(`{3,}|~{3,})/);
    if (f) {
      if (fence === null) fence = f[1][0];
      else if (f[1][0] === fence) fence = null;
      continue;
    }
    if (fence !== null) continue;
    if (!/^#{1,6}\s/.test(lines[i])) continue;
    let j = i + 1;
    while (j < lines.length && lines[j].trim() === "") j++;
    if (j < lines.length && /^\*[^*\n]+\*$/.test(lines[j].trim())) lines[j] = " ";
  }
  return lines.join("\n");
}

// ---------- 剥离正则 + 保留版式的替换助手（S32 共用件；全批只此一份） ----------
//
// 为什么要有这一节：围栏 / SVG / 行内代码 / URL / 裸域名 / HTML 标签 / HTML 注释 / 元信息行的剥离正则以前散在 verify-mech.mjs 的
// stripMechanical / paragraphUnits / extractSvg、本文件的 fenceAwareAnnotationMatches / candidateView、consistency.mjs 的 proseOnly 里，
// 各抄一份、改其一必须同改其余（只抽一半等于再抄一遍）。收成一份常量，各函数只取自己要的那几条、次序与替换串都不变——
// 输出逐字节不变（TA10 的五个夹具、candidateView 的既有用例、底料锚的字符数钉着）。handoff.mjs 的 projectionFor 取两种围栏是 TC-E-08 的事（S38.3）。
// 九条常量都带 g 标志：配 String.prototype.replace / match 用——这两个进函数先把 lastIndex 置 0、找不到匹配时也归 0，不带着 lastIndex 状态；
// 不要拿去做 test / exec / matchAll，那会带着 lastIndex，同一个常量连着用两次结果就不一样。
//
// 保留版式的替换助手（TC-E-01 放进来的）：consistency ① 要按位置报出处（底料第 M 行），掩码视图必须与底料逐行对齐——每段被剥的串换成
// 等长的空白、换行原位。stripMechanical 的替换串是单个空格，围栏里的换行会被吃掉，行号就错位。所以 keepLayout 开时每个替换串走它；
// S34（status 的行号）也共用它。

// 保留版式的替换助手：返回与 String(match) 等长的空白——\n 原位保留，其余每个 UTF-16 码元换成半角空格。
// 不要加 u 标志：星平面字符占两个码元，要换成两个空格长度才相等。
// 作 String.prototype.replace 的替换函数用，多余实参（偏移、整串）忽略。
export function blankKeepNewlines(match) {
  return String(match).replace(/[^\n]/g, " ");
}

// ``` 围栏（整块：开头一行可带信息串、到闭合的 ``` 为止；信息串不跨行，行内的反引号不会被当成围栏开头）。stripMechanical / paragraphUnits 的
// noFence / fenceAwareAnnotationMatches / candidateView / sampleView / proseOnly 取它。
export const FENCE_BACKTICK_RE = /```[^\n`]*\n?[\s\S]*?```/g;
// ~~~ 围栏（同上）。proseOnly 不取它——它算的底料锚字符数才逐字节不变。
export const FENCE_TILDE_RE    = /~~~[^\n~]*\n?[\s\S]*?~~~/g;
// <svg>…</svg>（大小写敏感；lazy 到第一个 </svg>）。stripMechanical 剥它、extractSvg 抽它——逐字比对的 SVG 块与散文视图剥掉的必须是同一批，
// 所以这里不留第二份。
export const SVG_RE            = /<svg\b[\s\S]*?<\/svg>/g;
// 行内代码（单行，至少一个字符）
export const INLINE_CODE_RE    = /`[^`\n]+`/g;
// 带 scheme 的 URL：止于空白 / 右括号 / 引号 / 反引号 / 全角标点之前
export const URL_RE            = /https?:\/\/[^\s)"'`，。、）]+/g;
// 裸域名（可带路径）：前面不能紧挨字母、数字、点或连字符。与 isPathOrDomain 的 BARE_DOMAIN_RE 是两条判法，不是一回事。
export const BARE_URL_RE       = /(?<![A-Za-z0-9.-])((?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,})(\/[^\s)"'`，。、）]*)?/g;
// HTML 标签（<b>、</p>、<img …>）
export const HTML_TAG_RE       = /<\/?[a-zA-Z][^>]*>/g;
// HTML 注释（整段，可跨行）
export const HTML_COMMENT_RE = /<!--[\s\S]*?-->/g;
// 元信息行（整行：`> **标签**：` 起头到行尾——交付物头的「> **原文**：…」那一类；冒号全半角都认；m 标志让 ^ $ 按行）
export const META_LINE_RE = /^[ \t]*>[ \t]*\*\*[^*]+\*\*[ \t]*[：:][^\n]*$/gm;

// ⑥⑦ 的取样视图（S32 第 7 条；TC-E-02）：原文去掉机械块——两种围栏、<svg>…</svg>、HTML 注释、元信息行（整行）、文件开头的 YAML 头。
// 为什么：取样是给决策者看术语、译法与文风的。⑥ 以前用 proseOnly（剥 ``` 围栏与行内代码）会把 SVG 源码拼进「上文末」、把行内代码剥成
// 「第一份  提交之后」这种残句；⑦ 以前用原文什么都不剥，开头是元信息块 / HTML 注释 / YAML 头的 chunk 取到的就是它们本身。
// 行内代码、括注、URL、裸域名、HTML 标签、链接定义行都留着——剥掉会剩下「[ ]( ) 公开了…」这种残句。
// 被剥的每一段换成**一个半角空格**（与其余剥离视图同一个惯例——空串会把前后两行拼出伪相邻）；YAML 头整块去掉（含开头的 --- 线与闭合线）。
// 不调 stripHeadingAnchors：标题行 / 锚行留给 ⑦ 按段处理。
// 次序：``` 围栏 → ~~~ 围栏 → SVG → HTML 注释 → 元信息行 → 文件开头的 YAML 头（先剥前五样再判 YAML 头）。
// YAML 头要两条都满足：(1) 剥完前五样之后第一行恰是 ---（后面只许跟空白），且后面找得到下一条 --- 线（没闭合不剥）；
// (2) 第一条 --- 之后那一行是「键: 值」——不满足就是以分隔线开头的 chunk，不剥，否则会把开头的正文整段剥掉。
// 与 proseOnly 的差别：多认 ~~~ 围栏、多剥 SVG / HTML 注释 / 元信息行 / YAML 头、不剥行内代码。已交付运行里行首 ~~~ 围栏 0 行，不影响对拍。
export function sampleView(text) {
  let s = String(text ?? "");
  s = s.replace(FENCE_BACKTICK_RE, " ").replace(FENCE_TILDE_RE, " ");
  s = s.replace(SVG_RE, " ").replace(HTML_COMMENT_RE, " ").replace(META_LINE_RE, " ");
  const fm = s.match(YAML_HEAD_RE);
  if (fm && YAML_KEY_RE.test(s.slice(s.indexOf("\n") + 1))) s = s.slice(fm[0].length);
  return s;
}
// 文件开头的 YAML 头：首行 ---（后面只许跟空白）、到下一条 --- 线，含两头（末尾的换行一并去掉）。不带 g，只用 match。
const YAML_HEAD_RE = /^---[ \t]*\n[\s\S]*?\n---[ \t]*(\n|$)/;
// 「键: 值」行：行首空白之后是 ASCII 字母或下划线起头的键（字母 / 数字 / _ / . / -），可选空白，冒号，然后是空白或行尾。不带 g，只用 test。
const YAML_KEY_RE = /^[ \t]*[A-Za-z_][\w.-]*[ \t]*:(\s|$)/;

// ---------- 括注重复（S9；TC-A-06） ----------
//
// 为什么：首现括注全文只该保留一处（adjudicate-prompt.md），但裁定是逐 chunk 并行做的——同一术语会在
// 多个 chunk 的台账里各保留一次，只有跨 chunk 聚合才看得见。同 chunk 的重复不靠台账判：台账解析
// 返回集合、相同的行被折叠，判据只能是译文里同一括注的出现次数（D14）。

// 文件路径与裸域名的括注（S9 修订稿；用户 2026-12-12 裁定）。为什么豁免：这一类在译文里原样保留，不存在译法漂移，
// 重复是天然的——真实运行的同 chunk 重复 13 处里有 10 处是它，不豁免则重跑必报一批假 FAIL。
// 判据（作用于去首尾空白后的括注串）：不含空白，且满足其一——
//   裸域名   BARE_DOMAIN_RE（只认小写）
//   文件路径 含一个带扩展名的文件名段（FILE_SEGMENT_RE），且该段的主干不是大小写混合（全小写、全大写或不含字母；
//            主干 = 该段去掉起首的 /、\ 或 .，再去掉末尾的扩展名）
// 为什么这样设闸：豁免一个真术语括注等于漏掉一次重复检查，所以只认"小写扩展名 + 主干不混合大小写"——
// Node.js、Next.js（主干混合大小写）是产品名，不算；ASP.NET（扩展名大写）、GPT-5.5（点号后是数字）、
// Claude 3.5 Sonnet（含空白）、and/or 与 chunks/03（没有点分扩展名段）都不算。
// 为什么看原串而不是归一键：annoKey 会抹平大小写，而判据要靠原串的大小写区分 CLAUDE.md（文件名，豁免）与
// Node.js（产品名，不豁免）。纯函数，入参任意。
const BARE_DOMAIN_RE = /^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:\/\S*)?$/;
const FILE_SEGMENT_RE = /(?:^|[/\\.])[A-Za-z0-9_-]*\.[a-z]{2,10}(?=$|[/\\?:#])/g;
export function isPathOrDomain(s) {
  const t = String(s ?? "").trim();
  if (!t || /\s/.test(t)) return false;
  if (BARE_DOMAIN_RE.test(t)) return true;
  for (const m of t.matchAll(FILE_SEGMENT_RE)) {
    const stem = m[0].replace(/^[/\\.]/, "").replace(/\.[a-z]{2,10}$/, "");
    if (!(/[a-z]/.test(stem) && /[A-Z]/.test(stem))) return true;
  }
  return false;
}

// 括注豁免——跨 chunk 与同 chunk 两条路径同一规则（S9），判定只有这一处：以 http:// 或 https:// 开头的、
// 文件路径与裸域名（isPathOrDomain），或在精选表左值集合里的。左值比对是**原样相等**：精选表是逐字冻结格式，
// 兑现时也按左值逐字呈现，不归一大小写与单复数。exempt 接受 Set 或任意可迭代；null / 缺省按空集。
export function isExemptAnnotation(s, exempt) {
  const t = String(s ?? "");
  if (/^https?:\/\//.test(t)) return true;
  if (isPathOrDomain(t)) return true;
  return (exempt instanceof Set ? exempt : new Set(exempt ?? [])).has(t);
}

// 粗体标签段上的括注（S34；TC-E-04）——括注重复的另一例豁免，与上面的机械类豁免并列、互不替代。
// 什么是粗体标签段（S34.1）：括注所在的行以粗体起头（前面只允许空白或列表符号），括注落在这行开头连着的某个粗体段里
// （段与段之间只允许空白），该段是「中文（English）」加可选的冒号（： / :），且括号前那段不含句号「。」与分号「；」。
// 为什么豁免：界面标签（**实验设置（Setup）**、**回答（Answer）** 游戏：…、列表项 *   **真值（Truth）：**每个头…）逐节重复是
// 版式决定的，译者删不掉——已交付译文里的 11 处重复括注有 7 处是它（wsp 的 **推理（Reasoning）**），照报等于让人去改一个
// 改不掉的东西（status 回 adjudicate、终检 annotation-dup 还计入"连续 FAIL ≥3"）。
// 粗体整句为什么不算：图注、作者简介——**Air Street Capital …（AI-first）公司。**——带句号，其中的括注是术语括注或照录的原文，
// 不是标签的一部分（soai 两处）；所以括号前那段一含「。」「；」就不算。不做"是不是中文"的判定：「中文部分」只是括号前的一段
// 非括号字符，可以是 Claude Code、带问号 / 顿号 / 逗号的一句（界面上的提问 **…？（Which game …?）**）。
// 已知边界：粗体整句的句号在粗体外面时（**…（Term）**。）也会算标签——不处理。
// line 是括注所在的那一行（不含换行），idx 是左括号在这一行里的列（从 0 数）。写法与规划时的取证原型相同
// （docs/term-consistency/measure/measure-e.mjs [E2]，自 TC-E-04 起 import 这里的函数）。
function onLabelSegment(line, idx) {
  const lead = line.match(/^\s*(?:(?:[-*+]|\d+[.)])\s+)?(\*\*.*)$/);
  if (!lead) return false;
  const s = lead[1];
  idx -= line.length - s.length;
  let at = 0;
  while (s.startsWith("**", at)) {
    const end = s.indexOf("**", at + 2);
    if (end === -1) return false;
    if (idx >= at && idx < end + 2) {
      const lab = s.slice(at + 2, end).match(/^([^（()（）]+)[（(][^（）()]*[A-Za-z]{2,}[^（）()]*[)）][：:]?$/);
      return !!lab && !/[。；]/.test(lab[1]);
    }
    at = end + 2;
    at += s.slice(at).match(/^\s*/)[0].length;
  }
  return false;
}

// 括注定位（纯函数，判法只有这一处）→ [{ s, lineNo, onLabel }]。
// s       括号内的原串，不去首尾空白——与 englishAnnotationMatches / fenceAwareAnnotationMatches 给的是同一个串，调用方照旧 trim；
// lineNo  左括号所在的行，从 1 数，按原文数；
// onLabel 是否落在粗体标签段上（onLabelSegment）。
// 取法与 duplicateAnnotations 原先的一致：先剥标题双语锚行，再处理围栏，同一条正则（scanAnnotations）——不是字面复用
// fenceAwareAnnotationMatches，而要在**保留版式的掩码**上取：两种围栏换成 blankKeepNewlines（等长空白、换行照留），行号与列才
// 对得上原文——fenceAwareAnnotationMatches 把整块围栏换成单个空格，围栏里吃掉的换行会让它之后的括注行号全部偏小。
// 两种围栏的常量与次序同它。入参任意（null / undefined / 数字 / 空串 → []）。
export function labelAnnotationMatches(text) {
  const masked = stripHeadingAnchors(String(text ?? ""))
    .replace(FENCE_BACKTICK_RE, blankKeepNewlines)
    .replace(FENCE_TILDE_RE, blankKeepNewlines);
  const out = [];
  for (const { s, index } of scanAnnotations(masked)) {
    const lineNo = masked.slice(0, index).split("\n").length;
    const ls = masked.lastIndexOf("\n", index - 1) + 1;
    let le = masked.indexOf("\n", index);
    if (le === -1) le = masked.length;
    // 行文本去掉行尾的 \r：CRLF 文件里不去掉的话，onLabelSegment 的行尾锚（…[：:]?$）对不上，整份文件的标签都判不出来
    out.push({ s, lineNo, onLabel: onLabelSegment(masked.slice(ls, le).replace(/\r$/, ""), index - ls) });
  }
  return out;
}

// 只在粗体标签段上的键（纯函数）→ Set，元素是归一键（annoKey，与台账的保留键可比）：某个键在这份译文里**至少有一处、且每一处**
// 括注都在粗体标签段上，才收；有一处在别处就不收；译文里一处都没有的键不在集合里。
// 给跨 chunk 那条路径用：status 与终检在组 ledgers 时，把这样的键从该 chunk 的 keep 里减掉再传 findDuplicateKeeps——它不是术语
// 括注，是界面标签的原文。findDuplicateKeeps 的签名与既有用例不动，减键在调用方做。两头各防什么：
//   "至少一处"——零处 = 台账有、译文无，那是另一种不一致（终检 G3 另报），不能在这里被静默放过；
//   "每一处"  ——有一处在别处，说明它也是这个 chunk 的术语括注，照旧进跨 chunk 判定。
// 入参任意。
export function labelOnlyKeys(text) {
  const only = new Map();
  for (const { s, onLabel } of labelAnnotationMatches(text)) {
    const key = annoKey(s.trim());
    only.set(key, (only.get(key) ?? true) && onLabel);
  }
  return new Set([...only].filter(([, v]) => v).map(([k]) => k));
}

// 同 chunk 括注重复（S9）：译文 text 里同一括注出现 ≥2 次的逐键报 { key, count }——同一括注 = 按 annoKey
// 归一后同键（«agent» 与 «Agents» 同判，D6）；只留 count ≥2 的，按键在译文里的首现顺序。
// 判据是译文的出现次数，不看台账行数（D14）。围栏内的括注不计（块内英文括注是代码本体）；标题双语锚行里的括注
// 也不计（TC-A-13）——锚行是英文标题照录，其中的括号不是译文括注。不剥则同 chunk 里这个术语唯一的一处真括注会与它
// 同键、被报成重复（State-of-AI c01 实有），而照提示"只留首处"修不掉：首处是真括注，第二处按契约不能改。
// 与 keep-list 正文保留（S10）同一条理由：锚行是原文照录，不算译文。
// 粗体标签段上的括注不计（S34；TC-E-04）——按位置去掉，不按括注串：同一个括注串既出现在标签段上、又出现在别处时，别处那一处
// 照数（标签是版式定的重复，正文那一处是术语括注）。取括注改走 labelAnnotationMatches：剥锚行、围栏、正则都是原先那一条。
// 纯函数：status 推导与终检（final-gate 第 6.5 段）两个消费方共用，判定只有这一处；verify-mech.mjs 再导出。
export function duplicateAnnotations(text, { exempt } = {}) {
  const counts = new Map();
  for (const { s, onLabel } of labelAnnotationMatches(text)) {
    if (onLabel) continue;
    const t = s.trim(); // 与 final-gate G3 对账的 actual 集合同样 trim
    if (isExemptAnnotation(t, exempt)) continue;
    const key = annoKey(t);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts].filter(([, count]) => count >= 2).map(([key, count]) => ({ key, count }));
}

// 跨 chunk 括注重复（纯函数）。ledgers = [{ nn, keep }]，keep 即 parseLedger(text).keep（集合）。
// 同一归一键（annoKey）出现在 ≥2 个不同 chunk 的保留集里 → cross 一条：owner = 最小的 chunk 号
// （全文首现保留处），violators = 其余 chunk 号（升序）。URL 括注、文件路径与裸域名括注、精选表左值不参与——
// 豁免判定只有 isExemptAnnotation 一处，与同 chunk 路径（duplicateAnnotations）共用。
// cross 按 owner 升序、同 owner 按键的码位序——输出确定，不随入参顺序变。
export function findDuplicateKeeps(ledgers, { exempt } = {}) {
  const byKey = new Map(); // key → 出现过该键的 chunk 号集合（同一 chunk 保留 «agent» 与 «Agents» 只算一处）
  for (const l of Array.isArray(ledgers) ? ledgers : []) {
    if (l == null) continue;
    for (const raw of l.keep ?? []) {
      if (isExemptAnnotation(raw, exempt)) continue;
      const key = annoKey(raw);
      if (!byKey.has(key)) byKey.set(key, new Set());
      byKey.get(key).add(l.nn);
    }
  }
  const cross = [];
  for (const [key, nns] of byKey) {
    if (nns.size < 2) continue;
    const sorted = [...nns].sort((a, b) => a - b);
    cross.push({ key, owner: sorted[0], violators: sorted.slice(1) });
  }
  cross.sort((a, b) => a.owner - b.owner || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  return { cross };
}

// ---------- 术语候选提取（术语一致性批 A；S3 / S4 / S7 的 candidates 部分） ----------
//
// 为什么：长文正文首次出现的专有名词要由评审者逐条决定落位（glossary / keep-list / ignored），前提是
// 先有一份可复现的候选清单。生成（candidates，写盘）与判定（coverage，只读；TC-A-03）是两个动词（D3）
// ——本节只管生成。

// 句首功能词（小写）：定冠词、代词、疑问词、连词、介词、助动词、数量词。两个用处——
//   ① 并入下面的停用表（TC-A-04）：位置规则只认左端字符，认不出"伪标题 / 字段标签 / 图表记录与正文粘连"的句首
//      （BEFORE THE PULL REQUEST The work…、Model A The answer is…），标定里 The 在 State-of-AI 频次 149、在
//      AI-Native-SDLC 109。表沿用 measure.mjs 度量脚本的同一份（它当初就是为同一类泄漏写的）。
//   ② 名字跨度不以它们起头（TC-A-11，见 lineSpans）。
// 量过：有了小写佐证之后，它们作为停用表条目已是冗余的（去掉后 6 个语料的候选逐条相同）；留下是因为 ②。
const SENTENCE_FUNCTION_WORDS = [
  "The", "This", "That", "These", "Those", "There", "Then", "They", "Their", "Theirs", "Them", "We", "Our", "Ours", "You",
  "Your", "He", "She", "His", "Her", "Him", "It", "Its", "But", "And", "Or", "Nor", "So", "If", "In", "On", "At", "To",
  "For", "From", "With", "As", "By", "Of", "Is", "Are", "Was", "Were", "Be", "Been", "Being", "Has", "Have", "Had", "Do",
  "Does", "Did", "Not", "No", "Yes", "What", "When", "Where", "Which", "Who", "Whom", "Whose", "Why", "How", "While",
  "Since", "After", "Before", "Because", "Although", "Though", "However", "Even", "Still", "Yet", "Now", "Just", "Most",
  "Many", "Some", "Any", "All", "Both", "Each", "Every", "One", "Two", "Three", "First", "Second", "Also", "More", "Less",
  "Than", "Per", "Via", "About", "Across", "Over", "Under", "Into", "Out", "Up", "Down", "Such", "Other", "Another", "Only",
  "Same", "New", "Old", "Several", "Half", "Full",
];

// 停用表（S3 初稿 + TC-A-04 / TC-A-11 标定增补；按候选原样匹配）。
// 只收与具体文档无关的通用词，不收语料里的专名。停用词若在文档里另作专名（如姓氏 May），评审者人工补登，不改表。
// 多词跨度的丢弃条件见 lineSpans：名字词元全部命中，或整串命中。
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
  // —— 以下是 TC-A-04 标定增补（防的是真实语料里量出的四类噪声；逐类见 docs/term-consistency/calibration-TC-A.md）——
  // 地名与族名（同上组；标定里漏收的：Australia / Iran 各占一条未落位，London / Singapore 等是首都国名，译法固定）
  "Australia", "Bahrain", "Beijing", "Brussels", "Canberra", "Finland", "Gulf", "Iran", "London", "Memphis", "Mexican",
  "Pennsylvania", "San", "Saudi", "Singapore", "Virginia", "Western", "York",
  // 多词地名（TC-A-11）：多词跨度只在名字词元全部命中或整串命中停用表时丢弃——单词条目接不住以停用词开头的
  // United Kingdom 这种地名，要整串加表（标定里 State-of-AI 各出现 2 次）
  "United Kingdom", "European Union",
  // 罗马数字（Part II / Part III 一类编号符号，不是术语；IV 在医学文本里另作"静脉注射"缩写，遇到时人工补登）
  "II", "III", "IV", "VI", "VII", "VIII", "IX", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX",
  // 通用缩写与记号：地区缩写（同 Europe / European，译法固定）、全大写常用缩写（同 AI）、财年时间记号（同月份星期）、
  // 单位与货币代码（标定里 US 频次 61、EU 11、UK 11 全是噪声）
  "US", "UK", "EU", "ML", "FY", "YoY", "GB", "TB", "CNY",
  // 全大写的功能词（全大写小标题、图表标签的残留：BEFORE THE PULL REQUEST、IN FORCE；标定里 THE 在 ccr 频次 8）
  "THE", "OF", "AND", "IN", "ON", "TO", "FOR", "BY", "OR", "IS", "NOT", "BUT", "IF", "ARE", "WAS",
  // 带编号的通名（Part 1 / Phase 3 / Figure 2：章节、阶段、图表的编号引用，不是术语）
  "Part", "Section", "Chapter", "Phase", "Stage", "Step", "Figure", "Table", "Player", "Experiment",
  ...SENTENCE_FUNCTION_WORDS,
]);

// 候选视图：剥机械结构 + 分离标题行 → { body, headings }（headings 是剥过机械结构的标题行数组）。
// 导出供 TC-A-05（终检重推导）与 TC-A-08（原文出现次数）复用——避免出现第三份正则拷贝。
// 剥离正则取本文件的共用常量（S32 共用件第二步；TC-E-02——全批只此一份；此前抄自 verify-mech.mjs 的 stripMechanical、
// 两处须保持一致，现已不成立）。每项替换为空格而非空串：防止拼接出新的伪相邻。
// 只剥 S3 列出的这五步：两种围栏、行内代码、URL、裸域名、HTML 标签；stripMechanical 另有的 SVG / 链接定义行 / 括注 / keep-list 条目不在此剥。
// 标题行（^#{1,6}\s 起）单独存放：不产生候选（D13——只在标题里出现的专名归标题树预译与 consistency ④ 管）。
export function candidateView(text) {
  let s = String(text ?? "");
  s = s.replace(FENCE_BACKTICK_RE, " ").replace(FENCE_TILDE_RE, " ");
  s = s.replace(INLINE_CODE_RE, " ");
  s = s.replace(URL_RE, " ");
  s = s.replace(BARE_URL_RE, " ");
  s = s.replace(HTML_TAG_RE, " ");
  const headings = [];
  const body = [];
  for (const line of s.split("\n")) (/^#{1,6}\s/.test(line) ? headings : body).push(line);
  return { body: body.join("\n"), headings };
}

// 三类形状（TC-A-04 终稿逐字相同；互斥：一个词只有一种类别）。词尾边界含拉丁扩展字母（À-ɏ：ő ć á é ü ñ …）：
// 不然 Erdős / Gordić / Nicolás 会被截成 Erd / Gordi / Nicol——截出来的半截词永远不是术语（标定实测这三个都是量法假信号）。
const LATIN_TAIL = "\\u00C0-\\u024F";
const CAMEL_SRC = `[A-Z][a-z0-9]+(?:[A-Z][A-Za-z0-9]*)+(?![A-Za-z0-9${LATIN_TAIL}])`; // 内部含大写的鸟形词
const CAPS_SRC = `[A-Z]{2,}(?![A-Za-z0-9])`; // 全大写缩写，两个字母起
// 句中大写词。后面可以直接跟连字符（TC-A-11 订正了 TC-A-04 的 `(?![A-Za-z-])`）：Terminal-Bench、Weight-Space 的
// 首段是 medial，不认它，整串就成不了候选。连字符后是小写的不吸收，只留首段（Agent-based → Agent）。
const MEDIAL_SRC = `[A-Z][a-z]{2,}(?![A-Za-z${LATIN_TAIL}])`;
// 位置规则（作用于 medial 单词、以及以 medial 词元起头的跨度的起点）：命中处左侧文本（右去空白）为空 → 行首，跳过；
// 左端字符不在下述集合 → 跳过。
// 为什么是白名单而不是黑名单：TC-A-04 实测初稿的 21 个跳过字符漏了一整类——下划线强调标记（__Prerequisites__）、
// 项目符号与对勾字形（● Companies、✓ Correct）、百分号（65% 78% Need）、全角冒号、右花括号，6 个语料里 19 个候选
// 只凭这些位置入关，全是标签与普通词；黑名单逐个补必漏，所以反过来定义什么算"句中"。
// 左端是字母 / 数字 / 逗号 / 右括号右引号 / 列表连接符 / 提及符才算句中：标定里 Hellman & Friedman、TCS + Infosys、
// "…going.” Altman"、99-1 Senate vote、2025 Trump signs 这些位置后面是真名字，不能一刀切地跳。
const MEDIAL_KEEP_LEFT_RE = /[A-Za-z0-9,)\]&+·”’@#]/;

// ---------- 名字跨度（TC-A-11） ----------
//
// 为什么：TC-A-04 量出单词候选的噪声是结构性的——终稿噪声的 79% 是多词专名的碎片（Code ← Claude Code、
// GPT ← GPT-5.5）：候选是单个词、落位是整串相等，多词专名只能以碎片出现，再调停用表也下不去（两轮仍 59.3%）。
// 候选单元改成"名字跨度"：连续的名字词元并成一个候选，已登记的多词专名整串落位，未登记的以整串出现在清单上。
// 一个词元的出现只属于它所在的那一个跨度——碎片不再是候选（Code、Bench、Face 从清单上消失）。
//
// 名字词元 = 三类形状之一的大写词，可带两样附件：
//   ① 单个大写字母 + 连字符的前缀（V-JEPA、R-Zero、E-CommerceBench）：V 单独不是任何形状，但 V-JEPA 是登记的整串；
//   ② 连字符 + 大写或数字开头的尾段，可多段（GPT-5.5、ARC-AGI-2、TTT-Discover、Gemma-3-12B）。
// 词元不得起于字母、数字之后，也不得起于大写字母或数字后的连字符之后：Qwen3.5-397B-A17B 里的 A17B、Qwen3-GPT 里的
// GPT 是别的词的尾段，不是名字。小写字母后的连字符不拦：non-OpenAI、pre-ChatGPT 里的名字仍是名字（与 TC-A-04 的
// 词边界一致）。
// 数字词元 = 版本号、参数量（Evo 1、Opus 4.5、Gemma 3 270M 里的 3 与 270M），只作跨度的夹层或结尾；百分数不算
// （图表标签 "GPT-5 30%" 不该并成一条）。
const HYPHEN_PIECE_SRC = `-[A-Z0-9][A-Za-z0-9]*(?:\\.[0-9]+)*`;
const NAME_TOKEN_SRC = `(?<![A-Za-z0-9])(?<![A-Z0-9]-)(?:[A-Z]-(?=[A-Z]))?(?:(?<camel>${CAMEL_SRC})|(?<caps>${CAPS_SRC})|(?<medial>${MEDIAL_SRC}))(?:${HYPHEN_PIECE_SRC})*`;
const NUMBER_SRC = `(?<![A-Za-z0-9.,])[0-9]+(?:[.,][0-9]+)*[A-Za-z]{0,3}(?![A-Za-z0-9%])`;
const TOKEN_RE = new RegExp(`(?<name>${NAME_TOKEN_SRC})|(?<number>${NUMBER_SRC})`, "g");
// 跨度里名字词元之间的连接符（两侧各一个空格）：Hellman & Friedman、TCS + Infosys、Nathan · Benaich。
// 小写连接词（of / for / and）不吸收：标定里 "X and Y" 是并列的两个名字（OpenAI and Anthropic ×10），并成一条是假跨度；
// "X of Y" 的零件要么是登记了的整串（League of Legends——零件靠语境内包含落位），要么是普通名词短语（State of AI Report）。
const CONNECTOR_GAP_RE = /^ [&+·] $/;
// 词元的"基形"：形状词本身（去掉单字母前缀与连字符尾段）——类别、停用表、句首功能词、小写佐证都看它
const baseOf = (text) => (/^[A-Z]-/.test(text) ? text.slice(2) : text).split("-")[0];
// 句首功能词的小写形（跨度起点按大小写不敏感比对）
const SENTENCE_FUNCTION = new Set(SENTENCE_FUNCTION_WORDS.map((w) => w.toLowerCase()));

// 一行里的跨度（从左到右、互不重叠）→ [{ term, i, j, kind, stop, eligible }]，i / j 是行内偏移。
//   跨度 = 名字词元，后接由单个空格隔开的名字词元或数字词元；名字词元之间也可隔连接符。不跨行。
//   不以句首功能词起头：它们夹在大写词前面只可能是粘连的句首（"…same QA dataset The QA dataset"、伪标题 IN FORCE），
//   让它们起头会把真名吞进一条假跨度（The QA 吞掉 QA，旧真空档 QA 就此降到频次 1 出关）。去掉它、从下一个名字词元
//   起算；The Economist 这类以 The 起头的刊名因此读成 Economist，靠语境内包含落位。单独成词的照旧，只受停用表管
//   （图表标签 YES / NO 不受影响）。比对大小写不敏感：全大写小标题里的 THE、IN 也算。
//   位置规则作用于跨度的起点（规则见 MEDIAL_KEEP_LEFT_RE）。camel / caps 形状的单词词元不需要位置规则（与 TC-A-04
//   一致：图表标签里独占一行的 GPT-5.5 仍是候选），camel / caps 起点的多词跨度同样免检——标定里量过，多词跨度一律
//   要过位置规则的变体关卡清单逐条相同，按任务卡原文取"与现行一致"。
//   停用表：单词跨度看词元本身（基形命中也算：Jan-Aug 的基形是 Jan）；多词跨度只在名字词元全部命中、或整串命中时
//   丢弃——August 2026 / Stage 3 / Part III 这类日期与编号整串丢掉，而 United Kingdom 这种要整串加表、
//   AI Safety Institute 这种以停用词开头的真名字不会被静默丢掉。
function lineSpans(line) {
  const toks = [];
  for (const m of line.matchAll(TOKEN_RE)) {
    if (m.groups.number != null) toks.push({ name: false, i: m.index, j: m.index + m[0].length });
    else {
      const base = baseOf(m[0]);
      toks.push({ name: true, base, kind: m.groups.camel != null ? "camel" : m.groups.caps != null ? "caps" : "medial", stop: STOP.has(m[0]) || STOP.has(base), i: m.index, j: m.index + m[0].length });
    }
  }
  const out = [];
  let k = 0;
  while (k < toks.length) {
    const first = toks[k];
    if (!first.name) { k++; continue; }
    const parts = [line.slice(first.i, first.j)];
    const names = [first];
    let end = first.j;
    let e = k + 1;
    for (let nx = toks[e]; nx; nx = toks[e]) {
      const gap = line.slice(end, nx.i);
      if (nx.name && (gap === " " || CONNECTOR_GAP_RE.test(gap))) { parts.push(gap, line.slice(nx.i, nx.j)); names.push(nx); end = nx.j; e++; }
      else if (!nx.name && gap === " ") { parts.push(gap, line.slice(nx.i, nx.j)); end = nx.j; e++; }
      else break;
    }
    while (names.length > 1 && SENTENCE_FUNCTION.has(names[0].base.toLowerCase())) { names.shift(); parts.splice(0, 2); }
    const head = names[0];
    const term = parts.join("");
    const multi = names.length > 1 || end !== head.j;
    const left = line.slice(0, head.i).trimEnd();
    const whitelisted = !!left && MEDIAL_KEEP_LEFT_RE.test(left[left.length - 1]);
    const eligible = head.kind !== "medial" || whitelisted;
    const stop = !multi ? head.stop : names.every((t) => t.stop) || STOP.has(term);
    out.push({ term, i: head.i, j: end, kind: head.kind, stop, eligible });
    k = e;
  }
  return out;
}

// 扫描全部 chunk：每个跨度串的出现位置（正文 + 标题行，带 chunk 号与绝对偏移，供词级包含用）。
// 视图文本 = 正文 + "\n" + 标题行（与 candidateView 同一次剥离）。出现按 chunk 号升序压入。
function scanChunks(chunks) {
  const views = (Array.isArray(chunks) ? chunks : [])
    .map((c) => ({ nn: Number(c.nn), ...candidateView(c.text) }))
    .sort((a, b) => a.nn - b.nn);
  const occ = new Map(); // term → [{ nn, ci, s, e, ok }]；ok = 正文里起点过了位置规则的出现
  const info = new Map(); // term → { kind, stop }
  views.forEach((v, ci) => {
    const visit = (text, base, isHeading) => {
      let at = base;
      for (const line of text.split("\n")) {
        for (const s of lineSpans(line)) {
          if (!info.has(s.term)) info.set(s.term, { kind: s.kind, stop: s.stop });
          (occ.get(s.term) ?? occ.set(s.term, []).get(s.term)).push({ nn: v.nn, ci, s: at + s.i, e: at + s.j, ok: !isHeading && s.eligible });
        }
        at += line.length + 1;
      }
    };
    visit(v.body, 0, false);
    visit(v.headings.join("\n"), v.body.length + 1, true);
  });
  return {
    occ,
    info,
    viewTexts: () => views.map((v) => v.body + "\n" + v.headings.join("\n")),
  };
}

// 小写佐证：候选里的每个字母词（全大写的词不参与），若在同一语料的散文视图（正文 + 标题行，与候选同一个视图）中
// 也以小写整词出现，说明文档把它当普通词用；全是这种词的候选不入候选。
// 为什么：只做跨度与语境内包含时，图表标签与粗体小标题里的普通词（Revenue、Data scientists、Build tests、
// Standard Gemma 4）仍是噪声——TC-A-11 第 0 轮量得 5 运行噪声占比 35.9%，加了这一条降到 4.3%。
// 为什么看整个候选而不是逐词：多词专名多由普通词拼成（Claude Code、Hugging Face、Air Street Capital），逐词淘汰会把
// 名字拆散；只要候选里有一个词文档从不当普通词用（Claude、Hugging），整条就还是名字。
// 为什么全大写的词不参与：它们的小写形会撞上别的词（NAV 撞 nav、RAM 撞 ram），小写出现说明不了什么；全大写小标题的
// 残留（IN FORCE、THE PULL REQUEST）靠其余的词淘汰，只剩全大写词的（PAGE）淘汰不了——已知的残留噪声。
// 代价：首字母大写的普通词被文档当专名用的一类（夹具里的 Memory、Tier、Session）不再进候选——这类靠大写规则本来就
// 抓不准，归批 B 的定义句观测（T3）。量过"小写次数不少于大写次数才淘汰"的放宽：救得回这三条，也把 Model、Coding、
// Build 这类噪声全放回来（5 运行 36.6%），不采用。
function lowercaseAttested(texts) {
  const set = new Set();
  for (const t of texts) for (const m of t.matchAll(/(?<![A-Za-z0-9À-ɏ])[a-zÀ-ɏ]+(?![A-Za-z0-9À-ɏ])/g)) set.add(m[0]);
  return set;
}
function commonWordCandidate(term, lowerSet) {
  const words = [];
  for (const m of term.matchAll(/[A-Za-zÀ-ɏ]+/g)) if (!/^[A-ZÀ-ɏ]+$/.test(m[0])) words.push(m[0]); // 全大写的缩写不参与
  return words.length > 0 && words.every((w) => lowerSet.has(w.toLowerCase()));
}

// 候选提取（S3）：chunks = [{ nn, text }]（约定按 nn 升序；此处再排一次，firstNn 不依赖调用方）→
// { candidates: [{ term, count, firstNn, kind }] }，按 term 码位序。term 可以是多词的名字跨度。
//   kind：跨度首个词元的形状（camel / caps / medial）。
//   count：该跨度在全部 chunk 的正文视图 + 标题行里的出现次数（D13）。
//   firstNn：首次出现（正文或标题）的 chunk 号。
//   成候选的条件：非停用；至少有一处正文出现的起点过了位置规则——只在标题行、行首、句首出现的跨度不产候选
//   （D13：只在标题里出现的专名归标题树预译与 consistency ④ 管），但它们的出现计入 count 与 firstNn；再过小写佐证。
function collectCandidates(scan) {
  const lowerSet = lowercaseAttested(scan.viewTexts());
  const candidates = [];
  for (const [term, list] of scan.occ) {
    if (scan.info.get(term).stop || !list.some((o) => o.ok)) continue;
    if (commonWordCandidate(term, lowerSet)) continue;
    candidates.push({ term, count: list.length, firstNn: list[0].nn, kind: scan.info.get(term).kind });
  }
  // 码位序：候选是 BMP 字符（含连接符 ·），UTF-16 码元序即码位序
  candidates.sort((a, b) => (a.term < b.term ? -1 : a.term > b.term ? 1 : 0));
  return candidates;
}
export function extractTermCandidates(chunks) {
  return { candidates: collectCandidates(scanChunks(chunks)) };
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

// ---------- 登记表读取与落位判定（术语一致性批 A；S5 / S6 / S7 的 coverage 部分） ----------
//
// 为什么：长文里同一个专名的译法会漂——频次达门槛的每个候选都必须被评审者"落位"到某处（glossary 行 /
// keep-list 三列表 / 带理由的 ignored / scoped），没落位的逐条列出、关卡不放行，评审者补登记后重跑。
// 零信任：候选一律从原文重推导，不读落盘候选件下结论——候选件被删行、改频次、塞假候选都改不了判定。

// keep-list 登记表：loadKeepList（verify-mech.mjs:162-182）的四键之上多读一个可选键 ignored。
// 为什么自己读原始 JSON 而不调 loadKeepList：它只保留 keep / properNouns / abbreviations / scoped 四个键，
// 新加的 ignored 会被丢掉；本模块也不得 import verify-mech（D1）。前四键的取值与它逐式相同，所以返回值
// 可以直接当 keepList 传给 verify()。
// p 为空 → null（同 loadKeepList）；读盘 / 解析失败抛 Error，文案同 loadKeepList。
// ignored 缺省 []；元素缺 term 或 term 为空白的丢弃（非对象元素视同缺 term）。
export function loadRegistry(p) {
  if (!p) return null;
  let raw;
  try {
    raw = fs.readFileSync(p, "utf-8");
  } catch (e) {
    throw new Error(`keep-list 文件读取失败（${p}）：${e.message}`);
  }
  let json;
  try {
    json = JSON.parse(raw);
  } catch (e) {
    throw new Error(`keep-list JSON 解析失败（${p}）：${e.message}`);
  }
  return {
    keep: Array.isArray(json.keep) ? json.keep : [],
    properNouns: Array.isArray(json.properNouns) ? json.properNouns : [],
    abbreviations: Array.isArray(json.abbreviations) ? json.abbreviations : [],
    scoped: json.scoped && typeof json.scoped === "object" ? json.scoped : {},
    ignored: Array.isArray(json.ignored)
      ? json.ignored.filter((e) => e != null && typeof e === "object" && String(e.term ?? "").trim() !== "")
      : [],
  };
}

const lower = (s) => String(s ?? "").toLowerCase();
const hasAsciiLetter = (s) => /[A-Za-z]/.test(s);

// 落位判定（S6；纯函数）。candidates 是 extractTermCandidates 的结果（或任一 [{ term, count, firstNn, kind }]），
// glossary 是 parseGlossary 的结果，registry 是 loadRegistry 的结果或 null（无 keep-list 文件 → 按空表）。
// 只考察 count ≥ minFreq 的候选：examined = 这些候选的个数，resolved = 其中落位的个数。
// 落位规则（逐条按 S6；**不做无条件的子串包含**——那会造成假落位，让关卡形同虚设）：
//   ① glossary：存在条目 g 使 enVariants(g.en) 含 term.toLowerCase()——单向：条目 agent 接得住候选 Agents，
//      条目 Agents 接不住候选 agent（是否对称由标定 TC-A-04 量，不在此"顺手对称化"）；
//   ② keep-list 三列表：有与 term 大小写不敏感相等的条目（整串相等，不 trim、不做单复数归一）；
//   ③ ignored：term 大小写不敏感相等且 reason.trim() 非空（非字符串 reason 视同空）；
//   ④ scoped：term 是 scoped 的键（原样查找，同 checkKeepList 的 scoped[t]）但不在三列表 → 落位并出 WARN——
//      死键是登记表自身的事实，候选已由 glossary / ignored 落位时 WARN 照出；
//   ⑥ 语境内的词级包含（TC-A-11）：term 在 options.contained 里——它的每一处出现都落在某条已登记多词条目的一处
//      出现之内。出现覆盖由 judgeCoverage 从原文算好传进来（本函数不读盘）；contained 缺省为空集。
//   ⑤ 都不是 → unresolved：只有理由为空的 ignored 条目 → why = "ignored 理由为空"；其余 → why = "未落位"。
// warns 是字符串数组，每条自带前缀词。考察范围：scoped 死条目、登记冲突只看入关候选；ignored 非候选看
// 任何频次的候选（S18：options.returned 里的英文——译者回传英文的小写，不经 annoKey——不报）；多源一译与候选无关。
// 顺序确定：逐候选（码位序）的 scoped 死条目、登记冲突 → ignored 非候选（登记表顺序）→ 多源一译（术语表顺序）。
export function resolveCoverage(candidates, glossary, registry, { minFreq = 3, contained = null, returned = null } = {}) {
  const cands = Array.isArray(candidates) ? candidates : [];
  const reg = registry ?? {};
  const listKeys = new Set(
    [reg.keep, reg.properNouns, reg.abbreviations].flatMap((l) => (Array.isArray(l) ? l : [])).map(lower)
  );
  const scoped = reg.scoped && typeof reg.scoped === "object" ? reg.scoped : {};
  const ignored = (Array.isArray(reg.ignored) ? reg.ignored : [])
    .map((e) => ({ term: String(e?.term ?? ""), reason: typeof e?.reason === "string" ? e.reason : "" }))
    .filter((e) => e.term.trim() !== "");
  const gEntries = (Array.isArray(glossary) ? glossary : [])
    .filter((g) => g != null && typeof g.en === "string")
    .map((g) => ({ g, variants: enVariants(g.en) }));
  const candKeys = new Set(cands.map((c) => lower(c?.term)));
  const covered = contained instanceof Set ? contained : new Set(contained ?? []);
  const returnedSet = returned instanceof Set ? returned : new Set(returned ?? []);

  const unresolved = [];
  const warns = [];
  let examined = 0;
  let resolved = 0;
  for (const c of cands) {
    if (!(c.count >= minFreq)) continue;
    examined++;
    const term = String(c.term);
    const tl = term.toLowerCase();
    const gHits = gEntries.filter((x) => x.variants.includes(tl)).map((x) => x.g);
    const inLists = listKeys.has(tl);
    const igHits = ignored.filter((e) => e.term.toLowerCase() === tl);
    const scopedDead = Object.hasOwn(scoped, term) && !inLists;
    // "存在"一条理由非空的 ignored 即落位；"只有"空理由条目才算「ignored 理由为空」
    if (gHits.length || inLists || igHits.some((e) => e.reason.trim() !== "") || scopedDead || covered.has(term)) {
      resolved++;
    } else {
      unresolved.push({ term, count: c.count, firstNn: c.firstNn, kind: c.kind, why: igHits.length ? "ignored 理由为空" : "未落位" });
    }
    if (scopedDead) {
      warns.push(`scoped 死条目：${term}（scoped 的键不在 keep / properNouns / abbreviations 三列表里，chunk 限定不生效——补进三列表或删除该键）`);
    }
    if (inLists) {
      // term 同时落位 keep-list 与 glossary，且 glossary 译名是纯中文（不含 ASCII 字母）——两处指令互相矛盾
      for (const g of gHits) {
        if (g.zh && !hasAsciiLetter(g.zh)) warns.push(`登记冲突：${term}（keep-list 要求保留原文，glossary 译作「${g.zh}」）`);
      }
    }
  }
  // 回传过的英文不报（S18）：译者回传的普通词组本来就不是靠大写规则抽出来的候选，走 ignored 是它的正常终态，不该每次
  // coverage 都报一声。比对用 ignored 的小写对 returned 的元素原样（与 contained 同口径）——不经 annoKey：回传 Agents
  // 不让 ignored agent 免报。
  for (const e of ignored) {
    const key = e.term.toLowerCase();
    if (!candKeys.has(key) && !returnedSet.has(key)) warns.push(`ignored 非候选：${e.term}`);
  }
  // 多源一译：术语表自身的性质，与候选无关——两个不同英文条目的主译名相同且不含 ASCII 字母
  const byZh = new Map();
  for (const { g } of gEntries) {
    if (!g.zh || hasAsciiLetter(g.zh)) continue;
    const ens = byZh.get(g.zh) ?? new Set();
    ens.add(g.en);
    byZh.set(g.zh, ens);
  }
  for (const [zh, ens] of byZh) {
    if (ens.size >= 2) warns.push(`多源一译：「${zh}」← ${[...ens].join("、")}`);
  }
  return { unresolved, warns, examined, resolved };
}

// ---------- 回传归并判定（S18；批 B） ----------
//
// 为什么单列"与表不一致"：只看英文有没有登记的话，同批并行的两个 chunk 一个回传"超级工厂"、一个回传"千兆工厂"，后者会因
// 前者已入表而被判"已归并"，一字不报。单列之后，入表的那个译法就是全文的准绳，别的 chunk 译得不一样当场报出，不必等 R8-c
// 复检、也不依赖调用时有没有带 --projection。为什么不另出"跨 chunk 一词多译"清单：入表之后它就是 conflict；归 ignored 的键
// （主 agent 判它不是术语）不再比多译——那是显式决定，理由写在 ignored 里。
//
// resolveReturns(returns, glossary, registry) → { unmerged, conflict, stale, merged }（纯函数）。
//   returns = [{ nn, entries, text }]：entries 是 parseReturnLedger 的 entries；text 是该 chunk 的现译文——没有译文的 chunk 不传，
//   没给 text（非字符串）的回传不判 stale。glossary 是 parseGlossary 的结果或 null，registry 是 loadRegistry 的结果或 null；
//   为 null 时对应的规则跳过——没有表就没有终态，回传落 unmerged。returns 为 null / 空 → 四表皆空。
// 逐条回传（chunk 号升序、文件内行序）判三种结果，互斥，顺序即优先级：
//   1. stale（译法不在译文里）：text 不含 zh（子串包含，同 R8-c 的命中判定）。为什么硬判：回传件是译文的台账，修复环里改了
//      译法就得同步改它——与裁定台账同一条纪律；台账可信了，下面两条才可信。
//   2. unmerged（未归并）：en 没有任何终态。终态按 S6 的前三条判：① glossary 条目的 enVariants(g.en) 含回传英文的小写（单向）；
//      ② keep-list 三列表有大小写不敏感相等的条目；③ ignored 有大小写不敏感相等的 term 且理由非空。不用 ④ scoped 与
//      ⑥ 语境内包含——那是给机械候选的；回传是译者写下的串，入表时照抄即可。why 取「ignored 理由为空」（只有空理由的
//      ignored 条目时）或「未归并」。
//   3. conflict（与表不一致）：en 经 ① 落在 glossary（取表序第一条命中），而 zh 不在该条目的主译名与别名里。
//   其余 → merged（where = 落在哪里：glossary / keep-list / ignored，按 ① ② ③ 取第一条命中的）。
// 元素形状：三张问题表 { nn, en, zh, why }，conflict 另带 zhMain（该条目的主译名——S19 文案「已登记为「…」」要用）；merged 为
// { nn, en, zh, where }。why 的字面值就是 S19 三条文案的标签：未归并 / ignored 理由为空 / 与表不一致 / 不在译文里。
// 空 en / zh 的条目跳过（parseReturnLedger 不会产出；手搭夹具时防崩）。不改动入参。
export function resolveReturns(returns, glossary, registry) {
  const reg = registry ?? {};
  const listKeys = new Set(
    [reg.keep, reg.properNouns, reg.abbreviations].flatMap((l) => (Array.isArray(l) ? l : [])).map(lower)
  );
  const ignored = (Array.isArray(reg.ignored) ? reg.ignored : [])
    .map((e) => ({ term: String(e?.term ?? ""), reason: typeof e?.reason === "string" ? e.reason : "" }))
    .filter((e) => e.term.trim() !== "");
  const gEntries = (Array.isArray(glossary) ? glossary : [])
    .filter((g) => g != null && typeof g.en === "string")
    .map((g) => ({ g, variants: enVariants(g.en) }));
  const nnOf = (nn) => {
    const n = Number(nn);
    return Number.isFinite(n) ? n : 0;
  };
  const list = (Array.isArray(returns) ? returns : [])
    .filter((r) => r != null)
    .map((r) => ({ nn: r.nn, entries: Array.isArray(r.entries) ? r.entries : [], text: r.text }))
    .sort((a, b) => nnOf(a.nn) - nnOf(b.nn));

  const unmerged = [];
  const conflict = [];
  const stale = [];
  const merged = [];
  for (const r of list) {
    const hasText = typeof r.text === "string";
    for (const e of r.entries) {
      if (e == null) continue;
      const en = String(e.en ?? "");
      const zh = String(e.zh ?? "");
      if (en === "" || zh === "") continue;
      const tl = en.toLowerCase();
      if (hasText && !r.text.includes(zh)) {
        stale.push({ nn: r.nn, en, zh, why: "不在译文里" });
        continue;
      }
      const gHits = gEntries.filter((x) => x.variants.includes(tl)).map((x) => x.g);
      const inLists = listKeys.has(tl);
      const igHits = ignored.filter((x) => x.term.toLowerCase() === tl);
      if (!gHits.length && !inLists && !igHits.some((x) => x.reason.trim() !== "")) {
        unmerged.push({ nn: r.nn, en, zh, why: igHits.length ? "ignored 理由为空" : "未归并" });
        continue;
      }
      if (gHits.length) {
        const g = gHits[0];
        const aliases = Array.isArray(g.aliases) ? g.aliases : [];
        if (![g.zh, ...aliases].includes(zh)) {
          conflict.push({ nn: r.nn, en, zh, why: "与表不一致", zhMain: g.zh ?? "" });
          continue;
        }
      }
      merged.push({ nn: r.nn, en, zh, where: gHits.length ? "glossary" : inLists ? "keep-list" : "ignored" });
    }
  }
  return { unmerged, conflict, stale, merged };
}

// ---------- 语境内的词级包含（TC-A-11） ----------
//
// 为什么：跨度语法吸收不了名字里的小写词与连接词（SK hynix、Center for AI Safety、League of Legends）、所有格与括注
// （Liars' Bench、Adam's Law、Pair(s)）、带冒号的阶段名（Stage 3: Build）、以句首功能词起头的刊名（The Economist）——
// 这些名字里的名字词元仍是单词候选，整串相等接不住。候选的每一处出现都落在某条已登记多词条目的一处出现之内时，
// 它并没有被单独使用，译法随那条条目走，算落位。
// 为什么必须是"每一处"：无条件的词级包含会把真缺口藏起来——State-of-AI 里 Google 单独用了 19 次、只登记了
// Google DeepMind，单独使用就是缺口，不能算落位。
// 已登记条目的出现怎么认：条目原文按空白拆成段、段间允许同一行内的任意空白（不跨行——跨行会把两个挨着的词拼成一条
// 假条目）、大小写不敏感（与整串相等同一口径：登记 Air Street Capital 也接得住全大写的 AIR STREET CAPITAL）、
// 两端以字母数字为界、后面不紧跟 ".数字"（Opus 5 不算出现在 Opus 5.5 里）。只有含 ≥2 个字母数字段的条目才可能
// 包住别的词，单词条目不参与。

// 条目 → 匹配它全部出现的正则；只有一个字母数字段的条目返回 null
function entryPattern(entry) {
  const runs = String(entry ?? "").match(/[A-Za-z0-9]+/g) ?? [];
  if (runs.length < 2) return null;
  return `(?<![A-Za-z0-9])(?:${String(entry).trim().split(/\s+/).map(escRe).join("[^\\S\\n]+")})(?![A-Za-z0-9]|\\.[0-9])`;
}
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// 区间覆盖索引：starts 升序，maxEnd[i] = 前 i + 1 个区间里最大的右端点。
// covers(s, e) ⟺ 存在单个区间 [a, b) 使 a ≤ s 且 e ≤ b——必须是同一条目的一处出现包住整条候选，相邻两条拼起来不算。
function coverIndex(intervals) {
  intervals.sort((x, y) => x[0] - y[0]);
  const starts = intervals.map((x) => x[0]);
  const maxEnd = [];
  let cur = -1;
  for (const [, e] of intervals) { cur = Math.max(cur, e); maxEnd.push(cur); }
  return {
    covers(s, e) {
      let lo = 0;
      let hi = starts.length; // 二分：最后一个 start ≤ s 的下标 + 1
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (starts[mid] <= s) lo = mid + 1;
        else hi = mid;
      }
      return lo > 0 && maxEnd[lo - 1] >= e;
    },
  };
}

// 算出"每一处出现都被已登记多词条目包住"的候选：Set<term>。纯函数。
// scan 是 scanChunks 的结果（候选与出现位置同源）；countAtLeast 以下的候选不参与（调用方只考察达门槛的）。
// 每条条目各自扫一遍：条目之间会嵌套（SWE-bench 与 SWE-bench Lite、Terminal-Bench 与 Terminal-Bench 2.0），
// 并成一条交替正则时同一位置只有先试到的那条算数，长条目的出现会丢。实测不慢：State-of-AI 的 653 条专名 × 13 个 chunk
// 约 160 毫秒。
function containedTerms(scan, glossary, registry, countAtLeast = 1) {
  const add = (entry) => {
    const p = entryPattern(entry);
    if (p) patterns.push(new RegExp(p, "gi"));
  };
  const patterns = [];
  for (const g of Array.isArray(glossary) ? glossary : []) if (g != null) add(g.en);
  const reg = registry ?? {};
  for (const k of ["keep", "properNouns", "abbreviations"]) for (const e of Array.isArray(reg[k]) ? reg[k] : []) add(e);
  const out = new Set();
  if (!patterns.length) return out;
  const covers = scan.viewTexts().map((text) => {
    const iv = [];
    for (const re of patterns) for (const m of text.matchAll(re)) iv.push([m.index, m.index + m[0].length]);
    return coverIndex(iv);
  });
  for (const [term, list] of scan.occ) {
    if (list.length < countAtLeast) continue;
    if (list.every((o) => covers[o.ci].covers(o.s, o.e))) out.add(term);
  }
  return out;
}

// 落盘候选件与重推导不一致时的提示（S8 文案逐字）
const CANDIDATES_STALE_WARN = "候选件与重推导不一致——判以重推导为准，建议重跑 termbase.mjs --verb candidates";

// 覆盖判定的编排：读盘之后的输入 → 判定结果。CLI 与终检（TC-A-05）共用这一条路径——终检手里只有 inv
// （工作目录清单），要在不调 CLI 的情况下走同一判定。纯函数：不读盘、不写盘。
//   chunks：[{ nn, text }]（chunk 原文；候选从这里重推导，S3）
//   glossary：parseGlossary 的结果（缺术语表 → null / []）；registry：loadRegistry 的结果或 null
//   candidatesOnDisk：落盘候选件全文；null（文件不存在）→ 不比对。非 null 时须同时给 originalSha 与
//   chunkCount（candidates 动词写盘时的同参数）——不一致只追加一条 warns，不影响判定。
// 候选与出现位置出自同一次扫描：语境内包含（containedTerms）用的是候选 count 的同一份出现，判据才对得上。
// returns（S18）：译者回传，同 resolveReturns 的入参形态 [{ nn, entries, text }]——这里只用 entries 的 en 算成 resolveCoverage 的
// returned（回传英文的小写，不经 annoKey）；缺省 / null 行为不变。
export function judgeCoverage(chunks, glossary, registry, { minFreq = 3, candidatesOnDisk = null, originalSha, chunkCount, returns = null } = {}) {
  const scan = scanChunks(Array.isArray(chunks) ? chunks : []);
  const candidates = collectCandidates(scan);
  const r = resolveCoverage(candidates, glossary, registry, {
    minFreq,
    contained: containedTerms(scan, glossary, registry, minFreq),
    returned: returnedKeys(returns),
  });
  if (candidatesOnDisk != null && candidatesOnDisk !== renderCandidates(candidates, { originalSha, chunkCount })) {
    r.warns.push(CANDIDATES_STALE_WARN);
  }
  return { unresolved: r.unresolved, warns: r.warns, examined: r.examined, resolved: r.resolved, minFreq };
}

// 回传英文的集合（小写，不经 annoKey）——resolveCoverage 的 returned 选项与 judgeCoverage / CLI 的 returns 入参之间只此一处换算。
// 只认字符串、非空的 en；null / 非数组 / 坏元素按空集。
function returnedKeys(returns) {
  const out = new Set();
  for (const r of Array.isArray(returns) ? returns : []) {
    if (r == null) continue;
    for (const e of Array.isArray(r.entries) ? r.entries : []) {
      if (e != null && typeof e.en === "string" && e.en !== "") out.add(e.en.toLowerCase());
    }
  }
  return out;
}

// ---------- 投影正文与选术语表文件（S19 / S20 的地基；批 B） ----------

// 投影正文（S19；纯函数）= 投影文本去掉 `# 源锚：glossary sha … × chunk … 原文 sha …` 这一行（handoff.mjs renderProjection
// 的第二行；行首缩进的也算——与 parseProjection「缩进的 # 也是注释」同口径；行中的不算）。为什么去掉锚行：锚行带着术语表的
// sha，术语表每改一次每个 chunk 的投影文件都会变；去掉它，正文只在这个 chunk 的条目或义项变了时才变——status 据此只让真正
// 受影响的 chunk 复检（S20）。没有锚行的文本原样返回（不是 handoff 格式也一样）；null / undefined → ""。
export function projectionBody(text) {
  return String(text ?? "").replace(/^[ \t]*# 源锚：[^\n]*\n?/gm, "");
}

// 选术语表文件（S15 / S19 / S20 共用一条规则；只读目录）：目录序（readdirSync 的顺序，不排序——与 handoff.mjs / final-gate.mjs
// 的现行写法逐式同值）第一个以 `glossary-` 起头的名字 → path.join(root, 名字)（与 status 的 inv.originalFile 同口径，可直接读）；
// 没有、或 root 为空 → null；目录读不了 → 抛原始错误（同现行写法）。为什么抽成函数：两处选术语表文件用同一条规则，落盘件与
// 终检重推导才不会各选各的表。
export function findGlossaryFile(root) {
  if (!root) return null;
  const name = fs.readdirSync(root).find((f) => /^glossary-/.test(f));
  return name === undefined ? null : path.join(root, name);
}

// ---------- CLI（S7） ----------
//
// node termbase.mjs <workdir> --verb candidates [--json]
// node termbase.mjs <workdir> --verb coverage [--min-freq N] [--json]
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

// coverage 动词的读盘部分（判定之前的全部读；之后交给 judgeCoverage）。只读——不建目录、不写 .tmp。
// glossary-<title>.md 与 keep-list-<title>.json 缺失 → 按空表（术语表 []、登记表 null），不抛错；
// 落盘候选件 termbase/candidates-<title>.md 缺失 → 不比对、不出提示。
// 回传件 termbase/return-chunk-<NN>.md（S17 的命名；文件名须合 RETURN_FILE_RE）有则读、按 NN 升序 → returns（只带 nn 与
// entries：coverage 只用英文；坏行是 verify-mech 的 return-format，这里不管）。为什么 CLI 也要读：术语表更新后重跑 coverage，
// 不读则 CLI 报「ignored 非候选」而终检不报（S18）。命名不合规的文件不读（由 status 报 returnsStray）；读不出来 → 抛 Error →
// exit 2（同登记表解析失败）。
const RETURN_FILE_RE = /^return-chunk-(\d{2,3})\.md$/;
function readReturnFiles(dir) {
  const tbDir = path.join(dir, "termbase");
  const names = (fs.existsSync(tbDir) ? fs.readdirSync(tbDir) : [])
    .map((f) => ({ f, m: f.match(RETURN_FILE_RE) }))
    .filter((x) => x.m)
    .sort((a, b) => Number(a.m[1]) - Number(b.m[1]));
  return names.map((x) => {
    const file = path.join(tbDir, x.f);
    try {
      return { nn: Number(x.m[1]), entries: parseReturnLedger(fs.readFileSync(file, "utf-8")).entries };
    } catch (e) {
      throw new Error(`回传件读取失败（${file}）：${e.message}`);
    }
  });
}
function readCoverageInputs(dir, title) {
  const readOrNull = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf-8") : null);
  const keepListFile = path.join(dir, `keep-list-${title}.json`);
  const registry = fs.existsSync(keepListFile) ? loadRegistry(keepListFile) : null; // 先解析登记表；失败抛出 → exit 2
  return {
    registry,
    glossary: parseGlossary(readOrNull(path.join(dir, `glossary-${title}.md`))),
    candidatesOnDisk: readOrNull(path.join(dir, "termbase", `candidates-${title}.md`)),
    returns: readReturnFiles(dir),
  };
}

// coverage 动词：只读判定（D3）。工作目录异常 / 登记表解析失败 → { exitCode: 2, errors }；
// 否则判定结果 + exitCode（0 = 无未落位；1 = 有未落位——warns 不影响退出码）。
function runCoverage(dir, { minFreq = 3 } = {}) {
  const w = readWorkdir(dir);
  if (w.errors) return { exitCode: 2, errors: w.errors };
  let inputs;
  try {
    inputs = readCoverageInputs(dir, w.title);
  } catch (e) {
    return { exitCode: 2, errors: [e.message] };
  }
  const r = judgeCoverage(w.chunks, inputs.glossary, inputs.registry, {
    minFreq,
    candidatesOnDisk: inputs.candidatesOnDisk,
    originalSha: w.originalSha,
    chunkCount: w.chunks.length,
    returns: inputs.returns,
  });
  return { ...r, exitCode: r.unresolved.length ? 1 : 0 };
}

// coverage 的人话输出（S7）：一行结论 → 逐条未落位 → 逐条提示
function coverageLines(r) {
  const n = r.unresolved.length;
  const head = n
    ? `❌ 覆盖判定未过：频次 ≥${r.minFreq} 的候选 ${r.examined} 个，落位 ${r.resolved} 个，未落位 ${n} 个`
    : `✅ 覆盖判定通过：频次 ≥${r.minFreq} 的候选 ${r.examined} 个，全部落位`;
  const items = r.unresolved.map(
    (u) =>
      `- 候选「${u.term}」（频次 ${u.count}，首现 chunk ${String(u.firstNn).padStart(2, "0")}，${u.kind}）未落位` +
      `${u.why === "未落位" ? "" : `（${u.why}）`}——补 glossary 行 / keep-list 条目 / ignored 带理由后重跑`
  );
  return [head, ...items, ...r.warns.map((x) => `⚠ ${x}`)];
}

function parseArgs(argv) {
  const pos = [];
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--verb") opts.verb = argv[++i];
    else if (a === "--min-freq") { opts.minFreqGiven = true; opts.minFreqRaw = argv[++i]; }
    else if (a === "--json") opts.json = true;
    else if (a === "--help" || a === "-h") opts.help = true;
    else pos.push(a);
  }
  return { pos, opts };
}

const __help = `termbase.mjs — 术语一致性地基模块 + 候选件生成 + 覆盖判定（术语一致性批 A）

用法:
  node termbase.mjs <workdir> --verb candidates [--json]
  node termbase.mjs <workdir> --verb coverage [--min-freq N] [--json]

动词:
  candidates   从 chunks/ 原文抽术语候选（名字跨度：camel / caps / medial 三类形状的词元并成跨度，可以多词；
               停用表与小写佐证过滤），计频次与首现 chunk，
               写 termbase/candidates-<title>.md（幂等重生成：同输入字节相同、无时间戳）。
  coverage     覆盖关卡（只读，不写任何文件）：频次 ≥ N（缺省 3）的候选逐个判落位——glossary 行 /
               keep-list 三列表 / 带理由的 ignored / scoped / 语境内的词级包含（每一处出现都在某条已登记
               多词条目的一处出现之内）；没落位的逐条列出，补登记后重跑。
               零信任：候选一律从 chunks/ 原文重推导，不拿落盘候选件下结论（它与重推导不一致只提示）。
               回传过的英文（termbase/return-chunk-<NN>.md 译者回传台账里的）不报「ignored 非候选」。
  两个动词都目录自读：original-<title>.md 定 title；chunks/ 下 chunk-<NN[X]>-<slug>.md 按 NN 排序；
  coverage 另读 glossary-<title>.md 与 keep-list-<title>.json（缺失按空表），以及 termbase/return-chunk-<NN>.md（有则读）。

--json: candidates → { candidates, outPath }；coverage → { unresolved, warns, examined, resolved, minFreq }
        （出错时 { exitCode, errors }）

退出码: 0 正常（coverage 无未落位）/ 1 coverage 有未落位，或用法错（缺 --verb、未知动词、--min-freq 非法——
       用法错只走 stderr）/ 2 工作目录异常（缺 original-<title>.md 或 chunks/ 无 chunk）或 keep-list 解析失败或回传件读取失败 /
       4 symlink 调用防呆（S3⑤）`;

// S3⑤ symlink 调用防呆：经 symlink 调用（argv[1] ≠ realpath）时 CLI 守卫将静默失配——前置拦截
{ const g = symlinkCliGuard(process.argv[1]); if (g) { console.error(g.msg); process.exit(4); } }
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const { pos, opts } = parseArgs(process.argv.slice(2));
  if (opts.help || pos.length < 1) {
    console.log(__help);
    process.exit(pos.length < 1 && !opts.help ? 1 : 0);
  }
  if (!opts.verb) { console.error("❌ 缺 --verb（candidates / coverage）"); process.exit(1); }
  if (opts.verb !== "candidates" && opts.verb !== "coverage") { console.error(`❌ 未知动词：${opts.verb}`); process.exit(1); }
  // --min-freq 只属于 coverage；非整数或 < 1 → 用法错（同缺 --verb：exit 1、只走 stderr、不碰工作目录）
  let minFreq = 3;
  if (opts.verb === "coverage" && opts.minFreqGiven) {
    const raw = opts.minFreqRaw;
    if (typeof raw !== "string" || !/^\d+$/.test(raw) || Number(raw) < 1) {
      console.error(`❌ --min-freq 须为 ≥1 的整数（收到：${raw === undefined ? "缺值" : raw}）`);
      process.exit(1);
    }
    minFreq = Number(raw);
  }
  const workdir = path.resolve(pos[0]);
  const r = opts.verb === "coverage" ? runCoverage(workdir, { minFreq }) : runCandidates(workdir);
  if (opts.json) {
    const payload =
      r.exitCode === 2 ? { exitCode: r.exitCode, errors: r.errors }
      : opts.verb === "coverage" ? { unresolved: r.unresolved, warns: r.warns, examined: r.examined, resolved: r.resolved, minFreq: r.minFreq }
      : { candidates: r.candidates, outPath: r.outPath };
    console.log(JSON.stringify(payload, null, 2));
  } else if (r.exitCode === 2) {
    for (const e of r.errors) console.error(`❌ ${e}`);
  } else if (opts.verb === "coverage") {
    for (const line of coverageLines(r)) console.log(line);
  } else {
    console.log(`✅ 候选件已写入 ${path.relative(workdir, r.outPath)}（chunk ${r.chunkCount} 个｜候选 ${r.candidates.length} 个）`);
  }
  process.exit(r.exitCode);
}
