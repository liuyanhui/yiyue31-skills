// measure-b.mjs — 批 B 规划取证（只读、确定性、可重跑）
//
// 量三件事（在 refined-stock 的 5 个已交付运行 + 夹具 many-01.md 上）：
//   [D] 义项列（glossary 第三列 Context）的使用与投影体积：把非空 Context 渲成条目下的 `# 语境：` 行后，
//       投影涨多少（截断上限 L 取 40 / 60 / 80 / 100 / 120 字符）；与 sizes 档 3b 的 1,400B 估数、3,800B 附件预算对照
//   [E] 表外术语的规模：已交付稿里 `中文（English）` 的 English 不在 glossary / keep-list 的有多少，其中原文见于
//       ≥2 个 chunk 的有多少（有各译各的机会）。括注全文唯一，从括注看不出跨 chunk 多译；第三列是粗筛的上界：
//       别的 chunk 里既没有首处的中文、也没保留英文。中文取括注前紧邻的连续汉字串，可能是短语片段，逐条要看语义
//   [F] T3 观测的线索：定义句线索词所在的句子；引号 / 斜体 / 加粗 / 行内代码标记的词；两者与 T1 候选、
//       登记表、标定标签里真空档的关系。线索词只是粗筛，句子是否真的在给术语定本文义项要逐条看
//
// 只读纪律：对 refined-stock 只 readFileSync / readdirSync / existsSync，不写、不在其中跑 CLI；只 import 纯函数。
// 用法：node measure-b.mjs <refined-stock/xl-translator 目录> <夹具 many-01.md> <calibration-TC-A-11.labels.json> [<skill-dir>]
//   <skill-dir> 缺省 = 本文件所在的技能目录（scripts/ 在它下面）。数字写进 docs/term-consistency/plan-TC-B.md。

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const [root, fixturePath, labelsPath, skillArg] = process.argv.slice(2);
const skillDir = skillArg ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
if (!root || !fixturePath || !labelsPath) {
  console.error("用法: node measure-b.mjs <refined-stock/xl-translator> <many-01.md> <labels.json> [<skill-dir>]");
  process.exit(1);
}
const handoff = await import(pathToFileURL(path.join(skillDir, "scripts/handoff.mjs")).href);
const termbase = await import(pathToFileURL(path.join(skillDir, "scripts/termbase.mjs")).href);
const { parseGlossary, projectionFor, renderProjection, enVariants } = handoff;
const { annoKey, isPathOrDomain, extractTermCandidates } = termbase;

const rd = (p) => fs.readFileSync(p, "utf-8");
const exists = (p) => fs.existsSync(p);
const bytes = (s) => Buffer.byteLength(s, "utf-8");
const noFence = (t) => String(t ?? "").replace(/```[\s\S]*?```/g, " ").replace(/~~~[\s\S]*?~~~/g, " ");
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const mx = (a) => (a.length ? Math.max(...a) : 0);
const f1 = (n) => n.toFixed(1);
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const nn2 = (n) => String(n).padStart(2, "0");
// 整词出现（不跨字母数字），缺省大小写不敏感
const wordRe = (alt, flags = "i") => new RegExp(`(^|[^A-Za-z0-9])(?:${alt})(?![A-Za-z0-9])`, flags);
const norm = (v) => (typeof v === "string" ? v : v != null && v.term != null ? String(v.term) : null);
const out = [];
const say = (s = "") => out.push(s);

// ---------- 运行发现（有 original-*.md 与 chunks/ 的目录）----------
const runs = fs
  .readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => path.join(root, d.name))
  .filter((dir) => fs.readdirSync(dir).some((f) => /^original-.*\.md$/.test(f)) && exists(path.join(dir, "chunks")))
  .map((dir) => {
    const cdir = path.join(dir, "chunks");
    const chunks = fs
      .readdirSync(cdir)
      .filter((f) => /^chunk-\d+-.*\.md$/.test(f))
      .map((f) => ({ nn: Number(f.match(/\d+/)[0]), text: rd(path.join(cdir, f)) }))
      .sort((a, b) => a.nn - b.nn);
    for (const c of chunks) {
      const tp = path.join(dir, "translated-chunks", `translated-chunk-${nn2(c.nn)}.md`);
      c.trans = exists(tp) ? rd(tp) : null;
    }
    return { dir, name: path.basename(dir), chunks };
  });
