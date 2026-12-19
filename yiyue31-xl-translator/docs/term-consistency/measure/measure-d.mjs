// measure-d.mjs — 批 D 规划取证（只读、确定性、可重跑）
//
// 在 refined-stock 的 5 个已交付运行上量（v0 的五件；送三角色评审前补的八件——来源是已交付运行 REPORT 的"异常与升级记录"）：
//   [A] keep-list 的 scoped 键：在三列表（keep / properNouns / abbreviations）里才是活的，不在的从不被检查。
//       逐个死键看：原文里在不在、译文中保留没保留（= 若把它当条目，会不会报违规）
//   [B] keep-list 的"原文含该条目"是子串包含：原文里条目只以更长单词的一部分出现（不是整词、也不是单复数形态）有多少处；
//       改成整词后两头各会多出多少违规（已交付稿上两头都应是 0）
//   [C] 统稿清单与合并稿的先后：清单文件的 mtime 对第一 / 最后一条 merge 事件（分钟）
//   [D] 串行增强段：handoff/context-chunk-NN.md 里"邻 chunk 未过审 → 缺省"的有多少（首 chunk 的缺省是正常的，单列）
//   [E] 各 CLI 的 --help 退出码（在技能目录里跑，不进运行目录）
//   [G] 终检 R23 的"左值出现于该 chunk 原文"也是子串包含：只以更长单词的一部分出现时，终检照样要求「译名（English）」形态
//   [H] verify-results.json 里 failChecks 含 keep-list 的记录数（说明有的调用带了 --keep-list）
//   [K] Step 5 的两项 keep-list 检查（第 4 项、第 4.5 项）在已交付译文上的判定——标准调用不带 --keep-list，两项从不跑；这里是漏掉的判定的上界
//   [I] 终检 G3 括注对账的应兑现集里，URL / 文件路径 / 裸域名这一类有多少（括注重复对它豁免，G3 对账不豁免）
//   [J] 原文里带英文量级后缀 / 量级词的数字（500M、1.5 million）与译文里的数字括注
//   [L] pm-review 里含"跳过 / skip / SKIPPED"字样的行（终检按子串判）
//   [M] 围栏外形似参考文献条目的行（逐字保留的块不围栏就没有豁免）
// 另外量过是零、只为留档的：glossary 次列只有 `/`（主译名 undefined）、第二张表的表头成幻影条目、
//   形似括注对 / 裸域名又登记成纯中文的 glossary 术语（stripMechanical 剥掉后清单 ① 看不到）、既在 glossary 又在 keep-list 的术语。
// 真实 CLI 带不带 --keep-list 的对照要跑 CLI，不在本脚本里——做法与结果记在 plan-TC-D.md §2.3（/tmp 拷贝上手跑）。
//
// 只读纪律：对 refined-stock 只 readFileSync / readdirSync / statSync，不写、不在其中跑 CLI；只 import 纯函数（termbase 的解析与判定、
// verify-mech 的 checkKeepList——CLI 入口有守卫，import 不跑）。
// 用法：node measure-d.mjs <refined-stock/xl-translator 目录> [<skill-dir>]
//   <skill-dir> 缺省 = 本文件所在的技能目录（scripts/ 在它下面）。数字写进 docs/term-consistency/plan-TC-D.md。

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const [root, skillArg] = process.argv.slice(2);
const skillDir = skillArg ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
if (!root) {
  console.error("用法: node measure-d.mjs <refined-stock/xl-translator> [<skill-dir>]");
  process.exit(1);
}
const { parseGlossary, parseSpecialPhrases, parseLedger, fenceAwareAnnotationMatches, isPathOrDomain, surfaceVariants, stripHeadingAnchors } = await import(
  pathToFileURL(path.join(skillDir, "scripts/termbase.mjs")).href
);
const { checkKeepList } = await import(pathToFileURL(path.join(skillDir, "scripts/verify-mech.mjs")).href); // 纯函数；CLI 入口有守卫，import 不跑

const rd = (p) => {
  try {
    return fs.readFileSync(p, "utf-8");
  } catch {
    return null;
  }
};
const pad = (n) => String(n).padStart(2, "0");
const arr = (x) => (Array.isArray(x) ? x : []); // 真实 keep-list 可能只有 keep 一个键（与 loadKeepList 的读法一致）
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const WORD = /[A-Za-z0-9_]/;
// 整词匹配：只在条目以字母数字下划线起头 / 收尾的那一头要求边界（`.github/workflows/` 这类头尾不是词字符的条目不要求）
const wholeRe = (t) =>
  new RegExp(`${WORD.test(t[0]) ? "(^|[^A-Za-z0-9_])" : ""}${esc(t)}${WORD.test(t.at(-1)) ? "($|[^A-Za-z0-9_])" : ""}`);
