// verify-mech.test.mjs — verify-mech.mjs 单元测试（node --test，文件内默认串行，符合低内存纪律）
//
// 覆盖：
//   - 原五项硬判的通过/打回（fork 源行为继承）
//   - fork 源对照测试：同一夹具上本脚本与 yiyue31-translator/scripts/verify-mechanical.js 判定一致
//   - 新四项各有单测：数字保真 / 散文残留英文 / 中英间距 / 防空洞化
//   - CLI 冒烟：退出码 / --json / verify-results.json 落盘（含 _note 与译文 sha）/ brief 阈值生效
//   - TC-E-01（S32 共用件）TE1-V1…V3：stripMechanical 的 keepLayout（等长的空白、换行原位）；缺省路径逐字节不变（钉子）
//   - TC-E-02（S32 共用件第二步）TE1-V4…V6：paragraphUnits 的 ~~~ 围栏、stripMechanical 对 SVG / 行内代码 / ~~~ 围栏 / HTML 标签、extractSvg——
//     三个函数改取 termbase.mjs 的共用常量后输出逐字节不变（三条都是钉子；extractSvg 以前没有直接测它的用例）
//   - TC-E-03（S33）TE2-1…TE2-7：第 11 项括注数告警按"译者加的括注数"（译文的非机械类括注 − 原文自带的括号组，clamp 到 0）判——三个数经 stats、
//     两条告警文案、通过行、--help 看得到；TE2-7 钉住 --json 的结构与落盘的记录不变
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
import { parseGlossary, parseReturnLedger, projectionBody, sha12 } from "../../termbase.mjs";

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

// ---------- TB5 / TB6：译者回传两项检查、CLI 自动读与记录（S19；TC-B-03） ----------
// 夹具：原文不含回传的英文——第 4 项 keep-list 不参与，结果里只有回传两项；译文没有 ASCII，其余各项干净。

const TB5_O = "The plant opens next year.";
const TB5_T = "千兆工厂明年投产。";
const TB5_T_STALE = "工厂明年投产。";
const TB5_LEDGER = { entries: [{ en: "gigafactory", zh: "千兆工厂" }], bad: [] };
const TB5_GLOSSARY = parseGlossary("| English | 中文 |\n|---|---|\n| agent | 智能体 |\n| harness | 外壳 | 客户端 |\n");
const TB5_GLOSSARY_GF = parseGlossary("| English | 中文 |\n|---|---|\n| gigafactory | 超级工厂 |\n");
const TB5_REG = { keep: [], properNouns: [], abbreviations: [], scoped: {}, ignored: [] };
const TB5_UNMERGED = {
  check: "return-merged",
  message: "译者回传未归并：「gigafactory」本 chunk 译「千兆工厂」——入 glossary 行 / keep-list 条目 / ignored 带理由后重跑（译文不作废）",
  detail: { en: "gigafactory", zh: "千兆工厂", why: "未归并" },
};

test("TB5-1 returns 缺省与空台账都零检查：缺省 / null / 空台账 / 只写 `# 无表外术语` 的解析结果，结果与改前（ac1bc24）实取的 JSON 逐字节相同；INHERITED 对照夹具带空台账仍与 fork 源一致、不出回传类 FAIL【2026-12-26 订正（TC-E-03，S33.4）：stats 多了 S33 的三个键 annotationAdded / annotationTransl / sourceParens，两串按夹具手算补键（都是 0），其余逐字不变——明示的例外，不是放松成子集比较】", () => {
  // 改前实取（HEAD ac1bc24 的 verify() 对同一夹具的 JSON.stringify）：returns 缺省时输出逐字节不变
  // 手算（TC-E-03，S33.4）：T_BASE 没有括注 → annotationTransl 0；O_BASE 的括号只有围栏里的 verify(1)，candidateView 先剥围栏 → sourceParens 0；annotationAdded = max(0, 0 − 0) = 0。
  const NOKEEP_PINNED = '{"passed":true,"fails":[],"warns":[],"stats":{"annotationCount":0,"maxAnnotations":10,"annotationAdded":0,"annotationTransl":0,"sourceParens":0,"originalNumbers":2,"missingNumbers":0,"enWords":1,"latinRatio":0.04,"spacingViolations":0,"oParas":3,"tParas":3,"paraRatio":1,"proseBytesO":184,"proseBytesT":156,"lenRatio":0.85},"thresholds":{"maxAnnotations":10,"maxEnRun":6,"minParaRatio":0.6,"minLenRatio":0.35,"maxSpacing":0,"paraAbsTol":3,"lenFloor":800}}';
  const KEEP_PINNED = '{"passed":false,"fails":[{"check":"keep-list","message":"keep-list 条目被改写（应原样保留英文）：IDs","detail":"IDs"}],"warns":[],"stats":{"annotationCount":0,"maxAnnotations":10,"annotationAdded":0,"annotationTransl":0,"sourceParens":0,"originalNumbers":2,"missingNumbers":0,"enWords":1,"latinRatio":0.04,"spacingViolations":0,"oParas":3,"tParas":3,"paraRatio":1,"proseBytesO":182,"proseBytesT":156,"lenRatio":0.86},"thresholds":{"maxAnnotations":10,"maxEnRun":6,"minParaRatio":0.6,"minLenRatio":0.35,"maxSpacing":0,"paraAbsTol":3,"lenFloor":800}}';
  assert.equal(JSON.stringify(verify(O_BASE, T_BASE)), NOKEEP_PINNED, "缺省（不传 opts.returns）与改前逐字节相同");
  for (const returns of [undefined, null, { entries: [], bad: [] }, parseReturnLedger("# 无表外术语\n")]) {
    const label = `returns=${JSON.stringify(returns)}`;
    assert.equal(JSON.stringify(verify(O_BASE, T_BASE, { returns })), NOKEEP_PINNED, `${label}：与改前逐字节相同`);
    assert.equal(JSON.stringify(verify(O_BASE, T_BASE, { keepList: KEEP, returns })), KEEP_PINNED, `${label}（带 keepList）：与改前逐字节相同`);
  }
  // 对照：INHERITED 夹具里唯一带 keepList 的那条，带空台账 → 继承项仍与 fork 一致，且没有回传类 FAIL
  const r = assertForkAgrees("TB5-1", O_BASE, T_BASE, { keepList: KEEP, returns: { entries: [], bad: [] } });
  assert.deepEqual(checksOf(r), ["keep-list"]);
  // 对照：同一夹具给一条回传 → 新检查出 FAIL（上面的零检查是因为台账为空，不是检查没接上）；译法不在译文里
  const hit = verify(O_BASE, T_BASE, { keepList: KEEP, returns: { entries: [{ en: "gigafactory", zh: "千兆工厂" }], bad: [] } });
  assert.equal(hit.passed, false);
  assert.deepEqual(checksOf(hit), ["keep-list", "return-merged"]);
});

test("TB5-2 三种结果各一条 return-merged FAIL，message 与 detail 逐字照 S19（未归并 / ignored 理由为空 / 与表不一致 / 不在译文里）；已归并的四种落位零 FAIL（对照）", () => {
  // 未归并：表里、三列表、ignored 都没有它
  const un = verify(TB5_O, TB5_T, { returns: TB5_LEDGER, glossary: TB5_GLOSSARY, registry: TB5_REG });
  assert.equal(un.passed, false);
  assert.deepEqual(un.fails, [TB5_UNMERGED]);
  // 未归并——只有空理由的 ignored 条目：带那个括注，why = ignored 理由为空
  const emptyReason = verify(TB5_O, TB5_T, { returns: TB5_LEDGER, glossary: TB5_GLOSSARY, registry: { ...TB5_REG, ignored: [{ term: "Gigafactory", reason: "  " }] } });
  assert.deepEqual(emptyReason.fails, [{
    check: "return-merged",
    message: "译者回传未归并：「gigafactory」本 chunk 译「千兆工厂」（ignored 理由为空）——入 glossary 行 / keep-list 条目 / ignored 带理由后重跑（译文不作废）",
    detail: { en: "gigafactory", zh: "千兆工厂", why: "ignored 理由为空" },
  }]);
  // 与表不一致：glossary 登记为「超级工厂」，本 chunk 译「千兆工厂」
  const conflict = verify(TB5_O, TB5_T, { returns: TB5_LEDGER, glossary: TB5_GLOSSARY_GF, registry: TB5_REG });
  assert.deepEqual(conflict.fails, [{
    check: "return-merged",
    message: "译者回传与术语表不一致：「gigafactory」已登记为「超级工厂」，本 chunk 译「千兆工厂」——改译文；或把「千兆工厂」加为别名并复检其它 chunk",
    detail: { en: "gigafactory", zh: "千兆工厂", why: "与表不一致" },
  }]);
  // 不在译文里：译文没有这个译法；它优先于与表不一致（同一术语在表里、译法也不同，只报 stale）
  const stale = verify(TB5_O, TB5_T_STALE, { returns: TB5_LEDGER, glossary: TB5_GLOSSARY_GF, registry: TB5_REG });
  assert.deepEqual(stale.fails, [{
    check: "return-merged",
    message: "译者回传的译法不在译文里：「gigafactory」译「千兆工厂」——回传件是译文的台账，改了译文就同步改它",
    detail: { en: "gigafactory", zh: "千兆工厂", why: "不在译文里" },
  }]);
  // 对照：四种落位 → 零 FAIL、整份通过
  const ok = (label, opts) => {
    const r = verify(TB5_O, TB5_T, { returns: TB5_LEDGER, ...opts });
    assert.deepEqual(r.fails, [], `${label}：${JSON.stringify(r.fails)}`);
    assert.equal(r.passed, true, label);
  };
  ok("glossary 主译名", { glossary: parseGlossary("| English | 中文 |\n|---|---|\n| gigafactory | 千兆工厂 |\n"), registry: TB5_REG });
  ok("glossary 别名（第二列按 / 拆）", { glossary: parseGlossary("| English | 中文 |\n|---|---|\n| gigafactory | 超级工厂/千兆工厂 |\n"), registry: TB5_REG });
  ok("keep-list 三列表（大小写不敏感）", { glossary: null, registry: { ...TB5_REG, keep: ["Gigafactory"] } });
  ok("ignored 带理由", { glossary: null, registry: { ...TB5_REG, ignored: [{ term: "gigafactory", reason: "主 agent 判为普通词组" }] } });
});

