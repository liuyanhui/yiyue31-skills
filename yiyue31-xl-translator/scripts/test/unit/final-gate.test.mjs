// final-gate.test.mjs — final-gate.mjs 单元测试（node --test，文件内默认串行，低内存纪律）
//
// 覆盖（HANDOFF §5/§6 逐项）：
//   - 重执行一切：机械校验重跑打回（篡改数字 → scoped）、merged 重导出 diff、拼接 sha 复核（篡改分母 → global）
//   - 完备性矩阵：缺报告 → scoped；准确性维度缺失 = 无条件 FAIL 措辞
//   - G3 括注对账：ledger 保留缺兑现 / 译文未裁定直接括注 / 空集对非空台账
//   - R23 精选表兑现：形态不符 → FAIL；无 special-phrases 文件 → 跳过不报错
//   - 标题双语锚：次行锚逐字 / 级别序列 / 标题数；brief 关闭 → 披露跳过仍 PASS
//   - G4：冷读覆盖缺 chunk / pm-review 选样缺 / 维度 SKIPPED；R15 pm-review 逐 chunk 锚不豁免（S46，TC-G-02：TG2-1 至 TG2-7；测试备具 pm-review-anchor.mjs：TG2-8 / TG2-9）
//   - 探针命中判定：缺 truth / 缺报告 / 未命中；每维度 ≥1
//   - 新鲜度豁免 glob：产物 mtime 晚于 merged 只 WARN 不 FAIL
//   - 原子改名：PASS → translated-<title>-zh.md 出现、merged-draft 消失、REPORT 带 sha 锚与 G1 回显
//   - 手改交付物保护（R18-⑥）：已存在不一致交付物拒绝覆盖
//   - 连续 FAIL ≥3 → PENDING-USER；半径分级（scoped 退出码 3 / global 退出码 4）
//   - 术语候选覆盖（TA5，S8）：频次 ≥3 未落位 → global term-coverage；候选件删除 / 篡改不改判定；补登记
//     （glossary 行 / keep 条目 / ignored 带理由）→ PASS；keep-list 解析失败不下判定
//   - 终检重推导带义项（批 B TB4，S15）：真 runHandoff 落盘的投影（含义项行）跑终检无"投影文件与重推导不一致"WARN；
//     换成不含义项行的旧格式 → 有该 WARN、只报该 chunk、判定仍 PASS（纯函数那一半在 handoff.test.mjs TB4-1…6）
//   - 终检接入译者回传（批 B TB8，S21）：与 Step 5 同参——未归并 / 坏行按违规 chunk FAIL（return-merged / return-format 逐条拆开、
//     不截断）；只有登记类 FAIL 时三处文案走第三档「登记类：…不作废译文、不重审」，混有其它 FAIL 照旧；2.5 段传 returns；
//     回传件缺失按空台账；不合规的回传件只 WARN；keep-list 解析失败时回传不下判定
//   - G3 括注对账去掉机械类括注（TD6，S31）：带 scheme 的 URL、文件路径、裸域名两头都不计（判据同括注重复，isMechanicalAnnotation）；
//     空洞合规在去掉之后判；R23 形态硬判照旧；产品名（Node.js）不在机械类里，照报
//   - 括注重复不判界面标签（TE3-F，S34；TC-E-04）：终检第 6.5 段同 chunk / 跨 chunk 两条路径上粗体标签段上的括注不进判定；
//     "每一处""至少一处"与粗体整句 / 行中加粗 / 表格单元格照判的钉子（TE3-F3 / F4）
//   - 终检沿用 REPORT.md 的人工尾段（TE5，S36；TC-E-06）：重入时旧件里边界标题之后、第一个二级标题起到末尾照样留着，最前面一行标记
//     （PASS / FAIL 都加，再入后仍只有一行）；没找到边界而旧件有机器段没有的二级标题时照样沿用并出 ⚠；旧件只有机器段 /
//     没有旧件时输出不变；渲染与取尾段共用边界标题常量
//   - 终检门槛的下沿（TE6-3，S37；TC-E-07）：频次 2 的未落位候选不报、整检 PASS（改前绿的钉子；TA5-1 的"频次 3 必须报"是对照）
//   - G4 先去掉起头的「结论：」再判（TE7-3 / TE7-9，S38.2；TC-E-08）：选样结论「结论：跳过…」判无实质结论、单元「结论：SKIPPED…」判标 SKIPPED（改前红）；
//     带「结论：」前缀的实质结论照旧不报（改前绿的钉子）
//     TC-F-03（S42，2026-12-31）：旧 REPORT.md 是 CRLF 时照常只沿用人工段（TF3-1 / TF3-2，改前红）
//
// 夹具：程序化"全绿工作目录"（手写 manifest/chunks/译文/台账/报告——不依赖 segment 算法，完全确定）。
//
// 运行：node --test scripts/test/unit/final-gate.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { runMerge } from "../../merge.mjs";
import { runDerive } from "../../derive-bilingual.mjs";
import { generate } from "../../probe.mjs";
import { sectionSlices, appendEvents, scanWorkdir } from "../../status.mjs";
import { anchorOldPmReview } from "../pm-review-anchor.mjs";
import { runHandoff } from "../../handoff.mjs";
import { verify } from "../../verify-mech.mjs";
import { loadRegistry, parseGlossary, parseReturnLedger } from "../../termbase.mjs";
import {
  runGate,
  parseLedger,
  parseSpecialPhrases,
  parseColdRead,
  parsePmReview,
  anchorOff,
  requiredSamples,
  headingAnchorCheck,
  probeCheck,
  renderMetaHeader,
  stripMetaHeader,
} from "../../final-gate.mjs";

const sha12 = (s) => crypto.createHash("sha1").update(s, "utf-8").digest("hex").slice(0, 12);
const nn2 = (n) => String(n).padStart(2, "0");
const DIMS = ["accuracy", "translationese", "ai-tone", "readability"];
const SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "final-gate.mjs");
const TERMBASE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "termbase.mjs");

// ---------- 纯函数 ----------

test("parseLedger：保留/删除集合（→ 与 -> 均认）", () => {
  const { keep, drop } = parseLedger("# 台账\n- «alpha» → 保留\n- «beta» -> 删除\n- 无关行\n");
  assert.ok(keep.has("alpha"));
  assert.ok(drop.has("beta"));
  assert.equal(keep.size, 1);
});

test("parseSpecialPhrases：R23 冻结格式（# 注释/空行忽略）", () => {
  const ps = parseSpecialPhrases("# 精选表\n\nthe quick brown fox :: 敏捷的棕色狐狸\n\nanother :: 另一个\n");
  assert.deepEqual(ps, [
    { en: "the quick brown fox", zh: "敏捷的棕色狐狸" },
    { en: "another", zh: "另一个" },
  ]);
});

test("parseColdRead / parsePmReview / anchorOff / requiredSamples", () => {
  const cov = parseColdRead("# 冷读台账\n- chunk 01: sha abc123def456（发现 2）\n- chunk 02：sha 000000000000\n");
  assert.equal(cov[1], "abc123def456");
  assert.equal(cov[2], "000000000000");
  // S46：选样行带锚（samples 里只有结论、锚已剥掉）；同一 chunk 多行 → anchors 是数组、缺锚与格式错都记 null；头部还留着 merged-sha 时照取（R15 不比它）
  const pm = parsePmReview("# PM 通读\n\nmerged-sha: abc123def456\n\n- chunk 03: 补读：接缝自然，无阻断发现。\n- chunk 03@xyz: 锚格式错的写法，不算数。\n- chunk 03@ABC123DEF456: 选样结论：术语一致，可放行。\n");
  assert.equal(pm.mergedSha, "abc123def456");
  assert.ok(pm.samples[3].includes("术语"), "samples = 最后一条选样行的结论");
  assert.deepEqual(pm.anchors[3], [null, null, "abc123def456"], "逐行的锚（小写归一；缺锚与格式错都记 null）");
  assert.equal(parsePmReview("- chunk 01@a1b2c3d4e5f6: 结论甲，可放行。\n").samples[1], "结论甲，可放行。", "samples 里只有结论，不含锚");
  assert.equal(anchorOff("标题双语锚: off"), true);
  assert.equal(anchorOff("标题双语锚： 关闭"), true);
  assert.equal(anchorOff(null), false);
  assert.equal(anchorOff("# brief\n受众：技术读者\n"), false);
  // 选样集：3 chunk 无升级 → 兜底末 chunk；8 chunk → 5 必抽；升级 2 → 2+3 接缝
  assert.deepEqual([...requiredSamples(3, [])], [3]);
  assert.deepEqual([...requiredSamples(8, [])].sort(), [5]);
  assert.deepEqual([...requiredSamples(8, [{ ev: "escalate", nn: 2 }])].sort(), [2, 3, 5]);
});

test("headingAnchorCheck：锚逐字/级别/数量三向判据", () => {
  const orig = "# Title One\n\n正文。\n\n## Section Two\n\n正文二。\n";
  const good = "# 标题一\n*Title One*\n\n正文。\n\n## 小节二\n*Section Two*\n\n正文二。\n";
  assert.deepEqual(headingAnchorCheck(orig, good), []);
  assert.ok(headingAnchorCheck(orig, "# 标题一\n*Title One Wrong*\n\n正文。\n\n## 小节二\n*Section Two*\n\n正文二。\n").some((f) => f.includes("逐字")));
  assert.ok(headingAnchorCheck(orig, "# 标题一\n*Title One*\n\n正文。\n\n### 小节二\n*Section Two*\n\n正文二。\n").some((f) => f.includes("级别")));
  assert.ok(headingAnchorCheck(orig, "# 标题一\n*Title One*\n").some((f) => f.includes("标题数")));
  assert.ok(headingAnchorCheck(orig, "# Title One\n*Title One*\n\n正文。\n\n## 小节二\n*Section Two*\n\n正文二。\n").some((f) => f.includes("非中文")));
});