const registryOf = (dir) => {
  const f = fs.readdirSync(dir).find((x) => /^keep-list-/.test(x));
  return f ? JSON.parse(rd(path.join(dir, f))) : {};
};
const glossaryTextOf = (dir) => rd(path.join(dir, fs.readdirSync(dir).find((f) => /^glossary-/.test(f))));

const labels = JSON.parse(rd(labelsPath));
const termLabels = labels.labels.terms ?? labels.labels; // [语料][词条] → { cls, doubt, reason }
const lastRound = labels.rounds[labels.rounds.length - 1];
const roundA = (corpus) =>
  new Set((lastRound.a?.[corpus] ?? []).map((x) => (typeof x === "string" ? x : x.term)));

// glossary 行连第三列一起读。表头跳过规则同 termbase.parseGlossary：第一条分隔行及其之上；无分隔行时首表格行整格是表头词
const HEADER_CELL_RE = /^(?:english|term|英文|术语)(?:\s*(?:english|term|英文|术语))*$/i;
function glossaryRows(text) {
  const rows = String(text ?? "")
    .split(/\r?\n/)
    .flatMap((line, i) => {
      if (!line.startsWith("|")) return [];
      const cells = line.split("|").slice(1).map((s) => s.trim());
      if (cells.length && cells[cells.length - 1] === "") cells.pop();
      return [{ i, cells }];
    });
  let headerEnd = -1;
  const sep = rows.find((r) => r.cells.length && /^[-:]+$/.test(r.cells[0]));
  if (sep) headerEnd = sep.i;
  else if (rows.length && HEADER_CELL_RE.test(rows[0].cells[0] ?? "")) headerEnd = rows[0].i;
  const res = [];
  for (const r of rows) {
    if (r.i <= headerEnd || r.cells.length < 2) continue;
    const en = r.cells[0];
    const zh = r.cells[1];
    if (!en || en.startsWith("-") || !zh) continue;
    res.push({ en, zh, keep: /^\[KEEP\]$/i.test(zh), ctx: (r.cells[2] ?? "").trim() });
  }
  return res;
}

say("# 批 B 规划取证（measure-b.mjs 输出）");
say();
say(`运行：${runs.map((r) => `${r.name}（${r.chunks.length} chunk）`).join("、")}`);
say();

// ---------- [D] 义项列与投影体积 ----------
const LS = [40, 60, 80, 100, 120];
const trunc = (s, L) => {
  const t = s.replace(/\s+/g, " ").trim().replace(/\|/g, "／");
  return t.length > L ? t.slice(0, L - 1) + "…" : t;
};
// 与 handoff.renderProjection 同一个头；条目带义项时在其行后加一行 `# 语境：…`（TC-B 设想的渲染，不是现行代码）
function renderWithCtx(entries, ctxOf, L, nn) {
  const head = [
    "# 机器生成（handoff.mjs）——勿手改；重跑覆盖",
    `# 源锚：glossary sha ${"0".repeat(12)} × chunk ${nn2(nn)} 原文 sha ${"0".repeat(12)}`,
  ];
  const lines = [];
  for (const e of entries) {
    lines.push([e.en, [e.zh, ...e.aliases].join(" | ")].join(" :: "));
    const c = ctxOf.get(e.en);
    if (c) lines.push(`# 语境：${trunc(c, L)}`);
  }
  return [...head, ...lines, ""].join("\n");
}

