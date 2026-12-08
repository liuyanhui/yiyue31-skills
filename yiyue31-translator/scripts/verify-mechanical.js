"use strict";

// verify-mechanical.js — 翻译后机械校验关卡（脚本管机械、审校管语义）
//
// 校验项（任一 FAIL → 退出码 1，打回重做）：
//   1. 代码块 / 行内代码（反引号定界）：原文 ⊆ 译文（逐个 code span 必须在译文中原样出现）。
//      缺失 = 遗漏；相似但不一致 = 误改；译文独有 = 疑似误改（WARN）。
//   2. 内联 SVG（<svg>...</svg>）：逐块字节比对，必须完全一致。
//   3. URL：正则提取，原文每个 URL 必须在译文中原样出现。
//   4. keep-list 存在性：原文中出现的 keep-list 条目（[KEEP] 术语 / 专名 / 全大写缩写）必须在译文中原样保留，未被改写成中文。
//   5. «» 标记残留 = 0：阶段B 必须把所有 «english» 标记裁定完毕，残留即 FAIL。
//   6. 注释密度（仅 WARN）：译文（英文）括注计数（已剔除 URL/代码/markdown 链接与图片目标），
//      超阈值仅告警（计数含金句原文/引用/专名括注，
//      无法机械区分词级 spam；过注硬判留给语义层）。默认 --max-annotations 10，可调。
//   7. 中文正文行句末标点：缺句末标点的中文正文行 > 阈值 → FAIL；1 ~ 阈值 → 仅 WARN。
//      拦"照搬原文无句号行文"的系统性缺失（2026-11-25 一篇 X 长文 112 段漏句号，本关卡与
//      四维审校全部放行，靠人工通读才发现）；零星的短行、图注可能合法无句号，故阈值内只告警。
//      默认 --max-unterminated 2，可调。
//
// CLI: node verify-mechanical.js <original.md> <translated.md> [--keep-list <path>] [--max-annotations N] [--max-unterminated N] [--json]
// Module: const verify = require('./verify-mechanical.js')
//
// 结果落盘：CLI 模式下当 <translated.md> 直接位于 translation 根目录（旁有 original-*.md 佐证
// ——译文即 translated-{title}-zh.md）时，每次运行把结果追加到该目录的 verify-results.json
// （供 verify-pipeline.js 终检交叉核验，防"声称已跑"式伪证）。目录门识别失败或写失败时静默跳过，
// 不影响校验本身。

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// ---------- 文本抽取 ----------

// 反引号定界代码：先抽 fenced 块（连内容），再从剩余文本抽 inline。
function extractCode(text) {
  const blocks = [];
  const inline = [];
  const fencedRe = /```[^\n`]*\n?([\s\S]*?)```/g;
  const stripped = text.replace(fencedRe, (_m, inner) => {
    blocks.push(inner.replace(/\n$/, ""));
    return "";
  });
  const inlineRe = /`([^`\n]+)`/g;
  let im;
  while ((im = inlineRe.exec(stripped)) !== null) {
    inline.push(im[1]);
  }
  return { blocks, inline };
}

function extractSvg(text) {
  const blocks = [];
  const svgRe = /<svg\b[\s\S]*?<\/svg>/g;
  let m;
  while ((m = svgRe.exec(text)) !== null) {
    blocks.push(m[0]);
  }
  return blocks;
}

function extractUrls(text) {
  const urls = [];
  const urlRe = /https?:\/\/[^\s)>"'`，。、）]+/g;
  let m;
  while ((m = urlRe.exec(text)) !== null) {
    urls.push(m[0]);
  }
  return urls;
}

// 统计（英文）括注：半角 ( ) 与全角（ ）都计入，括注内须含 ≥2 个连续 ASCII 字母。
// 防虚高（2026-11-24 实战：报 17/10、人工清点 13）——先剔除机械类英文再计数：
//   fenced/行内代码、markdown 链接与图片的 (url) 目标（锚文本保留）、裸 URL。
// 已知预期差（2026-11-24 评审 P4）：中英混排括注（如"中文（Slack/Teams）"）仍会计数——
// 形式上就是中文（英文）括注，机械层无法与词级 spam 稳定区分；过注硬判留给语义层（Step 6）。
function countEnglishAnnotations(text) {
  const cleaned = text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`\n]+`/g, "")
    .replace(/(!?\[[^\]]*\])\([^)]*\)/g, "$1")
    .replace(/https?:\/\/[^\s)>"'`，。、）]+/g, "");
  const re = /[（(]([^()（）]*?)[)）]/g;
  let count = 0;
  let m;
  while ((m = re.exec(cleaned)) !== null) {
    if (/[a-zA-Z]{2,}/.test(m[1])) count++;
  }
  return count;
}