test("probeCheck：缺维度/缺报告/未命中", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fgp-"));
  try {
    const truth = [
      { virtualNn: 901, dim: "accuracy", text: "样本", defectType: "数字错", expectedHit: "18,000" },
      { virtualNn: 902, dim: "readability", text: "样本二", defectType: "长句", expectedHit: "接着" },
    ];
    let fails = probeCheck(dir, truth);
    assert.equal(fails.length, 2 + 2); // 缺 accuracy/translationese/ai-tone 三维中缺二 + 两报告缺失
    assert.ok(fails.some((f) => f.includes("translationese") && f.includes("无探针")));
    assert.ok(fails.every((f) => !f.includes("未命中")), "报告都没有时不判未命中，判缺报告");
    fs.mkdirSync(path.join(dir, "reviews"), { recursive: true });
    fs.writeFileSync(path.join(dir, "reviews", "review-accuracy-chunk-901.md"), "审校报告：未发现任何问题，通过。\n", "utf-8");
    fails = probeCheck(dir, truth);
    assert.ok(fails.some((f) => f.includes("未命中") && f.includes("18,000")));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- 全绿夹具 ----------

const C1_ORIG = `# Test Doc Intro

Alpha section intro: the system handles 42 items with a special phrase "the quick brown fox" inside.

## Alpha Details

The system supports \`inline_code\` calls with number 1024.

\`\`\`js
const x = verify(1);
\`\`\`
`;

const C1_TRANS = `# 测试文档导言
*Test Doc Intro*

阿尔法导语：该系统（system）处理 42 项条目，内含精选短语敏捷的棕色狐狸（the quick brown fox）。

## 阿尔法细节
*Alpha Details*

系统支持 \`inline_code\` 调用，数量为 1024。

\`\`\`js
const x = verify(1);
\`\`\`
`;

const C2_ORIG = `## Beta Notes

Beta workflow uses URL https://example.com/docs and achieves an 85% hit rate across 30 days.
`;

const C2_TRANS = `## 贝塔注记
*Beta Notes*

贝塔工作流引用 https://example.com/docs，并在 30 天内达到 85% 命中率。
`;

const C3_ORIG = `## Gamma End

Final paragraph wrapping up: not a trivial change, verified twice.
`;

const C3_TRANS = `## 伽马收尾
*Gamma End*

收尾段落：这并非微不足道的改动，已验证两次。
`;

// chunk 规格：{ name, orig, trans, ledger }。默认 3 chunk 规格 = 原夹具原文（chunk 01 含保留+删除；02/03 空台账）
const DEFAULT_CHUNKS = [
  { name: "chunk-01-alpha.md", orig: C1_ORIG, trans: C1_TRANS, ledger: "# 台账 01\n- «system» → 保留\n- «intro» → 删除\n" },
  { name: "chunk-02-beta.md", orig: C2_ORIG, trans: C2_TRANS, ledger: "# 台账 02\n（本 chunk 无 » 标记）\n" },
  { name: "chunk-03-gamma.md", orig: C3_ORIG, trans: C3_TRANS, ledger: "# 台账 03\n（本 chunk 无 » 标记）\n" },
];

// 按 chunk 规格表组装全绿工作目录（manifest/chunks/译文/裁定/verify 流水/4 维 × 逐 chunk 报告/merged/冷读/
// pm-review/探针 truth+报告）。greenDir() = 默认 3 chunk；TA8 用 7 chunk 规格（TC-A-06）。
function greenDirWith(chunkSpecs) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fg-"));
  const nns = chunkSpecs.map((_, i) => i + 1);
  const names = {};
  const trans = {};
  for (const n of nns) {
    const c = chunkSpecs[n - 1];
    names[n] = c.name;
    trans[n] = c.trans;
    fs.mkdirSync(path.join(dir, "chunks"), { recursive: true });
    fs.mkdirSync(path.join(dir, "translated-chunks"), { recursive: true });
    fs.writeFileSync(path.join(dir, "chunks", c.name), c.orig, "utf-8");
    fs.writeFileSync(path.join(dir, "translated-chunks", `translated-chunk-${nn2(n)}.md`), c.trans, "utf-8");
  }
  const original = chunkSpecs.map((c) => c.orig).join("");
  fs.writeFileSync(path.join(dir, "original-fintest.md"), original, "utf-8");
  const L = [
    "# 分段清单（manifest）",
    "",
    `- 原文：original-fintest.md　sha1（前 12）：${sha12(original)}　1.0KB`,
    "",
    "| NN | 文件 | KB | 行 | sha1 |",
    "|----|------|----|----|------|",
    ...nns.map((n) => `| ${nn2(n)} | ${names[n]} | 0.5 | 1-9 | ${sha12(chunkSpecs[n - 1].orig)} |`),
  ];
  fs.writeFileSync(path.join(dir, "manifest.md"), L.join("\n") + "\n", "utf-8");

  // 裁定台账（逐 chunk 规格；默认规格 = chunk 01 含保留+删除，02/03 空台账）
  fs.mkdirSync(path.join(dir, "adjudications"), { recursive: true });
  for (const n of nns) {
    fs.writeFileSync(path.join(dir, "adjudications", `adjudication-chunk-${nn2(n)}.md`), chunkSpecs[n - 1].ledger, "utf-8");
  }

  // 精选表（R23：chunk 01 原文含左值）
  fs.writeFileSync(path.join(dir, "special-phrases-fintest.md"), "# 精选表\nthe quick brown fox :: 敏捷的棕色狐狸\n", "utf-8");

  // glossary（R8-c 重推导源：system 出现于 chunk 01 原文、译文含「系统」——正向兑现）
  fs.writeFileSync(path.join(dir, "glossary-fintest.md"), "# 术语表\n\n| English Term | Translation | Context |\n|---|---|---|\n| system | 系统 | 语境 |\n", "utf-8");

  // verify 流水（merge 的筛选依据；final-gate 不信它、自己重跑）
  fs.writeFileSync(
    path.join(dir, "verify-results.json"),
    JSON.stringify({ results: nns.map((n) => ({ nn: n, passed: true, translationSha: sha12(trans[n]) })) }),
    "utf-8"
  );

  // 全量审校报告（S2① 节级契约：4 维整 chunk 首审 × 每 chunk；头三行 + 逐节 sha 表 fresh；内容互异防模板签名）
  fs.mkdirSync(path.join(dir, "reviews"), { recursive: true });
  for (const n of nns) {
    const secs = sectionSlices(trans[n]);
    for (const dim of DIMS) {
      const L = [`sha: ${sha12(trans[n])}`, "model: test", `time: 2026-10-16T00:00:0${n}Z`];
      for (const s of secs) L.push(`sec: ${s.id} ${s.sha} ${s.title}`);
      L.push(`结论：本 chunk（${dim}，chunk ${nn2(n)}）审校通过。观察：术语一致、数字无误、指代清晰、行文自然，无阻断性发现（${dim}-${nn2(n)} 专属行）。\n`);
      fs.writeFileSync(path.join(dir, "reviews", `review-${dim}-chunk-${nn2(n)}.md`), L.join("\n"), "utf-8");
    }
  }

  // 探针 truth + 报告（命中：报告引用 expectedHit；S2① 后报告名无半块后缀）
  const truth = generate({ seed: 5 });
  const truthFile = path.join(dir, "..", `fg-truth-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.json`);
  fs.writeFileSync(truthFile, JSON.stringify(truth), "utf-8");
  for (const t of truth) {
    const body = `sha: ${sha12(t.text)}\nmodel: test\n发现：植入缺陷已抓到——${t.defectType}（特征串「${t.expectedHit}」出现在样本中）。判定打回，建议修复后复核该处。\n`;
    fs.writeFileSync(path.join(dir, "reviews", `review-${t.dim}-chunk-${nn2(t.virtualNn)}.md`), body, "utf-8");
  }

  // merge（真实走 merge.mjs——final-gate 的 diff 复用其纯函数，此处顺带集成）
  const mr = runMerge(dir);
  assert.equal(mr.exitCode, 0, "夹具 merge 应成功：" + JSON.stringify(mr.errors));
  const mergedSha = mr.mergedSha;

  // 冷读台账（逐 chunk sha 覆盖）
  fs.writeFileSync(
    path.join(dir, "cold-read-fintest.md"),
    ["# 冷读台账（fintest）", "", ...nns.map((n) => `- chunk ${nn2(n)}: sha ${sha12(trans[n])}（发现 0）`), "", "结论：未发现文风断裂或跨章不一致。\n"].join("\n"),
    "utf-8"
  );

  // pm-review（S46：选样行逐 chunk 带锚——锚 = 该 chunk 译文的 sha12，头部不再有 merged-sha；必备选样 + 五维合规）
  fs.writeFileSync(
    path.join(dir, "pm-review-fintest.md"),
    [
      "# PM 通读（fintest）",
      "",
      "## 选样清单",
      // 必备选样集（final-gate requiredSamples 同款规则：每 5 抽 1，无则兜底末 chunk）——默认 3 chunk 即 chunk 03
      ...[...requiredSamples(nns.length, [])].map((n) => `- chunk ${nn2(n)}@${sha12(trans[n])}: 选样结论：术语处理一致、数字无误、接缝自然，可放行。`),
      "",
      "## 步骤合规表",
      "- 准确性（accuracy）：✅ 全覆盖，无阻断发现",
      "- 翻译腔（translationese）：✅ 连接词与指代达标",
      "- AI 味（ai-tone）：✅ 无套话堆叠",
      "- 可读性（readability）：✅ 断句合理",
      "- 冷读（cold-read）：✅ 发现已清零",
      "",
    ].join("\n"),
    "utf-8"
  );

  return { dir, truthFile, truth, mergedSha, trans, names };
}

function greenDir() {
  return greenDirWith(DEFAULT_CHUNKS);
}

// ---------- S2② C4 抽核辅助：合成带 c4 detail 的 dispatch 事件（与 status.mjs 派发同构） ----------

function c4DetailOf(text) {
  const secs = sectionSlices(text);
  return JSON.stringify({
    file: "staging/review-x-unit-001.md",
    lines: text.split("\n").length,
    range: [secs[0].title, secs[secs.length - 1].title],
    secs: secs.map(({ id, sha, title }) => ({ id, sha, title })),
    sha: sha12(text),
  });
}

function gateEvents(dir) {
  return fs.readFileSync(path.join(dir, "events.jsonl"), "utf-8").trim().split("\n").map((l) => JSON.parse(l));
}

// ---------- PASS 主路径 ----------

test("PASS：全绿目录 → 原子改名 + REPORT 定稿 + G1 回显 + events（重执行一切全过）", () => {
  const { dir, truthFile, truth } = greenDir();
  try {
    const r = runGate(dir, { probeTruth: truthFile });
    assert.deepEqual(r.fails, [], JSON.stringify(r.fails, null, 2));
    assert.equal(r.exitCode, 0);
    assert.equal(r.passed, true);
    // 原子改名
    const deliverable = path.join(dir, "translated-fintest-zh.md");
    assert.ok(fs.existsSync(deliverable), "交付物落盘");
    assert.ok(!fs.existsSync(path.join(dir, "merged-draft.md")), "临时名消失");
    // 裁决 B：元信息头前置（字段 = delivery-template 第二节；头在最前，标题 H1 由 chunk 01 自带）
    const dv = fs.readFileSync(deliverable, "utf-8");
    assert.ok(dv.startsWith("> **原文**："), "元信息块在最前");
    assert.ok(/^> \*\*风格\*\*：意译$/m.test(dv), "风格行（brief 缺省 = 意译）");
    assert.ok(/^> \*\*字数\*\*：\d+（汉字）$/m.test(dv), "字数行（CJK 计数）");
    assert.ok(/^---\s*$/m.test(dv), "分隔线");
    assert.ok(!fs.existsSync(deliverable + ".tmp"), "无临时件残留");
    // REPORT：sha 锚（R18-⑥）+ G1 回显 + 探针人话
    const report = fs.readFileSync(path.join(dir, "REPORT.md"), "utf-8");
    assert.ok(report.includes("可发布"));
    assert.ok(report.includes(`sha1 前 12：${sha12(fs.readFileSync(deliverable, "utf-8"))}`), "交付物 sha 内容锚");
    assert.ok(report.includes(`原文 sha1（前 12）：${sha12(fs.readFileSync(path.join(dir, "original-fintest.md"), "utf-8"))}`), "G1 回显");
    assert.ok(report.includes("故意埋错"), "探针人话括注（R20）");
    assert.ok(report.includes("探针：4 发命中 4/4"));
    // events
    const ev = fs.readFileSync(path.join(dir, "events.jsonl"), "utf-8").trim().split("\n").map((l) => JSON.parse(l));
    const fg = ev.filter((e) => e.ev === "final-gate");
    assert.equal(fg.length, 1);
    assert.equal(fg[0].passed, true);
    assert.ok(fg[0].deliverableSha);
    assert.ok(!fs.existsSync(path.join(dir, "pending.md")));
    // 摘要（stdout 内联件）
    assert.ok(r.summary.includes("translated-fintest-zh.md"));
    assert.ok(r.summary.includes("抽查"));
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("裁决 B：renderMetaHeader/stripMetaHeader 纯函数往返 + 字段来源", () => {
  const body = "# 中文标题\n*English Title*\n\n正文一段。\n";
  const header = renderMetaHeader({
    originalText: "# English Title\n\nBody…",
    briefText: "风格: 直译\n作者: Someone\n来源: https://example.com/a\n",
    mergedText: body,
  });
  assert.ok(header.startsWith("> **原文**：English Title"));
  assert.match(header, /^> \*\*作者\*\*：Someone$/m);
  assert.match(header, /^> \*\*来源\*\*：https:\/\/example\.com\/a$/m);
  assert.match(header, /^> \*\*风格\*\*：直译$/m);
  assert.match(header, /^> \*\*字数\*\*：\d+（汉字）$/m);
  assert.match(header, /\n---\n\n$/);
  // 往返：去头还原纯拼接正文
  assert.equal(stripMetaHeader(header + body), body);
  // 无头文本原样返回（手改件不误剥）
  assert.equal(stripMetaHeader("# 手改\n内容"), "# 手改\n内容");
  // brief 无风格行 → 缺省意译；作者/来源缺行 → 空值行仍在（delivery-template 形态）
  const h2 = renderMetaHeader({ originalText: "", briefText: "", mergedText: "中文字" });
  assert.match(h2, /^> \*\*风格\*\*：意译$/m);
  assert.match(h2, /^> \*\*作者\*\*：$/m);
});

test("裁决 B：幂等重入——PASS 后再跑（merged-draft 已删）→ 去头比对一致，不误报手改", () => {
  const { dir, truthFile } = greenDir();
  try {
    const first = runGate(dir, { probeTruth: truthFile });
    assert.equal(first.exitCode, 0);
    assert.ok(!fs.existsSync(path.join(dir, "merged-draft.md")), "首次 PASS 已删临时稿");
    const second = runGate(dir, { probeTruth: truthFile });
    assert.equal(second.exitCode, 0, JSON.stringify(second.fails, null, 2));
    assert.equal(second.passed, true);
    assert.equal(second.delivered, true);
    assert.ok(!second.fails.some((f) => f.check === "deliverable-guard"), "不得误报手改（R18-⑥）");
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// T1.4 回归 fixture（兑现 T1.1 勘察）：术语统一轻命令的终检重入模拟——PASS 后根级出现
// bilingual 派生文件再跑 runGate，判定必须不变（bilingual 不命中任何判定输入）
test("T1.1 兑现：PASS 后生成双语派生文件再跑终检 → 判定不变（bilingual 零影响）", () => {
  const { dir, truthFile } = greenDir();
  try {
    const first = runGate(dir, { probeTruth: truthFile });
    assert.equal(first.exitCode, 0, JSON.stringify(first.fails, null, 2));
    const d = runDerive(dir);
    assert.equal(d.exitCode, 0, JSON.stringify(d.errors));
    assert.ok(fs.existsSync(path.join(dir, "translated-fintest-bilingual.md")), "双语派生文件在位");
    const second = runGate(dir, { probeTruth: truthFile });
    assert.equal(second.exitCode, 0, JSON.stringify(second.fails, null, 2));
    assert.equal(second.passed, true);
    assert.ok(!JSON.stringify(second.fails).includes("bilingual"), "bilingual 文件不得进入任何判定");
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("R8-c：投影条目译名未兑现 → scoped FAIL（term-fidelity）；缺 glossary → global", () => {
  const { dir, truthFile } = greenDir();
  try {
    // 追加条目：hit rate 出现于 chunk 02 原文，译文只写「命中率」——既定译名「命中比率」未兑现
    fs.writeFileSync(
      path.join(dir, "glossary-fintest.md"),
      "# 术语表\n\n| English Term | Translation | Context |\n|---|---|---|\n| system | 系统 | 语境 |\n| hit rate | 命中比率 | 语境 |\n",
      "utf-8"
    );
    let r = runGate(dir, { probeTruth: truthFile });
    assert.ok(!r.passed);
    assert.ok(r.fails.some((f) => f.check === "verify" && f.message.includes("term-fidelity") && f.message.includes("hit rate")), `R8-c 打回：${JSON.stringify(r.fails.map((f) => [f.scope, f.check]))}`);
    assert.equal(r.exitCode, 3, "scoped（单 chunk 根因）");
    assert.ok(!fs.existsSync(path.join(dir, "translated-fintest-zh.md")), "FAIL 不得改名");
    // 缺 glossary → global（Step 2 产物破口）
    fs.rmSync(path.join(dir, "glossary-fintest.md"));
    r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 4);
    assert.ok(r.fails.some((f) => f.check === "completeness" && f.message.includes("glossary")));
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("R8-c 零信任：删/改落盘投影文件不影响判定（重推导为准，漂移仅 WARN）", () => {
  const { dir, truthFile } = greenDir();
  try {
    fs.mkdirSync(path.join(dir, "handoff"), { recursive: true });
    fs.writeFileSync(path.join(dir, "handoff", "projection-chunk-01.md"), "# 被篡改的投影\nwhatever :: 什么都行\n", "utf-8");
    const r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 0, JSON.stringify(r.fails, null, 2));
    assert.ok(r.warns.some((w) => w.includes("投影文件与重推导不一致")), "漂移 WARN");
    assert.ok(!fs.existsSync(path.join(dir, "handoff", "projection-chunk-02.md")), "未生成投影文件不构成 FAIL");
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- 批 B TB4：终检重推导带义项（S15；TC-B-02） ----------
// 夹具术语表的 system 带义项「语境」，只出现在 chunk 01 原文——chunk 02 / 03 的投影没有条目，带不带义项行都一样。
// 两半合起来钉住两边都传了 contexts：落盘件（runHandoff）与重推导（终检）任一边忘了传，前一半的"无 WARN"就不成立；
// 后一半证明 WARN 比较仍然活着，前一半的"无 WARN"不是因为比较失效。

test("TB4-7 终检重推导带义项：真 runHandoff 落盘的投影（含义项行）→ 无「投影文件与重推导不一致」WARN、整检 PASS；换成不含义项行的旧格式 → 有该 WARN（只报 chunk 01），判定仍 PASS", () => {
  const { dir, truthFile } = greenDir();
  try {
    const hr = runHandoff(dir);
    assert.equal(hr.exitCode, 0, JSON.stringify(hr.errors));
    const projPath = path.join(dir, "handoff", "projection-chunk-01.md");
    const onDisk = fs.readFileSync(projPath, "utf-8");
    let r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 0, JSON.stringify(r.fails, null, 2));
    assert.equal(r.passed, true);
    assert.ok(!r.warns.some((w) => w.includes("投影文件与重推导不一致")), `落盘件与重推导同参（都含义项行）→ 不得报不一致：${JSON.stringify(r.warns)}`);
    // 换成旧格式：去掉义项行（升级前生成的落盘件就是这个形态）→ 终检对 chunk 01 报不一致 WARN
    const oldFormat = onDisk.split("\n").filter((l) => !l.startsWith("# 语境：")).join("\n");
    fs.writeFileSync(projPath, oldFormat, "utf-8");
    r = runGate(dir, { probeTruth: truthFile });
    const drift = r.warns.filter((w) => w.includes("投影文件与重推导不一致"));
    assert.equal(drift.length, 1, `只报 chunk 01（02 / 03 无条目，格式相同）：${JSON.stringify(r.warns)}`);
    assert.ok(drift[0].includes("chunk 01"), `WARN 点名 chunk 01：${drift[0]}`);
    assert.equal(r.exitCode, 0, "不一致只是 WARN，判以重推导为准——不作废判定");
    assert.equal(r.passed, true);
    // 事后自证（红用例先行的红落在上面"应有 WARN"那句，不在这）：落盘件含义项行，去掉后才是旧格式
    assert.notEqual(oldFormat, onDisk, "夹具自证：runHandoff 落盘的投影含义项行");
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- 重执行一切 ----------

test("重执行：篡改译文数字（merge 后）→ verify 重跑打回 + merged diff 归因该 chunk（scoped，退出码 3）", () => {
  const { dir, truthFile } = greenDir();
  try {
    const tp = path.join(dir, "translated-chunks", "translated-chunk-02.md");
    fs.writeFileSync(tp, fs.readFileSync(tp, "utf-8").replace("85%", "58%"), "utf-8");
    const r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 3, JSON.stringify(r.fails.map((f) => f.message)));
    assert.equal(r.radius, "scoped");
    assert.deepEqual(r.scopedChunks, [2]);
    assert.ok(r.fails.some((f) => f.check === "verify" && f.message.includes("number-fidelity")));
    assert.ok(r.fails.some((f) => f.check === "merged" && f.message.includes("02")));
    assert.ok(!fs.existsSync(path.join(dir, "translated-fintest-zh.md")), "FAIL 不得改名");
    assert.ok(fs.existsSync(path.join(dir, "merged-draft.md")), "临时稿保留供修复");
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("重执行：篡改 merged 本体（译文全干净）→ global（merged 被改，退出码 4）", () => {
  const { dir, truthFile } = greenDir();
  try {
    const mp = path.join(dir, "merged-draft.md");
    fs.writeFileSync(mp, fs.readFileSync(mp, "utf-8").replace("收尾段落", "收尾段落（被改）"), "utf-8");
    const r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 4);
    assert.equal(r.radius, "global");
    assert.ok(r.fails.some((f) => f.check === "merged" && f.message.includes("本体被改动")));
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("重执行：篡改分母（original 追加）→ 拼接 sha 复核失败（global）", () => {
  const { dir, truthFile } = greenDir();
  try {
    fs.appendFileSync(path.join(dir, "original-fintest.md"), "Sneaky appendix.\n");
    const r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 4);
    assert.ok(r.fails.some((f) => f.check === "denominator"));
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("重执行：篡改 chunks/ 实文件（manifest↔磁盘不符 → 拼接复核 global）", () => {
  const { dir, truthFile, names } = greenDir();
  try {
    fs.appendFileSync(path.join(dir, "chunks", names[2]), "tampered\n");
    const r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 4);
    assert.ok(r.fails.some((f) => f.check === "denominator" && f.message.includes("拼接")));
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- 完备性矩阵 ----------

test("完备性：删一份 accuracy 报告 → scoped FAIL + 准确性无条件措辞", () => {
  const { dir, truthFile } = greenDir();
  try {
    fs.rmSync(path.join(dir, "reviews", "review-accuracy-chunk-01.md"));
    const r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 3);
    const f = r.fails.find((x) => x.check === "completeness");
    assert.ok(f.message.includes("accuracy"));
    assert.ok(f.message.includes("无条件 FAIL"), "准确性维度缺失不可降级");
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("完备性：报告头逐节 sha 过期（stale）→ scoped FAIL", () => {
  const { dir, truthFile } = greenDir();
  try {
    const p = path.join(dir, "reviews", "review-readability-chunk-03.md");
    fs.writeFileSync(p, fs.readFileSync(p, "utf-8").replace(/^sec: s1 [0-9a-f]{12}/m, "sec: s1 000000000000"), "utf-8");
    const r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 3);
    assert.ok(r.fails.some((f) => f.check === "completeness" && f.message.includes("stale")));
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2① 验收：改 chunk01 节 s2 内容 → gate 豁免未变节 s1、仅节 s2 FAIL（scoped exit 3）；全 fresh 目录 exit 0（正向，PASS 主路径钉死）", () => {
  const { dir, truthFile } = greenDir();
  try {
    // 正向断言（豁免的反向对照）：全 fresh 目录 exit 0
    assert.equal(runGate(dir, { probeTruth: truthFile }).exitCode, 0, "前置：全 fresh 应 PASS");
    // 回到门前置态（首跑 PASS 已改名并删 merged-draft——清交付物 + 重导出，负向场景才干净）
    fs.rmSync(path.join(dir, "translated-fintest-zh.md"), { force: true });
    assert.equal(runMerge(dir).exitCode, 0, "恢复 merged-draft 应成功");
    // 改节 s2（"## 阿尔法细节" 节内追加中文句——不动标题/锚/数字/代码/结构判据）
    const tp = path.join(dir, "translated-chunks", "translated-chunk-01.md");
    // pm-review 里给 chunk 01 也写一行（锚 = 改动前 chunk 01 的译文 sha）：S46 起锚是逐 chunk 的，只刷变更 chunk 的那一行
    const pmPath = path.join(dir, "pm-review-fintest.md");
    const oldSha = sha12(fs.readFileSync(tp, "utf-8"));
    const oldLine = `- chunk 01@${oldSha}: 选样结论：chunk 01 术语处理一致、数字无误，可放行。`;
    fs.writeFileSync(pmPath, fs.readFileSync(pmPath, "utf-8").replace("## 选样清单\n", `## 选样清单\n${oldLine}\n`), "utf-8");
    const neu = fs.readFileSync(tp, "utf-8").replace("系统支持 `inline_code` 调用，数量为 1024。", "系统支持 `inline_code` 调用，数量为 1024。本节经修复补充说明一句。");
    assert.notEqual(neu, fs.readFileSync(tp, "utf-8"), "夹具应实际改动节 s2");
    fs.writeFileSync(tp, neu, "utf-8");
    // 下游同源刷新：verify 流水按新 sha、merge 重导出、冷读逐 chunk 锚、pm-review 里 chunk 01 那一行的锚（其余行不动）
    const vr = JSON.parse(fs.readFileSync(path.join(dir, "verify-results.json"), "utf-8"));
    vr.results.find((x) => x.nn === 1).translationSha = sha12(neu);
    fs.writeFileSync(path.join(dir, "verify-results.json"), JSON.stringify(vr), "utf-8");
    const mr = runMerge(dir);
    assert.equal(mr.exitCode, 0, "重 merge 应成功：" + JSON.stringify(mr.errors));
    const coldPath = path.join(dir, "cold-read-fintest.md");
    fs.writeFileSync(coldPath, fs.readFileSync(coldPath, "utf-8").replace(/- chunk 01: sha [0-9a-f]{12}/, `- chunk 01: sha ${sha12(neu)}`), "utf-8");
    fs.writeFileSync(pmPath, fs.readFileSync(pmPath, "utf-8").replace(oldLine, oldLine.replace(`@${oldSha}`, `@${sha12(neu)}`)), "utf-8");
    // 首审报告的节表仍是旧值 → 仅 s2 失配；s1 未变 → 豁免（不得出现 s1 FAIL）
    const r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 3, JSON.stringify(r.fails.map((f) => [f.scope, f.check, f.message]), null, 2));
    assert.equal(r.radius, "scoped");
    assert.deepEqual(r.scopedChunks, [1], "半径收敛到 chunk 01");
    const comp = r.fails.filter((f) => f.check === "completeness");
    assert.equal(comp.length, 4, "4 维 × 节 s2");
    assert.ok(comp.every((f) => f.message.includes("节 s2")), "FAIL 全部指向节 s2");
    assert.ok(comp.every((f) => !f.message.includes("节 s1")), "未变节 s1 豁免不级联");
    assert.ok(!fs.existsSync(path.join(dir, "translated-fintest-zh.md")), "FAIL 不得改名");
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("签名：undersize 报告 → FAIL；同内容模板签名 → FAIL", () => {
  const { dir, truthFile } = greenDir();
  try {
    // undersize：把一份报告截短到阈值下
    const p = path.join(dir, "reviews", "review-ai-tone-chunk-02.md");
    fs.writeFileSync(p, "sha: x\nok\n", "utf-8");
    // 模板签名：两份报告内容相同
    const p2 = path.join(dir, "reviews", "review-translationese-chunk-03.md");
    const p3 = path.join(dir, "reviews", "review-readability-chunk-03.md");
    const tpl = "sha: 000000000000\nmodel: t\n一样的模板内容，毫无信息量。\n";
    fs.writeFileSync(p2, tpl, "utf-8");
    fs.writeFileSync(p3, tpl, "utf-8");
    const r = runGate(dir, { probeTruth: truthFile });
    assert.ok(r.fails.some((f) => f.check === "signature" && f.message.includes("undersize")));
    assert.ok(r.fails.some((f) => f.check === "signature" && f.message.includes("模板签名")));
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- G3 / R23 ----------

test("G3：台账保留缺兑现 / 未裁定直接括注 / 空集对非空台账（清判定不动译文，隔离归因）", () => {
  // a. ledger 增加保留条目（译文没有）→ 缺兑现
  const a = greenDir();
  try {
    fs.appendFileSync(path.join(a.dir, "adjudications", "adjudication-chunk-02.md"), "- «ghost» → 保留\n");
    const r = runGate(a.dir, { probeTruth: a.truthFile });
    assert.ok(r.fails.some((f) => f.check === "annotation" && f.message.includes("ghost") && f.message.includes("缺失")), JSON.stringify(r.fails.map((x) => x.message)));
    assert.equal(r.exitCode, 3, "单 chunk 半径");
  } finally {
    fs.rmSync(a.truthFile, { force: true });
    fs.rmSync(a.dir, { recursive: true, force: true });
  }
  // b. ledger 删除保留行（译文的括注变成未裁定）→ 直接括注违规
  const b = greenDir();
  try {
    fs.writeFileSync(path.join(b.dir, "adjudications", "adjudication-chunk-01.md"), "# 台账 01\n- «intro» → 删除\n");
    const r = runGate(b.dir, { probeTruth: b.truthFile });
    assert.ok(r.fails.some((f) => f.check === "annotation" && f.message.includes("system") && f.message.includes("未裁定")));
  } finally {
    fs.rmSync(b.truthFile, { force: true });
    fs.rmSync(b.dir, { recursive: true, force: true });
  }
  // c. 非空应兑现集 + 译文零括注 → 空集 FAIL（G3 条款）
  const c = greenDir();
  try {
    fs.writeFileSync(path.join(c.dir, "adjudications", "adjudication-chunk-03.md"), "# 台账 03\n- «ghost» → 保留\n");
    const r = runGate(c.dir, { probeTruth: c.truthFile });
    assert.ok(r.fails.some((f) => f.check === "annotation" && f.message.includes("空洞合规")));
  } finally {
    fs.rmSync(c.truthFile, { force: true });
    fs.rmSync(c.dir, { recursive: true, force: true });
  }
});

test("R23：精选表形态不符 → FAIL；无精选表文件 → 不报错", () => {
  const { dir, truthFile } = greenDir();
  try {
    fs.writeFileSync(path.join(dir, "special-phrases-fintest.md"), "the quick brown fox :: 另一个译法\n", "utf-8");
    const r = runGate(dir, { probeTruth: truthFile });
    assert.ok(r.fails.some((f) => f.check === "r23" && f.message.includes("精选表未兑现")), JSON.stringify(r.fails.map((x) => x.message)));
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
  const b = greenDir();
  try {
    fs.rmSync(path.join(b.dir, "special-phrases-fintest.md"));
    const r = runGate(b.dir, { probeTruth: b.truthFile });
    // r23 判据无输入不误报；但原 R23 括注失去依据 → G3 报"未裁定直接括注"（零信任：删参数源不消解已交付括注）
    assert.ok(!r.fails.some((f) => f.check === "r23"), "无精选表 = 该判据无输入，不报错");
    assert.ok(r.fails.some((f) => f.check === "annotation" && f.message.includes("the quick brown fox")), "括注依据随文件消失 → G3 报未裁定");
  } finally {
    fs.rmSync(b.truthFile, { force: true });
    fs.rmSync(b.dir, { recursive: true, force: true });
  }
});

// ---------- TA8：括注重复（S9；TC-A-06）——终检第 6.5 段硬判 ----------

// 7 chunk 规格：01 / 02 = 默认夹具；03 是全文首现保留方；04–07 普通小节（无括注）。各用例只替换出问题的 chunk。
const plainChunk = (n, en, cn) => ({
  name: `chunk-${nn2(n)}-part.md`,
  orig: `## ${en}\n\nPlain paragraph number ${n} with nothing special inside.\n`,
  trans: `## ${cn}\n*${en}*\n\n普通段落，编号 ${n}，无特殊内容。\n`,
  ledger: `# 台账 ${nn2(n)}\n（本 chunk 无 » 标记）\n`,
});
// chunk 03 保留 «agent»（译文一处首现括注）
const C3_AGENT = {
  ...DEFAULT_CHUNKS[2],
  trans: C3_TRANS.replace("已验证两次。", "已验证两次。智能体（agent）完成核验。"),
  ledger: "# 台账 03\n- «agent» → 保留\n",
};
// chunk 07 再现同一括注——台账写作 «Agents»（annoKey 归一后与 «agent» 同键）
const C7_AGENTS = {
  name: "chunk-07-part.md",
  orig: "## Omega Tail\n\nClosing paragraph number 7 with a final remark.\n",
  trans: "## 欧米伽收尾\n*Omega Tail*\n\n收尾段落，编号 7，附最终备注。智能体（Agents）参与复核。\n",
  ledger: "# 台账 07\n- «Agents» → 保留\n",
};
// 豁免：c03 / c07 都保留精选表左值括注 «the quick brown fox» 与 URL 括注，译文各一处
const C3_EXEMPT = {
  ...DEFAULT_CHUNKS[2],
  orig: `${C3_ORIG}See https://example.com/x for the closing notes.\n`,
  trans: C3_TRANS.replace("已验证两次。", "已验证两次。精选短语敏捷的棕色狐狸（the quick brown fox），另见文档（https://example.com/x）。"),
  ledger: "# 台账 03\n- «the quick brown fox» → 保留\n- «https://example.com/x» → 保留\n",
};
const C7_EXEMPT = {
  name: "chunk-07-part.md",
  orig: "## Omega Tail\n\nClosing paragraph number 7 with a final remark. See https://example.com/x as well.\n",
  trans: "## 欧米伽收尾\n*Omega Tail*\n\n收尾段落，编号 7，附最终备注。另见文档（https://example.com/x），精选短语敏捷的棕色狐狸（the quick brown fox）。\n",
  ledger: "# 台账 07\n- «the quick brown fox» → 保留\n- «https://example.com/x» → 保留\n",
};
// 同 chunk 重复：译文里依次出现 forms 里的括注，台账把它们都登记为保留
const withinChunk = (n, forms, orig = `## Kappa ${n}\n\nPlain paragraph number ${n} with nothing special inside.\n`) => ({
  name: `chunk-${nn2(n)}-part.md`,
  orig,
  trans: `## 卡帕 ${n}\n*Kappa ${n}*\n\n普通段落，编号 ${n}，无特殊内容。${forms.map((f, i) => `智能体${"一二三四"[i]}（${f}）`).join("与")}。\n`,
  ledger: `# 台账 ${nn2(n)}\n${[...new Set(forms)].map((f) => `- «${f}» → 保留`).join("\n")}\n`,
});
const spec7 = ({ c3 = DEFAULT_CHUNKS[2], c5 = plainChunk(5, "Epsilon Five", "伊普西隆五"), c7 = plainChunk(7, "Omega Tail", "欧米伽收尾") } = {}) => [
  DEFAULT_CHUNKS[0],
  DEFAULT_CHUNKS[1],
  c3,
  plainChunk(4, "Delta Four", "德尔塔四"),
  c5,
  plainChunk(6, "Zeta Six", "泽塔六"),
  c7,
];
const rmGreen = (g) => {
  fs.rmSync(g.truthFile, { force: true });
  fs.rmSync(g.dir, { recursive: true, force: true });
};
const failLines = (r) => JSON.stringify(r.fails.map((f) => [f.scope, f.check, f.message]), null, 2);

test("TA8-1 终检跨 chunk 括注重复：c03 与 c07 都保留 «agent»（c07 台账写作 «Agents»）→ { scope: 7, check: annotation-dup }，message 含「首现 c03」，exit 3", () => {
  // 对照：c07 不保留 → 整目录 PASS——下面的 exit 3 只归因于括注重复
  const clean = greenDirWith(spec7());
  try {
    const r0 = runGate(clean.dir, { probeTruth: clean.truthFile });
    assert.deepEqual(r0.fails, [], failLines(r0));
    assert.equal(r0.exitCode, 0);
  } finally {
    rmGreen(clean);
  }
  const dup = greenDirWith(spec7({ c3: C3_AGENT, c7: C7_AGENTS }));
  try {
    const r = runGate(dup.dir, { probeTruth: dup.truthFile });
    assert.deepEqual(r.fails, [{ scope: 7, check: "annotation-dup", message: "括注重复：「agent」全文已在 chunk 03 保留，本 chunk 再现应删除标记（首现 c03）" }], failLines(r));
    assert.equal(r.exitCode, 3, "scoped：半径只有违规 chunk 07");
    assert.equal(r.radius, "scoped");
    assert.deepEqual(r.scopedChunks, [7], "归属方 chunk 03 不在半径里");
    assert.ok(!fs.existsSync(path.join(dup.dir, "translated-fintest-zh.md")), "FAIL 不得改名");
    assert.ok(fs.existsSync(path.join(dup.dir, "merged-draft.md")), "临时稿保留供修复");
    assert.ok(
      fs.readFileSync(path.join(dup.dir, "REPORT.md"), "utf-8").includes("[annotation-dup]（半径：chunk 07）括注重复：「agent」全文已在 chunk 03 保留，本 chunk 再现应删除标记（首现 c03）"),
      "REPORT 的 FAIL 清单带该行"
    );
    // 计入"连续 FAIL ≥3 → PENDING-USER"，不豁免：第 3 次写 pending.md
    assert.equal(runGate(dup.dir, { probeTruth: dup.truthFile }).exitCode, 3);
    assert.equal(runGate(dup.dir, { probeTruth: dup.truthFile }).exitCode, 3);
    const pending = fs.readFileSync(path.join(dup.dir, "pending.md"), "utf-8");
    assert.ok(pending.includes("pending-user") && pending.includes("连续 FAIL") && pending.includes("scoped chunk 07"), pending);
  } finally {
    rmGreen(dup);
  }
  // 豁免同第 6 段：c03 与 c07 都保留精选表左值括注与 URL 括注（各在译文里出现一处）→ 不报 annotation-dup，整目录 PASS
  const ex = greenDirWith(spec7({ c3: C3_EXEMPT, c7: C7_EXEMPT }));
  try {
    const r = runGate(ex.dir, { probeTruth: ex.truthFile });
    assert.deepEqual(r.fails, [], failLines(r));
    assert.equal(r.exitCode, 0);
  } finally {
    rmGreen(ex);
  }
});

test("TA8-2 终检同 chunk 括注重复：c05 译文里 «agent» 出现两次（同形 / «agent» + «Agents» 异形）→ annotation-dup、scope 为该 chunk，exit 3；与跨 chunk 并存各报各的；豁免括注不报", () => {
  const WITHIN = { scope: 5, check: "annotation-dup", message: "括注重复：「agent」在本 chunk 译文出现 2 次——只保留首处" };
  for (const [label, forms] of [["同形", ["agent", "agent"]], ["异形", ["agent", "Agents"]]]) {
    const g = greenDirWith(spec7({ c5: withinChunk(5, forms) }));
    try {
      const r = runGate(g.dir, { probeTruth: g.truthFile });
      assert.deepEqual(r.fails, [WITHIN], `${label}：${failLines(r)}`);
      assert.equal(r.exitCode, 3, `${label}：scoped`);
      assert.deepEqual(r.scopedChunks, [5], `${label}：scope 为该 chunk`);
      assert.ok(
        fs.readFileSync(path.join(g.dir, "REPORT.md"), "utf-8").includes("[annotation-dup]（半径：chunk 05）括注重复：「agent」在本 chunk 译文出现 2 次——只保留首处"),
        `${label}：REPORT 的 FAIL 清单带该行`
      );
    } finally {
      rmGreen(g);
    }
  }
  // 三次 → count 3
  const tri = greenDirWith(spec7({ c5: withinChunk(5, ["agent", "agent", "Agents"]) }));
  try {
    const r = runGate(tri.dir, { probeTruth: tri.truthFile });
    assert.deepEqual(r.fails, [{ scope: 5, check: "annotation-dup", message: "括注重复：「agent」在本 chunk 译文出现 3 次——只保留首处" }], failLines(r));
  } finally {
    rmGreen(tri);
  }
  // 并存：c03 / c07 跨 chunk 重复 «agent» + c05 同 chunk 重复另一个括注 «beta» → 各报各的（先跨 chunk、后同 chunk），
  // 半径 scoped chunk 07、05，exit 3
  const CROSS = { scope: 7, check: "annotation-dup", message: "括注重复：「agent」全文已在 chunk 03 保留，本 chunk 再现应删除标记（首现 c03）" };
  const both = greenDirWith(spec7({ c3: C3_AGENT, c5: withinChunk(5, ["beta", "beta"]), c7: C7_AGENTS }));
  try {
    const r = runGate(both.dir, { probeTruth: both.truthFile });
    assert.deepEqual(r.fails, [CROSS, { scope: 5, check: "annotation-dup", message: "括注重复：「beta」在本 chunk 译文出现 2 次——只保留首处" }], failLines(r));
    assert.equal(r.exitCode, 3);
    assert.deepEqual(r.scopedChunks, [7, 5]);
  } finally {
    rmGreen(both);
  }
  // 同一括注既跨 chunk 又在本 chunk 重复（c05 也保留 «agent»、译文两处）：cross 一条（violators 按升序 = 05、07 各报一行）
  // + within 一条；半径 scoped chunk 05、07
  const CROSS_5 = { scope: 5, check: "annotation-dup", message: "括注重复：「agent」全文已在 chunk 03 保留，本 chunk 再现应删除标记（首现 c03）" };
  const tri2 = greenDirWith(spec7({ c3: C3_AGENT, c5: withinChunk(5, ["agent", "agent"]), c7: C7_AGENTS }));
  try {
    const r = runGate(tri2.dir, { probeTruth: tri2.truthFile });
    assert.deepEqual(r.fails, [CROSS_5, CROSS, WITHIN], failLines(r));
    assert.equal(r.exitCode, 3);
    assert.deepEqual(r.scopedChunks, [5, 7]);
  } finally {
    rmGreen(tri2);
  }
  // 豁免同第 6 段：c05 的重复括注是精选表左值 / URL（台账同样登记为保留）→ 不报 annotation-dup，整目录 PASS
  const ex = greenDirWith(
    spec7({
      c5: withinChunk(5, ["the quick brown fox", "https://example.com/x", "the quick brown fox", "https://example.com/x"], "## Kappa 5\n\nPlain paragraph number 5 with nothing special inside. See https://example.com/x for details.\n"),
    })
  );
  try {
    const r = runGate(ex.dir, { probeTruth: ex.truthFile });
    assert.deepEqual(r.fails, [], failLines(r));
    assert.equal(r.exitCode, 0);
  } finally {
    rmGreen(ex);
  }
});

// TC-A-13：标题双语锚行是英文标题照录，其中自带的括号不是译文括注——同 chunk 重复不计它（S9 的 2026-12-13 修订）。
// 夹具：c05 的英文标题自带 (RSI)，译文有一处真括注，台账登记 «RSI»。
const anchorChunk = (n, { headingCn, anchorEn, body }) => ({
  name: `chunk-${nn2(n)}-part.md`,
  orig: `## ${anchorEn}\n\nPlain paragraph number ${n} with nothing special inside.\n`,
  trans: `## ${headingCn}\n*${anchorEn}*\n\n${body}\n`,
  ledger: `# 台账 ${nn2(n)}\n- «RSI» → 保留\n`,
});

test("TA8-3 终检同 chunk 括注重复不计标题双语锚行：英文标题自带的 (RSI) 与同 chunk 唯一一处真括注同键 → 不报 annotation-dup、整检 PASS；两处真括注 + 锚行 → 照报且 count 为 2", () => {
  const run = (c5) => {
    const g = greenDirWith(spec7({ c5 }));
    try {
      return runGate(g.dir, { probeTruth: g.truthFile });
    } finally {
      rmGreen(g);
    }
  };
  const anchorEn = "Kappa 5 and Recursive Self-Improvement (RSI)";
  // 形态一：真括注在正文（最常见——英文标题带括号缩写，首现括注落在同一 chunk 的首段）
  const a = run(anchorChunk(5, { headingCn: "卡帕 5 与递归自我改进", anchorEn, body: "普通段落，编号 5，无特殊内容。递归自我改进（RSI）只括注这一次。" }));
  assert.deepEqual(a.fails, [], failLines(a));
  assert.equal(a.exitCode, 0);
  // 形态二：真括注在译标题里（State-of-AI c01 的实形）
  const b = run(
    anchorChunk(5, { headingCn: "卡帕的热潮：递归自我改进（RSI）", anchorEn: "Kappa's Rush to Recursive Self-Improvement (RSI)", body: "普通段落，编号 5，无特殊内容。" })
  );
  assert.deepEqual(b.fails, [], failLines(b));
  assert.equal(b.exitCode, 0);
  // 对照：正文两处真括注 + 锚行 → 照报，count 是 2（锚行那一处不计）
  const c = run(anchorChunk(5, { headingCn: "卡帕 5 与递归自我改进", anchorEn, body: "普通段落，编号 5，无特殊内容。递归自我改进（RSI）启动，随后 RSI 再现（RSI）。" }));
  assert.deepEqual(c.fails, [{ scope: 5, check: "annotation-dup", message: "括注重复：「rsi」在本 chunk 译文出现 2 次——只保留首处" }], failLines(c));
  assert.equal(c.exitCode, 3);
});

// ---------- TA5：术语候选覆盖（S8；TC-A-05）——终检第 2.5 段 ----------
//
// 夹具：默认 3 chunk 规格，chunk 03 正文追加一句——Wombat 在句中出现 3 次（medial 形状、不在行首）→ 频次 3 的候选；
// 默认译文译作「袋熊」，术语表与 keep-list 都没登记它 → 未落位。默认夹具本身只抽出 URL（频次 1），够不上门槛。
const WOMBAT_EN = "The Wombat team ran the Wombat suite, and Wombat passed all checks.";
const wombatChunk = (tail) => ({ ...DEFAULT_CHUNKS[2], orig: `${C3_ORIG}${WOMBAT_EN}\n`, trans: `${C3_TRANS}${tail}\n` });
const C3_WOMBAT = wombatChunk("袋熊团队跑了袋熊测试集，袋熊通过了全部检查。");
const specWombat = (c3 = C3_WOMBAT) => [DEFAULT_CHUNKS[0], DEFAULT_CHUNKS[1], c3];
const WOMBAT_FAIL = {
  scope: "global",
  check: "term-coverage",
  message: "候选「Wombat」（频次 3，首现 chunk 03，medial）未落位——补 glossary 行 / keep-list 条目 / ignored 带理由后重跑终检（不作废翻译成果）",
};
// S8 的候选件不一致提示（judgeCoverage 自己追加的原文；终检原样透传进 warns）
const STALE = "候选件与重推导不一致——判以重推导为准，建议重跑 termbase.mjs --verb candidates";
const CAND_FILE = path.join("termbase", "candidates-fintest.md");
const keepPathOf = (dir) => path.join(dir, "keep-list-fintest.json");
const writeKeep = (dir, json) => fs.writeFileSync(keepPathOf(dir), JSON.stringify(json), "utf-8");

test("TA5-1 频次 ≥3 未落位候选 → { scope: \"global\", check: \"term-coverage\" }，message 含候选 / 频次 / 首现 chunk /「不作废翻译成果」，exit 4；计入连续 FAIL ≥3", () => {
  const g = greenDirWith(specWombat());
  try {
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(r.fails, [WOMBAT_FAIL], failLines(r));
    assert.equal(r.exitCode, 4, "global 半径");
    assert.equal(r.radius, "global");
    const { message } = r.fails[0];
    for (const part of ["Wombat", "频次 3", "首现 chunk 03", "不作废翻译成果"]) assert.ok(message.includes(part), `message 含「${part}」：${message}`);
    assert.ok(!r.warns.includes(STALE), "无候选件 → 不比对、不出不一致提示");
    assert.ok(!fs.existsSync(path.join(g.dir, "translated-fintest-zh.md")), "FAIL 不得改名");
    assert.ok(fs.existsSync(path.join(g.dir, "merged-draft.md")), "临时稿保留供补登记");
    assert.ok(
      fs.readFileSync(path.join(g.dir, "REPORT.md"), "utf-8").includes(`[term-coverage]（半径：全局）${WOMBAT_FAIL.message}`),
      "REPORT 的 FAIL 清单带该行"
    );
    // 计入"连续 FAIL ≥3 → PENDING-USER"，不豁免：第 3 次写 pending.md
    runGate(g.dir, { probeTruth: g.truthFile });
    assert.equal(runGate(g.dir, { probeTruth: g.truthFile }).exitCode, 4);
    const pending = fs.readFileSync(path.join(g.dir, "pending.md"), "utf-8");
    assert.ok(pending.includes("pending-user") && pending.includes("连续 FAIL"), pending);
  } finally {
    rmGreen(g);
  }
});

test("TA5-2 候选件零信任：删除 / 删行 / 改频次 / 加假候选——fails 与「候选件新鲜在场」的基线完全相同；动了内容的只多一条不一致 WARN", () => {
  // 基线：候选件由 termbase.mjs candidates 动词真实生成（CLI 按目录自读）→ 与终检的重推导（manifest 的 chunk 集）逐字节一致，不出提示。
  // 顺带钉住两边 chunk 集与源锚一致——不一致时真实运行上会一直假报"候选件与重推导不一致"。
  const base = greenDirWith(specWombat());
  let fresh;
  try {
    const c = spawnSync(process.execPath, [TERMBASE, base.dir, "--verb", "candidates"], { encoding: "utf-8" });
    assert.equal(c.status, 0, c.stdout + c.stderr);
    fresh = fs.readFileSync(path.join(base.dir, CAND_FILE), "utf-8");
    assert.ok(fresh.includes("| Wombat | 3 | 03 | medial |"), "候选件列出 Wombat：" + fresh);
    const r0 = runGate(base.dir, { probeTruth: base.truthFile });
    assert.deepEqual(r0.fails, [WOMBAT_FAIL], failLines(r0));
    assert.equal(r0.exitCode, 4);
    assert.ok(!r0.warns.includes(STALE), "新鲜候选件不得出不一致提示：" + JSON.stringify(r0.warns));
  } finally {
    rmGreen(base);
  }
  const ROW = "| Wombat | 3 | 03 | medial |";
  for (const [label, mutate, staleWarn] of [
    ["删除候选件", () => null, false], // 文件不存在 → 不比对、不出提示（同"Step 2 没跑过"）；判定不受影响
    ["删行", (text) => text.replace(`${ROW}\n`, ""), true],
    ["改频次", (text) => text.replace(ROW, "| Wombat | 1 | 03 | medial |"), true],
    ["加假候选", (text) => `${text}| Zyxwv | 9 | 01 | medial |\n`, true],
  ]) {
    const g = greenDirWith(specWombat());
    try {
      const p = path.join(g.dir, CAND_FILE);
      fs.mkdirSync(path.dirname(p), { recursive: true });
      const tampered = mutate(fresh);
      if (tampered != null) {
        assert.notEqual(tampered, fresh, `${label}：前置——夹具应实际改动候选件`);
        fs.writeFileSync(p, tampered, "utf-8");
      }
      const r = runGate(g.dir, { probeTruth: g.truthFile });
      assert.deepEqual(r.fails, [WOMBAT_FAIL], `${label}：判定只认重推导——${failLines(r)}`);
      assert.equal(r.exitCode, 4, `${label}：global`);
      assert.equal(r.warns.includes(STALE), staleWarn, `${label}：不一致提示应${staleWarn ? "出" : "不出"}——${JSON.stringify(r.warns)}`);
    } finally {
      rmGreen(g);
    }
  }
});

test("TA5-3 补登记后不再有 term-coverage：glossary 行 / keep-list 条目 / ignored 带理由 三种各一例 → 整检 PASS（exit 0）；judgeCoverage 的 warns 原样透传、不加前缀、不拦交付", () => {
  // a. glossary 行（R8-c 兑现：译文含「袋熊」）
  const a = greenDirWith(specWombat());
  try {
    fs.appendFileSync(path.join(a.dir, "glossary-fintest.md"), "| Wombat | 袋熊 | 语境 |\n");
    const r = runGate(a.dir, { probeTruth: a.truthFile });
    assert.deepEqual(r.fails, [], failLines(r));
    assert.equal(r.exitCode, 0);
    assert.ok(fs.existsSync(path.join(a.dir, "translated-fintest-zh.md")), "PASS 交付");
  } finally {
    rmGreen(a);
  }
  // b. keep-list 条目（译文须原样保留 Wombat——keep-list 硬判与正文保留硬判同时满足）
  const b = greenDirWith(specWombat(wombatChunk("Wombat 团队跑了 Wombat 测试集，Wombat 通过了全部检查。")));
  try {
    writeKeep(b.dir, { keep: ["Wombat"], properNouns: [], abbreviations: [], scoped: {} });
    const r = runGate(b.dir, { probeTruth: b.truthFile });
    assert.deepEqual(r.fails, [], failLines(r));
    assert.equal(r.exitCode, 0);
  } finally {
    rmGreen(b);
  }
  // c. ignored 带理由；另登记一条非候选 Quokka → judgeCoverage 的 WARN（ignored 非候选）原样进 warns，不拦 PASS
  const c = greenDirWith(specWombat());
  try {
    writeKeep(c.dir, {
      keep: [],
      properNouns: [],
      abbreviations: [],
      scoped: {},
      ignored: [
        { term: "Wombat", reason: "全文统一译作袋熊，不进术语表（夹具）" },
        { term: "Quokka", reason: "不是候选（夹具）" },
      ],
    });
    const r = runGate(c.dir, { probeTruth: c.truthFile });
    assert.deepEqual(r.fails, [], failLines(r));
    assert.equal(r.exitCode, 0);
    assert.ok(r.warns.includes("ignored 非候选：Quokka"), `warns 原样透传、不加前缀：${JSON.stringify(r.warns)}`);
    assert.ok(fs.readFileSync(path.join(c.dir, "REPORT.md"), "utf-8").includes("- ignored 非候选：Quokka"), "REPORT 的遗留 WARN 带该行");
  } finally {
    rmGreen(c);
  }
});

test("TA5-4 ignored 理由为空 → FAIL，message 含「（ignored 理由为空）」；纯空白 / 非字符串理由同样算空", () => {
  const EXPECT = {
    scope: "global",
    check: "term-coverage",
    message: "候选「Wombat」（频次 3，首现 chunk 03，medial）未落位（ignored 理由为空）——补 glossary 行 / keep-list 条目 / ignored 带理由后重跑终检（不作废翻译成果）",
  };
  for (const [label, reason] of [["空串", ""], ["纯空白", "   "], ["非字符串", null]]) {
    const g = greenDirWith(specWombat());
    try {
      writeKeep(g.dir, { ignored: [{ term: "Wombat", reason }] });
      const r = runGate(g.dir, { probeTruth: g.truthFile });
      assert.deepEqual(r.fails, [EXPECT], `${label}：${failLines(r)}`);
      assert.equal(r.exitCode, 4, `${label}：FAIL`);
      assert.ok(r.fails[0].message.includes("（ignored 理由为空）"));
      assert.ok(!r.warns.includes("ignored 非候选：Wombat"), `${label}：Wombat 是候选，不出非候选提示`);
    } finally {
      rmGreen(g);
    }
  }
});

test("TA5-5 工作目录没有 keep-list 文件：检查照常、不抛错——未落位的照报（exit 4），落位的（glossary 行）照过（exit 0）", () => {
  const a = greenDirWith(specWombat());
  try {
    assert.ok(!fs.existsSync(keepPathOf(a.dir)), "前置：夹具无 keep-list 文件");
    const r = runGate(a.dir, { probeTruth: a.truthFile });
    assert.deepEqual(r.fails, [WOMBAT_FAIL], failLines(r));
    assert.equal(r.exitCode, 4);
  } finally {
    rmGreen(a);
  }
  const b = greenDirWith(specWombat());
  try {
    assert.ok(!fs.existsSync(keepPathOf(b.dir)), "前置：夹具无 keep-list 文件");
    fs.appendFileSync(path.join(b.dir, "glossary-fintest.md"), "| Wombat | 袋熊 | 语境 |\n");
    const r = runGate(b.dir, { probeTruth: b.truthFile });
    assert.deepEqual(r.fails, [], failLines(r));
    assert.equal(r.exitCode, 0);
  } finally {
    rmGreen(b);
  }
});

test("TA5-6 keep-list JSON 解析失败 → 关于 keep-list 的失败只有既有的 params 一条，没有 term-coverage（登记表未知不下判定）；换成合法空表后未落位照报", () => {
  const g = greenDirWith(specWombat());
  try {
    fs.writeFileSync(keepPathOf(g.dir), "{ keep: [", "utf-8");
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(r.fails.map((f) => [f.scope, f.check]), [["global", "params"]], failLines(r));
    assert.ok(r.fails[0].message.startsWith("keep-list 解析失败：keep-list JSON 解析失败"), r.fails[0].message);
    assert.equal(r.exitCode, 4);
    // 对照：上面没有 term-coverage 是因为不下判定，不是因为没有未落位候选
    writeKeep(g.dir, {});
    const fixed = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(fixed.fails, [WOMBAT_FAIL], failLines(fixed));
  } finally {
    rmGreen(g);
  }
});

test("TA5-7 chunk 文件读不到（manifest 仍在）→ 2.5 段按空串重推、不抛错：分母缺失第 1 段照报，其余 chunk 的未落位照报", () => {
  const g = greenDirWith(specWombat());
  try {
    fs.rmSync(path.join(g.dir, "chunks", "chunk-02-beta.md"));
    let r;
    assert.doesNotThrow(() => {
      r = runGate(g.dir, { probeTruth: g.truthFile });
    });
    assert.ok(r.fails.some((f) => f.check === "denominator" && f.message.includes("缺失文件")), failLines(r));
    assert.deepEqual(r.fails.filter((f) => f.check === "term-coverage"), [WOMBAT_FAIL], failLines(r));
    assert.equal(r.exitCode, 4);
  } finally {
    rmGreen(g);
  }
});

// ---------- 标题双语锚 ----------

test("标题锚：merged 缺锚行 → global FAIL", () => {
  const { dir, truthFile } = greenDir();
  try {
    const mp = path.join(dir, "merged-draft.md");
    fs.writeFileSync(mp, fs.readFileSync(mp, "utf-8").replace("*Alpha Details*\n", ""), "utf-8");
    const r = runGate(dir, { probeTruth: truthFile });
    assert.ok(r.fails.some((f) => f.check === "heading-anchor" && f.message.includes("锚")), JSON.stringify(r.fails.map((x) => `${x.check}:${x.message}`)));
    assert.equal(r.exitCode, 4);
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("标题锚：brief 关闭 → 跳过并披露，其余全过仍 PASS", () => {
  const { dir, truthFile } = greenDir();
  try {
    fs.writeFileSync(path.join(dir, "brief.md"), "# brief\n标题双语锚: off\n", "utf-8");
    const r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 0, JSON.stringify(r.fails.map((f) => f.message)));
    const report = fs.readFileSync(path.join(dir, "REPORT.md"), "utf-8");
    assert.ok(report.includes("跳过") && report.includes("brief"), "REPORT 记录跳过");
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- G4 / R15 ----------

test("G4：冷读覆盖缺 chunk → global；pm-review 选样缺 → global；维度 SKIPPED → global", () => {
  const a = greenDir();
  try {
    const cp = path.join(a.dir, "cold-read-fintest.md");
    fs.writeFileSync(cp, fs.readFileSync(cp, "utf-8").replace(/- chunk 03: sha [0-9a-f]{12}（发现 0）\n/, ""), "utf-8");
    const r = runGate(a.dir, { probeTruth: a.truthFile });
    assert.ok(r.fails.some((f) => f.check === "g4" && f.message.includes("冷读覆盖矩阵缺")));
  } finally {
    fs.rmSync(a.truthFile, { force: true });
    fs.rmSync(a.dir, { recursive: true, force: true });
  }
  const b = greenDir();
  try {
    const pp = path.join(b.dir, "pm-review-fintest.md");
    fs.writeFileSync(pp, fs.readFileSync(pp, "utf-8").replace(/- chunk 03@[0-9a-f]{12}: .*。\n/, ""), "utf-8");
    const r = runGate(b.dir, { probeTruth: b.truthFile });
    assert.ok(r.fails.some((f) => f.check === "g4" && f.message.includes("选样缺")));
  } finally {
    fs.rmSync(b.truthFile, { force: true });
    fs.rmSync(b.dir, { recursive: true, force: true });
  }
  const c = greenDir();
  try {
    const pp = path.join(c.dir, "pm-review-fintest.md");
    fs.writeFileSync(pp, fs.readFileSync(pp, "utf-8").replace("- 准确性（accuracy）：✅ 全覆盖，无阻断发现", "- 准确性（accuracy）：SKIPPED（跳过）"), "utf-8");
    const r = runGate(c.dir, { probeTruth: c.truthFile });
    assert.ok(r.fails.some((f) => f.check === "g4" && f.message.includes("SKIPPED")));
  } finally {
    fs.rmSync(c.truthFile, { force: true });
    fs.rmSync(c.dir, { recursive: true, force: true });
  }
});

// ---------- TC-G-02（S46）：R15 逐 chunk 锚 ----------
// 为什么：pm-review 头部原只有一行 merged-sha，合并稿一动就整份作废（R15「旧稿结论不得携入终检」）——sdlc 一个词级修复、
// soai 六个单元的 delta 补审，都让整份 pm-review 重写；没变的 chunk 的结论本来就有效。现在每条选样行带该 chunk 译文的 sha12，终检逐行比。
const PM_PATH_OF = (dir) => path.join(dir, "pm-review-fintest.md");
const C1_SHA = sha12(C1_TRANS); // 非必抽（3 chunk 时必备选样集 = {3}）
const C2_SHA = sha12(C2_TRANS);
const C3_SHA = sha12(C3_TRANS); // 必抽
const FIX_C3 = `- chunk 03@${C3_SHA}: 选样结论：术语处理一致、数字无误、接缝自然，可放行。`; // 夹具里 chunk 03 的那一行
const STALE_MSG = (nn, x, y) => `chunk ${nn2(nn)} 的 pm-review 结论是旧稿的（行上 ${x} ≠ 当前 ${y}）——补读这个 chunk 与它的接缝后更新这一行（references/pm-review.md）`;
// 在夹具的 pm-review 选样清单下追加若干行
const addPmLines = (dir, lines) => {
  const p = PM_PATH_OF(dir);
  const t = fs.readFileSync(p, "utf-8");
  assert.ok(t.includes("## 选样清单\n"), "夹具自证：pm-review 有选样清单");
  fs.writeFileSync(p, t.replace("## 选样清单\n", `## 选样清单\n${lines.join("\n")}\n`), "utf-8");
};

test("TG2-1 【改前红】旧写法在新终检下红「缺锚」：头部 merged-sha 是对的、选样行不带锚（或锚格式错）→ 恰一条 R15、global、exit 4", () => {
  for (const [label, line] of [
    ["没锚", "- chunk 03: 选样结论：术语处理一致、数字无误、接缝自然，可放行。"],
    ["锚格式错", "- chunk 03@abc123: 选样结论：术语处理一致、数字无误、接缝自然，可放行。"],
    ["锚不是十六进制", "- chunk 03@zzzzzzzzzzzz: 选样结论：术语处理一致、数字无误、接缝自然，可放行。"],
  ]) {
    const g = greenDir();
    try {
      const mergedSha = sha12(fs.readFileSync(path.join(g.dir, "merged-draft.md"), "utf-8"));
      fs.writeFileSync(PM_PATH_OF(g.dir), fs.readFileSync(PM_PATH_OF(g.dir), "utf-8").replace(FIX_C3, line).replace("## 选样清单", `merged-sha: ${mergedSha}\n\n## 选样清单`), "utf-8");
      const r = runGate(g.dir, { probeTruth: g.truthFile });
      assert.deepEqual(r.fails.map((f) => [f.scope, f.check]), [["global", "r15"]], `${label}：恰一条 R15、全局\n${failLines(r)}`);
      assert.ok(r.fails[0].message.startsWith("pm-review 选样行缺锚或锚格式错（R15）：chunk 03——"), `${label}：点名缺锚\n${r.fails[0].message}`);
      assert.equal(r.exitCode, 4, label);
      assert.equal(r.radius, "global", label);
    } finally {
      rmGreen(g);
    }
  }
});

test("TG2-2 锚过期只红那一个 chunk（scoped、exit 3）并点名「行上 X ≠ 当前 Y」；没变的 chunk 01 / 02 的行不带任何告警", () => {
  const g = greenDir();
  try {
    addPmLines(g.dir, [`- chunk 01@${C1_SHA}: 选样结论：chunk 01 术语处理一致、数字无误，可放行。`, `- chunk 02@${C2_SHA}: 选样结论：chunk 02 接缝自然、无阻断发现，可放行。`]);
    fs.writeFileSync(PM_PATH_OF(g.dir), fs.readFileSync(PM_PATH_OF(g.dir), "utf-8").replace(`- chunk 03@${C3_SHA}:`, "- chunk 03@ffffffffffff:"), "utf-8");
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(r.fails, [{ scope: 3, check: "r15", message: STALE_MSG(3, "ffffffffffff", C3_SHA) }], failLines(r));
    assert.equal(r.exitCode, 3);
    assert.equal(r.radius, "scoped");
    assert.deepEqual(r.scopedChunks, [3], "半径只含 chunk 03");
    assert.ok(r.summary.includes("scoped chunk 03 回退 Step 6/7 + 接缝复查 + pm-review 增量补读"), "半径文案：增量补读\n" + r.summary);
  } finally {
    rmGreen(g);
  }
});

test("TG2-3 同一个 chunk 三行里一行过期（第一行）→ 恰红那一条并点名；另两行锚对、不报", () => {
  const g = greenDir();
  try {
    fs.writeFileSync(
      PM_PATH_OF(g.dir),
      fs.readFileSync(PM_PATH_OF(g.dir), "utf-8").replace(FIX_C3, [`- chunk 03@000000000000: s1——开篇术语稳定、数字无误，可放行。`, `- chunk 03@${C3_SHA}: s2——数字与单位逐项核对无误，可放行。`, `- chunk 03@${C3_SHA}: s3——结尾接缝自然、无阻断发现，可放行。`].join("\n")),
      "utf-8",
    );
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(r.fails, [{ scope: 3, check: "r15", message: STALE_MSG(3, "000000000000", C3_SHA) }], failLines(r));
    assert.equal(r.exitCode, 3);
    assert.deepEqual(r.scopedChunks, [3]);
  } finally {
    rmGreen(g);
  }
});

test("TG2-4 非必抽行的锚过期 → 照红：scoped 只含 chunk 01（必抽的 chunk 03 那一行是对的）", () => {
  const g = greenDir();
  try {
    addPmLines(g.dir, [`- chunk 01@111111111111: 选样结论：chunk 01 术语处理一致、数字无误，可放行。`]);
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(r.fails, [{ scope: 1, check: "r15", message: STALE_MSG(1, "111111111111", C1_SHA) }], failLines(r));
    assert.equal(r.exitCode, 3);
    assert.deepEqual(r.scopedChunks, [1]);
  } finally {
    rmGreen(g);
  }
});

test("TG2-5 选样行指向不存在的 chunk → global FAIL（exit 4）", () => {
  const g = greenDir();
  try {
    addPmLines(g.dir, [`- chunk 09@${C3_SHA}: 选样结论：这一行指向不存在的 chunk，可放行。`]);
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(r.fails, [{ scope: "global", check: "r15", message: "pm-review 选样行指向不存在的 chunk 09（R15）" }], failLines(r));
    assert.equal(r.exitCode, 4);
    assert.equal(r.radius, "global");
  } finally {
    rmGreen(g);
  }
});

test("TG2-6 头部的 merged-sha 行不再参与判定：留着一行过期的头部、选样行的锚都对 → PASS（改前是 global FAIL）", () => {
  const g = greenDir();
  try {
    fs.writeFileSync(PM_PATH_OF(g.dir), fs.readFileSync(PM_PATH_OF(g.dir), "utf-8").replace("## 选样清单", "merged-sha: 000000000000\n\n## 选样清单"), "utf-8");
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(r.fails, [], failLines(r));
    assert.equal(r.exitCode, 0);
  } finally {
    rmGreen(g);
  }
});

test("TG2-7 漏抽照旧：必抽的 chunk 03 一条选样行都没有 → 恰一条 g4「选样缺 chunk 03」、没有 r15、exit 4", () => {
  const g = greenDir();
  try {
    const t = fs.readFileSync(PM_PATH_OF(g.dir), "utf-8");
    assert.ok(t.includes(FIX_C3 + "\n"), "夹具自证：夹具里 chunk 03 有这一行");
    fs.writeFileSync(PM_PATH_OF(g.dir), t.replace(FIX_C3 + "\n", ""), "utf-8");
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(r.fails, [{ scope: "global", check: "g4", message: "pm-review 选样缺 chunk 03（脚本必备选样集：每 5 抽 1 + 升级/接缝必抽）" }], failLines(r));
    assert.equal(r.exitCode, 4);
  } finally {
    rmGreen(g);
  }
});

// ---------- TC-G-02：测试备具 pm-review-anchor.mjs（D42-A——给旧写法的 pm-review 补锚，只对 /tmp 拷贝跑） ----------
const ANCHOR_TOOL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "pm-review-anchor.mjs");
const anchorCli = (dir, args = []) => spawnSync(process.execPath, [ANCHOR_TOOL, dir, ...args], { encoding: "utf-8" });
// 把夹具的 pm-review 换成旧写法（头部 merged-sha + 不带锚的选样行，其中 chunk 01 两行），返回原文
const toOldPm = (dir) => {
  const mergedSha = sha12(fs.readFileSync(path.join(dir, "merged-draft.md"), "utf-8"));
  const old = fs
    .readFileSync(PM_PATH_OF(dir), "utf-8")
    .replace("## 选样清单\n", `merged-sha: ${mergedSha}\n\n## 选样清单\n- chunk 01: 开篇术语处理一致，可放行。\n- chunk 01: 接缝自然、无阻断发现，可放行。\n`)
    .replace(`- chunk 03@${C3_SHA}: `, "- chunk 03: ");
  assert.ok(!old.includes("@") && old.includes(`merged-sha: ${mergedSha}\n`), "夹具自证：换成了旧写法（行上没有锚、头部有 merged-sha）");
  fs.writeFileSync(PM_PATH_OF(dir), old, "utf-8");
  return old;
};

test("TG2-8 测试备具（D42-A）：旧写法的 pm-review 两个前提都成立 → 给选样行补锚、去掉头部那一行，终检由「缺锚」转 PASS；任一前提不成立 → 不写文件、非零退出", () => {
  const g = greenDir();
  try {
    const old = toOldPm(g.dir);
    assert.equal(runGate(g.dir, { probeTruth: g.truthFile }).exitCode, 4, "前置：旧写法在新终检下红「缺锚」");
    // 纯函数
    const merged = fs.readFileSync(path.join(g.dir, "merged-draft.md"), "utf-8");
    const r = anchorOldPmReview(old, scanWorkdir(g.dir), merged);
    assert.equal(r.ok, true, r.why);
    assert.equal(r.headerRemoved, true, "头部那一行去掉");
    assert.deepEqual(r.anchored, [1, 1, 3], "三条没有锚的选样行各补一次（行序）");
    assert.ok(r.text.includes(`- chunk 01@${C1_SHA}: 开篇术语处理一致，可放行。\n- chunk 01@${C1_SHA}: 接缝自然、无阻断发现，可放行。\n${FIX_C3}\n`), "锚 = 该 chunk 当前译文的 sha12，只动选样行的锚\n" + r.text);
    assert.ok(!r.text.includes("merged-sha") && !r.text.includes("\n\n\n"), "头部去掉，没有留下连续空行");
    // CLI：干跑不写；--apply 才写；写出来的 = 纯函数的结果；终检 PASS
    const before = fs.readFileSync(PM_PATH_OF(g.dir), "utf-8");
    const dry = anchorCli(g.dir);
    assert.equal(dry.status, 0, dry.stderr);
    assert.ok(dry.stdout.includes("干跑") && dry.stdout.includes("给 3 条选样行补锚"), dry.stdout);
    assert.equal(fs.readFileSync(PM_PATH_OF(g.dir), "utf-8"), before, "干跑不写文件");
    const applied = anchorCli(g.dir, ["--apply"]);
    assert.equal(applied.status, 0, applied.stderr);
    assert.equal(fs.readFileSync(PM_PATH_OF(g.dir), "utf-8"), r.text, "写出的 = 纯函数的结果");
    const gate = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(gate.fails, [], failLines(gate));
    assert.equal(gate.exitCode, 0, "补锚之后终检 PASS");
  } finally {
    rmGreen(g);
  }
  for (const [label, mutate] of [
    ["合并稿的文本 ≠ 译文按序拼接", (dir) => fs.appendFileSync(path.join(dir, "merged-draft.md"), "多出来的一行。\n", "utf-8")],
    ["头部 merged-sha 过期", (dir) => fs.writeFileSync(PM_PATH_OF(dir), fs.readFileSync(PM_PATH_OF(dir), "utf-8").replace(/merged-sha: [0-9a-f]{12}/, "merged-sha: 000000000000"), "utf-8")],
    ["头部没有 merged-sha", (dir) => fs.writeFileSync(PM_PATH_OF(dir), fs.readFileSync(PM_PATH_OF(dir), "utf-8").replace(/merged-sha: [0-9a-f]{12}\n\n/, ""), "utf-8")],
  ]) {
    const g = greenDir();
    try {
      toOldPm(g.dir);
      mutate(g.dir);
      const before = fs.readFileSync(PM_PATH_OF(g.dir), "utf-8");
      const r = anchorCli(g.dir, ["--apply"]);
      assert.equal(r.status, 1, `${label}：非零退出\n${r.stdout}${r.stderr}`);
      assert.ok(r.stderr.startsWith("前提不成立："), `${label}：说明是哪个前提\n${r.stderr}`);
      assert.equal(fs.readFileSync(PM_PATH_OF(g.dir), "utf-8"), before, `${label}：不写文件`);
    } finally {
      rmGreen(g);
    }
  }
});

test("TG2-9 测试备具（D42-A）：行上已有合法锚的跳过（不改它写的 sha）；选样行指向不存在的 chunk 不写；只对 /tmp 下的拷贝跑——别的路径直接拒绝；补过之后再跑不重复补", () => {
  const g = greenDir();
  try {
    toOldPm(g.dir);
    // chunk 01 的第二行已经带着一个（过期的）锚——备具不动它：换锚不补读不是备具该替人做的事
    fs.writeFileSync(PM_PATH_OF(g.dir), fs.readFileSync(PM_PATH_OF(g.dir), "utf-8").replace("- chunk 01: 接缝自然", "- chunk 01@aaaaaaaaaaaa: 接缝自然"), "utf-8");
    const r = anchorCli(g.dir, ["--apply"]);
    assert.equal(r.status, 0, r.stderr);
    const after = fs.readFileSync(PM_PATH_OF(g.dir), "utf-8");
    assert.ok(after.includes(`- chunk 01@${C1_SHA}: 开篇术语处理一致，可放行。\n- chunk 01@aaaaaaaaaaaa: 接缝自然、无阻断发现，可放行。\n`), "没锚的补了；已有合法锚的那一行原样留着\n" + after);
    assert.ok(after.includes(FIX_C3) && !after.includes("merged-sha"), "chunk 03 的那一行补了锚；头部去掉");
    const again = anchorCli(g.dir, ["--apply"]);
    assert.equal(again.status, 1, "再跑：头部已经没了（不是旧写法）→ 前提不成立，不写");
    assert.equal(fs.readFileSync(PM_PATH_OF(g.dir), "utf-8"), after, "文件不再变");
  } finally {
    rmGreen(g);
  }
  // 选样行指向不存在的 chunk：不写
  const h = greenDir();
  try {
    toOldPm(h.dir);
    fs.appendFileSync(PM_PATH_OF(h.dir), "- chunk 09: 这一行指向不存在的 chunk。\n", "utf-8");
    const before = fs.readFileSync(PM_PATH_OF(h.dir), "utf-8");
    const bad = anchorCli(h.dir, ["--apply"]);
    assert.equal(bad.status, 1, bad.stderr);
    assert.ok(bad.stderr.includes("不存在的 chunk 09"), bad.stderr);
    assert.equal(fs.readFileSync(PM_PATH_OF(h.dir), "utf-8"), before, "不写文件");
  } finally {
    rmGreen(h);
  }
  // 只对 /tmp 下的拷贝跑：不是目录 → 2；真实目录在 /tmp 之外时（仓库就位后的常态）→ 拒绝、2、说明"只对"（预演拷贝在 /tmp 下，这一支在仓库里才走得到）
  const outside = anchorCli("/definitely/not/under/tmp");
  assert.equal(outside.status, 2, "不是目录 → 2\n" + outside.stderr);
  const here = fs.realpathSync(path.dirname(fileURLToPath(import.meta.url)));
  if (!here.startsWith(fs.realpathSync(os.tmpdir()) + path.sep)) {
    const refused = anchorCli(here, ["--apply"]);
    assert.equal(refused.status, 2, "/tmp 之外的真实目录 → 拒绝\n" + refused.stdout + refused.stderr);
    assert.ok(refused.stderr.includes("只对") && refused.stderr.includes("真实的运行目录不迁"), refused.stderr);
  }
});

// ---------- 探针 ----------

test("探针：缺 truth 文件 / 缺报告 / 报告未命中 → global FAIL", () => {
  const a = greenDir();
  try {
    const r = runGate(a.dir, {});
    assert.equal(r.exitCode, 4);
    assert.ok(r.fails.some((f) => f.check === "probe" && f.message.includes("--probe-truth")));
  } finally {
    fs.rmSync(a.truthFile, { force: true });
    fs.rmSync(a.dir, { recursive: true, force: true });
  }
  const b = greenDir();
  try {
    fs.rmSync(path.join(b.dir, "reviews", `review-${b.truth[0].dim}-chunk-${nn2(b.truth[0].virtualNn)}.md`));
    const r = runGate(b.dir, { probeTruth: b.truthFile });
    assert.ok(r.fails.some((f) => f.check === "probe" && f.message.includes("缺报告")));
    assert.equal(r.exitCode, 4);
  } finally {
    fs.rmSync(b.truthFile, { force: true });
    fs.rmSync(b.dir, { recursive: true, force: true });
  }
  const c = greenDir();
  try {
    const t = c.truth[0];
    const p = path.join(c.dir, "reviews", `review-${t.dim}-chunk-${nn2(t.virtualNn)}.md`);
    fs.writeFileSync(p, "sha: x\nmodel: t\n审校报告：一切正常，通过，无发现。\n", "utf-8");
    const r = runGate(c.dir, { probeTruth: c.truthFile });
    assert.ok(r.fails.some((f) => f.check === "probe" && f.message.includes("未命中")));
    assert.equal(r.exitCode, 4);
  } finally {
    fs.rmSync(c.truthFile, { force: true });
    fs.rmSync(c.dir, { recursive: true, force: true });
  }
});

// ---------- S2② C4 抽核 ----------

test("S2② C4 抽核：--seed 同 seed 同抽样（硬验收）；结果落 events detail；口径全一致不产 FAIL", () => {
  const { dir, truthFile, trans } = greenDir();
  try {
    // 12 条 dispatch 事件（3 chunk × 4 维，c4 detail 与报告一致）
    for (const n of [1, 2, 3]) for (const dim of DIMS) appendEvents(dir, { ev: "dispatch", nn: n, dim, sec: null, detail: c4DetailOf(trans[n]) });
    let r = runGate(dir, { probeTruth: truthFile, seed: 7 });
    assert.equal(r.exitCode, 0, JSON.stringify(r.fails.map((f) => f.message)));
    r = runGate(dir, { probeTruth: truthFile, seed: 7 }); // 幂等重入亦 PASS
    assert.equal(r.exitCode, 0, JSON.stringify(r.fails.map((f) => f.message)));
    const fg = gateEvents(dir).filter((e) => e.ev === "final-gate");
    assert.equal(fg.length, 2, "两次执行两事件");
    const d1 = JSON.parse(fg[0].detail).c4spot;
    const d2 = JSON.parse(fg[1].detail).c4spot;
    assert.deepEqual(d1.sampled, d2.sampled, "同 seed 必同抽样");
    assert.equal(d1.seed, 7);
    assert.equal(d1.pool, 12);
    assert.equal(d1.sampled.length, 3, "随机抽 ≥3");
    assert.equal(d1.ok, true, "口径一致无 FAIL");
    assert.ok(d1.sampled.every((s) => /^[\w-]+#\d+(-s\d+)?$/.test(s)), "样本标签可读（dim#nn[-sK]）");
    // 不同 seed → 抽样改变（确定性洗牌下两 seed 前 3 序列不同）
    runGate(dir, { probeTruth: truthFile, seed: 8 });
    const d3 = JSON.parse(gateEvents(dir).filter((e) => e.ev === "final-gate").at(-1).detail).c4spot;
    assert.equal(d3.seed, 8);
    assert.notDeepEqual(d3.sampled, d1.sampled, "不同 seed 应得不同抽样");
    // REPORT 披露抽核行
    const report = fs.readFileSync(path.join(dir, "REPORT.md"), "utf-8");
    assert.ok(report.includes("C4 抽核") && report.includes("口径一致"), "REPORT 含抽核结论");
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2② C4 抽核：报告 sha 表与派发口径失配 → c4 FAIL（scoped，exit 3）", () => {
  const { dir, truthFile, trans } = greenDir();
  try {
    // 池恰 3 条（全抽必中）：readability chunk03 的报告 sec 表事后被改 → 与派发口径失配
    appendEvents(dir, { ev: "dispatch", nn: 1, dim: "accuracy", sec: null, detail: c4DetailOf(trans[1]) });
    appendEvents(dir, { ev: "dispatch", nn: 2, dim: "translationese", sec: null, detail: c4DetailOf(trans[2]) });
    appendEvents(dir, { ev: "dispatch", nn: 3, dim: "readability", sec: null, detail: c4DetailOf(trans[3]) });
    const p = path.join(dir, "reviews", "review-readability-chunk-03.md");
    fs.writeFileSync(p, fs.readFileSync(p, "utf-8").replace(/^sec: s1 [0-9a-f]{12}/m, "sec: s1 000000000000"), "utf-8");
    const r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 3);
    const c4 = r.fails.find((f) => f.check === "c4");
    assert.ok(c4, "须有 c4 FAIL：" + JSON.stringify(r.fails.map((f) => f.check)));
    assert.equal(c4.scope, 3, "半径归属该 chunk");
    assert.ok(c4.message.includes("readability"), "指认单元");
    assert.ok(JSON.parse(gateEvents(dir).filter((e) => e.ev === "final-gate").at(-1).detail).c4spot.ok === false, "events detail 记失配");
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2② C4 抽核：旧派发已被更晚 invalidate 取代（superseded）→ 豁免不 FAIL", () => {
  const { dir, truthFile, trans } = greenDir();
  try {
    // 池 3 条（全抽）：accuracy chunk01 为旧口径（伪旧表）；随后 invalidate chunk01 → superseded
    const stale = JSON.stringify({ file: "staging/review-accuracy-unit-001.md", lines: 9, range: ["旧标题", "旧标题"], secs: [{ id: "s1", sha: "000000000000", title: "旧标题" }], sha: "000000000000" });
    appendEvents(dir, { ev: "dispatch", nn: 1, dim: "accuracy", sec: null, detail: stale });
    appendEvents(dir, { ev: "dispatch", nn: 1, dim: "translationese", sec: null, detail: c4DetailOf(trans[1]) });
    appendEvents(dir, { ev: "dispatch", nn: 1, dim: "readability", sec: null, detail: c4DetailOf(trans[1]) });
    appendEvents(dir, { ev: "invalidate", nn: 1, detail: "重翻（测试）" });
    const r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 0, JSON.stringify(r.fails.map((f) => [f.check, f.message])));
    assert.ok(!r.fails.some((f) => f.check === "c4"), "superseded 旧口径豁免");
    const d = JSON.parse(gateEvents(dir).filter((e) => e.ev === "final-gate").at(-1).detail).c4spot;
    assert.ok(d.sampled.includes("accuracy#1"), "旧口径单元确被抽中（豁免非漏抽）");
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- 新鲜度 / 交付保护 / 连续 FAIL ----------

test("新鲜度：译文 mtime 晚于 merged → 仅 WARN 不 FAIL（硬判 = 内容 sha + 重执行）", () => {
  const { dir, truthFile } = greenDir();
  try {
    const tp = path.join(dir, "translated-chunks", "translated-chunk-02.md");
    const future = new Date(Date.now() + 60000);
    fs.utimesSync(tp, future, future);
    const r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 0, JSON.stringify(r.fails.map((f) => f.message)));
    assert.ok(r.warns.some((w) => w.includes("translated-chunks/translated-chunk-02.md")), "应有 WARN");
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("R18-⑥：已存在不一致交付物 → 拒绝覆盖（手修永不覆盖），exit 4", () => {
  const { dir, truthFile } = greenDir();
  try {
    fs.writeFileSync(path.join(dir, "translated-fintest-zh.md"), "# 用户手改过的版本\n", "utf-8");
    const r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 4);
    assert.ok(r.fails.some((f) => f.check === "deliverable-guard"));
    assert.equal(fs.readFileSync(path.join(dir, "translated-fintest-zh.md"), "utf-8"), "# 用户手改过的版本\n", "手改保留");
    assert.ok(fs.existsSync(path.join(dir, "merged-draft.md")), "临时稿保留");
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("连续 FAIL ≥3 → PENDING-USER（pending.md + suspend 事件）", () => {
  const { dir, truthFile } = greenDir();
  try {
    const cp = path.join(dir, "cold-read-fintest.md");
    fs.writeFileSync(cp, fs.readFileSync(cp, "utf-8").replace(/- chunk 03: sha [0-9a-f]{12}（发现 0）\n/, ""), "utf-8");
    let r;
    for (let i = 0; i < 3; i++) r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 4);
    assert.ok(fs.existsSync(path.join(dir, "pending.md")), "第 3 次连续 FAIL 转挂起");
    const pending = fs.readFileSync(path.join(dir, "pending.md"), "utf-8");
    assert.ok(pending.includes("pending-user"));
    assert.ok(pending.includes("连续 FAIL"));
    const ev = fs.readFileSync(path.join(dir, "events.jsonl"), "utf-8").trim().split("\n").map((l) => JSON.parse(l));
    assert.ok(ev.some((e) => e.ev === "suspend" && String(e.detail).includes("final-gate")));
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("M4 观测#1：挂起态（FAIL≥3 残留 pending.md）续跑至 PASS → 旗标消解；sealed 不被动解", () => {
  const { dir, truthFile } = greenDir();
  try {
    // 场景 a：FAIL≥3 产生 pending.md → 修复（恢复冷读覆盖行）→ 再跑 PASS → pending.md 应被清除
    const cp = path.join(dir, "cold-read-fintest.md");
    const cpText = fs.readFileSync(cp, "utf-8");
    fs.writeFileSync(cp, cpText.replace(/- chunk 03: sha [0-9a-f]{12}（发现 0）\n/, ""), "utf-8");
    for (let i = 0; i < 3; i++) runGate(dir, { probeTruth: truthFile });
    assert.ok(fs.existsSync(path.join(dir, "pending.md")), "前置：FAIL≥3 已挂起");
    fs.writeFileSync(cp, cpText, "utf-8"); // 修复根因
    const r = runGate(dir, { probeTruth: truthFile });
    assert.equal(r.exitCode, 0, JSON.stringify(r.fails.map((f) => f.message)));
    assert.ok(!fs.existsSync(path.join(dir, "pending.md")), "PASS 后挂起旗标应消解");
    const ev = fs.readFileSync(path.join(dir, "events.jsonl"), "utf-8").trim().split("\n").map((l) => JSON.parse(l));
    assert.ok(ev.some((e) => e.ev === "pending-clear"), "应记 pending-clear 事件");
    // 场景 b：sealed（用户显式封存）不由此路径解
    fs.writeFileSync(path.join(dir, "pending.md"), "type: sealed\n封存于 测试\n", "utf-8");
    assert.equal(runGate(dir, { probeTruth: truthFile }).exitCode, 0); // 幂等重入 PASS
    assert.ok(fs.existsSync(path.join(dir, "pending.md")), "sealed 不被 PASS 清除");
    assert.ok(fs.readFileSync(path.join(dir, "pending.md"), "utf-8").includes("sealed"));
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("工作目录异常 → 退出码 2；PASS 后再跑（幂等重入）按新产物对账", () => {
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), "fg2-"));
  try {
    const r = runGate(empty, {});
    assert.equal(r.exitCode, 2);
  } finally {
    fs.rmSync(empty, { recursive: true, force: true });
  }
  // PASS 后重跑：交付物 sha === 新产物 sha → 幂等通过（R18-⑥ 一致分支）
  const { dir, truthFile } = greenDir();
  try {
    assert.equal(runGate(dir, { probeTruth: truthFile }).exitCode, 0);
    const again = runGate(dir, { probeTruth: truthFile });
    assert.equal(again.exitCode, 0, JSON.stringify(again.fails.map((f) => f.message)));
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- 批 B TB8：终检接入译者回传（S21；TC-B-05） ----------
// 夹具：默认 3 chunk 规格（无 termbase/、无 keep-list 文件），回传件按 S17 命名写进 termbase/return-chunk-<NN>.md。
// chunk 02 译文含「贝塔工作流」「引用」「命中率」「贝塔注记」，原文没有频次 ≥3 的候选——写回传不牵动别的检查。
// 三处登记类文案（S21 / §1.7 #17）同一句，这里用一个常量钉死。

const REG_RADIUS = "登记类：补登记后重跑终检（回传类先重跑 Step 5）——不作废译文、不重审";
const glossaryPathOf = (dir) => path.join(dir, "glossary-fintest.md");
const writeReturn = (dir, n, text) => {
  fs.mkdirSync(path.join(dir, "termbase"), { recursive: true });
  fs.writeFileSync(path.join(dir, "termbase", `return-chunk-${nn2(n)}.md`), text, "utf-8");
};
const reportOf = (dir) => fs.readFileSync(path.join(dir, "REPORT.md"), "utf-8");
const pendingOf = (dir) => fs.readFileSync(path.join(dir, "pending.md"), "utf-8");
const retFails = (r) => r.fails.filter((f) => f.check === "return-merged" || f.check === "return-format");
const UNMERGED = (en, zh) => `译者回传未归并：「${en}」本 chunk 译「${zh}」——入 glossary 行 / keep-list 条目 / ignored 带理由后重跑（译文不作废）`;

// Step 5（verify-mech.mjs CLI）对同一个 chunk 会给的回传入参（S19 / D18：术语表 findGlossaryFile、登记表 keep-list-*.json、回传件按
// 文件名）——这里直接调 verify() 同源，只比 check + message（终检的 fails 元素就是 { scope, check, message }；投影与回传检查无关，不传）。
function step5Returns(g, n, returnText) {
  const keepName = fs.readdirSync(g.dir).find((f) => /^keep-list-.*\.json$/.test(f));
  const r = verify(
    fs.readFileSync(path.join(g.dir, "chunks", g.names[n]), "utf-8"),
    fs.readFileSync(path.join(g.dir, "translated-chunks", `translated-chunk-${nn2(n)}.md`), "utf-8"),
    {
      glossary: parseGlossary(fs.readFileSync(glossaryPathOf(g.dir), "utf-8")),
      registry: keepName ? loadRegistry(path.join(g.dir, keepName)) : null,
      returns: parseReturnLedger(returnText),
      chunkNn: n,
    }
  );
  assert.equal(r.passed, false, "Step 5 同参也应打回（否则下面的对照是空对空）");
  assert.ok(r.fails.every((f) => f.check === "return-merged" || f.check === "return-format"), `Step 5 同参下只有登记类 FAIL：${JSON.stringify(r.fails)}`);
  return r.fails.map((f) => [f.check, f.message]);
}

test("TB8-1 与 Step 5 同参：未归并的回传 → { scope: <chunk>, check: \"return-merged\" } 一条（不再另合成 verify 行），与 verify() 按 Step 5 入参跑出的 FAIL 逐条相同；补登记（glossary 行）→ 回传判已归并、整检 PASS", () => {
  const g = greenDir();
  try {
    assert.ok(!fs.existsSync(path.join(g.dir, "termbase")), "前置：夹具没有 termbase/");
    const text = "# 回传 02\nBeta workflow :: 贝塔工作流\n";
    writeReturn(g.dir, 2, text);
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    const EXPECT = [{ scope: 2, check: "return-merged", message: UNMERGED("Beta workflow", "贝塔工作流") }];
    assert.deepEqual(r.fails, EXPECT, failLines(r));
    assert.ok(!r.fails.some((f) => f.check === "verify"), "登记类 FAIL 逐条拆开——不再另有一条合成的 verify");
    assert.deepEqual(retFails(r).map((f) => [f.check, f.message]), step5Returns(g, 2, text), "与 Step 5 同参：check + message 逐条相同");
    assert.equal(r.exitCode, 3, "scope 是 chunk → 退出码照旧 3");
    assert.equal(r.radius, "scoped");
    assert.deepEqual(r.scopedChunks, [2]);
    assert.ok(reportOf(g.dir).includes(`- [return-merged]（半径：chunk 02）${EXPECT[0].message}`), "REPORT 的 FAIL 清单逐条列出");
    // 反例：补登记（glossary 行；译文含「贝塔工作流」→ R8-c 兑现）→ 已归并、整检 PASS；回传件仍在场
    fs.appendFileSync(glossaryPathOf(g.dir), "| Beta workflow | 贝塔工作流 | 语境 |\n", "utf-8");
    const fixed = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(fixed.fails, [], failLines(fixed));
    assert.equal(fixed.exitCode, 0);
  } finally {
    rmGreen(g);
  }
});

test("TB8-2 坏行 → { scope: <chunk>, check: \"return-format\" }，message 逐字同 Step 5；同一行改成注释（# 起头）或留空行 → 空台账零检查、整检 PASS", () => {
  const g = greenDir();
  try {
    const BAD = "Beta workflow 贝塔工作流（缺分隔符）";
    const text = `# 回传 02\n${BAD}\n`;
    writeReturn(g.dir, 2, text);
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    const EXPECT = [{ scope: 2, check: "return-format", message: `译者回传台账有解析不了的行：${BAD}——每行写成 \`English :: 译法\`（# 起头是注释）` }];
    assert.deepEqual(r.fails, EXPECT, failLines(r));
    assert.deepEqual(retFails(r).map((f) => [f.check, f.message]), step5Returns(g, 2, text), "与 Step 5 同参：check + message 逐条相同");
    assert.equal(r.exitCode, 3);
    // 反例：坏行注释掉 + 空行 → 不计
    writeReturn(g.dir, 2, `# 回传 02\n# ${BAD}\n\n`);
    const fixed = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(fixed.fails, [], failLines(fixed));
    assert.equal(fixed.exitCode, 0);
  } finally {
    rmGreen(g);
  }
});

// chunk 02 译文多写一处「命中比率」：术语表 hit rate → 命中比率 的 R8-c 兑现成立，回传「命中率」才是"与表不一致"而不是 term-fidelity
const C2_TRANS_HIT = C2_TRANS.replace("85% 命中率。", "85% 命中率（按命中比率口径）。");
const specHit = [DEFAULT_CHUNKS[0], { ...DEFAULT_CHUNKS[1], trans: C2_TRANS_HIT }, DEFAULT_CHUNKS[2]];

test("TB8-3 与表不一致 / 不在译文里两种回传 → 都是 { scope: <chunk>, check: \"return-merged\" }，message 按 why 逐字同 Step 5（先与表不一致、后不在译文里）；加别名 + 入表 → 两条都消、整检 PASS", () => {
  const g = greenDirWith(specHit);
  try {
    fs.appendFileSync(glossaryPathOf(g.dir), "| hit rate | 命中比率 | 语境 |\n", "utf-8");
    const text = "# 回传 02\nhit rate :: 命中率\nBeta workflow :: 贝塔流程\n";
    writeReturn(g.dir, 2, text);
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    const EXPECT = [
      { scope: 2, check: "return-merged", message: "译者回传与术语表不一致：「hit rate」已登记为「命中比率」，本 chunk 译「命中率」——改译文；或把「命中率」加为别名并复检其它 chunk" },
      { scope: 2, check: "return-merged", message: "译者回传的译法不在译文里：「Beta workflow」译「贝塔流程」——回传件是译文的台账，改了译文就同步改它" },
    ];
    assert.deepEqual(r.fails, EXPECT, failLines(r));
    assert.deepEqual(retFails(r).map((f) => [f.check, f.message]), step5Returns(g, 2, text), "与 Step 5 同参：check + message 逐条相同");
    assert.equal(r.exitCode, 3);
    // 反例：「命中率」加为别名、Beta workflow 入表、回传件同步成译文的写法 → 两条都判已归并
    fs.writeFileSync(glossaryPathOf(g.dir), `${fs.readFileSync(glossaryPathOf(g.dir), "utf-8").replace("| hit rate | 命中比率 | 语境 |", "| hit rate | 命中比率 / 命中率 | 语境 |")}| Beta workflow | 贝塔工作流 | 语境 |\n`, "utf-8");
    writeReturn(g.dir, 2, "# 回传 02\nhit rate :: 命中率\nBeta workflow :: 贝塔工作流\n");
    const fixed = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(fixed.fails, [], failLines(fixed));
    assert.equal(fixed.exitCode, 0);
  } finally {
    rmGreen(g);
  }
});

test("TB8-4 一个 chunk 5 条未归并 → fails 里 5 条 return-merged 逐条列出、不截断（没有「…」、没有合成的 verify 行、REPORT 5 行都在）；对照：同一个 chunk 5 条非登记类 FAIL 仍合成今天那一条 verify（列前 3 条 + …）", () => {
  const a = greenDir();
  try {
    const text = ["# 回传 02", "Beta workflow :: 贝塔工作流", "hit rate :: 命中率", "beta :: 贝塔工作流", "notes :: 引用", "Beta Notes :: 贝塔注记", ""].join("\n");
    writeReturn(a.dir, 2, text);
    const r = runGate(a.dir, { probeTruth: a.truthFile });
    assert.deepEqual(r.fails.map((f) => [f.scope, f.check]), Array.from({ length: 5 }, () => [2, "return-merged"]), failLines(r));
    assert.deepEqual(r.fails.map((f) => f.message), [UNMERGED("Beta workflow", "贝塔工作流"), UNMERGED("hit rate", "命中率"), UNMERGED("beta", "贝塔工作流"), UNMERGED("notes", "引用"), UNMERGED("Beta Notes", "贝塔注记")], failLines(r));
    assert.ok(!r.fails.some((f) => f.check === "verify"), "不另合成 verify 行");
    assert.ok(r.summary.includes("终检 FAIL（5 项"), r.summary);
    assert.deepEqual(retFails(r).map((f) => [f.check, f.message]), step5Returns(a, 2, text), "与 Step 5 同参：check + message 逐条相同");
    const rep = reportOf(a.dir);
    for (const f of r.fails) assert.ok(rep.includes(`- [return-merged]（半径：chunk 02）${f.message}`), `REPORT 逐条列出：${f.message}`);
    assert.equal(rep.split("- [return-merged]").length - 1, 5, "REPORT 的 FAIL 清单 5 行都在");
  } finally {
    rmGreen(a);
  }
  // 反例：5 条 term-fidelity（投影条目译名都未兑现）→ 仍是一条 verify、只列前 3 条
  const b = greenDir();
  try {
    fs.appendFileSync(glossaryPathOf(b.dir), "| Beta workflow | 贝塔流程甲 | 语境 |\n| hit rate | 命中比率乙 | 语境 |\n| Beta Notes | 贝塔注记丙 | 语境 |\n| 30 days | 三十天丁 | 语境 |\n| across | 横跨戊 | 语境 |\n", "utf-8");
    const r = runGate(b.dir, { probeTruth: b.truthFile });
    assert.deepEqual(r.fails.map((f) => [f.scope, f.check]), [[2, "verify"]], failLines(r));
    const m = r.fails[0].message;
    assert.ok(m.startsWith("chunk 02 机械校验重跑未过（5 项）：[term-fidelity] 术语兑现缺失（R8-c）：投影条目 Beta workflow → 「贝塔流程甲」未在译文出现；[term-fidelity] "), m);
    assert.equal(m.split("[term-fidelity]").length - 1, 3, `只列前 3 条：${m}`);
    assert.ok(m.endsWith(" …"), m);
    assert.ok(!m.includes("三十天丁") && !m.includes("横跨戊"), `第 4、5 条不列（今天的行为不变）：${m}`);
  } finally {
    rmGreen(b);
  }
});

test("TB8-5 只有登记类 FAIL → 摘要 / REPORT 结论 / pending.md 菜单都写「登记类：…不作废译文、不重审」：回传类单独（exit 3）、term-coverage 单独（radius 仍 global、exit 4 照旧）、两者并存；连续 FAIL ≥3 照旧转挂起", () => {
  // a. 回传类单独（scope 是 chunk）
  const a = greenDir();
  try {
    writeReturn(a.dir, 2, "Beta workflow :: 贝塔工作流\n");
    let r;
    for (let i = 0; i < 3; i++) r = runGate(a.dir, { probeTruth: a.truthFile }); // 第 3 次连续 FAIL → pending.md
    assert.equal(r.exitCode, 3);
    assert.ok(r.summary.includes(`半径：${REG_RADIUS}`), r.summary);
    assert.ok(!r.summary.includes("回退 Step 6/7"), r.summary);
    const rep = reportOf(a.dir);
    assert.ok(rep.includes(`半径分级（C-7）：${REG_RADIUS}`), rep.split("\n")[2]);
    assert.ok(!rep.includes("scoped 重做"), "不出 scoped 档的结论");
    const pending = pendingOf(a.dir);
    assert.ok(pending.includes(`按半径分级重走：${REG_RADIUS}）`), pending);
    assert.ok(!pending.includes("回退 Step 6/7"), pending);
    assert.ok(pending.includes("pending-user") && pending.includes("连续 FAIL"), "连续 FAIL 计数照旧");
  } finally {
    rmGreen(a);
  }
  // b. term-coverage 单独（scope 是 global，但同属登记类）
  const b = greenDirWith(specWombat());
  try {
    let r;
    for (let i = 0; i < 3; i++) r = runGate(b.dir, { probeTruth: b.truthFile });
    assert.deepEqual(r.fails, [WOMBAT_FAIL], failLines(r));
    assert.equal(r.exitCode, 4, "退出码照旧");
    assert.equal(r.radius, "global", "radius 字段照旧");
    assert.ok(r.summary.includes(`半径：${REG_RADIUS}`), r.summary);
    assert.ok(!r.summary.includes("全局作废重走"), r.summary);
    const rep = reportOf(b.dir);
    assert.ok(rep.includes(`半径分级（C-7）：${REG_RADIUS}`), rep.split("\n")[2]);
    assert.ok(!rep.includes("全局性根因"), "不出 global 档的结论");
    const pending = pendingOf(b.dir);
    assert.ok(pending.includes(`按半径分级重走：${REG_RADIUS}）`), pending);
    assert.ok(!pending.includes("全局阶段作废重走"), pending);
  } finally {
    rmGreen(b);
  }
  // c. 两者并存——fails 全是登记类检查，仍走这一档
  const c = greenDirWith(specWombat());
  try {
    writeReturn(c.dir, 3, "Wombat :: 袋熊\n");
    const r = runGate(c.dir, { probeTruth: c.truthFile });
    // 顺序 = 终检各段的先后：第 2 段（逐 chunk 回传）在 2.5 段（term-coverage）之前
    assert.deepEqual(r.fails, [{ scope: 3, check: "return-merged", message: UNMERGED("Wombat", "袋熊") }, WOMBAT_FAIL], failLines(r));
    assert.equal(r.exitCode, 4);
    assert.ok(r.summary.includes(`半径：${REG_RADIUS}`), r.summary);
    assert.ok(!r.summary.includes("全局作废重走"), r.summary);
    assert.ok(reportOf(c.dir).includes(`半径分级（C-7）：${REG_RADIUS}`));
  } finally {
    rmGreen(c);
  }
});

test("TB8-6 混有其它 FAIL 时照旧（两档文案与判法不动）：回传 FAIL + 缺报告 → scoped 原文（chunk 02, 03 回退 Step 6/7 + 接缝复查 + pm-review 增量补读），三处都不出「登记类」；term-coverage + 缺冷读 → 全局作废重走", () => {
  const a = greenDir();
  try {
    writeReturn(a.dir, 2, "Beta workflow :: 贝塔工作流\n");
    fs.rmSync(path.join(a.dir, "reviews", "review-accuracy-chunk-03.md"));
    let r;
    for (let i = 0; i < 3; i++) r = runGate(a.dir, { probeTruth: a.truthFile });
    assert.deepEqual(r.fails.map((f) => [f.scope, f.check]), [[2, "return-merged"], [3, "completeness"]], failLines(r));
    assert.equal(r.exitCode, 3);
    assert.equal(r.radius, "scoped");
    assert.deepEqual(r.scopedChunks, [2, 3]);
    assert.ok(r.summary.includes("半径：scoped chunk 02, 03 回退 Step 6/7 + 接缝复查 + pm-review 增量补读"), r.summary);
    assert.ok(!r.summary.includes("登记类"), r.summary);
    const rep = reportOf(a.dir);
    assert.ok(rep.includes("根因限单 chunk 集（02, 03）——scoped 重做：该 chunk 回退 Step 6/7 + 接缝复查 + pm-review 增量补读"), rep.split("\n")[2]);
    assert.ok(!rep.includes("登记类："), "不出登记类档的结论");
    const pending = pendingOf(a.dir);
    assert.ok(pending.includes("scoped chunk 02,03 回退 Step 6/7"), pending);
    assert.ok(!pending.includes("登记类："), pending);
  } finally {
    rmGreen(a);
  }
  const b = greenDirWith(specWombat());
  try {
    fs.rmSync(path.join(b.dir, "cold-read-fintest.md"));
    const r = runGate(b.dir, { probeTruth: b.truthFile });
    assert.deepEqual(r.fails.map((f) => [f.scope, f.check]), [["global", "term-coverage"], ["global", "g4"]], failLines(r));
    assert.equal(r.exitCode, 4);
    assert.equal(r.radius, "global");
    assert.ok(r.summary.includes("半径：全局作废重走"), r.summary);
    assert.ok(!r.summary.includes("登记类"), r.summary);
    const rep = reportOf(b.dir);
    assert.ok(rep.includes("半径分级（C-7）：全局性根因——全局阶段作废重走"), rep.split("\n")[2]);
    assert.ok(!rep.includes("登记类："), "不出登记类档的结论");
  } finally {
    rmGreen(b);
  }
});

test("TB8-7 2.5 段传 returns：回传过的英文落在 ignored（带理由）→ 回传判已归并、不出「ignored 非候选」WARN、整检 PASS；对照：删掉回传件 → 同一份登记表出「ignored 非候选：Beta workflow」（WARN 仍在、判定不受影响）", () => {
  const keep = { keep: [], properNouns: [], abbreviations: [], scoped: {}, ignored: [{ term: "Beta workflow", reason: "全文统一译作贝塔工作流，不进术语表（夹具）" }] };
  const a = greenDir();
  try {
    writeKeep(a.dir, keep);
    writeReturn(a.dir, 2, "Beta workflow :: 贝塔工作流\n");
    const r = runGate(a.dir, { probeTruth: a.truthFile });
    assert.deepEqual(r.fails, [], failLines(r));
    assert.equal(r.exitCode, 0);
    assert.ok(!r.warns.includes("ignored 非候选：Beta workflow"), `回传过的英文不报非候选：${JSON.stringify(r.warns)}`);
    assert.ok(!reportOf(a.dir).includes("ignored 非候选：Beta workflow"), "REPORT 的遗留 WARN 也没有该行");
  } finally {
    rmGreen(a);
  }
  const b = greenDir();
  try {
    writeKeep(b.dir, keep);
    assert.ok(!fs.existsSync(path.join(b.dir, "termbase")), "前置：没有回传件");
    const r = runGate(b.dir, { probeTruth: b.truthFile });
    assert.deepEqual(r.fails, [], failLines(r));
    assert.equal(r.exitCode, 0, "WARN 不拦交付");
    assert.ok(r.warns.includes("ignored 非候选：Beta workflow"), `对照：没有回传件时该 WARN 照出——${JSON.stringify(r.warns)}`);
  } finally {
    rmGreen(b);
  }
});

test("TB8-8 回传件缺失 / 空文件 / 只有注释与空白 → 按空台账、不抛、零 return-* FAIL、整检 PASS；同一路径写入一条未归并 → 被判（证明不是没读）", () => {
  const a = greenDir();
  try {
    assert.ok(!fs.existsSync(path.join(a.dir, "termbase")), "前置：夹具没有 termbase/");
    let r;
    assert.doesNotThrow(() => {
      r = runGate(a.dir, { probeTruth: a.truthFile });
    });
    assert.deepEqual(r.fails, [], failLines(r));
    assert.equal(r.exitCode, 0);
    assert.ok(!r.warns.some((w) => w.includes("回传件")), JSON.stringify(r.warns));
  } finally {
    rmGreen(a);
  }
  const b = greenDir();
  try {
    writeReturn(b.dir, 2, "");
    writeReturn(b.dir, 3, "# 只有注释\n\n   \n");
    let r;
    assert.doesNotThrow(() => {
      r = runGate(b.dir, { probeTruth: b.truthFile });
    });
    assert.deepEqual(r.fails, [], failLines(r));
    assert.equal(r.exitCode, 0);
    assert.ok(!r.warns.some((w) => w.includes("回传件")), JSON.stringify(r.warns));
  } finally {
    rmGreen(b);
  }
  // 反例：同一路径（termbase/return-chunk-02.md）写入一条 → 判
  const c = greenDir();
  try {
    writeReturn(c.dir, 2, "");
    writeReturn(c.dir, 3, "# 只有注释\n");
    writeReturn(c.dir, 2, "Beta workflow :: 贝塔工作流\n");
    const r = runGate(c.dir, { probeTruth: c.truthFile });
    assert.deepEqual(r.fails.map((f) => [f.scope, f.check]), [[2, "return-merged"]], failLines(r));
    assert.equal(r.exitCode, 3);
  } finally {
    rmGreen(c);
  }
});

const STRAY_WARN = (file, why) => `回传件 termbase/${file} 不合规（${why}）——终检没有按它判，改名或删除`;

test("TB8-9 不合规的回传件 → 只 WARN 不 FAIL：命名不是两位补零（return-chunk-2.md，里面有未归并条目也不判）、NN 不在 manifest（return-chunk-09.md）、chunk 还没有译文（return-chunk-03.md）；合规命名与候选件 candidates-* 不出这条 WARN", () => {
  const a = greenDir();
  try {
    fs.mkdirSync(path.join(a.dir, "termbase"), { recursive: true });
    fs.writeFileSync(path.join(a.dir, "termbase", "return-chunk-2.md"), "Beta workflow :: 贝塔工作流\n", "utf-8");
    fs.writeFileSync(path.join(a.dir, "termbase", "return-chunk-09.md"), "Zebra :: 斑马\n", "utf-8");
    let r;
    assert.doesNotThrow(() => {
      r = runGate(a.dir, { probeTruth: a.truthFile });
    });
    assert.deepEqual(r.fails, [], failLines(r));
    assert.equal(r.exitCode, 0, "WARN 不拦交付");
    // 顺序 = scanWorkdir 的文件名序（确定输出）：return-chunk-0… 排在 return-chunk-2… 之前
    const EXPECT = [STRAY_WARN("return-chunk-09.md", "NN 不在 manifest 里"), STRAY_WARN("return-chunk-2.md", "命名不是 return-chunk-<NN>.md 的两位补零规范形")];
    assert.deepEqual(r.warns.filter((w) => w.includes("不合规")), EXPECT, JSON.stringify(r.warns));
    for (const w of EXPECT) assert.ok(reportOf(a.dir).includes(`- ${w}`), `REPORT 的遗留 WARN 带该行：${w}`);
  } finally {
    rmGreen(a);
  }
  const b = greenDir();
  try {
    writeReturn(b.dir, 3, "Gamma :: 伽马\n");
    fs.rmSync(path.join(b.dir, "translated-chunks", "translated-chunk-03.md"));
    let r;
    assert.doesNotThrow(() => {
      r = runGate(b.dir, { probeTruth: b.truthFile });
    });
    assert.deepEqual(r.warns.filter((w) => w.includes("不合规")), [STRAY_WARN("return-chunk-03.md", "该 chunk 还没有译文")], JSON.stringify(r.warns));
  } finally {
    rmGreen(b);
  }
  // 反例：合规命名的照判、候选件不算回传件
  const c = greenDir();
  try {
    writeReturn(c.dir, 2, "Beta workflow :: 贝塔工作流\n");
    fs.writeFileSync(path.join(c.dir, "termbase", "candidates-fintest.md"), "# 候选件（termbase/ 的另一合法住户）\n", "utf-8");
    const r = runGate(c.dir, { probeTruth: c.truthFile });
    assert.ok(!r.warns.some((w) => w.includes("不合规")), JSON.stringify(r.warns));
    assert.deepEqual(r.fails.map((f) => [f.scope, f.check]), [[2, "return-merged"]], failLines(r));
  } finally {
    rmGreen(c);
  }
});

test("TB8-10 keep-list JSON 解析失败 → 回传不下判定（登记表未知，同 2.5 段）：关于登记表的只有既有的 params 一条、没有 return-merged；换成合法空表 → 同一回传按未归并报", () => {
  const g = greenDir();
  try {
    writeReturn(g.dir, 2, "Beta workflow :: 贝塔工作流\n");
    fs.writeFileSync(keepPathOf(g.dir), "{ keep: [", "utf-8");
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(r.fails.map((f) => [f.scope, f.check]), [["global", "params"]], failLines(r));
    assert.equal(r.exitCode, 4);
    assert.ok(!r.summary.includes("登记类"), "params 不是登记类检查——仍按全局档");
    writeKeep(g.dir, {});
    const fixed = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(fixed.fails.map((f) => [f.scope, f.check]), [[2, "return-merged"]], failLines(fixed));
    assert.equal(fixed.exitCode, 3);
  } finally {
    rmGreen(g);
  }
});

// ---------- CLI 冒烟（守卫真实性：Windows pathname 坑曾使入口静默空转、退出码 0） ----------

test("CLI：真实执行——FAIL 目录退出码 4 + REPORT 落盘 + stdout 清单", () => {
  const { dir, truthFile } = greenDir();
  try {
    fs.rmSync(path.join(dir, "cold-read-fintest.md"));
    const r = spawnSync(process.execPath, [SCRIPT, dir, "--probe-truth", truthFile], { encoding: "utf-8" });
    assert.equal(r.status, 4, r.stdout + r.stderr);
    assert.ok(r.stdout.includes("终检 FAIL"), "CLI 应输出 FAIL 结论");
    assert.ok(r.stdout.includes("g4"), "stdout 含 FAIL 清单");
    assert.ok(fs.existsSync(path.join(dir, "REPORT.md")), "REPORT 由 CLI 落盘");
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- TD2：终检接入 keep-list-scoped（S27；TC-D-02） ----------
// 标题末尾的【改前红】/【改前绿·钉子】= 对改前的树（86fac2d）实跑的颜色。改前红的用例只放"改前必须红"的断言；对照单独成条、标钉子。
// 夹具：默认 3 chunk 规格 + keep-list-fintest.json（scoped 带死键 Universal；三列表为空——第 4 / 4.5 项不参与，FAIL 只来自新检查）。
// 第三档文案在 fails 里含 keep-list-scoped 时追加的半句（S27；REG_RADIUS 常量原文不动——TB8-5 钉着整句与紧跟的「）」）。
const TD2_HALF = "；keep-list-scoped 类改表之后，报过的 chunk 重跑一次 Step 5（记录的 passed: false 要刷新）";
const TD2_SC_MSG = (keys) => `keep-list 的 scoped 键不在三列表里，从不被检查：${keys}——补进 keep / properNouns / abbreviations，或删掉这个键`;
const TD2_DEAD_KEEP = { keep: [], properNouns: [], abbreviations: [], scoped: { Universal: [1] }, ignored: [] };

test("TD2-F1 【改前红】④ 终检：keep-list 的 scoped 死键 → verify() 的 keep-list-scoped 按原 check 名逐条 push（scope = 死键 scope 列出的 chunk，不并进合成的 verify 行）、message 逐字同 Step 5；只有登记类 FAIL → 第三档文案 + 半句（摘要 / REPORT 结论 / 连续 3 次后的 pending.md 菜单），退出码 3、radius 仍 scoped", () => {
  const g = greenDir();
  try {
    writeKeep(g.dir, TD2_DEAD_KEEP);
    let r;
    for (let i = 0; i < 3; i++) r = runGate(g.dir, { probeTruth: g.truthFile }); // 第 3 次连续 FAIL → pending.md
    const EXPECT = [{ scope: 1, check: "keep-list-scoped", message: TD2_SC_MSG("Universal") }];
    assert.deepEqual(r.fails, EXPECT, failLines(r));
    assert.ok(!r.fails.some((f) => f.check === "verify"), "登记类 FAIL 逐条拆开——不并进合成的 verify 行");
    // 与 Step 5 同参：verify() 带同一份登记表与 chunk 号，FAIL 逐条相同
    const step5 = verify(
      fs.readFileSync(path.join(g.dir, "chunks", g.names[1]), "utf-8"),
      fs.readFileSync(path.join(g.dir, "translated-chunks", "translated-chunk-01.md"), "utf-8"),
      { keepList: loadRegistry(keepPathOf(g.dir)), chunkNn: 1 }
    );
    assert.deepEqual(step5.fails, [{ check: "keep-list-scoped", message: TD2_SC_MSG("Universal"), detail: ["Universal"] }], JSON.stringify(step5.fails));
    assert.equal(r.exitCode, 3, "scope 是 chunk → 退出码照旧 3");
    assert.equal(r.radius, "scoped");
    assert.deepEqual(r.scopedChunks, [1]);
    assert.ok(r.summary.includes(`半径：${REG_RADIUS}${TD2_HALF}`), r.summary);
    assert.ok(!r.summary.includes("回退 Step 6/7"), r.summary);
    const rep = reportOf(g.dir);
    assert.ok(rep.includes(`半径分级（C-7）：${REG_RADIUS}${TD2_HALF}`), rep.split("\n")[2]);
    assert.ok(rep.includes(`- [keep-list-scoped]（半径：chunk 01）${TD2_SC_MSG("Universal")}`), "REPORT 的 FAIL 清单逐条列出");
    assert.ok(!rep.includes("scoped 重做"), "不出 scoped 档的结论");
    const pending = pendingOf(g.dir);
    assert.ok(pending.includes(`按半径分级重走：${REG_RADIUS}${TD2_HALF}）`), pending);
    assert.ok(pending.includes("pending-user") && pending.includes("连续 FAIL"), "连续 FAIL 计数照旧");
  } finally {
    rmGreen(g);
  }
});

test("TD2-F2 【改前红】④ 终检：死键限定 scope [2] → 只报在 chunk 02（chunk 01 不报）；与回传类 FAIL 并存 → 都按原 check 名逐条 push（按 chunk 序：chunk 01 的 keep-list-scoped、chunk 02 的 return-merged），没有合成的 verify 行；fails 全是登记类 → 第三档文案 + 半句、退出码 3", () => {
  const g = greenDir();
  try {
    writeKeep(g.dir, { ...TD2_DEAD_KEEP, scoped: { Universal: [2] } });
    writeReturn(g.dir, 2, "Beta workflow :: 贝塔工作流\n");
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(r.fails, [{ scope: 2, check: "keep-list-scoped", message: TD2_SC_MSG("Universal") }, { scope: 2, check: "return-merged", message: UNMERGED("Beta workflow", "贝塔工作流") }], failLines(r));
    assert.ok(!r.fails.some((f) => f.check === "verify"));
    assert.equal(r.exitCode, 3);
    assert.deepEqual(r.scopedChunks, [2]);
    assert.ok(r.summary.includes(`半径：${REG_RADIUS}${TD2_HALF}`), r.summary);
  } finally {
    rmGreen(g);
  }
});

test("TD2-F3 【改前绿·钉子】④ 终检对照：死键补进三列表 → 不报、整检 PASS（exit 0）；回传类单独 FAIL 时第三档文案不带半句（半句只在 fails 含 keep-list-scoped 时出现）；keep-list-scoped 混有非登记类 FAIL（缺报告）→ 照旧 scoped 档、不出「登记类」", () => {
  // a. 键在三列表里 → 不是死键；整检 PASS
  const a = greenDir();
  try {
    writeKeep(a.dir, { keep: ["system"], properNouns: [], abbreviations: [], scoped: { system: [1] }, ignored: [] });
    const r = runGate(a.dir, { probeTruth: a.truthFile });
    assert.deepEqual(r.fails, [], failLines(r));
    assert.equal(r.exitCode, 0);
  } finally {
    rmGreen(a);
  }
  // b. 回传类单独：第三档原文、不带半句
  const b = greenDir();
  try {
    writeReturn(b.dir, 2, "Beta workflow :: 贝塔工作流\n");
    const r = runGate(b.dir, { probeTruth: b.truthFile });
    assert.ok(r.summary.includes(`半径：${REG_RADIUS}`), r.summary);
    assert.ok(!r.summary.includes("keep-list-scoped"), r.summary);
    assert.ok(!reportOf(b.dir).includes("keep-list-scoped 类"), "REPORT 结论不带半句");
  } finally {
    rmGreen(b);
  }
  // c. 混有非登记类 FAIL → 两档文案不动
  const c = greenDir();
  try {
    writeKeep(c.dir, TD2_DEAD_KEEP);
    fs.rmSync(path.join(c.dir, "reviews", "review-accuracy-chunk-03.md"));
    const r = runGate(c.dir, { probeTruth: c.truthFile });
    assert.ok(r.fails.some((f) => f.check === "completeness" && f.scope === 3), failLines(r));
    assert.equal(r.exitCode, 3);
    assert.ok(r.summary.includes("回退 Step 6/7 + 接缝复查 + pm-review 增量补读"), r.summary);
    assert.ok(!r.summary.includes("登记类"), r.summary);
    assert.ok(!reportOf(c.dir).includes("登记类："), "REPORT 不出登记类档的结论");
  } finally {
    rmGreen(c);
  }
});

// ---------- TD4：真实运行报上来的三处（S29；TC-D-05） ----------
// 标题末尾的【改前红】/【改前绿·钉子】= 对改前的树（fbec84a）实跑的颜色。改前红的用例只放"改前必须红"的断言；对照单独成条、标钉子。
// 夹具：默认 3 chunk 规格。改写精选表时保留默认那条（chunk 01 译文里有它的括注，R23 / G3 照旧兑现）；含括号的左值用译文原文里都没有的串
// ——R23 / G3 不会被它们牵动，FAIL 只来自新检查。
const TD4_SP_PATH = (dir) => path.join(dir, "special-phrases-fintest.md");
const TD4_FOX = "the quick brown fox :: 敏捷的棕色狐狸\n";
const TD4_PAREN_HALF = "the zebra (quux)"; // 半角括号
const TD4_PAREN_FULL = "a jaguar（quux）"; // 全角括号
const TD4_SP_TAIL = "——括注对账只认括号内的整段，左值带括号的那条永远兑现不了；改成不带括号的左值，括号里的释义当正文翻译";
const TD4_SP_MSG = (lefts) => `精选表左值含括号：${lefts}${TD4_SP_TAIL}`;
// 改 pm-review 的某一行（夹具原文 → 给定文本；替换不到即夹具自证失败）
const TD4_PM_PATH = (dir) => path.join(dir, "pm-review-fintest.md");
const TD4_PM_TITLE = "## 步骤合规表";
const TD4_ACC_LINE = "- 准确性（accuracy）：✅ 全覆盖，无阻断发现";
const TD4_READ_LINE = "- 可读性（readability）：✅ 断句合理";
const TD4_C3_LINE = `- chunk 03@${sha12(C3_TRANS)}: 选样结论：术语处理一致、数字无误、接缝自然，可放行。`;
// 改写 chunk 03 那一行时锚照带（S46：行上没有锚终检会另报 R15——那些用例断言的是恰一条 g4）
const TD4_C3 = (concl) => `- chunk 03@${sha12(C3_TRANS)}: ${concl}`;
const TD4_SKIPPED_MSG = (cn) => `pm-review 质量维度「${cn}」标 SKIPPED（质量维度不存在 SKIPPED 合法标记——FR-7）`;
const td4Pm = (dir, from, to) => {
  const p = TD4_PM_PATH(dir);
  const text = fs.readFileSync(p, "utf-8");
  assert.ok(text.includes(from), `夹具自证：pm-review 应含「${from}」`);
  fs.writeFileSync(p, text.replace(from, to), "utf-8");
};

test("TD4-F1 【改前红】① 精选表左值含括号（半角、全角各一条，混在正常条目里）→ 恰一条 { scope: \"global\", check: \"special-phrases-form\" }，message 逐字并列出全部这样的左值（表序、「、」连接）；R23 / G3 对正常条目的判定照旧（没有 annotation / r23 FAIL），exit 4", () => {
  const g = greenDir();
  try {
    assert.ok(![C1_ORIG, C2_ORIG, C3_ORIG].some((o) => o.includes(TD4_PAREN_HALF) || o.includes(TD4_PAREN_FULL)), "夹具自证：含括号的左值不出现在任何 chunk 原文里");
    fs.writeFileSync(TD4_SP_PATH(g.dir), `# 精选表\n${TD4_FOX}${TD4_PAREN_HALF} :: 斑马\n${TD4_PAREN_FULL} :: 美洲豹\n`, "utf-8");
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(r.fails, [{ scope: "global", check: "special-phrases-form", message: TD4_SP_MSG(`${TD4_PAREN_HALF}、${TD4_PAREN_FULL}`) }], failLines(r));
    assert.equal(r.exitCode, 4, "global → 退出码 4");
    assert.ok(!r.fails.some((f) => f.check === "annotation" || f.check === "r23"), "R23 / G3 对正常条目照旧兑现");
    assert.ok(reportOf(g.dir).includes(`- [special-phrases-form]（半径：全局）${TD4_SP_MSG(`${TD4_PAREN_HALF}、${TD4_PAREN_FULL}`)}`), "REPORT 的 FAIL 清单带该行");
  } finally {
    rmGreen(g);
  }
});

test("TD4-F2 【改前绿·钉子】① 对照：不带括号的精选表 → 不报 special-phrases-form、整检照旧 PASS（exit 0）；没有精选表文件 → 也不报（括注失去依据的 G3「未裁定」照旧，是既有行为）", () => {
  // a. 默认夹具（左值不带括号）
  const a = greenDir();
  try {
    const r = runGate(a.dir, { probeTruth: a.truthFile });
    assert.deepEqual(r.fails, [], failLines(r));
    assert.equal(r.exitCode, 0);
    assert.equal(r.passed, true);
  } finally {
    rmGreen(a);
  }
  // b. 删掉精选表
  const b = greenDir();
  try {
    fs.rmSync(TD4_SP_PATH(b.dir));
    const r = runGate(b.dir, { probeTruth: b.truthFile });
    assert.ok(!r.fails.some((f) => f.check === "special-phrases-form"), failLines(r));
    assert.ok(r.fails.some((f) => f.check === "annotation" && f.message.includes("the quick brown fox")), "既有行为：括注依据随文件消失 → G3 报未裁定（证明文件确实没了）");
  } finally {
    rmGreen(b);
  }
});

test("TD4-F3 【改前红】① 登记类：只有 special-phrases-form FAIL 时，摘要 / REPORT 结论 / 连续 3 次后的 pending.md 菜单都写第三档「登记类：…不作废译文、不重审」（不带 keep-list-scoped 的半句），radius 仍 global、退出码照旧 4；混有其它 FAIL（缺冷读 / 缺报告）→ 照旧全局档文案（它的 scope 是 global，scoped 档对含它的混合不可达）、不出「登记类」", () => {
  // a. 单独：第 3 次连续 FAIL → pending.md
  const a = greenDir();
  try {
    fs.writeFileSync(TD4_SP_PATH(a.dir), `# 精选表\n${TD4_FOX}${TD4_PAREN_HALF} :: 斑马\n`, "utf-8");
    let r;
    for (let i = 0; i < 3; i++) r = runGate(a.dir, { probeTruth: a.truthFile }); // 第 3 次连续 FAIL → pending.md
    assert.deepEqual(r.fails, [{ scope: "global", check: "special-phrases-form", message: TD4_SP_MSG(TD4_PAREN_HALF) }], failLines(r));
    assert.equal(r.exitCode, 4, "退出码照旧（scope 是 global）");
    assert.equal(r.radius, "global", "radius 字段照旧");
    assert.ok(r.summary.includes(`半径：${REG_RADIUS}`), r.summary);
    assert.ok(!r.summary.includes("全局作废重走"), r.summary);
    assert.ok(!r.summary.includes("keep-list-scoped"), "不带半句");
    const rep = reportOf(a.dir);
    assert.ok(rep.includes(`半径分级（C-7）：${REG_RADIUS}`), rep.split("\n")[2]);
    assert.ok(!rep.includes("全局性根因"), "不出 global 档的结论");
    assert.ok(rep.includes(`- [special-phrases-form]（半径：全局）${TD4_SP_MSG(TD4_PAREN_HALF)}`), "REPORT 的 FAIL 清单带该行");
    const pending = pendingOf(a.dir);
    assert.ok(pending.includes(`按半径分级重走：${REG_RADIUS}）`), pending);
    assert.ok(!pending.includes("全局阶段作废重走"), pending);
    assert.ok(pending.includes("pending-user") && pending.includes("连续 FAIL"), "连续 FAIL 计数照旧");
  } finally {
    rmGreen(a);
  }
  // b. 混有缺冷读（global）
  const b = greenDir();
  try {
    fs.writeFileSync(TD4_SP_PATH(b.dir), `# 精选表\n${TD4_FOX}${TD4_PAREN_HALF} :: 斑马\n`, "utf-8");
    fs.rmSync(path.join(b.dir, "cold-read-fintest.md"));
    const r = runGate(b.dir, { probeTruth: b.truthFile });
    assert.deepEqual(r.fails.map((f) => [f.scope, f.check]), [["global", "special-phrases-form"], ["global", "g4"]], failLines(r));
    assert.equal(r.exitCode, 4);
    assert.ok(r.summary.includes("半径：全局作废重走"), r.summary);
    assert.ok(!r.summary.includes("登记类"), r.summary);
    assert.ok(reportOf(b.dir).includes("半径分级（C-7）：全局性根因——全局阶段作废重走"), "REPORT 不出登记类档的结论");
  } finally {
    rmGreen(b);
  }
  // c. 混有缺报告（scoped chunk 03；终检各段的先后：第 4 段完备性在第 6 段之前）——special-phrases-form 的 scope 是 global，
  //    混进去半径就是全局（退出码 4、「全局作废重走」）；scoped 档的文案对含它的混合不可达
  const c = greenDir();
  try {
    fs.writeFileSync(TD4_SP_PATH(c.dir), `# 精选表\n${TD4_FOX}${TD4_PAREN_HALF} :: 斑马\n`, "utf-8");
    fs.rmSync(path.join(c.dir, "reviews", "review-accuracy-chunk-03.md"));
    const r = runGate(c.dir, { probeTruth: c.truthFile });
    assert.deepEqual(r.fails.map((f) => [f.scope, f.check]), [[3, "completeness"], ["global", "special-phrases-form"]], failLines(r));
    assert.equal(r.exitCode, 4, "含 global 的 FAIL → 退出码 4（scoped 的 3 不可达）");
    assert.equal(r.radius, "global");
    assert.ok(r.summary.includes("半径：全局作废重走"), r.summary);
    assert.ok(!r.summary.includes("登记类"), r.summary);
    assert.ok(!reportOf(c.dir).includes("登记类："), "REPORT 不出登记类档的结论");
  } finally {
    rmGreen(c);
  }
});

test("TD4-F4 【改前绿·钉子】③ G4 正例照报、文案不变：表格行里的 SKIPPED / **SKIPPED** / 跳过 / SKIPPED（时间不足）/ 状态：SKIPPED，非表格行 - 准确性：SKIPPED（时间不足）、**可读性**：跳过，选样结论 跳过：时间不足——各恰一条 g4、message 逐字", () => {
  const dimCase = (label, from, to, cn) => {
    const g = greenDir();
    try {
      td4Pm(g.dir, from, to);
      const r = runGate(g.dir, { probeTruth: g.truthFile });
      assert.deepEqual(r.fails, [{ scope: "global", check: "g4", message: TD4_SKIPPED_MSG(cn) }], `${label}：${failLines(r)}`);
      assert.equal(r.exitCode, 4, label);
    } finally {
      rmGreen(g);
    }
  };
  for (const [label, cell] of [["SKIPPED", "SKIPPED"], ["**SKIPPED**", "**SKIPPED**"], ["跳过", "跳过"], ["SKIPPED（时间不足）", "SKIPPED（时间不足）"], ["状态：SKIPPED", "状态：SKIPPED"]]) {
    dimCase(`表格行 ${label}`, TD4_ACC_LINE, `| 准确性 | ${cell} |`, "准确性");
  }
  dimCase("非表格行 - 准确性：SKIPPED（时间不足）", TD4_ACC_LINE, "- 准确性：SKIPPED（时间不足）", "准确性");
  dimCase("非表格行 **可读性**：跳过", TD4_READ_LINE, "**可读性**：跳过", "可读性");
  // 选样结论以「跳过」起头
  const g = greenDir();
  try {
    td4Pm(g.dir, TD4_C3_LINE, TD4_C3("跳过：时间不足"));
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    assert.deepEqual(r.fails, [{ scope: "global", check: "g4", message: "pm-review 选样 chunk 03 无实质结论：跳过：时间不足" }], failLines(r));
  } finally {
    rmGreen(g);
  }
});

test("TD4-F5 【改前红】③ G4 反例不报：表格行 DONE / 无 SKIPPED / 未跳过 / 跳过率 0%，非表格行 - 准确性维度全部完成，没有跳过任何一节，选样结论 抽查 3 节，无发现。/ 抽查 3 节，没有跳过。——都不出 g4、整检 PASS（exit 0）；节标题「## 质量五维（无 SKIPPED，全部 DONE，含修复轮数）」不匹配任何维度正则、本来就不判（随每个子例一起换上，夹具贴着实跑的形态）", () => {
  const TITLE = "## 质量五维（无 SKIPPED，全部 DONE，含修复轮数）";
  const clean = (label, edits) => {
    const g = greenDir();
    try {
      td4Pm(g.dir, TD4_PM_TITLE, TITLE);
      for (const [from, to] of edits) td4Pm(g.dir, from, to);
      const r = runGate(g.dir, { probeTruth: g.truthFile });
      assert.deepEqual(r.fails, [], `${label}：${failLines(r)}`);
      assert.equal(r.exitCode, 0, label);
    } finally {
      rmGreen(g);
    }
  };
  clean("只有节标题", []);
  for (const cell of ["DONE", "无 SKIPPED", "未跳过", "跳过率 0%"]) clean(`表格行 ${cell}`, [[TD4_ACC_LINE, `| 准确性 | ${cell} |`]]);
  clean("非表格行 - 准确性维度全部完成，没有跳过任何一节", [[TD4_ACC_LINE, "- 准确性维度全部完成，没有跳过任何一节"]]);
  clean("结论 抽查 3 节，无发现。", [[TD4_C3_LINE, TD4_C3("抽查 3 节，无发现。")]]);
  clean("结论 抽查 3 节，没有跳过。", [[TD4_C3_LINE, TD4_C3("抽查 3 节，没有跳过。")]]);
});

// ---------- TD6：G3 括注对账去掉机械类括注（S31；TC-D-06）——终检第 6 段 ----------
// 标题末尾的【改前红】/【改前绿·钉子】= 对改前的树（5310476）实跑的颜色。改前红的用例只放"改前必须红"的断言；对照单独成条、标钉子。
// 夹具：TA8 的 7 chunk 规格，只替换 chunk 03（正文追加一句英文、译文追加一句中文、台账按行写）；其余 chunk 是默认 / 普通小节，FAIL 只来自第 6 段。
// 原文里带 scheme 的 URL 译文里都原样带着（verify 第 3 项：原文每个 URL 须在译文原样出现——与本卡无关）；原文里的 URL 后面留空格，
// 不贴英文句号（verify 的 URL 正则不排除 ASCII 句点，贴上会把句点算进 URL、与译文里的对不上——同样是既有行为，不在这里碰）。
// 要单独看"缺失 / 未裁定"的子例里，另放一组两头都有的真术语括注 «agent»，免得译文括注为空、带出空洞合规那一条。
const TD6_URL = "https://example.com/x";
const td6C3 = ({ en, cn, keep = [] }) => ({
  ...DEFAULT_CHUNKS[2],
  orig: en == null ? C3_ORIG : `${C3_ORIG}${en}\n`,
  trans: cn == null ? C3_TRANS : C3_TRANS.replace("已验证两次。", `已验证两次。${cn}`),
  ledger: `# 台账 03\n${keep.length ? `${keep.map((k) => `- «${k}» → 保留`).join("\n")}\n` : "（本 chunk 无 » 标记）\n"}`,
});
// 跑一遍终检；sp 给了就追加进精选表（默认那条保留——chunk 01 译文里有它的括注，R23 / G3 照旧兑现）
const td6Run = (c3, sp) => {
  const g = greenDirWith(spec7({ c3 }));
  try {
    if (sp != null) fs.writeFileSync(TD4_SP_PATH(g.dir), `# 精选表\n${TD4_FOX}${sp}`, "utf-8");
    return runGate(g.dir, { probeTruth: g.truthFile });
  } finally {
    rmGreen(g);
  }
};
const TD6_MISSING = (s) => ({ scope: 3, check: "annotation", message: `chunk 03 括注缺失：${s}（台账保留/R23 必兑现）` });
const TD6_EXTRA = (s) => ({ scope: 3, check: "annotation", message: `chunk 03 未裁定直接括注：${s}（阶段A 硬禁止——须走 «» 裁定或 R23 精选表）` });
const TD6_HOLLOW = { scope: 3, check: "annotation", message: "chunk 03 译文括注为空但应兑现集合非空（1 条）——空洞合规（G3：空集对非空台账即 FAIL）" };

test("TD6-T1 【改前红】isMechanicalAnnotation 的类边界（直接调；判据同括注重复的 isExemptAnnotation）：认带 scheme 的 URL（https / http）、文件路径（chunks/03.md、.claude/settings.json）、裸域名（airstreet.com/event）；不认 Node.js（产品名，主干混合大小写）、the quick brown fox、Claude.md、空串 / null / undefined", async () => {
  // 函数在用例里用 await import 取：顶部那行具名 import 不动——把它加进去，改前的树上没有这个导出、整文件加载失败，红跑就分不出是哪几条。
  const { isMechanicalAnnotation } = await import("../../final-gate.mjs");
  assert.equal(typeof isMechanicalAnnotation, "function", "改前的树上没有这个导出");
  for (const s of ["https://example.com/x", "http://example.com/x", "chunks/03.md", ".claude/settings.json", "airstreet.com/event"]) {
    assert.equal(isMechanicalAnnotation(s), true, `应认：${s}`);
  }
  // "以 http:// 或 https:// 开头"这一个判断本身：上面两个带 scheme 的样本不靠它也被 isPathOrDomain 认成文件路径
  // （域名 example.com 像带扩展名的文件名段、主干全小写）——删掉那个判断，其余断言照样绿。下面两个只靠它才认。
  for (const s of ["https://localhost:3000/docs", "https://192.168.0.1/admin"]) {
    assert.equal(isMechanicalAnnotation(s), true, `应认（只靠 scheme 那一支）：${s}`);
  }
  for (const s of ["Node.js", "the quick brown fox", "Claude.md", "", null, undefined]) {
    assert.equal(isMechanicalAnnotation(s), false, `不应认：${s}`);
  }
});

test("TD6-T2 【改前红】S31 正例①：译文有「（https://example.com/x）」、台账没有这一行 → 不报，整检 PASS（exit 0）；改前：未裁定直接括注", () => {
  const r = td6Run(td6C3({ en: `See ${TD6_URL} for the closing notes.`, cn: `另见文档（${TD6_URL}）。`, keep: [] }));
  assert.deepEqual(r.fails, [], failLines(r));
  assert.equal(r.exitCode, 0);
  assert.equal(r.passed, true);
});

test("TD6-T3 【改前红】S31 正例②：台账有「- «https://example.com/x» → 保留」而译文没有这个括注（URL 只作正文出现）→ 不报，整检 PASS（exit 0）；改前：括注缺失", () => {
  const r = td6Run(td6C3({ en: `The agent filed the closing notes at ${TD6_URL} for review.`, cn: `智能体（agent）把收尾说明放在了 ${TD6_URL}，供复核。`, keep: ["agent", TD6_URL] }));
  assert.deepEqual(r.fails, [], failLines(r));
  assert.equal(r.exitCode, 0);
});

test("TD6-T4 【改前绿·钉子】S31 反例：不在机械类里的照报——(a) 译文有「（Node.js）」（产品名）、台账没有 → 恰一条「未裁定直接括注：Node.js」（文案逐字）、exit 3、半径只有 chunk 03；(b) 台账有 «Node.js» → 保留 而译文没有 → 恰一条「括注缺失：Node.js」；(c) 对账不用精选表左值那一支：精选表左值 the quick brown fox 在 chunk 03 译文括注里、不在本 chunk 原文、台账没有 → 照报「未裁定直接括注：the quick brown fox」（传了 exempt 这条会漏报）", () => {
  const a = td6Run(td6C3({ en: "The closing service runs on Node.js in production.", cn: "收尾服务在生产环境跑在节点服务（Node.js）上。", keep: [] }));
  assert.deepEqual(a.fails, [TD6_EXTRA("Node.js")], failLines(a));
  assert.equal(a.exitCode, 3);
  assert.deepEqual(a.scopedChunks, [3]);
  const b = td6Run(td6C3({ en: "The agent runs the closing service on Node.js in production.", cn: "智能体（agent）在生产环境跑收尾服务。", keep: ["agent", "Node.js"] }));
  assert.deepEqual(b.fails, [TD6_MISSING("Node.js")], failLines(b));
  assert.equal(b.exitCode, 3);
  // (c) 原文不含左值 → 不进 R23 必兑现集；台账也没有 → 译文的这个括注没有依据。既有「R23：精选表形态不符 …」的第二半分不出传没传 exempt
  //     （删掉精选表后 exempt 本来就是空集），这一条才钉得住。
  const c = td6Run(td6C3({ cn: "精选短语敏捷的棕色狐狸（the quick brown fox）。", keep: [] }));
  assert.deepEqual(c.fails, [TD6_EXTRA("the quick brown fox")], failLines(c));
  assert.equal(c.exitCode, 3);
});

test("TD6-T5 【改前红】文件路径与裸域名两类同样两头去掉：（chunks/03.md）（.claude/settings.json）（airstreet.com/event）只在译文、不在台账 → 都不报；只在台账、不在译文（三个只作正文出现）→ 都不报；两例整检 PASS（exit 0）。改前：分别报未裁定 ×3 / 缺失 ×3", () => {
  const P = ["chunks/03.md", ".claude/settings.json", "airstreet.com/event"];
  const a = td6Run(td6C3({ en: "See chunks/03.md, .claude/settings.json and airstreet.com/event for the closing notes.", cn: "另见（chunks/03.md）、（.claude/settings.json）与（airstreet.com/event）。", keep: [] }));
  assert.deepEqual(a.fails, [], failLines(a));
  assert.equal(a.exitCode, 0);
  const b = td6Run(td6C3({ en: "The agent filed the closing notes in chunks/03.md, .claude/settings.json and airstreet.com/event.", cn: "智能体（agent）把收尾说明放在了 chunks/03.md、.claude/settings.json 与 airstreet.com/event。", keep: ["agent", ...P] }));
  assert.deepEqual(b.fails, [], failLines(b));
  assert.equal(b.exitCode, 0);
});

test("TD6-T6a 【改前绿·钉子】空洞合规在去掉之后判·对照：台账只有 URL 保留行、译文只有这个 URL 括注 → 整检 PASS（exit 0）——两头相等，改前改后一样", () => {
  const r = td6Run(td6C3({ en: `See ${TD6_URL} for the closing notes.`, cn: `另见文档（${TD6_URL}）。`, keep: [TD6_URL] }));
  assert.deepEqual(r.fails, [], failLines(r));
  assert.equal(r.exitCode, 0);
  assert.equal(r.passed, true);
});

test("TD6-T6b 【改前红】空洞合规在去掉之后判：台账只有 URL 保留行、译文一个括注都没有（URL 只作正文出现）→ 不报、整检 PASS（exit 0）；改前：空洞合规（1 条）+ 括注缺失", () => {
  const r = td6Run(td6C3({ en: `See ${TD6_URL} for the closing notes.`, cn: `另见 ${TD6_URL} 一文。`, keep: [TD6_URL] }));
  assert.deepEqual(r.fails, [], failLines(r));
  assert.equal(r.exitCode, 0);
});

test("TD6-T6c 【改前红】台账有 Node.js 与 URL 两行、译文只有 URL 括注 → 恰两条：空洞合规（1 条）+「括注缺失：Node.js」，没有「未裁定直接括注」；exit 3、半径只有 chunk 03", () => {
  const r = td6Run(td6C3({ en: `The closing service runs on Node.js; see ${TD6_URL} for the closing notes.`, cn: `另见文档（${TD6_URL}）。`, keep: ["Node.js", TD6_URL] }));
  assert.deepEqual(r.fails, [TD6_HOLLOW, TD6_MISSING("Node.js")], failLines(r));
  assert.ok(!r.fails.some((f) => f.message.includes("未裁定")), "URL 两头都不计，不出未裁定");
  assert.equal(r.exitCode, 3);
  assert.deepEqual(r.scopedChunks, [3]);
});

test("TD6-T6d 【改前绿·钉子】台账只有 Node.js 保留行、译文没有括注 → 照报两条：「空洞合规（1 条）」+「括注缺失：Node.js」（既有行为：空洞合规之外缺失照列），文案逐字不变、exit 3", () => {
  const r = td6Run(td6C3({ en: "The closing service runs on Node.js in production.", cn: "收尾服务在生产环境跑在 Node.js 上。", keep: ["Node.js"] }));
  assert.deepEqual(r.fails, [TD6_HOLLOW, TD6_MISSING("Node.js")], failLines(r));
  assert.equal(r.exitCode, 3);
});

test("TD6-T7a 【改前红】R23 条目本身是机械类时，形态硬判照旧、对账不再管它：精选表加一行「config.yaml :: 配置文件」，chunk 03 原文含 config.yaml、译文没有「配置文件（config.yaml）」→ 恰一条 r23「精选表未兑现：config.yaml …」（check 为 r23 / annotation 的 FAIL 就这一条，整份 fails 也就这一条）、exit 3；改前另有「括注缺失：config.yaml」", () => {
  const R23 = { scope: 3, check: "r23", message: "chunk 03 精选表未兑现：config.yaml 须以「配置文件（config.yaml）」括注形态呈现" };
  const r = td6Run(td6C3({ en: "The agent keeps the settings in config.yaml.", cn: "智能体（agent）把配置放在 config.yaml 里。", keep: ["agent"] }), "config.yaml :: 配置文件\n");
  assert.deepEqual(r.fails, [R23], failLines(r));
  assert.equal(r.exitCode, 3);
  assert.deepEqual(r.scopedChunks, [3]);
});

test("TD6-T7b 【改前绿·钉子】同上，译文有「配置文件（config.yaml）」→ r23 / annotation 都不报，整检 PASS（exit 0）", () => {
  const r = td6Run(td6C3({ en: "The agent keeps the settings in config.yaml.", cn: "智能体（agent）把配置放在配置文件（config.yaml）里。", keep: ["agent"] }), "config.yaml :: 配置文件\n");
  assert.deepEqual(r.fails, [], failLines(r));
  assert.equal(r.exitCode, 0);
});

// ---------- TC-E-04（S34）：括注重复不判界面标签——终检第 6.5 段这一头 ----------
//
// 为什么：界面标签（**推理（Reasoning）**）逐节重复是版式决定的，译者删不掉；已交付译文拷贝上终检的 7 条 annotation-dup 有 5 条是它（wsp），
// 而 annotation-dup 计入"连续 FAIL ≥3 → PENDING-USER"，照报会把一个改不掉的东西刷成挂起。同 chunk 与跨 chunk 两条路径都不判粗体标签段上的
// 括注（判法在 termbase，纯函数层钉在 termbase.test 的 TE3-T）；标签上的括注照旧进第 6 段的括注对账——台账里要有它。
// 夹具：译文在锚行之后放若干行（lines 之间空行隔开），台账保留 keeps。

const te3Chunk = (n, en, cn, lines, keeps) => ({
  name: `chunk-${nn2(n)}-part.md`,
  orig: `## ${en}\n\nPlain paragraph number ${n} with nothing special inside.\n`,
  trans: `## ${cn}\n*${en}*\n\n${lines.join("\n\n")}\n\n普通段落，编号 ${n}，无特殊内容。\n`,
  ledger: `# 台账 ${nn2(n)}\n${keeps.map((k) => `- «${k}» → 保留`).join("\n")}\n`,
});
// 7 chunk 规格跑一遍终检（c5 必给；c3 / c7 缺省是普通小节），跑完即删
const te3Gate = (c5, { c3 = DEFAULT_CHUNKS[2], c7 = plainChunk(7, "Omega Tail", "欧米伽收尾") } = {}) => {
  const g = greenDirWith(spec7({ c3, c5, c7 }));
  try {
    return runGate(g.dir, { probeTruth: g.truthFile });
  } finally {
    rmGreen(g);
  }
};
const TE3_C5 = plainChunk(5, "Epsilon Five", "伊普西隆五");
const TE3_SENT = "**Air Street Capital 普通合伙人，投资 AI 优先（AI-first）公司。**"; // soai 实形：粗体整句

test("TE3-F1 【改前红】终检同 chunk：粗体标签段上的括注不进重复——独占一行的标签两次、列表里的标签两次 → 不报 annotation-dup、整检 PASS；一处标签 + 两处正文 → 报，count 是 2（改前 3）", () => {
  // a. 独占一行的标签两次（wsp 实形）——改前：{ scope: 5 }「出现 2 次」
  let r = te3Gate(te3Chunk(5, "Epsilon Five", "伊普西隆五", ["**推理（Reasoning）**", "**推理（Reasoning）**"], ["Reasoning"]));
  assert.deepEqual(r.fails, [], failLines(r));
  assert.equal(r.exitCode, 0);
  // b. 列表里的标签两次；标签后跟同行的说明文字不影响
  r = te3Gate(te3Chunk(5, "Epsilon Five", "伊普西隆五", ["- **真值（Truth）：**每个头部都有一份。", "- **真值（Truth）：**每个头部都有一份。"], ["Truth"]));
  assert.deepEqual(r.fails, [], failLines(r));
  assert.equal(r.exitCode, 0);
  // c. 按位置去掉、不按括注串：一处标签 + 两处正文 → 报，count 是 2
  r = te3Gate(te3Chunk(5, "Epsilon Five", "伊普西隆五", ["**推理（Reasoning）**", "正文里再提推理（Reasoning）一次。", "末尾又提推理（Reasoning）。"], ["Reasoning"]));
  assert.deepEqual(r.fails, [{ scope: 5, check: "annotation-dup", message: "括注重复：「reasoning」在本 chunk 译文出现 2 次——只保留首处" }], failLines(r));
  assert.equal(r.exitCode, 3);
});

test("TE3-F2 【改前红】终检跨 chunk：标签方不进判定——标签方是违规方、标签方是归属方（首现）两种都不报 annotation-dup、整检 PASS", () => {
  // a. c03 正文一处（首现保留）、c07 标签一处——改前：{ scope: 7, check: annotation-dup }，message 含「首现 c03」
  let r = te3Gate(TE3_C5, { c3: C3_AGENT, c7: te3Chunk(7, "Omega Tail", "欧米伽收尾", ["**智能体（agent）**：收尾。"], ["agent"]) });
  assert.deepEqual(r.fails, [], failLines(r));
  assert.equal(r.exitCode, 0);
  // b. c03 标签一处、c07 正文一处——改前：归属方 c03、违规方 c07
  r = te3Gate(TE3_C5, {
    c3: te3Chunk(3, "Gamma End", "伽马收尾", ["**智能体（agent）**：开篇。"], ["agent"]),
    c7: te3Chunk(7, "Omega Tail", "欧米伽收尾", ["智能体（agent）参与复核。"], ["agent"]),
  });
  assert.deepEqual(r.fails, [], failLines(r));
  assert.equal(r.exitCode, 0);
});

test("TE3-F3 【改前绿·钉子】终检跨 chunk 的两头：标签 + 正文各一处（不是\"每一处\"）→ 照报；台账有、译文没有（零处不算）→ annotation-dup 照报（G3 的空洞合规另报）", () => {
  const CROSS7 = { scope: 7, check: "annotation-dup", message: "括注重复：「agent」全文已在 chunk 03 保留，本 chunk 再现应删除标记（首现 c03）" };
  // 只看跨 chunk 那一头：同 chunk 那一头（标签 + 正文按位置数）是 TE3-F1 c 的事
  const crossOnly = (r) => r.fails.filter((f) => f.check === "annotation-dup" && f.message.includes("全文已在"));
  // a. c07：标签一处 + 正文一处
  let r = te3Gate(TE3_C5, { c3: C3_AGENT, c7: te3Chunk(7, "Omega Tail", "欧米伽收尾", ["**智能体（agent）**：收尾。", "再提智能体（agent）。"], ["agent"]) });
  assert.deepEqual(crossOnly(r), [CROSS7], failLines(r));
  assert.equal(r.exitCode, 3);
  // b. c03 正文一处保留 «beta»；c07 台账有 «beta»、译文里没有——跨 chunk 的重复照报；译文里缺这个括注是 G3 的事（空洞合规 + 括注缺失两条），各报各的
  const c3Beta = { ...DEFAULT_CHUNKS[2], trans: C3_TRANS.replace("已验证两次。", "已验证两次。测试版（beta）先行。"), ledger: "# 台账 03\n- «beta» → 保留\n" };
  r = te3Gate(TE3_C5, { c3: c3Beta, c7: te3Chunk(7, "Omega Tail", "欧米伽收尾", ["收尾段落，编号 7，附最终备注。"], ["beta"]) });
  assert.deepEqual(
    r.fails,
    [
      { scope: 7, check: "annotation", message: "chunk 07 译文括注为空但应兑现集合非空（1 条）——空洞合规（G3：空集对非空台账即 FAIL）" },
      { scope: 7, check: "annotation", message: "chunk 07 括注缺失：beta（台账保留/R23 必兑现）" },
      { scope: 7, check: "annotation-dup", message: "括注重复：「beta」全文已在 chunk 03 保留，本 chunk 再现应删除标记（首现 c03）" },
    ],
    failLines(r)
  );
});

test("TE3-F4 【改前绿·钉子】终检同 chunk 照判：粗体整句、行中加粗片段、表格单元格里的括注各出现两次 → 各恰一条 annotation-dup、exit 3", () => {
  const within = (key) => ({ scope: 5, check: "annotation-dup", message: `括注重复：「${key}」在本 chunk 译文出现 2 次——只保留首处` });
  const cases = [
    ["粗体整句（soai 实形）", [TE3_SENT, TE3_SENT], ["AI-first"], within("ai-first")],
    ["行中加粗片段", ["这份**报告（Report）**值得细读。", "那份**报告（Report）**也值得。"], ["Report"], within("report")],
    ["表格单元格", ["| 维度 | 评价 |\n|---|---|\n| 推理（Reasoning） | 高 |\n| 推理（Reasoning） | 中 |"], ["Reasoning"], within("reasoning")],
  ];
  for (const [label, lines, keeps, want] of cases) {
    const r = te3Gate(te3Chunk(5, "Epsilon Five", "伊普西隆五", lines, keeps));
    assert.deepEqual(r.fails, [want], `${label}：${failLines(r)}`);
    assert.equal(r.exitCode, 3, label);
  }
});

// ---------- TC-E-06（S36）：终检沿用 REPORT.md 的人工尾段 ----------
//
// 为什么：交付后的术语统一轻命令要重入终检，重入会重写 REPORT.md——机器段可以重算，交付后按 delivery-template §三 追加的人工段
// （四维各一句、章 ↔ chunk 映射对账、异常与升级记录、遗留问题）只存在于旧件里，不沿用就没了（五个已交付运行里四个带人工段）。
// 沿用的尾段最前面留一行标记：沿用的内容可能已经过期，只在 stdout 提示的话读报告的人看不到。
// 判法只有一处——humanTailOf（旧件，本次机器段）→ { tail, from, mode }；边界标题与渲染机器段共用常量 AUDIT_HEADING。
// 夹具：全绿目录跑一遍终检得到机器段（greenDir）；人工尾段照四份交付件的形态手写（标题行起、末尾又一个边界标题）。
// 机器段不是跨次不变的——「消耗对账」里"final-gate 执行 N 次（含本次）"每跑一次加一（每跑一次追加一条终检事件），PASS 之后
// merged-draft 没了、新鲜度 WARN 也没了。所以"逐字节相同"都落在跑的遍数相同的两份之间：PASS 路径上"本次机器段"取自另一份
// 同状态目录的第二遍；FAIL 路径上把计数对上；旧件只有机器段的钉子里两份都是第一次跑。
// 新导出用 await import 取——改前的树上这个测试文件也要能整份加载，红的只有这一节的用例。

const { humanTailOf, AUDIT_HEADING } = await import("../../final-gate.mjs");

// 交付件人工段的实形（com / cct / soai / wsp 同构）：从「四维各一句（人工结论）」那一行起，末尾又一个边界标题；以换行收尾
const TE5_TAIL = [
  "## 四维各一句（人工结论）",
  "",
  "- 准确性：数字密集章复核通过，无范围漂移",
  "- 可读性：尾部 500 字定向无退化",
  "",
  "## 异常与升级记录",
  "",
  "- 无",
  "",
  "## audit 使用说明",
  "",
  "- 用户可随时运行 audit。",
  "",
].join("\n");
const TE5_TAIL_LINES = TE5_TAIL.split("\n").length - 1;
const TE5_FROM = "四维各一句（人工结论）";
const TE5_MARKER_START = "> ⚠ 以下人工段沿用自旧件（重入于 ";
// 标记行整行（时间戳按 ISO 8601 的 UTC 形态比；PASS / FAIL 由调用处给）
const te5MarkerRe = (verdict) =>
  new RegExp(`^> ⚠ 以下人工段沿用自旧件（重入于 \\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z，本次终检 ${verdict}）——重入后请复核，复核后删除本行$`);
const te5Markers = (text) => text.split("\n").filter((l) => l.startsWith(TE5_MARKER_START));
// FAIL 路径上 merged-draft 还在，同一个目录连跑两遍的机器段只差"final-gate 执行 N 次（含本次）"的计数——比对时把计数对上
const te5Count = (text, from, to) => {
  const line = `final-gate 执行 ${from} 次（含本次）`;
  assert.ok(text.includes(line), `夹具里应有"${line}"`);
  return text.replace(line, `final-gate 执行 ${to} 次（含本次）`);
};
// PASS 路径上同一个目录第二遍的机器段与第一遍不逐字节相同（计数加一；PASS 后 merged-draft 没了，新鲜度 WARN 也没了）——
// "本次机器段"取自另一份同状态目录的第二遍（control），逐字节比、不用把哪一行归一
const te5MachineOfSecondPass = () => {
  const control = greenDir();
  try {
    assert.equal(runGate(control.dir, { probeTruth: control.truthFile }).exitCode, 0);
    assert.equal(runGate(control.dir, { probeTruth: control.truthFile }).exitCode, 0);
    return fs.readFileSync(path.join(control.dir, "REPORT.md"), "utf-8");
  } finally {
    rmGreen(control);
  }
};

test("TE5-1 【改前红】来回：PASS 后在 REPORT.md 末尾追加人工段（前面一条 ---，com 的实形）再跑终检 → 新件 = 本次机器段 + 空行 + 标记行（PASS）+ 那一段；返回值带行数、mode 与起始标题", () => {
  const g = greenDir();
  try {
    const first = runGate(g.dir, { probeTruth: g.truthFile });
    assert.equal(first.exitCode, 0, failLines(first));
    const reportPath = path.join(g.dir, "REPORT.md");
    const after1 = fs.readFileSync(reportPath, "utf-8");
    assert.equal(te5Markers(after1).length, 0, "没有旧件：没有标记行");
    fs.writeFileSync(reportPath, `${after1}---\n\n${TE5_TAIL}`, "utf-8");
    const machine2 = te5MachineOfSecondPass();
    assert.ok(after1.includes("final-gate 执行 1 次（含本次）") && machine2.includes("final-gate 执行 2 次（含本次）"), "夹具：两份分别是第一遍与第二遍");
    assert.notEqual(machine2, after1, "夹具：第二遍的机器段与第一遍不逐字节相同");

    const second = runGate(g.dir, { probeTruth: g.truthFile });
    assert.equal(second.exitCode, 0, failLines(second));
    const now = fs.readFileSync(reportPath, "utf-8");
    const marker = te5Markers(now);
    assert.equal(marker.length, 1, "标记行：" + now.slice(-300));
    assert.match(marker[0], te5MarkerRe("PASS"));
    // 机器段是本次重算的（与同状态目录第二遍的机器段逐字节相同），不是把旧件的机器段原样留下
    assert.equal(now, `${machine2}\n${marker[0]}\n${TE5_TAIL}`);
    assert.equal(second.report, now, "返回值里的 report 就是落盘的新件");
    assert.equal(second.carriedHumanLines, TE5_TAIL_LINES, "行数：标记行不计");
    assert.equal(second.carriedHumanMode, "heading");
    assert.equal(second.carriedHumanFrom, TE5_FROM);
    assert.equal(first.carriedHumanLines, 0, "第一遍没有旧件：0");
    assert.equal(first.carriedHumanMode, "none", "第一遍没有旧件：none");
  } finally {
    rmGreen(g);
  }
});

test("TE5-2 【改前红】humanTailOf：四份交付件的结构（机器段、边界标题、人工段、末尾又一个同名标题）→ 从「## 四维各一句（人工结论）」那一行起到末尾；com 那条 --- 不带", () => {
  const machine = [
    "# REPORT — fintest 交付体检报告",
    "",
    "> **结论：可发布。**",
    "",
    "## 覆盖明细（完备性矩阵，分母 = 原文钉死）",
    "",
    "| 01 | ✅ | 4/4 | ✅ |",
    "",
    "## audit 使用说明",
    "",
    "- 用户可随时运行 audit（指向源仓只读脚本，M5 落地）：输出人话 PASS/FAIL，不阻塞交付。",
    "",
  ].join("\n");
  const cases = [
    ["soai / wsp：人工段紧跟边界标题那一节", ""],
    ["com / cct：机器段与人工段之间一条 ---", "---\n\n"],
  ];
  for (const [label, between] of cases) {
    const r = humanTailOf(`${machine}${between}${TE5_TAIL}`, machine);
    assert.deepEqual({ ...r }, { tail: TE5_TAIL, from: TE5_FROM, mode: "heading" }, label);
  }
});

test("TE5-3 【改前红】兜底：旧件没有边界标题、有两个机器段里没有的二级标题 → unknown-heading，从第一个起（不是最后一个）", () => {
  const machine = ["# REPORT — fintest 交付体检报告", "", "## 覆盖明细（完备性矩阵，分母 = 原文钉死）", ""].join("\n");
  const tail = "## 异常与升级记录\n\n- 无\n\n## 遗留问题\n\n- 待定\n";
  assert.deepEqual({ ...humanTailOf(`${machine}${tail}`, machine) }, { tail, from: "异常与升级记录", mode: "unknown-heading" });
});

test("TE5-4 【改前红】不沿用（纯函数）：没有旧件；只有机器段的旧件——同一状态、或上一轮状态不同（带「遗留 WARN」节）；没有边界标题而其余二级标题机器段里都有 → 都是 none", () => {
  const machine = [
    "# REPORT — fintest 交付体检报告",
    "",
    "## 覆盖明细（完备性矩阵，分母 = 原文钉死）",
    "",
    "## audit 使用说明",
    "",
    "- 用户可随时运行 audit。",
    "",
  ].join("\n");
  // 上一轮状态不同的两份旧件：各多一节这一轮的条件出节（机器段的二级标题随状态变）
  const prevWarn = machine.replace("## audit 使用说明", "## 遗留 WARN\n\n- 新鲜度：x.md 晚于 merged-draft.md\n\n## audit 使用说明");
  const prevFail = machine.replace("## audit 使用说明", "## FAIL 清单与打回指令\n\n- [g4]（半径：全局）上一轮的失败项\n\n## audit 使用说明");
  assert.ok(prevWarn.includes("## 遗留 WARN") && prevFail.includes("## FAIL 清单") && !machine.includes("遗留 WARN") && !machine.includes("FAIL 清单"), "夹具：旧件各带一节这一轮没有的");
  const cases = [
    ["没有旧件", null],
    ["只有机器段（同一状态）", machine],
    ["只有机器段、上一轮带「遗留 WARN」节", prevWarn],
    ["只有机器段、上一轮带「FAIL 清单」节", prevFail],
    ["没有边界标题、其余二级标题机器段里都有", machine.slice(0, machine.indexOf("## audit 使用说明"))],
  ];
  for (const [label, old] of cases) assert.deepEqual({ ...humanTailOf(old, machine) }, { tail: "", from: "", mode: "none" }, label);
});

test("TE5-5 【改前红】再入两次：第二次重入后文件里的标记行仍只有一行，标记行之后就是人工段（上一轮的标记行没被当成人工段带进来）", () => {
  const g = greenDir();
  try {
    assert.equal(runGate(g.dir, { probeTruth: g.truthFile }).exitCode, 0);
    const reportPath = path.join(g.dir, "REPORT.md");
    fs.appendFileSync(reportPath, `\n${TE5_TAIL}`, "utf-8"); // soai 的实形：空一行接人工段，没有 ---
    for (const round of [2, 3]) {
      assert.equal(runGate(g.dir, { probeTruth: g.truthFile }).exitCode, 0, `第 ${round} 遍`);
      const lines = fs.readFileSync(reportPath, "utf-8").split("\n");
      const at = lines.flatMap((l, i) => (l.startsWith(TE5_MARKER_START) ? [i] : []));
      assert.equal(at.length, 1, `第 ${round} 遍后：标记行只有一行`);
      assert.equal(lines.slice(at[0] + 1).join("\n"), TE5_TAIL, `第 ${round} 遍后：标记行之后就是人工段`);
      assert.equal(lines[at[0] - 1], "", "标记行前是空行");
      assert.match(lines[at[0] - 2], /^- 用户可随时运行 audit/, "空行前是机器段的最后一行");
    }
  } finally {
    rmGreen(g);
  }
});

test("TE5-6 【改前绿·钉子】旧件只有机器段（上一轮状态不同——多一节这一轮没有的「FAIL 清单」/ 同一状态）→ 不沿用：新件与没有旧件时逐字节相同，没有标记行", () => {
  const [a, b, c] = [greenDir(), greenDir(), greenDir()];
  try {
    assert.equal(runGate(a.dir, { probeTruth: a.truthFile }).exitCode, 0); // a：没有旧件
    const fresh = fs.readFileSync(path.join(a.dir, "REPORT.md"), "utf-8");
    assert.ok(fresh.includes("## 遗留 WARN") && !fresh.includes("## FAIL 清单"), "夹具：这一轮有「遗留 WARN」节、没有 FAIL 清单节");
    // b 的旧件：上一轮带 FAIL（机器段多一节「FAIL 清单与打回指令」）——机器段的二级标题随状态变，这一轮没有那一节
    const prevFail = fresh.replace("## 遗留 WARN", "## FAIL 清单与打回指令\n\n- [g4]（半径：全局）上一轮的失败项\n\n## 遗留 WARN");
    assert.ok(prevFail.includes("## FAIL 清单"), "夹具：旧件带这一轮没有的 FAIL 清单节");
    fs.writeFileSync(path.join(b.dir, "REPORT.md"), prevFail, "utf-8");
    fs.writeFileSync(path.join(c.dir, "REPORT.md"), fresh, "utf-8");
    // b / c 都是第一次跑——「消耗对账」的计数与 a 相同，可以逐字节比
    for (const [label, g] of [["上一轮状态不同（多一节 FAIL 清单）", b], ["同一状态", c]]) {
      assert.equal(runGate(g.dir, { probeTruth: g.truthFile }).exitCode, 0, label);
      const now = fs.readFileSync(path.join(g.dir, "REPORT.md"), "utf-8");
      assert.equal(now, fresh, `${label}：与没有旧件时逐字节相同`);
      assert.equal(te5Markers(now).length, 0, label);
    }
  } finally {
    for (const g of [a, b, c]) rmGreen(g);
  }
});

test("TE5-7 【改前绿·钉子】边界标题在 final-gate.mjs 里只写一处：整个文件（含注释与 --help）里它的字面只出现一次——渲染机器段与取尾段读的是同一个常量", () => {
  assert.equal(fs.readFileSync(SCRIPT, "utf-8").split("audit 使用说明").length - 1, 1);
});

test("TE5-8 【改前红】常量 AUDIT_HEADING 导出：它就是机器段实际渲染出的最后一节的标题", () => {
  assert.equal(AUDIT_HEADING, "## audit 使用说明");
  const g = greenDir();
  try {
    assert.equal(runGate(g.dir, { probeTruth: g.truthFile }).exitCode, 0);
    const lastH2 = fs.readFileSync(path.join(g.dir, "REPORT.md"), "utf-8").split("\n").filter((l) => l.startsWith("## ")).at(-1);
    assert.equal(lastH2, AUDIT_HEADING);
  } finally {
    rmGreen(g);
  }
});

test("TE5-9 【改前红】CLI：沿用了人工段 → stdout 多一行 ℹ（行数、起始标题）；--json 多 carriedHumanLines / carriedHumanMode，不输出 carriedHumanFrom", () => {
  const g = greenDir();
  try {
    assert.equal(runGate(g.dir, { probeTruth: g.truthFile }).exitCode, 0);
    fs.appendFileSync(path.join(g.dir, "REPORT.md"), `\n${TE5_TAIL}`, "utf-8");
    const text = spawnSync(process.execPath, [SCRIPT, g.dir, "--probe-truth", g.truthFile], { encoding: "utf-8" });
    assert.equal(text.status, 0, text.stdout + text.stderr);
    const info = text.stdout.split("\n").filter((l) => l.includes("REPORT.md 沿用了旧件的人工段"));
    assert.equal(info.length, 1, text.stdout);
    assert.equal(info[0], `ℹ REPORT.md 沿用了旧件的人工段（${TE5_TAIL_LINES} 行，从「${TE5_FROM}」起）——重入后请复核`);
    const js = spawnSync(process.execPath, [SCRIPT, g.dir, "--probe-truth", g.truthFile, "--json"], { encoding: "utf-8" });
    assert.equal(js.status, 0, js.stdout + js.stderr);
    const obj = JSON.parse(js.stdout.slice(js.stdout.indexOf("\n{") + 1));
    assert.equal(obj.carriedHumanLines, TE5_TAIL_LINES);
    assert.equal(obj.carriedHumanMode, "heading");
    assert.ok(!("carriedHumanFrom" in obj), "--json 不输出 carriedHumanFrom");
    assert.ok(!("report" in obj), "--json 照旧不输出 report");
  } finally {
    rmGreen(g);
  }
});

test("TE5-10 【改前红】兜底走到底：旧件没有边界标题、而有机器段里没有的二级标题 → 照旧沿用（标记行 + 那一段）、mode 是 unknown-heading；CLI 出一行 ⚠ 而不是 ℹ；再入一次走回常规", () => {
  // 旧件：边界标题那一节整个不在，机器段的前半之后直接是人工段。前半截到第一遍的「遗留 WARN」节之前——那一节第二遍的机器段里没有，
  // 留着的话兜底会把它当成"机器段没有的二级标题"；这里只让「四维各一句」一个标题是机器段里没有的
  const short = `## ${TE5_FROM}\n\n- 准确性：复核通过\n`;
  const prepared = () => {
    const g = greenDir();
    try {
      assert.equal(runGate(g.dir, { probeTruth: g.truthFile }).exitCode, 0);
      const fresh = fs.readFileSync(path.join(g.dir, "REPORT.md"), "utf-8");
      fs.writeFileSync(path.join(g.dir, "REPORT.md"), `${fresh.slice(0, fresh.indexOf("## 遗留 WARN"))}${short}`, "utf-8");
      return g;
    } catch (e) {
      rmGreen(g);
      throw e;
    }
  };
  const g = prepared();
  const h = prepared();
  try {
    const machine2 = te5MachineOfSecondPass();
    const r = runGate(g.dir, { probeTruth: g.truthFile });
    assert.equal(r.exitCode, 0, failLines(r));
    const marker = te5Markers(r.report);
    assert.equal(marker.length, 1, "标记行");
    assert.equal(r.report, `${machine2}\n${marker[0]}\n${short}`);
    assert.equal(r.carriedHumanMode, "unknown-heading");
    assert.equal(r.carriedHumanFrom, TE5_FROM);
    assert.equal(r.carriedHumanLines, 3);

    const warnLine = `⚠ REPORT.md：没找到人工段的边界，但旧件里有本次机器段没有的二级标题——从「${TE5_FROM}」起照旧沿用，请复核`;
    const infoLine = `ℹ REPORT.md 沿用了旧件的人工段（3 行，从「${TE5_FROM}」起）——重入后请复核`;
    const cliRun = (dir, truthFile) => {
      const out = spawnSync(process.execPath, [SCRIPT, dir, "--probe-truth", truthFile], { encoding: "utf-8" });
      assert.equal(out.status, 0, out.stdout + out.stderr);
      return out.stdout.split("\n");
    };
    const pass2 = cliRun(h.dir, h.truthFile); // 第二遍：兜底——出 ⚠、不出 ℹ
    assert.deepEqual(pass2.filter((l) => l.startsWith("⚠ REPORT.md：")), [warnLine]);
    assert.deepEqual(pass2.filter((l) => l.startsWith("ℹ")), []);
    // 第三遍：旧件现在是"机器段 + 标记行 + 人工段"，边界标题在——走回常规，出 ℹ、不出 ⚠；标记行仍只有一行，后面还是那一段
    const pass3 = cliRun(h.dir, h.truthFile);
    assert.deepEqual(pass3.filter((l) => l.startsWith("⚠ REPORT.md：")), []);
    assert.deepEqual(pass3.filter((l) => l.startsWith("ℹ")), [infoLine]);
    const lines = fs.readFileSync(path.join(h.dir, "REPORT.md"), "utf-8").split("\n");
    const at = lines.flatMap((l, i) => (l.startsWith(TE5_MARKER_START) ? [i] : []));
    assert.equal(at.length, 1, "第三遍后：标记行只有一行");
    assert.equal(lines.slice(at[0] + 1).join("\n"), short, "第三遍后：标记行之后还是那一段");
  } finally {
    rmGreen(g);
    rmGreen(h);
  }
});

test("TE5-11 【改前红】FAIL 的重入同样沿用：连续 FAIL 的目录上追加人工段 → 新件 = 本次机器段 + 空行 + 标记行（FAIL）+ 那一段", () => {
  const g = greenDir();
  try {
    fs.rmSync(path.join(g.dir, "cold-read-fintest.md")); // g4 缺冷读台账 → global FAIL（CLI 冒烟同款）
    const first = runGate(g.dir, { probeTruth: g.truthFile });
    assert.equal(first.exitCode, 4, failLines(first));
    const reportPath = path.join(g.dir, "REPORT.md");
    const after1 = fs.readFileSync(reportPath, "utf-8");
    assert.ok(after1.includes("## FAIL 清单与打回指令") && te5Markers(after1).length === 0);
    fs.appendFileSync(reportPath, `${TE5_TAIL}`, "utf-8");
    const second = runGate(g.dir, { probeTruth: g.truthFile });
    assert.equal(second.exitCode, 4, failLines(second));
    const now = fs.readFileSync(reportPath, "utf-8");
    const marker = te5Markers(now);
    assert.equal(marker.length, 1, "标记行：" + now.slice(-300));
    assert.match(marker[0], te5MarkerRe("FAIL"));
    assert.equal(now, `${te5Count(after1, 1, 2)}\n${marker[0]}\n${TE5_TAIL}`);
    assert.equal(second.carriedHumanLines, TE5_TAIL_LINES);
    assert.equal(second.carriedHumanMode, "heading");
    assert.equal(first.carriedHumanLines, 0, "第一遍没有旧件：0");
    assert.equal(first.carriedHumanMode, "none", "第一遍没有旧件：none");
  } finally {
    rmGreen(g);
  }
});

// 评估 TC-E-06（2026-12-28）时的观察 4：把 isH2 放宽成 startsWith("##")（### 也当边界）当时没有被任何用例抓住——实现是对的，这里钉住。
// 主会话照评估给的补法补的，只加断言；这一步没有第二双眼睛，留给整批评估复核。
test("TE5-12 【钉子（评估后补）】三级标题不是人工段的边界：边界标题那一节里夹着 ### 子节时，尾段仍从第一个 ## 那一行起；兜底那一路同样只认 ##", () => {
  const machine = [
    "# REPORT — fintest 交付体检报告",
    "",
    "## audit 使用说明",
    "",
    "### 怎么读",
    "",
    "- 先看结论，再看 FAIL 清单",
    "",
    "- 用户可随时运行 audit。",
    "",
  ].join("\n");
  assert.deepEqual({ ...humanTailOf(`${machine}${TE5_TAIL}`, machine) }, { tail: TE5_TAIL, from: TE5_FROM, mode: "heading" });
  // 兜底：机器段里有一个 ### 子节、旧件里另有 ### 子节——都不当起点，从第一个机器段没有的 ## 起
  const tail = `## ${TE5_FROM}\n\n- 准确性：复核通过\n`;
  const noBoundary = ["# REPORT — fintest 交付体检报告", "", "## 覆盖明细（完备性矩阵，分母 = 原文钉死）", "", "### 机器段里的子节", ""].join("\n");
  const old = `${noBoundary}### 旧件里的子节\n\n- 不是人工段的起点\n${tail}`;
  assert.deepEqual({ ...humanTailOf(old, noBoundary) }, { tail, from: TE5_FROM, mode: "unknown-heading" });
});

// ---------- TC-E-07（S37）：终检门槛的下沿 ----------
//
// 为什么：plan-TC-E.md §2.7 复做变异时发现，把终检的 minFreq: 3 改成 2，当时的用例全绿——门槛的下沿没被钉住（TA5-1 只钉了"频次 3 必须报"）。
// 这条是改前绿的钉子（钉的是现行判定，不改程序）：同一句式里 Wombat 出现 2 次的候选够不上门槛、不报；对照出现 3 次的照报。

test("TE6-3 【改前绿·钉子】终检门槛的下沿：频次 2 的未落位候选不报（整检 PASS、exit 0）；对照——出现 3 次的报（TA5-1 的形态）", () => {
  // 夹具自证：Wombat 确实被抽成候选、频次是 2（不是根本没抽到）——用 termbase 的 candidates 动词生成候选件来看，看完删掉
  const WOMBAT2_EN = "The Wombat team ran the Wombat suite, and everything passed all checks.";
  const two = greenDirWith([DEFAULT_CHUNKS[0], DEFAULT_CHUNKS[1], { ...DEFAULT_CHUNKS[2], orig: `${C3_ORIG}${WOMBAT2_EN}\n`, trans: `${C3_TRANS}袋熊团队跑了袋熊测试集，全部通过。\n` }]);
  try {
    const c = spawnSync(process.execPath, [TERMBASE, two.dir, "--verb", "candidates"], { encoding: "utf-8" });
    assert.equal(c.status, 0, c.stdout + c.stderr);
    const candPath = path.join(two.dir, CAND_FILE);
    const cand = fs.readFileSync(candPath, "utf-8");
    assert.ok(cand.includes("| Wombat | 2 | 03 | medial |"), "夹具自证——候选件里 Wombat 的频次是 2：" + cand);
    fs.rmSync(candPath, { force: true });
    const r = runGate(two.dir, { probeTruth: two.truthFile });
    assert.deepEqual(r.fails, [], failLines(r));
    assert.equal(r.exitCode, 0);
  } finally {
    rmGreen(two);
  }
  // 对照：同一句式里出现 3 次 → 报（与 TA5-1 相同的一条）
  const three = greenDirWith(specWombat());
  try {
    const r = runGate(three.dir, { probeTruth: three.truthFile });
    assert.deepEqual(r.fails, [WOMBAT_FAIL], failLines(r));
    assert.equal(r.exitCode, 4);
  } finally {
    rmGreen(three);
  }
});

// ---------- TC-E-08（S38.2）：G4 判之前先去掉起头的「结论：」 ----------
//
// 为什么：S29 把"无实质结论"与"标 SKIPPED"改成以起头判之后，带前缀的写法不再报——pm-review 的选样结论行写成「- chunk 03: 结论：跳过，时间不足」时
// 结论不以 跳过 / skip 起头、长度也 ≥ 10（HANDOFF backlog #20，TC-D-05 评估发现）。现在判之前先去掉结论串 / 单元格起头的「结论：」「结论:」
// （允许「状态：」在前）；判定用去掉前缀的串，message 里引的仍是原文。夹具沿用 TD4 的（greenDir + td4Pm）。

test("TE7-3 【改前红】G4 先去掉起头的「结论：」再判：选样结论「结论：跳过，时间不足」判无实质结论；单元「结论：SKIPPED（时间不足）」「状态：结论：跳过」判标 SKIPPED", () => {
  const one = (label, edits, message) => {
    const g = greenDir();
    try {
      for (const [from, to] of edits) td4Pm(g.dir, from, to);
      const r = runGate(g.dir, { probeTruth: g.truthFile });
      assert.deepEqual(r.fails, [{ scope: "global", check: "g4", message }], `${label}：${failLines(r)}`);
      assert.equal(r.exitCode, 4, label);
    } finally {
      rmGreen(g);
    }
  };
  // 选样结论：以「跳过 / skip」起头（去掉前缀之后）；message 里引原文
  one("选样结论 结论：跳过，时间不足", [[TD4_C3_LINE, TD4_C3("结论：跳过，时间不足")]], "pm-review 选样 chunk 03 无实质结论：结论：跳过，时间不足");
  one("选样结论 结论: skip，时间不足", [[TD4_C3_LINE, TD4_C3("结论: skip，时间不足")]], "pm-review 选样 chunk 03 无实质结论：结论: skip，时间不足");
  // 选样结论：去掉前缀之后不足 10 字（半角冒号的前缀也去）
  one("选样结论 结论: 抽查 1 节。", [[TD4_C3_LINE, TD4_C3("结论: 抽查 1 节。")]], "pm-review 选样 chunk 03 无实质结论：结论: 抽查 1 节。");
  // 质量维度的单元（表格单元不按冒号切——前缀会把 SKIPPED / 跳过 挡在后面）
  one("表格行 结论：SKIPPED（时间不足）", [[TD4_ACC_LINE, "| 准确性 | 结论：SKIPPED（时间不足） |"]], TD4_SKIPPED_MSG("准确性"));
  one("表格行 状态：结论：跳过", [[TD4_ACC_LINE, "| 准确性 | 状态：结论：跳过 |"]], TD4_SKIPPED_MSG("准确性"));
  one("表格行 结论：状态：跳过", [[TD4_ACC_LINE, "| 准确性 | 结论：状态：跳过 |"]], TD4_SKIPPED_MSG("准确性"));
});

test("TE7-9 【改前绿·钉子】带「结论：」前缀的实质结论不报：结论：抽查 3 节，无发现。/ 结论: 术语处理一致，可放行。——不出 g4、整检 PASS", () => {
  for (const concl of [TD4_C3("结论：抽查 3 节，无发现。"), TD4_C3("结论: 术语处理一致，可放行。")]) {
    const g = greenDir();
    try {
      td4Pm(g.dir, TD4_C3_LINE, concl);
      const r = runGate(g.dir, { probeTruth: g.truthFile });
      assert.deepEqual(r.fails, [], concl + "：" + failLines(r));
      assert.equal(r.exitCode, 0, concl);
    } finally {
      rmGreen(g);
    }
  }
});

// ---------- TC-F-03（HANDOFF S42）：终检沿用人工段认 CRLF ----------
//
// 为什么：humanTailOf 原先按整行比二级标题（边界标题、机器段的二级标题集合），不认行尾的 \r——CRLF 的旧 REPORT.md 找不到边界标题、
// 走兜底；旧机器段的行带着 \r、都不在机器段集合里，尾段从旧件第一个二级标题起：整个旧机器段连同人工段被当成人工段沿用。
// 现在比行之前先去掉行尾的 \r；沿用的人工段仍逐字节取原行（旧件里的 \r\n 留着）。final-gate 自己写出的文件是 LF，
// 五个已交付运行也都是 LF，所以 LF 的行为不变（TE5 一节就是钉子）。两条都是改前红。

test("TF3-1 【改前红】旧 REPORT.md 是 CRLF 换行：humanTailOf 照常找到边界标题，只把人工段从「四维各一句」那一行起拿走（逐字节，含 \\r\\n）；from 不带 \\r", () => {
  const machine = [
    "# REPORT — fintest 交付体检报告",
    "",
    "## 覆盖明细（完备性矩阵，分母 = 原文钉死）",
    "",
    "| 章 | chunk |",
    "|---|---|",
    "",
    "## audit 使用说明",
    "",
    "- 用户可随时运行 audit。",
    "",
  ].join("\n");
  // 旧件整份 CRLF：机器段 + 一条 --- + 人工段（照 TE5-1 的 com 实形）
  const old = `${machine}---\n\n${TE5_TAIL}`.replace(/\n/g, "\r\n");
  const r = { ...humanTailOf(old, machine) };
  assert.equal(r.mode, "heading", "边界标题照常找到（改前：行尾多一个 \\r，找不到、走了兜底）");
  assert.equal(r.from, TE5_FROM, "from 取去了 \\r 的标题名");
  assert.equal(r.tail, TE5_TAIL.replace(/\n/g, "\r\n"), "人工段逐字节沿用——旧件里的 \\r\\n 留着；旧机器段与那条 --- 不进来");
});

test("TF3-2 【改前红】端到端：夹具里的旧 REPORT.md 是 CRLF → 重跑终检后新件 = 本次机器段 + 空行 + 标记行 + 人工段（人工段与旧件逐字节相同、含 \\r\\n）；旧机器段不被沿用", () => {
  const g = greenDir();
  try {
    const first = runGate(g.dir, { probeTruth: g.truthFile });
    assert.equal(first.exitCode, 0, failLines(first));
    const reportPath = path.join(g.dir, "REPORT.md");
    const after1 = fs.readFileSync(reportPath, "utf-8");
    fs.writeFileSync(reportPath, `${after1}---\n\n${TE5_TAIL}`.replace(/\n/g, "\r\n"), "utf-8");
    const machine2 = te5MachineOfSecondPass();
    const second = runGate(g.dir, { probeTruth: g.truthFile });
    assert.equal(second.exitCode, 0, failLines(second));
    const now = fs.readFileSync(reportPath, "utf-8");
    const marker = te5Markers(now);
    assert.equal(marker.length, 1, "标记行：" + now.slice(-300));
    assert.match(marker[0], te5MarkerRe("PASS"));
    assert.equal(now, `${machine2}\n${marker[0]}\n${TE5_TAIL.replace(/\n/g, "\r\n")}`, "机器段是 LF、人工段照旧件逐字节（CRLF）");
    assert.equal(second.carriedHumanLines, TE5_TAIL_LINES, "行数：标记行不计");
    assert.equal(second.carriedHumanMode, "heading", "不是兜底");
    assert.equal(second.carriedHumanFrom, TE5_FROM, "ℹ 行里的标题名不带 \\r");
  } finally {
    rmGreen(g);
  }
});
