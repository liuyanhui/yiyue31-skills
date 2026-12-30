// measure-e.mjs — 批 E 规划取证（只读、确定性、可重跑）
//
// 在 refined-stock 的 5 个已交付运行上量批 E 的候选。来源：用 v0.7.0 的 CLI 在 /tmp 拷贝上把 status / consistency / Step 5 / 终检
// 各跑一遍之后，逐类看报出来的东西是译文的问题还是程序误报（手跑的做法与结果记在 plan-TC-E.md §2）。本脚本只读文件、只 import
// 纯函数，把其中能机械复算的数字留在这里：
//   [A] 终稿清单 ①（glossary 已定译、正文仍残留裸英文）的命中落在什么上下文里：逐处归类——元信息行 / 专名·标识符（plan-TC-E.md
//       S32.2 的判法：与连字符标识符相连的、多个词首字母都大写的、单个大写词且紧邻另一个大写词的）/ 其余；量"把前两类另列之后还剩多少"
//   [B] 终稿清单 ⑥ 接缝拼料与 ⑦ 文风首段抽样取到的是不是机械块（SVG、HTML 注释、分隔线、元信息块）
//   [B2] ⑥⑦ 换成 S32.7–9 的取样视图与取法之后，25 条接缝、30 个样本各有多少个变、变成什么（2026-12-30 起两头都取真函数——做法见该段）
//   [C] Step 5 的"（英文）括注数"告警：现行计数（整份译文、不看围栏、机械类括注也算）里机械类括注有多少；扣掉原文自带的括号之后
//       还超阈值的 chunk 有几个
//   [D] status 的"审校派发 > 90"观测点：各运行的派发数、按 chunk 数折算
//   [E] 括注重复（批 A 的 S9）落在什么上：同一括注在多个 chunk 出现、或在同一 chunk 出现多次的，原文里同一个英文串出现几次
//       （原文自己就重复的标签，还是译者多加的括注）；豁免集带精选表左值——status / 终检报不报按这个口径
//   [E2] 这些重复括注有多少落在粗体标签段上（plan-TC-E.md S34.1 的豁免范围）
//   [F] 留档：行首 ~~~ 围栏、glossary 里带对齐冒号的分隔行、pm-review 里带「结论：」前缀的选样结论行（backlog #19 #20 #21 的现状）
//
// 只读纪律：对 refined-stock 只 readFileSync / readdirSync，不写、不在其中跑 CLI；只 import 纯函数（CLI 入口有守卫，import 不跑）。
// 用法：node measure-e.mjs <refined-stock/xl-translator 目录> [<新 skill-dir> [<旧 skill-dir>]]
//   <新 skill-dir> 缺省 = 本文件所在的技能目录（scripts/ 在它下面）；它得是批 E 之后的树——这里 import 的 classifyTermHit（consistency.mjs）、
//   labelAnnotationMatches（termbase.mjs）与取样新视图（consistency.mjs 的 seamEntries / styleSamples 取自 termbase.mjs 的 sampleView）都是批 E
//   才有的，v0.7.0 的树跑不了。<旧 skill-dir>（批 E 之前的树）只给 [B2] 当「旧」那一头。数字写进 docs/term-consistency/plan-TC-E.md。

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const [root, skillArg, oldSkillDir] = process.argv.slice(2);
const skillDir = skillArg ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
if (!root) {
  console.error("用法: node measure-e.mjs <refined-stock/xl-translator> [<新 skill-dir> [<旧 skill-dir>]]");
  process.exit(1);
}
const imp = (f) => import(pathToFileURL(path.join(skillDir, "scripts", f)).href);
const { stripMechanical, countEnglishAnnotations } = await imp("verify-mech.mjs");
const { parseGlossary, findGlossaryFile, candidateView, annoKey, fenceAwareAnnotationMatches, isExemptAnnotation, stripHeadingAnchors, parseSpecialPhrases, labelAnnotationMatches } = await imp("termbase.mjs");
const { seamEntries, styleSamples, classifyTermHit } = await imp("consistency.mjs");

const escRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wholeWordRe = (s) => new RegExp(`(?<![\\w])${escRe(s)}(?![\\w])`, "gi");
const nnOf = (f) => Number((f.match(/-(\d{2,3})/) ?? [])[1] ?? 0);
const read = (p) => fs.readFileSync(p, "utf-8");
const list = (d, re) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => re.test(f)).sort((a, b) => nnOf(a) - nnOf(b) || a.localeCompare(b)) : []);
const clip = (s, n) => (s.length > n ? `${s.slice(0, n)}…` : s);
const flat = (s) => String(s).replace(/\s+/g, " ").trim();

const runDirs = fs
  .readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => path.join(root, d.name))
  .filter((p) => fs.existsSync(path.join(p, "manifest.md")) && fs.existsSync(path.join(p, "translated-chunks")));

const runs = runDirs.map((dir) => {
  const title = (fs.readdirSync(dir).find((x) => /^original-.*\.md$/.test(x)) ?? "").replace(/^original-/, "").replace(/\.md$/, "");
  // 与 consistency.mjs 的 runConsistency 同一条回落规则：合并稿不在 → 交付物；头以「> **原文**：」起、首个 --- 止
  let delivered = read(path.join(dir, `translated-${title}-zh.md`));
  if (delivered.startsWith("> **原文**：")) {
    const lines = delivered.split(/\r?\n/);
    const idx = lines.findIndex((l) => /^---\s*$/.test(l));
    if (idx !== -1) delivered = lines.slice(idx + 1).join("\n").replace(/^\n/, "");
  }
  const tdir = path.join(dir, "translated-chunks");
  const cdir = path.join(dir, "chunks");
  const sp = path.join(dir, `special-phrases-${title}.md`);
  return {
    dir,
    title,
    delivered,
    chunkTexts: list(tdir, /^translated-chunk-\d+\.md$/).map((f) => ({ file: f, text: read(path.join(tdir, f)) })),
    origChunks: list(cdir, /^chunk-\d{2,3}X?-/).map((f) => ({ file: f, text: read(path.join(cdir, f)) })),
    // 括注重复的豁免集 = 精选表左值（status.mjs 的 inv.specialPhraseEns 同一个来源）
    exempt: new Set(parseSpecialPhrases(fs.existsSync(sp) ? read(sp) : "").map((p) => p.en)),
  };
});
console.log(`运行 ${runs.length} 个：${runs.map((r) => r.title).join("、")}`);

// ---------- [A] 清单 ① 的命中落在什么上下文里 ----------
// 归类规则 = plan-TC-E.md S32.2 = consistency.mjs 的 classifyTermHit（TC-E-01 落的）。2026-12-30 整批评估 E 项之后这里 import 真函数，不再留
// 判法的副本（以前的原型与真函数有两处细节不同——HANDOFF §10 #56 ④；五个运行上数字相同）。为什么元信息行这一类还在这里判：这个脚本量的
// 视图是规划时 ① 的视图 stripMechanical，元信息行还在里面；真函数的输入是掩码上命中所在行里命中前 / 后的两段，① 的掩码视图（TC-E-01）
// 已经把元信息行剥掉、调用方走不到这一类：
//   元信息行     命中所在行以「> **…**：」起头（交付物的元信息块——标题、来源、作者）
//   专名/标识符  = 真函数的 proper（与连字符标识符相连、多个词都大写起头、单个大写词且紧邻另一个大写词）；其余 = 真函数的 prose（正文裸英文）
function classifyHit(view, s, e) {
  const token = view.slice(s, e);
  const lineStart = view.lastIndexOf("\n", s - 1) + 1;
  const lineEndIdx = view.indexOf("\n", e);
  const before = view.slice(lineStart, s);
  const after = view.slice(e, lineEndIdx === -1 ? view.length : lineEndIdx);
  if (/^\s*>\s*\*\*[^*]+\*\*\s*[：:]/.test(before)) return "元信息行";
  return classifyTermHit({ token, before, after }) === "proper" ? "专名/标识符" : "其余";
}