// ---------- 相似度（bag-of-chars Dice，用于判定"误改" vs "遗漏"）----------

function charBag(s) {
  const bag = new Map();
  for (const ch of s) bag.set(ch, (bag.get(ch) || 0) + 1);
  return bag;
}

function diceSimilarity(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const ba = charBag(a);
  const bb = charBag(b);
  let inter = 0;
  for (const [ch, n] of ba) {
    if (bb.has(ch)) inter += Math.min(n, bb.get(ch));
  }
  return (2 * inter) / (a.length + b.length);
}

const SIMILARITY_THRESHOLD = 0.6;

// 对一组原文字段，相对译文字段做子集 diff。
// 返回 { missing: [...], altered: [{original, closest, similarity}], extra: [...] }
function subsetDiff(originals, translations) {
  const tSet = new Set(translations);
  const missing = [];
  const altered = [];
  for (const o of originals) {
    if (tSet.has(o)) continue;
    let best = null;
    let bestSim = 0;
    for (const t of translations) {
      const sim = diceSimilarity(o, t);
      if (sim > bestSim) {
        bestSim = sim;
        best = t;
      }
    }
    if (bestSim >= SIMILARITY_THRESHOLD) {
      altered.push({ original: o, closest: best, similarity: Math.round(bestSim * 100) / 100 });
    } else {
      missing.push(o);
    }
  }
  const oSet = new Set(originals);
  const extra = translations.filter((t) => !oSet.has(t));
  return { missing, altered, extra };
}

// ---------- keep-list 校验 ----------

function loadKeepList(p) {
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
  };
}

// keep-list 条目在原文中出现、却在译文中消失（被改写）→ 违规。
function checkKeepList(original, translated, keepList) {
  const violations = [];
  for (const term of [...keepList.keep, ...keepList.properNouns, ...keepList.abbreviations]) {
    const t = String(term).trim();
    if (!t) continue;
    if (original.includes(t) && !translated.includes(t)) {
      violations.push(t);
    }
  }
  return violations;
}

// ---------- 句末标点扫描（第 7 项） ----------

const DEFAULT_MAX_UNTERMINATED = 2;
const TERMINAL_PREVIEW_LINES = 5;

