// verify-mech.test.mjs — verify-mech.mjs 单元测试（node --test，文件内默认串行，符合低内存纪律）
//
// 覆盖：
//   - 原五项硬判的通过/打回（fork 源行为继承）
//   - fork 源对照测试：同一夹具上本脚本与 yiyue31-translator/scripts/verify-mechanical.js 判定一致
//   - 新四项各有单测：数字保真 / 散文残留英文 / 中英间距 / 防空洞化
//   - CLI 冒烟：退出码 / --json / verify-results.json 落盘（含 _note 与译文 sha）/ brief 阈值生效
//
// 运行：node --test scripts/test/unit/verify-mech.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

import { verify, parseBrief, parseProjection, numberVariants, extractNumbers, englishRuns, spacingViolations, paragraphUnits, stripMechanical, stripHeadingAnchors, fenceAwareAnnotationMatches, checkKeepList, parseWaivers, extractCode, duplicateAnnotations } from "../../verify-mech.mjs";
import { findDuplicateKeeps, isExemptAnnotation, parseLedger, parseSpecialPhrases, stripHeadingAnchors as stripHeadingAnchorsFromTermbase } from "../../termbase.mjs";

const require = createRequire(import.meta.url);
// fork 源只读引用（对照测试用；绝不回写）。路径：scripts/ → 上两级到 skills 根 → 兄弟 skill
// fork 源对照（translator 仓只读纪律）：scripts/test/unit/ 上溯 4 级到 yiyue31-skills 根
const forkVerify = require("../../../../yiyue31-translator/scripts/verify-mechanical.js").verify;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(__dirname, "..", "..", "verify-mech.mjs");

// ---------- 共用夹具 ----------

// 全过基线：五项旧 + 四项新均干净
const O_BASE = `# Architecture Overview

The system verifies integrity before delivery. It supports 1,024 threads with an 85% hit rate and stable IDs. See https://example.com/docs for details.

\`\`\`js
const x = verify(1);
\`\`\`

Use \`verify()\` to check the result.`;

const T_BASE = `# 架构总览

系统在交付前验证完整性。它支持 1,024 个线程，命中率达 85%，且 ID 稳定。详情见 https://example.com/docs 。

\`\`\`js
const x = verify(1);
\`\`\`

用 \`verify()\` 检查结果。`;

// 对照夹具的 keep-list 条目。TC-A-07 随规则更新：原为 integrity——译文完全没有它，会撞上 xl 独有的 keep-list-body
// （对照夹具不得触发它，文末 TA9 有专门的用例钉住）。现取 IDs：T_BASE 写成单数形 ID，继承检查 keep-list 按原样判
// （译文无 IDs 即 FAIL），keep-list-body 认单复数形态不报。
const KEEP = { keep: ["IDs"], properNouns: [], abbreviations: [] };

function checksOf(result) {
  return [...new Set(result.fails.map((f) => f.check))];
}

// 对照测试辅助：继承五项的判定须与 fork 源完全一致
function assertForkAgrees(name, o, t, opts = {}) {
  const mine = verify(o, t, opts);
  const fork = forkVerify(o, t, opts);
  assert.equal(mine.passed, fork.passed, `${name}: passed 与 fork 源不一致`);
  const INHERITED = ["code-block", "inline-code", "svg", "url", "keep-list", "marker-residue"];
  assert.deepEqual(
    checksOf(mine).filter((c) => INHERITED.includes(c)).sort(),
    checksOf(fork).sort(),
    `${name}: 继承项 FAIL 集合与 fork 源不一致`
  );
  return mine;
}

// ---------- 原五项（继承不回归） ----------

test("基线夹具全过（无 FAIL 无告警；不带 keepList——integrity 允许译出）", () => {
  const r = verify(O_BASE, T_BASE);
  assert.equal(r.passed, true);
  assert.deepEqual(r.fails, []);
  assert.equal(r.warns.length, 0);
  assertForkAgrees("基线", O_BASE, T_BASE);
});

test("代码块缺失 → code-block FAIL（与 fork 一致）", () => {
  const t = T_BASE.replace(/```js\nconst x = verify\(1\);\n```/, "");
  const r = assertForkAgrees("代码块缺失", O_BASE, t);
  assert.ok(checksOf(r).includes("code-block"));
});

test("M4 缺陷#3：无标注围栏=散文 mock 文档（可译不 verbatim）；有标注围栏仍 verbatim 硬判", () => {
  // 无标注围栏：原文英文示例文档 → 译文照译（结构/标识符保留）——不得 code-block FAIL
  const o = "Prose intro.\n\n```\n# Intent: claims status\nCustomers phone the contact center.\n```\n\nMore prose here.\n";
  const t = "引言。\n\n```\n# 意图：理赔状态自助服务\n客户打电话到客服中心询问。\n```\n\n后续散文。\n";
  const r = verify(o, t);
  assert.ok(!checksOf(r).includes("code-block"), `无标注围栏照译不应 FAIL：${JSON.stringify(r.fails)}`);
  // 同一围栏改为有语言标注（```yaml）→ 译文照译即 FAIL（真代码 verbatim 契约）
  const o2 = o.replace("```", "```yaml");
  const r2 = verify(o2, t);
  assert.ok(checksOf(r2).includes("code-block"), "有标注围栏照译应 FAIL");
  // extractCode 分流单元断言
  const c = extractCode(o + "\n```js\nconst x = 1;\n```\n");
  assert.equal(c.untagged.length, 1);
  assert.equal(c.blocks.length, 1);
  assert.equal(c.inline.length, 0);
});

