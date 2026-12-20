// consistency.mjs — xl-translator Step 8 统稿清单全量扫描（DESIGN §2 Step 8；§5.2 B 表）
//
// fork 自 yiyue31-translator/scripts/consistency-checklist.js（一次性拷贝改造，绝不回写源——
// 零共享纪律）：继承 ① 术语表面形式 ② 注释密度离群 ③ 格式一致性 三扫描；
// xl 扩展 ④ 标题译法一致性（双语锚对提取：同一英文锚对应多个中文译名 = 离群）
//        ⑤ 中英间距清点（供统稿机械补空格通道，G7 同型）
//        ⑥ 接缝拼料（相邻 chunk 边界首末段拼条——跨章不一致高发区，判读归决策）
//        ⑦ 文风遵从拼料（每 chunk 首段抽样 + 指向 style-card——决策 subagent 对照判偏离）。
//
// ① 的两处计量修正（S11）：判定视图由只剥代码的 proseOnly 换成 stripMechanical（剥括注对、锚行、代码、URL、
//   HTML 标签）——首现括注「中文（English）」是阶段 B 的合规产物，旧视图把它算成裸英文残留（假报）；
//   表上加「原文出现次数 / 译名出现次数」两列——决策 subagent 只读清单、不读整篇译文，没有这组对照分不清
//   一处残留是漏译还是可接受的保留。无 chunks/ 时两列记 —：原文未知 ≠ 原文里出现 0 次。
//
// 清单哲学（fork 源不变）：机械只拼料不判语义——决策 subagent 只读清单下结论，不读整篇译文。
//
// CLI: node consistency.mjs <workdir> [--output <path>] [--json]
//   输入自工作目录推导：merged-draft.md（无则交付物去元信息头——final-gate 同款 strip）+
//   glossary-<title>.md + translated-chunks/ + style-card.md（存在时）+ chunks/（存在时——① 的原文出现次数）
//   清单头的底料锚（S26，TC-D-01）：merged sha <12 位 hex> = 扫描底料（buildChecklist 实际拿到的那份文本）的 sha12——status.mjs
//   据此判清单是不是对着现行合并稿扫的（锚对不上 → 动作位先给重扫）。回落交付物时锚是交付物的 sha；status 那头合并稿不在就不判，不会误报。
// 退出码: 0 正常出清单（清单无 FAIL 语义——统稿判定归决策 subagent）/ 1 用法错 / 2 工作目录异常

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { extractCode, countEnglishAnnotations, spacingViolations, stripMechanical, stripHeadingAnchors } from "./verify-mech.mjs";
import { symlinkCliGuard } from "./cli-guard.mjs";
import { parseGlossary, candidateView, surfaceVariants, sha12, findGlossaryFile } from "./termbase.mjs";

// ---------- ① 术语表面形式（fork 源继承；判定视图与对照两列是 S11 的修正） ----------

export function proseOnly(text) {
  const c = extractCode(text);
  return c.blocks.length || c.untagged?.length || c.inline.length
    ? text.replace(/```[^\n`]*\n?[\s\S]*?```/g, "").replace(/`[^`\n]+`/g, "")
    : text;
}

// 整词、大小写不敏感的匹配正则：① 的裸英文残留（checkTerms）与原文出现次数共用同一条边界（术语先转义）
const wholeWordRe = (s) => new RegExp(`(?<![\\w])${String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w])`, "gi");

// glossaryEntries 是 termbase parseGlossary 的条目（{ en, zh, aliases }）：[KEEP] 条目已在解析层跳过，这里不再判
// 判据：术语本身的整词、大小写不敏感匹配，不做单复数归一（单复数归一只在原文出现次数那一侧做）。
// 返回项带 aliases：① 的译名出现次数按同一条 glossary 条目的主译名 + 别名数，不必事后按术语回查。
export function checkTerms(mergedProse, glossaryEntries) {
  const flags = [];
  for (const e of glossaryEntries) {
    // 只对"应译成纯中文"的术语报裸英文残留：译法本身含英文意味着该词本就保留英文，不算不一致
    if (/[a-zA-Z]/.test(e.zh)) continue;
    const term = String(e.en).trim();
    if (!term) continue;
    const matches = mergedProse.match(wholeWordRe(term));
    if (matches && matches.length > 0) flags.push({ term, declared: e.zh, rawCount: matches.length, aliases: e.aliases ?? [] });
  }
  return flags;
}

// ---------- ① 的对照两列（S11） ----------

