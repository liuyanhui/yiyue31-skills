// verify-mech.mjs — xl-translator 翻译后机械校验关卡（DESIGN §2 Step 5；Step 10 终检重执行同源）
//
// fork 自 yiyue31-translator/scripts/verify-mechanical.js（一次性拷贝改造，绝不回写源——零共享纪律）。
//
// 校验项（任一 FAIL → 退出码 1，打回）：
//   1. 代码块 / 行内代码：原文 ⊆ 译文（缺失 = 遗漏；相似不一致 = 误改；译文独有 = WARN）
//   2. 内联 SVG：逐块字节一致
//   3. URL：原文每个 URL 须在译文原样出现
//   4. keep-list：原文出现的条目须原样保留英文（fork 源继承，子串比、一字不改）
//  4.5 keep-list 正文保留（新，xl 独有）：剥掉标题双语锚行后，原文**整词**出现的条目（或其单复数形态）须仍以整词在译文正文——
//      两头都按整词（S27，wholeRe）；锚行是原文照录，不算译文保留；只剥锚行，代码与 URL 里的保留照算
//  4.6 keep-list scoped 死键（新，S27；登记类）：scoped 的键不在三列表里 → 从不被检查，FAIL 一条列全；
//      报在死键 scope 列出的 chunk 上（没有 chunk 号 / scope 非非空数组 → 每个 chunk 都报）；处置是改表不动译文，不写 reject 事件（同 10.5 / 10.6）
//   5. «» 残留 = 0
//   6. 数字保真（新）：原文散文中每个数字（含千分位/%）须在译文出现；万/亿换算视作等价。
//      原文"数字 + 量级"（紧跟的大写 K / M / B / T，或隔一个可选空白的 thousand / million / billion / trillion，S29）另认换算值的
//      万 / 亿写法（scaleVariants）——只加不收：裸数字仍在译文里就还是过。
//      单位不硬判——hours→小时、1.5x→1.5 倍是合法转换，硬判必误伤；单位缺失留给审校准确性维度。
//   7. 散文残留英文（新）：剥离机械元素（代码/URL/SVG/括注/keep-list）后，连续英文词 ≥ max-en-run
//      视为整句漏译。括注不算：阶段B 合法产物「中文（English）」里的英文不是漏译。
//   8. 中英间距（新）：中文表意字符与 ASCII 字母/数字直接相邻 = 违规（排版硬判，修完重跑即过）。
//   9. 防空洞化（新）：译文段落数 / 散文长度相对原文低于下限 → 疑似整段漏译或缩写。
//  10. 术语兑现硬判（R8-c，2026-08-31 裁决采纳；M3 前置③实现）：该 chunk 投影条目
//      （handoff.mjs 生成，格式 `English :: 中文 [| 别名]`，# 注释/空行忽略）的既定译名或
//      登记别名未在译文出现即打回（别名放宽防变体写法误伤）。无投影输入（--projection
//      缺省/文件不存在）→ 跳过——投影属逐 chunk 阶段产物，未生成时本判不空转。
//  10.5 译者回传台账格式（新，S19）：回传件 termbase/return-chunk-<NN>.md（S17，译者交稿时写）里解析不了的行每条 FAIL。
//       CLI 在译文位于 translated-chunks/ 下时自动读它（NN 取自译文文件名）；没有回传件 / 空台账 → 跳过
//  10.6 译者回传归并（新，S19）：每条回传按 S18 判三种结果，互斥——未归并 / 与术语表不一致 / 译法不在译文里，每条 FAIL。
//       处置是补登记或改台账、不动译文：这类登记类 FAIL 不写 reject 事件（D17），不占"同 chunk 打回 ≤2"的额度
//
// 单次判定语义：本脚本只做一次判定 + 明确退出码（0=过 / 1=打回+FAIL 清单）。
// 「同 chunk 机械打回 ≤2 次升级」的计数归 status.mjs（M1b），本脚本不读不写计数。
// R8-c 术语兑现硬判已裁决采纳（2026-08-31，见 DESIGN §2 Step 5/§9.3 R22 同源）：该 chunk 投影条目的
// 既定译名或登记别名未在译文出现即打回；实现随 M1b 投影文件格式冻结后落地（先定接口再编码）。
//
// 结果落盘：译文位于 */translated-chunks/ 下时，每次运行追加一条记录到上级 verify-results.json。
//   ⚠ 该文件是流水缓存非事实源：终检（final-gate）不信任它，会对最终译文重跑本脚本。
//   记录带 projectionSha = 投影正文（去掉源锚行）的 sha（S19 / D19）：status 据此判"这个 chunk 的投影在它校验之后变没变"——
//   锚行带着术语表的 sha，术语表每改一次每个 chunk 的投影文件都会变，去掉它正文只在本 chunk 的条目变了时才变。
//
// 自动读（译文位于 */translated-chunks/ 下时，S19 / D18）：回传件 termbase/return-chunk-<NN>.md、术语表（目录序第一个 glossary-*）、
//   登记表（--keep-list 优先，否则目录序第一个 keep-list-*.json）。为什么要自动读登记表：SKILL.md Step 5 的调用行没有 --keep-list，
//   不读的话 keep-list 与 ignored 里已登记的回传会被成批误报"未归并"。读到的登记表同时当 keepList 传给 verify()（S27）：第 4 / 4.5 / 4.6 项
//   在标准调用里照跑——终检一直带着 keep-list 调 verify()，此前标准调用的口径与它不同；译文不在该目录下又没给 --keep-list → 三项照旧不跑。
//   --chunk-nn 没给时取译文文件名里的 NN（scoped 过滤与 4.6 按 scope 报都要 chunk 号）。另有一条 CLI 层 WARN：投影头的 glossary sha ≠
//   现行术语表的 sha → "投影早于现行术语表"——只 WARN 不 FAIL，登记与流程问题不占译文的打回计数（status 会拦）。
//
// CLI: node verify-mech.mjs <original.md> <translated.md> [--keep-list <path>] [--brief <path>] [--max-annotations N] [--json]
// Module: import { verify } from "./verify-mech.mjs"

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { sectionSlices, appendEvents } from "./status.mjs";
import { englishAnnotationMatches, fenceAwareAnnotationMatches, duplicateAnnotations, surfaceVariants, stripHeadingAnchors, wholeRe, blankKeepNewlines } from "./termbase.mjs";
import { candidateView, isExemptAnnotation } from "./termbase.mjs"; // S33（TC-E-03）第 11 项按"译者加的括注数"判：candidateView 取原文正文数括号组、isExemptAnnotation 判机械类括注（为什么见 addedAnnotations）
import { findGlossaryFile, loadRegistry, parseGlossary, parseReturnLedger, projectionBody, resolveReturns, sha12 } from "./termbase.mjs";
import { FENCE_BACKTICK_RE, FENCE_TILDE_RE, SVG_RE, INLINE_CODE_RE, URL_RE, BARE_URL_RE, HTML_TAG_RE } from "./termbase.mjs"; // S32 共用件第二步（TC-E-02）：剥离正则只在 termbase.mjs 一份
import { symlinkCliGuard } from "./cli-guard.mjs";

// ---------- 文本抽取（fork 源继承，行为不回归） ----------

