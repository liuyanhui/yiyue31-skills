// measure-h.mjs — 批 H 规划取证（只读、确定性、可重跑）
//
// 在 refined-stock 的 5 个已交付运行上量批 H 的候选里能机械复算的那几样。数字写进 docs/term-consistency/plan-TC-H.md §2。
//   [C] backlog #14：终检 R23 的触发是子串包含（final-gate.mjs 的 `orig.includes(p.en)`，搜的是原文 chunk 的全文）。量三样——
//       ① 现行 5 张精选表在 30 个 chunk 上的触发集（改前的口径）；
//       ② 把搜索面换成"去掉逐字保留的机械块之后的原文"（两种围栏、<svg>、行内代码、URL、裸域名、markdown 链接定义行；每段换成等长的空格）
//          之后，触发集变不变——变了的逐条列出，并标出那处命中落在哪一种块里；对某一条算视图时，整段落在这一条左值里面的块不剥
//          （表点名要匹配的那几个字不算机械上下文——文件名形的左值 `config.yaml` 照样触发）；
//       ③ 被更长的左值盖住的短左值（同一张表里另一条的左值包含它、且那条也出现在这个 chunk 的原文里——它的出现全都落在那条的里面）有多少；
//       ④ 不是整词的命中（用 termbase.mjs 既有的 wholeRe——「Reading」「Fixing」「Copying」里的「Read」「Fix」「Copy」）有多少；
//          以及三条合起来之后触发集还剩什么（plan-TC-H.md S50 的口径；v1 起原型与规格同源，立卡后换成 import 真函数、数字不变）。
//       wsp 那次运行的 REPORT 记着「R23 子串伪命中（Read/Fix/Improve/Reasoning/Copy）」，当时删条目消解；删掉的那五条不在 git 历史里，
//       这里只借它们的左值补回去再量一遍（右值不参与触发，不填），看 ② ③ 各消掉哪几处、剩下的是哪种形态。
//   [D] backlog #52：五份 pm-review 里以「- chunk」起头的行各有多少、其中行首带缩进的有多少。
//
// 只读纪律：对 refined-stock 只 readFileSync / readdirSync，不写、不在其中跑 CLI，也不调 status.mjs 的 scanWorkdir（它会自愈写盘）。
// 只 import termbase.mjs 的纯函数与正则常量（CLI 入口有守卫）。
// 用法：node measure-h.mjs <refined-stock/xl-translator 目录>

import fs from "node:fs";
import path from "node:path";
import { parseSpecialPhrases, wholeRe, FENCE_BACKTICK_RE, FENCE_TILDE_RE, SVG_RE, INLINE_CODE_RE, URL_RE, BARE_URL_RE } from "../../../scripts/termbase.mjs";

const root = process.argv[2];
if (!root) {
  console.error("用法：node measure-h.mjs <refined-stock/xl-translator 目录>");
  process.exit(2);
}
const RUNS = [
  ["sdlc", "AI-Native-SDLC-playbook-r2"],
  ["com", "commerce-agents-anatomy"],
  ["cct", "how-the-claude-code-team-does-code-review"],
  ["soai", "State-of-AI-Report-2026"],
  ["wsp", "weight-space-programming"],
];
// wsp 当时删掉的五条 demo 动词条目只借左值（REPORT「异常与升级记录」、analysis-notes :108 / :211 / :217）
const WSP_OLD_LEFTS = ["Read", "Fix", "Improve", "Reasoning", "Copy"];
const LINK_DEF_RE = /^\[[^\]]*\]:\s.*$/gm; // 立卡后改取 termbase.mjs 上提的常量
// 机械块的剥离次序照 verify-mech.mjs 的 stripMechanical（链接定义行那一步在它那里也排在裸域名之后）；<svg> 排在两种围栏之后
const BLOCK_RES = [FENCE_BACKTICK_RE, FENCE_TILDE_RE, SVG_RE, INLINE_CODE_RE, URL_RE, BARE_URL_RE, LINK_DEF_RE];
// 触发视图：去掉机械块，每段换成等长的空格。keep(m) 为真的那一块不剥——对条目 p 传"p.en.includes(m)"：落在它左值里面的块是它自己要匹配的字
const view = (s, keep = null) => BLOCK_RES.reduce((t, re) => t.replace(re, (m) => (keep?.(m) ? m : " ".repeat(m.length))), String(s));
const BLOCKS = [["围栏", FENCE_BACKTICK_RE], ["围栏", FENCE_TILDE_RE], ["SVG", SVG_RE], ["行内代码", INLINE_CODE_RE], ["URL", URL_RE], ["裸域名", BARE_URL_RE], ["链接定义行", LINK_DEF_RE]];
// 这处命中的每一个出现点落在哪种块里（按块型逐个找；一个出现点不在任何块里 → 记"正文"）
const where = (orig, en) => {
  const kinds = new Set();
  let from = 0;
  for (;;) {
    const i = orig.indexOf(en, from);
    if (i < 0) break;
    from = i + en.length;
    let k = "正文";
    for (const [name, re] of BLOCKS) {
      if ([...String(orig).matchAll(re)].some((m) => m.index <= i && i + en.length <= m.index + m[0].length)) { k = name; break; }
    }
    kinds.add(k);
  }
  return [...kinds].join("+");
};
const mask = (s, needle) => s.split(needle).join(" ".repeat(needle.length));