test("行内代码被改动 → inline-code FAIL（与 fork 一致）", () => {
  const t = T_BASE.replace("`verify()`", "`verifyAll()`");
  const r = assertForkAgrees("行内代码误改", O_BASE, t);
  assert.ok(checksOf(r).includes("inline-code"));
});

test("SVG 字节不一致 → svg FAIL（与 fork 一致）", () => {
  const o = `Intro text.\n\n<svg width="10"><rect/></svg>`;
  const t = `引言文本。\n\n<svg width="20"><rect/></svg>`;
  const r = assertForkAgrees("SVG", o, t);
  assert.ok(checksOf(r).includes("svg"));
});

test("URL 缺失 → url FAIL（与 fork 一致）", () => {
  const t = T_BASE.replace("https://example.com/docs", "官方文档");
  const r = assertForkAgrees("URL 缺失", O_BASE, t);
  assert.ok(checksOf(r).includes("url"));
});

test("keep-list 条目被改写 → keep-list FAIL（与 fork 一致）", () => {
  // T_BASE 把 IDs 写成单数形 ID，keep-list 要求原样保留
  const r = assertForkAgrees("keep-list", O_BASE, T_BASE, { keepList: KEEP });
  assert.ok(checksOf(r).includes("keep-list"));
});

test("«» 残留 → marker-residue FAIL（与 fork 一致）", () => {
  const t = T_BASE + "\n\n残标 «integrity» 示例。";
  const r = assertForkAgrees("«» 残留", O_BASE, t);
  assert.ok(checksOf(r).includes("marker-residue"));
});

// ---------- 新①：数字保真 ----------

test("数字缺失 → number-fidelity FAIL", () => {
  const o = "The budget is 500 dollars and latency is 200ms per call.";
  const t = "预算与延迟情况如上文所述。";
  const r = verify(o, t);
  assert.equal(r.passed, false);
  assert.ok(checksOf(r).includes("number-fidelity"));
  assert.deepEqual(r.stats.missingNumbers, 2);
});

test("千分位与 % 保真：1,024 / 85% 原样出现 → 过", () => {
  const o = "It supports 1,024 threads with an 85% hit rate.";
  const t = "它支持 1,024 个线程，命中率达 85%。";
  const r = verify(o, t);
  assert.ok(!checksOf(r).includes("number-fidelity"));
});

test("万/亿换算等价：1,000,000 → 100 万 → 过", () => {
  const o = "Total size is 1,000,000 bytes.";
  const t = "总大小为 100 万字节。";
  const r = verify(o, t);
  assert.ok(!checksOf(r).includes("number-fidelity"));
});

test("亿小数换算等价：350,000,000 → 3.5 亿 → 过", () => {
  const o = "Revenue reached 350,000,000 dollars.";
  const t = "营收达 3.5 亿美元。";
  const r = verify(o, t);
  assert.ok(!checksOf(r).includes("number-fidelity"));
});

test("有序列表序号不算数字：1./2. 改「一、二、」→ 过", () => {
  const o = "1. First point\n\n2. Second point";
  const t = "一、第一点\n\n二、第二点";
  const r = verify(o, t);
  assert.equal(r.passed, true);
});

test("numberVariants 等价集", () => {
  const wan = numberVariants("1,000,000");
  assert.ok(wan.includes("100万") && wan.includes("100 万"), wan.join("|"));
  const yi = numberVariants("350,000,000");
  assert.ok(yi.includes("3.5亿") && yi.includes("3.5 亿"), yi.join("|"));
  assert.ok(numberVariants("85%").includes("85%"));
  // % 不放宽：85% 认作 85 等于丢百分号放行，硬判失真
  assert.ok(!numberVariants("85%").includes("85"));
});

// ---------- 新②：散文残留英文 ----------

test("连续英文长 run（≥6 词）→ en-residue FAIL", () => {
  const o = "This chapter describes the overall process.";
  const t = "本章描述 The quick brown fox jumps over the lazy dog again 详细流程。";
  const r = verify(o, t);
  assert.equal(r.passed, false);
  assert.ok(checksOf(r).includes("en-residue"));
});

test("括注内英文不算漏译：（Context Window） → 过", () => {
  const o = "The context window is a key concept.";
  const t = "上下文窗口（Context Window）是关键概念。";
  const r = verify(o, t);
  assert.equal(r.passed, true);
});

test("短英文词组（Claude Code，2 词）→ 过", () => {
  const o = "The system is driven by Claude Code.";
  const t = "该系统由 Claude Code 驱动。";
  const r = verify(o, t);
  assert.equal(r.passed, true);
});

test("englishRuns 阈值边界：恰好 5 词过、6 词打回", () => {
  const prose = "这里 one two three four five 结束";
  assert.equal(englishRuns(prose, 6).length, 0);
  const prose6 = "这里 one two three four five six 结束";
  assert.equal(englishRuns(prose6, 6).length, 1);
});

// 裸域名 URL 豁免（2026-09-07 M3 实证回归）：无 scheme 地址被点/斜杠词切分成 ≥6 词 run 误报漏译
test("散文内裸域名 URL（code.claude.com/docs/en/settings）不算漏译 → 过", () => {
  const o = "The settings reference documents every key: code.claude.com/docs/en/settings";
  const t = "设置参考文档覆盖每一个键：code.claude.com/docs/en/settings";
  const r = verify(o, t);
  assert.equal(r.passed, true, JSON.stringify(r.fails));
});

// 标题双语锚豁免（M3 首跑死锁缺陷回归）：锚行是契约性英文，不算漏译
// B3（2026-09-14）：标题与锚行须紧贴（无空行）——final-gate 字面次行契约的前移拦截
test("标题双语锚行（≥6 词英文斜体紧贴次行）不算漏译 → 过", () => {
  const o = "## Code is no longer the bottleneck\n\nThe system changes fast.";
  const t = "## 代码不再是瓶颈\n*Code is no longer the bottleneck*\n\n系统变化很快。";
  const r = verify(o, t);
  assert.equal(r.passed, true);
});

