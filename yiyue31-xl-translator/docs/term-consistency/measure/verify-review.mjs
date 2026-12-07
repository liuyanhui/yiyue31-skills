// 一次性核实脚本（只读）：核实评审提出的三条承重新事实——
//   T7：已交付稿的裁定台账里，同一括注跨 chunk 重复"保留"有几处、是什么
//   两字母全大写词（US/UK/EU）在原文与译文里的出现次数
//   keep-list 的 scoped 键是否在 keep/properNouns/abbreviations 三列表里（不在 = 死条目）
import fs from "node:fs";
import path from "node:path";

const root = process.env.XL_RUNS_DIR ?? "/home/claude/project/refined-stock/xl-translator";
const titles = ["State-of-AI-Report-2026", "AI-Native-SDLC-playbook-r2", "weight-space-programming", "how-the-claude-code-team-does-code-review", "commerce-agents-anatomy"];
const cnt = (s, w) => (s.match(new RegExp(`(?<![A-Za-z0-9])${w}(?![A-Za-z0-9])`, "g")) || []).length;

for (const t of titles) {
  const dir = path.join(root, t);
  const byTerm = new Map();
  const adir = path.join(dir, "adjudications");
  if (fs.existsSync(adir)) {
    for (const f of fs.readdirSync(adir).filter((x) => /^adjudication-chunk-\d+\.md$/.test(x)).sort()) {
      const nn = Number(f.match(/\d+/)[0]);
      const text = fs.readFileSync(path.join(adir, f), "utf-8");
      for (const m of text.matchAll(/^- «([^»]+)»\s*→\s*保留/mg)) {
        if (!byTerm.has(m[1])) byTerm.set(m[1], []);
        byTerm.get(m[1]).push(nn);
      }
    }
  }
  // 跨 chunk 重复（T7 判据口径）与同 chunk 内重复分开报——初版把两者混在一起，输出 10 处而文档写 8 处
  const cross = [...byTerm.entries()].filter(([, v]) => new Set(v).size >= 2).map(([k, v]) => `${k}[c${v.join(",c")}]`);
  const within = [...byTerm.entries()].filter(([, v]) => v.length >= 2 && new Set(v).size === 1).map(([k, v]) => `${k}[c${v.join(",c")}]`);

  const readAll = (d, re) => {
    const p = path.join(dir, d);
    if (!fs.existsSync(p)) return "";
    return fs.readdirSync(p).filter((x) => re.test(x)).sort().map((f) => fs.readFileSync(path.join(p, f), "utf-8")).join("\n");
  };
  const src = readAll("chunks", /^chunk-\d+-.*\.md$/);
  const dst = readAll("translated-chunks", /^translated-chunk-\d+\.md$/);
  const dstNoAnchor = dst.split(/\r?\n/).filter((l) => !/^\s*\*[^*]+\*\s*$/.test(l)).join("\n");

  let scopedNote = "";
  const klf = fs.readdirSync(dir).find((x) => /^keep-list-.*\.json$/.test(x));
  if (klf) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, klf), "utf-8"));
    const all = [...(j.keep ?? []), ...(j.properNouns ?? []), ...(j.abbreviations ?? [])];
    const keys = Object.keys(j.scoped ?? {});
    scopedNote = keys.map((k) => `${k}${all.includes(k) ? "" : "(不在三列表)"}`).join(" ") || "无 scoped";
  }
  console.log(`\n## ${t}`);
  console.log(`  T7 跨 chunk 重复保留 ${cross.length} 处：${cross.join(" | ") || "无"}`);
  console.log(`  T7 同 chunk 内重复保留 ${within.length} 处：${within.join(" | ") || "无"}`);
  console.log(`  两字母全大写 原文/译文(剥锚行)：US ${cnt(src, "US")}/${cnt(dstNoAnchor, "US")}｜UK ${cnt(src, "UK")}/${cnt(dstNoAnchor, "UK")}｜EU ${cnt(src, "EU")}/${cnt(dstNoAnchor, "EU")}`);
  console.log(`  scoped 键：${scopedNote}`);
}