// 整词：termbase.mjs 既有的 wholeRe（S27；以字母 / 数字 / 下划线起头或收尾的那一头要求边界，`C++` 这类头尾不是词字符的不要求）
const wwRe = (en) => wholeRe(en);
// 条目 p 在这个 chunk 的文本：触发视图（落在 p.en 里面的块不剥）上再盖住更长的左值
const textFor = (orig, phrases, p) => {
  const v = view(orig, (m) => p.en.includes(m));
  let m = v;
  for (const q of phrases) if (q.en !== p.en && q.en.includes(p.en) && v.includes(q.en)) m = mask(m, q.en);
  return { v, m };
};
// S50 的口径：对每一条在它自己的视图上、先盖住更长的左值、再按整词找——返回这个 chunk 被触发的条目
const triggered = (orig, phrases) => phrases.filter((p) => wwRe(p.en).test(textFor(orig, phrases, p).m));
// 一个运行上的几样：raw 是改前口径的触发对 [nn, en]；gone 是改前触发、候选口径不触发的对 [nn, en, 少掉的原因]
const measure = (dir, phrases) => {
  const cdir = path.join(dir, "chunks");
  const names = fs.readdirSync(cdir).filter((f) => f.endsWith(".md")).sort();
  const raw = [];
  const gone = [];
  for (const name of names) {
    const orig = fs.readFileSync(path.join(cdir, name), "utf-8");
    const nn = Number((name.match(/(\d+)/) ?? [])[1] ?? 0);
    const hit = new Set(triggered(orig, phrases).map((p) => p.en));
    for (const p of phrases) {
      if (!orig.includes(p.en)) continue;
      raw.push([nn, p.en]);
      if (hit.has(p.en)) continue;
      // 少掉的原因逐条判（两条缺一不可时写成"盖住之后只剩非整词的命中"）
      const { v, m } = textFor(orig, phrases, p);
      const inV = v.includes(p.en);
      const wwV = wwRe(p.en).test(v);
      const why = [];
      if (!inV) why.push(`落在${where(orig, p.en)}`);
      if (inV && !wwV) why.push("不是整词");
      if (wwV && !wwRe(p.en).test(m)) why.push(m.includes(p.en) ? "盖住更长的左值之后只剩非整词的命中" : "被更长的左值盖住");
      gone.push([nn, p.en, why.join("、")]);
    }
  }
  return { chunks: names.length, raw, gone };
};

const short = (phrases) => phrases.filter((p) => !p.en.includes(" ")).length;
const fmt = (list) => (list.length ? list.map((x) => x.join(" ")).join("；") : "—");

console.log("【C】R23 的触发：改前的口径（原文全文的子串搜索）与候选口径（S50：触发视图 + 盖住更长的左值 + 整词）在现行精选表上的差别");
console.log("运行 | chunk | 条目（左值不含空格的） | 改前触发对 | 候选口径下不再触发的");
let tot = { raw: 0, gone: 0, entries: 0 };
const tables = {};
for (const [tag, d] of RUNS) {
  const dir = path.join(root, d);
  const sp = fs.readdirSync(dir).find((f) => /^special-phrases-.*\.md$/.test(f));
  const phrases = sp ? parseSpecialPhrases(fs.readFileSync(path.join(dir, sp), "utf-8")) : [];
  tables[tag] = { dir, phrases };
  const r = measure(dir, phrases);
  tot.raw += r.raw.length; tot.gone += r.gone.length; tot.entries += phrases.length;
  console.log(`${tag} | ${r.chunks} | ${phrases.length}（${short(phrases)}） | ${r.raw.length} | ${r.gone.length}${r.gone.length ? "：" + fmt(r.gone) : ""}`);
}
console.log(`合计 | 30 | ${tot.entries} | ${tot.raw} | ${tot.gone}`);

console.log("");
console.log("【C′】wsp 补回当时删掉的五条左值（只借左值）之后：每一条在哪些 chunk 被触发、候选口径少掉哪几处、为什么");
{
  const { dir, phrases } = tables.wsp;
  const added = WSP_OLD_LEFTS.map((en) => ({ en, zh: "" }));
  const all = [...phrases, ...added];
  const r = measure(dir, all);
  console.log(`改前触发对 ${r.raw.length}（现行表 ${measure(dir, phrases).raw.length} + 补回五条带来的 ${r.raw.filter((x) => WSP_OLD_LEFTS.includes(x[1])).length}）；候选口径少掉 ${r.gone.length} 对`);
  for (const en of WSP_OLD_LEFTS) {
    const rawN = r.raw.filter((x) => x[1] === en).map((x) => x[0]);
    const g = r.gone.filter((x) => x[1] === en);
    const stay = rawN.filter((nn) => !g.some((x) => x[0] === nn));
    console.log(`  「${en}」：改前触发于 chunk ${rawN.join("、") || "无"}；候选口径少掉：${g.length ? g.map((x) => `${x[0]}（${x[2]}）`).join("、") : "无"}；仍触发：${stay.length ? "chunk " + stay.join("、") : "无"}`);
  }
}

console.log("");
console.log("【D】pm-review 里以「- chunk」起头的行");
for (const [tag, d] of RUNS) {
  const dir = path.join(root, d);
  const f = fs.readdirSync(dir).find((x) => /^pm-review-.*\.md$/.test(x));
  const lines = fs.readFileSync(path.join(dir, f), "utf-8").split(/\r?\n/);
  const top = lines.filter((l) => /^-\s*chunk\s+\d+/.test(l)).length;
  const indented = lines.filter((l) => /^\s+-\s*chunk\s+\d+/.test(l)).length;
  const spaced = lines.filter((l) => /^-\s*chunk\s+\d+\s+@|@\s/.test(l)).length;
  console.log(`${tag} | ${f} | 顶格 ${top} | 行首缩进 ${indented} | 锚两侧带空格 ${spaced}`);
}