console.log("\n[A] 终稿清单 ① 的裸英文残留——逐处归类");
const aTotal = { terms: 0, occ: 0, "元信息行": 0, "专名/标识符": 0, 其余: 0 };
for (const r of runs) {
  const gf = findGlossaryFile(r.dir);
  if (!gf) { console.log(`- ${r.title}：没有 glossary`); continue; }
  const entries = parseGlossary(read(gf));
  const view = stripMechanical(r.delivered);
  const by = { "元信息行": 0, "专名/标识符": 0, 其余: 0 };
  const rest = [];
  let terms = 0;
  let occ = 0;
  for (const e of entries) {
    if (/[a-zA-Z]/.test(e.zh)) continue;
    const ms = [...view.matchAll(wholeWordRe(e.en))];
    if (!ms.length) continue;
    terms++;
    for (const m of ms) {
      occ++;
      const c = classifyHit(view, m.index, m.index + m[0].length);
      by[c]++;
      if (c !== "专名/标识符") {
        rest.push(`${c}｜${e.en} → ${e.zh}｜…${flat(view.slice(Math.max(0, m.index - 28), m.index + m[0].length + 22))}…`);
      }
    }
  }
  aTotal.terms += terms; aTotal.occ += occ; for (const k of Object.keys(by)) aTotal[k] += by[k];
  console.log(`- ${r.title}：${terms} 个术语 / ${occ} 处——元信息行 ${by["元信息行"]}、专名/标识符 ${by["专名/标识符"]}、其余 ${by["其余"]}`);
  for (const x of rest) console.log(`    · ${clip(x, 130)}`);
}
console.log(`合计：${aTotal.terms} 个术语 / ${aTotal.occ} 处——元信息行 ${aTotal["元信息行"]}、专名/标识符 ${aTotal["专名/标识符"]}、其余 ${aTotal["其余"]}`);

// ---------- [B] 清单 ⑥ 接缝与 ⑦ 首段抽样 ----------
console.log("\n[B] 终稿清单 ⑥ 接缝拼料 / ⑦ 文风首段抽样——取到机械块的有多少");
let bSeams = 0; let bSeamJunk = 0; let bStyle = 0; let bStyleJunk = 0;
for (const r of runs) {
  const seams = seamEntries(r.chunkTexts);
  // 机械块的判法：接缝取到 SVG 标签或 HTML 注释；首段取到 HTML 注释、YAML 头 / 分隔线（以 --- 起头）、或元信息引用块（> **原文**：…）
  const isSvgOrComment = (s) => /<\/?svg|<text\b|<!--/.test(s);
  const sj = seams.filter((x) => isSvgOrComment(x.tail) || /^(<\/?svg|<text\b|<!--|-{3,}\s*$)/.test(x.head.trim()));
  const style = styleSamples(r.chunkTexts);
  const tj = style.filter((x) => /^(<!--|---|\*{3,})|^>\s*\*\*(原文|来源|作者)/.test(x.opening.trim()));
  bSeams += seams.length; bSeamJunk += sj.length; bStyle += style.length; bStyleJunk += tj.length;
  console.log(`- ${r.title}：接缝 ${seams.length} 条，机械块 ${sj.length} 条；首段抽样 ${style.length} 个，机械块 ${tj.length} 个`);
  for (const x of sj) console.log(`    接缝 ${x.seam}：上文末「${clip(flat(x.tail), 44)}」${/^(<\/?svg|<text\b|<!--|-{3,}\s*$)/.test(x.head.trim()) ? `；下文首「${clip(flat(x.head), 30)}」` : ""}`);
  for (const x of tj) console.log(`    首段 ${x.file}：「${clip(flat(x.opening), 44)}」`);
}
console.log(`合计：接缝 ${bSeams} 条里机械块 ${bSeamJunk} 条；首段抽样 ${bStyle} 个里机械块 ${bStyleJunk} 个`);