// B3 锚行间有空行 → FAIL（M3 实证：verify 宽松语义放行，终检 146 项晚暴露）
test("标题锚行间有空行 → anchor-adjacency FAIL", () => {
  const o = "## Code is no longer the bottleneck\n\nThe system changes fast.";
  const t = "## 代码不再是瓶颈\n\n*Code is no longer the bottleneck*\n\n系统变化很快。";
  const r = verify(o, t);
  assert.ok(r.fails.some((f) => f.check === "anchor-adjacency"), JSON.stringify(r.fails));
});

test("非锚位斜体英文长行仍判漏译（豁免仅限标题次行）", () => {
  const o = "The quick brown fox jumps over the lazy dog again today.";
  const t = "这里描述\n\n*The quick brown fox jumps over the lazy dog again*\n\n结束。";
  const r = verify(o, t);
  assert.equal(r.passed, false);
  assert.ok(checksOf(r).includes("en-residue"));
});

// ---------- 新③：中英间距 ----------

test("中文紧贴 ASCII → spacing FAIL", () => {
  const o = "The system verifies integrity.";
  const t = "系统验证integrity，并输出报告。";
  const r = verify(o, t);
  assert.equal(r.passed, false);
  assert.ok(checksOf(r).includes("spacing"));
  assert.equal(r.stats.spacingViolations, 1); // 仅「证i」一处；y 与全角逗号相邻不算
});

test("有空格 → 过；maxSpacing 容忍可调", () => {
  const o = "The system verifies integrity.";
  const clean = "系统验证 integrity，并输出报告。";
  assert.equal(verify(o, clean).passed, true);
  const dirty = "系统验证integrity，并输出报告。";
  assert.equal(verify(o, dirty, { maxSpacing: 2 }).passed, true);
});

test("spacingViolations 与 stripMechanical：括注/代码内不算", () => {
  const t = "窗口（Context Window）与 `code01` 均剥离。";
  const prose = stripMechanical(t);
  assert.equal(spacingViolations(prose).length, 0);
});

// ---------- 新④：防空洞化 ----------

function parasOvn() {
  return [
    "The first paragraph introduces the topic.",
    "The second paragraph expands with detail.",
    "The third paragraph adds evidence.",
    "The fourth paragraph counters objections.",
    "The fifth paragraph concludes part one.",
    "The sixth paragraph looks ahead.",
  ].join("\n\n");
}

test("段落数骤减（6→2）→ structure FAIL", () => {
  const t = "第一段承接全部开篇内容。\n\n第二段收束全部论证。";
  const r = verify(parasOvn(), t);
  assert.equal(r.passed, false);
  assert.ok(checksOf(r).includes("structure"));
  assert.ok(r.fails.some((f) => f.message.includes("段落数骤减")));
});

test("小文档段落合并（3→1，差 2 < 容忍 3）→ 过", () => {
  const o = "First point here.\n\nSecond point here.\n\nThird point here.";
  const t = "三点合并为一段论述。";
  const r = verify(o, t);
  assert.equal(r.passed, true);
});

test("译文长度比过短（≥800B 原文）→ structure FAIL", () => {
  const sentence = "The verification pipeline re-executes every mechanical check before delivery to guarantee authenticity.";
  const o = Array(14).fill(sentence).join("\n\n"); // ≈1.4KB 散文
  const t = "本文概述校验流程。";
  const r = verify(o, t);
  assert.equal(r.passed, false);
  assert.ok(r.fails.some((f) => f.message.includes("译文过短")));
});

test("原文散文不足 800B 不做长度比（小样本跳过）→ 过", () => {
  const o = "Short intro only.";
  const t = "引言。";
  const r = verify(o, t);
  assert.equal(r.passed, true);
});

test("paragraphUnits：围栏整体不算段落单元", () => {
  const text = "Para one.\n\n```js\nlet a = 1;\nlet b = 2;\n```\n\nPara two.";
  assert.equal(paragraphUnits(text).length, 2);
});

// ---------- brief 阈值解析 ----------

test("parseBrief：key: value 行式与 JSON 式均可；越界键 clamp 安全域；max-spacing 不入键域", () => {
  assert.deepEqual(parseBrief("max-annotations: 5\nMax-En-Run: 5"), { maxAnnotations: 5, maxEnRun: 5 });
  assert.deepEqual(parseBrief('{"minLenRatio": 0.5, "note": "说明文字"}'), { minLenRatio: 0.5 });
  // G2 安全域：越界值按边界生效（不放宽到攻击值），间距不可经 brief 调
  assert.deepEqual(parseBrief("max-en-run: 999"), { maxEnRun: 10 });
  assert.deepEqual(parseBrief("min-len-ratio: 0"), { minLenRatio: 0.3 });
  assert.deepEqual(parseBrief("max-spacing: 5"), {});
  assert.deepEqual(parseBrief("未知键: abc"), {});
});

// ---------- CLI 冒烟 ----------