say("## [D] 义项列（Context）的使用与投影体积");
say();
say("| 运行 | glossary 条目 | 有 Context | Context 合计 / 最长（B） | 进了投影的有义项条目 | 投影 现均值 / 峰值（B） | " + LS.map((L) => `L=${L} 均值 / 峰值（B）`).join(" | ") + " |");
say("|---|---|---|---|---|---|" + LS.map(() => "---").join("|") + "|");
const D = { cur: [], perL: Object.fromEntries(LS.map((L) => [L, []])), entries: 0, entriesCtx: 0, truncated: Object.fromEntries(LS.map((L) => [L, 0])) };
const ctxSamples = [];
const tables = new Map(); // 运行名 → { glossary, kl }
for (const r of runs) {
  const gText = glossaryTextOf(r.dir);
  const glossary = parseGlossary(gText);
  const rows = glossaryRows(gText);
  const ctxRows = rows.filter((x) => !x.keep && x.ctx);
  const ctxOf = new Map(ctxRows.map((x) => [x.en, x.ctx]));
  const ctxBytes = ctxRows.map((x) => bytes(x.ctx));
  const reaching = new Set();
  const cur = [];
  const perL = Object.fromEntries(LS.map((L) => [L, []]));
  for (const c of r.chunks) {
    const entries = projectionFor(glossary, c.text);
    cur.push(bytes(renderProjection(entries, { glossarySha: "0".repeat(12), chunkSha: "0".repeat(12), nn: c.nn })));
    for (const e of entries) {
      D.entries++;
      if (ctxOf.has(e.en)) {
        reaching.add(e.en);
        D.entriesCtx++;
      }
    }
    for (const L of LS) {
      perL[L].push(bytes(renderWithCtx(entries, ctxOf, L, c.nn)));
      for (const e of entries) if (ctxOf.has(e.en) && ctxOf.get(e.en).length > L) D.truncated[L]++;
    }
  }
  D.cur.push(...cur);
  for (const L of LS) D.perL[L].push(...perL[L]);
  say(`| ${r.name} | ${glossary.length} | ${ctxRows.length} | ${ctxBytes.reduce((x, y) => x + y, 0)} / ${mx(ctxBytes)} | ${reaching.size} | ${f1(mean(cur))} / ${mx(cur)} | ${LS.map((L) => `${f1(mean(perL[L]))} / ${mx(perL[L])}`).join(" | ")} |`);
  tables.set(r.name, { glossary, kl: registryOf(r.dir) });
  for (const x of ctxRows.slice(0, 2)) ctxSamples.push(`${r.name}：\`${x.en}\` → ${cut(x.ctx, 70)}`);
}
say();
say(`合计 ${D.cur.length} 件投影：现均值 ${f1(mean(D.cur))}B、峰值 ${mx(D.cur)}B；` + LS.map((L) => `L=${L} 均值 ${f1(mean(D.perL[L]))}B、峰值 ${mx(D.perL[L])}B、被截断 ${D.truncated[L]} 处`).join("；") + "。");
say(`进投影的条目共 ${D.entries} 条次，其中带义项的 ${D.entriesCtx} 条次。`);
say();
say("Context 样例：");
for (const s of ctxSamples) say(`- ${s}`);
say();

