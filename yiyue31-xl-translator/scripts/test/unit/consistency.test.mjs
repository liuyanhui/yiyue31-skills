// consistency.test.mjs — Step 8 统稿清单全量扫描（fork 三项继承 + xl 扩展四项；M3 前置②）
//
// 覆盖：
//   - fork 继承：① 术语裸英文残留（词边界/译法含英文豁免/[KEEP] 跳过）② 密度离群 ③ 格式（跳级/列表符/围栏）
//   - xl 扩展：④ 标题译法一致性（双语锚对提取；同锚不同译报离群；无锚披露跳过）
//              ⑤ 间距清点 ⑥ 接缝拼料（边界首末段）⑦ 文风抽样（每 chunk 首段）
//   - runConsistency：工作目录推导 + 交付物去头回退 + 清单落盘 consistency-<title>.md
//   - CLI 冒烟（--json / 异常目录退出 2）
//   - TC-A-08（S11）TA11-1 / 2 / 3 / 5：① 的判定视图改 stripMechanical（括注对不算残留）+ 原文 / 译名出现次数两列
//     （TA11-4 不适用——卡上写明 ⑧ 不接入）
//   - TC-E-01（S32 第 1–5 条）TE1-A1…A9：① 分两层与出处——classifyTermHit 三条判法、主表只含正文裸英文 + stats.termFlagsProper、
//     出处行号（多行围栏之后 / 截断 / 竖线转义 / 多处）、元信息行与 HTML 注释不进视图、人话行与 --json、两层都有、主表空、回落交付物；
//     TA11-1 / 3 / 5 的三处断言加上出处列（TE1 的明示例外）；TA11-2 是钉子（单独一个大写词的 Introduction 仍在主表）
//   - TC-E-02（S32 第 6–10 条）TE1-B1…B8：③ 只列译文多出来的跳级（extraHeadingSkips 多次集相减 + 清单文本的四种原文状态）、
//     ⑥⑦ 换取样视图 sampleView（SVG / HTML 注释 / 元信息行 / YAML 头不进取样、行内代码留着、⑦ 去段首标题 / 锚行、分隔线段跳过、
//     回落到第一个段）、proseOnly 只换正则的来源（TE1-B8 是钉子）
//   - TC-E-08（S38.4）TE7-5 / TE7-6：回落交付物且去了元信息头时，① 的最前面写明「出处行号按去掉元信息头之后的文本计——比交付物文件小 N 行」、
//     stats.lineOffset 是 N（两层里任一层有命中才出）；扫合并稿 / 交付物没有头 / 去了头但两层都空——不出这一行（键恒在）；TE7-11 / TE7-12（评估后补的钉子：披露行后面的空行、CRLF 交付物上 N 照样算对）
//
// 运行：node --test scripts/test/unit/consistency.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import {
  parseGlossary,
  checkTerms,
  annotationOutliers,
  checkFormat,
  headingPairs,
  headingInconsistencies,
  spacingInventory,
  seamEntries,
  styleSamples,
  buildChecklist,
  runConsistency,
} from "../../consistency.mjs";
import { sha12 } from "../../termbase.mjs"; // TC-D-01（S26）：底料锚 = sha12(底料文本)，与 consistency.mjs 写锚用的是同一个函数

const SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "consistency.mjs");

// ---------- fork 继承 ----------

test("checkTerms：裸英文残留（词边界）；译法含英文/[KEEP] 豁免", () => {
  const gl = parseGlossary("| English Term | Translation | C |\n|---|---|---|\n| pipeline | 管线 | c |\n| MCP | [KEEP] | c |\n| harness | harness（外壳） | c |\n");
  // 正文残留裸 pipeline → 报；MCP/harness 按豁免不报；代码块里的不算（proseOnly 由调用方先行）
  const flags = checkTerms("管线与 pipeline 并存，`pipeline` 在代码里。", gl);
  assert.equal(flags.length, 1);
  assert.equal(flags[0].term, "pipeline");
  // 词边界：pipelines 复数不计裸残留（有归一翻译路径）
  assert.equal(checkTerms("pipelines everywhere", gl).length, 0);
});

test("annotationOutliers：> 其余均值 2 倍且 ≥2 才报", () => {
  const chunks = [
    { file: "a", text: "一（aa）二（bb）" },
    { file: "b", text: "无注释" },
    { file: "c", text: "无注释" },
  ];
  const o = annotationOutliers(chunks);
  assert.equal(o.length, 1);
  assert.equal(o[0].file, "a");
  assert.equal(o[0].count, 2);
  // 全部相近 → 无离群
  assert.equal(annotationOutliers([{ file: "a", text: "（aa）" }, { file: "b", text: "（bb）" }]).length, 0);
});

test("checkFormat：标题跳级 / 列表符混用 / 围栏混用", () => {
  const fmt = checkFormat("# 一\n\n### 跳两级\n\n- 甲\n\n* 乙\n\n```\ncode\n```\n\n~~~\ntilde\n~~~\n");
  assert.deepEqual(fmt.headingSkips, ["1 → 3"]);
  assert.deepEqual(fmt.listMarkersMixed.sort(), ["*", "-"]);
  assert.equal(fmt.fenceMixed, true);
});

// ---------- xl 扩展 ----------

test("headingPairs + headingInconsistencies：同锚不同译报离群；同文同译不报", () => {
  const md = [
    "# 引言",
    "*Introduction*",
    "",
    "## 结论",
    "*Conclusion*",
    "",
    "## 再论结论",
    "*Conclusion*",
    "",
  ].join("\n");
  const pairs = headingPairs(md);
  assert.equal(pairs.length, 3);
  const flags = headingInconsistencies(pairs);
  assert.equal(flags.length, 1);
  assert.equal(flags[0].en, "Conclusion");
  assert.deepEqual(flags[0].zhs, ["结论", "再论结论"]);
  // 全部同文同译
  assert.equal(headingInconsistencies(headingPairs("# 甲\n*A*\n\n## 乙\n*B*\n")).length, 0);
});

test("spacingInventory：中文紧贴 ASCII 计数（机械元素先剥离）", () => {
  const inv = spacingInventory("系统验证integrity，`code01` 不算。");
  assert.equal(inv.count, 1);
  assert.equal(spacingInventory("系统验证 integrity。").count, 0);
});

test("seamEntries：每接缝拼 上文末 80 / 下文首 80", () => {
  const chunks = [
    { file: "chunk-01.md", text: "第一块收尾。".repeat(30) },
    { file: "chunk-02.md", text: "第二块开头。".repeat(30) },
  ];
  const seams = seamEntries(chunks);
  assert.equal(seams.length, 1);
  assert.equal(seams[0].seam, "chunk-01.md ↔ chunk-02.md");
  assert.ok(seams[0].tail.length <= 80 && seams[0].tail.endsWith("第一块收尾。"));
  assert.ok(seams[0].head.length <= 80 && seams[0].head.startsWith("第二块开头。"));
});

test("styleSamples：每 chunk 首段截 100 字", () => {
  const s = styleSamples([{ file: "f", text: "# 标题\n\n" + "正文甲".repeat(60) + "\n\n第二段" }]);
  assert.equal(s.length, 1);
  assert.ok(s[0].opening.startsWith("正文甲"));
  assert.ok(s[0].opening.length <= 100);
});

// ---------- runConsistency 集成 + CLI ----------

function workdir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cc-"));
  fs.mkdirSync(path.join(dir, "translated-chunks"), { recursive: true });
  fs.writeFileSync(path.join(dir, "original-cct.md"), "# T\n\nOriginal.\n", "utf-8");
  const c1 = "# 引言\n*Introduction*\n\n智能体（agent）启动管线。\n";
  const c2 = "## 结论\n*Conclusion*\n\n智能体运行管线，pipeline 裸残留一处。\n";
  fs.writeFileSync(path.join(dir, "translated-chunks", "translated-chunk-01.md"), c1, "utf-8");
  fs.writeFileSync(path.join(dir, "translated-chunks", "translated-chunk-02.md"), c2, "utf-8");
  fs.writeFileSync(path.join(dir, "merged-draft.md"), c1 + c2, "utf-8");
  fs.writeFileSync(path.join(dir, "glossary-cct.md"), "| English Term | Translation | C |\n|---|---|---|\n| pipeline | 管线 | c |\n", "utf-8");
  return { dir, c1, c2 };
}

