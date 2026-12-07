import fs from "node:fs"; import path from "node:path";
import { parseGlossary } from "../../../scripts/handoff.mjs";
const base = process.env.XL_RUNS_DIR ?? "/home/claude/project/refined-stock/xl-translator";
for (const d of fs.readdirSync(base).filter((n) => fs.statSync(path.join(base, n)).isDirectory())) { // 入库时补：跳过非目录条目（原对文件条目抛 ENOTDIR）
  const g = fs.readdirSync(path.join(base, d)).find((f) => /^glossary-.*\.md$/.test(f));
  if (!g) continue;
  const text = fs.readFileSync(path.join(base, d, g), "utf-8");
  const rows = text.split(/\r?\n/).filter((l) => /^\|/.test(l)).length;
  const parsed = parseGlossary(text);
  const phantom = parsed.filter((e) => /^(english( term)?|translation|context|term|中文|译名|English term)$/i.test(e.en));
  console.log(`${d}: table rows ${rows} → parsed ${parsed.length}; phantom-header entries: ${phantom.length} ${phantom.map((p) => JSON.stringify(p.en + "::" + p.zh)).join(" ")}`);
  // zh-substring overlaps within glossary (m inflation risk for T4)
  const ov = [];
  for (const a of parsed) for (const b of parsed) if (a !== b && a.zh.length >= 2 && b.zh.length > a.zh.length && b.zh.includes(a.zh)) ov.push(`${a.en}→${a.zh} ⊂ ${b.en}→${b.zh}`);
  console.log(`   zh-substring pairs: ${ov.length}  e.g. ${ov.slice(0, 4).join(" ; ")}`);
  // en-substring pairs (keep-list substring counting risk is separate)
}
