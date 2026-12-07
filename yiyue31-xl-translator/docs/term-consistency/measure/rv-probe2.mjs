import fs from "node:fs"; import path from "node:path";
const base = process.env.XL_RUNS_DIR ?? "/home/claude/project/refined-stock/xl-translator";
const rd = (d, p) => fs.readFileSync(path.join(base, d, p), "utf-8");
// 1) IDs side observation (commerce-agents chunk 02)
{
  const d = "commerce-agents-anatomy"; const kl = JSON.parse(fs.readdirSync(path.join(base, d)).filter(f => /^keep-list-.*json$/.test(f)).map(f => rd(d, f))[0]);
  const all = [...(kl.keep ?? []), ...(kl.properNouns ?? []), ...(kl.abbreviations ?? [])];
  const c2 = fs.readdirSync(path.join(base, d, "chunks")).find(f => /chunk-02/.test(f));
  const t2 = rd(d, "translated-chunks/translated-chunk-02.md");
  const o2 = rd(d, "chunks/" + c2);
  console.log(`[IDs] keep-list 含 IDs? ${all.includes("IDs")}；含 ID? ${all.includes("ID")}；scoped=${JSON.stringify(kl.scoped ?? null)}`);
  console.log(`      chunk02 原文 "IDs" 次数 ${o2.split("IDs").length - 1}，译文 ${t2.split("IDs").length - 1}；原文 "ID" 子串 ${o2.split("ID").length - 1}，译文 ${t2.split("ID").length - 1}`);
  const vr = JSON.parse(rd(d, "verify-results.json")); const last = {}; for (const r of vr.results) last[r.nn] = r;
  console.log(`      verify-results chunk02 末条: passed=${last[2]?.passed} failChecks=${JSON.stringify(last[2]?.failChecks)}；waivers.md 存在? ${fs.existsSync(path.join(base, d, "handoff", "waivers.md"))}`);
  const ev = rd(d, "events.jsonl").split("\n").filter(Boolean).map(l => JSON.parse(l));
  console.log(`      events: final-gate passed 次数 ${ev.filter(e => e.ev === "final-gate" && e.passed).length}；最后事件类型 ${ev.at(-1)?.ev}；keep-list mtime ${fs.statSync(path.join(base, d, fs.readdirSync(path.join(base, d)).find(f => /^keep-list-.*json$/.test(f)))).mtime.toISOString()}；REPORT mtime ${fs.statSync(path.join(base, d, "REPORT.md")).mtime.toISOString()}`);
}
// 2) two-letter acronyms: in table? handling in translation?
for (const d of ["State-of-AI-Report-2026", "AI-Native-SDLC-playbook-r2", "how-the-claude-code-team-does-code-review"]) {
  const g = fs.readdirSync(path.join(base, d)).find(f => /^glossary-.*md$/.test(f)); const k = fs.readdirSync(path.join(base, d)).find(f => /^keep-list-.*json$/.test(f));
  const gl = rd(d, g), kl = rd(d, k);
  const allChunks = fs.readdirSync(path.join(base, d, "chunks")).filter(f => /^chunk-\d+-/.test(f)).sort().map(f => rd(d, "chunks/" + f));
  const allTrans = fs.readdirSync(path.join(base, d, "translated-chunks")).sort().map(f => rd(d, "translated-chunks/" + f));
  const joinedT = allTrans.join("\n");
  for (const w of ["AI", "US", "PR", "CI", "UK", "EU"]) {
    const n = (allChunks.join("\n").match(new RegExp(`(?<![A-Za-z0-9])${w}(?![A-Za-z0-9])`, "g")) || []).length; if (n < 3) continue;
    const m = (joinedT.match(new RegExp(`(?<![A-Za-z])${w}(?![A-Za-z])`, "g")) || []).length;
    const inGl = new RegExp(`^\\|\\s*${w}\\s*\\|`, "m").test(gl); const inKl = new RegExp(`"${w}"`).test(kl);
    console.log(`[2字母] ${d.slice(0, 14)} ${w}: 原文 ${n} / 译文保留 ${m}；glossary 行 ${inGl}；keep-list ${inKl}`);
  }
}
// 3) sample "call" cue hits (State-of-AI + commerce)
for (const d of ["State-of-AI-Report-2026", "commerce-agents-anatomy"]) {
  const txt = fs.readdirSync(path.join(base, d, "chunks")).filter(f => /^chunk-\d+-/.test(f)).sort().map(f => rd(d, "chunks/" + f)).join("\n").replace(/```[\s\S]*?```/g, " ");
  const hits = [...txt.matchAll(/.{0,40}\b(?:calls?|called|calling)\b.{0,40}/gi)].map(m => m[0].replace(/\s+/g, " "));
  console.log(`[call 样本] ${d.slice(0, 14)}（共 ${hits.length}）：`); for (const h of hits.slice(0, 6)) console.log("    …" + h + "…");
}
// 4) camel regex backtracking timing
{
  const re = /\b[A-Z][a-z0-9]+(?:[A-Z][A-Za-z0-9]*)+\b/g;
  const re2 = /\b[A-Z][a-z0-9]+(?:[A-Z][a-z0-9]*)+\b/g; // 无歧义改写：内层 * 不吃大写
  for (const n of [14, 18, 22, 26]) {
    const s = "Ab" + "CdEfGhIjKlMnOp".repeat(2).slice(0, n - 2) + "_"; // 词尾接 _ 使 \b 失败 → 最坏情况
    let t0 = performance.now(); (s.match(re) || []).length; const t1 = performance.now() - t0;
    t0 = performance.now(); (s.match(re2) || []).length; const t2 = performance.now() - t0;
    console.log(`[回溯] 长度 ${n} 驼峰串+_: 原正则 ${t1.toFixed(0)}ms  改写 ${t2.toFixed(2)}ms`);
    if (t1 > 3000) break;
  }
  // 正常词是否仍匹配
  console.log(`[回溯] 改写后 OpenAI=${"OpenAI".match(re2)?.[0]} McKinsey=${"McKinsey".match(re2)?.[0]} SWE-bench→${"SWE-bench".match(re2)?.[0]} GPT4o=${"GPT4o".match(re2)?.[0]} ChatGPT=${"ChatGPT".match(re2)?.[0]} 原正则 ChatGPT=${"ChatGPT".match(re)?.[0]}`);
}