// ---------- [B2] ⑥⑦ 换成 S32.7–9 的取样视图与取法之后，有多少条变 ----------
// 2026-12-30（整批评估 E 项）起两头都取真函数，判法的原型不在这里了：
//   「新」  <新 skill-dir> 的 seamEntries / styleSamples——TC-E-02 之后它们已经在取样视图（termbase.mjs 的 sampleView）上取：原文去掉两种围栏、
//           SVG、HTML 注释、元信息行、文件开头的 YAML 头，行内代码 / 括注 / URL 留着；⑦ 每段先去掉开头的标题行与锚行、跳过以分隔线起头的段
//           （S32.7–9）
//   「旧」  <旧 skill-dir>（批 E 之前的树，如 v0.7.0）里的同名函数——⑥ 用 proseOnly（只剥 ``` 围栏与行内代码）、⑦ 用原文什么都不剥
//   没给旧树就跳过这一段——两头都是新视图时没有可比的。规划时量到的数（接缝 25 条里 6 条变、首段样本 30 个里 16 个变）记在 plan-TC-E.md §2.2。
// 两串第一处不同的上下文（各取前 14、后 22 个字符）——变了的条目靠它看出差在哪
function firstDiff(a, b) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const ctx = (s) => JSON.stringify(s.slice(Math.max(0, i - 14), i + 22));
  return `第 ${i} 字起：旧 ${ctx(a)} → 新 ${ctx(b)}`;
}
console.log("\n[B2] ⑥⑦ 换取样视图与取法之后（S32.7–9）——新旧两棵树相比有多少条变");
if (!oldSkillDir) {
  console.log("  没给旧树（用法：node measure-e.mjs <refined-stock/xl-translator 目录> <新 skill-dir> <旧 skill-dir>）——跳过");
} else {
  const impOld = (f) => import(pathToFileURL(path.join(oldSkillDir, "scripts", f)).href);
  const { seamEntries: oldSeamEntries, styleSamples: oldStyleSamples } = await impOld("consistency.mjs");
  let sN = 0; let sD = 0; let yN = 0; let yD = 0;
  for (const r of runs) {
    const oldS = oldSeamEntries(r.chunkTexts);
    const newS = seamEntries(r.chunkTexts);
    for (let i = 0; i < r.chunkTexts.length - 1; i++) {
      sN++;
      const a = oldS[i];
      const tail = newS[i].tail;
      const head = newS[i].head;
      if (a.tail !== tail || a.head !== head) {
        sD++;
        console.log(`    接缝变 ${r.title} ${i + 1}↔${i + 2}：旧尾「${clip(flat(a.tail).slice(-40), 44)}」→ 新尾「${clip(flat(tail).slice(-40), 44)}」${a.head !== head ? `；旧首「${clip(flat(a.head).slice(0, 40), 44)}」→ 新首「${clip(flat(head).slice(0, 40), 44)}」` : ""}`);
        if (a.tail === flat(tail) || a.head === flat(head)) console.log(`      （只差空白或注释：尾 ${a.tail === tail ? "相同" : firstDiff(a.tail, tail)}；首 ${a.head === head ? "相同" : firstDiff(a.head, head)}）`);
      }
    }
    const oldY = oldStyleSamples(r.chunkTexts);
    const newY = styleSamples(r.chunkTexts);
    r.chunkTexts.forEach((c, i) => {
      yN++;
      const n = newY[i].opening;
      if (n !== oldY[i].opening) {
        yD++;
        console.log(`    样本变 ${r.title} ${c.file}：旧「${clip(flat(oldY[i].opening).slice(0, 56), 60)}」→ 新「${clip(flat(n).slice(0, 56), 60)}」`);
        if (flat(oldY[i].opening).slice(0, 30) === flat(n).slice(0, 30)) console.log(`      （开头相同：${firstDiff(oldY[i].opening, n)}）`);
      }
    });
  }
  console.log(`- 接缝 ${sN} 条里变了 ${sD} 条；首段样本 ${yN} 个里变了 ${yD} 个`);
}