test("CLI：通过退出码 0 / 打回退出码 1 / --json 可解析", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vmtest-"));
  try {
    const o = path.join(tmp, "chunk-01-intro.md");
    const t = path.join(tmp, "t1.md");
    fs.writeFileSync(o, O_BASE);
    fs.writeFileSync(t, T_BASE);
    const { spawnSync } = require("node:child_process");

    const ok = spawnSync(process.execPath, [SCRIPT, o, t], { encoding: "utf-8" });
    assert.equal(ok.status, 0, ok.stdout + ok.stderr);

    // 一个真实打回夹具：译文丢数字
    const tBad = path.join(tmp, "t2.md");
    fs.writeFileSync(tBad, "系统支持若干线程，命中率较高。详见文档。");
    const badRun = spawnSync(process.execPath, [SCRIPT, o, tBad, "--json"], { encoding: "utf-8" });
    assert.equal(badRun.status, 1);
    const parsed = JSON.parse(badRun.stdout);
    assert.equal(parsed.passed, false);
    assert.ok(parsed.fails.some((f) => f.check === "number-fidelity"));
    assert.ok(parsed.stats && typeof parsed.stats.lenRatio === "number");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("CLI：译文在 translated-chunks/ 下 → verify-results.json 落盘（{results} 包装 + nn，status.mjs 同口径）", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vmlog-"));
  try {
    const root = path.join(tmp, "demo");
    const chunkDir = path.join(root, "translated-chunks");
    fs.mkdirSync(chunkDir, { recursive: true });
    const o = path.join(root, "chunk-01-intro.md");
    const t = path.join(chunkDir, "translated-chunk-01.md");
    fs.writeFileSync(o, O_BASE);
    fs.writeFileSync(t, T_BASE);
    const { spawnSync } = require("node:child_process");
    const run = spawnSync(process.execPath, [SCRIPT, o, t], { encoding: "utf-8" });
    assert.equal(run.status, 0, run.stdout + run.stderr);
    const logPath = path.join(root, "verify-results.json");
    assert.ok(fs.existsSync(logPath), "verify-results.json 应落盘");
    const data = JSON.parse(fs.readFileSync(logPath, "utf-8"));
    assert.equal(Array.isArray(data.results), true, "M1b 冻结格式 = { results: [...] } 包装");
    assert.equal(data.results.length, 1);
    assert.equal(data.results[0].nn, 1, "记录须带 nn（status/merge 按此取每 chunk 末条为最新）");
    assert.equal(data.results[0].translated, "translated-chunk-01.md");
    assert.match(data.results[0].translationSha, /^[0-9a-f]{12}$/);
    // S2① 节级锚：记录携带与 status.mjs 同源的逐节 sha 表（闸仍 = 整 chunk translationSha）
    assert.ok(Array.isArray(data.results[0].sections) && data.results[0].sections.length >= 1, "记录须带逐节 sha 表");
    for (const s of data.results[0].sections) {
      assert.match(s.id, /^s\d+$/);
      assert.match(s.sha, /^[0-9a-f]{12}$/);
      assert.ok(typeof s.title === "string" && s.title.length > 0);
    }
    assert.ok(data.results[0]._note.includes("终检不信任"));
    assert.ok(data.results[0].thresholds && data.results[0].thresholds.maxEnRun === 6);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("CLI：--brief 阈值生效（max-en-run 收紧到安全域下界 4，4 词 run 打回）", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vmbrief-"));
  try {
    const o = path.join(tmp, "o.md");
    const t = path.join(tmp, "t.md");
    const brief = path.join(tmp, "brief.md");
    fs.writeFileSync(o, "The system is driven by a fast engine stack.");
    fs.writeFileSync(t, "该系统由 The quick brown fox 驱动。");
    fs.writeFileSync(brief, "# 翻译偏好\n\nmax-en-run: 1\n"); // 越界收紧 → clamp 到 4
    const { spawnSync } = require("node:child_process");
    const run = spawnSync(process.execPath, [SCRIPT, o, t, "--brief", brief, "--json"], { encoding: "utf-8" });
    assert.equal(run.status, 1);
    const parsed = JSON.parse(run.stdout);
    assert.ok(parsed.fails.some((f) => f.check === "en-residue"), JSON.stringify(parsed.fails));
    assert.equal(parsed.thresholds.maxEnRun, 4); // clamp 后生效值
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

// ---------- 10. 术语兑现硬判（R8-c，M3 前置③） ----------

test("parseProjection：`en :: zh [| 别名]` 冻结格式（# 注释/空行忽略）", () => {
  const es = parseProjection("# 机器生成——勿手改\n\nagent :: 智能体\nharness :: 外壳 | 客户端\n坏行没有分隔符\n");
  assert.deepEqual(es, [
    { en: "agent", zh: "智能体", aliases: [] },
    { en: "harness", zh: "外壳", aliases: ["客户端"] },
  ]);
});

test("R8-c：投影译名兑现——主译名命中过 / 别名命中过（放宽）/ 双缺打回 / 无投影跳过", () => {
  const proj = "agent :: 智能体\nharness :: 外壳 | 客户端\npipeline :: 管线\n";
  const o = "The agent and harness use pipelines.";
  // 主译名命中（智能体 + 外壳 + 管线全在）
  const ok = verify(o, "智能体与外壳使用管线。", { projectionText: proj });
  assert.ok(ok.passed, JSON.stringify(ok.fails));
  // 别名命中（客户端）也过——R8-c 别名放宽
  const alias = verify(o, "智能体与客户端使用管线。", { projectionText: proj });
  assert.ok(alias.passed, JSON.stringify(alias.fails));
  // pipeline 译名缺失 → term-fidelity 打回
  const miss = verify(o, "智能体与外壳使用通道。", { projectionText: proj });
  assert.ok(!miss.passed);
  assert.ok(miss.fails.some((f) => f.check === "term-fidelity" && f.message.includes("pipeline")));
  // 无投影输入 → 本判不空转（不产生任何 term-fidelity）
  const none = verify(o, "智能体与外壳使用通道。", {});
  assert.ok(none.passed || !none.fails.some((f) => f.check === "term-fidelity"), "缺省跳过");
});

test("CLI：--projection 传入生效（缺译名退出 1，failChecks 含 term-fidelity）", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vmproj-"));
  try {
    const o = path.join(tmp, "o.md");
    const t = path.join(tmp, "t.md");
    const proj = path.join(tmp, "projection.md");
    fs.writeFileSync(o, "The agent uses pipelines.");
    fs.writeFileSync(t, "智能体使用通道。");
    fs.writeFileSync(proj, "# 投影\npipeline :: 管线\n");
    const { spawnSync } = require("node:child_process");
    const run = spawnSync(process.execPath, [SCRIPT, o, t, "--projection", proj, "--json"], { encoding: "utf-8" });
    assert.equal(run.status, 1);
    const parsed = JSON.parse(run.stdout);
    assert.ok(parsed.fails.some((f) => f.check === "term-fidelity"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

// ---------- M3 回写新增（2026-09-15） ----------

// B1 围栏豁免：G3 括注对账时围栏内代码括注不进集合
test("fenceAwareAnnotationMatches：围栏内括注不计入", () => {
  const text = "散文（advisory）\n```\nmake test (all green)\n```\n更多散文";
  const hits = fenceAwareAnnotationMatches(text);
  assert.equal(hits.length, 1, "仅散文括注计入");
  assert.equal(hits[0], "advisory");
});

// B4 scope 过滤：scoped 词条仅在指定 chunk 生效
test("checkKeepList scope 过滤：scoped 词条他 chunk 不判", () => {
  const kl = { keep: ["Teams"], properNouns: [], abbreviations: [], scoped: { Teams: [5] } };
  // chunk 5 内：正常判
  assert.deepEqual(checkKeepList("like Slack or Teams", "如 Slack 或 团队", kl, 5), ["Teams"]);
  // chunk 4 内：scope 外，跳过
  assert.deepEqual(checkKeepList("Teams wrap the loop", "团队把回路包裹", kl, 4), []);
});

// B5 waiver 解析
test("parseWaivers：→ 与 -> 均认；# 注释行跳过", () => {
  const w = parseWaivers("# 注释\nIntent.md → intent.md\nOld.md -> New.md\n\n无效行");
  assert.equal(w.length, 2);
  assert.deepEqual(w[0], { original: "Intent.md", translated: "intent.md" });
  assert.deepEqual(w[1], { original: "Old.md", translated: "New.md" });
});

// ---------- TA6：括注重复（S9；TC-A-06）——同 chunk（duplicateAnnotations，函数在本模块）与两条路径的豁免；跨 chunk 的 TA6-1 / TA6-2 在 termbase.test.mjs ----------

const PHRASES = parseSpecialPhrases("# 精选表\nthe quick brown fox :: 敏捷的棕色狐狸\n");
const EXEMPT = new Set(PHRASES.map((p) => p.en));

test("TA6-3 豁免：URL 括注、精选表左值括注不报——同 chunk（duplicateAnnotations）与跨 chunk（findDuplicateKeeps）两条路径；豁免按原样相等", () => {
  // 同 chunk：URL 括注出现两次、精选表左值括注出现两次 → 不报
  const text = "见文档（https://example.com/a）与（https://example.com/a）；精选短语敏捷的棕色狐狸（the quick brown fox）与敏捷的棕色狐狸（the quick brown fox）。\n";
  assert.deepEqual(duplicateAnnotations(text, { exempt: EXEMPT }), []);
  // URL 豁免不依赖精选表：不给 exempt 也不报（http 与 https 都算）
  assert.deepEqual(duplicateAnnotations("文档（https://example.com/a）与（https://example.com/a）。"), []);
  assert.deepEqual(duplicateAnnotations("文档（http://example.com/a）与（http://example.com/a）。"), []);
  // 对照：不传 exempt 时精选表左值括注销不掉——说明上例的"不报"是豁免起了作用
  assert.deepEqual(duplicateAnnotations("精选（the quick brown fox）与（the quick brown fox）。"), [{ key: "the quick brown fox", count: 2 }]);
  // 豁免是原样相等（精选表是逐字冻结格式，兑现时按左值逐字呈现）：大小写不同的括注不在左值集合里，照报
  assert.deepEqual(duplicateAnnotations("甲（The Quick Brown Fox）与（the quick brown fox）。", { exempt: EXEMPT }), [], "豁免的那一处整体跳过，剩下的一处不成重复");
  assert.deepEqual(duplicateAnnotations("甲（The Quick Brown Fox）与（The Quick Brown Fox）。", { exempt: EXEMPT }), [{ key: "the quick brown fox", count: 2 }]);
  // 跨 chunk：两个 chunk 都保留 URL 括注与精选表左值 → 无 cross
  const ledgers = [1, 2].map((nn) => ({ nn, keep: new Set(["https://example.com/a", "the quick brown fox"]) }));
  assert.deepEqual(findDuplicateKeeps(ledgers, { exempt: EXEMPT }), { cross: [] });
  // 对照：不传 exempt → 只报精选表左值那一条；URL 括注任何时候不报
  assert.deepEqual(findDuplicateKeeps(ledgers), { cross: [{ key: "the quick brown fox", owner: 1, violators: [2] }] });
  // 跨 chunk 的豁免同样原样相等：两个 chunk 的台账都写 «The Quick Brown Fox»（不在左值集合里）→ 照报
  assert.deepEqual(
    findDuplicateKeeps([1, 2].map((nn) => ({ nn, keep: new Set(["The Quick Brown Fox"]) })), { exempt: EXEMPT }),
    { cross: [{ key: "the quick brown fox", owner: 1, violators: [2] }] },
  );
  // 一个 chunk 写豁免形、另一个写非豁免形：豁免的那处整体跳过，只剩一个 chunk → 不成 cross
  assert.deepEqual(
    findDuplicateKeeps([{ nn: 1, keep: new Set(["The Quick Brown Fox"]) }, { nn: 2, keep: new Set(["the quick brown fox"]) }], { exempt: EXEMPT }),
    { cross: [] },
  );
  // 豁免判定函数本身
  assert.equal(isExemptAnnotation("https://example.com/a", null), true);
  assert.equal(isExemptAnnotation("http://example.com/a", EXEMPT), true);
  assert.equal(isExemptAnnotation("the quick brown fox", EXEMPT), true);
  assert.equal(isExemptAnnotation("the quick brown foxes", EXEMPT), false, "不做单复数归一");
  assert.equal(isExemptAnnotation("The quick brown fox", EXEMPT), false, "不做大小写归一");
  assert.equal(isExemptAnnotation("https-example", EXEMPT), false, "须以 http:// 或 https:// 开头");
});

test("TA6-4 同 chunk 重复：译文里 «agent» 出现两次（同形 / «agent» + «Agents» 异形）→ within 一条 count 2；台账两行相同 «agent» 而译文只出现一次 → 不报", () => {
  // 同形：两处（agent）
  assert.deepEqual(duplicateAnnotations("智能体（agent）调度任务，另一个智能体（agent）等待。"), [{ key: "agent", count: 2 }]);
  // 异形：D6 归一后同键，key 是归一后的（小写、去词尾 s）
  assert.deepEqual(duplicateAnnotations("智能体（agent）与（Agents）协作。"), [{ key: "agent", count: 2 }]);
  // 三次 → count 3；多个键各自计数、只留 ≥2 的，按键在译文里的首现顺序；只出现一次的键不入结果
  assert.deepEqual(
    duplicateAnnotations("（system）与（agent）、（Agents）、（beta）、（system）、（agent）。"),
    [{ key: "system", count: 2 }, { key: "agent", count: 3 }],
  );
  // 各只出现一次 → 不报
  assert.deepEqual(duplicateAnnotations("（agent）与（system）。"), []);
  // 半角 / 全角括号都算括注
  assert.deepEqual(duplicateAnnotations("甲(agent)与乙（agent）。"), [{ key: "agent", count: 2 }]);
  // 围栏内的括注不计（块内英文括注是代码本体，不是译文注释）——判据用的是 fenceAwareAnnotationMatches
  const fenced = "真括注（agent）。\n\n```js\ncall(agent); // 注释（agent）\n```\n\n~~~\n（agent）\n~~~\n";
  assert.deepEqual(duplicateAnnotations(fenced), [], "围栏内两处 + 围栏外一处 = 只算围栏外那一处");
  assert.deepEqual(duplicateAnnotations(fenced + "再来一处（agent）。\n"), [{ key: "agent", count: 2 }]);
  // 台账写两行相同 «agent» 而译文只出现一次 → 不报（D14：判据是译文的次数，不看台账行数）
  const ledgerText = "# 台账\n- «agent» → 保留\n- «agent» → 保留\n";
  assert.equal(parseLedger(ledgerText).keep.size, 1, "台账解析返回集合：两行相同折叠成一行");
  assert.deepEqual(duplicateAnnotations("智能体（agent）只出现一次。"), []);
  assert.deepEqual(findDuplicateKeeps([{ nn: 1, keep: parseLedger(ledgerText).keep }]), { cross: [] }, "单 chunk 也不成 cross");
  // 空文本 / null → []
  assert.deepEqual(duplicateAnnotations(""), []);
  assert.deepEqual(duplicateAnnotations(null), []);
});

// ---------- TA9：keep-list 正文保留（S10；TC-A-07）——xl 独有的 keep-list-body：剥掉标题双语锚行后，条目（或其单复数形态）须仍在译文正文 ----------

test("TA9-1 只在锚行出现 → keep-list-body FAIL：原文含条目、译文只有标题双语锚行里有它；正文保留时不报；正文与锚行都没有时 keep-list 与 keep-list-body 各报各的", () => {
  const kl = { keep: ["Slack Connector"], properNouns: [], abbreviations: [], scoped: {} };
  const o = "# Slack Connector\n\nThe Slack Connector relays messages to the queue.\n";
  // 漏洞形态：第 4 项靠锚行那一次放行（keep-list 不报），正文其实全被译走
  const anchorOnly = verify(o, "# Slack 连接器\n*Slack Connector*\n\nSlack 连接器把消息转发到队列。\n", { keepList: kl });
  assert.equal(anchorOnly.passed, false);
  assert.deepEqual(anchorOnly.fails, [
    { check: "keep-list-body", message: "keep-list 条目只出现在标题双语锚行、正文未保留：Slack Connector（锚行是原文照录，不算译文保留）", detail: "Slack Connector" },
  ]);
  // 锚行与标题之间夹空行：锚行照样剥掉（取标题后首个非空行），仍报；空行本身由 anchor-adjacency 另报
  const blankBetween = verify(o, "# Slack 连接器\n\n*Slack Connector*\n\nSlack 连接器把消息转发到队列。\n", { keepList: kl });
  assert.deepEqual(checksOf(blankBetween), ["keep-list-body", "anchor-adjacency"]);
  // 正例：正文保留了条目 → 不报，整份通过
  const kept = verify(o, "# Slack 连接器\n*Slack Connector*\n\nSlack Connector 把消息转发到队列。\n", { keepList: kl });
  assert.deepEqual(kept.fails.filter((f) => f.check === "keep-list-body"), []);
  assert.equal(kept.passed, true);
  // 正文与锚行都没有：继承检查 keep-list 与 keep-list-body 并存，keep-list 在前（新检查排在第 4 项之后），互不抑制
  const gone = verify(o, "# Slack 连接器\n\nSlack 连接器把消息转发到队列。\n", { keepList: kl });
  assert.deepEqual(gone.fails, [
    { check: "keep-list", message: "keep-list 条目被改写（应原样保留英文）：Slack Connector", detail: "Slack Connector" },
    { check: "keep-list-body", message: "keep-list 条目只出现在标题双语锚行、正文未保留：Slack Connector（锚行是原文照录，不算译文保留）", detail: "Slack Connector" },
  ]);
});

test("TA9-2 单复数形态：条目 IDs、译文正文只有 ID → 不报；条目 policy、正文 policies 同理；去掉锚行后继承检查 keep-list 仍按原样报；大小写保持（正文只有 ids 不算）", () => {
  const kl = { keep: ["IDs"], properNouns: [], abbreviations: [], scoped: {} };
  const o = "# Resource IDs\n\nEach resource exposes stable IDs.\n";
  const r = verify(o, "# 资源 ID\n*Resource IDs*\n\n每个资源都暴露稳定的 ID。\n", { keepList: kl });
  assert.deepEqual(r.fails.filter((f) => f.check === "keep-list-body"), []);
  assert.equal(r.passed, true);
  // 去掉锚行：IDs 在译文里不复存在——继承检查 keep-list 按原样报，keep-list-body 认单数形 ID 不报（两条检查各判各的）
  const noAnchor = verify(o, "# 资源 ID\n\n每个资源都暴露稳定的 ID。\n", { keepList: kl });
  assert.deepEqual(noAnchor.fails, [{ check: "keep-list", message: "keep-list 条目被改写（应原样保留英文）：IDs", detail: "IDs" }]);
  // 复数形：条目 policy、正文 policies——keep-list 按原样报，keep-list-body 不报
  const plural = verify("# Policy Scope\n\nThe policy applies to every repository.\n", "# 策略范围\n*Policy Scope*\n\n各仓库均须遵守这些 policies。\n", { keepList: { keep: ["policy"], properNouns: [], abbreviations: [], scoped: {} } });
  assert.deepEqual(plural.fails, [{ check: "keep-list", message: "keep-list 条目被改写（应原样保留英文）：policy", detail: "policy" }]);
  // 大小写保持：正文只有小写 ids，不是 IDs 的形态
  const lower = verify(o, "# 资源 ids\n*Resource IDs*\n\n每个资源都暴露稳定的 ids。\n", { keepList: kl });
  assert.deepEqual(lower.fails, [{ check: "keep-list-body", message: "keep-list 条目只出现在标题双语锚行、正文未保留：IDs（锚行是原文照录，不算译文保留）", detail: "IDs" }]);
});

test("TA9-3 只剥锚行、不剥代码与 URL：条目只保留在行内代码 / URL / 围栏代码块里 → 不报；同一条目只剩锚行时照报", () => {
  const kl = { keep: [], properNouns: [], abbreviations: ["API_KEY"], scoped: {} };
  const anchor = "# 密钥设置\n*API_KEY Setup*\n\n";
  // 正文里 API_KEY 只出现在行内代码里
  const inline = verify("# API_KEY Setup\n\nRun it with `API_KEY=x`.\n", anchor + "用 `API_KEY=x` 运行。\n", { keepList: kl });
  assert.deepEqual(inline.fails, []);
  assert.equal(inline.passed, true);
  // 只出现在 URL 里
  const url = verify("# API_KEY Setup\n\nSee https://example.com/API_KEY for details.\n", anchor + "详情见 https://example.com/API_KEY 。\n", { keepList: kl });
  assert.deepEqual(url.fails, []);
  assert.equal(url.passed, true);
  // 只出现在围栏代码块里
  const fence = verify("# API_KEY Setup\n\n```bash\nexport API_KEY=x\n```\n", anchor + "```bash\nexport API_KEY=x\n```\n", { keepList: kl });
  assert.deepEqual(fence.fails, []);
  assert.equal(fence.passed, true);
  // 对照：正文里哪儿都没有、只剩锚行 → 照报
  const gone = verify("# API_KEY Setup\n\nRun it with the key from env.\n", "# 密钥设置\n*API_KEY Setup*\n\n用环境里的密钥运行。\n", { keepList: kl });
  assert.deepEqual(gone.fails, [{ check: "keep-list-body", message: "keep-list 条目只出现在标题双语锚行、正文未保留：API_KEY（锚行是原文照录，不算译文保留）", detail: "API_KEY" }]);
});

test("TA9-4 scoped 条目不在本 chunk 生效 → 不判：chunk 04 上条目只剩锚行也不报 keep-list-body；chunk 05 上照报；未传 chunk 号时不过滤（规则同 checkKeepList）", () => {
  const kl = { keep: ["Teams"], properNouns: [], abbreviations: [], scoped: { Teams: [5] } };
  const o = "# Teams Setup\n\nTeams wrap the loop.\n";
  const t = "# 团队设置\n*Teams Setup*\n\n团队把回路包裹。\n";
  const out = verify(o, t, { keepList: kl, chunkNn: 4 });
  assert.deepEqual(out.fails, []);
  assert.equal(out.passed, true);
  const expected = [{ check: "keep-list-body", message: "keep-list 条目只出现在标题双语锚行、正文未保留：Teams（锚行是原文照录，不算译文保留）", detail: "Teams" }];
  assert.deepEqual(verify(o, t, { keepList: kl, chunkNn: 5 }).fails, expected);
  assert.deepEqual(verify(o, t, { keepList: kl }).fails, expected);
});

test("TA9-5 INHERITED 对照夹具不触发 xl 独有的 keep-list-body：继承项判定仍与 fork 源一致", () => {
  // 唯一带 keepList 的对照夹具（O_BASE / T_BASE / KEEP）：继承检查 keep-list 照报，keep-list-body 不报
  const r = assertForkAgrees("TA9-5", O_BASE, T_BASE, { keepList: KEEP });
  assert.deepEqual(checksOf(r), ["keep-list"]);
});

// ---------- TC-A-13：stripHeadingAnchors 迁入 termbase（括注重复的同 chunk 判定也要剥锚行），verify-mech 原处再导出 ----------

test("TA6-8 stripHeadingAnchors 迁入 termbase 后 verify-mech 原处再导出：同一函数对象；stripMechanical 的第 ① 步仍剥锚行；经 verify-mech 调到的 duplicateAnnotations 同样不计锚行", () => {
  // 同一个函数对象：没有第二份实现（D2 的做法）
  assert.equal(stripHeadingAnchors, stripHeadingAnchorsFromTermbase);
  // stripMechanical 的第 ① 步仍调它：锚行在散文视图里被剥，其余不动
  assert.equal(stripMechanical("# A\n*B*\nbody"), "# A\n \nbody");
  // 再导出的 duplicateAnnotations：锚行里英文标题自带的括号不与同 chunk 的真括注凑成重复
  assert.deepEqual(duplicateAnnotations("## 递归自我改进\n*Recursive Self-Improvement (RSI)*\n\n递归自我改进（RSI）。\n"), []);
});

// ---------- TA10：stripHeadingAnchors 抽取的字节等价（S10；TC-A-07） ----------
// pinned 是重构前 stripMechanical（锚行剥离还在函数体内时）对同一输入的实取输出：先钉住再抽取，抽取后须逐字节相同。
// 夹具逐行可读（.join("\n")），pinned 是实取输出的 JSON 字面量原样回填。
const TA10_CASES = [
  {
    name: "带锚行标题",
    lines: [
      "# Overview",
      "*Overview*",
      "",
      "The system keeps `code01` and links to https://example.com/a (see docs).",
      "",
      "## Agent Loop",
      "*Agent Loop*",
      "",
      "Runs every turn with <b>bold</b> text.",
    ],
    pinned: "# Overview\n \n\nThe system keeps   and links to    .\n\n## Agent Loop\n \n\nRuns every turn with  bold  text.",
  },
  {
    name: "无锚行标题",
    lines: [
      "# Overview",
      "",
      "No anchor: the first line after the heading is prose with 42 items.",
      "",
      "*Standalone italic line is not an anchor*",
      "",
      "## Details",
      "- item one",
      "- *item two* has stars",
    ],
    pinned: "# Overview\n\nNo anchor: the first line after the heading is prose with 42 items.\n\n*Standalone italic line is not an anchor*\n\n## Details\n- item one\n- *item two* has stars",
  },
  {
    name: "锚行与标题间有空行",
    lines: [
      "### Guardrails",
      "",
      "",
      "*Guardrails and Limits*",
      "",
      "Text (English) mentions code.claude.com/docs and [link]: https://example.com/x",
      "",
    ],
    pinned: "### Guardrails\n\n\n \n\nText   mentions   and [link]:  \n",
  },
  {
    name: "多级标题",
    lines: [
      "# Title",
      "*Title*",
      "## Section A",
      "*Section A*",
      "### Sub A1",
      "*Sub A1: Details*",
      "#### Deep Four",
      "*Deep Four*",
      "##### Five",
      "*Five*",
      "###### Six",
      "*Six*",
      "####### Seven",
      "*Seven is not under a heading*",
      "## Padded",
      "",
      "   *Padded Heading*   ",
    ],
    pinned: "# Title\n \n## Section A\n \n### Sub A1\n \n#### Deep Four\n \n##### Five\n \n###### Six\n \n####### Seven\n*Seven is not under a heading*\n## Padded\n\n ",
  },
  {
    name: "末行是锚行",
    lines: ["## Closing", "*Closing Words*"],
    pinned: "## Closing\n ",
  },
];

test("TA10 stripHeadingAnchors 抽取：stripMechanical 对五个夹具（带锚行标题 / 无锚行标题 / 锚行与标题间有空行 / 多级标题 / 末行是锚行）的输出与重构前实取逐字节相同", () => {
  for (const c of TA10_CASES) {
    assert.ok(c.pinned.length > 0, `${c.name}：钉死值非空`);
    assert.equal(stripMechanical(c.lines.join("\n")), c.pinned, `${c.name}：stripMechanical 输出与重构前逐字节相同`);
  }
  // 抽出的函数本身按 S10 语义钉住：锚行置为一个空格、行数不变，其余行原样
  assert.equal(stripHeadingAnchors("# A\n*B*\nbody"), "# A\n \nbody", "紧贴标题的锚行 → 空格");
  assert.equal(stripHeadingAnchors("# A\n\n\n*B*\nbody"), "# A\n\n\n \nbody", "标题与锚行之间的空行跳过");
  assert.equal(stripHeadingAnchors("# A\n  *B*  \nbody"), "# A\n \nbody", "带首尾空白的锚行：整行置为一个空格");
  assert.equal(stripHeadingAnchors("para\n\n*B*\n\n# A\nnot italic"), "para\n\n*B*\n\n# A\nnot italic", "非标题后的斜体行、标题后的非斜体行：都不动");
  assert.equal(stripHeadingAnchors("####### Seven\n*B*"), "####### Seven\n*B*", "7 个 # 不算标题");
  assert.equal(stripHeadingAnchors(""), "");
});