const TERMINAL_CHAR_RE = /[。？！；：….?!;:]/;
const HAN_RE = /\p{Script=Han}/u;
// 阶段A 的临时标记（Step 10 才清理）。Step 4.6 检查的是带标记的工作稿：行内金句收尾形如
// …基本构件。（English）{golden quote}**——标记夹在括注与 ** 之间，不先去掉就剥不到句号。
const TEMP_MARKER_RE = /\{(?:golden quote|slang\/idiom)\}/g;
// 整行金句的识别依据：带 {golden quote} 的整行加粗是完整句子，按正文检查（{slang/idiom} 的仍是短语）。
const GOLDEN_QUOTE_MARKER_RE = /\{golden quote\}/;
// 尾部整段括注：全/半角各认一层嵌套（外层（内层））。金句格式 **中文译文。（English original）**
// 的英文原文、词级括注 中文（English）都落在句末——句号在括注内侧，不整段剥掉会把有句号的句子误判。
const TRAILING_PAREN_RE = /(?:（(?:[^（）]|（[^（）]*）)*）|\((?:[^()]|\([^()]*\))*\))$/;
// 收尾的引号与右括号。直引号 " ' 必须认：译文照原文用直引号时句号在引号内（…头像。"），
// 只认弯引号会把已验收译文误判成整篇 FAIL（2026-11-25 automate 实战，5 行提示词引用块全中）。
const TRAILING_QUOTE_RE = /["'”’」』】》）)]$/;
// 行尾 HTML 实体（&nbsp; &mdash; &#160; &#xA0;，可连续多个）：收尾分号是半角 ;，属于句末标点清单，
// 所以必须在句末判定之前当装饰剥掉，否则"页面&nbsp;"会被当成有句号的完整句子。
const TRAILING_ENTITY_RE = /(?:&(?:[A-Za-z][A-Za-z0-9]*|#[0-9]+|#[xX][0-9A-Fa-f]+);)+$/;
// 跨行句子的中间行：以逗号/顿号收尾不是句末。只豁免这两种——在其他位置折行的续行照常计入，
// "段落不空行连着写又通篇不加句号"的系统性缺失才仍然抓得到。
const MID_SENTENCE_RE = /[，、]$/;
const QUOTE_PREFIX_RE = /^(?:\s*> ?)+/;

// 整行加粗/斜体：内侧不得再出现同一收尾符（**加粗** 普通 **加粗** 是两段加粗，不算整行）。
const WHOLE_EMPHASIS_RE = /^(\*\*|__|\*|_)((?!\1)[\s\S])+\1$/;
// 行尾占位符 / 标签：<process>、</div>——字母开头，内部不含尖括号。
const TRAILING_TAG_RE = /<\/?[A-Za-z][^<>]*>$/;
// 列表项：序号认半角与全角数字，闭口符认 .．、)）。半角 . ) 后须有空格（防 2.5 这类小数）；
// 全角闭口符后中文习惯不空格，不作要求。
const LIST_ITEM_RE = /^(?:[-*+]\s|[0-9０-９]+[.)]\s|[0-9０-９]+[．、）])/;
const FENCE_RE = /^ {0,3}(`{3,}|~{3,})(.*)$/;
const INDENTED_CODE_RE = /^(?: {4}|\t)/;
const COMMENT_OPEN_RE = /^ {0,3}<!--/;
// setext 标题的下划线：=== 或 ---（3 个以上，行内没有别的字符）。
const SETEXT_UNDERLINE_RE = /^(?:={3,}|-{3,})$/;

// 结构行：短语而非句子，无句末标点是常态（伪标题 **漏洞 1：…**、条目式清单、元信息头）。
// quoted = 原始行带引用前缀：**标签**：值 的豁免只给它——Step 10 元信息头与源元信息引用块都是 > **标签**：值；
// 不带 > 的同名形态是以加粗标签开头的定义式正文，缺句号要抓。
function isStructuralLine(s, quoted) {
  return (
    /^#{1,6}(?:\s|$)/.test(s) || // 标题
    /^!\[[^\]]*\](?:\([^)]*\)|\[[^\]]*\])$/.test(s) || // 图片行
    /^\|/.test(s) || // 表格行（带前导竖线；无前导竖线的由扫描器的表格态处理）
    /^[-*_]{3,}$/.test(s.replace(/\s/g, "")) || // 分隔线
    (s.includes("<") && s.replace(/<[^>]*>/g, "").trim() === "") || // HTML 标签行（可多个标签连写）
    /^https?:\/\/\S+$/.test(s) || // 纯 URL 行
    /^\[[^\]]*\](?:\([^)]*\)|\[[^\]]*\])$/.test(s) || // 纯链接行
    /^(?:\[\^[^\]]+\]|\[[^\]]+\]):/.test(s) || // 脚注 / 链接引用定义行
    LIST_ITEM_RE.test(s) ||
    (WHOLE_EMPHASIS_RE.test(s) && !GOLDEN_QUOTE_MARKER_RE.test(s)) || // 整行加粗 / 整行斜体（例外见 GOLDEN_QUOTE_MARKER_RE）
    (quoted && /^\*\*[^*]+\*\*：/.test(s)) // **标签**：值 元信息行（仅限带引用前缀）
  );
}

// 汉字判定前先去掉行内代码与链接/图片的 URL 部分（锚文本保留）。
function containsHan(s) {
  return HAN_RE.test(s.replace(/`[^`]+`/g, "").replace(/(!?\[[^\]]*\])\([^)]*\)/g, "$1"));
}