// ---------- [C] Step 5 的括注数告警 ----------
console.log("\n[C] Step 5 的「（英文）括注数」告警——阈值 10（现行：annCount > 10 出声，> 7 出「偏高」）");
let cN = 0; let cAllOver = 0; let cAllNear = 0; let cMech = 0; let cNonMechOver = 0; let cDiffOver = 0; let cNonMechSum = 0; let cSrcSum = 0;
for (const r of runs) {
  const rows = [];
  for (let i = 0; i < r.chunkTexts.length; i++) {
    const t = r.chunkTexts[i].text;
    const o = r.origChunks[i]?.text ?? "";
    const nAll = countEnglishAnnotations(t);
    const anns = fenceAwareAnnotationMatches(stripHeadingAnchors(t)).map((s) => s.trim());
    const mech = anns.filter((s) => isExemptAnnotation(s, null)).length;
    const nonMech = anns.length - mech;
    // 原文散文里含英文的括号组（candidateView 的五步剥离之后）——原文自带的括注，译文照录不算译者加的
    const srcParen = (candidateView(o).body.match(/[（(][^()（）]*?[)）]/g) ?? []).filter((x) => /[a-zA-Z]{2,}/.test(x)).length;
    cN++; cMech += mech; cNonMechSum += nonMech; cSrcSum += srcParen;
    if (nAll > 10) cAllOver++; else if (nAll > 7) cAllNear++;
    if (nonMech > 10) cNonMechOver++;
    if (nonMech - srcParen > 10) cDiffOver++;
    rows.push(`${String(i + 1).padStart(2)}:${nAll}/${nonMech}/${srcParen}`);
  }
  console.log(`- ${r.title}（chunk:现行计数/去机械类/原文括号）：${rows.join("  ")}`);
}
console.log(`合计 ${cN} 个 chunk：现行计数 > 10 的 ${cAllOver} 个、「偏高」的 ${cAllNear} 个；机械类括注共 ${cMech} 个（去机械类后共 ${cNonMechSum} 个，原文括号共 ${cSrcSum} 个）`);
console.log(`只计非机械类、阈值仍是 10：超的 ${cNonMechOver} 个 chunk；再扣掉原文自带的括号：超的 ${cDiffOver} 个 chunk`);

// ---------- [D] 审校派发 > 90 的观测点 ----------
console.log("\n[D] status 的「审校派发 > 90」观测点");
for (const r of runs) {
  const evPath = path.join(r.dir, "events.jsonl");
  const byEv = new Map();
  if (fs.existsSync(evPath)) {
    for (const line of read(evPath).split("\n")) {
      if (!line.trim()) continue;
      let ev; try { ev = JSON.parse(line); } catch { continue; }
      const k = String(ev.ev ?? ev.type ?? "?"); byEv.set(k, (byEv.get(k) ?? 0) + 1);
    }
  }
  const d = byEv.get("dispatch") ?? 0;
  const n = r.chunkTexts.length;
  console.log(`- ${r.title}：dispatch 事件 ${d} 条；chunk ${n} 个 → 每个 chunk ${n ? (d / n).toFixed(1) : "—"} 次；事件类型：${[...byEv].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join("、")}`);
}

// ---------- [E] 括注重复落在什么上 ----------
console.log("\n[E] 括注重复——同一括注（annoKey 归一、去机械类与精选表左值、不看围栏与锚行）出现 ≥2 次的");
let eKeys = 0; let eLines = 0;
for (const r of runs) {
  const per = r.chunkTexts.map((c, i) => {
    const anns = fenceAwareAnnotationMatches(stripHeadingAnchors(c.text)).map((s) => s.trim()).filter((s) => !isExemptAnnotation(s, r.exempt));
    const counts = new Map();
    for (const s of anns) counts.set(annoKey(s), (counts.get(annoKey(s)) ?? 0) + 1);
    return { i, counts, all: anns };
  });
  const keys = new Map();
  for (const p of per) for (const [k, n] of p.counts) keys.set(k, (keys.get(k) ?? 0) + n);
  const dups = [...keys].filter(([, n]) => n >= 2);
  if (!dups.length) { console.log(`- ${r.title}：没有`); continue; }
  eKeys += dups.length;
  console.log(`- ${r.title}：${dups.length} 个括注重复`);
  for (const [k] of dups) {
    const parts = per.filter((p) => p.counts.has(k)).map((p) => {
      const raw = p.all.find((s) => annoKey(s) === k) ?? k;
      const src = (r.origChunks[p.i]?.text ?? "").toLowerCase().split(raw.toLowerCase()).length - 1;
      const same = p.counts.get(k) >= 2 ? "，同 chunk 多次" : "";
      eLines++;
      return `chunk ${String(p.i + 1).padStart(2)} 译文 ${p.counts.get(k)} 次、原文 ${src} 次${same}`;
    });
    console.log(`    · 「${k}」：${parts.join("；")}`);
  }
}
console.log(`合计：${eKeys} 个括注、${eLines} 行（chunk × 括注）`);

