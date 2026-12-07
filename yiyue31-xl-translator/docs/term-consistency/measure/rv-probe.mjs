// 评审一次性探针（只读）：glossary 幻影/zh 子串重叠、投影体积、keep-list 子串计数偏差、T1 候选噪声、T3 定义句噪声
import fs from "node:fs"; import path from "node:path";
import { parseGlossary, projectionFor, enVariants } from "../../../scripts/handoff.mjs";
const base = process.env.XL_RUNS_DIR ?? "/home/claude/project/refined-stock/xl-translator";
const only = process.argv[2];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const noFence = (t) => t.replace(/```[\s\S]*?```/g, " ").replace(/~~~[\s\S]*?~~~/g, " ");
const noInline = (t) => noFence(t).replace(/`[^`\n]*`/g, " ").replace(/https?:\/\/\S+/g, " ");
const p2 = (n) => String(n).padStart(2, "0");
const wc = (t, s) => (t.match(new RegExp(`(?<![A-Za-z0-9])${esc(s)}(?![A-Za-z0-9])`, "gi")) || []).length;
const sc = (t, s) => t.split(s).length - 1;
for (const d of fs.readdirSync(base)) {
  if (only && d !== only) continue;
  if (!fs.statSync(path.join(base, d)).isDirectory()) continue;
  const dir = path.join(base, d);
  const gf = fs.readdirSync(dir).find((f) => /^glossary-.*\.md$/.test(f)); if (!gf) continue;
  const kf = fs.readdirSync(dir).find((f) => /^keep-list-.*\.json$/.test(f));
  const gtext = fs.readFileSync(path.join(dir, gf), "utf-8");
  const kl = JSON.parse(fs.readFileSync(path.join(dir, kf), "utf-8"));
  const keepAll = [...(kl.keep ?? []), ...(kl.properNouns ?? []), ...(kl.abbreviations ?? [])].map(String);
  const chunks = fs.readdirSync(path.join(dir, "chunks")).filter((f) => /^chunk-\d+-.*\.md$/.test(f)).sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]))
    .map((f) => ({ nn: Number(f.match(/\d+/)[0]), orig: fs.readFileSync(path.join(dir, "chunks", f), "utf-8") }));
  console.log(`\n##### ${d}  glossary ${gf}  chunks ${chunks.length}  origBytes ${chunks.reduce((a, c) => a + c.orig.length, 0)}`);
  // (a) glossary
  const parsed = parseGlossary(gtext);
  const phantom = parsed.filter((e) => /^(english( term)?|translation|context|英文术语|中文既定译法)$/i.test(e.en));
  let ovPairs = 0; for (const a of parsed) for (const b of parsed) if (a !== b && a.zh.length >= 2 && b.zh.length > a.zh.length && b.zh.includes(a.zh)) ovPairs++;
  console.log(`[a] parseGlossary → ${parsed.length} 条；幻影表头 ${phantom.map((p) => p.en).join(",") || 0}；zh 子串对 ${ovPairs}`);
  // (b) projection sizes on disk
  const hdir = path.join(dir, "handoff");
  const projs = fs.existsSync(hdir) ? fs.readdirSync(hdir).filter((f) => /^projection-chunk-\d+\.md$/.test(f)) : [];
  const sizes = projs.map((f) => fs.statSync(path.join(hdir, f)).size);
  console.log(`[b] 落盘投影 ${projs.length} 件：max ${Math.max(0, ...sizes)}B  avg ${sizes.length ? Math.round(sizes.reduce((a, b) => a + b, 0) / sizes.length) : 0}B  total ${sizes.reduce((a, b) => a + b, 0)}B`);
  // (c) keep-list substring vs word-boundary count (n on original prose, all chunks)
  const origAll = noInline(chunks.map((c) => c.orig).join("\n"));
  let diverge = []; let total = 0;
  for (const t of keepAll) { total++; const ns = sc(origAll, t), nw = wc(origAll, t); if (ns >= 3 && nw * 2 < ns) diverge.push(`${t}: sub ${ns} / word ${nw}`); }
  const inner = keepAll.filter((a) => keepAll.some((b) => b !== a && b.includes(a)));
  console.log(`[c] keep-list ${total} 条；n≥3 且 sub≥2×word 的 ${diverge.length}：${diverge.slice(0, 6).join(" ; ")}；条目互为子串 ${inner.length}（如 ${inner.slice(0, 5).join(", ")}）`);
  // (d) T1 candidates: replicate measure.mjs three classes, then classify noise
  const stop = new Set("The This That These Those There Then They Their Theirs Them We Our Ours You Your He She His Her Him It Its But And Or Nor So If In On At To For From With As By Of Is Are Was Were Be Been Being Has Have Had Do Does Did Not No Yes What When Where Which Who Whom Whose Why How While Since After Before Because Although Though However Even Still Yet Now Just Most Many Some Any All Both Each Every One Two Three First Second Also More Less Than Per Via About Across Over Under Into Out Up Down Such Other Another Only Same New Old Several Half Full".split(" "));
  const cand = new Map(); const where = new Map();
  const add = (s, cls, ln) => { if (!s || stop.has(s)) return null; if (!cand.has(s)) cand.set(s, { f: 0, cls: new Set(), heading: 0 }); const o = cand.get(s); o.f++; o.cls.add(cls); if (ln) o.heading++; return o; };
  for (const c of chunks) {
    const raw = noInline(c.orig);
    const lines = raw.split(/\r?\n/);
    lines.forEach((line, li) => {
      const isHeading = /^\s*#{1,6}\s/.test(line);
      for (const m of line.matchAll(/\b[A-Z][a-z0-9]+(?:[A-Z][A-Za-z0-9]*)+\b/g)) { add(m[0], "camel", isHeading); }
      for (const m of line.matchAll(/\b[A-Z]{3,}\b/g)) { add(m[0], "caps", isHeading); }
      for (const m of line.matchAll(/(?<![A-Za-z])[A-Z][a-z]{2,}\b/g)) {
        const left = line.slice(0, m.index).replace(/\s+$/, "");
        if (!left || /[.!?…:;(\["“‘'*|>/\-—–]$/.test(left)) continue;
        add(m[0], "capsent", isHeading);
      }
    });
  }
  const reg = [...parsed.map((g) => g.en), ...keepAll].map((s) => s.trim()).filter(Boolean);
  const covered = (s) => reg.some((r) => new RegExp(`(?<![A-Za-z0-9])${esc(r)}(?![A-Za-z0-9])`, "i").test(s) || new RegExp(`(?<![A-Za-z0-9])${esc(s)}(?![A-Za-z0-9])`, "i").test(r));
  const f3 = [...cand].filter(([, o]) => o.f >= 3);
  const unc = f3.filter(([s]) => !covered(s));
  const uncAll = unc.filter(([, o]) => o.cls.has("caps") && o.cls.size === 1);
  const headingOnly = unc.filter(([, o]) => o.heading === o.f);
  const emphasis = uncAll.filter(([s]) => /^(NOT|NEVER|ALWAYS|ONLY|JUST|YES|NO|DO|DON|NOTE|TODO|SEE|USE|ONE|TWO|NEW|NOW|TOP|KEY|BIG|END|ADD|GET|SET|RUN|ALL|ANY|CAN|MAY|MUST|SHOULD|WILL|WONT|API|URL|PDF|FAQ|TODO|EOF|NaN)$/.test(s));
  console.log(`[d] 候选≥3：${f3.length}；未入表 ${unc.length}；其中仅来自标题行 ${headingOnly.length}（${headingOnly.slice(0, 5).map(([s]) => s).join(",")}）；全大写强调/常用缩写 ${emphasis.length}（${emphasis.slice(0, 8).map(([s, o]) => s + ":" + o.f).join(",")}）`);
  // 2-letter acronyms (excluded by T1 ≥3 rule)
  const two = new Map(); for (const m of origAll.matchAll(/\b[A-Z]{2}\b/g)) two.set(m[0], (two.get(m[0]) ?? 0) + 1);
  const twoTop = [...two].filter(([, f]) => f >= 3).sort((a, b) => b[1] - a[1]).slice(0, 8);
  console.log(`[d2] 两字母全大写（T1 规则看不见）≥3 次：${twoTop.map(([s, f]) => s + ":" + f).join(" ")}`);
  // hyphen / possessive split examples
  const hy = [...origAll.matchAll(/\b([A-Z]{2,}[a-z]*)-([A-Za-z]+)\b/g)].map((m) => m[0]); const hyU = [...new Set(hy)].slice(0, 6);
  console.log(`[d3] 连字符复合（T1 会拆成两半）：${hyU.join(" ")}`);
  // (e) T3 definition patterns
  const pats = { "call(s) X": /\b(?:calls?|called|calling)\b/gi, "known as": /\bknown as\b/gi, "referred to as": /\breferred to as\b/gi, "what we/I mean by": /\bwhat (?:we|I) mean by\b/gi, "use … to mean": /\buses? \S+ to mean\b/gi, "define(s) … as": /\bdefines? \S+ as\b/gi, "by … we mean": /\bby \S+ we mean\b/gi, "coined": /\bcoined\b/gi, "shorthand for": /\bshorthand for\b/gi };
  console.log(`[e] T3 定义句模式命中：${Object.entries(pats).map(([k, re]) => k + "=" + (origAll.match(re) || []).length).join("  ")}`);
  // (f) T4 strict-class on glossary entries (n≥3, m<n/2) using measure.mjs method vs word-boundary n
  const trans = chunks.map((c) => { const p = path.join(dir, "translated-chunks", `translated-chunk-${p2(c.nn)}.md`); return fs.existsSync(p) ? fs.readFileSync(p, "utf-8") : null; });
  let strictLow = 0, strictN = 0; const ex = [];
  chunks.forEach((c, i) => { const t = trans[i]; if (t == null) return; const src = noInline(c.orig);
    for (const e of projectionFor(parsed, c.orig)) { const re = new RegExp(`(?<![a-z0-9])(?:${enVariants(e.en).map(esc).join("|")})(?![a-z0-9])`, "gi"); const n = (src.match(re) || []).length; if (n < 3) continue; strictN++; const m = [e.zh, ...e.aliases].reduce((s, v) => s + sc(t, v), 0); if (m * 2 < n) { strictLow++; if (ex.length < 5) ex.push(`c${p2(c.nn)} ${e.en}→${e.zh} ${m}/${n}`); } } });
  console.log(`[f] 投影 n≥3：${strictN}，m<n/2：${strictLow}（${ex.join(" ; ")}）`);
}
