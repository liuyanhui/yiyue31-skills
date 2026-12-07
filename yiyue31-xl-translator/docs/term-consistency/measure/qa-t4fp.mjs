// QA 位一次性只读脚本：T4 严格类假阳性预估——投影条目 n≥3 的 (n,m) 分布 + T4 规则下的 FAIL/WARN 数
// 规则（草案 T4）：m=0 → FAIL；m < ceil(n*0.5) → FAIL；m<n → WARN
// 用法: node qa-t4fp.mjs <workdir> <title>
import fs from "node:fs";
import path from "node:path";
import { parseGlossary, projectionFor, enVariants } from "../../../scripts/handoff.mjs";

const [dir, title] = process.argv.slice(2);
const rd = (p) => fs.readFileSync(path.join(dir, p), "utf8");
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const cnt = (t, re) => (t.match(re) || []).length;
const noFence = (t) => t.replace(/```[\s\S]*?```/g, " ").replace(/~~~[\s\S]*?~~~/g, " ");
const noInline = (t) => noFence(t).replace(/`[^`\n]*`/g, " ").replace(/https?:\/\/\S+/g, " ");
const p2 = (n) => String(n).padStart(2, "0");
const glossary = parseGlossary(rd(`glossary-${title}.md`));
const chunks = fs.readdirSync(path.join(dir, "chunks")).filter((f) => /^chunk-\d+-.*\.md$/.test(f))
  .map((f) => ({ nn: Number(f.match(/\d+/)[0]), orig: rd(`chunks/${f}`) })).sort((a, b) => a.nn - b.nn)
  .map((c) => ({ ...c, trans: rd(`translated-chunks/translated-chunk-${p2(c.nn)}.md`) }));

// 多源一译：同一中文译法被多条目共用 → m 互相污染
const zhOwners = new Map();
for (const g of glossary) zhOwners.set(g.zh, (zhOwners.get(g.zh) ?? 0) + 1);

let rows = 0, fail0 = 0, failR = 0, warn = 0, pass = 0;
const fails = [];
for (const c of chunks) {
  const src = noInline(c.orig);
  for (const e of projectionFor(glossary, c.orig)) {
    const re = new RegExp(`(?<![a-z0-9])(?:${enVariants(e.en).map(esc).join("|")})(?![a-z0-9])`, "gi");
    const n = cnt(src, re);
    if (n < 3) continue;
    const m = [e.zh, ...e.aliases].reduce((s, v) => s + cnt(c.trans, new RegExp(esc(v), "g")), 0);
    rows++;
    const shared = (zhOwners.get(e.zh) ?? 0) > 1;
    if (m === 0) { fail0++; fails.push(`c${p2(c.nn)} ${e.en}→${e.zh} ${m}/${n}${shared ? " [多源一译]" : ""}`); }
    else if (m < Math.ceil(n * 0.5)) { failR++; fails.push(`c${p2(c.nn)} ${e.en}→${e.zh} ${m}/${n}${shared ? " [多源一译]" : ""}`); }
    else if (m < n) warn++;
    else pass++;
  }
}
console.log(`##### ${title}：n≥3 行 ${rows}｜m=0 ${fail0}｜m<ceil(n/2) ${failR}｜m<n WARN ${warn}（${((warn / rows) * 100).toFixed(0)}%）｜m≥n ${pass}`);
for (const f of fails) console.log("   FAIL " + f);