// ---------- [E] 表外术语的规模 ----------
say("## [E] 已交付稿里的首现括注：表外的有多少");
say();
say("括注全文唯一，同一英文只会在一个 chunk 里留括注，所以从括注看不出跨 chunk 多译。第三列是粗筛的上界（别的 chunk 里既没有首处的中文、也没保留英文），逐条要看语义。");
say();
say("| 运行 | 括注处数（已滤 URL / 路径） | 不同英文 | 表外 | 表外且原文见于 ≥2 chunk | 其中别的 chunk 里首处中文与英文都不见的 |");
say("|---|---|---|---|---|---|");
const e2Samples = [];
const E = { occ: 0, keys: 0, out: 0, multiChunk: 0, missing: 0 };
for (const r of runs) {
  const { glossary, kl } = tables.get(r.name);
  const tableKeys = new Set(
    [
      ...glossary.flatMap((g) => [g.en, ...g.aliases]),
      ...(kl.keep ?? []), ...(kl.properNouns ?? []), ...(kl.abbreviations ?? []),
    ].map(norm).filter(Boolean).map(annoKey)
  );
  const byKey = new Map();
  let occ = 0;
  for (const c of r.chunks) {
    if (c.trans == null) continue;
    const t = noFence(c.trans);
    const re = /（([A-Za-z][^（）\n]{0,80})）/g;
    let m;
    while ((m = re.exec(t))) {
      const en = m[1].trim();
      if (/^https?:/i.test(en) || isPathOrDomain(en) || en.length > 60) continue;
      let j = m.index;
      while (j > 0 && /[一-鿿]/.test(t[j - 1])) j--; // 括注前紧邻的连续汉字串
      const zh = t.slice(j, m.index).replace(/^[的和与及或在将把被由为是]+/, "");
      if (zh.length < 2) continue;
      occ++;
      const k = annoKey(en);
      if (!byKey.has(k)) byKey.set(k, { en, inTable: tableKeys.has(k), nn: c.nn, zh });
    }
  }
  const recs = [...byKey.values()];
  const outRecs = recs.filter((x) => !x.inTable);
  let multiChunk = 0;
  let missing = 0;
  for (const x of outRecs) {
    const srcChunks = r.chunks.filter((c) => wordRe(enVariants(x.en).map(escRe).join("|")).test(noFence(c.text)));
    if (srcChunks.length < 2) continue;
    multiChunk++;
    const gone = srcChunks.filter(
      (c) => c.nn !== x.nn && c.trans != null && !noFence(c.trans).includes(x.zh) && !wordRe(escRe(x.en)).test(noFence(c.trans))
    );
    if (!gone.length) continue;
    missing++;
    if (e2Samples.length < 8) e2Samples.push(`${r.name}：\`${x.en}\` 首处 c${nn2(x.nn)}「${x.zh}」；原文见于 ${srcChunks.length} 个 chunk，其中 ${gone.map((c) => "c" + nn2(c.nn)).join("、")} 里首处中文与英文都不见`);
  }
  E.occ += occ;
  E.keys += recs.length;
  E.out += outRecs.length;
  E.multiChunk += multiChunk;
  E.missing += missing;
  say(`| ${r.name} | ${occ} | ${recs.length} | ${outRecs.length} | ${multiChunk} | ${missing} |`);
}
say();
say(`合计：括注 ${E.occ} 处、不同英文 ${E.keys} 个，其中表外 ${E.out} 个；表外且原文见于 ≥2 chunk 的 ${E.multiChunk} 个里，粗筛报出 ${E.missing} 个。`);
if (e2Samples.length) {
  say();
  say("粗筛样例：");
  for (const s of e2Samples) say(`- ${s}`);
}
say();