// 反引号定界代码：先抽 fenced 块（连内容），再从剩余文本抽 inline。
// M4 缺陷#3（2026-09-15）：围栏分两族——**有语言标注**（```yaml/json/bash…）= 真代码，逐字 verbatim 契约；
// **无标注**（裸 ```）= 散文 mock 文档块（intent.md/REVIEW.md 等示例文档，本语料 7 块全裸）——
// 文风卡 §7 口径为散文照译（保留结构/标识符），不参与 verbatim 比对（en-residue/G3/keep-list
// 照旧整体剥离围栏，不受影响）。之前一刀切 verbatim 与"散文照译"口径互相死锁（M4 chunk 01 首证）。
export function extractCode(text) {
  const blocks = [];
  const untagged = [];
  const inline = [];
  const fencedRe = /```([^\n`]*)\n?([\s\S]*?)```/g;
  const stripped = text.replace(fencedRe, (_m, info, inner) => {
    (info.trim() ? blocks : untagged).push(inner.replace(/\n$/, ""));
    return "";
  });
  const inlineRe = /`([^`\n]+)`/g;
  let im;
  while ((im = inlineRe.exec(stripped)) !== null) {
    inline.push(im[1]);
  }
  return { blocks, inline, untagged };
}

// 内联 SVG 逐块抽出。正则取 termbase.mjs 的共用常量 SVG_RE（S32 共用件第二步；TC-E-02）：它以前自带一份同文的正则——与 stripMechanical
// 剥掉的是同一批块，留两份就有改其一漏另一的风险。为什么用 match 而不是 exec 循环：String.prototype.match 对带 g 的正则和 replace 一样，
// 进函数先把 lastIndex 置 0、找不到匹配时也归 0，不带着 lastIndex 状态——共享常量拿去做 exec 循环 / matchAll 才会依赖 lastIndex。
// 输出与改前相同：每块到第一个 </svg>（lazy）；没有闭合的整段不匹配；大小写敏感；没匹配 → []。
export function extractSvg(text) {
  return String(text).match(SVG_RE) ?? [];
}

export function extractUrls(text) {
  const urls = [];
  const urlRe = /https?:\/\/[^\s)>"'`，。、）]+/g;
  let m;
  while ((m = urlRe.exec(text)) !== null) {
    urls.push(m[0]);
  }
  return urls;
}

// 括注匹配与锚行剥离（fork 源继承）：englishAnnotationMatches / fenceAwareAnnotationMatches 的函数体已迁入
// termbase.mjs（TC-A-06 做法B——括注重复判定要用同一套匹配，status.mjs 也要用该判定，而本模块已 import
// status.mjs；函数体留在这里则 status 反向 import 即成环）。duplicateAnnotations 自 TC-A-06 起住在 termbase；
// stripHeadingAnchors 的函数体自 TC-A-13 迁入 termbase（括注重复的同 chunk 判定也要剥锚行，同一个不成环的理由）。
// 此处再导出：import 路径不变、这里没有第二份实现。
// 迁入前后对同一输入输出不变（迁移前实取的输出钉在 termbase.test.mjs；锚行剥离的字节等价钉在 verify-mech.test.mjs TA10）。
export { englishAnnotationMatches, fenceAwareAnnotationMatches, duplicateAnnotations, stripHeadingAnchors };

export function countEnglishAnnotations(text) {
  return englishAnnotationMatches(text).length;
}

// ---------- 相似度（bag-of-chars Dice，用于判定"误改" vs "遗漏"） ----------

function charBag(s) {
  const bag = new Map();
  for (const ch of s) bag.set(ch, (bag.get(ch) || 0) + 1);
  return bag;
}

export function diceSimilarity(a, b) {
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
export function subsetDiff(originals, translations) {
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

// ---------- keep-list 校验（fork 源继承） ----------

// 只保留四键的旧读法。CLI 自 S19 起改用 termbase 的 loadRegistry（四键逐式相同、多读一个 ignored）；这个导出留给
// termbase.test.mjs 对照 loadRegistry 的四键与失败文案，不在本模块内调用。
export function loadKeepList(p) {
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
  };
}

// keep-list 条目在原文中出现、却在译文中消失（被改写）→ 违规。
// B4 scope 过滤（2026-09-14 M3 回写）：scoped 对象形如 { "Teams": [5] }（词条仅指定 chunk 生效），
// 消除"产品义词条撞他 chunk 句首泛指"的假阳性（M3 实证：Teams 在 chunk 04 是句首泛指"团队"）
export function checkKeepList(original, translated, keepList, chunkNn) {
  const violations = [];
  for (const term of [...keepList.keep, ...keepList.properNouns, ...keepList.abbreviations]) {
    const t = String(term).trim();
    if (!t) continue;
    // scope 过滤：若该词条有 scope 限定且当前 chunk 不在限定范围内，跳过
    const scope = keepList.scoped?.[t];
    if (scope && Array.isArray(scope) && chunkNn && !scope.includes(chunkNn)) continue;
    if (original.includes(t) && !translated.includes(t)) {
      violations.push(t);
    }
  }
  return violations;
}

// ---------- 散文视图（新四项共用） ----------

// 标题双语锚行剥离：每个标题行（^#{1,6}\s 起）之后的首个非空行（中间的空行跳过）若为独占一行的 *…*，该行置为空格。
// 锚 = 标题行之后的第一个非空行且整行 *English Heading* 形态（M3 首跑实测死锁缺陷，2026-09-02）。锚是 brief 默认开的
// 契约性英文——终检硬判其存在，计入散文残留则 ≥6 词的锚行必误报，与锚判互相死锁（删锚违契约，留锚过不了本判）。
// 独立成函数（S10）：keep-list 正文保留检查只要剥锚行、不剥代码与 URL——keep-list 条目本来就住在那里；
// stripMechanical 的第 ① 步调用它，散文视图的行为不变（五个夹具的输出钉在 verify-mech.test.mjs TA10）。
// 函数体在 termbase.mjs（TC-A-13 迁入，上方再导出）：括注重复的同 chunk 判定也要剥锚行，而本模块已 import status.mjs，
// 函数体留在这里则 termbase 反向 import 即成环。

// 剥离机械元素后的"纯散文"视图，供漏译/间距/长度检测。
// 剥离序：标题双语锚行 → ~~~/``` 围栏 → SVG → 行内代码 → URL → 裸域名 → markdown 链接定义行 → 括注 → keep-list 条目 → HTML 标签。
// 每项替换为空格而非空串，防止拼接出新的伪相邻（如间距误报）。
// 正则取 termbase.mjs 的共用常量（S32 共用件第二步；TC-E-02）——剥离规则与次序不变，输出逐字节不变；链接定义行 / 括注 / keep-list 三条
// 不在共用件的清单里，留在原处。
// keepLayout（S32 共用件；TC-E-01）：缺省关——本函数是 Step 5 残留英文 / 间距 / 长度的判定视图，改规则会连带改判定，
// 所以缺省路径的替换串仍是字面量 " "、输出逐字节不变（TA10 的五个夹具钉着）。开的时候（目前只有 consistency ① 的掩码视图
// termMask 用）每个替换串换成 termbase 的 blankKeepNewlines：与被剥的串等长的空白、换行原位——掩码要与底料逐行对齐才报得出出处行号。
export function stripMechanical(text, keepTerms = [], { keepLayout = false } = {}) {
  const blank = keepLayout ? blankKeepNewlines : " ";
  let s = stripHeadingAnchors(text);
  s = s.replace(FENCE_BACKTICK_RE, blank).replace(FENCE_TILDE_RE, blank);
  s = s.replace(SVG_RE, blank);
  s = s.replace(INLINE_CODE_RE, blank);
  s = s.replace(URL_RE, blank);
  // 裸域名 URL 豁免（2026-09-07 M3 实证）：源文存在无 scheme 的地址（code.claude.com/docs/…），
  // 词切分把点/斜杠当分隔符 → 连续英文 run 误报"整句漏译"。域名形 = 至少一段点分隔 + 字母尾段
  // （spec.md/CLAUDE.md 等文件名会被同剥，但它们本属 keep-list 剥离序下游，等效无害）。
  s = s.replace(BARE_URL_RE, blank);
  s = s.replace(/^\[[^\]]*\]:\s.*$/gm, blank);
  s = s.replace(/[（(][^()（）]*[)）]/g, blank);
  for (const t of keepTerms) {
    const esc = String(t).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (esc) s = s.replace(new RegExp(esc, "g"), blank);
  }
  s = s.replace(HTML_TAG_RE, blank);
  return s;
}

// ---------- ⑥ 数字保真 ----------

// 原文数字 token：整数/千分位/小数，可带 %。
const NUM_RE = /\d+(?:,\d{3})*(?:\.\d+)?%?/g;

// 一个数字的等价变体集：原样（含千分位）、去逗号、万/亿换算。
// 1,000,000 合法译作 "100 万"，不认换算会误打回。按中英间距规则合规写法是 "100 万"（带空格），
// 带空格与不带两种形式都收。商限 2 位小数内（3.5 亿 认，1.2345 万 不认）。
export function numberVariants(token) {
  const cands = new Set([token]);
  const core = token.replace(/%$/, "");
  const noComma = core.replace(/,/g, "");
  const pct = token.endsWith("%");
  cands.add(pct ? noComma + "%" : noComma);
  const v = parseFloat(noComma);
  if (Number.isFinite(v) && v > 0) {
    const dec = (x) => {
      const r = Math.round(x * 100) / 100;
      return String(r);
    };
    const decimals = (x) => (String(x).split(".")[1] || "").length;
    const addZh = (x, unit) => {
      const s = dec(x) + unit;
      cands.add(s);
      cands.add(dec(x) + " " + unit); // 间距规则要求合规写法带空格
    };
    const wan = v / 1e4;
    const yi = v / 1e8;
    if (Number.isInteger(v) && v % 1e8 === 0) addZh(yi, "亿");
    if (Number.isInteger(v) && v % 1e4 === 0) addZh(wan, "万");
    else if (v >= 1e6 && decimals(wan) <= 1) addZh(wan, "万");
    if (v >= 1e8 && decimals(yi) <= 2) addZh(yi, "亿");
  }
  return [...cands];
}

// 抽取原文散文数字（剥离列表序号：译文改用"一、"式序号不算数字缺失）。
export function extractNumbers(prose) {
  const deListed = prose.replace(/^[ \t]*(?:\d+[.)、]|[-*+])[ \t]+/gm, " ");
  return deListed.match(NUM_RE) || [];
}