const count = (hay, needle) => (needle ? hay.split(needle).length - 1 : 0);
const pureZh = (z) => typeof z === "string" && !/[A-Za-z]/.test(z);
const BARE_DOMAIN = /^(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}$/;
const HEADER_CELL = /^(?:english|term|英文|术语)(?:\s*(?:english|term|英文|术语))*$/i;

const out = {};
for (const run of fs.readdirSync(root).sort()) {
  const dir = path.join(root, run);
  const manifest = rd(path.join(dir, "manifest.md"));
  if (!manifest) continue; // 不是运行目录
  const klFile = fs.readdirSync(dir).filter((f) => /^keep-list-.*\.json$/.test(f)).sort()[0];
  const kl = klFile ? JSON.parse(rd(path.join(dir, klFile))) : null;
  const three = kl ? [...arr(kl?.keep), ...arr(kl?.properNouns), ...arr(kl?.abbreviations)].map(String) : [];
  const scoped = kl?.scoped && typeof kl.scoped === "object" ? kl.scoped : {};
  const glFile = fs.readdirSync(dir).filter((f) => /^glossary-.*\.md$/.test(f)).sort()[0];
  const glText = glFile ? (rd(path.join(dir, glFile)) ?? "") : "";
  const entries = parseGlossary(glText);
  const enSet = new Set(entries.map((e) => e.en));
  const chunks = [...manifest.matchAll(/^\| (\d{2,3})(X?) \| (\S+\.md) \| ([\d.]+) \|/gm)].map((m) => ({ nn: Number(m[1]), name: m[3] }));
  const orig = {};
  const trans = {};
  for (const c of chunks) {
    orig[c.nn] = rd(path.join(dir, "chunks", c.name)) ?? "";
    trans[c.nn] = rd(path.join(dir, "translated-chunks", `translated-chunk-${pad(c.nn)}.md`)) ?? "";
  }
  const r = { chunks: chunks.length, keepThree: three.length, glossary: entries.length, chunkFiles: fs.readdirSync(path.join(dir, "chunks")).length };

  // [A] scoped
  r.scoped = Object.entries(scoped).map(([t, scope]) => {
    const nns = arr(scope);
    const srcHits = nns.filter((n) => orig[n]?.includes(t));
    return { t, nns, live: three.includes(t), inGlossary: enSet.has(t), srcHits: srcHits.length, keptIfLive: srcHits.filter((n) => trans[n].includes(t)).length };
  });

  // [B] 子串包含
  // 原文里条目（按子串算）在、按整词算不在的 chunk × 条目分两类：subOnly——条目与它的单复数形态都只以更长单词的一部分出现
  //（"lint" 在 "linter" 里），检查在这里是"睁眼瞎"；variantOnly——整词在的是单复数形态（"pull requests" 对条目 "pull request"）。
  let subOnlyPresence = 0;
  let variantOnlyPresence = 0;
  let artifactViol = 0;
  let realViol = 0;
  let strictOnly = 0;
  const subOnlyTerms = new Set();
  for (const t0 of three) {
    const t = t0.trim();
    if (!t) continue;
    const scope = scoped[t];
    const re = wholeRe(t);
    const reVar = surfaceVariants(t).map(wholeRe);
    for (const c of chunks) {
      if (arr(scope).length && !scope.includes(c.nn)) continue;
      const o = orig[c.nn];
      if (!o.includes(t)) continue;
      const ww = re.test(o);
      if (!ww) {
        if (reVar.some((r) => r.test(o))) variantOnlyPresence++;
        else {
          subOnlyPresence++;
          subOnlyTerms.add(t);
        }
      }
      if (!trans[c.nn].includes(t)) {
        if (ww) realViol++;
        else artifactViol++;
      } else if (re.test(o) && !reVar.some((r) => r.test(trans[c.nn]))) {
        strictOnly++; // 原文有整词、译文里条目与形态都只剩"更长单词的一部分"——改整词后这一处会变成违规
      }
    }
  }
  r.substring = { subOnlyPresence, subOnlyTerms: [...subOnlyTerms].sort(), variantOnlyPresence, artifactViol, realViol, strictOnly };
  // 举例用：原文里"按子串"与"按整词"出现次数差最大的三个条目（全 chunk、按 scope）
  const gap = [];
  for (const t0 of three) {
    const t = t0.trim();
    const scope = scoped[t];
    if (!t) continue;
    const reG = new RegExp(wholeRe(t).source, "g");
    let sub = 0;
    let wholeN = 0;
    for (const c of chunks) {
      if (arr(scope).length && !scope.includes(c.nn)) continue;
      sub += count(orig[c.nn], t);
      wholeN += (orig[c.nn].match(reG) || []).length;
    }
    if (sub) gap.push({ t, sub, whole: wholeN });
  }
  gap.sort((a, b) => b.sub - b.whole - (a.sub - a.whole) || a.t.localeCompare(b.t));
  r.substring.topGap = gap.slice(0, 3);

  // [G] 终检 R23 的"左值出现于该 chunk 原文"也是子串包含：只以更长单词的一部分出现时，终检照样要求「译名（English）」形态
  const spFile = fs.readdirSync(dir).find((f) => /^special-phrases-.*\.md$/.test(f));
  const phrases = spFile ? parseSpecialPhrases(rd(path.join(dir, spFile)) ?? "") : [];
  let r23SubOnly = 0;
  let r23Complied = 0;
  const r23Terms = new Set();
  for (const p of phrases) {
    const re = wholeRe(p.en);
    const form = new RegExp(`${esc(p.zh)}\\s*[（(]${esc(p.en)}[)）]`);
    for (const c of chunks) {
      if (!orig[c.nn].includes(p.en) || re.test(orig[c.nn])) continue;
      r23SubOnly++;
      r23Terms.add(p.en);
      if (form.test(trans[c.nn])) r23Complied++; // 已交付译文里照着兑现了
    }
  }
  r.r23 = { phrases: phrases.length, subOnlyHits: r23SubOnly, subOnlyTerms: [...r23Terms].sort(), complied: r23Complied };

  // [H] verify-results.json 里 failChecks 含 keep-list 的记录数——说明有的调用带了 --keep-list；
  //     不带旗标的调用查不查 keep-list，从记录里看不出来（那次调用的帮助文本写着"既有 keep-list 检查仍只在 --keep-list 时才有"）
  let results = [];
  try {
    results = arr(JSON.parse(rd(path.join(dir, "verify-results.json"))).results);
  } catch {
    results = [];
  }
  r.keepListFailRecords = results.filter((x) => arr(x.failChecks).some((c) => String(c).startsWith("keep-list"))).length;
  r.verifyRecords = results.length;

  // [K] Step 5 的两项 keep-list 检查在已交付译文上的判定。SKILL.md Step 5 的调用行不带 --keep-list，两项在标准调用里从不跑——
  //     这里的数字是它们漏掉的判定的上界。第 4 项（checkKeepList：原文子串含、译文子串含）与第 4.5 项（剥锚行后认 surfaceVariants）
  //     各算现行的数字与改成"两头都认 surfaceVariants、按整词"之后的数字，并把第 4 项报的每一条归一类：
  //     variant（译文里有它的单复数形态）/ subOnly（原文里只以更长单词的一部分出现）/ real（其余）。
  //     真实 CLI 带旗标的实跑结果（2026-12-19，/tmp 拷贝）：第 4 项 0 条、第 4.5 项 5 条（State-of-AI 4、code-review 1）——与本节对账。
  const klObj = { keep: arr(kl?.keep), properNouns: arr(kl?.properNouns), abbreviations: arr(kl?.abbreviations), scoped };
  const k = { c4: 0, c4WholeVar: 0, c45: 0, c45WholeVar: 0, byKind: { variant: 0, subOnly: 0, real: 0 }, c4Items: [], c45Items: [], c45WholeVarItems: [] };
  for (const c of chunks) {
    for (const v of checkKeepList(orig[c.nn], trans[c.nn], klObj, c.nn)) {
      k.c4++;
      const kind = surfaceVariants(v).some((s) => trans[c.nn].includes(s)) ? "variant" : !wholeRe(v).test(orig[c.nn]) ? "subOnly" : "real";
      k.byKind[kind]++;
      k.c4Items.push(`${pad(c.nn)}:${v}`);
    }
    const body = stripHeadingAnchors(trans[c.nn]);
    for (const t0 of three) {
      const t = t0.trim();
      const scope = scoped[t];
      if (!t || (arr(scope).length && !scope.includes(c.nn))) continue;
      const present = surfaceVariants(t).some((s) => wholeRe(s).test(orig[c.nn])); // 原文整词含条目或其单复数形态
      const keptWhole = (s) => surfaceVariants(t).some((v) => wholeRe(v).test(s));
      if (present && !keptWhole(trans[c.nn])) k.c4WholeVar++;
      if (orig[c.nn].includes(t) && !surfaceVariants(t).some((s) => body.includes(s))) k.c45Items.push(`${pad(c.nn)}:${t}`);
      if (present && !keptWhole(body)) k.c45WholeVarItems.push(`${pad(c.nn)}:${t}`);
    }
  }
  k.c45 = k.c45Items.length;
  k.c45WholeVar = k.c45WholeVarItems.length;
  r.step5KeepList = k;

  // [I] 终检 G3 括注对账：台账保留行与译文括注里，"URL / 文件路径 / 裸域名"这一类各有多少——括注重复（S9）对这一类豁免，G3 对账不豁免
  const mech = (s) => /^https?:\/\//.test(s) || isPathOrDomain(s);
  const adir = path.join(dir, "adjudications");
  const ledgers = fs.existsSync(adir) ? fs.readdirSync(adir).filter((f) => /^adjudication-chunk-\d+\.md$/.test(f)) : [];
  let keepLines = 0;
  let keepMech = 0;
  for (const f of ledgers) {
    for (const key of parseLedger(rd(path.join(adir, f)) ?? "").keep) {
      keepLines++;
      if (mech(key)) keepMech++;
    }
  }
  let annos = 0;
  let annosMech = 0;
  for (const c of chunks) {
    for (const a of new Set(fenceAwareAnnotationMatches(trans[c.nn]).map((s) => s.trim()))) {
      annos++;
      if (mech(a)) annosMech++;
    }
  }
  r.g3 = { keepLines, keepMech, annos, annosMech };

  // [J] 数字保真：原文里"数字 + 英文量级"（500M、1.5 million）——数字保真只认数字 token，等价集只有万 / 亿换算。
  //     译文里三类各多少：原样 token 在（现行判法过）/ 只有裸数字在（也过，只是过的是别的写法）/ 两头都不在（译文换了写法——量级换算等价能修的是这一类）
  const SHORT_NUM = /(\d+(?:,\d{3})*(?:\.\d+)?)(\s?(?:[KMBT]|[Mm]illion|[Bb]illion|[Tt]rillion|[Tt]housand))\b/g;
  const SHORT_PAREN = /（\d+(?:\.\d+)?\s?(?:[KMBT]|million|billion|trillion)）/gi;
  const SCALE = { k: 1e3, m: 1e6, b: 1e9, t: 1e12, thousand: 1e3, million: 1e6, billion: 1e9, trillion: 1e12 };
  const sj = { verbatim: 0, bareOnly: 0, neither: [], converted: 0 };
  for (const c of chunks) {
    for (const m of orig[c.nn].matchAll(SHORT_NUM)) {
      const bare = m[1];
      if (trans[c.nn].includes(m[0])) {
        sj.verbatim++;
        continue;
      }
      if (trans[c.nn].includes(bare)) {
        sj.bareOnly++;
        continue;
      }
      const v = parseFloat(bare.replace(/,/g, "")) * SCALE[m[2].trim().toLowerCase()];
      const zh = [];
      if (v % 1e8 === 0) zh.push(`${v / 1e8} 亿`, `${v / 1e8}亿`);
      if (v % 1e4 === 0) zh.push(`${Math.round((v / 1e4) * 100) / 100} 万`, `${Math.round((v / 1e4) * 100) / 100}万`);
      if (zh.some((f) => trans[c.nn].includes(f))) sj.converted++; // 译文是换算写法（5 亿、150 万）
      sj.neither.push(`${pad(c.nn)}:${m[0]}`);
    }
  }
  r.shortScale = {
    inOriginal: sj.verbatim + sj.bareOnly + sj.neither.length,
    verbatim: sj.verbatim,
    bareOnly: sj.bareOnly,
    neither: sj.neither,
    convertedNotVerbatim: sj.converted,
    parenInTranslation: chunks.reduce((n, c) => n + (trans[c.nn].match(SHORT_PAREN) || []).length, 0),
  };

  // [M] 围栏外、形似参考文献条目的行（"- … https://…"、"[1] … doi…"、BibTeX 的 "@…{"）——围栏内才有豁免，这样的块不围栏就会进术语投影 / 残留英文 / 括注对账
  const REF_LINE = /^\s*(?:[-*]|\[\d+\])\s+\S.*(?:doi\.org|arxiv\.org|https?:\/\/)|^@\w+\{/;
  const unfenced = (s) => s.replace(/```[^\n`]*\n?[\s\S]*?```/g, " ").replace(/~~~[^\n~]*\n?[\s\S]*?~~~/g, " ");
  r.referenceLikeLines = {
    original: chunks.reduce((n, c) => n + unfenced(orig[c.nn]).split("\n").filter((l) => REF_LINE.test(l)).length, 0),
    translation: chunks.reduce((n, c) => n + unfenced(trans[c.nn]).split("\n").filter((l) => REF_LINE.test(l)).length, 0),
  };

  // [L] 终检 G4：pm-review 里含"跳过 / skip / SKIPPED"字样的行——终检按子串判（选样结论含"跳过|skip"即"无实质结论"，质量维度的行含"跳过|SKIPPED"即标 SKIPPED）
  const pmFile = fs.readdirSync(dir).find((f) => /^pm-review-/.test(f));
  r.pmReviewSkipWords = pmFile ? (rd(path.join(dir, pmFile)) ?? "").split("\n").map((l, i) => [i + 1, l]).filter(([, l]) => /跳过|skip/i.test(l)).map(([i, l]) => `${i}: ${l.trim().slice(0, 120)}`) : [];

  // [C] 统稿清单的先后
  const events = (rd(path.join(dir, "events.jsonl")) ?? "").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
  const merges = events.filter((e) => e.ev === "merge").map((e) => Date.parse(e.t));
  const listFile = fs.readdirSync(dir).find((f) => /^consistency-/.test(f));
  r.list = listFile
    ? {
        afterFirstMergeMin: merges.length ? Math.round((fs.statSync(path.join(dir, listFile)).mtimeMs - merges[0]) / 60000) : null,
        afterLastMergeMin: merges.length ? Math.round((fs.statSync(path.join(dir, listFile)).mtimeMs - merges.at(-1)) / 60000) : null,
        merges: merges.length,
      }
    : null;
  r.rekeyEvents = events.filter((e) => ["invalidate", "restart", "resegment"].includes(e.ev)).length;

  // [D] 串行增强段
  const hdir = path.join(dir, "handoff");
  const ctx = fs.existsSync(hdir) ? fs.readdirSync(hdir).filter((f) => /^context-chunk-\d+\.md$/.test(f)) : [];
  const ctxText = ctx.map((f) => rd(path.join(hdir, f)) ?? "");
  r.serialEnhancement = {
    files: ctx.length,
    firstChunk: ctxText.filter((t) => t.includes("无前邻")).length,
    prevNotReviewed: ctxText.filter((t) => t.includes("未过审")).length,
  };
  r.serialEnhancement.enhanced = ctx.length - r.serialEnhancement.firstChunk - r.serialEnhancement.prevNotReviewed;

  // 量过是零的几样
  r.zero = {
    zhUndefined: entries.filter((e) => e.zh === undefined).length,
    slashOnlyRows: glText.split("\n").filter((l) => /^\|\s*[^|]+\|\s*\/\s*\|/.test(l)).length,
    separatorRows: glText.split("\n").filter((l) => /^\|\s*:?-{2,}/.test(l)).length,
    phantomHeaderEntries: entries.filter((e) => HEADER_CELL.test(e.en)).length,
    glossaryFiles: fs.readdirSync(dir).filter((f) => /^glossary-/.test(f)).length,
    sideEffectTerms: entries.filter((e) => pureZh(e.zh) && (BARE_DOMAIN.test(e.en) || /[()]/.test(e.en))).length,
    sideEffectBareLeft: entries.filter((e) => pureZh(e.zh) && (BARE_DOMAIN.test(e.en) || /[()]/.test(e.en)) && chunks.some((c) => trans[c.nn].includes(e.en))).length,
    inBothGlossaryAndKeep: entries.filter((e) => pureZh(e.zh) && three.includes(e.en)).length,
  };
  out[run] = r;
}

// [E] CLI 的 --help 退出码（在技能目录里跑）
const clis = ["status", "merge", "verify-mech", "final-gate", "handoff", "consistency", "derive-bilingual", "import-draft", "probe", "termbase"]
  .filter((s) => fs.existsSync(path.join(skillDir, "scripts", `${s}.mjs`)));
out["_helpExit"] = Object.fromEntries(
  clis.map((s) => {
    const r = spawnSync(process.execPath, [path.join(skillDir, "scripts", `${s}.mjs`), "--help"], { encoding: "utf-8", cwd: skillDir });
    return [s, r.status];
  }),
);

console.log(JSON.stringify(out, null, 1));