test("TB5-3 顺序：return-format 在前（坏行按文件内行序）、return-merged 在后（未归并 → 与表不一致 → 不在译文里，各表内按文件内行序）；两项都排在 R8-c 的 term-fidelity 之后；坏行文案与 detail 逐字照 S19", () => {
  const o = "The gigafactory runs the agent harness through pipelines.";
  const t = "千兆工厂运行代理。"; // 没有外壳 → 不在译文里；agent 译「代理」→ 与表不一致；没有管线 → term-fidelity
  const glossary = parseGlossary("| English | 中文 |\n|---|---|\n| agent | 智能体 |\n| harness | 外壳 |\n| pipeline | 管线 |\n");
  const returns = parseReturnLedger(["# 译者回传", "坏行甲（没有分隔符）", "harness :: 外壳", "gigafactory :: 千兆工厂", "坏行乙 ::", "agent :: 代理"].join("\n"));
  assert.deepEqual(returns.bad, ["坏行甲（没有分隔符）", "坏行乙 ::"]);
  const r = verify(o, t, { returns, glossary, registry: TB5_REG, projectionText: "pipeline :: 管线\n" });
  assert.equal(r.passed, false);
  assert.deepEqual(r.fails.map((f) => f.check), ["term-fidelity", "return-format", "return-format", "return-merged", "return-merged", "return-merged"]);
  assert.deepEqual(r.fails.slice(1), [
    { check: "return-format", message: "译者回传台账有解析不了的行：坏行甲（没有分隔符）——每行写成 `English :: 译法`（# 起头是注释）", detail: { line: "坏行甲（没有分隔符）" } },
    { check: "return-format", message: "译者回传台账有解析不了的行：坏行乙 ::——每行写成 `English :: 译法`（# 起头是注释）", detail: { line: "坏行乙 ::" } },
    { check: "return-merged", message: "译者回传未归并：「gigafactory」本 chunk 译「千兆工厂」——入 glossary 行 / keep-list 条目 / ignored 带理由后重跑（译文不作废）", detail: { en: "gigafactory", zh: "千兆工厂", why: "未归并" } },
    { check: "return-merged", message: "译者回传与术语表不一致：「agent」已登记为「智能体」，本 chunk 译「代理」——改译文；或把「代理」加为别名并复检其它 chunk", detail: { en: "agent", zh: "代理", why: "与表不一致" } },
    { check: "return-merged", message: "译者回传的译法不在译文里：「harness」译「外壳」——回传件是译文的台账，改了译文就同步改它", detail: { en: "harness", zh: "外壳", why: "不在译文里" } },
  ]);
  // 对照：只有坏行、没有回传条目 → 只有 return-format（坏行与条目各判各的）
  const onlyBad = verify(TB5_O, TB5_T, { returns: { entries: [], bad: ["坏行"] }, glossary: TB5_GLOSSARY, registry: TB5_REG });
  assert.deepEqual(onlyBad.fails.map((f) => f.check), ["return-format"]);
});

test("TB5-4 旧形态 keepList（没有 ignored / scoped 键）当缺省登记表、glossary 为 null：不抛；三列表里有它 → 归并不报，没有 → 未归并（不是与表不一致）；显式 registry: null 不回落 keepList；显式给了登记表就不看 keepList", () => {
  const oldKl = { keep: ["gigafactory"], properNouns: [], abbreviations: [] };
  assert.equal("ignored" in oldKl || "scoped" in oldKl, false, "夹具须是旧形态");
  const merged = verify(TB5_O, TB5_T, { keepList: oldKl, glossary: null, returns: TB5_LEDGER });
  assert.deepEqual(merged.fails, []);
  assert.equal(merged.passed, true);
  const un = verify(TB5_O, TB5_T, { keepList: { keep: [], properNouns: [], abbreviations: [] }, glossary: null, returns: TB5_LEDGER });
  assert.deepEqual(un.fails, [TB5_UNMERGED], "没有 glossary 就没有「与表不一致」，只有未归并");
  // 显式 null：登记表规则跳过，不回落 keepList（CLI 在没有 keep-list 文件时就是这一态）
  const explicitNull = verify(TB5_O, TB5_T, { keepList: oldKl, registry: null, glossary: null, returns: TB5_LEDGER });
  assert.deepEqual(explicitNull.fails, [TB5_UNMERGED]);
  // 显式登记表：keepList 缺省（null）也归并
  const explicitReg = verify(TB5_O, TB5_T, { registry: { ...TB5_REG, keep: ["gigafactory"] }, glossary: null, returns: TB5_LEDGER });
  assert.deepEqual(explicitReg.fails, []);
  assert.equal(explicitReg.passed, true);
});