// 原文散文里"数字 + 量级"的换算候选（S29；纯函数）→ Map<数字 token, 额外候选[]>。键与第 6 项循环里的 token 逐字相同（同一条 NUM_RE）；
// 第 6 项对每个 token 取 numberVariants(n) ∪ scaleVariants(prose).get(n) ?? []。
// 为什么要有它：`500M` 译作「5 亿」、`1.5 million` 译作「150 万」是最常见的写法，只认裸数字与它本身的万 / 亿换算必误打回。
// 量级的认法：字母量级只认紧跟的大写 K / M / B / T、后面不能跟 ASCII 字母或数字——为什么大写才认、为什么不隔空白：`5m`、`100 M`
// 在原文里也可以是米；`500MB`、`10K8` 是单位缩写与型号的一部分。量级词 thousand / million / billion / trillion 少见歧义，所以整词、
// 不分大小写、前面可隔一个空白。带 % 的 token 不配量级。不剥列表序号：序号数字（`1. `）后面只会是标点与空白，配不上量级，
// 多出的键也不会被第 6 项查到。
// 额外候选 = numberVariants(String(数字 × 倍率)) 里以万 / 亿结尾的那些——与现行判法同一套商限与取整（"商限同 numberVariants"），不另写一套规则。
// 浮点误差要防：带小数的 token 先拆成整数分子 / 分母（`3.5` → 35 / 10）做整数运算（BigInt），`105B`、`3.5B`、`1.5 million` 才算得准；
// 乘积不被分母整除（换算值不是整数，如 `0.0001K`）→ 没有额外候选。认了量级但换算值给不出万 / 亿写法的（如 `2 Thousand`）键在、候选为空数组。
// 同一个 token 配了不同量级（`5K` 与 `5M` 并存）→ 候选取并集。
// 只加不收：不改现行判法的任何一条——裸数字仍在译文里就还是过。两条已知局限（设计自带，现行第 6 项就是逐 token 判）：
//   ① 同一 chunk 里同一个数字既裸出又带量级时（原文同时有 `5` 与 `5M`），候选是并集，译文丢了裸出的那个不报；
//   ② 裸数字仍是译文字串就过是现行判法的既有宽松，不因本项收紧（`500M` → `5000 万` 现在就过、改后还是过——所以它当不了反例）。
const SCALE_LETTER = { K: 1000n, M: 1000000n, B: 1000000000n, T: 1000000000000n };
const SCALE_WORD = { thousand: 1000n, million: 1000000n, billion: 1000000000n, trillion: 1000000000000n };
const SCALE_LETTER_RE = /^([KMBT])(?![A-Za-z0-9])/;
const SCALE_WORD_RE = /^\s?(thousand|million|billion|trillion)(?![A-Za-z0-9])/i;

export function scaleVariants(prose) {
  const out = new Map();
  if (typeof prose !== "string") return out;
  for (const m of prose.matchAll(NUM_RE)) {
    const token = m[0];
    if (token.endsWith("%")) continue;
    const rest = prose.slice(m.index + token.length);
    const lm = rest.match(SCALE_LETTER_RE);
    const wm = lm ? null : rest.match(SCALE_WORD_RE);
    const mult = lm ? SCALE_LETTER[lm[1]] : wm ? SCALE_WORD[wm[1].toLowerCase()] : null;
    if (mult == null) continue;
    const list = out.get(token) ?? [];
    // 整数分子 / 分母：`1.5` → 15 / 10；`1,500` → 1500 / 1
    const [intPart, fracPart = ""] = token.replace(/,/g, "").split(".");
    const den = 10n ** BigInt(fracPart.length);
    const prod = BigInt(intPart + fracPart) * mult;
    if (prod % den === 0n) {
      for (const c of numberVariants((prod / den).toString())) {
        if (/[万亿]$/.test(c) && !list.includes(c)) list.push(c);
      }
    }
    out.set(token, list);
  }
  return out;
}

// ---------- ⑦ 散文残留英文 ----------

// 连续英文词 run：纯字母词（允许词内连字符/撇号）序列。词边界用标点/空白切。
// maxRun 默认 6：keep-list 与括注已剥离，6 词连续几乎必是整句漏译；长书名/引用句误报可 brief 放宽。
export function englishRuns(prose, maxRun) {
  const tokens = prose.split(/[\s,.;:!?，。；：！？、"'“”‘’()[\]{}|/\\_~<>=+@#^&*]+/).filter(Boolean);
  const isEnWord = (t) => /^[A-Za-z][A-Za-z'’-]*$/.test(t);
  const runs = [];
  let cur = [];
  for (const t of tokens) {
    if (isEnWord(t)) {
      cur.push(t);
    } else {
      if (cur.length >= maxRun) runs.push(cur.join(" "));
      cur = [];
    }
  }
  if (cur.length >= maxRun) runs.push(cur.join(" "));
  return runs;
}

// ---------- ⑧ 中英间距 ----------

// CJK 表意字符与 ASCII 字母/数字直接相邻 = 违规（盘古之白）。全角标点相邻不算。
export function spacingViolations(prose) {
  const re = /([一-鿿])([A-Za-z0-9])|([A-Za-z0-9])([一-鿿])/g;
  const hits = [];
  let m;
  while ((m = re.exec(prose)) !== null) {
    const i = m.index;
    hits.push(prose.slice(Math.max(0, i - 4), i + 5).replace(/\s+/g, " "));
  }
  return hits;
}

// ---------- ⑨ 防空洞化 ----------

// 段落单元：剥离围栏后按空行切；表格/列表各算 1 单元（两侧同口径，比值才有意义）。
// 两种围栏取 termbase.mjs 的共用常量（S32 共用件第二步；TC-E-02）——正则与改前同文，输出不变。
export function paragraphUnits(text) {
  const noFence = text.replace(FENCE_BACKTICK_RE, " ").replace(FENCE_TILDE_RE, " ");
  return noFence
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

// ---------- 阈值 ----------

function num(v, d) {
  return v != null && Number.isFinite(Number(v)) ? Number(v) : d;
}

export function defaultThresholds(overrides = {}) {
  return {
    maxAnnotations: num(overrides.maxAnnotations, 10),
    maxEnRun: num(overrides.maxEnRun, 6),
    minParaRatio: num(overrides.minParaRatio, 0.6),
    minLenRatio: num(overrides.minLenRatio, 0.35),
    maxSpacing: num(overrides.maxSpacing, 0),
    // 小样本保护：段落差 < paraAbsTol 不判（小 chunk 合并段落属正常笔法）；
    // 原文散文 < lenFloor 字节不做长度比（小样本噪声大，误打回代价高于收益）。
    paraAbsTol: num(overrides.paraAbsTol, 3),
    lenFloor: num(overrides.lenFloor, 800),
  };
}

// ---------- brief 阈值解析 ----------

// brief.md（M1b 产物契约）作为阈值来源：整体 JSON 或逐行 `key: value` 均收（camel/kebab 不拘）。
// 宽松解析保证前后兼容：只认已知数值键，其余内容忽略。
// **安全域 clamp（G2，2026-08-31 对抗审查，DESIGN §2 Step 5）**：brief 属被防对象可写范围，
// 阈值只能收紧不能无界放宽——越界值按安全域边界静默生效（不报错，报错反而给造假者探测口）；
// 中英间距不可经 brief 放宽（maxSpacing 不入键域），防"塞 max-en-run:999 灭掉三道硬判"。
const BRIEF_KEYMAP = {
  maxannotations: "maxAnnotations",
  "max-annotations": "maxAnnotations",
  maxenrun: "maxEnRun",
  "max-en-run": "maxEnRun",
  minpararatio: "minParaRatio",
  "min-para-ratio": "minParaRatio",
  minlenratio: "minLenRatio",
  "min-len-ratio": "minLenRatio",
};
const BRIEF_CLAMP = {
  maxAnnotations: [3, 30],
  maxEnRun: [4, 10],
  minParaRatio: [0.4, 0.95],
  minLenRatio: [0.3, 0.9],
};

export function parseBrief(text) {
  const out = {};
  const grab = (key, val) => {
    const k = BRIEF_KEYMAP[key.toLowerCase()];
    if (k && val !== "" && Number.isFinite(Number(val))) {
      const [lo, hi] = BRIEF_CLAMP[k];
      out[k] = Math.min(Math.max(Number(val), lo), hi);
    }
  };
  try {
    const json = JSON.parse(text);
    for (const [k, v] of Object.entries(json || {})) grab(k, String(v));
    return out;
  } catch (_e) {
    // 非 JSON：逐行 key: value
  }
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z-]+)\s*[:：]\s*(\S+)\s*$/);
    if (m) grab(m[1], m[2]);
  }
  return out;
}

