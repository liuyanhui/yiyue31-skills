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
    assert.ok(r.checklist.includes("| 术语 | 已定译法 | 正文裸英文出现次数 | 原文出现次数 | 译名出现次数 |"), "① 表头五列");
    assert.ok(r.checklist.includes("| pipeline | 管线 | 1 | — | — |"), "新两列渲染成 —");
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
    assert.ok(r.checklist.includes("| agent | 智能体 | 1 | 4 | 3 |"), "① 表按五列出");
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
  assert.ok(checklist.includes("| pair | 配对 | 1 | 2 | 2 |"));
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
