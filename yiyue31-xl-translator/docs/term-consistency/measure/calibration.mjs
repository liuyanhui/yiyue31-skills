// calibration.mjs — TC-A-04 标定（只读、确定性、可重跑）
//
// 量什么：在 5 个已交付运行 + 1 个夹具上，用 termbase.mjs 的纯函数（extractTermCandidates / candidateView /
// parseGlossary / loadRegistry / resolveCoverage / enVariants / surfaceVariants）量候选提取与落位；再按 S11 末段
// 的定义量 Step 8 ⑧（处置混用清单）值不值得接入。数字给 calibration-TC-A.md，人工分类存 calibration-TC-A.labels.json。
//
// 只读纪律：对 refined-stock 只 readFileSync / readdirSync / existsSync / realpathSync——绝不写、不在其中跑 CLI、
// 只 import 纯函数（verify-mech.mjs 的 stripMechanical，与 measure.mjs 同款做法）。--dump / --labels / --out 的写出
// 目标若落在 refined-stock 检出内，或本脚本就是在它里面被启动的 → 拒绝运行（exit 2）。
//
// 用法（在仓库任意位置用真实路径调用）：
//   node docs/term-consistency/measure/calibration.mjs [--root <dir>] [--termbase <file>] [--fixture <file>]
//       打印逐语料数字表（按当前 termbase.mjs 的规则）。
//   … --dump <dir>
//       把待分类清单连同上下文片段写到 <dir>（须在 refined-stock 之外）：
//         a-<语料>.txt   频次 ≥3 的未落位候选（全量）      b-<语料>.txt   频次恰为 2 的未落位候选（全量）
//         mix8-<语料>.txt  ⑧ 被列为混用的对象（全量；夹具无译文，没有这一份）
//   … --labels <file> --snapshot [--note "<说明>"] [--variant A|B] [--a-only]
//       把当前数字表与 (a)(b)⑧ 清单追加为 <file> 的 rounds 里的新一轮，并列出相对上一轮新增 / 消失的候选。
//       --variant 的文字记在 round.variant，--a-only 把 labels 文件的 meta.aOnly 置真：此后只要求 (a) 清单
//       （频次 ≥3 的未落位）分类齐全，频次 2 带不分类（TC-A-11 用；TC-A-04 的标签文件没有这个键，行为不变）。
//   … --labels <file> --import <dir>
//       读入 <dir> 下 *.tsv 的人工分类（制表符分隔：语料 \t 词条 \t 分类 \t 存疑(0/1) \t 理由），并入 <file>。
//       a / b 共用一份词条分类（gap 真空档 / noise 噪声 / variant 已登记异形）；文件名以 mix8- 开头的是 ⑧ 分类
//       （real 真混用 / false 非真混用）。词条不在任何一轮的清单里 → 拒绝（防手误）。
//       噪声条目可带第 6 列"主因"（frag / pos / geo / sym / num / re，见 CAUSES）；缺省由理由的前缀推。
//   … --labels <file>
//       校验分类齐全（各轮清单的并集每条都有分类），打印噪声占比、⑧ 占比、分频带数字与文档要贴的全量清单表。
//       当前代码的数字表与 rounds 末轮存的不一致 → 报错 exit 1（文档与代码漂移）。
//   … --labels <file> --assemble <template.md> --out <doc.md>
//       把模板里的 {{gen:<节名>}} 换成脚本生成的节，写出文档——清单表、规则全文都不经人手抄。
//   … --old-labels <file>
//       "既有真空档的去向"一节的数据源（缺省同目录的 calibration-TC-A.labels.json）：取其末轮清单里标成真空档的词。
//   --termbase <file>：换一份 termbase.mjs 来量（复现某一轮：git show <提交>:路径 > /tmp/x/termbase.mjs，
//       须与 cli-guard.mjs 同目录）。缺省是仓库的 scripts/termbase.mjs。
//
// 语料：--root（缺省 /home/claude/project/refined-stock/xl-translator）下 5 个运行目录 + --fixture（缺省
// scripts/test/regression/fixtures/many/many-01.md，在内存里按二级 ATX 标题切，见 splitFixture）。
// 退出码：0 正常；1 用法错 / 分类不齐 / 数字漂移；2 写出目标落在 refined-stock 内或数据读不出。

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { stripMechanical } from "../../../scripts/verify-mech.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "../../..");
const DEFAULT_ROOT = "/home/claude/project/refined-stock/xl-translator";
const DEFAULT_TERMBASE = path.join(REPO, "scripts", "termbase.mjs");
const DEFAULT_FIXTURE = path.join(REPO, "scripts", "test", "regression", "fixtures", "many", "many-01.md");
// 短 id 供清单与分类文件使用；name 是目录名 / 夹具文件名
const RUNS = [
  ["soai", "State-of-AI-Report-2026"],
  ["sdlc", "AI-Native-SDLC-playbook-r2"],
  ["wsp", "weight-space-programming"],
  ["ccr", "how-the-claude-code-team-does-code-review"],
  ["com", "commerce-agents-anatomy"],
];
const FIXTURE_ID = "fx";
const WIN = 44; // 上下文片段每侧字符数

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const lower = (s) => String(s ?? "").toLowerCase();
const count = (t, re) => (t.match(re) ?? []).length;
const p2 = (n) => String(n).padStart(2, "0");
const fail = (msg, code = 1) => {
  console.error(`❌ ${msg}`);
  process.exit(code);
};

// ---------- 参数 ----------

const SELF = fs.readFileSync(fileURLToPath(import.meta.url), "utf-8");
const HELP = SELF.slice(SELF.indexOf("\n") + 1, SELF.indexOf("\nimport ")).trimEnd(); // 文件头注释全文（到第一条 import 为止）

function parseArgs(argv) {
  const o = {
    root: DEFAULT_ROOT, termbase: DEFAULT_TERMBASE, fixture: DEFAULT_FIXTURE,
    dump: null, labels: null, snapshot: false, note: "", variant: "", aOnly: false, oldLabels: null,
    importDir: null, assemble: null, out: null,
  };
  let i = 0;
  const val = (name) => {
    if (i + 1 >= argv.length) fail(`${name} 缺值`);
    return argv[++i];
  };
  for (; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--root") o.root = path.resolve(val(a));
    else if (a === "--termbase") o.termbase = path.resolve(val(a));
    else if (a === "--fixture") o.fixture = path.resolve(val(a));
    else if (a === "--dump") o.dump = path.resolve(val(a));
    else if (a === "--labels") o.labels = path.resolve(val(a));
    else if (a === "--snapshot") o.snapshot = true;
    else if (a === "--note") o.note = val(a);
    else if (a === "--variant") o.variant = val(a);
    else if (a === "--a-only") o.aOnly = true;
    else if (a === "--old-labels") o.oldLabels = path.resolve(val(a));
    else if (a === "--import") o.importDir = path.resolve(val(a));
    else if (a === "--assemble") o.assemble = path.resolve(val(a));
    else if (a === "--out") o.out = path.resolve(val(a));
    else if (a === "--help" || a === "-h") o.help = true;
    else fail(`未知参数：${a}`);
  }
  for (const k of ["snapshot", "importDir", "assemble"]) if (o[k] && !o.labels) fail(`--${k === "importDir" ? "import" : k} 须与 --labels 同用`);
  if ((o.variant || o.aOnly) && !o.snapshot) fail("--variant / --a-only 须与 --snapshot 同用");
  if (o.out && !o.assemble) fail("--out 须与 --assemble 同用");
  if (o.assemble && !o.out) fail("--assemble 须与 --out 同用");
  return o;
}

// ---------- 只读纪律 ----------

// 禁写区 = --root 的上一级（refined-stock 检出）。写出目标与当前目录都不得落在其中。
function readOnlyGuard(o) {
  const abs = (p) => (fs.existsSync(p) ? fs.realpathSync(p) : path.resolve(p));
  if (!fs.existsSync(o.root)) fail(`--root 不存在：${o.root}`, 2);
  const forbidden = abs(path.resolve(o.root, ".."));
  const inside = (p) => p === forbidden || p.startsWith(forbidden + path.sep);
  const targets = [o.dump, o.labels, o.out, o.oldLabels].filter(Boolean);
  for (const t of targets) {
    const real = abs(path.dirname(t));
    if (inside(real) || inside(abs(t))) fail(`写出目标落在 refined-stock 检出内（只读）：${t}`, 2);
  }
  if (inside(process.cwd())) fail(`不得在 refined-stock 检出内启动本脚本：${process.cwd()}`, 2);
}

// ---------- 语料读取 ----------

function readRuns(root) {
  return RUNS.map(([id, name]) => {
    const dir = path.join(root, name);
    const original = fs.readdirSync(dir).find((f) => /^original-.*\.md$/.test(f));
    if (!original) fail(`${name}：缺 original-<title>.md`, 2);
    const title = original.replace(/^original-(.*)\.md$/, "$1");
    const cdir = path.join(dir, "chunks");
    const chunks = fs.readdirSync(cdir)
      .map((f) => ({ f, m: f.match(/^chunk-(\d{2,3})X?-/) }))
      .filter((x) => x.m)
      .sort((a, b) => Number(a.m[1]) - Number(b.m[1]))
      .map((x) => ({ nn: Number(x.m[1]), text: fs.readFileSync(path.join(cdir, x.f), "utf-8") }));
    const translated = new Map();
    for (const c of chunks) {
      const p = path.join(dir, "translated-chunks", `translated-chunk-${p2(c.nn)}.md`);
      if (fs.existsSync(p)) translated.set(c.nn, fs.readFileSync(p, "utf-8"));
    }
    const glossaryFile = path.join(dir, `glossary-${title}.md`);
    const keepListFile = path.join(dir, `keep-list-${title}.json`);
    return {
      id, name, dir, title, chunks, translated,
      glossaryText: fs.existsSync(glossaryFile) ? fs.readFileSync(glossaryFile, "utf-8") : null,
      keepListFile: fs.existsSync(keepListFile) ? keepListFile : null,
    };
  });
}

