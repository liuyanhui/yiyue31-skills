// termbase.mjs — xl-translator 术语一致性的地基模块（术语表 / 裁定台账 / 精选表解析 + 形态归一 + sha 锚 / 原子写
//                + 术语候选提取 / 候选件渲染 + 登记表读取 / 覆盖判定 + 括注匹配 / 括注重复聚合）
//
// 依赖纪律（D1 / S1）：import 只允许 node:fs、node:path、node:crypto、node:url、./cli-guard.mjs。
// 为什么：handoff.mjs 已 import status.mjs，本模块若反向 import status / handoff / verify-mech /
// final-gate 即成环——所有 import 方只能指向本模块，方向单一。
//
// 单一事实源（D2）：parseGlossary / enVariants 自 handoff.mjs 迁入，parseLedger / parseSpecialPhrases
// 自 final-gate.mjs 迁入，括注匹配 englishAnnotationMatches / fenceAwareAnnotationMatches 自 verify-mech.mjs
// 迁入（TC-A-06）；原处改为再导出，调用方与测试的 import 路径不动。迁入函数对同一输入输出
// 不变；parseGlossary 只在表头识别上变（字面比对 → 结构化识别，S2）。
//
// 确定性：产物无时间戳（sha 锚是内容派生），同输入重跑字节相同（M5 同款纪律）。
// CLI：node termbase.mjs <workdir> --verb candidates [--json]
//      node termbase.mjs <workdir> --verb coverage [--min-freq N] [--json]（S7；文末）；被 import 时零副作用。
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

// ---------- 括注匹配（fork 源继承；TC-A-06 做法B 自 verify-mech.mjs 迁入，原处再导出） ----------
//
// 为什么在这里：括注重复判定（duplicateAnnotations）与 status.mjs 的状态推导都要用同一套围栏感知匹配，
// 而 verify-mech.mjs 已 import status.mjs——匹配函数留在那边，status 要么反向 import 成环，要么另抄一份正则。
// 迁入后只有这一份实现；函数体逐字未改，对同一输入输出不变（迁移前实取的输出钉在 termbase.test.mjs）。

// 括注（英文）定义：半角 ( ) 与全角（ ）都计入，括注内须含 ≥2 个连续 ASCII 字母。
// final-gate G3 括注对账复用同一匹配（同源——两处口径不一致时对账必误伤）。
export function englishAnnotationMatches(text) {
  const out = [];
  const re = /[（(]([^()（）]*?)[)）]/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (/[a-zA-Z]{2,}/.test(m[1])) out.push(m[1]);
  }
  return out;
}