// [E2] 这些重复括注所在位置的形态：粗体标签段上的（S34.1 豁免）／其余（照判）。判法 = termbase 的 labelAnnotationMatches
// （TC-E-04 起 import；在那之前这里是判法的逐行副本）。
console.log("\n[E2] 重复括注所在位置的形态（粗体标签段上／其余）");
{
  const form = { "粗体标签段上": 0, "其余": 0 };
  const byRun = new Map();
  const rest = [];
  for (const r of runs) {
    const keys = new Map();
    const per = r.chunkTexts.map((c) => labelAnnotationMatches(c.text));
    for (const anns of per) {
      for (const a of anns) {
        const s = a.s.trim();
        if (!isExemptAnnotation(s, r.exempt)) keys.set(annoKey(s), (keys.get(annoKey(s)) ?? 0) + 1);
      }
    }
    per.forEach((anns, i) => {
      const lines = r.chunkTexts[i].text.split("\n");
      for (const a of anns) {
        const s = a.s.trim();
        if (isExemptAnnotation(s, r.exempt) || (keys.get(annoKey(s)) ?? 0) < 2) continue;
        const k = a.onLabel ? "粗体标签段上" : "其余";
        form[k]++;
        byRun.set(r.title, (byRun.get(r.title) ?? { "粗体标签段上": 0, "其余": 0 }));
        byRun.get(r.title)[k]++;
        if (k === "其余") rest.push(`${r.title} ${r.chunkTexts[i].file}：「${clip(flat(lines[a.lineNo - 1]), 70)}」`);
      }
    });
    if (byRun.has(r.title)) console.log(`- ${r.title}：标签段上 ${byRun.get(r.title)["粗体标签段上"]}、其余 ${byRun.get(r.title)["其余"]}`);
  }
  console.log(`- 重复括注共 ${Object.values(form).reduce((a, b) => a + b, 0)} 处：${Object.entries(form).map(([k, v]) => `${k} ${v}`).join("、")}`);
  for (const x of rest) console.log(`    · ${x}`);
}

// ---------- [F] 留档 ----------
console.log("\n[F] 留档：backlog #19 #20 #21 的现状");
let fTilde = 0; let fSep = 0; let fCcl = 0;
for (const r of runs) {
  for (const c of [...r.chunkTexts, ...r.origChunks]) fTilde += (c.text.match(/^\s*~~~.*$/gm) ?? []).length;
  const gf = findGlossaryFile(r.dir);
  if (gf) fSep += read(gf).split("\n").filter((l) => /^\|\s*:?-{2,}/.test(l) && /^\|\s*:/.test(l)).length;
  for (const f of fs.readdirSync(r.dir)) {
    if (!/pm-review/i.test(f) || !fs.statSync(path.join(r.dir, f)).isFile()) continue;
    fCcl += read(path.join(r.dir, f)).split("\n").filter((l) => /^\s*-\s*chunk\s+\d+\s*[：:]\s*结论\s*[：:]/i.test(l)).length;
  }
}
console.log(`- 行首 ~~~ 围栏（原文 + 译文 chunk）：${fTilde} 行；glossary 里首列带对齐冒号的分隔行：${fSep} 行；pm-review 里「- chunk NN: 结论：…」形态的选样结论行：${fCcl} 行`);