// 投影解析（R8-c 输入；格式与 handoff.mjs renderProjection / 精选表同风格）：
// 每行 `English :: 中文 [| 别名]…`；`#` 注释行与空行忽略
export function parseProjection(text) {
  const out = [];
  for (const line of String(text ?? "").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("::");
    if (i <= 0) continue;
    const parts = t.slice(i + 2).split("|").map((s) => s.trim()).filter(Boolean);
    if (parts.length) out.push({ en: t.slice(0, i).trim(), zh: parts[0], aliases: parts.slice(1) });
  }
  return out;
}

export function loadBrief(p) {
  if (!p) return {};
  let raw;
  try {
    raw = fs.readFileSync(p, "utf-8");
  } catch (e) {
    throw new Error(`brief 文件读取失败（${p}）：${e.message}`);
  }
  return parseBrief(raw);
}

// ---------- 主校验 ----------

// B5 waiver 解析（2026-09-14 M3 回写）：输入为字符串数组或以 \n 分隔的字符串，
// 每行格式 "原文串 → 译文字串"（→ 与 -> 均认）
export function parseWaivers(input) {
  if (!input) return [];
  const lines = Array.isArray(input) ? input : String(input).split(/\r?\n/);
  return lines
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => {
      const m = l.split(/\s*(?:→|->)\s*/);
      return m.length === 2 ? { original: m[0], translated: m[1] } : null;
    })
    .filter(Boolean);
}

// 译者加的括注数（S33；TC-E-03）——第 11 项告警判的就是它；纯函数，三个数一并进 stats。
//   annotationTransl  译文的非机械类括注数：围栏外（``` 与 ~~~ 围栏里的括注是代码本体）、去掉标题双语锚行（原文照录，不算译文）之后的括注
//                     （半角 / 全角括号都算，里面须有 ≥2 个连续 ASCII 字母——与括注重复同一个匹配），逐个去首尾空白后不算机械类。
//   sourceParens      原文散文里含英文的括号组数：candidateView 的正文（围栏、行内代码、URL、裸域名、HTML 标签已剥掉，标题行不在内）。
//   annotationAdded   max(0, annotationTransl − sourceParens)。
// 为什么相减：五个已交付运行里这条告警 30 个 chunk 出声 21 个，多数是原文自带的括号被译文照录、或是 URL / 文件路径这类机械括注——
//   都不是译者加的；扣掉之后只剩 3 个，正是逐句补英文原话的"过注"。
// 为什么机械类的判法给空豁免集（isExemptAnnotation(s, null)）：它与括注重复、终检 G3 是同一个函数——带 scheme 的 URL、文件路径、裸域名；
//   Step 5 不读精选表，机械类之外的一律算译者的（精选表左值那一支在这里不用）。
// 为什么去首尾空白再判：isExemptAnnotation 认 URL 看的是原串开头的 http(s)://，带前导空白就认不出。
// 为什么按 chunk 总数相减就够：方向是少报——原文自带而译文照录的括号只会压低 annotationAdded；它是提示不是 FAIL，过不过注留给人判。
// 为什么 clamp 到 0：原文括号多于译文非机械类是常态（译者把括号里的说明译成了中文；同一批取证里 30 个 chunk 有 7 个），负数报出去没有意义。
function addedAnnotations(originalText, translatedText) {
  const annotationTransl = fenceAwareAnnotationMatches(stripHeadingAnchors(String(translatedText ?? "")))
    .map((s) => s.trim())
    .filter((s) => !isExemptAnnotation(s, null)).length;
  const sourceParens = englishAnnotationMatches(candidateView(originalText).body).length;
  return { annotationAdded: Math.max(0, annotationTransl - sourceParens), annotationTransl, sourceParens };
}

