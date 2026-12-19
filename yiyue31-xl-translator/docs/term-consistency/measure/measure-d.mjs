// measure-d.mjs — 批 D 规划取证（只读、确定性、可重跑）
//
// 量五件事（在 refined-stock 的 5 个已交付运行上）：
//   [A] keep-list 的 scoped 键：在三列表（keep / properNouns / abbreviations）里才是活的，不在的从不被检查。
//       逐个死键看：原文里在不在、译文中保留没保留（= 若把它当条目，会不会报违规）
//   [B] keep-list 的"原文含该条目"是子串包含：原文里条目只以更长单词的一部分出现（不是整词）有多少处；
//       改成整词后两头各会多出多少违规（已交付稿上两头都应是 0）
//   [C] 统稿清单与合并稿的先后：清单文件的 mtime 对第一 / 最后一条 merge 事件（分钟）
//   [D] 串行增强段：handoff/context-chunk-NN.md 里"邻 chunk 未过审 → 缺省"的有多少（首 chunk 的缺省是正常的，单列）
//   [E] 各 CLI 的 --help 退出码（在技能目录里跑，不进运行目录）
// 另外量过是零、只为留档的：glossary 次列只有 `/`（主译名 undefined）、第二张表的表头成幻影条目、
//   形似括注对 / 裸域名又登记成纯中文的 glossary 术语（stripMechanical 剥掉后清单 ① 看不到）、既在 glossary 又在 keep-list 的术语。
//
// 只读纪律：对 refined-stock 只 readFileSync / readdirSync / statSync，不写、不在其中跑 CLI；只 import termbase 的纯函数。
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
const { parseGlossary } = await import(pathToFileURL(path.join(skillDir, "scripts/termbase.mjs")).href);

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
const whole = (t) => new RegExp(`(^|[^A-Za-z0-9_])${esc(t)}($|[^A-Za-z0-9_])`);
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
  let subOnlyPresence = 0;
  let artifactViol = 0;
  let realViol = 0;
  let strictOnly = 0;
  const subOnlyTerms = new Set();
  for (const t0 of three) {
    const t = t0.trim();
    if (!t) continue;
    const scope = scoped[t];
    const hasWordChar = /[A-Za-z0-9]/.test(t);
    const re = hasWordChar ? whole(t) : null;
    for (const c of chunks) {
      if (arr(scope).length && !scope.includes(c.nn)) continue;
      const o = orig[c.nn];
      if (!o.includes(t)) continue;
      const ww = re ? re.test(o) : true;
      if (!ww) {
        subOnlyPresence++;
        subOnlyTerms.add(t);
      }
      if (!trans[c.nn].includes(t)) {
        if (ww) realViol++;
        else artifactViol++;
      } else if (re && re.test(o) && !re.test(trans[c.nn])) {
        strictOnly++; // 原文有整词、译文只剩"更长单词的一部分"——改整词后这一处会变成违规
      }
    }
  }
  r.substring = { subOnlyPresence, subOnlyTerms: subOnlyTerms.size, artifactViol, realViol, strictOnly };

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