// ---------- [F] T3 观测的线索 ----------
// 线索词不要求前置 be 动词：真实语料里 "a process called distillation" 这类同位式定义句才是主流（三角色评审 QA 位指出）。
// 不收 named（"Model: not named"、"files are named …" 全是噪声）；means / denotes 单独一类，普通用法居多。
const CUES = [
  ["called/known as/termed", /\b(?:called|known as|termed|referred to as|dubbed)\b/i],
  ["refers to", /\brefers? to\b/i],
  ["defined as / we call / by X we mean", /\bdefined as\b|\bwe (?:call|term|define|name)\b|\bby \w+ we mean\b|\bwhat we (?:call|mean by)\b/i],
  ["the term / so-called / coined", /\bthe term\b|\bso[- ]called\b|\bcoined\b/i],
  ["in this report … refers/means", /\bhere(?:in|after)?,? (?:we|the term|a|an)\b|\bin this (?:report|document|article|post|paper|book|section),? (?:\w+ ){0,3}(?:refers|means|denotes|describes)\b/i],
  ["means / denotes", /\bmeans\b|\bdenotes?\b/i],
];
const RELEVANT = /\b[A-Z][a-z]+(?: [A-Z][a-z]+)+\b|\b[A-Z]{2,}\b|"[^"]+"|“[^”]+”|\*[^*\s][^*]*\*/; // 句子里有专名 / 缩写 / 引号 / 斜体才留
function cueSentences(text, nn) {
  const t = noFence(text).replace(/<[^>]+>/g, " ");
  const res = [];
  for (const s of t.split(/\n\s*\n|(?<=[.!?])\s+(?=[A-Z"“*(\d])/)) {
    // 不在这里过滤：要求句子里有多词专名 / 引号，会把 "a process called distillation"、"called a System 2 / System 1
    // architecture" 这类单 token、带数字的定义句滤掉。过滤只用于 means / denotes 这一噪声大的类别（见 cueReport）。
    const hits = CUES.filter(([, re]) => re.test(s)).map(([name]) => name);
    if (hits.length) res.push({ nn, s: s.replace(/\s+/g, " ").trim(), hits });
  }
  return res;
}
// 引号 / 加粗 / 斜体 / 行内代码里的 ASCII 词组（≤5 个词）；独占一行的斜体是标题锚，不算
function markedTerms(text, nn) {
  const t = noFence(text)
    .split("\n")
    .filter((l) => !/^\s*\*[^*]+\*\s*$/.test(l))
    .join("\n");
  const res = [];
  const each = (re, type) => {
    let m;
    while ((m = re.exec(t))) {
      const s = m[1].trim();
      if (!/^[A-Za-z0-9][A-Za-z0-9 .&+/'-]*$/.test(s) || s.split(/\s+/).length > 5 || /^[\d.]+$/.test(s)) continue;
      res.push({ nn, type, s });
    }
  };
  each(/"([^"\n]{2,60})"/g, "quote");
  each(/“([^”\n]{2,60})”/g, "quote");
  each(/\*\*([^*\n]{2,60})\*\*/g, "bold");
  each(/(?<![*\w])\*([^*\n]{2,60})\*(?!\*)/g, "italic");
  each(/`([^`\n]{1,60})`/g, "code");
  return res;
}
function cueReport(name, chunks, tableKeys, candidates, gaps, maxSamples) {
  const candKeys = new Set(candidates.map(annoKey));
  const allCues = chunks.flatMap((c) => cueSentences(c.text, c.nn));
  // 不靠 means / denotes 命中的线索句全收；只命中 means / denotes 的，句子里要有专名 / 缩写 / 引号 / 斜体才留
  const defCues = allCues.filter((c) => c.hits.some((h) => h !== "means / denotes"));
  const cues = [...defCues, ...allCues.filter((c) => c.hits.every((h) => h === "means / denotes") && RELEVANT.test(c.s))];
  const marked = chunks.flatMap((c) => markedTerms(c.text, c.nn));
  const byTerm = new Map();
  for (const m of marked) {
    if (!byTerm.has(m.s)) byTerm.set(m.s, { types: new Set(), nn: m.nn });
    byTerm.get(m.s).types.add(m.type);
  }
  let exactTable = 0;
  let exactCand = 0;
  let contains = 0;
  const neither = [];
  for (const [s, r] of byTerm) {
    const words = s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map(annoKey);
    const k = annoKey(s);
    if (tableKeys.has(k)) exactTable++;
    else if (candKeys.has(k)) exactCand++;
    else if (words.some((w) => tableKeys.has(w) || candKeys.has(w))) contains++;
    else neither.push({ s, r });
  }
  say(`### ${name}`);
  say();
  say(`- 定义句线索：命中句子 ${cues.length} 句（` + CUES.map(([n]) => `${n} ${cues.filter((c) => c.hits.includes(n)).length}`).join("、") + `）；其中含 T1 候选的 ${cues.filter((c) => candidates.some((t) => c.s.includes(t))).length} 句。原始命中（不切句、不过滤）：` + CUES.map(([n, re]) => `${n} ${chunks.reduce((k, c) => k + (noFence(c.text).match(new RegExp(re.source, "g")) ?? []).length, 0)}`).join("、") + "。");
  say(`- 标记的词：${marked.length} 处、不同写法 ${byTerm.size} 个（` + ["quote", "bold", "italic", "code"].map((tp) => `${tp} ${[...byTerm.values()].filter((r) => r.types.has(tp)).length}`).join("、") + `）；整词等于登记表条目 ${exactTable}、等于 T1 候选 ${exactCand}、含登记或候选的词 ${contains}、都不沾 ${neither.length}（其中小写起头 ${neither.filter((x) => /^[a-z]/.test(x.s)).length}）。`);
  if (gaps.length) {
    const rows = gaps.map((g) => {
      const re = wordRe(escRe(g));
      const total = chunks.reduce((n, c) => n + (noFence(c.text).match(new RegExp(re.source, "g")) ?? []).length, 0);
      return `${g} ${total}/${cues.filter((c) => re.test(c.s)).length}/${marked.filter((m) => re.test(m.s)).length}`;
    });
    say(`- 标定标签里的真空档（原文出现数 / 落在定义句里的句子数 / 落在标记里的处数）：${rows.join("；")}。`);
  }
  const picks = [...neither.filter((x) => !/^[a-z]/.test(x.s)), ...neither.filter((x) => /^[a-z]/.test(x.s))].slice(0, maxSamples);
  if (picks.length) say(`- 都不沾的样例（${picks.length} / ${neither.length}）：` + picks.map((x) => `\`${x.s}\`(${[...x.r.types].join("+")}@c${nn2(x.r.nn)})`).join("、"));
  // 不靠 means / denotes 命中的定义句线索句：全部列出，供逐条判断是不是真定义（T3 若做成观测，评审者要读的就是这些）
  say(`- 不靠 means / denotes 命中的定义句线索句 ${defCues.length} 句（全部列出）：`);
  for (const c of defCues.slice(0, 20)) say(`  - c${nn2(c.nn)} [${c.hits.filter((h) => h !== "means / denotes")[0]}] ${cut(c.s, 170)}`);
  // 定义句里出现"没登记的 T1 候选"（整词出现、大小写不敏感）的句子
  const unregistered = candidates.filter((t) => !tableKeys.has(annoKey(t)));
  const withUnreg = cues
    .map((c) => ({ ...c, terms: unregistered.filter((t) => wordRe(escRe(t)).test(c.s)) }))
    .filter((c) => c.terms.length);
  say(`- 定义句里出现未登记候选的：${withUnreg.length} 句，涉及 ${new Set(withUnreg.flatMap((c) => c.terms)).size} 个词。`);
  for (const c of withUnreg.slice(0, maxSamples)) say(`  - c${nn2(c.nn)} [${c.hits[0]}] ${c.terms.map((t) => `「${t}」`).join("")} ${cut(c.s, 150)}`);
  say();
}

say("## [F] T3 观测的线索：定义句与标记词");
say();
const corpusKey = Object.fromEntries(Object.entries(labels.meta.corpora).map(([k, v]) => [v, k]));
const gapsOf = (key) => {
  const a = roundA(key);
  return Object.keys(termLabels[key] ?? {})
    .filter((t) => termLabels[key][t].cls === "gap" && (a.size === 0 || a.has(t)))
    .sort();
};
for (const r of runs) {
  const { glossary, kl } = tables.get(r.name);
  const tableKeys = new Set(
    [...glossary.flatMap((g) => [g.en, ...g.aliases]), ...(kl.keep ?? []), ...(kl.properNouns ?? []), ...(kl.abbreviations ?? [])].map(norm).filter(Boolean).map(annoKey)
  );
  const { candidates } = extractTermCandidates(r.chunks.map((c) => ({ nn: c.nn, text: c.text })));
  cueReport(r.name, r.chunks, tableKeys, candidates.map((c) => c.term), gapsOf(corpusKey[r.name]), 14);
}
{
  // 夹具：整篇当一个语料，没有登记表
  const text = rd(fixturePath);
  const { candidates } = extractTermCandidates([{ nn: 1, text }]);
  const terms = candidates.map((c) => c.term);
  cueReport("夹具 many-01.md（整篇）", [{ nn: 1, text }], new Set(), terms, gapsOf("fx"), 30);
  say("夹具里「首字母大写的普通词」三个词（小写佐证的代价所指的那一类）：");
  const allCues = cueSentences(text, 1);
  const allMarked = markedTerms(text, 1);
  for (const w of ["Memory", "Session", "Tier"]) {
    const re = wordRe(w, "g");
    const total = (noFence(text).match(re) ?? []).length;
    const defSent = allCues.filter((c) => wordRe(w).test(c.s));
    say(`- \`${w}\`：原文 ${total} 处；定义句 ${defSent.length} 句；标记 ${allMarked.filter((m) => wordRe(w).test(m.s)).length} 处（${allMarked.filter((m) => wordRe(w).test(m.s)).map((m) => m.type).join("+") || "无"}）。`);
    for (const c of defSent.slice(0, 3)) say(`  - [${c.hits[0]}] ${cut(c.s, 170)}`);
  }
}
say();
say("只读纪律：本脚本只读 refined-stock（readFileSync / readdirSync / existsSync），不写、不在其中跑 CLI。");

process.stdout.write(out.join("\n") + "\n");