test("runConsistency：清单落盘 + stats 汇总（术语残留/锚对/接缝）", () => {
  const { dir } = workdir();
  try {
    const r = runConsistency(dir);
    assert.equal(r.exitCode, 0);
    assert.ok(fs.existsSync(path.join(dir, "consistency-cct.md")));
    const text = fs.readFileSync(r.outPath, "utf-8");
    assert.ok(text.includes("pipeline") && text.includes("管线"), "① 术语残留入清单");
    assert.ok(text.includes("接缝拼料") && text.includes("chunk-01.md ↔ translated-chunk-02.md") || text.includes("translated-chunk-01.md ↔ translated-chunk-02.md"), "⑥ 接缝入清单");
    assert.ok(text.includes("文风遵从拼料"), "⑦ 文风拼料入清单");
    assert.ok(r.stats.termFlags.length === 1, "裸 pipeline 残留 1 条");
    assert.equal(r.stats.seams, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("runConsistency：merged 缺失时回退交付物（去元信息头）；两者皆缺退出 2", () => {
  const { dir } = workdir();
  try {
    fs.rmSync(path.join(dir, "merged-draft.md"));
    const withHead = "> **原文**：T\n> **作者**：\n> **来源**：\n> **翻译日期**：2026-09-01\n> **风格**：意译\n> **字数**：1（汉字）\n\n---\n\n# 引言\n*Introduction*\n";
    fs.writeFileSync(path.join(dir, "translated-cct-zh.md"), withHead, "utf-8");
    const r = runConsistency(dir);
    assert.equal(r.exitCode, 0, JSON.stringify(r.errors));
    assert.ok(r.checklist.includes("*Introduction*"), "头被剥掉、正文进扫描");
    fs.rmSync(path.join(dir, "translated-cct-zh.md"));
    assert.equal(runConsistency(dir).exitCode, 2);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("CLI：--json 出 outPath/stats；非工作目录退出 2", () => {
  const { dir } = workdir();
  try {
    const run = spawnSync(process.execPath, [SCRIPT, dir, "--json"], { encoding: "utf-8" });
    assert.equal(run.status, 0, run.stderr);
    const j = JSON.parse(run.stdout);
    assert.ok(j.outPath.endsWith("consistency-cct.md"));
    const bad = spawnSync(process.execPath, [SCRIPT, dir, "--json"], { encoding: "utf-8" });
    assert.equal(bad.status, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), "cc2-"));
  try {
    const bad = spawnSync(process.execPath, [SCRIPT, empty], { encoding: "utf-8" });
    assert.equal(bad.status, 2);
  } finally {
    fs.rmSync(empty, { recursive: true, force: true });
  }
});

// ---------- TC-A-08（S11）：① 的计量修正 ----------
// 字段名：sourceCount = 原文出现次数 n，zhCount = 译名出现次数 m（整数；原文未知时为 null，表里渲染成 —）。

test("TA11-1：无 chunks/ 时行为保持——exit 0、termFlags 仍 1 条、① 新两列为 —", () => {
  const { dir } = workdir();
  try {
    const r = runConsistency(dir);
    assert.equal(r.exitCode, 0);
    assert.equal(r.stats.termFlags.length, 1);
    const [f] = r.stats.termFlags;
    assert.equal(f.term, "pipeline");
    assert.equal(f.rawCount, 1);
    // 原文未知 ≠ 原文里出现 0 次：是 null，不是 0
    assert.equal(f.sourceCount, null);
    assert.equal(f.zhCount, null);
    assert.ok(r.checklist.includes("| 术语 | 已定译法 | 正文裸英文出现次数 | 原文出现次数 | 译名出现次数 | 出处 |"), "① 表头六列（TC-E-01：多了出处列）");
    assert.ok(r.checklist.includes("| pipeline | 管线 | 1 | — | — | 第 8 行「智能体运行管线，pipeline 裸残留一处。」 |"), "新两列渲染成 —；出处 = 底料第 8 行（merged-draft.md = c1 + c2，命中在 c2 的正文行）");
    // chunks/ 在、但没有文件名匹配的文件（个位编号 / 不以 chunk- 起头）→ 原文仍未知，清单逐字不变
    fs.mkdirSync(path.join(dir, "chunks"));
    fs.writeFileSync(path.join(dir, "chunks", "chunk-1-x.md"), "pipeline pipeline\n", "utf-8");
    fs.writeFileSync(path.join(dir, "chunks", "notes.md"), "pipeline\n", "utf-8");
    assert.equal(runConsistency(dir).checklist, r.checklist);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA11-2：首现括注「中文（English）」不算裸英文残留；改成裸英文才报", () => {
  const { dir } = workdir();
  try {
    fs.writeFileSync(path.join(dir, "glossary-cct.md"), "| English Term | Translation | C |\n|---|---|---|\n| agent | 智能体 | c |\n| Introduction | 引言 | c |\n", "utf-8");
    const scan = (text) => {
      fs.writeFileSync(path.join(dir, "merged-draft.md"), text, "utf-8");
      return runConsistency(dir).stats.termFlags.map((f) => `${f.term}×${f.rawCount}`);
    };
    // 全角括注对（阶段 B 的合规首现括注）、标题锚行、URL 里的英文：都是契约产物，不是残留
    assert.deepEqual(scan("# 引言\n*Introduction*\n\n智能体（agent）启动，见 https://example.com/agent。\n"), []);
    // 半角括注对同判
    assert.deepEqual(scan("智能体(agent)启动。\n"), []);
    // 同一行：括注里的不计，括注外的裸英文计 1
    assert.deepEqual(scan("智能体（agent）启动，agent 再现。\n"), ["agent×1"]);
    // 裸英文才报：Introduction 出现在正文（不在锚行）
    assert.deepEqual(scan("这是 Introduction 的正文。\n"), ["Introduction×1"]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA11-3：有 chunks/ 时 n、m 为整数，且等于按 S11 口径手算的值", () => {
  const { dir } = workdir();
  try {
    const cdir = path.join(dir, "chunks");
    fs.mkdirSync(cdir);
    const chunk = (name, text) => fs.writeFileSync(path.join(cdir, name), text, "utf-8");
    chunk("chunk-01-data.md", [
      "# Data Flow",
      "",
      "The pipeline moves data, and `pipeline` sits in code. This pipelined approach is another word.",
      "",
      "Each agent calls it. Agents cooperate. See https://example.com/agent for details.",
      "",
    ].join("\n"));
    chunk("chunk-02X-more.md", ["## More Agents", "", "An AGENT helps. The vector store scales, and vector stores too.", ""].join("\n"));
    // 诱饵：文件名不匹配（个位编号 / 不以 chunk- 起头）——被读了 n 就被抬高（pipeline +3、agent +3、vector store +1）
    chunk("chunk-1-decoy.md", "pipeline agent vector store pipeline agent\n");
    chunk("notes.md", "pipeline agent\n");
    fs.writeFileSync(
      path.join(dir, "merged-draft.md"),
      [
        "# 管线",
        "",
        "*Pipeline*",
        "",
        "管线搬运数据，第二条 pipeline 紧随。每个代理各就各位。",
        "",
        "## 更多代理",
        "",
        "*More Agents*",
        "",
        "智能体调用管线。agent 仍在。向量库与 vector store 并存，vector stores 也在。",
        "",
      ].join("\n"),
      "utf-8"
    );
    fs.writeFileSync(
      path.join(dir, "glossary-cct.md"),
      "| English Term | Translation | C |\n|---|---|---|\n| pipeline | 管线 | c |\n| agent | 智能体/代理 | c |\n| vector store | 向量库 | c |\n",
      "utf-8"
    );
    // 手算（S11 口径；先算后写）。
    // 裸英文（判定视图 stripMechanical：锚行 *Pipeline* / *More Agents* 被剥）：三条各 1 处；vector stores 不整词匹配 vector store。
    // n = candidateView 原文视图（正文 + 标题行）里各表面形态的整词、大小写不敏感次数之和：
    //   pipeline（pipeline / pipelines）    正文 1；行内代码里的那处被剥；pipelined 不是整词            → 1
    //   agent（agent / agents）             agent 1 + Agents 1 + AGENT 1 + 标题行 More Agents 1；URL 里的被剥 → 4
    //   vector store（vector store / vector stores）                                                              → 2
    // m = stripHeadingAnchors(merged) 里主译名与别名的逐字次数之和：
    //   pipeline → 管线        标题行 1 + 正文 2                                                              → 3
    //   agent → 智能体 1 + 别名 代理 2（标题行 1 + 正文 1）                                                    → 3
    //   vector store → 向量库  1                                                                               → 1
    const r = runConsistency(dir);
    assert.equal(r.exitCode, 0);
    const rows = r.stats.termFlags.map((f) => [f.term, f.rawCount, f.sourceCount, f.zhCount]);
    assert.deepEqual(rows, [["pipeline", 1, 1, 3], ["agent", 1, 4, 3], ["vector store", 1, 2, 1]]);
    for (const f of r.stats.termFlags) {
      assert.ok(Number.isInteger(f.sourceCount), `${f.term} 的原文出现次数是整数`);
      assert.ok(Number.isInteger(f.zhCount), `${f.term} 的译名出现次数是整数`);
    }
    assert.ok(r.checklist.includes("| agent | 智能体 | 1 | 4 | 3 | 第 11 行「智能体调用管线。agent 仍在。向量库与 vector store 并存，ve…」 |"), "① 表按六列出（出处：该行 trim 后 55 个码元 > 40 → 前 40 个 + …）");
    assert.ok(!r.checklist.includes("原文对照不可得"), "有 chunks/ 时不披露降级");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA11-5：正则元字符——术语按字面整词匹配，译名与别名逐字数（不拼正则）", () => {
  // 术语转义：裸英文残留（checkTerms）与原文出现次数（n）共用同一条整词正则。Pair(s) 不转义会读成
  // 「Pair + 可选 s」，Pair(s) / Pairs / Pair 三处全中
  const pairEntry = parseGlossary("| English Term | Translation | C |\n|---|---|---|\n| Pair(s) | 配对 | c |\n");
  assert.deepEqual(checkTerms("Pair(s) appears once. Pairs appear too. Pair as well.", pairEntry).map((f) => [f.term, f.rawCount]), [["Pair(s)", 1]]);
  // 译名逐字数：别名「成双(pair)」在译文里按字面 1 处；拼进正则就读成「成双pair」→ 0 处，m 成 1。
  // 手算：裸英文 1（「成双(pair)」是括注对，判定视图里被剥，只剩正文那处 pair）；n = pair 1 + Pairs 1 = 2；
  //       m = 配对 1 + 成双(pair) 1 = 2
  const glossaryEntries = parseGlossary("| English Term | Translation | C |\n|---|---|---|\n| pair | 配对/成双(pair) | c |\n");
  const { checklist, stats } = buildChecklist({
    mergedText: "配对一处，成双(pair) 一处。正文残留 pair。",
    glossaryEntries,
    chunkTexts: [],
    hasStyleCard: false,
    originalText: "A pair appears. Pairs too.",
  });
  assert.deepEqual(stats.termFlags.map((f) => [f.term, f.rawCount, f.sourceCount, f.zhCount]), [["pair", 1, 2, 2]]);
  assert.ok(checklist.includes("| pair | 配对 | 1 | 2 | 2 | 第 1 行「配对一处，成双(pair) 一处。正文残留 pair。」 |"), "出处：底料只有一行");
});

// ---------- TC-D-01（S26）：清单带合并稿锚（TD1-C）----------
// buildChecklist 的底料锚行多一段「merged sha <12 位 hex>」= buildChecklist 拿到的文本的 sha12（termbase.sha12，与投影源锚行同一个函数）；
// 其余三个字段不变。status.mjs 读这一行判清单是否对着现行合并稿扫的（status.test.mjs TD1-）。

test("TD1-C1 buildChecklist 的底料锚行（S26）：以「- 底料锚：merged sha <sha12(mergedText)>｜」起头，整行 = 锚 + merged N 字符（N = 去代码后的底料量）+ chunk 数 + 双语锚对数（其余三个字段不变）、恰一行；底料一字之差 → 锚不同【改前红】", () => {
  const mergedText = "# 管线\n*Pipeline*\n\n管线搬运数据，第二条 pipeline 紧随。\n"; // 锚行紧随标题行 → 1 个双语锚对；没有代码 → 底料量 = 字符数
  const chunkTexts = [{ file: "translated-chunk-01.md", text: mergedText }, { file: "translated-chunk-02.md", text: "## 更多代理\n\n*More Agents*\n\n智能体调用管线。\n" }];
  const { checklist } = buildChecklist({ mergedText, glossaryEntries: [], chunkTexts, hasStyleCard: false, originalText: null });
  const lines = checklist.split("\n");
  assert.equal(lines[0], "# 全局一致性清单（供决策 subagent 只读此清单下结论；统稿轮 ≤2 的扫描底料）", "标题行不变");
  assert.equal(lines[1], "", "标题后的空行不变");
  assert.equal(lines[2], `- 底料锚：merged sha ${sha12(mergedText)}｜merged ${mergedText.length} 字符｜chunk 2 个｜双语锚对 1 个`, "底料锚行整行逐字（mergedText 没有代码 → 底料量 = 字符数）");
  assert.equal(lines.filter((l) => l.startsWith("- 底料锚：")).length, 1, "恰一行");
  const other = buildChecklist({ mergedText: `${mergedText}多一字。`, glossaryEntries: [], chunkTexts, hasStyleCard: false, originalText: null }).checklist;
  assert.ok(other.includes(`- 底料锚：merged sha ${sha12(`${mergedText}多一字。`)}｜merged ${mergedText.length + 4} 字符｜`), "底料一变 → 锚与底料量跟着变");
  assert.ok(!other.includes(`merged sha ${sha12(mergedText)}｜`), "旧锚不在");
});

test("TD1-C2 真实 CLI 跑出的清单带锚行（S26）：node consistency.mjs <workdir> → consistency-cct.md 第 3 行 = 「- 底料锚：merged sha <sha12(merged-draft.md)>｜merged N 字符｜chunk 2 个｜双语锚对 2 个」【改前红】", () => {
  const { dir, c1, c2 } = workdir();
  try {
    const cli = spawnSync(process.execPath, [SCRIPT, dir], { encoding: "utf-8" });
    assert.equal(cli.status, 0, cli.stdout + cli.stderr);
    const lines = fs.readFileSync(path.join(dir, "consistency-cct.md"), "utf-8").split("\n");
    assert.equal(lines[2], `- 底料锚：merged sha ${sha12(c1 + c2)}｜merged ${(c1 + c2).length} 字符｜chunk 2 个｜双语锚对 2 个`, "锚行逐字（merged-draft.md = c1 + c2，无代码）");
    assert.match(cli.stdout, /✅ 清单已写入/, "stdout 照旧");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TD1-C3 合并稿不在、回落交付物时锚是交付物（去元信息头后）的 sha（S26）；--help 写明这一句【改前红】", () => {
  const { dir } = workdir();
  try {
    fs.rmSync(path.join(dir, "merged-draft.md"));
    const body = "# 引言\n*Introduction*\n";
    const withHead = `> **原文**：T\n> **作者**：\n> **来源**：\n> **翻译日期**：2026-09-01\n> **风格**：意译\n> **字数**：1（汉字）\n\n---\n\n${body}`;
    fs.writeFileSync(path.join(dir, "translated-cct-zh.md"), withHead, "utf-8");
    const r = runConsistency(dir);
    assert.equal(r.exitCode, 0, JSON.stringify(r.errors));
    assert.equal(r.checklist.split("\n")[2], `- 底料锚：merged sha ${sha12(body)}｜merged ${body.length} 字符｜chunk 2 个｜双语锚对 1 个`, "锚 = 去头后交付物正文的 sha12（不是带头的全文、也不是 merged-draft.md——它不在）");
    assert.ok(!r.checklist.includes(`merged sha ${sha12(withHead)}｜`), "不是带元信息头的全文的 sha");
    // --help 写明锚的来源与回落时的含义
    const cli = spawnSync(process.execPath, [SCRIPT, dir, "--help"], { encoding: "utf-8" });
    assert.equal(cli.status, 0, cli.stderr);
    assert.ok(cli.stdout.includes("merged sha"), "--help 写明底料锚：" + cli.stdout);
    assert.ok(cli.stdout.includes("回落交付物"), "--help 写明合并稿不在时锚是交付物（去元信息头）的 sha");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});


// ---------- TD3：零碎小修五处（S28；TC-D-03）——consistency 这头的两处：--help 退出码（第 1 处）、选表换 findGlossaryFile（第 2 处，零行为变化——
// 对旧树不可能红，留作钉子；变异证据记在 HANDOFF §4.6 这张卡的执行记录）。【改前红】= 对改前的树（949b3d1）实跑的颜色。
// TD3-C3 的断言 (b) 要用 findGlossaryFile；import 写在文末（ESM 的 import 声明提升，位置不限）：既有的一行不动。
import { findGlossaryFile } from "../../termbase.mjs";

test("TD3-C1 【改前红】--help 退出码（S28 第 1 处）：node consistency.mjs --help / -h（不带目录）→ 退出 0 且打印用法（只走 stdout）；带目录 + --help → 也是 0、只打印用法不出清单——--help 是在问用法，不是用法错，十个 CLI 同一个契约", () => {
  for (const flag of ["--help", "-h"]) {
    const r = spawnSync(process.execPath, [SCRIPT, flag], { encoding: "utf-8" });
    assert.equal(r.status, 0, `${flag}（不带目录）应退出 0：${r.stdout}${r.stderr}`);
    assert.match(r.stdout, /^consistency\.mjs — Step 8 统稿清单全量扫描/);
    assert.ok(r.stdout.includes("用法: node consistency.mjs <workdir>"), `${flag} 打印用法`);
    assert.equal(r.stderr, "", `${flag} 不走 stderr`);
  }
  const { dir } = workdir();
  try {
    const r = spawnSync(process.execPath, [SCRIPT, dir, "--help"], { encoding: "utf-8" });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /^consistency\.mjs — Step 8 统稿清单全量扫描/);
    assert.ok(!fs.existsSync(path.join(dir, "consistency-cct.md")), "带目录 --help 只打印用法、不出清单");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TD3-C2 （钉子，改前绿）不给目录、不给 --help → 退出 1 且打印用法、不写盘（cwd 里不出现任何文件）：--help 的让步不扩到「没给目录」本身", () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "td3c2-"));
  try {
    const r = spawnSync(process.execPath, [SCRIPT], { encoding: "utf-8", cwd });
    assert.equal(r.status, 1);
    assert.match(r.stdout, /^consistency\.mjs — Step 8 统稿清单全量扫描/);
    assert.equal(r.stderr, "");
    assert.deepEqual(fs.readdirSync(cwd), [], "不写盘");
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});

// TD3-C3 的夹具：四份术语表，建立顺序 m、z、a、n。为什么这样建：本用例靠"目录序第一个不是按名字排序的首 / 末"才能分辨"选法改成排序取首 / 取末"
// 的变异，而目录序由文件系统决定、用例控制不了——目录序若是建立顺序（线性目录）第一个是 m，若是建立的倒序（旧内核的 tmpfs）第一个是 n，
// 两头都是"名字居中"的那个；"排序取第一个"会选 a、"取最后一个"会选 z，都与它不同。实测本机（ext4 与 tmpfs）的目录序与建立顺序无关、
// 就是字节序（= JS 的 sort() 序），第一个恒为 a——"排序取第一个"在本机是等价变异（.find() 与 .sort()[0] 同值），靠目录序算期望的夹具
// 原理上杀不死；"取最后一个"那一支能红。用例里以诊断行记下实得顺序与对哪一支敏感。
const TD3_TERM_OF = { "glossary-m.md": "alpha", "glossary-z.md": "beta", "glossary-a.md": "gamma", "glossary-n.md": "delta" };
const TD3_ZH_OF = { alpha: "甲", beta: "乙", gamma: "丙", delta: "丁" };

test("TD3-C3 （钉子，改前绿）选表（S28 第 2 处）：四份 glossary-* 并存时，consistency.mjs 读的表 = 目录序第一个 glossary-*（测试自己用 readdirSync().find 算，不经 findGlossaryFile——两边一起动，变异就永远不红）；findGlossaryFile(dir) 返回同一路径；① 表里没有其余三份表的术语", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "td3c3-"));
  try {
    fs.writeFileSync(path.join(dir, "original-td3c3.md"), "# T\n\nOriginal.\n", "utf-8");
    const merged = "# 甲乙丙丁\n\nalpha、beta、gamma、delta 各出现一处。\n";
    fs.writeFileSync(path.join(dir, "merged-draft.md"), merged, "utf-8");
    fs.mkdirSync(path.join(dir, "translated-chunks"));
    fs.writeFileSync(path.join(dir, "translated-chunks", "translated-chunk-01.md"), merged, "utf-8");
    for (const name of ["glossary-m.md", "glossary-z.md", "glossary-a.md", "glossary-n.md"]) {
      const term = TD3_TERM_OF[name];
      fs.writeFileSync(path.join(dir, name), `| English Term | Translation |\n|---|---|\n| ${term} | ${TD3_ZH_OF[term]} |\n`, "utf-8");
    }
    const first = fs.readdirSync(dir).find((f) => /^glossary-/.test(f));
    assert.ok(Object.hasOwn(TD3_TERM_OF, first), `目录序第一个 glossary-* 是四份之一（实得 ${first}）`);
    // 夹具对变异的敏感性取决于文件系统的目录序（只记诊断，不判——目录序不是用例能控制的）：目录序第一个若是"名字居中"的那个，排序取首 / 取末
    // 两种变异都选到别的文件；若恰是按名字排序的首 / 末，本用例就对那一支不敏感
    const bySort = Object.keys(TD3_TERM_OF).sort();
    t.diagnostic(
      `目录序第一个 glossary-* = ${first}；` +
        (first === bySort[0] || first === bySort.at(-1)
          ? `与按名字排序的首 / 末重合——本用例对 ${first === bySort[0] ? ".sort()[0]" : ".sort().at(-1)"} 一支的变异不敏感（本机目录序 = 字节序，等价变异）`
          : "是居中名——排序取首 / 取末两种变异都会选到别的文件")
    );
    const want = TD3_TERM_OF[first];
    // (a) 真实 CLI 跑出的清单的 ① 表：术语 = 目录序第一份表里的那条
    const cli = spawnSync(process.execPath, [SCRIPT, dir, "--json"], { encoding: "utf-8" });
    assert.equal(cli.status, 0, cli.stdout + cli.stderr);
    const j = JSON.parse(cli.stdout);
    assert.deepEqual(j.stats.termFlags.map((f) => f.term), [want]);
    const section1 = j.checklist.split("## ②")[0];
    assert.ok(section1.includes(`| ${want} | ${TD3_ZH_OF[want]} |`), `① 表里有「${want}」`);
    // (c) 其余三份表的术语不在 ① 表
    for (const other of Object.values(TD3_TERM_OF).filter((t) => t !== want)) {
      assert.ok(!section1.includes(`| ${other} |`), `① 表里不该有「${other}」（它只在别的 glossary-* 里）`);
    }
    // (b) findGlossaryFile 选的是同一个文件（规格说的"同义反复，留作钉子"）
    assert.equal(findGlossaryFile(dir), path.join(dir, first));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- TC-E-01（S32 第 1–5 条）：清单 ① 分两层与出处 ----------
// 新名字走 namespace import（文末这一行，ESM 的 import 声明提升、位置不限）：具名 import 一个改前的树上不存在的导出会让整个文件
// 加载失败，红就落不到断言上；namespace import 下 cons.xxx 是 undefined，调用即抛、该条红，其余照常。
// 【改前红】= 对改前的树（f78d44c）实跑的颜色；TE1-A8 是钉子（空层的两句写法与改前逐字相同）。
import * as cons from "../../consistency.mjs";

test("TE1-A1 【改前红】classifyTermHit 三条判法（纯函数）：(a) 与连字符标识符相连 → proper；(b) 多词且每个词以大写起头 → proper、否则 prose；(c) 单个大写词只在紧邻另一个大写词（可隔空白 / 一个顿号或逗号，句号不算）时 → proper，否则 prose", () => {
  // 手算（按次序判，命中即返回）：
  //  (a) before 以「字母或数字 + -」结尾（基于 SWE- / BioSecBench-）或 after 以「- + 字母或数字」起头 → proper
  //  (b) "Code Review" 两词都大写起头 → proper；"Linear attention" 第二词小写 → prose；"agent sdk" → prose
  //  (c) "Agent" 左邻 Claude → proper；左邻「，到 」、右邻「、再到 Co-work」——两侧紧邻的都不是英文词（、再到 不在 [A-Za-z0-9+#.-] 里）→ prose；
  //      "Introduction" 左「这是 」右「 的正文。」都没有英文邻词 → prose（单独一个大写词留在主表——TA11-2 那条钉子的根据）；
  //      "Superintelligence、" 隔一个顿号 → 左邻 Superintelligence → proper；"Superintelligence、 " 顿号后带空白 → 同；
  //      "The End. " 以句号结尾 → 没有左邻，右邻「登场」不是英文 → prose（句号隔开的是两句）；右邻 Laboratory → proper
  const c = cons.classifyTermHit;
  assert.equal(c({ token: "agent", before: "基于 SWE-", after: " 的" }), "proper");
  assert.equal(c({ token: "Refusal", before: "BioSecBench-", after: "" }), "proper");
  assert.equal(c({ token: "Code Review", before: "", after: " 服务" }), "proper");
  assert.equal(c({ token: "Linear attention", before: "> ", after: "/ 维持" }), "prose");
  assert.equal(c({ token: "agent sdk", before: "用 ", after: " 跑" }), "prose");
  assert.equal(c({ token: "Agent", before: "由 Claude ", after: " SDK 提供" }), "proper");
  assert.equal(c({ token: "Agent", before: "，到 ", after: "、再到 Co-work" }), "prose");
  assert.equal(c({ token: "Introduction", before: "这是 ", after: " 的正文。" }), "prose");
  assert.equal(c({ token: "Agent", before: "Superintelligence、", after: " 登场" }), "proper");
  assert.equal(c({ token: "Agent", before: "Superintelligence、 ", after: " 登场" }), "proper");
  assert.equal(c({ token: "Agent", before: "The End. ", after: " 登场" }), "prose");
  assert.equal(c({ token: "Agent", before: "由 ", after: " Laboratory 提供" }), "proper");
});

test("TE1-A2 【改前红】分层：主表只含正文裸英文（stats.termFlags）、专名层另列（stats.termFlagsProper）、两层各按术语表条目的次序；① 整节逐字（两层都非空时的版式）", () => {
  // 手算：底料三行。agent 两处——第 2 行「由 Claude Agent SDK 提供。」里的 Agent 左邻 Claude → proper；第 3 行「单独一句 Agent。」
  //       左右没有英文邻词 → prose。Introduction 一处——第 1 行「这是 Introduction 的正文。」单独一个大写词 → prose。
  //       术语表次序 agent、Introduction → 主表 [agent rawCount 1, Introduction rawCount 1]；专名层 [agent count 1，第 2 行]。
  //       originalText: null → 主表两项 sourceCount / zhCount 都是 null、表里渲染成 —；主表前有「原文对照不可得」那一句。
  const mergedText = "这是 Introduction 的正文。\n由 Claude Agent SDK 提供。\n单独一句 Agent。\n";
  const glossaryEntries = parseGlossary("| English Term | Translation | C |\n|---|---|---|\n| agent | 智能体 | c |\n| Introduction | 引言 | c |\n");
  const { checklist, stats } = cons.buildChecklist({ mergedText, glossaryEntries, chunkTexts: [], hasStyleCard: false, originalText: null });
  assert.deepEqual(stats.termFlags.map((f) => f.term), ["agent", "Introduction"]);
  assert.deepEqual(stats.termFlags.map((f) => f.rawCount), [1, 1]);
  assert.deepEqual(stats.termFlagsProper, [{ term: "agent", declared: "智能体", count: 1, sites: [{ line: 2, text: "由 Claude Agent SDK 提供。" }] }]);
  assert.ok(checklist.includes("| agent | 智能体 | 1 |"), "主表有 agent");
  assert.ok(checklist.includes("| Introduction | 引言 | 1 |"), "主表有 Introduction（单独一个大写词留在主表）");
  assert.ok(checklist.includes("  - agent → 智能体：1 处（第 2 行「由 Claude Agent SDK 提供。」）"), "专名层一行一处");
  assert.equal(
    checklist.slice(checklist.indexOf("## ①"), checklist.indexOf("## ②")),
    "## ① 术语表面形式不一致（glossary 已定译，正文仍残留裸英文）\n\n" +
      "- 原文对照不可得（读不到 chunks/ 的 chunk 文件）——后两列记 —，不是 0。\n\n" +
      "| 术语 | 已定译法 | 正文裸英文出现次数 | 原文出现次数 | 译名出现次数 | 出处 |\n" +
      "|------|----------|----------------------|--------------|--------------|------|\n" +
      "| agent | 智能体 | 1 | — | — | 第 3 行「单独一句 Agent。」 |\n" +
      "| Introduction | 引言 | 1 | — | — | 第 1 行「这是 Introduction 的正文。」 |\n" +
      "\n" +
      "- **专名 / 标识符里的命中（不计入残留数，备查）**\n" +
      "  - agent → 智能体：1 处（第 2 行「由 Claude Agent SDK 提供。」）\n\n",
    "① 整节逐字"
  );
});

test("TE1-A3 【改前红】出处：(i) 多行围栏之后的命中行号与底料相同；(ii) 该行 trim 后长于 40 个码元 → 前 40 个 + …；(iii) 竖线转义成 \\|；(iv) 多处只列前 3 处 + 「…共 K 处」、恰好 3 处不带", () => {
  const glossaryEntries = parseGlossary("| English Term | Translation | C |\n|---|---|---|\n| agent | 智能体 | c |\n");
  const scan = (mergedText) => cons.buildChecklist({ mergedText, glossaryEntries, chunkTexts: [], hasStyleCard: false, originalText: null });
  // (i) 手算：底料 8 行——1「# 标题」2 空 3「```」4「code」5「agent」6「```」7 空 8「正文 agent 一处。」。
  //     围栏（第 3–6 行）整块剥掉、换行原位 → 掩码仍是 8 行、与底料等长；第 5 行的 agent 在掩码上是空白、不算；第 8 行的 agent 小写 → prose，
  //     line = 命中之前有 7 个换行 + 1 = 8。若掩码不保留换行（缺省路径的单空格替换），围栏那 4 行并成 1 行，第 8 行的命中会落到第 5 行——行号错。
  const fenced = ["# 标题", "", "```", "code", "agent", "```", "", "正文 agent 一处。"].join("\n");
  assert.equal(cons.termMask(fenced).split("\n").length, 8, "掩码 8 行");
  assert.equal(cons.termMask(fenced).length, fenced.length, "掩码与底料等长");
  const r1 = scan(fenced);
  assert.equal(r1.stats.termFlags.length, 1);
  assert.equal(r1.stats.termFlags[0].rawCount, 1);
  assert.deepEqual(r1.stats.termFlags[0].sites, [{ line: 8, text: "正文 agent 一处。" }]);
  assert.ok(r1.checklist.includes("| agent | 智能体 | 1 | — | — | 第 8 行「正文 agent 一处。」 |"), "清单出处写第 8 行");
  // (ii) 手算：该行 = 41 个「甲」+ 空格 + agent → trim 后 47 个码元 > 40 → text = 前 40 个「甲」+ 「…」
  const r2 = scan(`${"甲".repeat(41)} agent\n`);
  assert.deepEqual(r2.stats.termFlags[0].sites, [{ line: 1, text: `${"甲".repeat(40)}…` }]);
  // (iii) 手算：底料一行「| agent | 说明 |」→ text 里的竖线写成 \| → 出处格 = 第 1 行「\| agent \| 说明 \|」
  const r3 = scan("| agent | 说明 |");
  assert.ok(r3.checklist.includes("| 第 1 行「\\| agent \\| 说明 \\|」 |"), "竖线转义：" + r3.checklist.split("\n").find((l) => l.includes("智能体")));
  assert.ok(!r3.checklist.includes("「| agent | 说明 |」"), "未转义的竖线不在");
  // (iv) 手算：agent 在 4 行里各一处（行首，after「 X。」没有英文邻词 → 全 prose）→ 出处串 = 第 1 / 2 / 3 行 + 「 …共 4 处」；3 行时三处都列、不带「…共」
  const four = scan("agent 一。\nagent 二。\nagent 三。\nagent 四。\n");
  assert.ok(four.checklist.includes("| agent | 智能体 | 4 | — | — | 第 1 行「agent 一。」；第 2 行「agent 二。」；第 3 行「agent 三。」 …共 4 处 |"), four.checklist.split("\n").find((l) => l.includes("智能体")));
  const three = scan("agent 一。\nagent 二。\nagent 三。\n");
  assert.ok(three.checklist.includes("| agent | 智能体 | 3 | — | — | 第 1 行「agent 一。」；第 2 行「agent 二。」；第 3 行「agent 三。」 |"), three.checklist.split("\n").find((l) => l.includes("智能体")));
  assert.ok(!three.checklist.includes("…共"), "恰好 3 处不带「…共」");
});

test("TE1-A4 【改前红】元信息行与 HTML 注释不进视图：「> **原文**：…」与 <!-- … --> 里的术语不算命中，其后的正文行照常是命中；半角冒号 / 行首空白 / > 后无空格的元信息行同判", () => {
  const glossaryEntries = parseGlossary("| English Term | Translation | C |\n|---|---|---|\n| playbook | 手册 | c |\n");
  const scan = (mergedText) => cons.buildChecklist({ mergedText, glossaryEntries, chunkTexts: [], hasStyleCard: false, originalText: null });
  // 手算：第 1 行元信息行（> **原文**： 起头到行尾）整行剥；第 2 行 HTML 注释整段剥；第 3 行「正文 playbook 一处。」小写 → prose。
  //       termFlags 1 条 rawCount 1、sites = [{ line: 3 }]；专名层空。若元信息行不剥 → 第 1 行多一处 prose、rawCount 2。
  const r = scan("> **原文**：The playbook\n<!-- playbook 注释 -->\n正文 playbook 一处。\n");
  assert.equal(r.stats.termFlags.length, 1);
  assert.equal(r.stats.termFlags[0].rawCount, 1);
  assert.deepEqual(r.stats.termFlags[0].sites, [{ line: 3, text: "正文 playbook 一处。" }]);
  assert.deepEqual(r.stats.termFlagsProper, []);
  // 手算：「  > **Source**: playbook」（行首空白 + 半角冒号）与「>**来源**：playbook」（> 后无空格）都整行剥 → 只有第 3 行 1 处
  const r2 = scan("  > **Source**: playbook\n>**来源**：playbook\n正文 playbook 一处。\n");
  assert.equal(r2.stats.termFlags[0].rawCount, 1);
  assert.deepEqual(r2.stats.termFlags[0].sites, [{ line: 3, text: "正文 playbook 一处。" }]);
});

test("TE1-A5 【改前红】stats 与人话行（真实 CLI）：一个正文命中 + 一个专名命中 → --json 的 stats.termFlags 长度 1、stats.termFlagsProper 是长度 1 的数组；不带 --json 时 stdout「术语残留 1」= 主表的术语数", () => {
  // 手算：第 1 行「正文 agent 一处。」小写 → prose；第 2 行「由 Claude Agent SDK 提供。」左邻 Claude → proper。
  //       主表 [agent] 长度 1；专名层 [agent] 长度 1；人话行数的是 stats.termFlags.length → 「术语残留 1」。
  const { dir } = workdir();
  try {
    fs.writeFileSync(path.join(dir, "merged-draft.md"), "正文 agent 一处。\n由 Claude Agent SDK 提供。\n", "utf-8");
    fs.writeFileSync(path.join(dir, "glossary-cct.md"), "| English Term | Translation | C |\n|---|---|---|\n| agent | 智能体 | c |\n", "utf-8");
    const run = spawnSync(process.execPath, [SCRIPT, dir, "--json"], { encoding: "utf-8" });
    assert.equal(run.status, 0, run.stderr);
    const j = JSON.parse(run.stdout);
    assert.equal(j.stats.termFlags.length, 1);
    assert.equal(j.stats.termFlags[0].rawCount, 1);
    assert.deepEqual(j.stats.termFlags[0].sites, [{ line: 1, text: "正文 agent 一处。" }]);
    assert.ok(Array.isArray(j.stats.termFlagsProper) && j.stats.termFlagsProper.length === 1, "stats.termFlagsProper 在、长度 1：" + JSON.stringify(j.stats.termFlagsProper));
    assert.equal(j.stats.termFlagsProper[0].count, 1);
    const cli = spawnSync(process.execPath, [SCRIPT, dir], { encoding: "utf-8" });
    assert.equal(cli.status, 0, cli.stdout + cli.stderr);
    assert.match(cli.stdout, /术语残留 1｜/, cli.stdout);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TE1-A6 【改前红】同一术语两层都有：「Claude Agent SDK 与 agent 并存，Agent Laboratory 也在。」→ 主表 agent rawCount 1（第 1 行）、专名层 agent count 2", () => {
  // 手算：三处 agent——「Claude Agent SDK」左邻 Claude → proper；「与 agent 并存，」小写 → prose；「，Agent Laboratory 也在」
  //       左邻 agent（小写，不算）右邻 Laboratory（大写）→ proper。主表 rawCount 1；专名层 count 2；两层都有 agent。
  const mergedText = "Claude Agent SDK 与 agent 并存，Agent Laboratory 也在。\n";
  const glossaryEntries = parseGlossary("| English Term | Translation | C |\n|---|---|---|\n| agent | 智能体 | c |\n");
  const { checklist, stats } = cons.buildChecklist({ mergedText, glossaryEntries, chunkTexts: [], hasStyleCard: false, originalText: null });
  assert.deepEqual(stats.termFlags.map((f) => [f.term, f.rawCount]), [["agent", 1]]);
  assert.deepEqual(stats.termFlags[0].sites.map((s) => s.line), [1]);
  assert.deepEqual(stats.termFlagsProper.map((f) => [f.term, f.count]), [["agent", 2]]);
  assert.ok(checklist.includes("| agent | 智能体 | 1 |"), "主表有它");
  assert.ok(checklist.includes("  - agent → 智能体：2 处（"), "专名层也有它");
});

test("TE1-A7 【改前红】主表空、专名层非空：① 只写「- 正文无残留。」、不出表，下面接专名层的标题行与各行（整节逐字）", () => {
  // 手算：只有「由 Claude Agent SDK 提供。」一处 → proper；主表空 → 「- 正文无残留。」（不是「无残留」——专名层还有）；
  //       版式：标题、空行、「- 正文无残留。」、空行、专名层标题行、缩进两格的一行、空行 → 然后 ## ②。
  const mergedText = "由 Claude Agent SDK 提供。\n";
  const glossaryEntries = parseGlossary("| English Term | Translation | C |\n|---|---|---|\n| agent | 智能体 | c |\n");
  const { checklist, stats } = cons.buildChecklist({ mergedText, glossaryEntries, chunkTexts: [], hasStyleCard: false, originalText: null });
  assert.deepEqual(stats.termFlags, []);
  assert.equal(stats.termFlagsProper.length, 1);
  assert.ok(!checklist.includes("- 无残留。"), "不是「无残留」");
  assert.ok(!checklist.includes("| 术语 | 已定译法 |"), "主表空时不出表");
  assert.equal(
    checklist.slice(checklist.indexOf("## ①"), checklist.indexOf("## ②")),
    "## ① 术语表面形式不一致（glossary 已定译，正文仍残留裸英文）\n\n" +
      "- 正文无残留。\n\n" +
      "- **专名 / 标识符里的命中（不计入残留数，备查）**\n" +
      "  - agent → 智能体：1 处（第 1 行「由 Claude Agent SDK 提供。」）\n\n",
    "① 整节逐字"
  );
});

test("TE1-A8 （钉子，改前绿）空层的写法：(a) 两层都空 → 「- 无残留。」恰一次、没有专名层的标题行、整节与改前逐字相同；(b) 主表非空、专名层空 → 出表、没有「- 无残留。」与「- 正文无残留。」、没有专名层标题行", () => {
  const glossaryEntries = parseGlossary("| English Term | Translation | C |\n|---|---|---|\n| agent | 智能体 | c |\n");
  const run = (mergedText) => cons.buildChecklist({ mergedText, glossaryEntries, chunkTexts: [], hasStyleCard: false, originalText: null }).checklist;
  // (a) 手算：底料没有 agent → 两层都空 → 「- 无残留。」（与改前同一句）
  const a = run("正文没有术语。\n");
  assert.equal(a.split("- 无残留。").length - 1, 1, "「- 无残留。」恰一次");
  assert.ok(!a.includes("专名 / 标识符里的命中"), "没有专名层");
  assert.equal(a.slice(a.indexOf("## ①"), a.indexOf("## ②")), "## ① 术语表面形式不一致（glossary 已定译，正文仍残留裸英文）\n\n- 无残留。\n\n");
  // (b) 手算：「正文 agent 一处。」小写 → 只在主表
  const b = run("正文 agent 一处。\n");
  assert.ok(b.includes("| 术语 | 已定译法 |") && b.includes("| agent | 智能体 | 1 |"), "出表");
  assert.ok(!b.includes("- 无残留。") && !b.includes("- 正文无残留。"), "没有两句无残留");
  assert.ok(!b.includes("专名 / 标识符里的命中"), "没有专名层标题行");
});

test("TE1-A9 【改前红】回落交付物时行号以底料（去元信息头后的文本）起算：交付物「> **原文**：T / --- / 正文 pipeline 一处。」→ sites = [{ line: 1 }]", () => {
  // 手算：交付物去头（> **原文**： 起头、首个 --- 止、再去掉开头的一个换行）→ 底料 = 「正文 pipeline 一处。\n」→ 命中在第 1 行。
  const { dir } = workdir();
  try {
    fs.rmSync(path.join(dir, "merged-draft.md"));
    fs.writeFileSync(path.join(dir, "translated-cct-zh.md"), "> **原文**：T\n\n---\n\n正文 pipeline 一处。\n", "utf-8");
    const r = runConsistency(dir);
    assert.equal(r.exitCode, 0, JSON.stringify(r.errors));
    assert.equal(r.stats.termFlags.length, 1);
    assert.deepEqual(r.stats.termFlags[0].sites, [{ line: 1, text: "正文 pipeline 一处。" }]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- TC-E-02（S32 第 6–10 条）：③ 对照原文、⑥⑦ 换取样视图、剥离正则只留一份 ----------
// 新名字走文末的 namespace import cons（cons.extraHeadingSkips / cons.proseOnly）：改前的树上 extraHeadingSkips 不存在，调用即抛、该条红，其余照常。
// 【改前红】= 对改前的树（6e8ebce）实跑的颜色；TE1-B8 是钉子（proseOnly 只换正则的来源、输出不变）。

test("TE1-B1 【改前红】extraHeadingSkips（纯函数）：按「几 → 几」逐类做多次集相减——只列译文多出来的，原文也有的抵消并计入 sameCount", () => {
  // 手算：(a) 原文 {2 → 4: 1, 1 → 3: 1}；译文四个里第一个 1 → 3 与 2 → 4 各抵消原文的一处（sameCount 2）、余下两个 1 → 3 是多出来的
  //       (b) 原文里没有这一类 → 照列、sameCount 0    (c) 译文比原文少：抵消一处、没有多出来的    (d) 两边都空
  //       (e) 类的写法与 checkFormat 一致：# 甲 → ### 乙 = 跳两级 = 「1 → 3」
  const f = cons.extraHeadingSkips;
  assert.deepEqual(f(["1 → 3", "1 → 3", "2 → 4", "1 → 3"], ["2 → 4", "1 → 3"]), { extra: ["1 → 3", "1 → 3"], sameCount: 2 });
  assert.deepEqual(f(["1 → 3"], []), { extra: ["1 → 3"], sameCount: 0 });
  assert.deepEqual(f(["1 → 3"], ["1 → 3", "1 → 3"]), { extra: [], sameCount: 1 });
  assert.deepEqual(f([], []), { extra: [], sameCount: 0 });
  assert.deepEqual(checkFormat("# 甲\n\n### 乙\n").headingSkips, ["1 → 3"]);
});

test("TE1-B2 【改前红】③ 清单文本（真实 CLI：runConsistency）：只列译文多出来的跳级 + 下一行「另有 N 处与原文相同」；原文没有跳级 → 全列、无「另有」；原文不可得 → 全列 + 「（未对照原文）」、无「另有」；原文不可得且无跳级 → 「无（未对照原文）」", () => {
  // 手算：merged = # 甲 / ### 乙 / # 丙 / ### 丁 / # 戊 / ### 己 → 级别 1,3,1,3,1,3 → 跳级 1 → 3 三处；
  //       原文 chunk = # 甲 / ### 乙 / # 丙 / ## 丁 / # 戊 / ## 己 → 级别 1,3,1,2,1,2 → 跳级 1 → 3 一处；
  //       多次集相减 → 多出来 1 → 3 ×2、相同 1 处 → 「- 标题跳级：1 → 3、1 → 3」+「- 另有 1 处与原文相同（原文如此）。」
  //       原文 = # 甲 / ## 乙 / # 丙 / ## 丁 / # 戊 / ## 己 → 级别 1,2,1,2,1,2 → 没有跳级 → 译文三处全列、sameCount 0 → 不出「另有」
  //       改前：③ 不对照原文，(a) 写的是「- 标题跳级：1 → 3、1 → 3、1 → 3」、也没有「另有」那一行
  const { dir } = workdir();
  try {
    fs.writeFileSync(path.join(dir, "merged-draft.md"), "# 甲\n\n### 乙\n\n# 丙\n\n### 丁\n\n# 戊\n\n### 己\n", "utf-8");
    const cdir = path.join(dir, "chunks");
    fs.mkdirSync(cdir);
    const chunk = (text) => fs.writeFileSync(path.join(cdir, "chunk-01-sec1.md"), text, "utf-8");
    const linesStarting = (text, prefix) => text.split("\n").filter((l) => l.startsWith(prefix));
    // (a) 原文一处跳级
    chunk("# 甲\n\n### 乙\n\n# 丙\n\n## 丁\n\n# 戊\n\n## 己\n");
    const a = runConsistency(dir);
    assert.equal(a.exitCode, 0, JSON.stringify(a.errors));
    const la = a.checklist.split("\n");
    const ia = la.indexOf("- 标题跳级：1 → 3、1 → 3");
    assert.ok(ia !== -1, "只列多出来的两处——实得：" + la.filter((l) => l.includes("标题跳级")).join(" | "));
    assert.equal(la[ia + 1], "- 另有 1 处与原文相同（原文如此）。", "下一行恰是「另有」一句");
    assert.equal(linesStarting(a.checklist, "- 另有").length, 1, "以「- 另有」起头的行恰一条");
    // (b) 原文一处跳级也没有
    chunk("# 甲\n\n## 乙\n\n# 丙\n\n## 丁\n\n# 戊\n\n## 己\n");
    const b = runConsistency(dir).checklist;
    assert.ok(b.includes("- 标题跳级：1 → 3、1 → 3、1 → 3"), "三处全列");
    assert.equal(linesStarting(b, "- 另有").length, 0, "没有「另有」");
    // (c) 原文不可得（删掉 chunks/）
    fs.rmSync(cdir, { recursive: true, force: true });
    const c = runConsistency(dir).checklist;
    assert.ok(c.includes("- 标题跳级：1 → 3、1 → 3、1 → 3（未对照原文）"), "全列 + 未对照原文");
    assert.equal(linesStarting(c, "- 另有").length, 0, "没有「另有」");
    // (d) 原文不可得且没有跳级
    fs.writeFileSync(path.join(dir, "merged-draft.md"), "# 甲\n\n## 乙\n\n### 丙\n", "utf-8");
    const d = runConsistency(dir).checklist;
    assert.ok(d.includes("- 标题跳级：无（未对照原文）"), "无 + 未对照原文");
    assert.equal(linesStarting(d, "- 另有").length, 0, "没有「另有」");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TE1-B3 【改前红】⑥ 末尾是 SVG 的 chunk（seamEntries）：「上文末」是 SVG 之前的正文、「下文首」去掉开头的 HTML 注释", () => {
  // 手算：a.md 的视图 = "第一段正文。\n\n收尾的一句话。\n\n \n"（SVG 换成一个空格）→ trim → 「第一段正文。\n\n收尾的一句话。」（不到 80 字符，不截）；
  //       b.md 的视图 = " \n机器人从示范中学习。\n"（HTML 注释换成一个空格）→ trim → 「机器人从示范中学习。」
  //       改前（proseOnly 不剥 SVG 与注释）：tail 以 </svg> 收尾、head 以 <!-- p57 --> 起头。
  const seams = seamEntries([
    { file: "a.md", text: "第一段正文。\n\n收尾的一句话。\n\n<svg viewBox=\"0 0 10 10\"><text x=\"1\">label</text></svg>\n" },
    { file: "b.md", text: "<!-- p57 -->\n机器人从示范中学习。\n" },
  ]);
  assert.equal(seams[0].tail, "第一段正文。\n\n收尾的一句话。");
  assert.equal(seams[0].head, "机器人从示范中学习。");
});

test("TE1-B4 【改前红】⑥ 行内代码留在窗口里（seamEntries；与 proseOnly 的差别）：`report.md`、`intent.md` 原样在", () => {
  // 手算：视图不剥行内代码 → trim 后整串 58 个码元（< 80，不截）。改前（proseOnly 剥行内代码）：「第一份  提交之后，对  做出」。
  const seams = seamEntries([
    { file: "a.md", text: "前置说明。\n\n还度量同一变更的第一份 `report.md` 提交之后，对 `intent.md` 做出的修改次数。\n" },
    { file: "b.md", text: "下文。" },
  ]);
  assert.equal(seams[0].tail, "前置说明。\n\n还度量同一变更的第一份 `report.md` 提交之后，对 `intent.md` 做出的修改次数。");
});

test("TE1-B5 【改前红】⑦ 开头是元信息块 / HTML 注释 / YAML 头的 chunk，样本是正文段（styleSamples）", () => {
  // 手算：(a) 两行元信息行各换成一个空格 → 段「 \n \n」trim 后为空、被滤掉；首段「# 标题\n*Title*」去段首后为空、被滤掉 → 取到正文段
  //       (b) HTML 注释（跨三行）换成一个空格 → 段「 」为空 → 取到正文段
  //       (c) 文件开头的 YAML 头（首行 ---、下一行 title: 甲 是键值、到下一条 --- 线）整块去掉 → 只剩正文段
  //       改前（用原文、什么都不剥）：三个取到的分别是元信息块、HTML 注释、YAML 头本身。
  const s = styleSamples([
    { file: "a", text: "# 标题\n*Title*\n\n> **原文**：The Book\n> **来源**：https://example.com\n\n正文第一段从这里开始。\n" },
    { file: "b", text: "<!--\n由 PDF 转换而来\n-->\n\n正文首句出现在这里。\n" },
    { file: "c", text: "---\ntitle: 甲\nsource: https://example.com/a\n---\n\n正文首句在这里。\n" },
  ]);
  assert.deepEqual(s.map((x) => x.opening), ["正文第一段从这里开始。", "正文首句出现在这里。", "正文首句在这里。"]);
});

test("TE1-B6 【改前红】⑦「标题 + 锚行 + 正文同段」的 chunk，样本是正文首句（去段首的标题行 / 锚行，连续几行都去）；段落中间的标题行不动；全被跳过 / 整块只有标题与锚行 → 回落到第一个段（现行行为）", () => {
  // 手算：(a) 段「### 教机器人 / *Teaching robots* / 机器人从…」去段首两行 → 「机器人从示范中学习操作物体。人可以通过控制机器人来教。」（27 码元，不截）
  //       (b) 真实形态（soai）：<!-- p57 --> 先被视图换成一个空格；去段首「### 杠杆放大了」「*Leverage amplified*」，第三行 trim 后为空、不是标题 → 停；
  //           剩余「 \n韩国散户…」trim → 「韩国散户带着保证金贷款杀回存储股。」
  //       (c) 首行是正文 → 一行不去，整段保留（47 码元，< 100）：以「正文第一句在这里」起头、仍含「### 段中间的标题」
  //       (d) 表格段：去段首后仍是它；find 全跳过（| 起头）→ 回落 pool[0]
  //       (e) 整块只有标题与锚行：去段首后一个段都不剩 → pool = raw → find 跳过（# 起头）→ 回落 raw[0]
  //       改前：(a) 取到整段（标题起头）、(b) 取到「### 杠杆放大了…」整段；(c)(d)(e) 与改前相同
  const s = styleSamples([
    { file: "a", text: "### 教机器人\n*Teaching robots*\n机器人从示范中学习操作物体。人可以通过控制机器人来教。\n\n第二段正文。\n" },
    { file: "b", text: "### 杠杆放大了\n*Leverage amplified*\n<!-- p57 -->\n韩国散户带着保证金贷款杀回存储股。\n" },
    { file: "c", text: "正文第一句在这里，已经够长。\n### 段中间的标题\n*Mid Heading*\n接着还是同一段。\n" },
    { file: "d", text: "| 列 | 表 |\n|---|---|\n| 甲 | 乙 |\n" },
    { file: "e", text: "# 只有标题\n*Only Heading*\n" },
  ]);
  assert.equal(s[0].opening, "机器人从示范中学习操作物体。人可以通过控制机器人来教。");
  assert.equal(s[1].opening, "韩国散户带着保证金贷款杀回存储股。");
  assert.ok(s[2].opening.startsWith("正文第一句在这里") && s[2].opening.includes("### 段中间的标题"), s[2].opening);
  assert.equal(s[3].opening, "| 列 | 表 |\n|---|---|\n| 甲 | 乙 |");
  assert.equal(s[4].opening, "# 只有标题\n*Only Heading*");
});

test("TE1-B7 【改前红】⑦ 分隔线起头的段跳过（styleSamples）：「---」「***」不取，取后面的正文段", () => {
  // 手算：「---\n\n正文首句在这里。」：不是 YAML 头（首条 --- 之后那一行是空行、不是键值；后面也没有 --- 线）→ 视图原样；
  //       两段「---」「正文首句在这里。」；「---」被分隔线判法跳过 → 取正文。「***」同。改前取到的是「---」「***」本身。
  const s = styleSamples([{ file: "a", text: "---\n\n正文首句在这里。\n" }, { file: "b", text: "***\n\n正文首句在这里。\n" }]);
  assert.deepEqual(s.map((x) => x.opening), ["正文首句在这里。", "正文首句在这里。"]);
});

test("TE1-B8 （钉子，改前绿）proseOnly 只换正则的来源、输出不变：``` 围栏与行内代码剥（换成空串）、~~~ 围栏不剥；带围栏的底料 → 底料锚行逐字（merged 29 字符）", () => {
  // 手算：(1) 「甲\n```js\nconst a = 1;\n```\n乙 `code` 丙\n~~~\nx\n~~~\n丁」：``` 围栏整块去掉（闭合 ``` 后的 \n 留着）、`code` 去掉 → 「甲\n\n乙  丙\n~~~\nx\n~~~\n丁」
  //       (2) 「甲\n~~~\nx\n~~~\n乙 `code` 丙」：只有行内代码可去 → 「甲\n~~~\nx\n~~~\n乙  丙」
  //       (3) 「甲\n~~~\nx\n~~~\n乙」：没有 ``` 围栏、没有行内代码 → extractCode 三项都空 → 原样返回
  //       (4) 底料「# 管线\n*Pipeline*\n\n```js\npipeline();\n```\n\n管线搬运 `pipeline` 数据。\n」→ 去 ``` 围栏与行内代码后 29 个码元：
  //           「# 管线」4 + \n + 「*Pipeline*」10 + \n\n + \n（围栏后的那个）+ \n + 「管线搬运  数据。」9 + \n = 29；sha12 = f4a95e2f20a5（改前的树上实取）
  const p = cons.proseOnly;
  assert.equal(p("甲\n```js\nconst a = 1;\n```\n乙 `code` 丙\n~~~\nx\n~~~\n丁"), "甲\n\n乙  丙\n~~~\nx\n~~~\n丁");
  assert.equal(p("甲\n~~~\nx\n~~~\n乙 `code` 丙"), "甲\n~~~\nx\n~~~\n乙  丙");
  assert.equal(p("甲\n~~~\nx\n~~~\n乙"), "甲\n~~~\nx\n~~~\n乙");
  const mergedText = "# 管线\n*Pipeline*\n\n```js\npipeline();\n```\n\n管线搬运 `pipeline` 数据。\n";
  const { checklist } = cons.buildChecklist({ mergedText, glossaryEntries: [], chunkTexts: [], hasStyleCard: false, originalText: null });
  assert.equal(checklist.split("\n")[2], "- 底料锚：merged sha f4a95e2f20a5｜merged 29 字符｜chunk 0 个｜双语锚对 1 个");
});

// ---------- TC-E-08（S38.4）：出处行号的口径披露——回落交付物且去了元信息头时 ----------
//
// 为什么：5 个已交付运行的目录里都没有合并稿，交付后重扫清单读到的是交付物（去元信息头）。TC-E-01 之后 ① 带出处行号，行号按底料（去头之后的
// 文本）计，读者拿它去交付物文件里翻会差 9 行；而清单的行号与底料锚是同一份文本的行号，改口径锚就对不上——所以行号的算法不动，只在清单上
// 写明（HANDOFF 裁定 #44）。runConsistency 把去掉的行数 N 交给 buildChecklist；两层里任一层有命中时，① 的最前面出一行，另出 stats.lineOffset。
// 夹具沿用上面的 workdir()：交付物 6 行（两行元信息、空行、---、空行、正文），去掉 5 行、剩 1 行。

const TE7_HEAD = "> **原文**：T\n> **作者**：A\n\n---\n\n";
const TE7_NOTE = "- 出处行号按去掉元信息头之后的文本计——比交付物文件小 5 行。";
const TE7_H1 = "## ① 术语表面形式不一致（glossary 已定译，正文仍残留裸英文）";
// 回落交付物（带元信息头）扫一遍：换术语表、换正文
const te7Scan = (glossary, body) => {
  const { dir } = workdir();
  fs.rmSync(path.join(dir, "merged-draft.md"));
  fs.writeFileSync(path.join(dir, "glossary-cct.md"), glossary, "utf-8");
  fs.writeFileSync(path.join(dir, "translated-cct-zh.md"), `${TE7_HEAD}${body}`, "utf-8");
  return { dir, r: runConsistency(dir) };
};
// ① 标题之后的第一行（空行不算）
const te7FirstAfterHeading = (checklist) => {
  const lines = checklist.split("\n");
  const h = lines.indexOf(TE7_H1);
  assert.ok(h >= 0, "① 的标题在：" + checklist);
  return lines.slice(h + 1).find((l) => l !== "");
};
const TE7_G_PIPELINE = "| English Term | Translation | C |\n|---|---|---|\n| pipeline | 管线 | c |\n";
const TE7_G_AGENT = "| English Term | Translation | C |\n|---|---|---|\n| Agent | 智能体 | c |\n";

test("TE7-5 【改前红】回落交付物且去了元信息头：① 标题之后的第一行是「- 出处行号按去掉元信息头之后的文本计——比交付物文件小 5 行。」、stats.lineOffset 是 5；出处的行号仍按去头之后的文本计（S38.4）", () => {
  // (a) 主表有命中
  {
    const { dir, r } = te7Scan(TE7_G_PIPELINE, "正文 pipeline 一处。\n");
    try {
      assert.equal(r.exitCode, 0, JSON.stringify(r.errors));
      assert.deepEqual([r.stats.termFlags.length, r.stats.termFlagsProper.length], [1, 0], "夹具自证——主表 1 条、专名层空：" + r.checklist);
      assert.equal(te7FirstAfterHeading(r.checklist), TE7_NOTE, r.checklist);
      assert.equal(r.checklist.split("\n").filter((l) => l.startsWith("- 出处行号按")).length, 1, "这一行只出一行");
      assert.strictEqual(r.stats.lineOffset, 5);
      assert.deepEqual(r.stats.termFlags[0].sites, [{ line: 1, text: "正文 pipeline 一处。" }], "出处的行号仍按去头之后的文本计（第 1 行）");
      // 「原文对照不可得」那一行（这个夹具没有 chunks/）在披露行之后
      assert.ok(r.checklist.indexOf("- 原文对照不可得") > r.checklist.indexOf(TE7_NOTE), "写在「原文对照不可得」之前：" + r.checklist);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
  // (b) 主表空、只有专名层有命中——同样出这一行
  {
    const { dir, r } = te7Scan(TE7_G_AGENT, "由 Claude Agent 负责。\n");
    try {
      assert.equal(r.exitCode, 0, JSON.stringify(r.errors));
      assert.deepEqual([r.stats.termFlags.length, r.stats.termFlagsProper.length], [0, 1], "夹具自证——主表空、专名层 1 条：" + r.checklist);
      assert.equal(te7FirstAfterHeading(r.checklist), TE7_NOTE, r.checklist);
      assert.strictEqual(r.stats.lineOffset, 5);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

test("TE7-6 【改前红】不出这一行的三种情形：扫合并稿、交付物没有头 → 没有这一行且 stats.lineOffset 是 null；去了头但 ① 两层都空 → 没有这一行且 stats.lineOffset 是 5（S38.4）", () => {
  // (a) 扫合并稿
  {
    const { dir } = workdir();
    try {
      const r = runConsistency(dir);
      assert.equal(r.exitCode, 0, JSON.stringify(r.errors));
      assert.ok(r.stats.termFlags.length === 1, "夹具自证——① 主表有命中：" + JSON.stringify(r.stats.termFlags.map((f) => f.term)));
      assert.ok(!r.checklist.includes("- 出处行号按"), "扫合并稿时不出这一行：" + r.checklist);
      assert.ok("lineOffset" in r.stats, "键恒在");
      assert.strictEqual(r.stats.lineOffset, null);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
  // (b) 交付物没有头（不以「> **原文**：」起头）
  {
    const { dir } = workdir();
    try {
      fs.rmSync(path.join(dir, "merged-draft.md"));
      fs.writeFileSync(path.join(dir, "translated-cct-zh.md"), "# 引言\n\n正文 pipeline 一处。\n", "utf-8");
      const r = runConsistency(dir);
      assert.equal(r.exitCode, 0, JSON.stringify(r.errors));
      assert.ok(r.stats.termFlags.length === 1, "夹具自证——① 主表有命中：" + JSON.stringify(r.stats.termFlags.map((f) => f.term)));
      assert.ok(!r.checklist.includes("- 出处行号按"), "交付物没有头时不出这一行：" + r.checklist);
      assert.strictEqual(r.stats.lineOffset, null);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
  // (c) 去了头、但 ① 两层都空
  {
    const { dir, r } = te7Scan(TE7_G_PIPELINE, "正文一处，没有残留。\n");
    try {
      assert.equal(r.exitCode, 0, JSON.stringify(r.errors));
      assert.deepEqual([r.stats.termFlags.length, r.stats.termFlagsProper.length], [0, 0], "夹具自证——两层都空：" + r.checklist);
      assert.ok(!r.checklist.includes("- 出处行号按"), "两层都空时不出这一行：" + r.checklist);
      assert.strictEqual(r.stats.lineOffset, 5);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

// 评估之后补的两条钉子（2026-12-30；评估 subagent 的变异 X13a / X15 全绿，HANDOFF §10 #75）：改前就是绿的，钉的是现行实现——
// 披露行后的空行让落盘件恰好多两行（新旧对拍的 (b) 靠它）；算 N 时按行拆开要认 \r\n（已交付的交付物都是 LF，但别处的可能是 CRLF）。
test("TE7-11 【评估后补·钉子】披露行后面跟一个空行：① 标题、披露行、空行，然后才是 ① 的其余各行（落盘件因此比改前恰多两行）", () => {
  const { dir, r } = te7Scan(TE7_G_PIPELINE, "正文 pipeline 一处。\n");
  try {
    assert.equal(r.exitCode, 0, JSON.stringify(r.errors));
    assert.equal(r.stats.termFlags.length, 1, "夹具自证——主表 1 条：" + r.checklist);
    const lines = r.checklist.split("\n");
    const h = lines.indexOf(TE7_H1);
    assert.ok(h >= 0, "① 的标题在：" + r.checklist);
    // 标题之后本来就有那个空行（L.push(标题, "")），所以披露行在 h + 2
    assert.equal(lines[h + 2], TE7_NOTE, r.checklist);
    assert.equal(lines[h + 3], "", "披露行后面是空行：" + r.checklist);
    assert.notEqual(lines[h + 4], "", "空行只有一行：" + r.checklist);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TE7-12 【评估后补·钉子】交付物是 CRLF 换行时 N 照样算对：元信息头 5 行都是 CRLF → 披露行写「小 5 行」、stats.lineOffset 是 5、出处的行号仍是 1", () => {
  // 与 TE7-5 (a) 同一份内容，只是换行全换成 \r\n
  const { dir } = workdir();
  try {
    fs.rmSync(path.join(dir, "merged-draft.md"));
    fs.writeFileSync(path.join(dir, "glossary-cct.md"), TE7_G_PIPELINE, "utf-8");
    fs.writeFileSync(path.join(dir, "translated-cct-zh.md"), `${TE7_HEAD}正文 pipeline 一处。\n`.replace(/\n/g, "\r\n"), "utf-8");
    const r = runConsistency(dir);
    assert.equal(r.exitCode, 0, JSON.stringify(r.errors));
    assert.deepEqual([r.stats.termFlags.length, r.stats.termFlagsProper.length], [1, 0], "夹具自证——主表 1 条：" + r.checklist);
    assert.equal(te7FirstAfterHeading(r.checklist), TE7_NOTE, r.checklist);
    assert.strictEqual(r.stats.lineOffset, 5);
    assert.equal(r.stats.termFlags[0].sites[0].line, 1, "出处的行号仍按去头之后的文本计");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
