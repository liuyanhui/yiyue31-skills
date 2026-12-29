// handoff.mjs — xl-translator 交接包机器件生成器（DESIGN §2 Step 3 + §5.1；M3 前置④落点裁决）
//
// 落点分工（2026-09-01 裁决：机械归脚本、判断归主 agent）：
//   机器件（本脚本，幂等可重生成）：
//     handoff/projection-chunk-<NN>.md — 既定译法投影（R8-b）：glossary 条目 × 该 chunk 原文
//       扫描（大小写/单复数归一）取出现的条目子集；verify-mech R8-c 术语兑现硬判消费。
//       格式冻结：每行 `English :: 中文 [| 别名]`，`#` 注释行与空行忽略（与精选表同解析法）；
//       条目有义项（glossary 第三列，S15）时紧跟一行 `# 语境：<义项 ≤120 字符>`——属注释，R8-c 不读。
//     handoff/context-chunk-<NN>.md — 串行增强段：N-1 邻 chunk **最新机械校验 passed** 译文
//       末段 300-500 字 + sha 锚（源译文变更即重生成——与 status.mjs handoffStale 同语义）。
//     handoff/style-card-proj.md — 风格卡投影（S3 §3 注）：工作目录 style-card.md 的确定性蒸馏
//       （全标题逐字 + 每节首条规则主干，恒 ≤2,000B；超预算自末节弃内容 + 尾行截断披露 + 源卡 sha 锚）。
//       消费口径：审校单元包附件自此用本投影（≤2KB），卡**全文仅进主上下文**（§5 红线：卡
//       7,036B 全文进每包属超红线）；缺卡 WARN 不阻断（Step 2 应产卡）。
//   判断件（主 agent 组装，本脚本不碰）：handoff/chunk-<NN>.md（②"留下了什么"④贯穿台账
//     ⑤文风卡引用）与 map.md。标题条目/反复用语并入投影待 map.md 格式冻结（M3 标定观察）。
//
// [KEEP] 条目不进投影——keep-list 硬判（verify ⑷）已逐项管原样保留，重复判必误伤。
// 中文值含 "/"（种子拷贝遗留的双写法）自动拆为别名——R8-c 按别名放宽（2026-08-31 裁决）。
//
// 确定性：产物无时间戳（sha 锚是内容派生）；同输入重跑字节相同（M5 同款纪律）。
//
// CLI: node handoff.mjs <workdir> [--nn N] [--json]
//   --nn   只生成该 chunk（缺省 = manifest 全部 chunk 的机器件）
// 退出码: 0 成功 / 1 用法错 / 2 工作目录异常（无 original/manifest/译文目录按需判）

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { scanWorkdir } from "./status.mjs";
import { symlinkCliGuard } from "./cli-guard.mjs";
import { parseGlossary, parseGlossaryContexts, enVariants, findGlossaryFile, FENCE_BACKTICK_RE, FENCE_TILDE_RE } from "./termbase.mjs";

const sha12 = (s) => crypto.createHash("sha1").update(s, "utf-8").digest("hex").slice(0, 12);
const nn2 = (n) => String(n).padStart(2, "0");

// ---------- glossary 解析：已迁入 termbase.mjs（单一事实源，表头结构化识别）；此处再导出，既有 import 路径不动 ----------

export { parseGlossary, enVariants };

// ---------- 投影（纯函数） ----------