// 逐字、不重叠的出现次数。为什么不把译名拼进正则：译名与别名里可能有正则元字符（半角括号、小数点），
// 拼进去要么抛错要么静默错配。
function countLiteral(text, needle) {
  const n = String(needle ?? "");
  if (!n) return 0;
  let count = 0;
  for (let at = text.indexOf(n); at !== -1; at = text.indexOf(n, at + n.length)) count++;
  return count;
}

// 原文出现次数：术语的每个表面形态（surfaceVariants——本身、复数形、单数形）按整词、大小写不敏感计数后相加
// （整词匹配下各形态互不重叠：agent 与 agents 不会落在同一处）。单复数归一只在这一侧做——原文里 agent / agents
// 指同一个东西；译文的裸英文残留仍按术语本身的整词计（checkTerms 判据不变）。
function countSource(source, term) {
  let n = 0;
  for (const form of surfaceVariants(term)) n += (source.match(wholeWordRe(form)) ?? []).length;
  return n;
}

// 给已入 ① 表的术语补 sourceCount（原文出现次数）与 zhCount（译名出现次数）。
// originalText 为 null（工作目录无 chunks/）→ 两者都是 null、表里渲染成 —：原文未知 ≠ 原文里出现 0 次。
// 译名出现次数这时其实算得出来，但降级时一并不出——半份对照容易被当成完整对照。
function withTermContext(termFlags, mergedText, originalText) {
  if (originalText == null) {
    for (const f of termFlags) Object.assign(f, { sourceCount: null, zhCount: null });
    return termFlags;
  }
  // 原文视图 = candidateView（S3 的五步剥离：围栏 / 行内代码 / URL / 裸域名 / HTML 标签）的正文 + 标题行：
  // 标题行也是原文；与候选计数同一个视图，不另抄一份剥离正则
  const view = candidateView(originalText);
  const source = `${view.body}\n${view.headings.join("\n")}`;
  // 译文只剥锚行：锚行是原文照录，不算译文；中文标题行与正文照数
  const translated = stripHeadingAnchors(mergedText);
  for (const f of termFlags) {
    f.sourceCount = countSource(source, f.term);
    f.zhCount = [f.declared, ...(f.aliases ?? [])].reduce((sum, z) => sum + countLiteral(translated, z), 0);
  }
  return termFlags;
}

// ---------- ② 注释密度离群（fork 源继承） ----------

export function annotationOutliers(chunkTexts) {
  const counts = chunkTexts.map(({ file, text }) => ({ file, count: countEnglishAnnotations(text) }));
  const total = counts.reduce((s, c) => s + c.count, 0);
  // 离群 = 该 chunk 注释数 > 其余 chunk 平均的 2 倍，且绝对值 ≥ 2（避免单条散注误报）
  return counts
    .filter((c) => {
      const othersMean = counts.length > 1 ? (total - c.count) / (counts.length - 1) : 0;
      return c.count >= 2 && c.count > othersMean * 2;
    })
    .map((c) => ({ ...c, total }));
}

// ---------- ③ 格式一致性（fork 源继承） ----------

