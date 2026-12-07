// 评审探针 3：T4 的 m 计数在 zh 子串重叠下的偏差（AI-Native-SDLC：agent→智能体 vs subagent→子智能体 等）
import fs from "node:fs"; import path from "node:path";
import { parseGlossary, projectionFor, enVariants } from "../../../scripts/handoff.mjs";
const base = process.env.XL_RUNS_DIR ?? "/home/claude/project/refined-stock/xl-translator";
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const noInline = (t) => t.replace(/```[\s\S]*?```/g, " ").replace(/~~~[\s\S]*?~~~/g, " ").replace(/`[^`\n]*`/g, " ").replace(/https?:\/\/\S+/g, " ");
const p2 = (n) => String(n).padStart(2, "0");
for (const d of ["AI-Native-SDLC-playbook-r2", "commerce-agents-anatomy"]) {
  const dir = path.join(base, d);
  const g = parseGlossary(fs.readFileSync(path.join(dir, fs.readdirSync(dir).find(f => /^glossary-/.test(f))), "utf-8"));
  const chunks = fs.readdirSync(path.join(dir, "chunks")).filter(f => /^chunk-\d+-/.test(f)).sort().map(f => ({ nn: Number(f.match(/\d+/)[0]), orig: fs.readFileSync(path.join(dir, "chunks", f), "utf-8"), tr: fs.readFileSync(path.join(dir, "translated-chunks", `translated-chunk-${p2(Number(f.match(/\d+/)[0]))}.md`), "utf-8") }));
  console.log(`\n##### ${d}`);
  for (const c of chunks) {
    const src = noInline(c.orig);
    for (const e of projectionFor(g, c.orig)) {
      const re = new RegExp(`(?<![a-z0-9])(?:${enVariants(e.en).map(esc).join("|")})(?![a-z0-9])`, "gi");
      const n = (src.match(re) || []).length; if (n < 3) continue;
      const mSub = c.tr.split(e.zh).length - 1;
      // 排除更长 glossary 译名占用后的 m：把其它条目中包含 e.zh 的更长译名先删掉
      let t = c.tr; for (const o of g) if (o !== e && o.zh.length > e.zh.length && o.zh.includes(e.zh)) t = t.split(o.zh).join("#");
      const mExcl = t.split(e.zh).length - 1;
      if (mSub !== mExcl) console.log(`  c${p2(c.nn)} ${e.en}→${e.zh}: n=${n}  m(子串)=${mSub}  m(排除更长译名后)=${mExcl}`);
    }
  }
  // 排除搭配示例：version control / feedback loop
  const o = chunks.map(c => c.orig).join("\n");
  for (const [w, col] of [["control", /version control/gi], ["loop", /feedback loop|close the loop|event loop|the loop/gi], ["memory", /working memory|long-term memory|in-memory/gi], ["pricing", /pricing model|pricing strategy|dynamic pricing/gi]]) {
    const all = (o.match(new RegExp(`(?<![a-z])${w}(?![a-z])`, "gi")) || []).length; const inCol = (o.match(col) || []).length;
    if (all) console.log(`  搭配: ${w} 总 ${all}，其中常见搭配内 ${inCol}`);
  }
}
