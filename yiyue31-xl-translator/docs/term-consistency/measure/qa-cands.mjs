// QA 位一次性只读脚本：列出全部"未入表且频次≥3"候选（measure.mjs 的 C 类只打印前若干条）
// 用法: node qa-cands.mjs <workdir> <title> [minFreq]
import fs from "node:fs";
import path from "node:path";
import { parseGlossary } from "../../../scripts/handoff.mjs";

const [dir, title, minS] = process.argv.slice(2);
const min = Number(minS ?? 3);
const rd = (p) => fs.readFileSync(path.join(dir, p), "utf8");
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const noFence = (t) => t.replace(/```[\s\S]*?```/g, " ").replace(/~~~[\s\S]*?~~~/g, " ");
const noInline = (t) => noFence(t).replace(/`[^`\n]*`/g, " ").replace(/https?:\/\/\S+/g, " ");
const p2 = (n) => String(n).padStart(2, "0");
const glossary = parseGlossary(rd(`glossary-${title}.md`));
const kl = JSON.parse(rd(`keep-list-${title}.json`));
const keepAll = [...(kl.keep ?? []), ...(kl.properNouns ?? []), ...(kl.abbreviations ?? [])].map(String);
const chunks = fs.readdirSync(path.join(dir, "chunks")).filter((f) => /^chunk-\d+-.*\.md$/.test(f))
  .map((f) => ({ nn: Number(f.match(/\d+/)[0]), orig: rd(`chunks/${f}`) })).sort((a, b) => a.nn - b.nn)
  .map((c) => {
    const p = `translated-chunks/translated-chunk-${p2(c.nn)}.md`;
    return { ...c, trans: fs.existsSync(path.join(dir, p)) ? rd(p) : null };
  });

// 候选（与 measure.mjs 同三规则，但分别记录来源规则，便于看误检来源）
const cand = new Map(); // term -> {f, rules:Set, chunks:Map}
const add = (s, rule, nn) => {
  if (!s) return;
  const o = cand.get(s) ?? { f: 0, rules: new Set(), chunks: new Map() };
  o.f++; o.rules.add(rule); o.chunks.set(nn, (o.chunks.get(nn) ?? 0) + 1);
  cand.set(s, o);
};
for (const c of chunks) {
  const t = noInline(c.orig);
  for (const m of t.matchAll(/\b[A-Z][a-z0-9]+(?:[A-Z][A-Za-z0-9]*)+\b/g)) add(m[0], "bird", c.nn);
  for (const m of t.matchAll(/\b[A-Z]{3,}\b/g)) add(m[0], "caps", c.nn);
  for (const line of t.split(/\r?\n/)) {
    for (const m of line.matchAll(/(?<![A-Za-z])[A-Z][a-z]{2,}\b/g)) {
      const left = line.slice(0, m.index).replace(/\s+$/, "");
      if (!left || /[.!?…:;(\["“‘'*|>/\-—–]$/.test(left)) continue;
      add(m[0], "mid", c.nn);
    }
  }
}
const reg = [...glossary.map((g) => g.en), ...keepAll].map((s) => String(s).trim()).filter(Boolean);
const hasWord = (hay, needle) => new RegExp(`(?<![A-Za-z0-9])${esc(needle)}(?![A-Za-z0-9])`, "i").test(hay);
const rows = [];
for (const [s, o] of cand) {
  if (o.f < min) continue;
  const by = reg.find((r) => hasWord(r, s) || hasWord(s, r));
  if (by) continue;
  const per = chunks.filter((c) => c.trans != null).map((c) => {
    const n = noInline(c.orig).split(s).length - 1;
    return n ? `c${c.nn}:${c.trans.split(s).length - 1}/${n}` : null;
  }).filter(Boolean);
  rows.push({ s, f: o.f, rules: [...o.rules].join("+"), per: per.join(" ") });
}
rows.sort((a, b) => b.f - a.f);
console.log(`##### ${title}：未入表且频次≥${min} 共 ${rows.length}`);
for (const r of rows) console.log(`  ${r.s}（${r.f}，${r.rules}）${r.per}`);

// ---- 频次恰为 2 的候选数（T6⑧ 的分母：频次 2..N-1） ----
const two = [];
for (const [s, o] of cand) {
  if (o.f !== 2) continue;
  const by = reg.find((r) => hasWord(r, s) || hasWord(s, r));
  if (by) continue;
  two.push(s);
}
console.log(`  [频次=2 未入表] ${two.length}：${two.slice(0, 60).join("、")}${two.length > 60 ? " …" : ""}`);

// ---- 同词既在 keep-list 又在 glossary ----
const both = glossary.filter((g) => keepAll.some((k) => k.toLowerCase() === g.en.toLowerCase())).map((g) => `${g.en}→${g.zh}`);
console.log(`  [keep-list ∩ glossary 同词] ${both.length}${both.length ? "：" + both.slice(0, 30).join("、") : ""}`);
// ---- 不同英文条目同译名（T1 的 WARN 源） ----
const byZh = new Map();
for (const g of glossary) byZh.set(g.zh, [...(byZh.get(g.zh) ?? []), g.en]);
const dup = [...byZh].filter(([, ens]) => ens.length > 1);
console.log(`  [多源一译] ${dup.length}${dup.length ? "：" + dup.slice(0, 20).map(([z, e]) => `${z}←${e.join("/")}`).join("；") : ""}`);