export function checkFormat(text) {
  const headingLevels = [];
  const unorderedMarkers = new Set(); // - * + 混用才算问题
  let fenceBack = 0;
  let fenceTilde = 0;
  for (const line of text.split(/\r?\n/)) {
    const h = line.match(/^(#{1,6})\s/);
    if (h) headingLevels.push(h[1].length);
    const li = line.match(/^\s*([-*+])\s/);
    if (li) unorderedMarkers.add(li[1]);
    if (/^```/.test(line.trim())) fenceBack++;
    else if (/^~~~/.test(line.trim())) fenceTilde++;
  }
  const skips = [];
  for (let i = 1; i < headingLevels.length; i++) {
    if (headingLevels[i] - headingLevels[i - 1] > 1) skips.push(`${headingLevels[i - 1]} → ${headingLevels[i]}`);
  }
  return {
    headingSkips: skips,
    listMarkersMixed: unorderedMarkers.size > 1 ? [...unorderedMarkers] : [],
    fenceMixed: fenceBack > 0 && fenceTilde > 0,
  };
}

// ---------- ④ 标题译法一致性（xl 扩展；依赖标题双语锚形态：标题行中文 + 次行 *English*） ----------

// 提取双语锚对 {level, zh, en}；未检出任何锚对（brief 关闭锚或未执行）返回空并让调用方披露跳过
export function headingPairs(text) {
  const lines = text.split(/\r?\n/);
  const out = [];
  for (let i = 0; i < lines.length - 1; i++) {
    const h = lines[i].match(/^(#{1,6})\s+(.+)$/);
    if (!h) continue;
    const a = lines[i + 1].match(/^\s*\*([^*]+)\*\s*$/);
    if (a) out.push({ level: h[1].length, zh: h[2].trim(), en: a[1].trim() });
  }
  return out;
}

// 同一英文锚对应多个中文译名 = 标题译法不一致（目录↔正文/章↔章漂移）
export function headingInconsistencies(pairs) {
  const byEn = new Map();
  for (const p of pairs) {
    if (!byEn.has(p.en)) byEn.set(p.en, new Set());
    byEn.get(p.en).add(p.zh);
  }
  return [...byEn.entries()]
    .filter(([, zhs]) => zhs.size > 1)
    .map(([en, zhs]) => ({ en, zhs: [...zhs] }));
}

// ---------- ⑤ 中英间距清点（xl 扩展；供统稿机械补空格——G7 同型通道） ----------

export function spacingInventory(mergedText) {
  const prose = stripMechanical(mergedText);
  const violations = spacingViolations(prose);
  return { count: violations.length, samples: violations.slice(0, 10) };
}

// ---------- ⑥ 接缝拼料（xl 扩展；机械不判语义，拼给决策 subagent） ----------

export function seamEntries(chunkTexts) {
  const out = [];
  for (let i = 0; i < chunkTexts.length - 1; i++) {
    const tail = proseOnly(chunkTexts[i].text).trim().slice(-80);
    const head = proseOnly(chunkTexts[i + 1].text).trim().slice(0, 80);
    out.push({ seam: `${chunkTexts[i].file} ↔ ${chunkTexts[i + 1].file}`, tail, head });
  }
  return out;
}

// ---------- ⑦ 文风遵从拼料（xl 扩展；每 chunk 首个正文段抽样，判卷锚 = style-card） ----------

// 跳过标题/双语锚行/围栏/表格——文风样本要的是正文，不是结构行
export function styleSamples(chunkTexts) {
  return chunkTexts.map(({ file, text }) => {
    const paras = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    const first = paras.find((p) => !/^(#{1,6}\s|\*[^*]+\*$|```|~~~|\|)/.test(p)) ?? paras[0] ?? "";
    return { file, opening: first.slice(0, 100) };
  });
}

// ---------- 汇总 ----------

