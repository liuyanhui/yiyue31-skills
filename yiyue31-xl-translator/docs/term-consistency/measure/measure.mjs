// 一次性度量脚本（只读）：在已交付的真实运行上量三类术语缺口——
//   [A] R8-c"出现一次即过"：投影条目原文出现 n 次 vs 译文既定译名 m 次
//   [B] keep-list 专名同样"出现一次即过"：原文 n 次 vs 译文保留 m 次
//   [C] 表外专名候选：glossary∪keep-list 覆盖率 + 跨 chunk"保留英文/译中文"混用
// 用法: node measure.mjs <workdir> <title> [full]
import fs from "node:fs";
import path from "node:path";
import { parseGlossary, projectionFor, enVariants } from "../../../scripts/handoff.mjs";

const [dir, title, mode] = process.argv.slice(2);
const full = mode === "full";
const rd = (p) => fs.readFileSync(path.join(dir, p), "utf-8");
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const cnt = (t, re) => (t.match(re) || []).length;
const cntStr = (t, s) => (s ? t.split(s).length - 1 : 0);
const noFence = (t) => t.replace(/```[\s\S]*?```/g, " ").replace(/~~~[\s\S]*?~~~/g, " ");
const noInline = (t) => noFence(t).replace(/`[^`\n]*`/g, " ").replace(/https?:\/\/\S+/g, " ");
const noAnchor = (t) => t.split(/\r?\n/).filter((l) => !/^\s*\*[^*]+\*\s*$/.test(l)).join("\n");
const p2 = (n) => String(n).padStart(2, "0");

const glossary = parseGlossary(rd(`glossary-${title}.md`));
const kl = JSON.parse(rd(`keep-list-${title}.json`));
const keepAll = [...(kl.keep ?? []), ...(kl.properNouns ?? []), ...(kl.abbreviations ?? [])].map((s) => String(s));
const scoped = kl.scoped && typeof kl.scoped === "object" ? kl.scoped : {};
const chunks = fs.readdirSync(path.join(dir, "chunks")).filter((f) => /^chunk-\d+-.*\.md$/.test(f))
  .map((f) => ({ nn: Number(f.match(/\d+/)[0]), orig: rd(`chunks/${f}`) })).sort((a, b) => a.nn - b.nn)
  .map((c) => {
    const p = `translated-chunks/translated-chunk-${p2(c.nn)}.md`;
    const trans = fs.existsSync(path.join(dir, p)) ? rd(p) : null;
    return { ...c, trans, transNoAnchor: trans != null ? noAnchor(trans) : null, transEn: trans != null ? noInline(noAnchor(trans)) : null };
  });
const done = chunks.filter((c) => c.trans != null);
console.log(`\n##### ${title}｜glossary ${glossary.length} 条｜keep-list ${keepAll.length} 条（scoped ${Object.keys(scoped).length}）｜chunk ${chunks.length}（已译 ${done.length}）`);

// ---------- [A] ----------
const rows = [];
for (const c of done) {
  const src = noInline(c.orig);
  for (const e of projectionFor(glossary, c.orig)) {
    const re = new RegExp(`(?<![a-z0-9])(?:${enVariants(e.en).map(esc).join("|")})(?![a-z0-9])`, "gi");
    const n = cnt(src, re);
    const m = [e.zh, ...e.aliases].reduce((s, v) => s + (v ? cnt(c.trans, new RegExp(esc(v), "g")) : 0), 0);
    rows.push({ nn: c.nn, en: e.en, zh: e.zh, n, m });
  }
}
const n3 = rows.filter((r) => r.n >= 3);
const low = n3.filter((r) => r.m * 2 < r.n);
const fmt = (r) => `c${p2(r.nn)} ${r.en ?? r.t}${r.zh ? `→${r.zh}` : ""}: 原 ${r.n} / 译 ${r.m}`;
const top = (rs, k) => (rs.length ? rs.sort((a, b) => (b.n - b.m) - (a.n - a.m)).slice(0, k).map((r) => "    " + fmt(r)).join("\n") : "    （无）");
console.log(`[A] 投影条目 ${rows.length}：原文 n<3 ${rows.length - n3.length}｜n≥3 ${n3.length}（其中 m≤1 ${n3.filter((r) => r.m <= 1).length}、m<n/2 ${low.length}）；全体 m=0 ${rows.filter((r) => r.m === 0).length}`);
console.log(top(low, full ? 14 : 5));