// 行尾占位符 / 标签不是句末：多行提示词在模板槽位处换行（…完成这个目标的：<process>），
// 那是槽位而不是句子结束；顺带覆盖行尾的 HTML 闭合标签。先剥掉收尾的加粗/斜体符与引号再看。
function endsWithTag(s) {
  const t = s.replace(/(?:\*\*|__|\*|_|["'”’」』】》])+$/, "").trimEnd();
  return TRAILING_TAG_RE.test(t);
}

// 先去掉临时标记，再反复剥掉收尾装饰后看末字符。每轮开头先剥行尾 HTML 实体——必须先于句末判定：
// 实体的收尾分号本身就在句末标点清单里，后剥就等于给缺句号的句子补了个句号。
// 之后先试尾部整段括注（它必须先于单个右括号剥，否则金句的 。 会被右括号挡住），
// 再是加粗/斜体收尾符，然后右引号/右括号。
// 以逗号/顿号收尾的是跨行句子的中间行，不算缺句末标点；剥完为空也算有句末标点。
function endsWithTerminalPunct(s) {
  let t = s.replace(TEMP_MARKER_RE, "").trimEnd();
  for (;;) {
    t = t.replace(TRAILING_ENTITY_RE, "").trimEnd();
    if (t === "" || TERMINAL_CHAR_RE.test(t[t.length - 1]) || MID_SENTENCE_RE.test(t)) return true;
    const paren = t.match(TRAILING_PAREN_RE);
    if (paren) {
      t = t.slice(0, paren.index).trimEnd();
    } else if (t.endsWith("*") || t.endsWith("_")) {
      t = t.replace(/(\*\*|__|\*|_)$/, "").trimEnd();
    } else if (TRAILING_QUOTE_RE.test(t)) {
      t = t.slice(0, -1).trimEnd();
    } else {
      return false;
    }
  }
}

// 表格分隔行（--- | ---、|---|---|、| :---: | ---: |）：每格都是 :?-+:? 。
function isTableDelimiterRow(s) {
  const cells = s.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
  return cells.length >= 1 && cells.every((c) => /^:?-+:?$/.test(c));
}

// 扫描译文，返回缺句末标点的中文正文行 [{ line, text }]（line 从 1 起，text = 去掉首尾空白的原行）。
// 不计入：YAML frontmatter（开头 --- 且前 100 行内有闭合 ---）、fenced 代码块（含围栏行）、跨行 HTML 注释、
// 缩进 4 空格或 Tab 的行、去引用标记后的结构行（含 setext 标题与无前导竖线的表格行）、
// 去掉行内代码与链接 URL 后不含汉字的行、以逗号/顿号收尾的跨行中间行、行尾是占位符或标签的行。
function findUnterminatedLines(text) {
  const lines = String(text == null ? "" : text).replace(/^\uFEFF/, "").split(/\r?\n/);
  const found = [];
  let i = 0;
  if (lines[0] !== undefined && lines[0].trim() === "---") {
    // 只有前 100 行内有闭合 --- 才算 frontmatter；否则开头的 --- 是普通分隔线——
    // 不设这道门，一个没闭合的 --- 就能让全文静默豁免。
    const close = lines.slice(1, 100).findIndex((l) => l.trim() === "---");
    if (close !== -1) i = close + 2; // 跳过 frontmatter 正文与闭合行
  }
  let fence = null; // { char, len }：当前围栏
  let inComment = false; // 跨行 HTML 注释态（derive-bilingual 生成的披露注释就是这种形态）
  let inTable = false; // 无前导竖线的表格态
  for (; i < lines.length; i++) {
    const raw = lines[i];
    // 先去引用标记再判围栏与缩进：提示词类文章常把代码块放在引用块里（> ```）。
    // 带着前缀判，围栏永远开不了，引用块里的代码行会被当成缺句末标点的正文。
    const u = raw.replace(QUOTE_PREFIX_RE, "");
    const f = FENCE_RE.exec(u);
    if (fence) {
      // 围栏内的行不论有没有 > 前缀都跳过；闭围栏不带 > 也要能闭合
      if (f && f[1][0] === fence.char && f[1].length >= fence.len && f[2].trim() === "") fence = null;
      continue;
    }
    if (inComment) {
      if (u.includes("-->")) inComment = false;
      continue;
    }
    if (f) {
      fence = { char: f[1][0], len: f[1].length };
      continue;
    }
    if (INDENTED_CODE_RE.test(u)) continue;
    if (COMMENT_OPEN_RE.test(u)) {
      // 单行即闭合的注释整行跳过；没闭合的进入注释态，直到出现 --> 的行
      const open = u.indexOf("<!--");
      if (u.indexOf("-->", open + 4) === -1) inComment = true;
      continue;
    }
    const next = lines[i + 1];
    const nextU = next === undefined ? "" : next.replace(QUOTE_PREFIX_RE, "").trim();
    if (inTable) {
      if (u.trim() === "" || !u.includes("|")) inTable = false; // 表格到空行或不含 | 的行为止，该行按普通行处理
      else continue;
    } else if (u.includes("|") && isTableDelimiterRow(nextU)) {
      inTable = true; // 表头
      continue;
    }
    if (SETEXT_UNDERLINE_RE.test(nextU)) continue; // 下一行是下划线：本行是 setext 标题
    const s = u.trim();
    if (s === "" || isStructuralLine(s, QUOTE_PREFIX_RE.test(raw)) || !containsHan(s)) continue;
    if (!endsWithTag(s) && !endsWithTerminalPunct(s)) found.push({ line: i + 1, text: raw.trim() });
  }
  return found;
}

// ---------- 主校验 ----------

function verify(originalText, translatedText, opts = {}) {
  const keepList = opts.keepList || null;
  const maxAnnotations = opts.maxAnnotations != null ? opts.maxAnnotations : 10;
  // 非整数/负数回落默认：防 --max-unterminated 传错把一道硬判静默关掉
  const maxUnterminated = Number.isInteger(opts.maxUnterminated) && opts.maxUnterminated >= 0 ? opts.maxUnterminated : DEFAULT_MAX_UNTERMINATED;
  const fails = []; // {check, message, detail}
  const warns = [];

  // 1. 代码块 + inline 代码
  const oCode = extractCode(originalText);
  const tCode = extractCode(translatedText);
  const blockDiff = subsetDiff(oCode.blocks, tCode.blocks);
  const inlineDiff = subsetDiff(oCode.inline, tCode.inline);
  for (const b of blockDiff.missing) fails.push({ check: "code-block", message: `代码块缺失（原文有、译文无）：${preview(b)}`, detail: b });
  for (const i of inlineDiff.missing) fails.push({ check: "inline-code", message: `行内代码缺失（原文有、译文无）：${preview(i)}`, detail: i });
  for (const b of blockDiff.altered) fails.push({ check: "code-block", message: `代码块被改动（相似度 ${b.similarity}）：原文「${preview(b.original)}」→ 译文「${preview(b.closest)}」`, detail: b });
  for (const i of inlineDiff.altered) fails.push({ check: "inline-code", message: `行内代码被改动（相似度 ${i.similarity}）：原文「${preview(i.original)}」→ 译文「${preview(i.closest)}」`, detail: i });
  for (const b of blockDiff.extra) warns.push(`译文独有代码块（疑似误改，请人工确认）：${preview(b)}`);
  for (const i of inlineDiff.extra) warns.push(`译文独有行内代码（疑似误改，请人工确认）：${preview(i)}`);

  // 2. SVG
  const oSvg = extractSvg(originalText);
  const tSvg = extractSvg(translatedText);
  const tSvgSet = new Set(tSvg);
  for (const s of oSvg) {
    if (!tSvgSet.has(s)) fails.push({ check: "svg", message: `内联 SVG 字节不一致：原文块在译文中未原样出现`, detail: preview(s) });
  }

  // 3. URL
  const oUrls = extractUrls(originalText);
  const tUrlSet = new Set(extractUrls(translatedText));
  for (const u of oUrls) {
    if (!tUrlSet.has(u)) fails.push({ check: "url", message: `URL 改动或缺失：${u}`, detail: u });
  }

  // 4. keep-list
  if (keepList) {
    const violations = checkKeepList(originalText, translatedText, keepList);
    for (const v of violations) fails.push({ check: "keep-list", message: `keep-list 条目被改写（应原样保留英文）：${v}`, detail: v });
  }

  // 5. «» 残留
  const markerRe = /«[^»]+»/g;
  const residues = translatedText.match(markerRe) || [];
  for (const r of residues) fails.push({ check: "marker-residue", message: `阶段B 未裁定的 «» 标记残留：${r}`, detail: r });

  // 6. 注释密度（仅 WARN，不硬判）
  //    该计数无法区分"金句原文括注(#2/#3) / 引用 / 专名括注 / 数据列表"与真正的"词级 spam(#1)"。
  //    能机械硬判的（代码/URL/SVG/keep-list/«»）已在上面的 FAIL；过注与否的硬判留给语义层
  //    （Step 6 翻译腔检查的"括号英文堆砌"规则 + 阶段B + 注释滥用对抗 pass）。
  const annCount = countEnglishAnnotations(translatedText);
  if (annCount > maxAnnotations) {
    warns.push(`（英文）括注数 ${annCount} > ${maxAnnotations}：含金句原文/引用/专名括注时正常，需语义层判定是否真过注（--max-annotations 可调阈值）`);
  } else if (annCount > maxAnnotations * 0.7) {
    warns.push(`（英文）括注数偏高：${annCount}/${maxAnnotations}，接近阈值`);
  }

  // 7. 中文正文行句末标点
  //    超阈值 = 照搬原文无句号行文的系统性缺失信号 → FAIL；阈值内可能是零星的短行、图注
  //    （机械层分不清"合法省略"与"漏句号"）→ 只 WARN 交人工确认。
  const unterminated = findUnterminatedLines(translatedText);
  if (unterminated.length > maxUnterminated) {
    const shown = unterminated.slice(0, TERMINAL_PREVIEW_LINES);
    fails.push({
      check: "terminal-punct",
      message:
        `中文正文行缺句末标点 ${unterminated.length} 行 > 阈值 ${maxUnterminated}（疑似照搬原文无句号的系统性缺失）：` +
        shown.map((u) => `L${u.line}「${preview(u.text)}」`).join("；") +
        (unterminated.length > shown.length ? ` …（其余 ${unterminated.length - shown.length} 行见 --json 的 detail）` : "") +
        "（--max-unterminated 可调阈值）",
      detail: unterminated.map((u) => ({ line: u.line, text: preview(u.text) })),
    });
  } else if (unterminated.length > 0) {
    warns.push(
      `中文正文行缺句末标点 ${unterminated.length} 行（≤ 阈值 ${maxUnterminated}）：可能是零星的短行或图注，请人工确认：` +
        unterminated.map((u) => `L${u.line}`).join("、")
    );
  }

  return {
    passed: fails.length === 0,
    fails,
    warns,
    stats: { annotationCount: annCount, maxAnnotations, unterminatedCount: unterminated.length, maxUnterminated },
  };
}

function preview(s) {
  const one = String(s).replace(/\s+/g, " ").trim();
  return one.length > 80 ? one.slice(0, 80) + "…" : one;
}

// ---------- 结果落盘 ----------

// 追加一条运行记录到 translation 根目录的 verify-results.json。
// 目录门：译文直接位于 translation 根（旁有 original-*.md 佐证）→ 根 = 所在目录本身。
// 其余布局或任何异常静默跳过（落盘是旁路功能，不能拖垮校验）。
function appendResultLog(translatedPath, record) {
  try {
    const dir = path.dirname(translatedPath);
    let root;
    if (fs.readdirSync(dir).some((f) => /^original-.+\.md$/i.test(f))) {
      root = dir;
    } else {
      return null;
    }
    const logPath = path.join(root, "verify-results.json");
    let entries = [];
    if (!fs.existsSync(logPath)) {
      entries = []; // 首次运行——无历史可续，正常新建（真任务验证发现：此分支误走"损坏"提示）
    } else {
      try {
        entries = JSON.parse(fs.readFileSync(logPath, "utf-8"));
        if (!Array.isArray(entries)) throw new Error("not array");
      } catch (_e) {
        // 损坏/非数组（含 xl {results} 结构）：先备份再重建（评审②-13——静默清空会让历史记录蒸发无痕）
        try { fs.renameSync(logPath, logPath + ".corrupt"); } catch (_e2) { /* 备份失败不阻塞重建 */ }
        console.warn(`⚠ verify-results.json 损坏或非数组，已备份为 ${path.basename(logPath)}.corrupt 并重建`);
        entries = [];
      }
    }
    entries.push(record);
    fs.writeFileSync(logPath, JSON.stringify(entries, null, 2));
    return logPath;
  } catch (_e) {
    return null;
  }
}

// ---------- CLI ----------

function parseArgs(argv) {
  const pos = [];
  const opts = { keepListPath: null, maxAnnotations: null, maxUnterminated: null, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--keep-list") opts.keepListPath = argv[++i];
    else if (a === "--max-annotations") opts.maxAnnotations = parseInt(argv[++i], 10);
    else if (a === "--max-unterminated") opts.maxUnterminated = parseInt(argv[++i], 10);
    else if (a === "--json") opts.json = true;
    else if (a === "-h" || a === "--help") opts.help = true;
    else pos.push(a);
  }
  return { pos, opts };
}

function printHelp() {
  console.log(`verify-mechanical.js — 翻译后机械校验

用法:
  node verify-mechanical.js <original.md> <translated.md> [--keep-list <path>] [--max-annotations N] [--max-unterminated N] [--json]

校验项（FAIL 退出码 1）:
  1. 代码块 / 行内代码：原文 ⊆ 译文（抓遗漏与误改）
  2. 内联 SVG：逐块字节比对
  3. URL：原文每个 URL 须在译文中原样出现
  4. keep-list：原文出现的条目须原样保留英文
  5. «» 标记残留 = 0
  6. （英文）注释密度超阈值 → 仅 WARN（含金句原文/引用/专名括注时正常；过注硬判留给语义层）
  7. 中文正文行句末标点：缺句末标点的正文行 > 阈值（默认 2，--max-unterminated）→ FAIL（拦照搬原文无句号行文的系统性缺失）；阈值内 → 仅 WARN（零星短行/图注可能合法，请人工确认）

退出码: 0 = 通过, 1 = 打回重做`);
}

function runCli(args) {
  const { pos, opts } = parseArgs(args);
  if (opts.help || pos.length < 2) {
    printHelp();
    process.exit(pos.length < 2 && !opts.help ? 1 : 0);
  }
  let originalText, translatedText;
  try {
    originalText = fs.readFileSync(pos[0], "utf-8");
    translatedText = fs.readFileSync(pos[1], "utf-8");
  } catch (e) {
    console.error(`❌ 文件读取失败：${e.message}`);
    process.exit(1);
  }
  let keepList = null;
  if (opts.keepListPath) {
    try {
      keepList = loadKeepList(opts.keepListPath);
    } catch (e) {
      console.error(`❌ ${e.message}`);
      process.exit(1);
    }
  }
  const result = verify(originalText, translatedText, {
    keepList,
    maxAnnotations: opts.maxAnnotations,
    maxUnterminated: opts.maxUnterminated,
  });
  appendResultLog(pos[1], {
    time: new Date().toISOString(),
    original: path.basename(pos[0]),
    translated: path.basename(pos[1]),
    originalSha1: crypto.createHash("sha1").update(originalText).digest("hex").slice(0, 12),
    translatedSha1: crypto.createHash("sha1").update(translatedText).digest("hex").slice(0, 12),
    passed: result.passed,
    failChecks: [...new Set(result.fails.map((f) => f.check))],
    failCount: result.fails.length,
    warnCount: result.warns.length,
  });
  if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    if (result.passed) {
      console.log(`✅ 机械校验通过（注释密度 ${result.stats.annotationCount}/${result.stats.maxAnnotations}）`);
    } else {
      console.log(`❌ 机械校验未通过（${result.fails.length} 项 FAIL）：`);
      for (const f of result.fails) console.log(`  • [${f.check}] ${f.message}`);
    }
    for (const w of result.warns) console.log(`  ⚠ ${w}`);
  }
  process.exit(result.passed ? 0 : 1);
}

if (require.main === module) {
  runCli(process.argv.slice(2));
}

module.exports = {
  extractCode,
  extractSvg,
  extractUrls,
  countEnglishAnnotations,
  diceSimilarity,
  subsetDiff,
  loadKeepList,
  checkKeepList,
  findUnterminatedLines,
  verify,
  runCli,
};