export function buildChecklist({ mergedText, glossaryEntries, chunkTexts, hasStyleCard, originalText = null }) {
  const prose = proseOnly(mergedText); // 底料锚用：去代码后的底料量
  // ① 的判定视图另取 stripMechanical：proseOnly 不剥括注，首现括注「中文（English）」会被算成裸英文残留
  const termFlags = glossaryEntries ? withTermContext(checkTerms(stripMechanical(mergedText), glossaryEntries), mergedText, originalText) : [];
  const outliers = annotationOutliers(chunkTexts);
  const fmt = checkFormat(mergedText);
  const pairs = headingPairs(mergedText);
  const headingFlags = headingInconsistencies(pairs);
  const spacing = spacingInventory(mergedText);
  const seams = seamEntries(chunkTexts);
  const style = styleSamples(chunkTexts);

  const L = [];
  L.push("# 全局一致性清单（供决策 subagent 只读此清单下结论；统稿轮 ≤2 的扫描底料）", "");
  // 底料锚（S26）：merged sha = 这份底料文本的 sha12（termbase.sha12——与投影源锚行同一个函数；status.mjs 读这一行，用的是同算法同值的
  // 本地 sha12）。为什么记在清单上：清单不记它是对着哪份合并稿扫的，合并稿一变（按清单改了译文、重跑了 merge）status 看不出来，
  // 会拿着对旧合并稿的清单往下走。取的是 buildChecklist 实际拿到的文本——一般是 merged-draft.md，runConsistency 在合并稿不在时
  // 回落交付物（去元信息头），此时锚是交付物的 sha（status 那头合并稿不在就不判，不会误报）。
  L.push(`- 底料锚：merged sha ${sha12(mergedText)}｜merged ${prose.length} 字符｜chunk ${chunkTexts.length} 个｜双语锚对 ${pairs.length} 个`, "");

  L.push("## ① 术语表面形式不一致（glossary 已定译，正文仍残留裸英文）", "");
  if (!termFlags.length) L.push("- 无残留。");
  else {
    // 披露降级：决策 subagent 只读这一页，不写明的话 — 会被读成 0 次
    if (originalText == null) L.push("- 原文对照不可得（读不到 chunks/ 的 chunk 文件）——后两列记 —，不是 0。", "");
    L.push("| 术语 | 已定译法 | 正文裸英文出现次数 | 原文出现次数 | 译名出现次数 |", "|------|----------|----------------------|--------------|--------------|");
    for (const t of termFlags) L.push(`| ${t.term} | ${t.declared} | ${t.rawCount} | ${t.sourceCount ?? "—"} | ${t.zhCount ?? "—"} |`);
  }
  L.push("");

  L.push("## ② 注释密度离群 chunk（注释数 > 其余 chunk 平均的 2 倍）", "");
  if (!outliers.length) L.push("- 无离群。");
  else {
    L.push("| chunk | （英文）注释数 | 全篇总数 |", "|-------|----------------|-----------|");
    for (const o of outliers) L.push(`| ${o.file} | ${o.count} | ${o.total} |`);
  }
  L.push("");

  L.push("## ③ 格式一致性", "");
  L.push(`- 标题跳级：${fmt.headingSkips.length ? fmt.headingSkips.join("、") : "无"}`);
  L.push(`- 列表符混用：${fmt.listMarkersMixed.length ? fmt.listMarkersMixed.join("、") : "无"}`);
  L.push(`- 代码围栏混用（\`\`\` 与 ~~~ 并存）：${fmt.fenceMixed ? "是" : "否"}`);
  L.push("");

  L.push("## ④ 标题译法一致性（双语锚对）", "");
  if (!pairs.length) L.push("- 未检出双语锚对（brief 关闭标题锚或未执行）——本节跳过，随 brief 披露。");
  else if (!headingFlags.length) L.push(`- ${pairs.length} 个锚对全部同文同译。`);
  else {
    L.push("| 英文锚 | 中文译名出现多个 |", "|--------|------------------|");
    for (const f of headingFlags) L.push(`| ${f.en} | ${f.zhs.join("／")} |`);
  }
  L.push("");

  L.push(`## ⑤ 中英间距清点（${spacing.count} 处；统稿机械补空格通道——G7 同型，补后重跑 Step 5）`, "");
  if (spacing.count) for (const s of spacing.samples) L.push(`- 「…${s}…」`);
  else L.push("- 无违规。");
  L.push("");

  L.push("## ⑥ 接缝拼料（chunk 边界首末段——跨章不一致高发区，逐条判读）", "");
  for (const s of seams) L.push(`- ${s.seam}\n  - 上文末：…${s.tail}\n  - 下文首：${s.head}…`);
  L.push("");

  L.push(`## ⑦ 文风遵从拼料（每 chunk 首段抽样；判卷锚 = style-card.md${hasStyleCard ? "" : "（⚠ 文件缺失）"}，文体变化轴明示的分章变化不算漂移）`, "");
  for (const s of style) L.push(`- ${s.file}：${s.opening}…`);

  return { checklist: L.join("\n") + "\n", stats: { termFlags, outliers, headingFlags, spacingCount: spacing.count, seams: seams.length } };
}

// ---------- glossary 解析：fork 源自带的一份（{ english, translation, isKeep }）已退役，统一用 termbase.mjs 的
// （{ en, zh, aliases }，[KEEP] 在解析层跳过）；此处再导出，既有 import 路径不动 ----------

export { parseGlossary };

// ---------- 主流程 ----------

// 原文 chunk 拼成的 originalText（① 的原文出现次数）。文件名匹配同 S7（termbase.mjs readWorkdir）：
// chunk-<NN[X]>-<slug>.md，按 NN 升序、直接拼接——终检的分母复核按拼接后的字节对原文 sha，所以不加分隔符。
// 没有 chunks/ 目录、或目录里没有匹配的文件 → null：原文未知 ≠ 原文里出现 0 次。
function readOriginalChunks(dir) {
  const cdir = path.join(dir, "chunks");
  const names = fs.existsSync(cdir) ? fs.readdirSync(cdir) : [];
  const texts = names
    .map((f) => ({ f, m: f.match(/^chunk-(\d{2,3})X?-/) }))
    .filter((x) => x.m)
    .sort((a, b) => Number(a.m[1]) - Number(b.m[1]))
    .map((x) => fs.readFileSync(path.join(cdir, x.f), "utf-8"));
  return texts.length ? texts.join("") : null;
}