// ---------- [B] ----------
const krows = [];
for (const c of done) {
  for (const t of keepAll) {
    const sc = scoped[t];
    if (Array.isArray(sc) && !sc.includes(c.nn)) continue;
    const n = cntStr(c.orig, t);
    if (n < 3) continue;
    krows.push({ nn: c.nn, t, n, m: cntStr(c.transNoAnchor, t) });
  }
}
const klo = krows.filter((r) => r.m * 2 < r.n);
console.log(`[B] keep-list 条目×chunk（原文 ≥3 次）${krows.length}：m=n ${krows.filter((r) => r.m === r.n).length}｜0<m<n ${krows.filter((r) => r.m > 0 && r.m < r.n).length}｜m<n/2 ${klo.length}｜m=0 ${krows.filter((r) => r.m === 0).length}`);
console.log(top(klo, full ? 10 : 4));

// ---------- [C] ----------
const stop = new Set("The This That These Those There Then They Their Theirs Them We Our Ours You Your He She His Her Him It Its But And Or Nor So If In On At To For From With As By Of Is Are Was Were Be Been Being Has Have Had Do Does Did Not No Yes What When Where Which Who Whom Whose Why How While Since After Before Because Although Though However Even Still Yet Now Just Most Many Some Any All Both Each Every One Two Three First Second Also More Less Than Per Via About Across Over Under Into Out Up Down Such Other Another Only Same New Old Several Half Full".split(" "));
const cand = new Map();
const add = (s) => { if (s && !stop.has(s)) cand.set(s, (cand.get(s) ?? 0) + 1); };
for (const c of chunks) {
  const t = noInline(c.orig);
  for (const m of t.matchAll(/\b[A-Z][a-z0-9]+(?:[A-Z][A-Za-z0-9]*)+\b/g)) add(m[0]);
  for (const m of t.matchAll(/\b[A-Z]{3,}\b/g)) add(m[0]);
  for (const line of t.split(/\r?\n/)) {
    for (const m of line.matchAll(/(?<![A-Za-z])[A-Z][a-z]{2,}\b/g)) {
      const left = line.slice(0, m.index).replace(/\s+$/, "");
      if (!left || /[.!?…:;(\["“‘'*|>/\-—–]$/.test(left)) continue;
      add(m[0]);
    }
  }
}
const reg = [...glossary.map((g) => g.en), ...keepAll].map((s) => String(s).trim()).filter(Boolean);
const hasWord = (hay, needle) => new RegExp(`(?<![A-Za-z0-9])${esc(needle)}(?![A-Za-z0-9])`, "i").test(hay);
const covered = (s) => reg.some((r) => hasWord(r, s) || hasWord(s, r));
const cls = { kept: [], zh: [], mixed: [], partial: [] };
let covN = 0;
let uncN = 0;
for (const [s, f] of cand) {
  if (f < 3) continue;
  if (covered(s)) { covN++; continue; }
  uncN++;
  const per = done.map((c) => { const n = cntStr(noInline(c.orig), s); return n ? { nn: c.nn, n, m: cntStr(c.transEn, s) } : null; }).filter(Boolean);
  if (!per.length) continue;
  const hasKept = per.some((p) => p.m > 0);
  const hasZh = per.some((p) => p.m === 0);
  const within = per.some((p) => p.m > 0 && p.m < p.n);
  (hasKept && hasZh ? cls.mixed : within ? cls.partial : hasKept ? cls.kept : cls.zh).push({ s, f, per });
}
const fmtC = (x) => `    ${x.s}（${x.f}）${x.per.map((p) => `c${p.nn}:${p.m}/${p.n}`).join(" ")}`;
const topC = (a, k) => (a.length ? a.sort((p, q) => q.f - p.f).slice(0, k).map(fmtC).join("\n") : "    （无）");
console.log(`[C] 机械候选（鸟形词/全大写缩写/句中大写词，频次≥3）${covN + uncN} 个：已入 glossary∪keep-list ${covN}｜未入表 ${uncN}`);
console.log(`[C1] 未入表且跨 chunk"保留英文"与"译中文"混用 ${cls.mixed.length}：`);
console.log(topC(cls.mixed, full ? 14 : 5));
console.log(`[C2] 未入表、单一 chunk 内部分保留 ${cls.partial.length}：`);
console.log(topC(cls.partial, full ? 8 : 4));
console.log(`[C3] 未入表、各处均译中文 ${cls.zh.length}（前若干）：`);
console.log(topC(cls.zh, full ? 16 : 6));
console.log(`[C4] 未入表、各处均保留英文 ${cls.kept.length}（前若干）：`);
console.log(topC(cls.kept, full ? 16 : 6));