// B1 围栏豁免（2026-09-14 M3 回写）：G3 括注对账时剥离围栏代码块——块内英文括注
// 是代码本体而非译文注释，计入集合则必然 extra 误报（M3 实证 39 项，靠兜底台账人力消解）。
// 与 stripMechanical 的围栏剥离同源（``` 和 ~~~），但仅替换为空格不做其他剥离。
export function fenceAwareAnnotationMatches(text) {
  const stripped = String(text ?? "")
    .replace(/```[^\n`]*\n?[\s\S]*?```/g, " ")
    .replace(/~~~[^\n~]*\n?[\s\S]*?~~~/g, " ");
  return englishAnnotationMatches(stripped);
}

// ---------- 括注重复（S9；TC-A-06） ----------
//
// 为什么：首现括注全文只该保留一处（adjudicate-prompt.md），但裁定是逐 chunk 并行做的——同一术语会在
// 多个 chunk 的台账里各保留一次，只有跨 chunk 聚合才看得见。同 chunk 的重复不靠台账判：台账解析
// 返回集合、相同的行被折叠，判据只能是译文里同一括注的出现次数（D14）。

// 括注豁免——跨 chunk 与同 chunk 两条路径同一规则（S9）：以 http:// 或 https:// 开头的，或在精选表
// 左值集合里的。左值比对是**原样相等**：精选表是逐字冻结格式，兑现时也按左值逐字呈现，不归一大小写与单复数。
// exempt 接受 Set 或任意可迭代；null / 缺省按空集。
export function isExemptAnnotation(s, exempt) {
  const t = String(s ?? "");
  if (/^https?:\/\//.test(t)) return true;
  return (exempt instanceof Set ? exempt : new Set(exempt ?? [])).has(t);
}

// 同 chunk 括注重复（S9）：译文 text 里同一括注出现 ≥2 次的逐键报 { key, count }——同一括注 = 按 annoKey
// 归一后同键（«agent» 与 «Agents» 同判，D6）；只留 count ≥2 的，按键在译文里的首现顺序。
// 判据是译文的出现次数，不看台账行数（D14）。围栏内的括注不计（块内英文括注是代码本体）。
// 纯函数：status 推导与终检（final-gate 第 6.5 段）两个消费方共用，判定只有这一处；verify-mech.mjs 再导出。
export function duplicateAnnotations(text, { exempt } = {}) {
  const counts = new Map();
  for (const raw of fenceAwareAnnotationMatches(text)) {
    const s = raw.trim(); // 与 final-gate G3 对账的 actual 集合同样 trim
    if (isExemptAnnotation(s, exempt)) continue;
    const key = annoKey(s);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts].filter(([, count]) => count >= 2).map(([key, count]) => ({ key, count }));
}

// 跨 chunk 括注重复（纯函数）。ledgers = [{ nn, keep }]，keep 即 parseLedger(text).keep（集合）。
// 同一归一键（annoKey）出现在 ≥2 个不同 chunk 的保留集里 → cross 一条：owner = 最小的 chunk 号
// （全文首现保留处），violators = 其余 chunk 号（升序）。URL 括注与精选表左值不参与。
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

// 停用表（S3 初稿 + TC-A-04 标定增补；按候选原样匹配）。
// 只收与具体文档无关的通用词，不收语料里的专名。停用词若在文档里另作专名（如姓氏 May），评审者人工补登，不改表。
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
  // 罗马数字（Part II / Part III 一类编号符号，不是术语；IV 在医学文本里另作"静脉注射"缩写，遇到时人工补登）
  "II", "III", "IV", "VI", "VII", "VIII", "IX", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX",
  // 通用缩写与记号：地区缩写（同 Europe / European，译法固定）、全大写常用缩写（同 AI）、财年时间记号（同月份星期）、
  // 单位与货币代码（标定里 US 频次 61、EU 11、UK 11 全是噪声）
  "US", "UK", "EU", "ML", "FY", "YoY", "GB", "TB", "CNY",
  // 全大写的功能词（全大写小标题、图表标签的残留：BEFORE THE PULL REQUEST、IN FORCE；标定里 THE 在 ccr 频次 8）
  "THE", "OF", "AND", "IN", "ON", "TO", "FOR", "BY", "OR", "IS", "NOT", "BUT", "IF", "ARE", "WAS",
  // 带编号的通名（Part 1 / Phase 3 / Figure 2：章节、阶段、图表的编号引用，不是术语）
  "Part", "Section", "Chapter", "Phase", "Stage", "Step", "Figure", "Table", "Player", "Experiment",
  // 句首功能词：定冠词、代词、疑问词、连词、介词、助动词、数量词。位置规则只认左端字符，认不出"伪标题 / 字段标签 /
  // 图表记录与正文粘连"的句首（BEFORE THE PULL REQUEST The work…、Model A The answer is…），标定里 The 在 State-of-AI
  // 频次 149、在 AI-Native-SDLC 109。这些词在行内以大写出现只可能是粘连的句首，从不是术语。
  // 表沿用 measure.mjs 度量脚本的同一份（它当初就是为同一类泄漏写的）。
  "The", "This", "That", "These", "Those", "There", "Then", "They", "Their", "Theirs", "Them", "We", "Our", "Ours", "You",
  "Your", "He", "She", "His", "Her", "Him", "It", "Its", "But", "And", "Or", "Nor", "So", "If", "In", "On", "At", "To",
  "For", "From", "With", "As", "By", "Of", "Is", "Are", "Was", "Were", "Be", "Been", "Being", "Has", "Have", "Had", "Do",
  "Does", "Did", "Not", "No", "Yes", "What", "When", "Where", "Which", "Who", "Whom", "Whose", "Why", "How", "While",
  "Since", "After", "Before", "Because", "Although", "Though", "However", "Even", "Still", "Yet", "Now", "Just", "Most",
  "Many", "Some", "Any", "All", "Both", "Each", "Every", "One", "Two", "Three", "First", "Second", "Also", "More", "Less",
  "Than", "Per", "Via", "About", "Across", "Over", "Under", "Into", "Out", "Up", "Down", "Such", "Other", "Another", "Only",
  "Same", "New", "Old", "Several", "Half", "Full",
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

// 三类规则（S3 初稿，TC-A-04 标定后定稿）。三类形状互斥：一个词只有一种类别。
// 词尾边界含拉丁扩展字母（À-ɏ：ő ć á é ü ñ …）：不然 Erdős / Gordić / Nicolás 会被截成 Erd / Gordi / Nicol——
// 截出来的半截词永远不是术语（标定实测这三个都是量法假信号）。
const LATIN_TAIL = "\\u00C0-\\u024F";
const CAMEL_RE = new RegExp(`(?<![A-Za-z0-9])[A-Z][a-z0-9]+(?:[A-Z][A-Za-z0-9]*)+(?![A-Za-z0-9${LATIN_TAIL}])`, "g"); // 内部含大写的鸟形词
const CAPS_RE = /(?<![A-Za-z0-9])[A-Z]{2,}(?![A-Za-z0-9])/g; // 全大写缩写，两个字母起
const MEDIAL_RE = new RegExp(`(?<![A-Za-z])[A-Z][a-z]{2,}(?![A-Za-z${LATIN_TAIL}-])`, "g"); // 句中大写词——只看正文、逐行
// medial 的位置规则：命中处左侧文本（右去空白）为空 → 行首，跳过；左端字符不在下述集合 → 跳过。
// 为什么是白名单而不是黑名单：标定（TC-A-04）实测初稿的 21 个跳过字符漏了一整类——下划线强调标记（__Prerequisites__）、
// 项目符号与对勾字形（● Companies、✓ Correct）、百分号（65% 78% Need）、全角冒号、右花括号，6 个语料里 19 个候选
// 只凭这些位置入关，全是标签与普通词；黑名单逐个补必漏，所以反过来定义什么算"句中"。
// 左端是字母 / 数字 / 逗号 / 右括号右引号 / 列表连接符 / 提及符才算句中：标定里 Nathan · Benaich、Hellman & Friedman、
// TCS + Infosys、"…going.” Altman"、99-1 Senate vote、2025 Trump signs 这些位置后面是真名字，不能一刀切地跳。
// 左端是字母时既有专名也有普通词（Claude Code、Nathan Benaich 的后半截是登记过的整串）——这一类标定里量出来
// 是噪声大头，但"左邻是大写词就跳"会误伤 Decagon's Autopilot、OpenAI Codex、Matthew Koen 这类未登记的名字，没有采用。
const MEDIAL_KEEP_LEFT_RE = /[A-Za-z0-9,)\]&+·”’@#]/;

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
        if (!left || !MEDIAL_KEEP_LEFT_RE.test(left[left.length - 1])) continue;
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
// 落位规则（逐条按 S6，**不做子串包含，两个方向都不做**——子串包含会造成假落位，让关卡形同虚设）：
//   ① glossary：存在条目 g 使 enVariants(g.en) 含 term.toLowerCase()——单向：条目 agent 接得住候选 Agents，
//      条目 Agents 接不住候选 agent（是否对称由标定 TC-A-04 量，不在此"顺手对称化"）；
//   ② keep-list 三列表：有与 term 大小写不敏感相等的条目（整串相等，不 trim、不做单复数归一）；
//   ③ ignored：term 大小写不敏感相等且 reason.trim() 非空（非字符串 reason 视同空）；
//   ④ scoped：term 是 scoped 的键（原样查找，同 checkKeepList 的 scoped[t]）但不在三列表 → 落位并出 WARN——
//      死键是登记表自身的事实，候选已由 glossary / ignored 落位时 WARN 照出；
//   ⑤ 只有理由为空的 ignored 条目 → why = "ignored 理由为空"；其余 → why = "未落位"。
// warns 是字符串数组，每条自带前缀词。考察范围：scoped 死条目、登记冲突只看入关候选；ignored 非候选看
// 任何频次的候选；多源一译与候选无关。顺序确定：逐候选（码位序）的 scoped 死条目、登记冲突 →
// ignored 非候选（登记表顺序）→ 多源一译（术语表顺序）。
export function resolveCoverage(candidates, glossary, registry, { minFreq = 3 } = {}) {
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
    if (gHits.length || inLists || igHits.some((e) => e.reason.trim() !== "") || scopedDead) {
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
  for (const e of ignored) {
    if (!candKeys.has(e.term.toLowerCase())) warns.push(`ignored 非候选：${e.term}`);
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

// 落盘候选件与重推导不一致时的提示（S8 文案逐字）
const CANDIDATES_STALE_WARN = "候选件与重推导不一致——判以重推导为准，建议重跑 termbase.mjs --verb candidates";

// 覆盖判定的编排：读盘之后的输入 → 判定结果。CLI 与终检（TC-A-05）共用这一条路径——终检手里只有 inv
// （工作目录清单），要在不调 CLI 的情况下走同一判定。纯函数：不读盘、不写盘。
//   chunks：[{ nn, text }]（chunk 原文；候选从这里重推导，S3）
//   glossary：parseGlossary 的结果（缺术语表 → null / []）；registry：loadRegistry 的结果或 null
//   candidatesOnDisk：落盘候选件全文；null（文件不存在）→ 不比对。非 null 时须同时给 originalSha 与
//   chunkCount（candidates 动词写盘时的同参数）——不一致只追加一条 warns，不影响判定。
export function judgeCoverage(chunks, glossary, registry, { minFreq = 3, candidatesOnDisk = null, originalSha, chunkCount } = {}) {
  const { candidates } = extractTermCandidates(Array.isArray(chunks) ? chunks : []);
  const r = resolveCoverage(candidates, glossary, registry, { minFreq });
  if (candidatesOnDisk != null && candidatesOnDisk !== renderCandidates(candidates, { originalSha, chunkCount })) {
    r.warns.push(CANDIDATES_STALE_WARN);
  }
  return { unresolved: r.unresolved, warns: r.warns, examined: r.examined, resolved: r.resolved, minFreq };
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
function readCoverageInputs(dir, title) {
  const readOrNull = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf-8") : null);
  const keepListFile = path.join(dir, `keep-list-${title}.json`);
  const registry = fs.existsSync(keepListFile) ? loadRegistry(keepListFile) : null; // 先解析登记表；失败抛出 → exit 2
  return {
    registry,
    glossary: parseGlossary(readOrNull(path.join(dir, `glossary-${title}.md`))),
    candidatesOnDisk: readOrNull(path.join(dir, "termbase", `candidates-${title}.md`)),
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
  candidates   从 chunks/ 原文抽术语候选（camel / caps / medial 三类，停用表过滤），计频次与首现 chunk，
               写 termbase/candidates-<title>.md（幂等重生成：同输入字节相同、无时间戳）。
  coverage     覆盖关卡（只读，不写任何文件）：频次 ≥ N（缺省 3）的候选逐个判落位——glossary 行 /
               keep-list 三列表 / 带理由的 ignored / scoped；没落位的逐条列出，补登记后重跑。
               零信任：候选一律从 chunks/ 原文重推导，不拿落盘候选件下结论（它与重推导不一致只提示）。
  两个动词都目录自读：original-<title>.md 定 title；chunks/ 下 chunk-<NN[X]>-<slug>.md 按 NN 排序；
  coverage 另读 glossary-<title>.md 与 keep-list-<title>.json（缺失按空表）。

--json: candidates → { candidates, outPath }；coverage → { unresolved, warns, examined, resolved, minFreq }
        （出错时 { exitCode, errors }）

退出码: 0 正常（coverage 无未落位）/ 1 coverage 有未落位，或用法错（缺 --verb、未知动词、--min-freq 非法——
       用法错只走 stderr）/ 2 工作目录异常（缺 original-<title>.md 或 chunks/ 无 chunk）或 keep-list 解析失败 /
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