export function runConsistency(dir, opts = {}) {
  const title = (() => {
    const f = fs.readdirSync(dir).find((x) => /^original-/.test(x));
    return f ? f.replace(/^original-/, "").replace(/\.md$/, "") : null;
  })();
  if (title == null) return { exitCode: 2, errors: ["缺 original-<title>.md——非 xl 工作目录"] };

  let mergedText = (() => {
    const m = fs.existsSync(path.join(dir, "merged-draft.md"))
      ? fs.readFileSync(path.join(dir, "merged-draft.md"), "utf-8")
      : null;
    if (m != null) return m;
    const d = fs.existsSync(path.join(dir, `translated-${title}-zh.md`))
      ? fs.readFileSync(path.join(dir, `translated-${title}-zh.md`), "utf-8")
      : null;
    if (d == null) return null;
    // 交付物去元信息头（裁决 B：头以 `> **原文**：` 起、首个 `---` 止）。S26：回落时清单的底料锚是这份去头文本的 sha，
    // 不是 merged-draft.md 的——status.mjs 只在合并稿在场时比锚，不会拿它误报。
    if (!d.startsWith("> **原文**：")) return d;
    const idx = d.split(/\r?\n/).findIndex((l) => /^---\s*$/.test(l));
    return idx === -1 ? d : d.split(/\r?\n/).slice(idx + 1).join("\n").replace(/^\n/, "");
  })();
  if (mergedText == null) return { exitCode: 2, errors: ["缺 merged-draft.md（Step 8 merge 未跑）"] };

  // 选表走 termbase 的 findGlossaryFile（S28 / TC-D-03）：与 handoff / final-gate / status 同一条规则、逐式同值（目录序第一个 glossary-*，
  // 返回 path.join 或 null）——落盘件与终检重推导不会各选各的表
  const glossaryFile = findGlossaryFile(dir);
  const glossaryEntries = glossaryFile ? parseGlossary(fs.readFileSync(glossaryFile, "utf-8")) : null;

  const tdir = path.join(dir, "translated-chunks");
  const chunkTexts = fs.existsSync(tdir)
    ? fs.readdirSync(tdir).filter((f) => /^translated-chunk-\d+\.md$/.test(f))
        .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]))
        .map((f) => ({ file: f, text: fs.readFileSync(path.join(tdir, f), "utf-8") }))
    : [];

  const hasStyleCard = fs.existsSync(path.join(dir, "style-card.md"));
  const originalText = readOriginalChunks(dir);
  const { checklist, stats } = buildChecklist({ mergedText, glossaryEntries, chunkTexts, hasStyleCard, originalText });

  const outPath = opts.output ?? path.join(dir, `consistency-${title}.md`);
  fs.writeFileSync(outPath, checklist, "utf-8");
  return { exitCode: 0, outPath, stats, checklist };
}

// ---------- CLI ----------

// S3⑤ symlink 调用防呆：经 symlink 调用（argv[1] ≠ realpath）时 CLI 守卫将静默失配——前置拦截
{ const g = symlinkCliGuard(process.argv[1]); if (g) { console.error(g.msg); process.exit(4); } }
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  const getOpt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
  const dir = args.find((a) => !a.startsWith("--"));
  if (!dir || args.includes("--help") || args.includes("-h")) {
    console.log(`consistency.mjs — Step 8 统稿清单全量扫描（fork + xl 扩展）

用法: node consistency.mjs <workdir> [--output <path>] [--json]

产出: consistency-<title>.md——① 术语表面形式 ② 密度离群 ③ 格式 ④ 标题译法（双语锚对）
      ⑤ 间距清点 ⑥ 接缝拼料 ⑦ 文风遵从拼料；供决策 subagent 只读清单下结论。
      清单头「- 底料锚：merged sha <12 位 hex>」= 扫描底料（merged-draft.md）的 sha12——status.mjs 据此判清单是否过期
      （锚对不上 → 动作位先给重扫）；merged-draft.md 不在而回落交付物时，锚是交付物（去元信息头）的 sha，status 那头合并稿不在就不判。
退出码: 0 出清单（无 FAIL 语义）/ 1 用法错 / 2 工作目录异常 / 4 symlink 调用防呆（S3⑤）`);
    // --help / -h 是在问用法，不是用法错 → 退出 0（带不带目录都是；十个 CLI 同一个契约，S28 / TC-D-03）；没给目录、也没问用法才是 1
    process.exit(dir || args.includes("--help") || args.includes("-h") ? 0 : 1);
  }
  const r = runConsistency(path.resolve(dir), { output: getOpt("--output") });
  if (json) console.log(JSON.stringify(r, null, 2));
  else if (r.exitCode === 0) console.log(`✅ 清单已写入 ${r.outPath}（术语残留 ${r.stats.termFlags.length}｜密度离群 ${r.stats.outliers.length}｜标题不一致 ${r.stats.headingFlags.length}｜间距 ${r.stats.spacingCount}｜接缝 ${r.stats.seams}）`);
  else for (const e of r.errors ?? []) console.error(`❌ ${e}`);
  process.exit(r.exitCode);
}