// 夹具切法：按二级 ATX 标题（^## ）切，围栏感知（围栏内的 # 行不算标题）。第一个围栏外 ## 之前的全部内容
// （一级标题与前言）为 chunk 1，其后每个 ## 小节（连同其下子节，直到下一个围栏外的 ##）为一个 chunk。
// 为什么取二级：真实分段器（segment.mjs）的目标带是 8–15KB，二级小节最接近这个粒度；一级只有 4 段、每段近 50KB。
// 切法只影响 firstNn——候选与频次是对全部 chunk 聚合的，且切点不在围栏内，视图逐 chunk 剥离的结果与切法无关。
function splitFixture(text, level = 2) {
  const re = new RegExp(`^#{${level}}\\s`);
  const chunks = [];
  let cur = [];
  let fence = null;
  for (const line of text.split("\n")) {
    const f = line.match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      if (f && f[1][0] === fence[0] && f[1].length >= fence.length) fence = null;
    } else if (f) fence = f[1];
    else if (re.test(line) && cur.length) {
      chunks.push(cur);
      cur = [];
    }
    cur.push(line);
  }
  if (cur.length) chunks.push(cur);
  return chunks.map((ls, i) => ({ nn: i + 1, text: ls.join("\n") }));
}

function readFixture(file) {
  const text = fs.readFileSync(file, "utf-8");
  const chunks = splitFixture(text);
  const joined = chunks.map((c) => c.text).join("\n");
  if (joined !== text) fail("夹具切分后拼接与原文不等", 2);
  return {
    id: FIXTURE_ID, name: path.basename(file), dir: null, title: null, chunks, translated: new Map(),
    glossaryText: null, keepListFile: null,
    fixture: { file, bytes: Buffer.byteLength(text, "utf-8"), chunkBytes: chunks.map((c) => Buffer.byteLength(c.text, "utf-8")) },
  };
}

// ---------- 度量 ----------

const WARN_PREFIXES = ["ignored 非候选：", "登记冲突：", "多源一译：", "scoped 死条目："];

function measure(run, tb) {
  const glossary = tb.parseGlossary(run.glossaryText);
  const registry = run.keepListFile ? tb.loadRegistry(run.keepListFile) : null;
  const { candidates } = tb.extractTermCandidates(run.chunks);
  // 落位走 judgeCoverage：语境内的词级包含（TC-A-11）要读原文才判得了，单调 resolveCoverage 拿不到出现位置；
  // 旧模块（TC-A-03 起）同样有 judgeCoverage，数字与原先直调 resolveCoverage 相同
  const r3 = tb.judgeCoverage(run.chunks, glossary, registry, { minFreq: 3 });
  const r2 = tb.judgeCoverage(run.chunks, glossary, registry, { minFreq: 2 });
  const r1 = tb.judgeCoverage(run.chunks, glossary, registry, { minFreq: 1 });
  const kinds = { camel: 0, caps: 0, medial: 0 };
  for (const c of candidates) kinds[c.kind]++;
  const warnCounts = WARN_PREFIXES.map((p) => r3.warns.filter((w) => w.startsWith(p)).length);
  const m = {
    run, tb, glossary, registry, candidates, r3, r2, r1, kinds, warnCounts,
    a: r3.unresolved, // (a) 频次 ≥3 的未落位候选
    b: r2.unresolved.filter((u) => u.count === 2), // (b) 频次恰为 2 的未落位候选
    ones: r1.unresolved.filter((u) => u.count === 1), // 频次恰为 1 的未落位候选（不分类，只给 N=3 的建议当规模参照）
    objects: [], flagged: [],
  };
  if (run.translated.size) measureMix8(m, tb);
  return m;
}

// ⑧（S11 末段）。对象：不在 glossary、也不在 keep 三列表的候选（含 ignored、scoped 落位的），频次 ≥2。
// 混用 = 剥括注对与标题锚行后，英文串在部分 chunk 的译文里原样出现、在另一部分 chunk（原文有它的）里不出现，
// 或单个 chunk 里的出现次数少于原文出现次数。全部译中文（译文侧恒 0）与全部保留（两处相等）都不是混用。
// 两侧计数口径对齐（标定所定，写进文档）：都用 verify-mech 的 stripMechanical——它是"剥括注对与标题锚行"的超集
// （还剥围栏、行内代码、URL、裸域名、SVG、链接定义行、HTML 标签）；再去掉 ATX 标题行（原文标题本就该译出）；
// 整词（字母数字为边界）、单复数归一（surfaceVariants）、大小写敏感——候选的区别正在于大写，归一大小写会把
// medial 候选 Agent 与普通名词 agent 混为一谈。
const HEAD_LINE_RE = /^#{1,6}\s/;
const proseOf = (text) => stripMechanical(text).split("\n").filter((l) => !HEAD_LINE_RE.test(l)).join("\n");

function termRe(tb, term) {
  return new RegExp(`(?<![A-Za-z0-9])(?:${tb.surfaceVariants(term).map(esc).join("|")})(?![A-Za-z0-9])`, "g");
}

function measureMix8(m, tb) {
  const reg = m.registry ?? {};
  const listKeys = new Set([reg.keep, reg.properNouns, reg.abbreviations].flatMap((l) => (Array.isArray(l) ? l : [])).map(lower));
  const gVars = m.glossary.map((g) => tb.enVariants(g.en));
  // 对象按单复数归一去重：归一键（annoKey：小写去词尾 s）相同的候选（Model / Models）是同一个英文串，只算一个对象
  //（取频次高的词形；计数仍按它的 surfaceVariants）
  const byKey = new Map();
  for (const c of m.candidates) {
    const key = tb.annoKey(c.term);
    if (!byKey.has(key) || c.count > byKey.get(key).count) byKey.set(key, c);
  }
  for (const c of [...byKey.values()].sort((x, y) => (x.term < y.term ? -1 : 1))) {
    if (c.count < 2 || listKeys.has(c.term.toLowerCase()) || gVars.some((vs) => vs.includes(c.term.toLowerCase()))) continue;
    const re = termRe(tb, c.term);
    const per = [];
    for (const ch of m.run.chunks) {
      const trans = m.run.translated.get(ch.nn);
      if (trans == null) continue;
      const n = count(proseOf(ch.text), re);
      const tm = count(proseOf(trans), re);
      if (n === 0 && tm === 0) continue;
      // 译文里位于括注对内的出现次数（剥括注前的原文）：首现括注会让该 chunk 的 m < n，是量法假信号的来源
      const anno = (trans.match(/[（(][^()（）]*[)）]/g) ?? []).reduce((s, b) => s + count(b, re), 0);
      per.push({ nn: ch.nn, n, m: tm, anno });
    }
    const kept = per.filter((p) => p.m > 0);
    const short = per.filter((p) => p.n > 0 && p.m < p.n);
    const obj = { ...c, per };
    m.objects.push(obj);
    if (kept.length && short.length) {
      obj.why8 = short.some((p) => p.m === 0) ? "跨 chunk" : "单 chunk 内";
      m.flagged.push(obj);
    }
  }
}

// ---------- 出现位置（供人工分类看上下文） ----------