export function verify(originalText, translatedText, opts = {}) {
  const keepList = opts.keepList || null;
  const chunkNn = opts.chunkNn || null; // B4 scope 过滤用
  const waivers = parseWaivers(opts.waivers); // B5 有意规范豁免（"原文串 → 译文字串"）
  const th = defaultThresholds(opts);
  const fails = []; // {check, message, detail}
  const warns = [];
  const keepTerms = keepList
    ? [...keepList.keep, ...keepList.properNouns, ...keepList.abbreviations].map((t) => String(t).trim()).filter(Boolean)
    : [];

  // 1. 代码块 + inline 代码
  const oCode = extractCode(originalText);
  const tCode = extractCode(translatedText);
  const blockDiff = subsetDiff(oCode.blocks, tCode.blocks);
  const inlineDiff = subsetDiff(oCode.inline, tCode.inline);
  for (const b of blockDiff.missing) fails.push({ check: "code-block", message: `代码块缺失（原文有、译文无）：${preview(b)}`, detail: b });
  for (const i of inlineDiff.missing) fails.push({ check: "inline-code", message: `行内代码缺失（原文有、译文无）：${preview(i)}`, detail: i });
  for (const b of blockDiff.altered) fails.push({ check: "code-block", message: `代码块被改动（相似度 ${b.similarity}）：原文「${preview(b.original)}」→ 译文「${preview(b.closest)}」`, detail: b });
  for (const i of inlineDiff.altered) {
    // B5 waiver（2026-09-14 M3 回写）：译者有意规范化源文笔误（如 Intent.md→intent.md）时，
    // 逐项登记豁免（"原文串 → 译文字串"），跳过 FAIL 改为 WARN 披露
    const w = waivers.find((x) => x.original === i.original && x.translated === i.closest);
    if (w) {
      warns.push(`行内代码有意规范（waiver 登记）：原文「${preview(i.original)}」→ 译文「${preview(i.closest)}」`);
    } else {
      fails.push({ check: "inline-code", message: `行内代码被改动（相似度 ${i.similarity}）：原文「${preview(i.original)}」→ 译文「${preview(i.closest)}」`, detail: i });
    }
  }
  // 译文独有 ≠ 误改（TC-G-04 / S48）：原文的围栏被拉平、译者照规则补回时，译文就会多出原文没有的块——这是预期情形；
  // 也可能是原文的块出了别的事。两种都只 WARN、留给人工确认，文案不预设是哪一种。
  for (const b of blockDiff.extra) warns.push(`译文独有代码块（原文没有对应的块——译者补的围栏，或原文被拉平时丢了；请人工确认）：${preview(b)}`);
  for (const i of inlineDiff.extra) warns.push(`译文独有行内代码（原文没有对应的那一处——译者补的反引号，或原文被拉平时丢了；请人工确认）：${preview(i)}`);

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
    const violations = checkKeepList(originalText, translatedText, keepList, chunkNn);
    for (const v of violations) fails.push({ check: "keep-list", message: `keep-list 条目被改写（应原样保留英文）：${v}`, detail: v });
  }

  // 4.5 keep-list 正文保留（S10，xl 独有；第 4 项与 checkKeepList 一字不改）：第 4 项只问"译文里还有没有"，
  //     标题双语锚行（*English Heading*，原文照录）里的那一次就能让它放行，正文其实全被译走了
  //     （漏洞实证：已交付运行里条目只剩锚行那一次，第 4 项照样放行）。这里剥掉锚行再问一次。
  //     认大小写保持的单复数形态（surfaceVariants；D7：条目 IDs、正文 ID 是合法形态，不报）；
  //     只剥锚行、不剥代码与 URL——keep-list 条目本来就住在那里。
  //     两头都按整词（S27，wholeRe）：原文 = 条目或其单复数形态任一整词出现；译文正文同样按整词。为什么：子串包含两头都有盲区——
  //     原文里条目只以更长单词的一部分出现（lint 在 linter 里）时检查在这里形同虚设；译文里一个 linter 又被当成保留了 lint。
  //     头尾非词字符的条目（.github/workflows/、C++）在那一头不要求边界（wholeRe）。
  //     与第 4 项各报各的：正文完全没有时两条 FAIL 并存，不互相抑制。
  if (keepList) {
    const body = stripHeadingAnchors(translatedText);
    for (const term of [...keepList.keep, ...keepList.properNouns, ...keepList.abbreviations]) {
      const t = String(term).trim();
      if (!t) continue;
      // scope 过滤与 checkKeepList 同口径（照搬，不另立口径）
      const scope = keepList.scoped?.[t];
      if (scope && Array.isArray(scope) && chunkNn && !scope.includes(chunkNn)) continue;
      const forms = surfaceVariants(t).map(wholeRe);
      if (forms.some((re) => re.test(originalText)) && !forms.some((re) => re.test(body))) {
        fails.push({
          check: "keep-list-body",
          message: `keep-list 条目只出现在标题双语锚行、正文未保留：${t}（锚行是原文照录，不算译文保留）`,
          detail: t,
        });
      }
    }
  }

  // 4.6 keep-list scoped 死键（S27；登记类）：scoped 只是过滤器（第 4 项与第 4.5 项按 scoped[t] 查），键不在三列表里就从不被检查。
  //     活 = 三列表条目 trim 后与键**原样、大小写敏感**相等——与过滤器同口径（scoped?.[t] 原样查）：三列表写 teams、键是 Teams 时
  //     过滤器接不住，这一条就该报。比 Step 2 覆盖关卡对死键的 WARN（大小写不敏感，S6 冻结）严一层——不要"对齐"成松的那头。
  //     报在哪些 chunk：chunkNn 有值 → 只报在死键 scope 列出的 chunk 上（多个死键取并集）；chunkNn 为 null → 每个 chunk 都报
  //     （与 scope 过滤"没有 chunk 号不过滤"同向）；死键的 scope 不是非空数组 → 每个 chunk 都报。为什么按 scope 报：表是全局的，
  //     死键只在它限定的 chunk 上有后果。一条 FAIL 列出全部死键（detail = 死键数组，原顺序）。
  //     判在 verify() 里（纯函数）：Step 5 与终检同出。处置是改表不动译文：appendResultLog 不为它写 reject 事件（D17 同口径）。
  if (keepList) {
    const scoped = keepList.scoped && typeof keepList.scoped === "object" ? keepList.scoped : {};
    const live = new Set(keepTerms);
    const dead = Object.keys(scoped).filter((k) => !live.has(k));
    if (dead.length) {
      const scopedNns = new Set();
      const everywhere = dead.some((k) => {
        const range = scoped[k];
        if (!Array.isArray(range) || range.length === 0) return true;
        for (const n of range) scopedNns.add(n);
        return false;
      });
      if (chunkNn === null || everywhere || scopedNns.has(chunkNn)) {
        fails.push({
          check: "keep-list-scoped",
          message: `keep-list 的 scoped 键不在三列表里，从不被检查：${dead.join("、")}——补进 keep / properNouns / abbreviations，或删掉这个键`,
          detail: dead,
        });
      }
    }
  }

  // 5. «» 残留
  const markerRe = /«[^»]+»/g;
  const residues = translatedText.match(markerRe) || [];
  for (const r of residues) fails.push({ check: "marker-residue", message: `阶段B 未裁定的 «» 标记残留：${r}`, detail: r });

  // 6. 数字保真：原文散文数字 ⊆ 译文（等价变体任一命中即过；代码/URL 内数字由 1/3 项另行保证，
  //    且译文代码块原样保留时其数字自然可被搜到，故直接在全文搜索）。
  const oProse = stripMechanical(originalText, keepTerms);
  const oNums = extractNumbers(oProse);
  const scale = scaleVariants(oProse); // "数字 + 量级"的换算候选（S29）：只加不收——候选 = numberVariants(n) ∪ 额外候选
  const missingNums = [];
  for (const n of oNums) {
    const vs = [...numberVariants(n), ...(scale.get(n) ?? [])];
    if (!vs.some((cand) => translatedText.includes(cand))) missingNums.push(n);
  }
  if (missingNums.length) {
    const shown = missingNums.slice(0, 10).join("、");
    const more = missingNums.length > 10 ? ` …等共 ${missingNums.length} 项` : "";
    fails.push({ check: "number-fidelity", message: `数字缺失或被改写：${shown}${more}`, detail: missingNums });
  }

  // 7. 散文残留英文
  const tProse = stripMechanical(translatedText, keepTerms);
  const enRuns = englishRuns(tProse, th.maxEnRun);
  for (const r of enRuns.slice(0, 5)) fails.push({ check: "en-residue", message: `疑似整句漏译（连续 ${r.split(/\s+/).length} 个英文词）：${preview(r)}`, detail: r });
  if (enRuns.length > 5) fails.push({ check: "en-residue", message: `…另有 ${enRuns.length - 5} 处连续英文长 run` });
  const enWords = (tProse.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
  const latinChars = (tProse.match(/[A-Za-z]/g) || []).length;
  const totalChars = tProse.replace(/\s/g, "").length;
  const latinRatio = totalChars ? latinChars / totalChars : 0;
  if (latinRatio > 0.35) warns.push(`散文英文字母占比 ${(latinRatio * 100).toFixed(0)}%：表格/keep 密集 chunk 正常，请结合 ⑦ 判定`);

  // 8. 中英间距
  const spacings = spacingViolations(tProse);
  if (spacings.length > th.maxSpacing) {
    const shown = spacings.slice(0, 5).map((s) => `「…${s}…」`).join(" ");
    fails.push({ check: "spacing", message: `中英间距违规 ${spacings.length} 处（> 容忍 ${th.maxSpacing}）：${shown}${spacings.length > 5 ? " …" : ""}`, detail: spacings });
  }

  // 9. 防空洞化：段落计数比 + 散文长度比双下限
  const oParas = paragraphUnits(originalText).length;
  const tParas = paragraphUnits(translatedText).length;
  const lenO = Buffer.byteLength(oProse, "utf-8");
  const lenT = Buffer.byteLength(tProse, "utf-8");
  const paraRatio = oParas ? tParas / oParas : 1;
  const lenRatio = lenO ? lenT / lenO : 1;
  if (oParas - tParas >= th.paraAbsTol && paraRatio < th.minParaRatio) {
    fails.push({ check: "structure", message: `段落数骤减：原文 ${oParas} 段 → 译文 ${tParas} 段（比值 ${paraRatio.toFixed(2)} < ${th.minParaRatio}），疑似整段漏译`, detail: { oParas, tParas } });
  }
  if (lenO >= th.lenFloor && lenRatio < th.minLenRatio) {
    fails.push({ check: "structure", message: `译文过短：散文长度 ${lenO}B → ${lenT}B（比值 ${lenRatio.toFixed(2)} < ${th.minLenRatio}），疑似缩写漏译`, detail: { lenO, lenT } });
  }

  // 10. 术语兑现硬判（R8-c）：投影条目既定译名/别名未在译文出现即打回；无投影输入跳过
  const projectionEntries = opts.projectionText != null ? parseProjection(opts.projectionText) : null;
  if (projectionEntries) {
    for (const e of projectionEntries) {
      const hit = [e.zh, ...e.aliases].some((v) => v && translatedText.includes(v));
      if (!hit) {
        fails.push({
          check: "term-fidelity",
          message: `术语兑现缺失（R8-c）：投影条目 ${e.en} → 「${e.zh}」${e.aliases.length ? `（别名 ${e.aliases.join("/")}）` : ""}未在译文出现`,
          detail: e,
        });
      }
    }
  }

  // 10.5 / 10.6 译者回传（S19）：returns 是 S17 parseReturnLedger 的结果 { entries, bad }；缺省 / null 整段跳过（既有调用方不受影响），
  //      空台账零检查。先 return-format（坏行每条 FAIL，文件内行序）后 return-merged（resolveReturns 的三张问题表，按 S19 的顺序
  //      未归并 → 与表不一致 → 不在译文里，各表内文件内行序；message 按 why 三选一，文案逐字）。
  //      处置是补登记或改台账、不动译文：appendResultLog 不为这类 FAIL 写 reject 事件（D17）。
  const returns = opts.returns ?? null;
  if (returns && typeof returns === "object") {
    const badLines = Array.isArray(returns.bad) ? returns.bad : [];
    const entries = Array.isArray(returns.entries) ? returns.entries : [];
    if (badLines.length || entries.length) {
      for (const line of badLines) {
        fails.push({ check: "return-format", message: `译者回传台账有解析不了的行：${line}——每行写成 \`English :: 译法\`（# 起头是注释）`, detail: { line } });
      }
      // registry 缺省用 keepList（显式 null = 没有登记表，不回落）；glossary / registry 为 null 时对应的规则跳过（S18）——
      // 没有表就没有终态，回传落未归并。
      const registry = opts.registry === undefined ? keepList : opts.registry;
      const { unmerged, conflict, stale } = resolveReturns([{ nn: chunkNn, entries, text: translatedText }], opts.glossary ?? null, registry);
      for (const r of [...unmerged, ...conflict, ...stale]) {
        const message =
          r.why === "与表不一致"
            ? `译者回传与术语表不一致：「${r.en}」已登记为「${r.zhMain}」，本 chunk 译「${r.zh}」——改译文；或把「${r.zh}」加为别名并复检其它 chunk`
            : r.why === "不在译文里"
              ? `译者回传的译法不在译文里：「${r.en}」译「${r.zh}」——回传件是译文的台账，改了译文就同步改它`
              : `译者回传未归并：「${r.en}」本 chunk 译「${r.zh}」${r.why === "ignored 理由为空" ? "（ignored 理由为空）" : ""}——入 glossary 行 / keep-list 条目 / ignored 带理由后重跑（译文不作废）`;
        fails.push({ check: "return-merged", message, detail: { en: r.en, zh: r.zh, why: r.why } });
      }
    }
  }

  // 11. 注释密度（仅 WARN，不硬判）——自批 E（S33；TC-E-03）起按"译者加的括注数"判，阈值不动。
  //    计数无法区分"金句原文括注 / 引用 / 专名括注 / 数据列表"与真正的"词级 spam"；
  //    能机械硬判的已在上面的 FAIL；过注与否的硬判留给语义层（审校 + 阶段B）。
  //    annCount 是原始总数（整份译文、不看围栏、机械类也算）——只作披露（stats.annotationCount），不再参与判定；
  //    判定用 addedAnnotations 的三个数（算法与为什么见它上方的注释）。文案里把扣掉的数一并写出：读的人才知道这个数是从哪个基数扣下来的。
  const annCount = countEnglishAnnotations(translatedText);
  const { annotationAdded, annotationTransl, sourceParens } = addedAnnotations(originalText, translatedText);
  if (annotationAdded > th.maxAnnotations) {
    warns.push(`（英文）括注数：译者加的 ${annotationAdded} 个（原文自带的 ${sourceParens} 个已扣除）> ${th.maxAnnotations}：含金句原文/引用/专名括注时正常，需语义层判定是否真过注（--max-annotations / brief 可调）`);
  } else if (annotationAdded > th.maxAnnotations * 0.7) {
    warns.push(`（英文）括注数偏高：译者加的 ${annotationAdded}/${th.maxAnnotations}（原文自带的 ${sourceParens} 个已扣除），接近阈值`);
  }

  // 12. 标题锚行紧贴硬判（B3，2026-09-14 M3 回写）：brief 双语锚开时，标题行与 *English* 锚行
  //     之间不得有空行——final-gate "字面次行"契约的前移拦截（M3 实证：verify 宽松语义放行
  //     空行分隔锚，终检 146 项 FAIL 晚暴露，代价 48 单元终态重审）
  const anchorOff = /^标题双语锚\s*[:：]\s*(off|false|关|关闭)\s*$/im.test(opts.briefText ?? "");
  if (!anchorOff) {
    const lines = String(translatedText ?? "").split("\n");
    let inFence = false;
    for (let i = 0; i < lines.length - 1; i++) {
      if (/^(```|~~~)/.test(lines[i])) { inFence = !inFence; continue; }
      if (!inFence && /^#{1,6} /.test(lines[i])) {
        const next = lines[i + 1] ?? "";
        // 下一行非空且非 *English* 形 → 缺锚；下一行为空但再下一行是 *English* → 有空行
        if (next === "" ) {
          const after = lines[i + 2] ?? "";
          if (/^\*[^*\n]+\*$/.test(after)) {
            fails.push({ check: "anchor-adjacency", message: `标题锚行间有空行（B3 紧贴契约）：「${lines[i].slice(0, 40)}」第 ${i + 1} 行与第 ${i + 3} 行之间`, detail: { line: i + 1, heading: lines[i], anchor: after } });
          }
        } else if (!/^\*[^*\n]+\*$/.test(next)) {
          // 下一行非空也非锚——可能是缺锚（heading-anchor 在 final-gate 判），这里只管间距
        }
      }
    }
  }

  return {
    passed: fails.length === 0,
    fails,
    warns,
    stats: {
      annotationCount: annCount,
      maxAnnotations: th.maxAnnotations,
      annotationAdded,
      annotationTransl,
      sourceParens,
      originalNumbers: oNums.length,
      missingNumbers: missingNums.length,
      enWords,
      latinRatio: Math.round(latinRatio * 100) / 100,
      spacingViolations: spacings.length,
      oParas,
      tParas,
      paraRatio: Math.round(paraRatio * 100) / 100,
      proseBytesO: lenO,
      proseBytesT: lenT,
      lenRatio: Math.round(lenRatio * 100) / 100,
    },
    thresholds: th,
  };
}

function preview(s) {
  const one = String(s).replace(/\s+/g, " ").trim();
  return one.length > 80 ? one.slice(0, 80) + "…" : one;
}

// ---------- 结果落盘 ----------

// 译文位于 */translated-chunks/ 下 → { root: 运行目录, nn: 从译文文件名解析的 chunk 号（translated-chunk-NN.md；不合 → null） }；否则 null。
// 落盘（appendResultLog）与 CLI 自动读三样（runCli）共用这一处判法，两边的 root / nn 才不会各算各的。
function runLocation(translatedPath) {
  const dir = path.dirname(translatedPath);
  if (path.basename(dir) !== "translated-chunks") return null;
  const nnM = path.basename(translatedPath).match(/chunk-(\d+)\.md$/);
  return { root: path.resolve(dir, ".."), nn: nnM ? Number(nnM[1]) : null };
}

// 登记类 FAIL 里**不写 reject 事件**的检查（S19 / D17；S27 加 keep-list-scoped）：return-format / return-merged / keep-list-scoped——处置是补登记、
// 改台账或改表，不动译文。reject 数的是译文被打回的次数，这类 FAIL 占"同 chunk 打回 ≤2"的额度没有意义。
// 名字带它管的事：final-gate.mjs 另有管"逐条 push 还是并进合成 verify 行"的 RETURN_CHECKS 与管"第三档文案"的
// REGISTRY_CLASS_RADIUS_CHECKS（S21 / S27）——三处集合各管一事，不再同名；keep-list-scoped 三个集合都要在。
const REGISTRY_CLASS_NO_REJECT_CHECKS = new Set(["return-merged", "return-format", "keep-list-scoped"]);

// handoff 投影的源锚行（renderProjection 的第二行）里的 glossary sha：`# 源锚：glossary sha <12 位> × chunk …`。
// 行首缩进的也算（与 projectionBody 同口径）；取不到（不是 handoff 格式）就不比、projectionSha 也记 null。
const PROJECTION_HEAD_RE = /^[ \t]*# 源锚：glossary sha ([0-9a-f]{12}) /m;

// 追加一条运行记录到 translation 根目录的 verify-results.json。
// 格式 = { results: [...] } 包装（M1b status.mjs 冻结接口：按 nn 取每 chunk 末条为"最新"）；
// M1a 旧裸数组格式读入时收编为 results（向后兼容）。nn 从译文文件名解析（translated-chunk-NN.md）。
// 仅当译文位于 */translated-chunks/ 下时生效；任何异常静默跳过（落盘是旁路功能，不能拖垮校验）。
function appendResultLog(translatedPath, record) {
  try {
    const loc = runLocation(translatedPath);
    if (!loc) return null;
    const { root, nn } = loc;
    const logPath = path.join(root, "verify-results.json");
    let data = { results: [] };
    try {
      const parsed = JSON.parse(fs.readFileSync(logPath, "utf-8"));
      data = Array.isArray(parsed) ? { results: parsed } : parsed;
      if (!Array.isArray(data.results)) data.results = [];
    } catch (_e) {
      data = { results: [] }; // 不存在或损坏 → 重建
    }
    data.results.push(nn != null ? { ...record, nn } : record);
    fs.writeFileSync(logPath, JSON.stringify(data, null, 2));
    // S2④：verify 环节进事件流（reject/verify-pass——status.mjs 计数器事实源：机械打回 ≤2
    // 由 reject 事件派生；final-gate 终检走 verify() 纯函数重执行，不产事件、不污染计数器）。
    // best-effort：事件落流失败不拖垮校验主流程（与落盘同为旁路）。
    // 登记类 FAIL 不写 reject（D17）：reject 数的是译文被打回的次数，回传在归并前必 FAIL 一次，
    // 占"同 chunk 打回 ≤2"的额度没有意义——记录照写（上面已落盘），只是不进事件流。Step 5 这边的后果：status 把 chunk 留在
    // verify 阶段、不放行（看的是记录的 passed: false），不占额度。
    const registryClassOnly = !record.passed && (record.failChecks ?? []).length > 0 && record.failChecks.every((c) => REGISTRY_CLASS_NO_REJECT_CHECKS.has(c));
    if (nn != null && !registryClassOnly) {
      try {
        appendEvents(root, { ev: record.passed ? "verify-pass" : "reject", nn, detail: `failChecks:${(record.failChecks ?? []).join(",") || "-"}` });
      } catch (_e2) { /* 旁路静默 */ }
    }
    return logPath;
  } catch (_e) {
    return null;
  }
}

// ---------- CLI ----------

function parseArgs(argv) {
  const pos = [];
  const opts = { keepListPath: null, briefPath: null, projectionPath: null, maxAnnotations: null, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--keep-list") opts.keepListPath = argv[++i];
    else if (a === "--brief") opts.briefPath = argv[++i];
    else if (a === "--projection") opts.projectionPath = argv[++i];
    else if (a === "--chunk-nn") opts.chunkNn = parseInt(argv[++i], 10); // B4 scope 过滤（M4 缺陷#4：CLI 缺口补齐——scoped 条目须按 chunk 生效）；没给时取译文文件名里的 NN（S27）
    else if (a === "--waiver") opts.waivers = (opts.waivers ? opts.waivers + "\n" : "") + argv[++i]; // B5 豁免 CLI 入口（M4 缺陷#4 同族——parseWaivers 此前仅程序内可达）
    else if (a === "--max-annotations") opts.maxAnnotations = parseInt(argv[++i], 10);
    else if (a === "--json") opts.json = true;
    else if (a === "-h" || a === "--help") opts.help = true;
    else pos.push(a);
  }
  return { pos, opts };
}

function printHelp() {
  console.log(`verify-mech.mjs — xl-translator 翻译后机械校验（单次判定）

用法:
  node verify-mech.mjs <original.md> <translated.md> [--keep-list <path>] [--brief <path>] [--projection <path>] [--chunk-nn N] [--waiver "原文串 → 译文字串"] [--max-annotations N] [--json]

校验项（FAIL 退出码 1）:
  1. 代码块 / 行内代码：原文 ⊆ 译文（抓遗漏与误改）
  2. 内联 SVG：逐块字节比对
  3. URL：原文每个 URL 须在译文中原样出现
  4. keep-list：原文出现的条目须原样保留英文
  4.5 keep-list 正文保留：剥掉标题双语锚行后，条目（或其单复数形态）须以整词仍在译文正文（原文侧与译文侧都按整词；只剥锚行；代码/URL 内的保留照算）
  4.6 keep-list scoped 死键：scoped 的键不在三列表里 → 从不被检查，登记类 FAIL 一条列全（报在死键 scope 列出的 chunk 上；--chunk-nn 缺省取译文文件名；不写 reject 事件）
  5. «» 标记残留 = 0
  6. 数字保真：原文散文数字 ⊆ 译文（万/亿换算等价；原文「数字 + 量级」——紧跟的大写 K / M / B / T 或 thousand / million / billion / trillion
     ——另认换算值的万 / 亿写法，只加不收；单位留给审校）
  7. 散文残留英文：剥离机械元素后连续英文词 ≥ 6（--max-en-run 经 brief 调）
  8. 中英间距：中文与 ASCII 字母/数字间须有空格
  9. 防空洞化：段落计数比 < 0.6 或散文长度比 < 0.35（brief 可调）
  10. 术语兑现（R8-c）：投影条目（--projection，handoff.mjs 生成）既定译名/别名未出现即打回；缺省跳过
  10.5 译者回传台账格式：termbase/return-chunk-<NN>.md 里解析不了的行每条 FAIL（译文在 */translated-chunks/ 下时自动读；没有则跳过）
  10.6 译者回传归并：每条回传判未归并 / 与术语表不一致 / 译法不在译文里，每条 FAIL（登记类 FAIL 不写 reject 事件）
  11. （英文）注释密度超阈值 → 仅 WARN——自批 E 起按译者加的括注数计（译文的非机械类括注 − 原文自带的括号组），--max-annotations 与 brief 同名键是它的上限

输入: chunk 原文 + 译文 + keep-list + brief（阈值来源；优先级 CLI > brief > 默认）
      译文在 */translated-chunks/ 下时自动读三样：回传件 termbase/return-chunk-<NN>.md（NN 取自译文文件名）、术语表（目录序第一个
      glossary-*）、登记表（--keep-list 优先，否则目录序第一个 keep-list-*.json）；自动读到的登记表同时用于第 4 / 4.5 / 4.6 项
      （与终检同口径；译文不在该目录下又没给 --keep-list → 三项不跑）。--chunk-nn 没给时取译文文件名里的 NN
输出: 退出码 0=过 / 1=打回；--json 出完整结果；译文在 */translated-chunks/ 下时追加 verify-results.json（记录带 projectionSha）
      （终检不信任该文件，会对最终译文重跑）
      WARN：投影头的 glossary sha ≠ 现行术语表的 sha → 投影早于现行术语表（先重跑 handoff.mjs 再校验）；只 WARN 不 FAIL
退出码补充: 4 = 经 symlink 调用防呆拒绝（S3⑤——CLI 守卫前置，先于上列判定）

升级计数（同 chunk ≤2 次打回）归 status.mjs（M1b），本脚本不计数。`);
}

export function runCli(args) {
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
  // 登记表按 loadRegistry 读（keepList 四键之外多读 ignored——回传归并判定要用）；四键逐式相同，同一个对象直接当 keepList 传（见下方自动读三样之后）。
  let registry = null;
  if (opts.keepListPath) {
    try {
      registry = loadRegistry(opts.keepListPath);
    } catch (e) {
      console.error(`❌ ${e.message}`);
      process.exit(1);
    }
  }
  let briefTh = {};
  if (opts.briefPath) {
    try {
      briefTh = loadBrief(opts.briefPath);
    } catch (e) {
      console.error(`❌ ${e.message}`);
      process.exit(1);
    }
  }
  // 优先级：CLI 显式旗标 > brief > 默认
  if (opts.maxAnnotations != null) briefTh.maxAnnotations = opts.maxAnnotations;
  let projectionText = null;
  if (opts.projectionPath) {
    try {
      projectionText = fs.readFileSync(opts.projectionPath, "utf-8");
    } catch (e) {
      console.error(`❌ 投影文件读取失败（${opts.projectionPath}）：${e.message}`);
      process.exit(1);
    }
  }
  // 自动读三样（S19 / D18）：译文在 translated-chunks/ 下时从 root 读，不存在的按缺省——回传件（NN 取自译文文件名、两位补零，
  // --chunk-nn 不参与）、术语表、登记表（给了 --keep-list 就用它，否则目录序第一个 keep-list-*.json，与 findGlossaryFile 同一种目录序）。
  // 为什么要自动读登记表：SKILL.md Step 5 的调用行没有 --keep-list，不读的话 keep-list 与 ignored 里已登记的回传会被成批误报"未归并"，
  // 第 4 / 4.5 / 4.6 项也从不跑（S27）。读得出但解析不了（keep-list JSON 损坏）按 --keep-list 同样处理：报错退出 1——静默按空表判会把回传成批误判。
  const loc = runLocation(pos[1]);
  let glossary = null;
  let glossaryText = null;
  let returns = null;
  if (loc) {
    try {
      if (loc.nn != null) {
        const returnPath = path.join(loc.root, "termbase", `return-chunk-${String(loc.nn).padStart(2, "0")}.md`);
        if (fs.existsSync(returnPath)) returns = parseReturnLedger(fs.readFileSync(returnPath, "utf-8"));
      }
      const glossaryPath = findGlossaryFile(loc.root);
      if (glossaryPath) {
        glossaryText = fs.readFileSync(glossaryPath, "utf-8");
        glossary = parseGlossary(glossaryText);
      }
      if (!registry) {
        const keepName = fs.readdirSync(loc.root).find((f) => /^keep-list-.*\.json$/.test(f));
        if (keepName !== undefined) registry = loadRegistry(path.join(loc.root, keepName));
      }
    } catch (e) {
      console.error(`❌ 自动读取失败（回传件 / 术语表 / 登记表）：${e.message}`);
      process.exit(1);
    }
  }
  // 第 4 / 4.5 / 4.6 项的 keepList = 手里的登记表：--keep-list 给的，或 translated-chunks/ 下自动读到的（S27）。终检一直带着 keep-list 调 verify()，
  // 标准调用不带的话两边口径不同。译文不在该目录下又没给 --keep-list → registry 为 null → 三项照旧不跑（对照夹具与直接调 verify() 的调用方不变）。
  const keepList = registry;
  // chunk 号：--chunk-nn 给了以给的为准；否则取译文文件名里的 NN（runLocation 解析的）——scoped 过滤与 4.6 按 scope 报，没有 chunk 号就不生效。
  const chunkNn = opts.chunkNn ?? loc?.nn ?? null;
  const result = verify(originalText, translatedText, { keepList, glossary, registry, returns, projectionText, chunkNn, waivers: opts.waivers ?? null, ...briefTh });
  // 投影早于现行术语表（S19，CLI 层——verify() 手里没有现行术语表的 sha）：投影头的 glossary sha 与术语表文件文本的 sha12
  // （与 handoff.mjs renderProjection 写进锚行的那一个同算法同值）不等 → 只 WARN 不 FAIL：登记与流程问题不该占译文的打回计数，
  // status 会拦。取不到就不比：投影没有源锚行、或没有术语表。
  const projGlossarySha = projectionText != null ? projectionText.match(PROJECTION_HEAD_RE)?.[1] ?? null : null;
  const currentGlossarySha = glossaryText !== null ? sha12(glossaryText) : null;
  if (projGlossarySha !== null && currentGlossarySha !== null && projGlossarySha !== currentGlossarySha) {
    result.warns.push(`投影早于现行术语表（投影 ${projGlossarySha}，现行 ${currentGlossarySha}）——先重跑 handoff.mjs 再校验`);
  }
  // 节级 sha 表（S2① 三脚本同源锚）：与 status.mjs sectionSlices 同推导——机械校验判据仍以
  // 整 chunk translationSha 为闸（数字/代码等检查是 chunk 全局语义，不随节放宽），节表供
  // 下游 delta 队列与对账消费。
  const sectionTable = sectionSlices(translatedText).map(({ id, title, sha }) => ({ id, title, sha }));
  // 投影正文（去掉锚行）的 sha（S19 / D19）：status 拿它比的是落盘的 handoff 投影，锚行带着术语表 sha，术语表每改一次每个 chunk 的
  // 投影文件都会变，去掉它正文只在本 chunk 的条目变了时才变。不带投影为 null；不是 handoff 格式的投影（没有源锚行）同样记 null——
  // status 把 null 当"没带投影"提示，而它的正文永远对不上落盘投影，记 sha 只会让阶段无谓地回到 verify。
  const projectionSha = projectionText != null && PROJECTION_HEAD_RE.test(projectionText) ? sha12(projectionBody(projectionText)) : null;
  appendResultLog(pos[1], {
    time: new Date().toISOString(),
    original: path.basename(pos[0]),
    translated: path.basename(pos[1]),
    originalSha1: crypto.createHash("sha1").update(originalText).digest("hex").slice(0, 12),
    // 字段名 = status/merge/handoff 三消费方的冻结契约（M3 首跑实测漂移：曾误写 translatedSha1，
    // verify 永远判 stale，chunk 卡死在 verify 阶段——生产者自测断言同错故隔离测试不暴露）。
    translationSha: crypto.createHash("sha1").update(translatedText).digest("hex").slice(0, 12),
    projectionSha,
    sections: sectionTable,
    passed: result.passed,
    failChecks: [...new Set(result.fails.map((f) => f.check))],
    failCount: result.fails.length,
    warnCount: result.warns.length,
    thresholds: result.thresholds,
    _note: "流水缓存非事实源：final-gate 终检不信任本文件，会对最终译文重跑 verify-mech",
  });
  if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    if (result.passed) {
      console.log(`✅ 机械校验通过（注释（译者加的）${result.stats.annotationAdded}/${result.stats.maxAnnotations}，间距违规 ${result.stats.spacingViolations}，长度比 ${result.stats.lenRatio}）`);
    } else {
      console.log(`❌ 机械校验未通过（${result.fails.length} 项 FAIL）：`);
      for (const f of result.fails) console.log(`  • [${f.check}] ${f.message}`);
    }
    for (const w of result.warns) console.log(`  ⚠ ${w}`);
  }
  process.exit(result.passed ? 0 : 1);
}

const __filename = fileURLToPath(import.meta.url);
// S3⑤ symlink 调用防呆：经 symlink 调用（argv[1] ≠ realpath）时下方 CLI 守卫将静默失配
// （no-op、退出码 0）——前置拦截：stderr 警示 + exit 4
{ const g = symlinkCliGuard(process.argv[1]); if (g) { console.error(g.msg); process.exit(4); } }
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  runCli(process.argv.slice(2));
}