// 条目在该 chunk 原文出现（词边界匹配任一变体，大小写不敏感——"agent" 不误中 "agentic"）→ 收入投影
// 围栏代码块整体豁免（2026-09-04 M3 实证）：块内英文按 keep-list 原样保留不翻译，只在围栏内出现的
// 术语不构成"本 chunk 须兑现"项——否则 R8-c 要求一个仅存在于代码块的术语在中文散文出现（假阳性打回）
// 两种围栏（``` 与 ~~~）都认，正则取 S32 共用件的两条常量、不留第二份（S38.3；TC-E-08）——以前这里自带一条只认 ``` 的，
// 用 ~~~ 围住的代码块里的词会进投影匹配（HANDOFF backlog #21）。
// B2 最长匹配优先（2026-09-14 M3 回写）：短词条的全部出现都被同块匹配的长词条覆盖时，
// 短词条被长者吸收（不进投影）——防 "policy→政策" 在 "network policy（网络策略）" 处假阳性
export function projectionFor(glossary, chunkText) {
  const lower = String(chunkText ?? "").replace(FENCE_BACKTICK_RE, " ").replace(FENCE_TILDE_RE, " ").toLowerCase();
  const matches = glossary
    .filter((g) => enVariants(g.en).some((v) => new RegExp(`(^|[^a-z0-9])${escapeRe(v)}([^a-z0-9]|$)`, "i").test(lower)))
    .map((g) => ({ en: g.en, zh: g.zh, aliases: g.aliases }));
  return matches.filter((short) => {
    for (const long of matches) {
      if (long.en === short.en) continue;
      const longEn = long.en.toLowerCase();
      const shortEn = short.en.toLowerCase();
      if (!longEn.includes(shortEn)) continue;
      // 删去长词条所有出现后，短词条不再独立出现 → 被完全吸收
      const without = lower.split(longEn).join(" ");
      if (!new RegExp(`(^|[^a-z0-9])${escapeRe(shortEn)}([^a-z0-9]|$)`, "i").test(without)) return false;
    }
    return true;
  });
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// 义项裁剪（S15）：折叠空白并去首尾；超 120 个字符截到 119 加 `…`（按字符串长度计，与既有截断同口径）。
// 为什么折叠与去首尾都先于截断：截断点要按译者在投影里实际看到的那个串算——先截后折，行会短一截或把空白算进 120。
function clip(s) {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length > 120 ? t.slice(0, 119) + "…" : t;
}

export function renderProjection(entries, { glossarySha, chunkSha, nn, contexts = null }) {
  const head = [
    "# 机器生成（handoff.mjs）——勿手改；重跑覆盖",
    `# 源锚：glossary sha ${glossarySha} × chunk ${nn2(nn)} 原文 sha ${chunkSha}`,
  ];
  // 冻结格式 `English :: 中文 [| 别名]`（verify-mech parseProjection 按 `::` 切前缀、`|` 拆别名）；
  // 别名若用 `::` 连接会被解析方并入 zh 串（2026-09-04 M3 实证：首条多别条目 steering 触发）
  // 义项行（S15）：条目有义项时紧跟 `# 语境：…` 一行——把词义带到译者手里；parseProjection 当注释忽略，R8-c 输入不变。
  // contexts 为 null 或取不到时不出这一行，输出与不带义项时逐字节相同（既有调用不传 contexts 就不受影响）。
  const lines = entries.flatMap((e) => {
    const line = [e.en, [e.zh, ...e.aliases].join(" | ")].join(" :: ");
    const raw = contexts?.get?.(e.en);
    const ctx = raw ? clip(raw) : "";
    return ctx ? [line, `# 语境：${ctx}`] : [line];
  });
  return [...head, ...lines, ""].join("\n");
}

// ---------- 串行增强段（纯函数） ----------

// 译文末段 300-500 字：按段落从尾部回取，凑满 ~300 即止、不超 ~500（超则截前段首）
export function tailSegment(text, max = 500, min = 300) {
  const paras = String(text ?? "").trim().split(/\n{2,}/).filter((p) => p.trim());
  const picked = [];
  let len = 0;
  for (let i = paras.length - 1; i >= 0 && len < min; i--) {
    picked.unshift(paras[i].trim());
    len += paras[i].trim().length;
    if (len > max) break;
  }
  let s = picked.join("\n\n");
  if (s.length > max) s = "…" + s.slice(s.length - max);
  return s;
}

export function renderContext({ nn, prev, prevSha, segment, fresh }) {
  const L = ["# 机器生成（handoff.mjs）——勿手改；重跑覆盖（串行增强段）"];
  if (prev == null) {
    L.push("", `chunk ${nn2(nn)} 无前邻（首 chunk）——串行增强段缺省，正常继续。`);
  } else if (!fresh) {
    L.push("", `邻 chunk ${nn2(prev)} 未过审（或 sha 过期）——串行增强段缺省，退纯预生成模式。`);
  } else {
    L.push(`邻 chunk：${nn2(prev)}（译文 sha1 ${prevSha}——源译文变更即失效重生成）`, "", "```", segment, "```");
  }
  return L.join("\n") + "\n";
}

// ---------- 风格卡投影（纯函数，S3 §3 注） ----------

// 确定性蒸馏（同输入同字节、无时间戳）：全标题逐字保留（原顺序）+ 每节首条内容行（列表项前缀原样，
// >80 字符截断加 …）；超预算自最后一个节起逐节弃内容行（标题保留）直至达标；尾行截断披露未截断
// 也附（N/M 实数——披露口径统一）。产物恒 ≤ budget 字节（UTF-8，Buffer.byteLength 计）。
export function renderStyleProjection(cardText, { cardSha, budget = 2000 } = {}) {
  // E4（G3 工程师位，S3b 修）：split 前剥前导 BOM（U+FEFF）——BOM 开头的卡首行 "﻿# 标题"
  // 不命中 /^#{1,6}(?:\s|$)/ → 卡首节被"标题前正文"静默丢弃（无 WARN）。只剥前导一个：
  // 节内容行内的 BOM 原样保留（零改写纪律）；无 BOM 卡路径字节不变（SP1 全量断言不回归）。
  const card = String(cardText ?? "").replace(/^\uFEFF/, "");
  const srcB = Buffer.byteLength(card, "utf-8");
  const trunc80 = (s) => (s.length > 80 ? s.slice(0, 80) + "…" : s);

  // 分节：ATX 标题行锚定；节内容行 = 其后非空非标题行，仅取首条（首标题前正文不属任何节，不入投影）
  const secs = [];
  for (const line of card.split(/\r?\n/)) {
    if (/^#{1,6}(?:\s|$)/.test(line)) secs.push({ head: line, first: null });
    else if (secs.length && line.trim() && secs[secs.length - 1].first == null) secs[secs.length - 1].first = trunc80(line);
  }

  // 组装：k = 带内容行的节下标上界（i < k 才附首条），h = 保留标题的节数（病态兜底收缩用）
  const body = (k, h = secs.length) => {
    const L = [
      "# 风格卡投影（机器生成 handoff.mjs——勿手改；重跑覆盖）",
      `> 源卡 sha1 ${cardSha}｜判卷全文见工作目录 style-card.md（主上下文）——本投影只携带规则主干`,
    ];
    secs.slice(0, h).forEach((s, i) => {
      L.push(s.head);
      if (i < k && s.first != null) L.push(s.first);
    });
    return L;
  };
  // 尾行 M 自指（投影总字节含尾行自身）：从体字节起迭代至不动点——体字节恒定，仅 M 位数变，数轮收敛
  const text = (k, h = secs.length) => {
    const base = body(k, h).join("\n") + "\n\n";
    let m = Buffer.byteLength(base, "utf-8") + 60;
    let out = "";
    for (let i = 0; i < 6; i++) {
      out = base + `> 截断披露：源卡 ${srcB} B → 投影 ${m} B（超预算节内容略）` + "\n";
      const actual = Buffer.byteLength(out, "utf-8");
      if (actual === m) break;
      m = actual;
    }
    return out;
  };

  const withContent = secs.map((s, i) => (s.first != null ? i : -1)).filter((i) => i >= 0);
  let k = secs.length;
  let out = text(k);
  // 超预算：自最后一个有内容的节起逐节弃内容行（标题保留）直至达标
  for (let i = withContent.length - 1; i >= 0 && Buffer.byteLength(out, "utf-8") > budget; i--) {
    k = withContent[i];
    out = text(k);
  }
  // 病态兜底（标题本体即超预算——正常卡不可达）：自末节起连标题一并收缩，保"恒 ≤ budget"不变量
  let h = secs.length;
  while (h > 0 && Buffer.byteLength(out, "utf-8") > budget) out = text(Math.min(k, --h), h);
  return out;
}

// ---------- 主流程 ----------

// 语境段新鲜口径与 merge.mjs collectSet 同源：记录存在 + passed === true + sha === 当前译文
export function runHandoff(dir, opts = {}) {
  const inv = scanWorkdir(dir);
  if (inv.errors.length) return { exitCode: 2, errors: inv.errors, warns: [] };
  if (!inv.chunks.length) return { exitCode: 2, errors: ["manifest.md 无 chunk 登记"], warns: [] };

  // 选表与终检重推导同一条规则（findGlossaryFile）：两处各选各的表，落盘件与重推导就会对不上
  const glossaryPath = findGlossaryFile(dir);
  if (!glossaryPath) return { exitCode: 2, errors: ["缺 glossary-<title>.md（Step 2 未跑）——投影无源"], warns: [] };
  // 只读一次：条目、义项、sha 锚同出一份文本
  const glossaryText = fs.readFileSync(glossaryPath, "utf-8");
  const glossary = parseGlossary(glossaryText);
  const contexts = parseGlossaryContexts(glossaryText); // 义项（S15）——逐 chunk 传给 renderProjection；终检重推导同参
  const glossarySha = sha12(glossaryText);

  const targets = opts.nn ? inv.chunks.filter((c) => c.nn === opts.nn) : inv.chunks;
  if (!targets.length) return { exitCode: 1, errors: [`chunk ${opts.nn} 不在 manifest 登记`], warns: [] };

  fs.mkdirSync(path.join(dir, "handoff"), { recursive: true });
  const generated = [];
  const warns = [];

  // 第三机器件：风格卡投影（S3 §3 注）——chunk 无关、单次生成；缺卡 WARN 不阻断（Step 2 应产卡）
  const styleFile = path.join(dir, "style-card.md");
  let styleCardProj = null;
  if (fs.existsSync(styleFile)) {
    const card = fs.readFileSync(styleFile, "utf-8");
    const proj = renderStyleProjection(card, { cardSha: sha12(card) });
    const projPath = path.join(dir, "handoff", "style-card-proj.md");
    fs.writeFileSync(projPath, proj, "utf-8");
    generated.push(projPath);
    styleCardProj = { bytes: Buffer.byteLength(proj, "utf-8") };
  } else {
    warns.push("缺 style-card.md——风格卡投影未生成（Step 2 应产卡）");
  }

  for (const c of targets) {
    const chunkText = fs.readFileSync(path.join(dir, "chunks", c.name), "utf-8");
    const proj = renderProjection(projectionFor(glossary, chunkText), { glossarySha, chunkSha: sha12(chunkText), nn: c.nn, contexts });
    const projPath = path.join(dir, "handoff", `projection-chunk-${nn2(c.nn)}.md`);
    fs.writeFileSync(projPath, proj, "utf-8");
    generated.push(projPath);

    const prev = inv.chunks.find((x) => x.nn === c.nn - 1) ?? null;
    const pt = prev ? inv.translated[prev.nn] : null;
    const pv = prev ? inv.verify[prev.nn] ?? null : null;
    const fresh = !!(pt && pv && pv.passed === true && pv.translationSha === pt.sha);
    const ctx = renderContext({
      nn: c.nn,
      prev: prev?.nn ?? null,
      prevSha: pt?.sha ?? null,
      segment: fresh ? tailSegment(pt.text) : null,
      fresh,
    });
    const ctxPath = path.join(dir, "handoff", `context-chunk-${nn2(c.nn)}.md`);
    fs.writeFileSync(ctxPath, ctx, "utf-8");
    generated.push(ctxPath);
  }
  return { exitCode: 0, generated, glossaryEntries: glossary.length, styleCardProj, warns };
}

// ---------- CLI ----------

function parseArgs(argv) {
  const pos = [];
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--nn") opts.nn = Number(argv[++i]);
    else if (argv[i] === "--json") opts.json = true;
    else if (argv[i] === "--help" || argv[i] === "-h") opts.help = true;
    else pos.push(argv[i]);
  }
  return { pos, opts };
}

const __help = `handoff.mjs — 交接包机器件生成器（投影 + 串行增强段 + 风格卡投影）

用法:
  node handoff.mjs <workdir> [--nn N] [--json]

产物（handoff/ 下，幂等重生成；判断件 chunk-<NN>.md 由主 agent 组装，本脚本不碰）:
  projection-chunk-<NN>.md   既定译法投影（R8-b；条目有义项时紧跟一行 # 语境：…；verify-mech --projection 消费，R8-c 只读条目行）
  context-chunk-<NN>.md      串行增强段（邻 chunk 已审末段 + sha 锚）
  style-card-proj.md         风格卡投影（S3 §3 注：style-card.md 蒸馏 ≤2KB，卡全文仅进主上下文；缺卡 WARN 不阻断）

退出码: 0 成功 / 1 用法错（--nn 不在 manifest） / 2 工作目录异常 / 4 symlink 调用防呆（S3⑤）`;

// S3⑤ symlink 调用防呆：经 symlink 调用（argv[1] ≠ realpath）时 CLI 守卫将静默失配——前置拦截
{ const g = symlinkCliGuard(process.argv[1]); if (g) { console.error(g.msg); process.exit(4); } }
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const { pos, opts } = parseArgs(process.argv.slice(2));
  if (opts.help || pos.length < 1) {
    console.log(__help);
    process.exit(pos.length < 1 && !opts.help ? 1 : 0);
  }
  const r = runHandoff(path.resolve(pos[0]), opts);
  if (opts.json) console.log(JSON.stringify(r, null, 2));
  else if (r.exitCode === 0) {
    console.log(`✅ 交接包机器件 ${r.generated.length} 个（glossary ${r.glossaryEntries} 条${r.styleCardProj ? `；风格卡投影 ${r.styleCardProj.bytes}B` : ""}）：`);
    for (const g of r.generated) console.log(`  - ${path.relative(path.resolve(pos[0]), g)}`);
  } else for (const e of r.errors ?? []) console.error(`❌ ${e}`);
  process.exit(r.exitCode);
}