// 在候选视图（candidateView：正文 + 标题行）里逐处定位，给位置标签。H = 标题行；S = 行首 / 句首 / 列表标记后 /
// 单元首 / 引用首（medial 位置规则会跳过的位置）；M = 句中。行型前缀：T 表格行、Q 引用行、B 整行粗体（伪标题）。
function occurrences(run, tb, term) {
  // 词界与候选的词元边界一致：不取 GPT-5.5 里的 GPT-5（后面跟 ".数字"）、不取 Qwen3-GPT 里的 GPT（大写字母或数字后的连字符）
  const re = new RegExp(`(?<![A-Za-z0-9])(?<![A-Z0-9]-)${esc(term)}(?![A-Za-z0-9]|\\.[0-9])`, "g");
  const out = [];
  for (const c of run.chunks) {
    const v = tb.candidateView(c.text);
    const lines = [...v.headings.map((text) => ({ h: true, text })), ...v.body.split("\n").map((text) => ({ h: false, text }))];
    for (const { h, text } of lines) {
      for (const mm of text.matchAll(re)) {
        const leftT = text.slice(0, mm.index).trimEnd();
        let pos = "M";
        if (h) pos = "H";
        else if (!leftT || /[.!?…:;(\["“‘'*|>/\-—–]/.test(leftT[leftT.length - 1])) pos = "S";
        let pre = "";
        const t = text.trim();
        if (!h && t.startsWith("|")) pre += "T";
        if (!h && t.startsWith(">")) pre += "Q";
        if (!h && /^\*\*[^*]+\*\*$/.test(t)) pre += "B";
        const from = Math.max(0, mm.index - WIN);
        const ctx = text.slice(from, mm.index).replace(/\s+/g, " ").trimStart();
        const aft = text.slice(mm.index + term.length, mm.index + term.length + WIN).replace(/\s+/g, " ");
        out.push({ nn: c.nn, pos, pre, ctx: `c${p2(c.nn)}:${pre ? `[${pre}] ` : ""}${ctx}【${term}】${aft}` });
      }
    }
  }
  return out;
}

// 展示哪几处：至多 4 处——每 chunk 的第一处优先，其后补句中的
function pickOccurrences(occ) {
  const chosen = [];
  const seen = new Set();
  for (const o of occ) {
    if (!seen.has(o.nn)) { seen.add(o.nn); chosen.push(o); }
  }
  for (const o of occ) if (chosen.length < 4 && !chosen.includes(o) && o.pos === "M") chosen.push(o);
  for (const o of occ) if (chosen.length < 4 && !chosen.includes(o)) chosen.push(o);
  return chosen.slice(0, 4);
}

// 登记表里与候选"形近"的条目（小写后互为子串，长度 ≥3）：帮助辨认"已登记异形"。g = glossary，k = 三列表，i = ignored
function registryHints(m, term) {
  const t = term.toLowerCase();
  const near = (s) => {
    const l = lower(s).trim();
    return l.length >= 3 && (l.includes(t) || t.includes(l));
  };
  const hints = [];
  for (const g of m.glossary) if (near(g.en)) hints.push(`g:${g.en}`);
  const reg = m.registry ?? {};
  for (const k of ["keep", "properNouns", "abbreviations"]) for (const e of reg[k] ?? []) if (near(e)) hints.push("k:" + e);
  for (const e of reg.ignored ?? []) if (near(e.term)) hints.push("i:" + e.term);
  return hints.slice(0, 6);
}

function termLine(m, tb, u) {
  const occ = occurrences(m.run, tb, u.term);
  const tally = {};
  for (const o of occ) tally[o.pre ? `${o.pre}:${o.pos}` : o.pos] = (tally[o.pre ? `${o.pre}:${o.pos}` : o.pos] ?? 0) + 1;
  const pos = Object.entries(tally).map(([k, v]) => `${k}×${v}`).join(" ");
  const hints = registryHints(m, u.term);
  return `◆ ${u.term}｜n=${u.count}｜first=${p2(u.firstNn)}｜${u.kind}${u.why && u.why !== "未落位" ? `｜${u.why}` : ""}｜位置[${pos}]` +
    `｜共 ${occ.length} 处${hints.length ? `｜登记形近[${hints.join(" ")}]` : ""}\n` +
    pickOccurrences(occ).map((o) => `    ${o.ctx}`).join("\n");
}

// ⑧ 对象的片段：译文里保留在正文的出现、译文里位于括注内的出现（首现括注是"单 chunk 内不足"的常见来源）、
// 原文里被译走的那处所在 chunk 的出现
function mix8Line(m, tb, obj) {
  const per = obj.per.map((p) => `c${p2(p.nn)} ${p.m}/${p.n}${p.anno ? ` 括注${p.anno}` : ""}`).join(" | ");
  const re = termRe(tb, obj.term);
  const lines = [`◆ ${obj.term}｜n=${obj.count}｜${obj.kind}｜${obj.why8}｜每 chunk 译文 m / 原文 n：${per}`];
  const winAt = (text, index, len, w = 50) =>
    `${text.slice(Math.max(0, index - w), index).replace(/\s+/g, " ").trimStart()}【${text.slice(index, index + len)}】${text.slice(index + len, index + len + w).replace(/\s+/g, " ")}`;
  const win = (text, mm, w = 50) => winAt(text, mm.index, mm[0].length, w);
  let kept = 0;
  let anno = 0;
  let orig = 0;
  for (const p of obj.per) {
    if (p.m > 0 && kept < 6) {
      const t = proseOf(m.run.translated.get(p.nn));
      for (const mm of t.matchAll(re)) {
        if (kept >= 6) break;
        lines.push(`    译 c${p2(p.nn)} 正文保留: ${win(t, mm)}`);
        kept++;
      }
    }
    if (p.anno > 0 && anno < 4) {
      const raw = m.run.translated.get(p.nn);
      for (const b of raw.match(/[（(][^()（）]*[)）]/g) ?? []) {
        for (const mm of b.matchAll(re)) {
          if (anno >= 4) break;
          lines.push(`    译 c${p2(p.nn)} 括注内: ${winAt(raw, raw.indexOf(b) + mm.index, mm[0].length)}`);
          anno++;
        }
      }
    }
    if (p.n > 0 && p.m < p.n && orig < 6) {
      const t = proseOf(m.run.chunks.find((c) => c.nn === p.nn).text);
      for (const mm of t.matchAll(re)) {
        if (orig >= 6) break;
        lines.push(`    原 c${p2(p.nn)}: ${win(t, mm, 60)}`);
        orig++;
      }
    }
  }
  return lines.join("\n");
}

// ---------- 数字表 ----------

function corpusRows(M) {
  return Object.values(M).map((m) => ({
    id: m.run.id, name: m.run.name, chunks: m.run.chunks.length, cand: m.candidates.length,
    camel: m.kinds.camel, caps: m.kinds.caps, medial: m.kinds.medial,
    ex3: m.r3.examined, res3: m.r3.resolved, un3: m.a.length,
    ex2: m.r2.examined, un2: m.r2.unresolved.length, band2: m.b.length,
    w1: m.warnCounts[0], w2: m.warnCounts[1], w3: m.warnCounts[2], w4: m.warnCounts[3],
    obj8: m.run.translated.size ? m.objects.length : null, flag8: m.run.translated.size ? m.flagged.length : null,
  }));
}

const NUM_COLS = [
  ["语料", "name"], ["chunk", "chunks"], ["候选", "cand"], ["camel", "camel"], ["caps", "caps"], ["medial", "medial"],
  ["≥3 考察", "ex3"], ["落位", "res3"], ["未落位", "un3"], ["≥2 考察", "ex2"], ["≥2 未落位", "un2"], ["恰 2 未落位", "band2"],
  ["WARN ignored 非候选", "w1"], ["登记冲突", "w2"], ["多源一译", "w3"], ["scoped 死条目", "w4"],
  ["⑧ 对象", "obj8"], ["被列混用", "flag8"],
];
const SUM_KEYS = NUM_COLS.slice(1).map(([, k]) => k);

function sumRows(rows, label) {
  const o = { id: label, name: label };
  for (const k of SUM_KEYS) o[k] = rows.every((r) => r[k] != null) ? rows.reduce((s, r) => s + r[k], 0) : null;
  return o;
}

function mdTable(rows) {
  const head = `| ${NUM_COLS.map(([t]) => t).join(" | ")} |`;
  const line = `|${NUM_COLS.map(() => "---").join("|")}|`;
  return [head, line, ...rows.map((r) => `| ${NUM_COLS.map(([, k]) => r[k] == null ? "—" : r[k]).join(" | ")} |`)].join("\n");
}

function allRows(M) {
  const rows = corpusRows(M);
  const runs = rows.filter((r) => r.id !== FIXTURE_ID);
  return [...rows, sumRows(runs, "5 运行合计"), sumRows(rows, "6 语料合计")];
}

// ---------- 落盘数据（labels JSON） ----------

function readLabels(file) {
  if (!fs.existsSync(file) || fs.statSync(file).size === 0) {
    return { meta: { corpora: Object.fromEntries([...RUNS, [FIXTURE_ID, "many-01.md（夹具，按二级 ATX 标题切）"]]) }, rounds: [], labels: { terms: {}, mix8: {} } };
  }
  return JSON.parse(fs.readFileSync(file, "utf-8"));
}

function writeLabels(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n", "utf-8");
  fs.renameSync(tmp, file);
}

function snapshot(M, o) {
  const data = readLabels(o.labels);
  const prev = data.rounds[data.rounds.length - 1] ?? null;
  if (o.aOnly) data.meta.aOnly = true;
  const round = {
    round: data.rounds.length,
    note: o.note,
    variant: o.variant,
    termbaseSha: crypto.createHash("sha1").update(fs.readFileSync(o.termbase)).digest("hex").slice(0, 12),
    rows: corpusRows(M),
    a: {}, b: {}, mix8: {},
    cands: {}, // 语料 → 全部候选词（去向与边际效果两节靠它分清"被佐证淘汰"和"并入跨度"）
  };
  for (const m of Object.values(M)) {
    round.a[m.run.id] = m.a.map(({ term, count, firstNn, kind, why }) => ({ term, count, firstNn, kind, why }));
    round.b[m.run.id] = m.b.map(({ term, count, firstNn, kind, why }) => ({ term, count, firstNn, kind, why }));
    round.mix8[m.run.id] = m.flagged.map(({ term, count, kind }) => ({ term, count, kind }));
    round.cands[m.run.id] = m.candidates.map((c) => c.term);
  }
  if (prev) round.diff = diffRounds(prev, round);
  data.rounds.push(round);
  writeLabels(o.labels, data);
  console.log(`已追加第 ${round.round} 轮到 ${path.relative(process.cwd(), o.labels)}（termbase sha ${round.termbaseSha}）`);
  console.log(mdTable(allRows(M)));
  if (round.diff) console.log(renderDiff(data, round));
}

// 相对上一轮：清单 (a)∪(b)（频次 ≥2 的未落位候选）与 ⑧ 被列对象的新增 / 消失
function diffRounds(prev, cur) {
  const d = { added: {}, removed: {}, mix8Added: {}, mix8Removed: {} };
  const set = (r, id) => new Set([...(r.a[id] ?? []), ...(r.b[id] ?? [])].map((x) => x.term));
  const mix = (r, id) => new Set((r.mix8[id] ?? []).map((x) => x.term));
  for (const id of Object.keys(cur.a)) {
    const a = set(cur, id);
    const b = set(prev, id);
    d.added[id] = [...a].filter((t) => !b.has(t)).sort();
    d.removed[id] = [...b].filter((t) => !a.has(t)).sort();
    const x = mix(cur, id);
    const y = mix(prev, id);
    d.mix8Added[id] = [...x].filter((t) => !y.has(t)).sort();
    d.mix8Removed[id] = [...y].filter((t) => !x.has(t)).sort();
  }
  return d;
}

// ---------- 分类导入 ----------

const TERM_CLS = { gap: "真空档", noise: "噪声", variant: "已登记异形" };

// 噪声的主因：从理由的前缀（冒号前的部分）归类——标定步骤"先看噪声的主因、按理由归类、数出每类多少条"用。
//   frag 多词专名 / 术语的碎片（普通词成分）  pos 位置与排版泄漏（句首形态、伪标题、图表标签、表头）
//   geo 地名与族名（停用表同类项）           sym  通用符号与通用缩写（单位、货币、地区缩写、时间记号、罗马数字）
//   num  带编号的普通名词（Part 1 / Phase 3）  re   正则假信号（非 ASCII 字母截断、粘连词）
const CAUSES = { frag: "多词专名的碎片", pos: "位置与排版泄漏", geo: "地名与族名", sym: "通用符号与缩写", num: "带编号的普通名词", re: "正则假信号" };
function noiseCause(reason) {
  const head = reason.split(/[：;]/)[0];
  if (/地名|国名|首都|城市|州名|国籍|地区名/.test(head)) return "geo";
  if (/单位|货币|缩写|记号|罗马数字|化学式/.test(head)) return "sym";
  if (/编号|序号/.test(head)) return "num";
  if (/量法|排版残留|截断|粘连/.test(head)) return "re";
  if (/碎片/.test(head)) return "frag";
  return "pos";
}
const MIX_CLS = { real: "真混用", false: "非真混用" };

function importLabels(o) {
  const data = readLabels(o.labels);
  const known = { terms: {}, mix8: {} }; // id → Set(term)：各轮清单的并集
  for (const r of data.rounds) {
    for (const [id, list] of Object.entries(r.a)) for (const x of [...list, ...(r.b[id] ?? [])]) (known.terms[id] ??= new Set()).add(x.term);
    for (const [id, list] of Object.entries(r.mix8)) for (const x of list) (known.mix8[id] ??= new Set()).add(x.term);
  }
  let n = 0;
  const files = fs.readdirSync(o.importDir).filter((f) => f.endsWith(".tsv")).sort();
  if (!files.length) fail(`${o.importDir} 下没有 .tsv`);
  for (const f of files) {
    const kind = f.startsWith("mix8-") ? "mix8" : "terms";
    const bucket = kind === "mix8" ? data.labels.mix8 : data.labels.terms;
    const classes = kind === "mix8" ? MIX_CLS : TERM_CLS;
    fs.readFileSync(path.join(o.importDir, f), "utf-8").split("\n").forEach((line, i) => {
      if (!line.trim() || line.startsWith("#")) return;
      const [id, term, cls, doubt, reason, cause] = line.split("\t");
      if (!id || !term || !cls || doubt === undefined || !reason) fail(`${f}:${i + 1}：须为 5 列（语料 \t 词条 \t 分类 \t 存疑 0/1 \t 理由）`);
      if (!(cls in classes)) fail(`${f}:${i + 1}：分类须为 ${Object.keys(classes).join(" / ")}`);
      if (doubt !== "0" && doubt !== "1") fail(`${f}:${i + 1}：存疑须为 0 或 1`);
      if (!known[kind][id]?.has(term)) fail(`${f}:${i + 1}：${id} 的「${term}」不在任何一轮的清单里`);
      // 噪声的主因：第 6 列显式给出（逐条人工归因）；缺省由理由前缀推
      if (cause !== undefined && !(cause in CAUSES)) fail(`${f}:${i + 1}：主因须为 ${Object.keys(CAUSES).join(" / ")}`);
      (bucket[id] ??= {})[term] = { cls, doubt: doubt === "1", reason, ...(cls === "noise" ? { cause: cause ?? noiseCause(reason) } : {}) };
      n++;
    });
  }
  writeLabels(o.labels, data);
  console.log(`已并入 ${n} 条分类到 ${path.relative(process.cwd(), o.labels)}`);
}

// ---------- 报告 ----------

const nameOf = (id, data) => data.meta.corpora[id] ?? id;
const label = (data, id, term) => data.labels.terms[id]?.[term] ?? null;
const mixLabel = (data, id, term) => data.labels.mix8[id]?.[term] ?? null;
const clsText = (l) => (l ? `${TERM_CLS[l.cls] ?? l.cls}${l.doubt ? "（存疑）" : ""}` : "（未分类）");

function checkComplete(data, M) {
  for (const bucket of Object.values(data.labels.terms)) {
    for (const l of Object.values(bucket)) if (l.cls === "noise" && !l.cause) l.cause = noiseCause(l.reason);
  }
  const missing = [];
  const aOnly = !!data.meta.aOnly; // 只要求 (a) 清单分类齐全（频次 2 带不分类、⑧ 不分类）
  for (const r of data.rounds) {
    for (const [id, list] of Object.entries(r.a)) {
      for (const x of [...list, ...(aOnly ? [] : r.b[id] ?? [])]) if (!label(data, id, x.term)) missing.push(`${id}\t${x.term}\tterms`);
      if (!aOnly) for (const x of r.mix8[id] ?? []) if (!mixLabel(data, id, x.term)) missing.push(`${id}\t${x.term}\tmix8`);
    }
  }
  if (missing.length) {
    console.error(`❌ 有 ${missing.length} 条未分类（各轮清单的并集）——下列清单可直接补成 .tsv 的前两列：`);
    for (const x of missing) console.error(x);
    fail("分类不齐", 1);
  }
  // 文档与代码漂移：当前 termbase.mjs 的数字表须与 rounds 末轮存的一致
  const last = data.rounds[data.rounds.length - 1];
  const live = JSON.stringify(corpusRows(M));
  if (live !== JSON.stringify(last.rows)) {
    console.error("❌ 当前 termbase.mjs 的数字表与 rounds 末轮不一致（规则改了却没 --snapshot，或代码漂移）：");
    console.error(mdTable(allRows(M)));
    fail("数字漂移", 1);
  }
  console.log(`分类齐全（${data.rounds.length} 轮清单的并集）；当前代码数字表与第 ${last.round} 轮一致。`);
}

function removedNonNoise(data, round) {
  const out = [];
  const unlabeled = []; // aOnly 下频次 2 带不分类：未分类的消失项单列，不算非噪声
  if (!round.diff) return { out, unlabeled };
  for (const [id, terms] of Object.entries(round.diff.removed)) {
    for (const t of terms) {
      const l = label(data, id, t);
      if (!l) unlabeled.push(`${id}「${t}」`);
      else if (l.cls !== "noise") out.push(`${id}「${t}」→ ${clsText(l)}`);
    }
  }
  return { out, unlabeled };
}

function renderDiff(data, round) {
  const d = round.diff;
  const L = [];
  let addN = 0;
  let remN = 0;
  for (const id of Object.keys(d.added)) {
    const add = d.added[id];
    const rem = d.removed[id];
    if (!add.length && !rem.length && !d.mix8Added[id].length && !d.mix8Removed[id].length) continue;
    L.push(`- ${nameOf(id, data)}：新增 ${add.length}、消失 ${rem.length}；⑧ 新增 ${d.mix8Added[id].length}、消失 ${d.mix8Removed[id].length}`);
    for (const t of add) L.push(`    + ${t} → ${clsText(label(data, id, t))}`);
    for (const t of rem) L.push(`    − ${t} → ${clsText(label(data, id, t))}`);
    addN += add.length;
    remN += rem.length;
  }
  const { out: bad, unlabeled } = removedNonNoise(data, round);
  return [`相对上一轮：候选新增 ${addN}、消失 ${remN}（消失项里非噪声 ${bad.length} 个${bad.length ? "：\n    " + bad.join("\n    ") : ""}${unlabeled.length ? `；另有 ${unlabeled.length} 个未分类（频次 2 带不分类）` : ""}）`, ...L].join("\n");
}

function ratios(data, M, ids) {
  const o = { total: 0, gap: 0, noise: 0, variant: 0, doubt: 0, noiseDoubt: 0 };
  for (const id of ids) {
    for (const u of M[id].a) {
      const l = label(data, id, u.term);
      o.total++;
      o[l.cls]++;
      if (l.doubt) o.doubt++;
      if (l.cls === "noise" || l.doubt) o.noiseDoubt++;
    }
  }
  const pct = (a, b) => (b ? `${((100 * a) / b).toFixed(1)}%` : "—");
  return {
    ...o,
    noisePct: pct(o.noise, o.total),
    noiseDoubtPct: pct(o.noiseDoubt, o.total),
    pass: o.total === 0 || (100 * o.noise / o.total <= 30 && 100 * o.noiseDoubt / o.total <= 30),
    none: o.total === 0,
  };
}

// ---------- 生成的文档节 ----------

function genRatios(data, M) {
  const ids = Object.keys(M);
  const rows = ids.map((id) => ({ name: nameOf(id, data), ...ratios(data, M, [id]) }));
  rows.push({ name: "5 运行合计", ...ratios(data, M, ids.filter((x) => x !== FIXTURE_ID)) });
  rows.push({ name: "6 语料合计", ...ratios(data, M, ids) });
  return [
    "| 语料 | (a) 总数 | 真空档 | 噪声 | 已登记异形 | 存疑 | 噪声占比 | 噪声+存疑占比 | 过门（两口径 ≤30%） |",
    "|---|---|---|---|---|---|---|---|---|",
    ...rows.map((r) => `| ${r.name} | ${r.total} | ${r.gap} | ${r.noise} | ${r.variant} | ${r.doubt} | ${r.noise}/${r.total} = ${r.noisePct} | ${r.noiseDoubt}/${r.total} = ${r.noiseDoubtPct} | ${r.none ? "无未落位" : r.pass ? "是" : "否"} |`),
  ].join("\n");
}

function genRoundTables(data) {
  return data.rounds
    .map((r) => [`**第 ${r.round} 轮**（${r.note}；termbase sha ${r.termbaseSha}）`, "", mdTable([...r.rows, sumRows(r.rows.filter((x) => x.id !== FIXTURE_ID), "5 运行合计"), sumRows(r.rows, "6 语料合计")])])
    .join("\n\n");
}

function genDiffs(data) {
  // variant 以 x 开头的是"量过不采用"的对照轮次，不进调规则记录
  return data.rounds.filter((r) => r.diff && !(r.variant ?? "").startsWith("x")).map((r) => `**第 ${r.round} 轮 相对第 ${r.round - 1} 轮**\n\n` + renderDiff(data, r)).join("\n\n") || "（无调规则轮次）";
}

function genList(data, M, key, title) {
  const out = [];
  for (const [id, m] of Object.entries(M)) {
    out.push(`#### ${nameOf(id, data)}（${m[key].length} 条）`, "");
    out.push(`| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |`, `|---|---|---|---|---|---|`);
    for (const u of m[key]) {
      const l = label(data, id, u.term);
      if (!l && data.meta.aOnly && key === "b") continue; // 频次 2 带只列带分类的
      out.push(`| ${u.term} | ${u.count} | ${p2(u.firstNn)} | ${u.kind} | ${clsText(l)} | ${l ? l.reason : ""} |`);
    }
    out.push("");
  }
  return out.join("\n");
}

// 逐轮的噪声主因：该轮 (a) 清单里的噪声按 cause 计数（5 运行与 6 语料各一行）
function genNoiseCauses(data, M) {
  const keys = Object.keys(CAUSES);
  const line = (scope, ids, pick) => {
    const c = Object.fromEntries(keys.map((k) => [k, 0]));
    let total = 0;
    for (const id of ids) {
      for (const term of pick(id)) {
        const l = label(data, id, term);
        if (l?.cls === "noise") {
          c[l.cause ?? noiseCause(l.reason)]++;
          total++;
        }
      }
    }
    return `| ${scope} | ${total} | ${keys.map((k) => `${c[k]}`).join(" | ")} |`;
  };
  return [
    `| 范围 | 噪声合计 | ${keys.map((k) => CAUSES[k]).join(" | ")} |`,
    `|---|---|${keys.map(() => "---").join("|")}|`,
    ...data.rounds.map((r) => {
      const ids = Object.keys(r.a);
      const runs = ids.filter((x) => x !== FIXTURE_ID);
      const pick = (id) => r.a[id].map((x) => x.term);
      return [line(`第 ${r.round} 轮 5 运行`, runs, pick), line(`第 ${r.round} 轮 6 语料`, ids, pick)].join("\n");
    }),
  ].join("\n");
}

function genVariants(data, M) {
  const rows = [];
  for (const [id, m] of Object.entries(M)) {
    for (const u of data.meta.aOnly ? m.a : [...m.a, ...m.b]) {
      const l = label(data, id, u.term);
      if (l?.cls === "variant") rows.push(`| ${nameOf(id, data)} | ${u.term} | ${u.count} | ${u.kind} | ${l.reason} |`);
    }
  }
  return rows.length ? ["| 语料 | 词 | 频次 | 类别 | 理由 |", "|---|---|---|---|---|", ...rows].join("\n") : "（无）";
}

function genDoubts(data, M) {
  const rows = [];
  for (const [id, m] of Object.entries(M)) {
    for (const key of data.meta.aOnly ? ["a"] : ["a", "b"]) {
      for (const u of m[key]) {
        const l = label(data, id, u.term);
        if (l?.doubt) rows.push(`| ${nameOf(id, data)} | ${key === "a" ? "≥3" : "=2"} | ${u.term} | ${u.count} | ${clsText(l)} | ${l.reason} |`);
      }
    }
  }
  return rows.length ? ["| 语料 | 频带 | 词 | 频次 | 分类 | 理由 |", "|---|---|---|---|---|---|", ...rows].join("\n") : "（无）";
}

function genBand(data, M) {
  const rows = [];
  for (const [id, m] of Object.entries(M)) {
    for (const [band, list] of data.meta.aOnly ? [["≥3", m.a]] : [["≥3", m.a], ["=2", m.b]]) {
      const c = { total: 0, gap: 0, noise: 0, variant: 0, doubt: 0 };
      for (const u of list) {
        const l = label(data, id, u.term);
        c.total++;
        c[l.cls]++;
        if (l.doubt) c.doubt++;
      }
      rows.push(`| ${nameOf(id, data)} | ${band} | ${c.total} | ${c.gap} | ${c.noise} | ${c.variant} | ${c.doubt} | ${c.total ? ((100 * c.noise) / c.total).toFixed(1) + "%" : "—"} |`);
    }
    rows.push(`| ${nameOf(id, data)} | =1（未分类，只给规模） | ${m.ones.length} | — | — | — | — | — |`);
  }
  return ["| 语料 | 频带 | 未落位 | 真空档 | 噪声 | 已登记异形 | 存疑 | 噪声占比 |", "|---|---|---|---|---|---|---|---|", ...rows].join("\n");
}

function genMix8(data, M) {
  const out = ["| 语料 | ⑧ 对象 | 被列为混用 | 真混用 | 非真混用 | 真混用占比 |", "|---|---|---|---|---|---|"];
  let objN = 0;
  let flagN = 0;
  let realN = 0;
  for (const [id, m] of Object.entries(M)) {
    if (!m.run.translated.size) continue;
    const real = m.flagged.filter((x) => mixLabel(data, id, x.term)?.cls === "real").length;
    objN += m.objects.length;
    flagN += m.flagged.length;
    realN += real;
    out.push(`| ${nameOf(id, data)} | ${m.objects.length} | ${m.flagged.length} | ${real} | ${m.flagged.length - real} | ${m.flagged.length ? ((100 * real) / m.flagged.length).toFixed(1) + "%" : "—"} |`);
  }
  out.push(`| 5 运行合计 | ${objN} | ${flagN} | ${realN} | ${flagN - realN} | ${flagN ? ((100 * realN) / flagN).toFixed(1) + "%" : "—"} |`);
  out.push("");
  for (const [id, m] of Object.entries(M)) {
    if (!m.flagged.length) continue;
    out.push(`#### ${nameOf(id, data)}（被列 ${m.flagged.length} 条）`, "", "| 词 | 频次 | 类别 | 触发 | 每 chunk 译文 m / 原文 n | 分类 | 理由 |", "|---|---|---|---|---|---|---|");
    for (const x of m.flagged) {
      const l = mixLabel(data, id, x.term);
      out.push(`| ${x.term} | ${x.count} | ${x.kind} | ${x.why8} | ${x.per.map((p) => `c${p2(p.nn)} ${p.m}/${p.n}`).join("，")} | ${l ? MIX_CLS[l.cls] : "（未分类）"} | ${l ? l.reason : ""} |`);
    }
    out.push("");
  }
  return out.join("\n");
}

// 验收点名的 7 个词在当前规则下的状态（State-of-AI）：是否仍是未落位候选、分类与理由
function genNamed7(data, M) {
  const id = "soai";
  const m = M[id];
  const rows = ["| 词 | 频次 | 首现 chunk | 类别 | 在未落位清单 | 分类 | 理由 |", "|---|---|---|---|---|---|---|"];
  for (const term of ["Zuckerberg", "DNA", "PPO", "SaaS", "CNN", "SQL", "YAM"]) {
    const c = m.candidates.find((x) => x.term === term);
    const u = m.a.find((x) => x.term === term);
    const l = label(data, id, term);
    rows.push(`| ${term} | ${c ? c.count : "—"} | ${c ? p2(c.firstNn) : "—"} | ${c ? c.kind : "—"} | ${u ? "是" : "否"} | ${l ? clsText(l) : "（未分类）"} | ${l ? l.reason : ""} |`);
  }
  return rows.join("\n");
}

// 终稿清单里"多词专名的碎片"按整串是否已登记拆开（供用户裁定匹配口径时看工作量）
function genFrag(data, M) {
  const out = ["| 频带 | 碎片 | 条数 | 词 |", "|---|---|---|---|"];
  for (const [band, name] of [["a", "≥3"], ["b", "=2"]]) {
    const reg = [];
    const unreg = [];
    for (const [id, m] of Object.entries(M)) {
      for (const u of m[band]) {
        const l = label(data, id, u.term);
        if (l?.cls === "noise" && l.cause === "frag") (/已登记|已入 glossary|已在 keep-list/.test(l.reason) ? reg : unreg).push(u.term);
      }
    }
    out.push(`| ${name} | 理由里写明整串已登记 | ${reg.length} | ${reg.join(" ")} |`);
    out.push(`| ${name} | 整串未登记（White House、State of AI Report 一类）或登记情况混合 | ${unreg.length} | ${unreg.join(" ")} |`);
  }
  return out.join("\n");
}

// 逐轮的噪声占比（每轮的清单 × 人工分类）：逐语料与两个合计，分子为噪声、分母为该轮 (a) 清单条数
function genRoundRatios(data) {
  const ids = Object.keys(data.rounds[0].a);
  const cell = (r, list) => {
    const c = { total: 0, noise: 0, nd: 0 };
    for (const x of list) {
      const l = label(data, x.id, x.term);
      c.total++;
      if (l.cls === "noise") c.noise++;
      if (l.cls === "noise" || l.doubt) c.nd++;
    }
    return `${c.noise}/${c.total} = ${c.total ? ((100 * c.noise) / c.total).toFixed(1) : "—"}%（+存疑 ${((100 * c.nd) / c.total).toFixed(1)}%）`;
  };
  const withId = (r, id) => (r.a[id] ?? []).map((x) => ({ ...x, id }));
  const rows = ["| 语料 | " + data.rounds.map((r) => `第 ${r.round} 轮`).join(" | "), "|---|" + data.rounds.map(() => "---").join("|") + "|"];
  for (const id of ids) rows.push(`| ${nameOf(id, data)} | ` + data.rounds.map((r) => cell(r, withId(r, id))).join(" | ") + " |");
  const runs = ids.filter((x) => x !== FIXTURE_ID);
  rows.push(`| 5 运行合计 | ` + data.rounds.map((r) => cell(r, runs.flatMap((id) => withId(r, id)))).join(" | ") + " |");
  rows.push(`| 6 语料合计 | ` + data.rounds.map((r) => cell(r, ids.flatMap((id) => withId(r, id)))).join(" | ") + " |");
  return rows.join("\n");
}

// 口径敏感性：碎片的两种归法各走到头，终稿 (a) 的占比是多少（供主会话对照独立口径）
function genSensitivity(data, M) {
  const line = (name, ids) => {
    let gap = 0; let variant = 0; let frag = 0; let other = 0;
    for (const id of ids) for (const u of M[id].a) { const l = label(data, id, u.term); if (l.cls === "gap") gap++; else if (l.cls === "variant") variant++; else if (l.cause === "frag") frag++; else other++; }
    const total = gap + variant + frag + other;
    const pct = (n) => `${n}/${total} = ${((100 * n) / total).toFixed(1)}%`;
    return `| ${name} | ${total} | ${pct(frag + other)} | ${pct(frag + other + variant)} | ${pct(other)} |`;
  };
  return [
    "| 范围 | (a) 总数 | 本报告口径（普通词碎片算噪声） | 把专名碎片（已登记异形）也算作噪声 | 把普通词碎片全算作非噪声（只剩位置排版与带编号通名） |",
    "|---|---|---|---|---|",
    line("5 运行合计", Object.keys(M).filter((x) => x !== FIXTURE_ID)),
    line("6 语料合计", Object.keys(M)),
  ].join("\n");
}

// 假想分析（只给文档用，不是判定口径）：在当前规则之上若再加"左邻是大写词就跳"（L）、连同"右邻是大写词就跳"（L+Rq），
// 各轮清单里带分类的候选还剩多少、哪些非噪声词条会消失。只做减法。正则与白名单是终稿的一份拷贝（termbase.mjs 不导出它们）。
function genWhatIf(data, M) {
  const MED = /(?<![A-Za-z])[A-Z][a-z]{2,}(?![A-Za-z\u00C0-\u024F-])/g;
  const KEEP = /[A-Za-z0-9,)&+\u00B7”’@#]/;
  const prevWord = (left) => {
    let s = left;
    const m = s.match(/['’]s$/);
    if (m) s = s.slice(0, -m[0].length);
    for (let k = 0; k < 3; k++) {
      const mm = s.match(/([A-Za-z0-9][A-Za-z0-9.]*)[\s]*$/);
      if (!mm) return null;
      if (/^[\d.]+$/.test(mm[1])) {
        s = s.slice(0, mm.index);
        continue;
      }
      return mm[1];
    }
    return null;
  };
  const isCap = (w) => w != null && /^[A-Z]/.test(w);
  const occ = new Map();
  for (const [id, m] of Object.entries(M)) {
    const terms = new Set([...m.a, ...m.b].filter((x) => x.kind === "medial").map((x) => x.term));
    for (const ch of m.run.chunks) {
      const v = m.tb.candidateView(ch.text);
      for (const line of v.body.split("\n")) {
        for (const mm of line.matchAll(MED)) {
          if (!terms.has(mm[0])) continue;
          const left = line.slice(0, mm.index).trimEnd();
          if (!left || !KEEP.test(left[left.length - 1])) continue;
          (occ.get(`${id}|${mm[0]}`) ?? occ.set(`${id}|${mm[0]}`, []).get(`${id}|${mm[0]}`)).push({ line, idx: mm.index, len: mm[0].length });
        }
      }
    }
  }
  const alive = (id, x, L, Rq) =>
    x.kind !== "medial" ||
    (occ.get(`${id}|${x.term}`) ?? []).some((o) => {
      const left = o.line.slice(0, o.idx).trimEnd();
      if (left.endsWith(",")) return true;
      if (L && isCap(prevWord(left))) return false;
      if (Rq && isCap(o.line.slice(o.idx + o.len).match(/^\s*([A-Za-z0-9][A-Za-z0-9.]*)/)?.[1])) return false;
      return true;
    });
  const out = ["| 规则 | (a) 5 运行：真空档 / 已登记异形 / 噪声 = 总数 → 噪声占比 | (a) 6 语料噪声占比 | (b) 5 运行存活：真空档 / 已登记异形 / 噪声 | 会消失的非噪声词条（a；b） |", "|---|---|---|---|---|"];
  for (const [name, L, Rq] of [["终稿（第 2 轮）", false, false], ["终稿 + 左邻是大写词就跳", true, false], ["终稿 + 左邻、右邻是大写词都跳", true, true]]) {
    const runs = Object.keys(M).filter((x) => x !== FIXTURE_ID);
    const t = (band, ids) => {
      const c = { gap: 0, variant: 0, noise: 0, lost: [] };
      for (const id of ids) for (const x of M[id][band]) { const l = label(data, id, x.term); if (alive(id, x, L, Rq)) c[l.cls]++; else if (l.cls !== "noise") c.lost.push(`${id}:${x.term}`); }
      return c;
    };
    const a5 = t("a", runs); const afx = t("a", [FIXTURE_ID]); const b5 = t("b", runs);
    const n5 = a5.gap + a5.variant + a5.noise; const n6 = n5 + afx.gap + afx.variant + afx.noise;
    out.push(`| ${name} | ${a5.gap} / ${a5.variant} / ${a5.noise} = ${n5} → ${((100 * a5.noise) / n5).toFixed(1)}% | ${((100 * (a5.noise + afx.noise)) / n6).toFixed(1)}%（${a5.noise + afx.noise}/${n6}） | ${b5.gap} / ${b5.variant} / ${b5.noise} | ${[...a5.lost, ...afx.lost].join(" ") || "无"}；${b5.lost.join(" ") || "无"} |`);
  }
  return out.join("\n");
}

// 规则终稿：从 termbase.mjs 源文件逐字取（停用表、三条规则、位置规则、标题行识别）——文档与代码不靠人手抄保持一致
function genRules(o) {
  const src = fs.readFileSync(o.termbase, "utf-8");
  const block = (re) => {
    const mm = src.match(re);
    if (!mm) fail(`termbase.mjs 里找不到：${re}`, 2);
    return mm[0];
  };
  const opt = (re) => { const mm = src.match(re); return mm ? mm[0] : null; }; // 旧模块（TC-A-04）没有 TC-A-11 的节：缺了就不贴
  // 停用表块：TC-A-11 起句首功能词表（SENTENCE_FUNCTION_WORDS）定义在 STOP 之前、再展开进表——从它的注释起取才是全文；
  // 旧模块没有这段，从 "停用表" 注释起到 STOP 数组收尾。行首锚定（旧模块的 STOP 数组里另有一行缩进的同名注释，不能当起点）
  const stop = opt(/^\/\/ 句首功能词[\s\S]*?\n\]\);\n/m) ?? block(/\/\/ 停用表[\s\S]*?\n\]\);\n/);
  const rules = block(/\/\/ 三类(?:规则|形状)[\s\S]*?\nconst MEDIAL_KEEP_LEFT_RE = [^\n]+\n/); // 规则（TC-A-04）／形状（TC-A-11）
  const view = block(/\/\/ 候选视图：[\s\S]*?\nexport function candidateView\(text\) \{[\s\S]*?\n\}\n/);
  const spans = opt(/\/\/ ---------- 名字跨度（TC-A-11）[\s\S]*?\nfunction collectCandidates\(scan\) \{[\s\S]*?\n\}\n/);
  return ["```js", stop.trimEnd(), "", rules.trimEnd(), "", view.trimEnd(), ...(spans ? ["", spans.trimEnd()] : []), "```"].join("\n");
}

// S6 落位判定的终稿代码（TC-A-11）：resolveCoverage（六条落位规则，含 contained）、语境内的词级包含、judgeCoverage 的编排。
// 旧模块没有"语境内的词级包含"一节 → null（模板里占位写明）。
function genS6Rules(o) {
  const src = fs.readFileSync(o.termbase, "utf-8");
  const opt = (re) => { const mm = src.match(re); return mm ? mm[0] : null; };
  const coverage = opt(/\/\/ 落位判定（S6；纯函数）。[\s\S]*?\n  return \{ unresolved, warns, examined, resolved \};\n\}\n/);
  const contained = opt(/\/\/ ---------- 语境内的词级包含（TC-A-11） ----------[\s\S]*?\nfunction containedTerms\([\s\S]*?\n\}\n/);
  const orchestration = opt(/\/\/ 覆盖判定的编排：[\s\S]*?\nexport function judgeCoverage\([\s\S]*?\n\}\n/);
  if (!coverage || !orchestration) fail(`termbase.mjs 里找不到 S6 的落位判定 / judgeCoverage`, 2);
  if (!contained) return "（这份 termbase.mjs 没有语境内的词级包含一节——TC-A-04 的旧模块）";
  return ["```js", coverage.trimEnd(), "", contained.trimEnd(), "", orchestration.trimEnd(), "```"].join("\n");
}

function genAnomalies(M) {
  const out = [];
  for (const m of Object.values(M)) {
    const run = m.run;
    if (!run.dir) {
      out.push(`- ${run.name}：${run.chunks.length} 个 chunk（按二级 ATX 标题切，围栏感知）；逐 chunk 字节 ${run.fixture.chunkBytes.join(" / ")}；无术语表、无 keep-list、无译文（全部候选都是未落位，⑧ 不适用）。`);
      continue;
    }
    const extra = fs.readdirSync(run.dir).filter((f) => /^(glossary|keep-list)[.-]/.test(f) && f !== `glossary-${run.title}.md` && f !== `keep-list-${run.title}.json`);
    const missT = run.chunks.filter((c) => !run.translated.has(c.nn)).map((c) => c.nn);
    const notes = [];
    if (!run.glossaryText) notes.push("缺 glossary");
    if (!run.keepListFile) notes.push("缺 keep-list（按空表）");
    // keep-list 的键：真实运行里没有哪一个带 ignored；ccr 只有 keep 一个键（专名也放在 keep 里）
    const rawKeys = run.keepListFile ? Object.keys(JSON.parse(fs.readFileSync(run.keepListFile, "utf-8"))) : [];
    if (extra.length) notes.push(`目录里另有 ${extra.join("、")}（未读，按 original-<title>.md 定位的规范文件名为准）`);
    if (missT.length) notes.push(`缺译文的 chunk：${missT.join("、")}`);
    out.push(`- ${run.name}：chunk ${run.chunks.length}、已译 ${run.translated.size}；glossary ${m.glossary.length} 条；${run.keepListFile ? `keep-list 存在（键：${rawKeys.join(" / ") || "无"}）` : "无 keep-list"}${notes.length ? "；" + notes.join("；") : ""}。`);
  }
  return out.join("\n");
}

// ---------- TC-A-11 的生成节（名字跨度 / 语境内包含 / 小写佐证） ----------

// 两个变体的关卡数字（逐轮；数字取自各轮存下的清单 × 人工分类）：变体、候选数、(a) 的分类构成与噪声占比、是否过门。
// 过门口径同 ratios：噪声占比与"噪声 + 存疑"占比在 5 运行、6 语料两个口径下都 ≤30%。
function genVariantSummary(data) {
  const cell = (list) => {
    const c = { total: 0, noise: 0, variant: 0, gap: 0, doubt: 0 };
    for (const x of list) {
      const l = label(data, x.id, x.term);
      c.total++;
      c[l.cls]++;
      if (l.doubt) c.doubt++;
    }
    const pct = (n) => (c.total ? `${n}/${c.total} = ${((100 * n) / c.total).toFixed(1)}%` : "—");
    return { ...c, noisePct: pct(c.noise), ndPct: pct(c.noise + c.doubt), pass: c.total === 0 || (100 * c.noise / c.total <= 30 && 100 * (c.noise + c.doubt) / c.total <= 30) };
  };
  const withId = (r, id) => (r.a[id] ?? []).map((x) => ({ ...x, id }));
  const VAR = { A: "不含小写佐证", B: "含小写佐证", xB: "对照（量过不采用）" };
  const shape = (c) => `${c.gap} / ${c.variant} / ${c.noise} = ${c.total}`;
  const rows = [
    "| 标签轮次 | 变体 | 候选（5 运行） | (a) 5 运行：真空档 / 已登记异形 / 噪声 = 总数 | 噪声占比 | 噪声+存疑占比 | (a) 6 语料：真空档 / 已登记异形 / 噪声 = 总数 | 噪声占比 | 噪声+存疑占比 | 过门（两口径都 ≤30%） |",
    "|---|---|---|---|---|---|---|---|---|---|",
  ];
  for (const r of data.rounds) {
    const ids = Object.keys(r.a);
    const a5 = cell(ids.filter((x) => x !== FIXTURE_ID).flatMap((id) => withId(r, id)));
    const a6 = cell(ids.flatMap((id) => withId(r, id)));
    const cand = r.rows.filter((x) => x.id !== FIXTURE_ID).reduce((s, x) => s + x.cand, 0);
    rows.push(
      `| 第 ${r.round} 轮 | ${VAR[r.variant] ?? r.variant ?? "—"} | ${cand} | ${shape(a5)} | ${a5.noisePct} | ${a5.ndPct} | ${shape(a6)} | ${a6.noisePct} | ${a6.ndPct} | ${a5.pass && a6.pass ? "是" : "否"} |`
    );
  }
  return rows.join("\n");
}

// 同一变体相邻两轮的候选差（第 0 轮 → 第 2 轮、第 1 轮 → 第 3 轮：三处语法修订；第 3 轮 → 第 5 轮：停用表补两条多词地名）。
// 量过不采用的对照轮（variant 以 x 开头）不配对。清单 (a)(b) 的增减一并列出。
function genRevisionDiffs(data) {
  const out = [];
  data.rounds.forEach((r, i) => {
    if (!r.variant || r.variant.startsWith("x")) return;
    let j = -1;
    for (let k = i - 1; k >= 0; k--) if (data.rounds[k].variant === r.variant) { j = k; break; }
    if (j < 0 || !r.cands) return;
    const p = data.rounds[j];
    out.push(`**第 ${p.round} 轮 → 第 ${r.round} 轮（同为${r.variant === "A" ? "不含" : "含"}小写佐证）**`, "");
    out.push("| 语料 | 候选新增 | 新增的候选 | 候选消失 | 消失的候选 | (a)(b) 清单的增减 |", "|---|---|---|---|---|---|");
    for (const id of Object.keys(r.cands)) {
      const cur = r.cands[id];
      const prev = p.cands?.[id] ?? [];
      const add = cur.filter((t) => !prev.includes(t));
      const rem = prev.filter((t) => !cur.includes(t));
      const list = (x) => new Set([...(x.a[id] ?? []), ...(x.b[id] ?? [])].map((y) => y.term));
      const now = list(r);
      const before = list(p);
      const lt = [
        ...( [...now].some((t) => !before.has(t)) ? [`+${[...now].filter((t) => !before.has(t)).join(" ")}`] : []),
        ...( [...before].some((t) => !now.has(t)) ? [`−${[...before].filter((t) => !now.has(t)).join(" ")}`] : []),
      ].join("  ") || "无";
      out.push(`| ${nameOf(id, data)} | ${add.length} | ${add.join(" ") || "—"} | ${rem.length} | ${rem.join(" ") || "—"} | ${lt} |`);
    }
    out.push("");
  });
  return out.join("\n");
}

// 语境内包含的规模（当前模块）：同一批候选分别用 resolveCoverage（只看登记表的整串规则）与 judgeCoverage（多一条
// 语境内包含）判，落位数的差就是靠语境内包含落位的条数（频次 ≥3 与 ≥2 两档）；末列列出这些候选（≥2 档）。
function genContainment(M) {
  const keys = Object.keys(M);
  const rows = keys.map((id) => {
    const m = M[id];
    const cells = [];
    let via = [];
    for (const [minFreq, full] of [[3, m.r3], [2, m.r2]]) {
      const unresolvedExact = m.tb.resolveCoverage(m.candidates, m.glossary, m.registry, { minFreq }).unresolved.map((u) => u.term);
      const exactResolved = full.examined - unresolvedExact.length; // 整串规则下的落位数 = 考察数 − 整串规则下的未落位数
      cells.push(full.examined, exactResolved, full.resolved - exactResolved, full.unresolved.length);
      if (minFreq === 2) via = m.candidates.filter((c) => c.count >= minFreq && unresolvedExact.includes(c.term) && !full.unresolved.some((u) => u.term === c.term));
    }
    return { name: m.run.name, fixture: id === FIXTURE_ID, cells, via };
  });
  const viaText = (list) => list.flatMap((r) => r.via.map((c) => `${c.term}（${c.count}）`)).join(" ") || "—";
  const sum = (list, name) => `| ${name} | ${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => list.reduce((s, r) => s + r.cells[k], 0)).join(" | ")} | ${viaText(list)} |`;
  return [
    "| 语料 | ≥3 考察 | 整串规则落位 | 语境内包含落位 | 未落位 | ≥2 考察 | 整串规则落位 | 语境内包含落位 | 未落位 | 靠语境内包含落位的候选（≥2，附频次） |",
    "|---|---|---|---|---|---|---|---|---|---|",
    ...rows.map((r) => `| ${r.name} | ${r.cells.join(" | ")} | ${viaText([r])} |`),
    sum(rows.filter((r) => !r.fixture), "5 运行合计"),
    sum(rows, "6 语料合计"),
  ].join("\n");
}

// 候选的构成与关卡数字（当前模块）：全部候选里多词跨度、带数字词元的跨度、带连字符的跨度各多少
function genSpanStats(M) {
  const keys = Object.keys(M);
  const rows = keys.map((id) => {
    const m = M[id];
    return {
      name: m.run.name, cand: m.candidates.length,
      multi: m.candidates.filter((c) => / /.test(c.term)).length,
      num: m.candidates.filter((c) => / [0-9]/.test(c.term)).length,
      hyph: m.candidates.filter((c) => /-/.test(c.term)).length,
      ex3: m.r3.examined, res3: m.r3.resolved, un3: m.a.length, band2: m.b.length,
    };
  });
  const sum = (ids, name) => {
    const o = { name };
    for (const k of ["cand", "multi", "num", "hyph", "ex3", "res3", "un3", "band2"]) o[k] = ids.reduce((n, i) => n + rows[i][k], 0);
    return o;
  };
  const all = [...rows, sum(keys.filter((x) => x !== FIXTURE_ID).map((x) => keys.indexOf(x)), "5 运行合计"), sum(keys.map((_, i) => i), "6 语料合计")];
  return [
    "| 语料 | 候选 | 多词跨度 | 其中带数字词元 | 其中带连字符 | ≥3 考察 | 落位 | 未落位 | 恰 2 未落位 |",
    "|---|---|---|---|---|---|---|---|---|",
    ...all.map((r) => `| ${r.name} | ${r.cand} | ${r.multi} | ${r.num} | ${r.hyph} | ${r.ex3} | ${r.res3} | ${r.un3} | ${r.band2} |`),
  ].join("\n");
}

// 既有真空档的去向：旧标签文件（--old-labels）末轮清单里标成真空档的词，在当前规则下怎么了——仍是未落位 /
// 降频出关 / 已落位 / 被小写佐证淘汰 / 并入了哪个多词跨度。任务卡要求逐条有交代，不许静默消失。
// 汇总行按"5 运行 / 夹具"分开计——任务卡的条数（≥3 带 17 条、=2 带 23 条）是 5 运行的口径。
function genOldGaps(data, M, old) {
  if (!old) return "（缺旧标签文件：--old-labels）";
  const last = old.rounds[old.rounds.length - 1];
  const noEv = data.rounds.filter((r) => r.variant === "A"); // 不含小写佐证的对照轮次
  const whole = (t) => new RegExp(`(?<![A-Za-z0-9])${esc(t)}(?![A-Za-z0-9])`);
  const exact = (m, t) =>
    m.glossary.some((g) => m.tb.enVariants(g.en).includes(lower(t))) ||
    [m.registry?.keep, m.registry?.properNouns, m.registry?.abbreviations].some((l) => Array.isArray(l) && l.map(lower).includes(lower(t))) ||
    Object.hasOwn(m.registry?.scoped ?? {}, t);
  const state = (m, x) =>
    m.a.some((u) => u.term === x.term) ? "≥3 未落位" : m.b.some((u) => u.term === x.term) ? "=2 未落位" : m.ones.some((u) => u.term === x.term) ? "频次 1，未落位" : "已落位";
  // → [去向类别, 文案]。类别供汇总计数。
  const fate = (id, t, oldCount) => {
    const m = M[id];
    const u3 = m.a.find((u) => u.term === t);
    if (u3) return ["still", `仍是 ≥3 带未落位（频次 ${oldCount} → ${u3.count}）`];
    const u2 = m.b.find((u) => u.term === t);
    if (u2) return ["band2", oldCount === 2 ? "仍在频次 2 带，未落位（频次不变）" : `降到频次 2 带，未落位（频次 ${oldCount} → 2）`];
    if (m.ones.some((u) => u.term === t)) return ["band1", "降到频次 1，未落位（候选件照列，不进关卡）"];
    const c = m.candidates.find((x) => x.term === t);
    if (c) return ["resolved", `已落位（${exact(m, t) ? "整串相等" : "语境内包含"}）`];
    const rA = [...noEv].reverse().find((r) => r.cands?.[id]?.includes(t));
    if (rA) return ["killed", `**被小写佐证淘汰**（不含佐证的第 ${rA.round} 轮里仍是候选）`];
    const spans = m.candidates.filter((x) => x.term !== t && whole(t).test(x.term));
    return ["merged", spans.length ? "不再是候选：出现全部并入了多词跨度（见右列）" : "不再是候选（没过位置规则，或只在标题行出现）"];
  };
  const NAME = { still: "仍是 ≥3 带未落位", band2: "降到 / 留在频次 2 带", band1: "降到频次 1", resolved: "已落位", killed: "被小写佐证淘汰", merged: "不再是候选（并入跨度或没过位置规则）" };
  const tallyText = (tally) => Object.keys(NAME).filter((k) => tally[k]).map((k) => `${NAME[k]} ${tally[k]}`).join("，");
  const out = [];
  for (const [band, title] of [["a", "≥3"], ["b", "=2"]]) {
    const rows = [];
    const tally = { runs: {}, fx: {} };
    let nRuns = 0;
    let nFx = 0;
    for (const [id, list] of Object.entries(last[band])) {
      const m = M[id];
      if (!m) continue;
      for (const x of list) {
        const l = old.labels.terms[id]?.[x.term];
        if (l?.cls !== "gap") continue;
        const [kind, text] = fate(id, x.term, x.count);
        const scope = id === FIXTURE_ID ? "fx" : "runs";
        if (scope === "fx") nFx++; else nRuns++;
        tally[scope][kind] = (tally[scope][kind] ?? 0) + 1;
        const spans = m.candidates.filter((c) => c.term !== x.term && whole(x.term).test(c.term)).map((c) => `${c.term}（${c.count}，${state(m, c)}）`);
        rows.push(`| ${nameOf(id, data)} | ${x.term} | ${x.count} | ${l.reason} | ${text} | ${spans.join("；") || "—"} |`);
      }
    }
    out.push(`**旧终稿${title}带的真空档（${rows.length} 条 = 5 运行 ${nRuns} + 夹具 ${nFx}）**`, "");
    out.push(`- 5 运行 ${nRuns} 条：${tallyText(tally.runs) || "无"}`);
    out.push(`- 夹具 ${nFx} 条：${tallyText(tally.fx) || "无"}`, "");
    out.push("| 语料 | 词 | 旧频次 | 旧理由 | 新设计下的去向 | 含它的多词跨度（频次，状态） |", "|---|---|---|---|---|---|", ...rows, "");
  }
  return out.join("\n");
}

// 小写佐证的边际效果：每一对"不含佐证（--variant A）→ 含佐证（--variant B）"的轮次对照（B 轮与它之前最近的 A 轮配对）。
// (a) 清单里不含佐证时的每一条，含佐证之后怎么了；被淘汰的按人工分类计数并逐条列出。只做减法的规则，新增恒为 0。
function genEvidence(data) {
  const out = [];
  data.rounds.forEach((rB, i) => {
    if (rB.variant !== "B") return;
    let j = -1;
    for (let k = i - 1; k >= 0; k--) if (data.rounds[k].variant === "A") { j = k; break; }
    if (j < 0) return;
    const rA = data.rounds[j];
    if (rB.round !== data.rounds.length - 1 && rA.round !== 0) return; // 只贴两对：第 0 轮的对照，与终稿的那一对（中间的同语法配对重复）
    // 终稿那一对标的是末轮；末轮与夹在中间的同变体轮次（停用表补条之前的那一轮）逐条相同时注明——那一对等价于
    // "对照轮 → 中间轮"，读的人按哪个轮次对账都是同一份数
    const key = (r) => JSON.stringify([r.a, r.b, r.cands ?? null]);
    const twin = data.rounds.filter((x, k) => k > j && k < i && x.variant === "B" && key(x) === key(rB)).pop();
    out.push(
      `**第 ${rA.round} 轮（不含佐证）→ 第 ${rB.round} 轮（含佐证）**${
        twin ? `（第 ${rB.round} 轮与第 ${twin.round} 轮的候选、(a)(b) 清单逐条相同——这一对也就是第 ${rA.round} 轮 → 第 ${twin.round} 轮）` : ""
      }`,
      ""
    );
    out.push("| 语料 | (a) 条数：不含 → 含 | (a) 被佐证淘汰：噪声 / 已登记异形 / 真空档 / 未分类 | (b) 带被淘汰 |", "|---|---|---|---|");
    const detail = [];
    for (const id of Object.keys(rB.a)) {
      const inB = new Set(rB.cands?.[id] ?? []);
      const aB = new Set((rB.a[id] ?? []).map((x) => x.term));
      const bB = new Set((rB.b[id] ?? []).map((x) => x.term));
      const c = { noise: [], variant: [], gap: [], none: [] };
      const stay = [];
      for (const x of rA.a[id] ?? []) {
        const t = x.term;
        if (aB.has(t)) { stay.push(`${t}（仍是未落位）`); continue; }
        if (bB.has(t)) { stay.push(`${t}（降到频次 2 带）`); continue; }
        if (inB.has(t)) { stay.push(`${t}（含佐证时仍列在候选件里）`); continue; }
        const l = label(data, id, t);
        (l ? c[l.cls] : c.none).push(l && l.doubt ? `${t}（存疑）` : t);
      }
      const bKilled = (rA.b[id] ?? []).filter((x) => !inB.has(x.term) && !aB.has(x.term));
      const bNamed = bKilled.filter((x) => label(data, id, x.term)).map((x) => { const l = label(data, id, x.term); return `${x.term}（${TERM_CLS[l.cls]}${l.doubt ? "，存疑" : ""}）`; });
      out.push(`| ${nameOf(id, data)} | ${(rA.a[id] ?? []).length} → ${(rB.a[id] ?? []).length} | ${c.noise.length} / ${c.variant.length} / ${c.gap.length} / ${c.none.length} | ${bKilled.length} |`);
      const parts = [];
      if (c.noise.length) parts.push(`噪声 ${c.noise.length}：${c.noise.join("、")}`);
      if (c.variant.length) parts.push(`已登记异形 ${c.variant.length}：${c.variant.join("、")}`);
      if (c.gap.length) parts.push(`真空档 ${c.gap.length}：${c.gap.join("、")}`);
      if (c.none.length) parts.push(`未分类 ${c.none.length}：${c.none.join("、")}`);
      if (bNamed.length) parts.push(`(b) 带被淘汰且有分类的：${bNamed.join("、")}`);
      if (stay.length) parts.push(`不受影响：${stay.join("、")}`);
      detail.push(`- ${nameOf(id, data)}：${parts.join("；")}`);
    }
    out.push("", ...detail, "");
  });
  return out.length ? out.join("\n") : "（没有配对的 A / B 轮次）";
}

// ---------- 主流程 ----------

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help) {
    console.log(HELP);
    return;
  }
  readOnlyGuard(o);
  for (const p of [o.termbase, o.fixture]) if (!fs.existsSync(p)) fail(`文件不存在：${p}`, 2);
  const tb = await import(pathToFileURL(o.termbase).href);
  const M = {};
  for (const run of [...readRuns(o.root), readFixture(o.fixture)]) M[run.id] = measure(run, tb);

  if (o.dump) {
    fs.mkdirSync(o.dump, { recursive: true });
    for (const [id, m] of Object.entries(M)) {
      const head = `# ${m.run.name}｜${id}\n`;
      fs.writeFileSync(path.join(o.dump, `a-${id}.txt`), head + m.a.map((u) => termLine(m, tb, u)).join("\n") + "\n");
      fs.writeFileSync(path.join(o.dump, `b-${id}.txt`), head + m.b.map((u) => termLine(m, tb, u)).join("\n") + "\n");
      if (m.run.translated.size) {
        const all = m.objects.map((x) => `${x.term} n=${x.count} ${x.kind}｜${x.per.map((p) => `c${p2(p.nn)} ${p.m}/${p.n}`).join(" ")}`);
        fs.writeFileSync(path.join(o.dump, `mix8-${id}.txt`), head + `## 被列为混用（须分类）\n` + m.flagged.map((x) => mix8Line(m, tb, x)).join("\n") + `\n\n## 全部对象（仅供查阅）\n` + all.join("\n") + "\n");
      }
    }
    console.log(`待分类清单已写入 ${o.dump}：` + Object.values(M).map((m) => `${m.run.id} a${m.a.length}/b${m.b.length}${m.run.translated.size ? `/⑧${m.flagged.length}` : ""}`).join(" "));
    return;
  }
  if (o.labels && o.importDir) return importLabels(o);
  if (o.labels && o.snapshot) return snapshot(M, o);
  if (o.labels) {
    const data = readLabels(o.labels);
    if (!data.rounds.length) fail(`${o.labels} 里没有 rounds——先 --snapshot`);
    checkComplete(data, M);
    const oldLabelsFile = o.oldLabels ?? path.join(HERE, "calibration-TC-A.labels.json");
    const old = fs.existsSync(oldLabelsFile) ? JSON.parse(fs.readFileSync(oldLabelsFile, "utf-8")) : null;
    console.log("\n## 分类与占比\n" + genRatios(data, M));
    console.log("\n## 分频带\n" + genBand(data, M));
    console.log("\n## 已登记异形\n" + genVariants(data, M));
    console.log("\n## 存疑项\n" + genDoubts(data, M));
    console.log("\n## ⑧\n" + genMix8(data, M));
    console.log("\n## 调规则记录\n" + genDiffs(data));
    console.log("\n## 噪声主因\n" + genNoiseCauses(data, M));
    console.log("\n## 点名 7 词\n" + genNamed7(data, M));
    if (!data.meta.aOnly) {
      // 这两节是 TC-A-04 的专用分析（单词候选的碎片拆分、"左邻 / 右邻是大写词就跳"的假想规则），依赖频次 2 带的分类
      console.log("\n## 碎片拆分\n" + genFrag(data, M));
      console.log("\n## 假想分析\n" + genWhatIf(data, M));
    }
    console.log("\n## 候选的构成（TC-A-11）\n" + genSpanStats(M));
    console.log("\n## 既有真空档的去向\n" + genOldGaps(data, M, old));
    console.log("\n## 小写佐证的边际效果\n" + genEvidence(data));
    console.log("\n## 目录与数据\n" + genAnomalies(M));
    if (o.assemble) {
      const gen = {
        "rounds-table": genRoundTables(data),
        "final-table": mdTable(allRows(M)),
        ratios: genRatios(data, M),
        diff: genDiffs(data),
        "noise-causes": genNoiseCauses(data, M),
        "a-list": genList(data, M, "a"),
        "b-list": genList(data, M, "b"),
        variants: genVariants(data, M),
        doubts: genDoubts(data, M),
        band: genBand(data, M),
        mix8: genMix8(data, M),
        named7: genNamed7(data, M),
        "round-ratios": genRoundRatios(data),
        // TC-A-04 专用的三节依赖频次 2 带的分类；aOnly 的标签文件没有，占位
        sensitivity: data.meta.aOnly ? "（TC-A-04 专用节，本卡不用）" : genSensitivity(data, M),
        frag: data.meta.aOnly ? "（TC-A-04 专用节，本卡不用）" : genFrag(data, M),
        whatif: data.meta.aOnly ? "（TC-A-04 专用节，本卡不用）" : genWhatIf(data, M),
        rules: genRules(o),
        "s6-rules": genS6Rules(o),
        "variant-summary": genVariantSummary(data),
        "revision-diffs": genRevisionDiffs(data),
        containment: genContainment(M),
        anomalies: genAnomalies(M),
        "span-stats": genSpanStats(M),
        "old-gaps": genOldGaps(data, M, old),
        evidence: genEvidence(data),
        "stop-size": `停用表 ${M[Object.keys(M)[0]].tb.STOP.size} 条`,
      };
      const tpl = fs.readFileSync(o.assemble, "utf-8");
      const missing = [...tpl.matchAll(/\{\{gen:([a-z0-9-]+)\}\}/g)].map((x) => x[1]).filter((k) => !(k in gen));
      if (missing.length) fail(`模板里的占位符没有对应的节：${missing.join("、")}`);
      fs.mkdirSync(path.dirname(o.out), { recursive: true });
      fs.writeFileSync(o.out, tpl.replace(/\{\{gen:([a-z0-9-]+)\}\}/g, (_, k) => gen[k]), "utf-8");
      console.log(`\n文档已生成：${o.out}`);
    }
    return;
  }
  console.log(mdTable(allRows(M)));
}

main().catch((e) => fail(e.stack ?? String(e.message), 2));