// CLI 夹具：译文在 <root>/translated-chunks/ 下，root 里按需放 termbase/return-chunk-<NN>.md、glossary-*.md、keep-list-*.json
function tbCliRoot(prefix) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  const root = path.join(tmp, "run");
  const chunkDir = path.join(root, "translated-chunks");
  fs.mkdirSync(path.join(root, "termbase"), { recursive: true });
  fs.mkdirSync(chunkDir, { recursive: true });
  return { tmp, root, chunkDir };
}
function tbCli(o, t, extra = []) {
  const { spawnSync } = require("node:child_process");
  const run = spawnSync(process.execPath, [SCRIPT, o, t, "--json", ...extra], { encoding: "utf-8" });
  return { status: run.status, stdout: run.stdout, stderr: run.stderr, json: () => JSON.parse(run.stdout) };
}
function tbRecords(root) {
  return JSON.parse(fs.readFileSync(path.join(root, "verify-results.json"), "utf-8")).results;
}
function tbEvents(root) {
  const p = path.join(root, "events.jsonl");
  return fs.existsSync(p) ? fs.readFileSync(p, "utf-8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
}

test("TB5-5 登记类 FAIL 不写 reject 事件（D17）：只有 return-merged / 只有 return-format → 记录照写（passed=false、failChecks 如实）、events.jsonl 不多 reject；对照：混有译文类 FAIL（number-fidelity）照写 reject；通过照写 verify-pass", () => {
  const { tmp, root, chunkDir } = tbCliRoot("vm-tb5-");
  try {
    const o = path.join(root, "chunk-01-intro.md");
    const t = path.join(chunkDir, "translated-chunk-01.md");
    const returnPath = path.join(root, "termbase", "return-chunk-01.md");
    fs.writeFileSync(o, "The plant opens next year. It costs 42 dollars.");
    const T_PASS = "千兆工厂明年投产。耗资 42 美元。";
    const T_NONUM = "千兆工厂明年投产。"; // 丢数字 42 → number-fidelity（译文类 FAIL）
    const run = (translated, returnText) => {
      fs.writeFileSync(t, translated);
      if (returnText == null) fs.rmSync(returnPath, { force: true });
      else fs.writeFileSync(returnPath, returnText);
      return tbCli(o, t);
    };
    // ① 只有 return-merged：记录写了、事件没有
    let r = run(T_PASS, "gigafactory :: 千兆工厂\n");
    assert.equal(r.status, 1);
    assert.deepEqual(r.json().fails.map((f) => f.check), ["return-merged"]);
    assert.equal(tbRecords(root).at(-1).passed, false);
    assert.deepEqual(tbRecords(root).at(-1).failChecks, ["return-merged"]);
    assert.deepEqual(tbEvents(root), [], "登记类 FAIL 不写 reject（也不写 verify-pass）");
    // ② 只有 return-format
    r = run(T_PASS, "# 回传\n没有分隔符的坏行\n");
    assert.equal(r.status, 1);
    assert.deepEqual(r.json().fails.map((f) => f.check), ["return-format"]);
    assert.deepEqual(tbRecords(root).at(-1).failChecks, ["return-format"]);
    assert.deepEqual(tbEvents(root), []);
    assert.equal(tbRecords(root).length, 2, "记录照写：两次都落盘");
    // ③ 对照：混有译文类 FAIL → 照写 reject，detail 带两项
    r = run(T_NONUM, "gigafactory :: 千兆工厂\n");
    assert.equal(r.status, 1);
    assert.deepEqual(tbRecords(root).at(-1).failChecks, ["number-fidelity", "return-merged"]);
    const evs = tbEvents(root);
    assert.equal(evs.length, 1);
    assert.equal(evs[0].ev, "reject");
    assert.equal(evs[0].nn, 1);
    assert.equal(evs[0].detail, "failChecks:number-fidelity,return-merged");
    // ④ 对照：通过 → verify-pass 照写
    r = run(T_PASS, null);
    assert.equal(r.status, 0);
    assert.equal(tbEvents(root).at(-1).ev, "verify-pass");
    assert.equal(tbEvents(root).at(-1).nn, 1);
    assert.equal(tbRecords(root).length, 4);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("TB6-1 CLI 自动读三样（译文在 translated-chunks/ 下）：回传件 termbase/return-chunk-<NN>.md（NN 取自译文文件名两位补零，--chunk-nn 不参与）、术语表（findGlossaryFile）、登记表（目录序第一个 keep-list-*.json；--keep-list 显式优先）；没有回传件 / 只写 `# 无表外术语` / 译文不在 translated-chunks/ 下 → 不触发", () => {
  const { tmp, root, chunkDir } = tbCliRoot("vm-tb6a-");
  try {
    const o = path.join(root, "chunk-03-intro.md");
    const t = path.join(chunkDir, "translated-chunk-03.md");
    const returnPath = path.join(root, "termbase", "return-chunk-03.md");
    const glossaryPath = path.join(root, "glossary-demo.md");
    const keepPath = path.join(root, "keep-list-demo.json");
    const G_PLAIN = "| English | 中文 |\n|---|---|\n| agent | 智能体 |\n";
    const G_GF = "| English | 中文 |\n|---|---|\n| gigafactory | 超级工厂 |\n";
    const REG_IGNORED = { ...TB5_REG, ignored: [{ term: "gigafactory", reason: "主 agent 判为普通词组" }] };
    fs.writeFileSync(o, TB5_O);
    fs.writeFileSync(t, TB5_T);
    fs.writeFileSync(glossaryPath, G_PLAIN);
    fs.writeFileSync(keepPath, JSON.stringify(TB5_REG));
    const run = (extra = []) => tbCli(o, t, extra);
    const checks = (r) => r.json().fails.map((f) => f.check);
    // 没有回传件 → 不触发
    let r = run();
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.deepEqual(r.json().fails, []);
    // 只写注释（无表外术语）→ 不触发
    fs.writeFileSync(returnPath, "# 无表外术语\n");
    r = run();
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.deepEqual(r.json().fails, []);
    // 回传件读到了：术语表与登记表都自动读到、都没有它 → 未归并（文案与 verify() 一致）
    fs.writeFileSync(returnPath, "gigafactory :: 千兆工厂\n");
    r = run();
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.deepEqual(r.json().fails, [TB5_UNMERGED]);
    // --chunk-nn 不参与：给 5 仍读译文文件名里的 03
    r = run(["--chunk-nn", "5"]);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.deepEqual(checks(r), ["return-merged"]);
    // 术语表自动读到了：表里登记为「超级工厂」→ 与表不一致
    fs.writeFileSync(glossaryPath, G_GF);
    r = run();
    assert.equal(checks(r).join(), "return-merged");
    assert.equal(r.json().fails[0].message, "译者回传与术语表不一致：「gigafactory」已登记为「超级工厂」，本 chunk 译「千兆工厂」——改译文；或把「千兆工厂」加为别名并复检其它 chunk");
    // 登记表自动读到了（没传 --keep-list）：ignored 带理由 → 归并、零 FAIL
    fs.writeFileSync(glossaryPath, G_PLAIN);
    fs.writeFileSync(keepPath, JSON.stringify(REG_IGNORED));
    r = run();
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.deepEqual(r.json().fails, []);
    // --keep-list 显式优先：显式给的文件没有它 → 仍 FAIL（目录里自动读到的那个有它）
    const explicit = path.join(tmp, "explicit-keep-list.json");
    fs.writeFileSync(explicit, JSON.stringify(TB5_REG));
    r = run(["--keep-list", explicit]);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.deepEqual(r.json().fails, [TB5_UNMERGED]);
    // 反过来：显式给的文件有它、目录里的没有 → 过
    fs.writeFileSync(keepPath, JSON.stringify(TB5_REG));
    fs.writeFileSync(explicit, JSON.stringify(REG_IGNORED));
    r = run(["--keep-list", explicit]);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.deepEqual(r.json().fails, []);
    // 目录序第一个 keep-list-*.json：两份，谁在前按 readdirSync 的顺序（与 findGlossaryFile 同一种目录序）
    fs.rmSync(keepPath);
    fs.writeFileSync(path.join(root, "keep-list-a.json"), JSON.stringify(REG_IGNORED));
    fs.writeFileSync(path.join(root, "keep-list-b.json"), JSON.stringify(TB5_REG));
    const first = fs.readdirSync(root).find((f) => /^keep-list-.*\.json$/.test(f));
    assert.ok(first === "keep-list-a.json" || first === "keep-list-b.json", `夹具：目录里恰有这两份（${first}）`);
    r = run();
    assert.equal(r.status, first === "keep-list-a.json" ? 0 : 1, `目录序第一个是 ${first}：${r.stdout}${r.stderr}`);
    assert.deepEqual(checks(r), first === "keep-list-a.json" ? [] : ["return-merged"]);
    // 对照：译文不在 translated-chunks/ 下 → 三样都不自动读（登记表清空、回传件在，也不报）
    fs.rmSync(path.join(root, "keep-list-a.json"));
    fs.rmSync(path.join(root, "keep-list-b.json"));
    const tOutside = path.join(root, "translated-chunk-03.md");
    fs.writeFileSync(tOutside, TB5_T);
    r = tbCli(o, tOutside);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.deepEqual(r.json().fails, []);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

// handoff 格式的投影（renderProjection 的头：两行 # 注释，第二行是源锚）
function tbProjection(glossarySha, chunkSha, nn = 3, body = "agent :: 智能体\nharness :: 外壳\n") {
  return `# 机器生成（handoff.mjs）——勿手改；重跑覆盖\n# 源锚：glossary sha ${glossarySha} × chunk ${String(nn).padStart(2, "0")} 原文 sha ${chunkSha}\n${body}`;
}
const TB6_O = "The agent harness opens.";
const TB6_T = "智能体外壳启用。";
const TB6_G1 = "| English | 中文 |\n|---|---|\n| agent | 智能体 |\n| harness | 外壳 |\n";

test("TB6-2 记录的 projectionSha：handoff 格式的投影 = sha12(projectionBody(投影))（锚行不计入——不等于整份文本的 sha；锚行变、正文不变 → 值不变）；不带投影 → null（键在）；非 handoff 格式的头 → null、不抛", () => {
  const { tmp, root, chunkDir } = tbCliRoot("vm-tb6b-");
  try {
    const o = path.join(root, "chunk-03-intro.md");
    const t = path.join(chunkDir, "translated-chunk-03.md");
    fs.writeFileSync(o, TB6_O);
    fs.writeFileSync(t, TB6_T);
    fs.writeFileSync(path.join(root, "glossary-demo.md"), TB6_G1);
    const projA = path.join(root, "projection-a.md");
    const projB = path.join(root, "projection-b.md");
    const textA = tbProjection("aaaaaaaaaaaa", "0123456789ab");
    const textB = tbProjection("bbbbbbbbbbbb", "ba9876543210", 7); // 锚行三处都不同，正文相同
    fs.writeFileSync(projA, textA);
    fs.writeFileSync(projB, textB);
    // handoff 格式：= sha12(projectionBody(text))；锚行不计入
    let r = tbCli(o, t, ["--projection", projA]);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const recA = tbRecords(root).at(-1);
    assert.equal(recA.projectionSha, sha12(projectionBody(textA)));
    assert.match(recA.projectionSha, /^[0-9a-f]{12}$/);
    assert.notEqual(recA.projectionSha, sha12(textA), "锚行不计入：不等于整份投影文本的 sha");
    assert.equal(projectionBody(textA), projectionBody(textB), "夹具：两份投影正文相同");
    // 锚行变、正文不变 → 值不变
    r = tbCli(o, t, ["--projection", projB]);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const recB = tbRecords(root).at(-1);
    assert.equal(recB.projectionSha, recA.projectionSha);
    // 不带投影 → null，键在
    r = tbCli(o, t);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const recNone = tbRecords(root).at(-1);
    assert.equal(Object.hasOwn(recNone, "projectionSha"), true);
    assert.equal(recNone.projectionSha, null);
    // 非 handoff 格式的头（# 投影）→ null、不抛；记录照写
    const projPlain = path.join(root, "projection-plain.md");
    const textPlain = "# 投影\nagent :: 智能体\nharness :: 外壳\n";
    fs.writeFileSync(projPlain, textPlain);
    r = tbCli(o, t, ["--projection", projPlain]);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const recPlain = tbRecords(root).at(-1);
    assert.equal(recPlain.projectionSha, null);
    assert.equal(tbRecords(root).length, 4);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("TB6-3 投影早于现行术语表（CLI 层 WARN，只 WARN 不 FAIL）：投影头 glossary sha = sha12(术语表文本) → 无 WARN；术语表改一字 → WARN 文案逐字（投影 …，现行 …）、passed 不变、退出码 0；非 handoff 格式的头 / 没有术语表 → 不比、不出 WARN", () => {
  const { tmp, root, chunkDir } = tbCliRoot("vm-tb6c-");
  try {
    const o = path.join(root, "chunk-03-intro.md");
    const t = path.join(chunkDir, "translated-chunk-03.md");
    const glossaryPath = path.join(root, "glossary-demo.md");
    fs.writeFileSync(o, TB6_O);
    fs.writeFileSync(t, TB6_T);
    const G2 = TB6_G1.replace("| harness | 外壳 |", "| harness | 外殻 |"); // 改一字
    assert.notEqual(sha12(G2), sha12(TB6_G1));
    fs.writeFileSync(glossaryPath, TB6_G1);
    const projPath = path.join(root, "projection-chunk-03.md");
    fs.writeFileSync(projPath, tbProjection(sha12(TB6_G1), sha12(TB6_O)));
    const WARN_RE = /投影早于现行术语表/;
    // 投影头的 sha = 现行术语表的 sha → 无 WARN
    let r = tbCli(o, t, ["--projection", projPath]);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(r.json().passed, true);
    assert.equal(r.json().warns.some((w) => WARN_RE.test(w)), false);
    // 术语表改一字 → WARN（文案逐字）；passed 不变、退出码 0；记录的 warnCount 计它
    fs.writeFileSync(glossaryPath, G2);
    const expected = `投影早于现行术语表（投影 ${sha12(TB6_G1)}，现行 ${sha12(G2)}）——先重跑 handoff.mjs 再校验`;
    r = tbCli(o, t, ["--projection", projPath]);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(r.json().passed, true, "只 WARN 不 FAIL");
    assert.deepEqual(r.json().fails, []);
    assert.deepEqual(r.json().warns, [expected]);
    assert.equal(tbRecords(root).at(-1).warnCount, 1);
    assert.equal(tbRecords(root).at(-1).passed, true);
    // 非 --json：按既有 WARN 的样式打印
    const { spawnSync } = require("node:child_process");
    const plain = spawnSync(process.execPath, [SCRIPT, o, t, "--projection", projPath], { encoding: "utf-8" });
    assert.equal(plain.status, 0);
    assert.ok(plain.stdout.includes(`  ⚠ ${expected}`), plain.stdout);
    // 重跑 handoff（锚行换成现行 sha）→ WARN 消
    fs.writeFileSync(projPath, tbProjection(sha12(G2), sha12(TB6_O)));
    r = tbCli(o, t, ["--projection", projPath]);
    assert.equal(r.json().warns.some((w) => WARN_RE.test(w)), false);
    // 取不到就不比 ①：非 handoff 格式的头
    const projPlain = path.join(root, "projection-plain.md");
    fs.writeFileSync(projPlain, "# 投影\nagent :: 智能体\nharness :: 外壳\n");
    r = tbCli(o, t, ["--projection", projPlain]);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(r.json().warns.some((w) => WARN_RE.test(w)), false);
    // 取不到就不比 ②：没有术语表（投影头的 sha 还在）
    fs.rmSync(glossaryPath);
    fs.writeFileSync(projPath, tbProjection(sha12(TB6_G1), sha12(TB6_O)));
    r = tbCli(o, t, ["--projection", projPath]);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(r.json().warns.some((w) => WARN_RE.test(w)), false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

// ---------- TD2：让 Step 5 真的查 keep-list（S27；TC-D-02） ----------
// 标题末尾的【改前红】/【改前绿·钉子】= 对改前的树（86fac2d）实跑的颜色。改前红的用例只放"改前必须红"的断言；
// 按设计改前就是绿的（对照夹具不变、给了 --chunk-nn 以给的为准、第 4 项与 fork 源同判、既有行为）单独成条、标钉子。
// 夹具：条目 Slack Connector（不带 scope）/ Teams（scope 另给）；o / t 两头干净（无数字、无代码、译文无英文长 run），FAIL 只来自 keep-list 三项。

const TD2_SC_MSG = (keys) => `keep-list 的 scoped 键不在三列表里，从不被检查：${keys.join("、")}——补进 keep / properNouns / abbreviations，或删掉这个键`;
const TD2_SC = (keys) => ({ check: "keep-list-scoped", message: TD2_SC_MSG(keys), detail: keys });
const TD2_KL = (term) => ({ check: "keep-list", message: `keep-list 条目被改写（应原样保留英文）：${term}`, detail: term });
const TD2_KB = (term) => ({ check: "keep-list-body", message: `keep-list 条目只出现在标题双语锚行、正文未保留：${term}（锚行是原文照录，不算译文保留）`, detail: term });
const TD2_PAIR = (term) => [TD2_KL(term), TD2_KB(term)];
const TD2_SLACK_O = "# Slack Connector\n\nThe Slack Connector relays messages to the queue.\n";
const TD2_SLACK_T = "# Slack 连接器\n\nSlack 连接器把消息转发到队列。\n";

test("TD2-1 【改前红】① 标准调用（译文在 translated-chunks/ 下、目录里有 keep-list）：第 4 / 4.5 项照跑——与带 --keep-list 的调用同判（keep-list + keep-list-body 两条，文案逐字）、退出码 1、记录的 failChecks 如实", () => {
  const { tmp, root, chunkDir } = tbCliRoot("vm-td2-1-");
  try {
    const o = path.join(root, "chunk-03-intro.md");
    const t = path.join(chunkDir, "translated-chunk-03.md");
    const keepPath = path.join(root, "keep-list-demo.json");
    fs.writeFileSync(o, TD2_SLACK_O);
    fs.writeFileSync(t, TD2_SLACK_T);
    fs.writeFileSync(keepPath, JSON.stringify({ keep: ["Slack Connector"], properNouns: [], abbreviations: [] }));
    const std = tbCli(o, t);
    assert.equal(std.status, 1, std.stdout + std.stderr);
    assert.deepEqual(std.json().fails, TD2_PAIR("Slack Connector"), std.stdout);
    assert.deepEqual(tbRecords(root).at(-1).failChecks, ["keep-list", "keep-list-body"]);
    assert.equal(tbRecords(root).at(-1).passed, false);
    const flag = tbCli(o, t, ["--keep-list", keepPath]);
    assert.deepEqual(std.json().fails, flag.json().fails, "与带 --keep-list 的调用同判");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("TD2-2 【改前红】① 散文视图剥掉 keep-list 条目：译文正文里连续 ≥6 个英文词恰是一条 keep-list 条目——带 --keep-list 不报 en-residue，标准调用同样不报（与带旗标同判、退出码 0）；不带 keep-list 的旧标准调用把它报成 en-residue", () => {
  const { tmp, root, chunkDir } = tbCliRoot("vm-td2-2-");
  try {
    const PHRASE = "Quick Brown Fox Jumps Over The Lazy Dog";
    const o = path.join(root, "chunk-03-intro.md");
    const t = path.join(chunkDir, "translated-chunk-03.md");
    const keepPath = path.join(root, "keep-list-demo.json");
    fs.writeFileSync(o, `See ${PHRASE} run.\n`);
    fs.writeFileSync(t, `${PHRASE} 跑起来了。\n`);
    fs.writeFileSync(keepPath, JSON.stringify({ keep: [PHRASE], properNouns: [], abbreviations: [] }));
    const std = tbCli(o, t);
    assert.equal(std.status, 0, std.stdout + std.stderr);
    assert.deepEqual(std.json().fails, [], std.stdout);
    const flag = tbCli(o, t, ["--keep-list", keepPath]);
    assert.deepEqual(std.json().fails, flag.json().fails, "与带 --keep-list 的调用同判");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("TD2-3 【改前绿·钉子】② 对照夹具不变：译文不在 translated-chunks/ 下、没给 --keep-list → 第 4 / 4.5 项不跑（条目被译走也不报、passed: true）；带 --keep-list 照报两条；译文在该目录下但目录里没有 keep-list-*.json → 同样不跑", () => {
  const { tmp, root, chunkDir } = tbCliRoot("vm-td2-3-");
  try {
    const o = path.join(root, "chunk-03-intro.md");
    const t = path.join(chunkDir, "translated-chunk-03.md");
    const tOutside = path.join(root, "translated-chunk-03.md");
    const keepPath = path.join(root, "keep-list-demo.json");
    const KL = { keep: ["Slack Connector"], properNouns: [], abbreviations: [] };
    fs.writeFileSync(o, TD2_SLACK_O);
    fs.writeFileSync(t, TD2_SLACK_T);
    fs.writeFileSync(tOutside, TD2_SLACK_T);
    fs.writeFileSync(keepPath, JSON.stringify(KL));
    let r = tbCli(o, tOutside);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.deepEqual(r.json().fails, []);
    assert.equal(r.json().passed, true);
    r = tbCli(o, tOutside, ["--keep-list", keepPath]);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.deepEqual(r.json().fails, TD2_PAIR("Slack Connector"));
    // 译文在该目录下、目录里没有 keep-list-*.json → 两项不跑
    fs.rmSync(keepPath);
    r = tbCli(o, t);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.deepEqual(r.json().fails, []);
    // 对照：显式给 --keep-list（放在别的目录）仍报——证明不是夹具的问题
    const elsewhere = path.join(tmp, "elsewhere-keep-list.json");
    fs.writeFileSync(elsewhere, JSON.stringify(KL));
    r = tbCli(o, t, ["--keep-list", elsewhere]);
    assert.deepEqual(r.json().fails, TD2_PAIR("Slack Connector"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("TD2-4 【改前红】③ --chunk-nn 缺省取译文文件名：scoped 条目的 scope 含该 chunk（译文 translated-chunk-03.md、scope [3]）→ 标准调用照查（keep-list + keep-list-body），与带 --keep-list 同判；显式 --chunk-nn 3 同判", () => {
  const { tmp, root, chunkDir } = tbCliRoot("vm-td2-4-");
  try {
    const o = path.join(root, "chunk-03-intro.md");
    const t = path.join(chunkDir, "translated-chunk-03.md");
    const keepPath = path.join(root, "keep-list-demo.json");
    fs.writeFileSync(o, "# Teams Setup\n\nTeams wrap the loop.\n");
    fs.writeFileSync(t, "# 团队设置\n\n团队把回路包裹。\n");
    fs.writeFileSync(keepPath, JSON.stringify({ keep: ["Teams"], properNouns: [], abbreviations: [], scoped: { Teams: [3] } }));
    const std = tbCli(o, t);
    assert.equal(std.status, 1, std.stdout + std.stderr);
    assert.deepEqual(std.json().fails, TD2_PAIR("Teams"), std.stdout);
    const flag = tbCli(o, t, ["--keep-list", keepPath]);
    assert.deepEqual(std.json().fails, flag.json().fails, "与带 --keep-list 的调用同判");
    const explicit = tbCli(o, t, ["--chunk-nn", "3"]);
    assert.deepEqual(explicit.json().fails, TD2_PAIR("Teams"), "显式给的 chunk 号与文件名相同 → 同判");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("TD2-5 【改前红】③ --chunk-nn 缺省取译文文件名：scope 不含该 chunk（译文 translated-chunk-03.md、scope [5]）→ scoped 条目不报；同一夹具里不受 scope 限制的条目被改写 → 标准调用的 FAIL 列表恰是它那一对（chunk 号恒为 null 的实现在这里多报 scoped 那一对）", () => {
  const { tmp, root, chunkDir } = tbCliRoot("vm-td2-5-");
  try {
    const o = path.join(root, "chunk-03-intro.md");
    const t = path.join(chunkDir, "translated-chunk-03.md");
    const keepPath = path.join(root, "keep-list-demo.json");
    fs.writeFileSync(o, "# Setup\n\nTeams wrap the loop. The Slack Connector relays messages to the queue.\n");
    fs.writeFileSync(t, "# 设置\n\n团队把回路包裹。Slack 连接器把消息转发到队列。\n");
    fs.writeFileSync(keepPath, JSON.stringify({ keep: ["Teams", "Slack Connector"], properNouns: [], abbreviations: [], scoped: { Teams: [5] } }));
    const std = tbCli(o, t);
    assert.equal(std.status, 1, std.stdout + std.stderr);
    assert.deepEqual(std.json().fails, TD2_PAIR("Slack Connector"), std.stdout);
    const flag = tbCli(o, t, ["--keep-list", keepPath]);
    assert.deepEqual(std.json().fails, flag.json().fails, "与带 --keep-list 的调用同判");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("TD2-6 【改前绿·钉子】③ 给了 --chunk-nn 以给的为准（对照）：带 --keep-list 对 translated-chunk-03.md 给 --chunk-nn 5 → scope [5] 的条目照查（文件名里的 03 不参与）；给 --chunk-nn 4 → 不查", () => {
  const { tmp, root, chunkDir } = tbCliRoot("vm-td2-6-");
  try {
    const o = path.join(root, "chunk-03-intro.md");
    const t = path.join(chunkDir, "translated-chunk-03.md");
    const keepPath = path.join(root, "keep-list-demo.json");
    fs.writeFileSync(o, "# Setup\n\nTeams wrap the loop. The Slack Connector relays messages to the queue.\n");
    fs.writeFileSync(t, "# 设置\n\n团队把回路包裹。Slack 连接器把消息转发到队列。\n");
    fs.writeFileSync(keepPath, JSON.stringify({ keep: ["Teams", "Slack Connector"], properNouns: [], abbreviations: [], scoped: { Teams: [5] } }));
    let r = tbCli(o, t, ["--keep-list", keepPath, "--chunk-nn", "5"]);
    assert.deepEqual(r.json().fails, [TD2_KL("Teams"), TD2_KL("Slack Connector"), TD2_KB("Teams"), TD2_KB("Slack Connector")], r.stdout);
    r = tbCli(o, t, ["--keep-list", keepPath, "--chunk-nn", "4"]);
    assert.deepEqual(r.json().fails, TD2_PAIR("Slack Connector"), r.stdout);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

// verify() 一层：o / t 两头干净，FAIL 只可能来自 keep-list-scoped
const TD2_O = "# Architecture\n\nThe system verifies integrity before delivery.\n";
const TD2_T = "# 架构\n\n系统在交付前验证完整性。\n";

test("TD2-7 【改前红】④ keep-list-scoped：死键一条列全（message 列全部死键、detail 为死键数组原顺序）；chunkNn 在某个死键的 scope 里 → 报；并集——两个死键各限不同 chunk，落在任一个里都报；活键（在三列表里）不列", () => {
  const KL = { keep: ["Teams"], properNouns: [], abbreviations: [], scoped: { Universal: [10], UN: [13], Teams: [5] } };
  assert.deepEqual(verify(TD2_O, TD2_T, { keepList: KL, chunkNn: 10 }).fails, [TD2_SC(["Universal", "UN"])]);
  assert.deepEqual(verify(TD2_O, TD2_T, { keepList: KL, chunkNn: 13 }).fails, [TD2_SC(["Universal", "UN"])]);
  assert.equal(verify(TD2_O, TD2_T, { keepList: KL, chunkNn: 10 }).passed, false);
});

test("TD2-8 【改前绿·钉子】④ keep-list-scoped 不报的情形：chunkNn 有值且不在任何死键的 scope 里 → 不报（表是全局的，死键只在它限定的 chunk 上有后果）；没有死键 → 不报（chunkNn 为 null 也不报）；活键的三种写法——在任一列表 / 条目带首尾空白按 trim 后相等 / 键与条目大小写相同", () => {
  const KL = { keep: ["Teams"], properNouns: [], abbreviations: [], scoped: { Universal: [10], Teams: [5] } };
  assert.deepEqual(verify(TD2_O, TD2_T, { keepList: KL, chunkNn: 4 }).fails, []);
  assert.deepEqual(verify(TD2_O, TD2_T, { keepList: { keep: ["Teams"], properNouns: [], abbreviations: [], scoped: { Teams: [5] } } }).fails, []);
  assert.deepEqual(verify(TD2_O, TD2_T, { keepList: { keep: [" Teams "], properNouns: [], abbreviations: [], scoped: { Teams: [5] } }, chunkNn: 5 }).fails, []);
  assert.deepEqual(verify(TD2_O, TD2_T, { keepList: { keep: [], properNouns: ["Universal"], abbreviations: [], scoped: { Universal: [10] } }, chunkNn: 10 }).fails, []);
  assert.deepEqual(verify(TD2_O, TD2_T, { keepList: { keep: [], properNouns: [], abbreviations: ["Universal"], scoped: { Universal: [10] } } }).fails, []);
  // scoped 缺省 / null / 不是对象 → 按空对象
  for (const scoped of [undefined, null, "x"]) assert.deepEqual(verify(TD2_O, TD2_T, { keepList: { keep: [], properNouns: [], abbreviations: [], scoped } }).fails, [], `scoped=${JSON.stringify(scoped)}`);
});

test("TD2-9 【改前红】④ keep-list-scoped：chunkNn 为 null → 每个 chunk 都报（与 scope 过滤「没有 chunk 号不过滤」同向）；死键的 scope 不是非空数组（空数组 / 字符串 / null）→ 每个 chunk 都报、chunkNn 有值也不例外；混合——一个死键限定 [5]、另一个 scope 为空数组 → 不在 [5] 的 chunk 也报（一条列全）", () => {
  const base = { keep: [], properNouns: [], abbreviations: [] };
  assert.deepEqual(verify(TD2_O, TD2_T, { keepList: { ...base, scoped: { Universal: [10] } } }).fails, [TD2_SC(["Universal"])]);
  assert.deepEqual(verify(TD2_O, TD2_T, { keepList: { ...base, scoped: { Universal: [] } }, chunkNn: 4 }).fails, [TD2_SC(["Universal"])]);
  assert.deepEqual(verify(TD2_O, TD2_T, { keepList: { ...base, scoped: { Universal: "10" } }, chunkNn: 4 }).fails, [TD2_SC(["Universal"])]);
  assert.deepEqual(verify(TD2_O, TD2_T, { keepList: { ...base, scoped: { Universal: null } }, chunkNn: 10 }).fails, [TD2_SC(["Universal"])]);
  assert.deepEqual(verify(TD2_O, TD2_T, { keepList: { ...base, scoped: { Universal: [5], UN: [] } }, chunkNn: 4 }).fails, [TD2_SC(["Universal", "UN"])]);
});

test("TD2-10 【改前红】④ keep-list-scoped 按原样字符串相等判活（比 Step 2 覆盖关卡对死键的 WARN 严一层——那边大小写不敏感）：三列表写 teams、scoped 键 Teams → 死键；反过来键小写、条目大写同样是死键；detail 保留 scoped 键的原顺序", () => {
  assert.deepEqual(verify(TD2_O, TD2_T, { keepList: { keep: ["teams"], properNouns: [], abbreviations: [], scoped: { Teams: [5] } }, chunkNn: 5 }).fails, [TD2_SC(["Teams"])]);
  assert.deepEqual(verify(TD2_O, TD2_T, { keepList: { keep: ["Teams"], properNouns: [], abbreviations: [], scoped: { teams: [5] } }, chunkNn: 5 }).fails, [TD2_SC(["teams"])]);
  assert.deepEqual(verify(TD2_O, TD2_T, { keepList: { keep: [], properNouns: [], abbreviations: [], scoped: { UN: [13], Universal: [10] } } }).fails, [TD2_SC(["UN", "Universal"])]);
});

test("TD2-11 【改前红】④ Step 5 的记录 FAIL 而无 reject 事件：目录里的 keep-list 带死键、译文干净 → 标准调用退出 1、fails 恰一条 keep-list-scoped、记录照写（passed: false、failChecks 如实）、events.jsonl 不多 reject（也不写 verify-pass）；--help 的校验项清单列出 4.6 keep-list scoped 死键、第 4.5 项写明整词、旧句「既有 keep-list 检查仍只在 --keep-list 时才有」删掉", () => {
  const { tmp, root, chunkDir } = tbCliRoot("vm-td2-11-");
  try {
    const o = path.join(root, "chunk-01-intro.md");
    const t = path.join(chunkDir, "translated-chunk-01.md");
    fs.writeFileSync(o, "The plant opens next year.");
    fs.writeFileSync(t, "千兆工厂明年投产。");
    fs.writeFileSync(path.join(root, "keep-list-demo.json"), JSON.stringify({ keep: [], properNouns: [], abbreviations: [], scoped: { Universal: [1] } }));
    const r = tbCli(o, t);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.deepEqual(r.json().fails, [TD2_SC(["Universal"])], r.stdout);
    assert.equal(tbRecords(root).at(-1).passed, false);
    assert.deepEqual(tbRecords(root).at(-1).failChecks, ["keep-list-scoped"]);
    assert.deepEqual(tbEvents(root), [], "只有登记类 FAIL：不写 reject（也不写 verify-pass）");
    const { spawnSync } = require("node:child_process");
    const help = spawnSync(process.execPath, [SCRIPT, "--help"], { encoding: "utf-8" });
    assert.equal(help.status, 0, help.stderr);
    assert.ok(help.stdout.includes("4.6 keep-list scoped 死键"), help.stdout);
    assert.ok(/4\.5 keep-list 正文保留：.*整词/.test(help.stdout), help.stdout);
    assert.ok(!help.stdout.includes("既有 keep-list 检查仍只在 --keep-list 时才有"), help.stdout);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("TD2-12 【改前绿·钉子】④ 对照：keep-list-scoped 与译文类 FAIL（丢数字）并存 → 记录照写、reject 事件照写（只有登记类 FAIL 才不写）", () => {
  const { tmp, root, chunkDir } = tbCliRoot("vm-td2-12-");
  try {
    const o = path.join(root, "chunk-01-intro.md");
    const t = path.join(chunkDir, "translated-chunk-01.md");
    fs.writeFileSync(o, "The plant opens next year. It costs 42 dollars.");
    fs.writeFileSync(t, "千兆工厂明年投产。");
    fs.writeFileSync(path.join(root, "keep-list-demo.json"), JSON.stringify({ keep: [], properNouns: [], abbreviations: [], scoped: { Universal: [1] } }));
    const r = tbCli(o, t);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.ok(r.json().fails.some((f) => f.check === "number-fidelity"), r.stdout);
    assert.equal(tbRecords(root).at(-1).passed, false);
    const evs = tbEvents(root);
    assert.equal(evs.length, 1);
    assert.equal(evs[0].ev, "reject");
    assert.equal(evs[0].nn, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

// ---------- ⑤ 第 4.5 项（keep-list-body）两头按整词 ----------

test("TD2-13 【改前红】⑤(a) 第 4.5 项整词：原文里条目只以更长单词的一部分出现（linter 对条目 lint）、译文把那个词译成中文 → 不报 keep-list-body（整词不在原文）；第 4 项（继承检查，子串比、一字不改）照报 keep-list", () => {
  const kl = { keep: ["lint"], properNouns: [], abbreviations: [], scoped: {} };
  const r = verify("Run the linter before commit.\n", "提交前先跑代码检查器。\n", { keepList: kl });
  assert.deepEqual(r.fails, [TD2_KL("lint")], JSON.stringify(r.fails));
});

test("TD2-14 【改前红】⑤(b) 第 4.5 项整词：原文整词在、译文里条目只以更长单词的一部分出现（译文 linter 对条目 lint）→ 报 keep-list-body（只改原文侧的实现在这里漏报）；第 4 项按子串仍放行", () => {
  const kl = { keep: ["lint"], properNouns: [], abbreviations: [], scoped: {} };
  const r = verify("Run lint before commit.\n", "提交前先跑 linter。\n", { keepList: kl });
  assert.deepEqual(r.fails, [TD2_KB("lint")], JSON.stringify(r.fails));
  assert.equal(r.passed, false);
});

test("TD2-15 【改前绿·钉子】⑤(c)(e) 第 4.5 项整词：译文用单复数形态（Pull Requests 对条目 Pull Request）→ 不报；条目只在标题双语锚行里、正文没有 → 照报（锚行里的不算，剥锚行是既有行为）", () => {
  const kl = { keep: ["Pull Request"], properNouns: [], abbreviations: [], scoped: {} };
  const o = "# Pull Request\n\nOpen a Pull Request to propose changes.\n";
  assert.deepEqual(verify(o, "# 合并请求\n*Pull Request*\n\n开一个 Pull Requests 来提出改动。\n", { keepList: kl }).fails, []);
  assert.deepEqual(verify(o, "# 合并请求\n*Pull Request*\n\n开一个合并请求来提出改动。\n", { keepList: kl }).fails, [TD2_KB("Pull Request")]);
});

test("TD2-16 【改前绿·钉子】⑤(d) 第 4.5 项整词：头尾非词字符的条目在那一头不要求边界——C++ 对原文 C++11 算出现、.github/workflows/ 对原文 x.github/workflows/y 算出现（原文算出现、正文没有 → 照报 keep-list-body；无条件要求右边界 / 左边界的实现在原文侧就判「不在」而漏报）", () => {
  // 译文保住数字 11（不撞 number-fidelity）；C++ 只剩锚行那一次（第 4 项靠它放行），正文没有 → 只报 keep-list-body
  const cpp = verify("# C++ Notes\n\nWe target C++11 here.\n", "# 注记\n*C++ Notes*\n\n我们以第 11 版为准。\n", { keepList: { keep: ["C++"], properNouns: [], abbreviations: [], scoped: {} } });
  assert.deepEqual(cpp.fails, [TD2_KB("C++")], JSON.stringify(cpp.fails));
  const dir = verify("# The Build Directory\n\nFiles live in x.github/workflows/y.\n", "# 构建目录\n*The .github/workflows/ Directory*\n\n文件都在上述目录。\n", { keepList: { keep: [".github/workflows/"], properNouns: [], abbreviations: [], scoped: {} } });
  assert.deepEqual(dir.fails, [TD2_KB(".github/workflows/")], JSON.stringify(dir.fails));
});

test("TD2-17 【改前红】⑤(d) 第 4.5 项整词：条目以词字符起头时要求左边界——原文 see AC++ 对条目 C+ 不算出现（C+ 前面是字母）→ 不报 keep-list-body；第 4 项（子串比）照报 keep-list", () => {
  const r = verify("see AC++ here.\n", "在此查看。\n", { keepList: { keep: ["C+"], properNouns: [], abbreviations: [], scoped: {} } });
  assert.deepEqual(r.fails, [TD2_KL("C+")], JSON.stringify(r.fails));
});

test("TD2-18 【改前绿·钉子】⑥ 第 4 项一字不改：带死键的 keepList 上 checkKeepList 仍只按三列表与 scope 过滤判（死键不参与过滤）；INHERITED 对照夹具带死键仍与 fork 源同判（assertForkAgrees 不动）", () => {
  const kl = { keep: ["Slack Connector", "Teams"], properNouns: [], abbreviations: [], scoped: { Universal: [10], Teams: [5] } };
  const o = "# Setup\n\nThe Slack Connector and Teams relay messages.\n";
  const t = "# 设置\n\n连接器与团队转发消息。\n";
  assert.deepEqual(checkKeepList(o, t, kl, 5), ["Slack Connector", "Teams"]);
  assert.deepEqual(checkKeepList(o, t, kl, 4), ["Slack Connector"]);
  assert.deepEqual(checkKeepList(o, t, kl, null), ["Slack Connector", "Teams"]);
  const r = assertForkAgrees("TD2-18", o, t, { keepList: kl, chunkNn: 4 });
  assert.deepEqual(checksOf(r).filter((c) => c === "keep-list"), ["keep-list"]);
});

// ---------- TD4：数字保真认英文量级（S29；TC-D-05） ----------
// 标题末尾的【改前红】/【改前绿·钉子】= 对改前的树（fbec84a）实跑的颜色。
// scaleVariants 在用例里用 await import 取：顶部那行具名 import 不动——把它加进去，改前的树上没有这个导出、整文件加载失败，红跑就分不出是哪几条。

test("TD4-V1 【改前红】② scaleVariants 纯函数：Map<数字 token, 额外候选[]>——500M → 5亿 / 5 亿 / 50000万 / 50000 万；1.5 million → 150万 / 150 万；3.5B → 35亿 / 350000万；105B → 1050亿；量级词不分大小写、可不隔空白（2 Thousand、1billion 也认）；5m / 100 M / 500MB / 10K8 / 2 millions / 带 % 的 token / 没配量级的裸数字 不认（Map 里没有这个键）；10K. / 10K, / 行尾算；同一个 token 配不同量级 → 并集；0.0001K（换算值不是整数）没有额外候选；非字符串入参 → 空 Map", async () => {
  const { scaleVariants } = await import("../../verify-mech.mjs");
  assert.equal(typeof scaleVariants, "function", "改前的树上没有这个导出");
  const sv = (s) => scaleVariants(s);
  // 正例：换算值的万 / 亿写法（带空格与不带都收）
  const a = sv("The company raised 500M dollars.");
  assert.ok(a.has("500"), `500M 的键是 500：${[...a.keys()]}`);
  for (const c of ["5亿", "5 亿", "50000万", "50000 万"]) assert.ok(a.get("500").includes(c), `500M → 含「${c}」：${a.get("500")}`);
  const b = sv("about 1.5 million users");
  assert.ok(b.has("1.5"), `1.5 million 的键是 1.5：${[...b.keys()]}`);
  for (const c of ["150万", "150 万"]) assert.ok(b.get("1.5").includes(c), `1.5 million → 含「${c}」：${b.get("1.5")}`);
  const c3 = sv("3.5B people");
  assert.ok(c3.has("3.5"), `3.5B 的键是 3.5：${[...c3.keys()]}`);
  for (const c of ["35亿", "350000万"]) assert.ok(c3.get("3.5").includes(c), `3.5B → 含「${c}」：${c3.get("3.5")}`);
  const d = sv("105B parameters");
  assert.ok(d.has("105"), `105B 的键是 105：${[...d.keys()]}`);
  assert.ok(d.get("105").includes("1050亿"), `105B → 含 1050亿：${d.get("105")}`);
  // 量级词：不分大小写、可不隔空白
  assert.ok(sv("2 Thousand").has("2"), "2 Thousand 也认（换算值 2000 给不出万 / 亿写法——键在、候选为空）");
  assert.deepEqual(sv("2 Thousand").get("2"), []);
  assert.ok(sv("1billion").has("1"), "1billion（不隔空白、小写）也认");
  assert.ok(sv("1billion").get("1").includes("10亿"), `1billion → 含 10亿：${sv("1billion").get("1")}`);
  // 不认：小写字母量级、隔空白的字母量级、单位缩写与型号、复数量级词、带 % 的 token、没配量级的裸数字
  for (const [s, key] of [["5m long", "5"], ["100 M wide", "100"], ["500MB disk", "500"], ["10K8 model", "10"], ["2 millions", "2"], ["85% M", "85%"], ["500 dollars", "500"]]) {
    assert.ok(!sv(s).has(key), `「${s}」不认量级：Map 里不该有键 ${key}——${[...sv(s).keys()]}`);
  }
  // 带 % 的 token 不配量级：守卫要走得到，量级得紧跟在 % 后面（上面的 "85% M" 隔了空白，是正则先不认、走不到守卫）
  assert.ok(!sv("an 85%M bump").has("85%"), "85%M：带 % 的 token 不配量级（Map 里不该有键）");
  // 字母量级后面是标点 / 行尾都算
  for (const s of ["costs 10K.", "costs 10K, said", "costs 10K\n"]) assert.ok(sv(s).has("10"), `「${JSON.stringify(s)}」认量级`);
  // 同一个 token 配了不同量级 → 并集（5K 的 5000 给不出万 / 亿写法，并集 = 5M 的 500 万；50 million 与 50 billion 各有候选，都在）
  const u1 = sv("5K and 5M");
  assert.ok(u1.has("5") && u1.get("5").includes("500万") && u1.get("5").includes("500 万"), `5K 与 5M 并存：${u1.get("5")}`);
  const u2 = sv("50 million vs 50 billion");
  assert.ok(u2.has("50") && u2.get("50").includes("5000万") && u2.get("50").includes("500亿"), `50 million 与 50 billion 并存：${u2.get("50")}`);
  // 换算值不是整数 → 没有额外候选（键在）。字母量级不隔空白，所以写成 0.0001K；0.0001 K（隔了空白）根本不认、没有键
  const e = sv("0.0001K");
  assert.ok(e.has("0.0001") && e.get("0.0001").length === 0, `0.0001K：${JSON.stringify([...e])}`);
  assert.ok(!sv("0.0001 K").has("0.0001"), "0.0001 K：字母量级隔了空白 → 不认、没有键");
  // 非字符串入参 → 空 Map
  for (const x of [null, undefined, 42, {}, []]) assert.equal(scaleVariants(x).size, 0, `入参 ${String(x)} → 空 Map`);
  // 纯函数：同样入参同样出参
  assert.deepEqual([...scaleVariants("x 500M y")], [...scaleVariants("x 500M y")]);
});

test("TD4-V2 【改前红】② 第 6 项正例（译文里没有裸数字、只有换算写法）：500M → 5 亿、1.5 million → 150 万、3.5B → 35 亿——不报 number-fidelity", () => {
  for (const [o, t, label] of [
    ["The fund is 500M dollars.", "基金为 5 亿美元。", "500M → 5 亿"],
    ["About 1.5 million users.", "约 150 万用户。", "1.5 million → 150 万"],
    ["Serving 3.5B people.", "服务 35 亿人。", "3.5B → 35 亿"],
  ]) {
    const r = verify(o, t);
    assert.ok(!checksOf(r).includes("number-fidelity"), `${label}：不该报 number-fidelity——${JSON.stringify(r.fails)}`);
    assert.equal(r.passed, true, `${label}：${JSON.stringify(r.fails)}`);
  }
});

test("TD4-V3 【改前绿·钉子】② 只加不收：裸数字是译文字串就过（500M → 50000 万、105B → 1050 亿——现行就过）；配了量级而译文里只有裸数字的也过（2K / 10K → 2000 / 10000、500M → 500 百万）；差一个量级不过（1.5 million → 15 万、500M → 50 亿）；5m → 5 米、100 M → 100 米 照旧过（不认量级，裸数字在）；原文没有量级的数字判定不变（既有数字用例的夹具各验一遍）", () => {
  const pass = (o, t, label) => {
    const r = verify(o, t);
    assert.ok(!checksOf(r).includes("number-fidelity"), `${label}：不该报 number-fidelity——${JSON.stringify(r.fails)}`);
  };
  const fail = (o, t, label, missing) => {
    const r = verify(o, t);
    assert.ok(checksOf(r).includes("number-fidelity"), `${label}：该报 number-fidelity`);
    assert.deepEqual(r.fails.find((f) => f.check === "number-fidelity").detail, missing, label);
  };
  pass("The fund is 500M dollars.", "基金为 50000 万美元。", "500M → 50000 万");
  pass("Params total 105B.", "参数共 1050 亿。", "105B → 1050 亿");
  fail("About 1.5 million users.", "约 15 万用户。", "1.5 million → 15 万", ["1.5"]);
  fail("The fund is 500M dollars.", "基金为 50 亿美元。", "500M → 50 亿", ["500"]);
  pass("The wire is 5m long.", "线长 5 米。", "5m → 5 米");
  pass("The field is 100 M wide.", "场地宽 100 米。", "100 M → 100 米");
  // 配了量级、译文里却只有裸数字——裸数字候选不能被换算候选顶掉（"只加不收"的"不收"：上面 50000 万 / 1050 亿 两条译文里同时有换算候选，
  // 把第 6 项改成"配了量级就只留换算候选"照样过，钉不住；这两条钉得住）
  pass("A 2K-page manual with 10K rows.", "2000 页的手册，10000 行。", "2K / 10K → 2000 / 10000");
  pass("The fund is 500M dollars.", "基金为 500 百万美元。", "500M → 500 百万（只有裸数字在）");
  // 原文没有量级：既有数字用例的夹具
  fail("The budget is 500 dollars and latency is 200ms per call.", "预算与延迟情况如上文所述。", "丢数字", ["500", "200"]);
  pass("It supports 1,024 threads with an 85% hit rate.", "它支持 1,024 个线程，命中率达 85%。", "千分位与 %");
  pass("Total size is 1,000,000 bytes.", "总大小为 100 万字节。", "万换算");
  pass("Revenue reached 350,000,000 dollars.", "营收达 3.5 亿美元。", "亿小数换算");
});

test("TD4-V4 【改前绿·钉子】extractNumbers / numberVariants 的输出不变（签名与输出钉死）：一组 token 的期望写死逐个比", () => {
  assert.deepEqual(extractNumbers("Total 1,000,000 bytes, 350,000,000 dollars, 85% rate, 500 items, 1.5x."), ["1,000,000", "350,000,000", "85%", "500", "1.5"]);
  assert.deepEqual(extractNumbers("1. First point\n\n2. Second 42\n- item 7\n* item 8"), ["42", "7", "8"]);
  assert.deepEqual(numberVariants("1,000,000"), ["1,000,000", "1000000", "100万", "100 万"]);
  assert.deepEqual(numberVariants("350,000,000"), ["350,000,000", "350000000", "35000万", "35000 万", "3.5亿", "3.5 亿"]);
  assert.deepEqual(numberVariants("85%"), ["85%"]);
  assert.deepEqual(numberVariants("500"), ["500"]);
  assert.deepEqual(numberVariants("1.5"), ["1.5"]);
  assert.equal(numberVariants.length, 1, "签名不变：一个位置参数");
  assert.equal(extractNumbers.length, 1, "签名不变：一个位置参数");
});

// ---------- TC-E-01（S32 共用件）：stripMechanical 的 keepLayout ----------
// keepLayout 缺省关、开的时候每个替换串换成 termbase 的 blankKeepNewlines（与被剥的串等长的空白、换行原位）——只有 consistency ① 的
// 掩码视图用它。TE1-V1【改前红】= 对改前的树（f78d44c）实跑的颜色（改前第三个实参被忽略、输出仍是单空格替换）；TE1-V2 / V3 是钉子。

test("TE1-V1 【改前红】keepLayout 开：stripMechanical(t, keep, { keepLayout: true }) 的输出与输入行数相同、长度相同、换行原位；输出与输入不同的位置输出必是空格（没有字符挪位——保留的词 indexOf 不变）", () => {
  // 夹具：多行 ``` 围栏、多行 ~~~ 围栏、SVG、括注、URL、链接定义行、行内代码、HTML 标签，再带一个 keepTerms（bravo）。
  // 手算：每个被剥的串换成等长的空白、\n 原位 → 输出长度 = 输入长度、行数 = 输入行数；只有被剥的那些位置与输入不同、且都是空格。
  const t = [
    "# T",
    "",
    "```js",
    "const a = 1;",
    "```",
    "~~~",
    "tilde",
    "~~~",
    '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0"/></svg>',
    "保留词 alpha（beta gamma）bravo https://example.com/x charlie `code` delta <b>bold</b> echo",
    "[ref]: https://example.com/def",
    "omega",
  ].join("\n");
  const out = stripMechanical(t, ["bravo"], { keepLayout: true });
  assert.equal(out.split("\n").length, t.split("\n").length, "行数相同");
  assert.equal(out.length, t.length, "长度相同");
  const newlines = (s) => [...s].map((c, i) => (c === "\n" ? i : -1)).filter((i) => i >= 0);
  assert.deepEqual(newlines(out), newlines(t), "换行原位");
  for (let i = 0; i < t.length; i++) if (out[i] !== t[i]) assert.equal(out[i], " ", `位置 ${i}：被剥的只变成空格`);
  // 被剥的都不在了；保留的词在输出里的位置与输入里相同
  for (const gone of ["const a = 1;", "tilde", "<svg", "beta gamma", "example.com/x", "bravo", "`code`", "<b>", "</b>", "[ref]:"]) {
    assert.ok(!out.includes(gone), `${gone} 被剥`);
  }
  for (const kept of ["alpha", "charlie", "delta", "echo", "omega"]) assert.equal(out.indexOf(kept), t.indexOf(kept), `${kept} 位置不变`);
});

test("TE1-V2 （钉子，改前绿）缺省路径不变：TA10 的五个夹具上 stripMechanical(t) === stripMechanical(t, []) === stripMechanical(t, [], {}) === stripMechanical(t, [], { keepLayout: false })", () => {
  for (const c of TA10_CASES) {
    const t = c.lines.join("\n");
    const base = stripMechanical(t);
    assert.equal(stripMechanical(t, []), base, `${c.name}：[] 等同缺省`);
    assert.equal(stripMechanical(t, [], {}), base, `${c.name}：{} 等同缺省`);
    assert.equal(stripMechanical(t, [], { keepLayout: false }), base, `${c.name}：keepLayout 关 = 缺省`);
  }
});

test("TE1-V3 （钉子，改前绿）只改版式、不改内容：TA10 的五个夹具上 keepLayout 开的输出把连续空白压成一个空格并 trim 后 === 缺省输出同样处理的结果", () => {
  const sq = (s) => s.replace(/\s+/g, " ").trim();
  for (const c of TA10_CASES) {
    const t = c.lines.join("\n");
    assert.equal(sq(stripMechanical(t, [], { keepLayout: true })), sq(stripMechanical(t)), c.name);
  }
});

// ---------- TC-E-02（S32 共用件第二步）：paragraphUnits / stripMechanical / extractSvg 改取 termbase.mjs 的共用常量——输出逐字节不变 ----------
// 三条都是钉子（改前绿 = 对改前的树 6e8ebce 实跑的颜色）：既有的 paragraphUnits 用例只带 ``` 围栏、TA10 的五个夹具里没有 SVG / 行内代码 / ~~~ 围栏 /
// HTML 标签、extractSvg 以前没有直接测它的用例——改取常量之前先把这三处的输出钉住。extractSvg 走文末这一行具名 import（ESM 的 import 声明提升，位置不限；
// :20 既有的一行不动）：它在改前的树上就存在，钉子在改前必须绿。
import { extractSvg } from "../../verify-mech.mjs";

test("TE1-V4 （钉子，改前绿）paragraphUnits：~~~ 围栏整体不算段落单元（与 ``` 同）", () => {
  // 手算：~~~ 整块（含里面的空行）换成一个空格 → "Para one.\n\n \n\nPara two." → 按空行切、trim、去空 → 两个单元
  assert.deepEqual(paragraphUnits("Para one.\n\n~~~\nlet a = 1;\n\nlet b = 2;\n~~~\n\nPara two."), ["Para one.", "Para two."]);
});

test("TE1-V5 （钉子，改前绿）stripMechanical 对 SVG / 行内代码 / ~~~ 围栏 / HTML 标签的输出逐字节", () => {
  // 手算：SVG → " "（前后原有的空格留着）；`code` → " "；~~~ 围栏整块（含换行）→ " "（换行被吃掉，前后两行并成一行）；<b>、</b> 各 → " "
  //       → "甲" + " " + " " + " " + "乙" + " " + " " + " " + "丙" + " " + "\n" + " " + "丁" + " " + " " + "粗体" + " " + " " + "戊"
  //       = "甲   乙   丙\n \n丁  粗体  戊"
  assert.equal(stripMechanical("甲 <svg viewBox=\"0 0 1 1\"><text>x</text></svg> 乙 `code` 丙\n~~~\nlet a = 1;\n~~~\n丁 <b>粗体</b> 戊"), "甲   乙   丙\n \n丁  粗体  戊");
});

test("TE1-V6 （钉子，改前绿）extractSvg 改取常量后输出逐字节不变：逐块抽出 <svg>…</svg>（lazy 到第一个 </svg>）；没有 / 没闭合 / 大小写不符 / svg 后无词边界 → []", () => {
  // 手算（改前的树上实取，主会话 2026-12-26）：
  //   两块各到第一个 </svg>（第一块里的 <text>…</text> 不打断）；
  //   「<svg a>没闭合」没有 </svg>，整段不匹配；「<SVGUP」大小写敏感不匹配；「<svgz」的 svg 后面是 z（词字符）、\b 不成立 → []
  assert.deepEqual(extractSvg("前文<svg viewBox=\"0 0 1 1\"><text x=\"1\">甲</text></svg>中缀<svg><b>乙</b></svg>后文"), ["<svg viewBox=\"0 0 1 1\"><text x=\"1\">甲</text></svg>", "<svg><b>乙</b></svg>"]);
  assert.deepEqual(extractSvg("没有 svg 的文本"), []);
  assert.deepEqual(extractSvg("<svg a>没闭合"), []);
  assert.deepEqual(extractSvg("x<SVGUP>不是小写</SVGUP>y<svgz>不是标签</svgz>z"), []);
});

// ---------- TC-E-03（S33）：第 11 项括注数告警按"译者加的括注数"计 ----------
// 三个数 = 译文的非机械类括注 − 原文自带的括号组（clamp 到 0），经 verify() 的 stats 与告警文案、CLI 的通过行、--help 看得到。
// TE2-1…TE2-6【改前红】= 对改前的树（3085940）实跑的颜色；TE2-7 是钉子（--json 的结构与落盘的记录本卡不改——改前就该绿）。
// 夹具的期望值先用改前的树上的纯函数算过再写（手算写在各条里）。
// 夹具文本逐字取自任务书 §5.0：te2Join = 数组按换行拼接；te2Anns = 造 k 个互不相同的英文括注（"（note 1）（note 2）…"）。

const te2Join = (a) => a.join("\n");
const te2Anns = (k, w) => Array.from({ length: k }, (_, i) => `（${w} ${i + 1}）`).join("");

// ---- TE2-1：原文括号 8 个、译文非机械类 9 个（O_FA 也是 T_FD 的原文——TE2-3 a / TE2-5 a / TE2-7 用的那一对） ----
const O_FA = te2Join([
  "# Request Handling",
  "*Request Handling*",
  "",
  "The gateway (edge proxy) terminates TLS (transport security) and routes each request (by host header) to a worker (long-lived process). Workers read options (timeouts and retries) from a config file (written in YAML), apply limits (concurrency caps) and emit traces (sampled spans).",
]);
const T_FA = te2Join([
  "# 请求处理",
  "*Request Handling*",
  "",
  "网关（edge proxy）终止 TLS（transport security），按主机头（by host header）把请求路由到工作进程（long-lived process）。工作进程从 YAML 写成的配置文件（written in YAML）读取选项（timeouts and retries），施加限制（concurrency caps）并输出追踪（sampled spans）。并发上限（concurrency limit）由配置给出。",
]);

// ---- TE2-1 b：原文的括号组只在散文里数 ----
const O_FB0 = te2Join([
  "# Setup (quick start)",
  "*Setup*",
  "",
  "Run the tool (it needs a config) with:", "",
  "```js",
  "call(foo, bar); // (not counted)",
  "```", "",
  "See `setup.sh` (in the repo) and the docs (https://example.com/setup) for details.",
]);
const T_FB0 = te2Join([
  "# 配置",
  "*Setup*",
  "",
  "运行工具（it needs a config）：", "",
  "```js",
  "call(foo, bar); // (not counted)",
  "```", "",
  "见 `setup.sh`（in the repo）与文档 https://example.com/setup 。",
]);

// ---- TE2-2：译文 3 个 URL 括注 + 8 个非机械类；原文括号 0（O_FC 也是 T_K(k) 的原文——TE2-4 b / c） ----
const O_FC = te2Join([
  "# Getting Started",
  "*Getting Started*",
  "",
  "The dashboard, the API reference and the status page are linked from the README. Each page has a short tour and a change log.",
]);
const T_FC = te2Join([
  "# 快速开始",
  "*Getting Started*",
  "",
  "仪表盘（https://dashboard.example.com）、API 参考（https://docs.example.com/api）与状态页（https://status.example.com）都可以从自述文件进入。",
  "",
  `备注：${te2Anns(8, "note")}。`,
]);
const T_FC2 = T_FC.replace("（note 8）。", "（note 8）。另见（CLAUDE.md）与（example.com/docs）；（Node.js）是产品名。");

// ---- TE2-3 / TE2-5 a：原文括号 8 个、译文非机械类 3 个（全过夹具） ----
const T_FD = te2Join([
  "# 请求处理",
  "*Request Handling*",
  "",
  "网关（edge proxy）终止 TLS，把每个请求路由到工作进程。工作进程从配置文件读取选项（timeouts and retries），施加并发上限并输出追踪（sampled spans）。",
]);
// ---- TE2-3 b：相等 ----
const O_FE = "The gateway (edge proxy) terminates TLS (transport security) and routes each request (by host header).";
const T_FE = "网关（edge proxy）终止 TLS（transport security），按主机头（by host header）路由请求。";

// ---- TE2-4 a / TE2-5 c：原文括号 2 个、译文非机械类 13 个 → added 11 ----
const O_FO = te2Join([
  "# Lab Dialogue",
  "*Lab Dialogue*",
  "",
  "The agent plans before acting (a scratchpad is kept) and reviews its own output (a checklist is used). Then it answers questions one by one.",
]);
const T_FO = te2Join([
  "# 实验对话",
  "*Lab Dialogue*",
  "",
  "智能体先规划再行动（a scratchpad is kept），并复查自己的输出（a checklist is used）。然后逐题作答：",
  "",
  te2Anns(11, "answer"),
]);

// ---- TE2-4 b / c：边界 7 / 8 / 10（原文括号 0）；c：maxAnnotations 3、added 4 ----
const T_K = (k) => te2Join(["# 快速开始", "*Getting Started*", "", "仪表盘、API 参考与状态页都可以从自述文件进入。", "", `备注：${te2Anns(k, "note")}。`]);

test("TE2-1 【改前红】原文自带的括号按 added 判：扣掉原文括号之后不告警；原文的括号组只在散文里数", () => {
  // a) 手算 O_FA / T_FA：原文散文里含 ≥2 个 ASCII 字母的括号组 8 个（edge proxy / transport security / by host header / long-lived process /
  //    timeouts and retries / written in YAML / concurrency caps / sampled spans；标题行与锚行里没有括号）→ sourceParens 8；
  //    译文去锚行、围栏外的括注 9 个（上面 8 个译文照录 + 「并发上限（concurrency limit）」），都不是 URL / 路径 / 域名 → annotationTransl 9；
  //    added = max(0, 9 − 8) = 1 ≤ 10 × 0.7 → 不告警。改前：annCount 9 > 7 → 一条「偏高：9/10」，三个键 undefined。
  const a = verify(O_FA, T_FA);
  assert.equal(a.stats.annotationTransl, 9);
  assert.equal(a.stats.sourceParens, 8);
  assert.equal(a.stats.annotationAdded, 1);
  assert.deepEqual(a.warns, []);
  // b) 手算 O_FB0 / T_FB0：原文 candidateView 先剥 ``` 围栏（(foo, bar) 与 (not counted) 没了）、行内代码 `setup.sh`、URL
  //    （(https://example.com/setup) 只剩空括号、没有字母），标题行 "# Setup (quick start)" 不在正文 → sourceParens 2（(it needs a config)、(in the repo)）；
  //    译文围栏外 2 个（（it needs a config）、（in the repo））→ annotationTransl 2；added = max(0, 2 − 2) = 0；
  //    annotationCount 是原始总数（整份、不看围栏）：围栏里的 (foo, bar)、(not counted) 也算 → 4。不告警。
  const b = verify(O_FB0, T_FB0);
  assert.equal(b.stats.sourceParens, 2);
  assert.equal(b.stats.annotationTransl, 2);
  assert.equal(b.stats.annotationAdded, 0);
  assert.equal(b.stats.annotationCount, 4);
  assert.deepEqual(b.warns, []);
});

test("TE2-2 【改前红】机械类括注不算译者的（译文里 3 个 URL 括注）", () => {
  // a) 手算 O_FC / T_FC：原文没有括号 → sourceParens 0；译文围栏外的括注 11 个，其中 3 个以 https:// 开头 → isExemptAnnotation 认作机械类，
  //    剩 8 个「（note N）」→ annotationTransl 8；added 8；8 ≤ 10 但 > 7 → 「偏高」。annotationCount 11（原始总数不剔机械类）。
  //    改前：annCount 11 > 10 → 「（英文）括注数 11 > 10：…」。
  const a = verify(O_FC, T_FC);
  assert.equal(a.stats.annotationCount, 11);
  assert.equal(a.stats.annotationTransl, 8);
  assert.equal(a.stats.sourceParens, 0);
  assert.equal(a.stats.annotationAdded, 8);
  assert.deepEqual(a.warns, ["（英文）括注数偏高：译者加的 8/10（原文自带的 0 个已扣除），接近阈值"]);
  // b) 手算 O_FC / T_FC2：多出的三个里（CLAUDE.md）是全大写主干的文件名、（example.com/docs）是裸域名 → 机械类；
  //    （Node.js）主干大小写混合 → 产品名，算译者的；annotationTransl 9、added 9 → 「偏高：译者加的 9/10」；annotationCount 14。改前「…14 > 10：…」。
  const b = verify(O_FC, T_FC2);
  assert.equal(b.stats.annotationCount, 14);
  assert.equal(b.stats.annotationTransl, 9);
  assert.equal(b.stats.annotationAdded, 9);
  assert.deepEqual(b.warns, ["（英文）括注数偏高：译者加的 9/10（原文自带的 0 个已扣除），接近阈值"]);
});

test("TE2-3 【改前红】clamp：原文括号多于译文非机械类 → annotationAdded 是 0、不是负数", () => {
  // a) 手算 O_FA / T_FD：原文括号 8 个（同 TE2-1 a）；译文 3 个（（edge proxy）、（timeouts and retries）、（sampled spans））→ 3 − 8 = −5 → clamp 到 0；不告警。
  //    改前：三个键 undefined；通过行是「注释 3/10」（文案在 TE2-5 钉）。
  const a = verify(O_FA, T_FD);
  assert.equal(a.stats.annotationTransl, 3);
  assert.equal(a.stats.sourceParens, 8);
  assert.equal(a.stats.annotationAdded, 0);
  assert.deepEqual(a.warns, []);
  // b) 手算 O_FE / T_FE：两边都是 3 个（edge proxy / transport security / by host header）→ 相减恰为 0；不告警。
  const b = verify(O_FE, T_FE);
  assert.equal(b.stats.annotationTransl, 3);
  assert.equal(b.stats.sourceParens, 3);
  assert.equal(b.stats.annotationAdded, 0);
  assert.deepEqual(b.warns, []);
});

test("TE2-4 【改前红】两条告警文案逐字；阈值不动", () => {
  // a) 手算 O_FO / T_FO：原文括号 2 个（(a scratchpad is kept)、(a checklist is used)）；译文 2 + 11 = 13 → added 11 > 10 → 「超阈值」那条，
  //    括号里写出扣掉的 2 个。改前：annCount 13 > 10 → 「（英文）括注数 13 > 10：…」（没有"译者加的"与"已扣除"）。
  const a = verify(O_FO, T_FO);
  assert.deepEqual(a.warns, ["（英文）括注数：译者加的 11 个（原文自带的 2 个已扣除）> 10：含金句原文/引用/专名括注时正常，需语义层判定是否真过注（--max-annotations / brief 可调）"]);
  // b) 手算（原文 O_FC 没有括号 → added = k；阈值 10：> 10 出"超阈值"、> 7 出"偏高"）：k=7 → 恰不 > 7 → 不告警；k=8 → 「偏高：8/10」；
  //    k=10 → 恰是 10、不 > 10，仍 > 7 → 「偏高：10/10」。
  assert.deepEqual(verify(O_FC, T_K(7)).warns, []);
  assert.deepEqual(verify(O_FC, T_K(8)).warns, ["（英文）括注数偏高：译者加的 8/10（原文自带的 0 个已扣除），接近阈值"]);
  assert.deepEqual(verify(O_FC, T_K(10)).warns, ["（英文）括注数偏高：译者加的 10/10（原文自带的 0 个已扣除），接近阈值"]);
  // c) 手算 T_K(4)：added 4；上限 3（CLI 键与 brief 同名键，clamp [3, 30] 恰在下边界）→ 4 > 3 → 「超阈值」那条、分母 3。两条路给的是同一个阈值。
  const expectC = ["（英文）括注数：译者加的 4 个（原文自带的 0 个已扣除）> 3：含金句原文/引用/专名括注时正常，需语义层判定是否真过注（--max-annotations / brief 可调）"];
  assert.deepEqual(verify(O_FC, T_K(4), { maxAnnotations: 3 }).warns, expectC);
  assert.deepEqual(verify(O_FC, T_K(4), parseBrief("max-annotations: 3")).warns, expectC);
});

test("TE2-5 【改前红】通过行报的是译者加的数（CLI，不带 --json）", () => {
  const { spawnSync } = require("node:child_process");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vm-te2-5-"));
  try {
    const oRequest = path.join(tmp, "o-request.md");
    const oDialogue = path.join(tmp, "o-dialogue.md");
    const tFd = path.join(tmp, "t-fd.md");
    const tFa = path.join(tmp, "t-fa.md");
    const tFo = path.join(tmp, "t-fo.md");
    fs.writeFileSync(oRequest, O_FA);
    fs.writeFileSync(oDialogue, O_FO);
    fs.writeFileSync(tFd, T_FD);
    fs.writeFileSync(tFa, T_FA);
    fs.writeFileSync(tFo, T_FO);
    // a) 手算 O_FA / T_FD：三个数 3 / 8 / 0 → 「注释（译者加的）0/10」；间距违规 0、长度比 0.91（改前的树上实取）；没有告警 → 没有 ⚠。
    //    改前的通过行是「✅ 机械校验通过（注释 3/10，…」。
    const a = spawnSync(process.execPath, [SCRIPT, oRequest, tFd], { encoding: "utf-8" });
    assert.equal(a.status, 0, a.stdout + a.stderr);
    assert.ok(a.stdout.includes("✅ 机械校验通过（注释（译者加的）0/10，间距违规 0，长度比 0.91）"), a.stdout);
    assert.ok(!a.stdout.includes("⚠"), a.stdout);
    // b) 旗标落到通过行、通过行报的是扣掉原文括号之后的数：手算 O_FA / T_FA 配 --max-annotations 8 → 非机械类 9 − 原文括号 8 = 1，分母是旗标给的 8；
    //    1 ≤ 8 × 0.7 = 5.6 → 没有 ⚠。改前：「注释 9/8」加一条「（英文）括注数 9 > 8：…」。
    const b = spawnSync(process.execPath, [SCRIPT, oRequest, tFa, "--max-annotations", "8"], { encoding: "utf-8" });
    assert.equal(b.status, 0, b.stdout + b.stderr);
    assert.ok(b.stdout.includes("✅ 机械校验通过（注释（译者加的）1/8，间距违规 0，长度比 1.21）"), b.stdout);
    assert.ok(!b.stdout.includes("⚠"), b.stdout);
    // c) CLI 的 ⚠ 行（缺省阈值）：手算 O_FO / T_FO → 三个数 2 / 13 / 11 → 「注释（译者加的）11/10」；11 > 10 → ⚠ 一条（文案逐字同 TE2-4 a）；
    //    间距违规 0、长度比 0.95；只是 WARN → 退出码 0。改前：「注释 13/10」加一条「（英文）括注数 13 > 10：…」。
    const c = spawnSync(process.execPath, [SCRIPT, oDialogue, tFo], { encoding: "utf-8" });
    assert.equal(c.status, 0, c.stdout + c.stderr);
    assert.ok(c.stdout.includes("✅ 机械校验通过（注释（译者加的）11/10，间距违规 0，长度比 0.95）"), c.stdout);
    assert.ok(c.stdout.includes("  ⚠ （英文）括注数：译者加的 11 个（原文自带的 2 个已扣除）> 10：含金句原文/引用/专名括注时正常，需语义层判定是否真过注（--max-annotations / brief 可调）"), c.stdout);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("TE2-6 【改前红】--help：第 11 行写明按译者加的括注数计（改既有的一行：原半句仍在）", () => {
  const { spawnSync } = require("node:child_process");
  const help = spawnSync(process.execPath, [SCRIPT, "--help"], { encoding: "utf-8" });
  assert.equal(help.status, 0, help.stderr);
  // 手算：R4 那一行 = "11. （英文）注释密度超阈值 → 仅 WARN——自批 E 起按译者加的括注数计（译文的非机械类括注 − 原文自带的括号组），--max-annotations 与 brief 同名键是它的上限"
  //       （减号是 U+2212）；改前这一行到"仅 WARN"就结束了。
  assert.ok(help.stdout.includes("自批 E 起按译者加的括注数计（译文的非机械类括注 − 原文自带的括号组）"), help.stdout);
  assert.ok(help.stdout.includes("11. （英文）注释密度超阈值 → 仅 WARN"), help.stdout);
});

test("TE2-7 （钉子，改前绿）--json 的结构与落盘的记录不变：顶层键仍是 passed / fails / warns / stats / thresholds；verify-results.json 的记录不带 stats、键序不变", () => {
  const { tmp, root, chunkDir } = tbCliRoot("vm-te2-");
  try {
    const o = path.join(root, "chunk-01-request.md");
    const t = path.join(chunkDir, "translated-chunk-01.md");
    fs.writeFileSync(o, O_FA);
    fs.writeFileSync(t, T_FD);
    const r = tbCli(o, t);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    // 手算：verify() 返回对象的键序 passed, fails, warns, stats, thresholds（本卡只在 stats 里多三个键，不动顶层）；
    //       appendResultLog 是 `{ ...record, nn }`——记录的键按 runCli 传进去的次序（time … _note），nn 在最后；记录从来没有 stats（S33.4）。
    assert.deepEqual(Object.keys(r.json()), ["passed", "fails", "warns", "stats", "thresholds"]);
    assert.deepEqual(Object.keys(tbRecords(root).at(-1)), ["time", "original", "translated", "originalSha1", "translationSha", "projectionSha", "sections", "passed", "failChecks", "failCount", "warnCount", "thresholds", "_note", "nn"]);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
