// termbase.test.mjs — termbase.mjs 地基模块（术语一致性批 A；TC-A-01）
//
// 覆盖：
//   - TA1：parseGlossary 表头结构化识别（S2）——四种表头夹具，解析结果不含表头行、数据行逐条正确
//   - parseGlossary 现行为保留：[KEEP] 跳过 / `/` 拆主译名与别名 / 空列跳过 / 无分隔行分支 / null·空串 → []
//   - parseGlossary 数据行迁移前后逐条不变（期望值取自迁移前 handoff.mjs 实现，删旧实现之前钉住）
//   - enVariants / surfaceVariants / annoKey：单复数与括注归一键（S9、S10）
//   - parseLedger、parseSpecialPhrases 各 3 个夹具：输出 = 迁移前 final-gate.mjs 的输出（删旧实现之前钉住）
//   - 再导出：handoff / final-gate / consistency 原路径导出的是 termbase 的同一函数（D2 单一事实源）
//   - S1 import 纪律：termbase.mjs 只 import node 内建与 ./cli-guard.mjs；直跑零副作用（无 CLI 入口）
//   - sha12 / writeAtomic：内容锚、先写 .tmp 再 rename、无残留、覆盖旧件、失败不吞错
//
// 运行：node --test scripts/test/unit/termbase.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import {
  parseGlossary,
  enVariants,
  surfaceVariants,
  annoKey,
  parseLedger,
  parseSpecialPhrases,
  sha12,
  writeAtomic,
} from "../../termbase.mjs";
import * as termbase from "../../termbase.mjs";
import * as handoff from "../../handoff.mjs";
import * as finalGate from "../../final-gate.mjs";
import * as consistency from "../../consistency.mjs";

const SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "termbase.mjs");

// ---------- TA1：表头结构化识别（S2） ----------

const DATA = "| pipeline | 管线 | 语境 |\n| MCP | [KEEP] | 缩写 |\n| harness | 外壳/客户端 | 语境 |\n";
const DATA_EXPECTED = [
  { en: "pipeline", zh: "管线", aliases: [] },
  { en: "harness", zh: "外壳", aliases: ["客户端"] },
];
// 显式反例：旧实现把非 `English term` 表头解析成幻影条目（English :: Translation）——新实现一个都不许有
const noPhantomHeader = (g) =>
  assert.ok(!g.some((e) => /^(english( term)?|英文|译文|术语|译名|备注|translation|context|语境)$/i.test(e.en)), `解析结果不得含表头行：${JSON.stringify(g)}`);

test("TA1 表头夹具一 `| English | Translation | Context |` + 分隔行：表头不入条目，数据行逐条正确", () => {
  const g = parseGlossary("# 术语表\n\n| English | Translation | Context |\n|---|---|---|\n" + DATA);
  assert.deepEqual(g, DATA_EXPECTED);
  noPhantomHeader(g);
});

test("TA1 表头夹具二 `| English term | Translation | Context |` + 分隔行：表头不入条目，数据行逐条正确", () => {
  const g = parseGlossary("| English term | Translation | Context |\n|---|---|---|\n" + DATA);
  assert.deepEqual(g, DATA_EXPECTED);
  noPhantomHeader(g);
});

test("TA1 表头夹具三 中文表头 `| 英文 | 译文 | 语境 |` + 分隔行：表头不入条目，数据行逐条正确", () => {
  const g = parseGlossary("| 英文 | 译文 | 语境 |\n|---|---|---|\n" + DATA);
  assert.deepEqual(g, DATA_EXPECTED);
  noPhantomHeader(g);
});

test("TA1 表头夹具四 分隔行之上两行的多行表头（上有 # 标题与 <!-- 注释；分隔行带对齐冒号）：两行表头都不入条目", () => {
  const text = [
    "# 术语表（夹具四）",
    "",
    "<!-- 机器生成；勿手改 -->",
    "",
    "| English | Translation | Context |",
    "| 术语 | 译名 | 备注 |",
    "| :---: | ---: | --- |",
    "| agent | 智能体 | c |",
    "| pipeline | 管线/管线法 | c |",
    "| MCP | [KEEP] | c |",
    "",
  ].join("\n");
  const g = parseGlossary(text);
  assert.deepEqual(g, [
    { en: "agent", zh: "智能体", aliases: [] },
    { en: "pipeline", zh: "管线", aliases: ["管线法"] },
  ]);
  noPhantomHeader(g);
});

// ---------- parseGlossary：现行为保留 ----------

test("parseGlossary：无分隔行——第一表格行首列表头字样（english / english term / 中文）跳过；无表头的数据表一行不丢", () => {
  assert.deepEqual(parseGlossary("| English | Translation |\n| agent | 智能体 |\n"), [{ en: "agent", zh: "智能体", aliases: [] }]);
  assert.deepEqual(parseGlossary("| English Term | 译名 |\n| agent | 智能体 |\n"), [{ en: "agent", zh: "智能体", aliases: [] }]);
  assert.deepEqual(parseGlossary("| 术语 | 译名 |\n| agent | 智能体 |\n"), [{ en: "agent", zh: "智能体", aliases: [] }]);
  // 反例：首列不含表头字样 → 是数据行，不得丢
  assert.deepEqual(parseGlossary("| agent | 智能体 |\n| pipeline | 管线 |\n"), [
    { en: "agent", zh: "智能体", aliases: [] },
    { en: "pipeline", zh: "管线", aliases: [] },
  ]);
});

test("parseGlossary：[KEEP] 跳过（大小写不敏感、仅整列）；`/` 拆主译名与别名；空首列/次列跳过——迁移前输出钉住", () => {
  const g = parseGlossary(
    "| a | [KEEP] | c |\n| b | [keep] | c |\n| c | 前缀 [KEEP] 后缀 | c |\n| d | 甲/乙 | c |\n" +
      "| e | 甲 / 乙 / 丙 | c |\n| f | 甲/ | c |\n| g | /甲 | c |\n| | 空 | c |\n| h | | c |\n| i | 两列 |"
  );
  assert.deepEqual(g, [
    { en: "c", zh: "前缀 [KEEP] 后缀", aliases: [] },
    { en: "d", zh: "甲", aliases: ["乙"] },
    { en: "e", zh: "甲", aliases: ["乙", "丙"] },
    { en: "f", zh: "甲", aliases: [] },
    { en: "g", zh: "甲", aliases: [] },
    { en: "i", zh: "两列", aliases: [] },
  ]);
  assert.ok(!g.some((e) => ["a", "b", "h"].includes(e.en)), "[KEEP] 两形态与空次列不入条目");
});

test("parseGlossary：null / undefined / 空串 → []；CRLF 行尾、三列无尾竖线行照常解析——迁移前输出钉住", () => {
  assert.deepEqual(parseGlossary(null), []);
  assert.deepEqual(parseGlossary(undefined), []);
  assert.deepEqual(parseGlossary(""), []);
  assert.deepEqual(parseGlossary("| a | b |\r\n| c | d |\r\n"), [
    { en: "a", zh: "b", aliases: [] },
    { en: "c", zh: "d", aliases: [] },
  ]);
  assert.deepEqual(parseGlossary("| a | b | c\n| d | e |\n"), [
    { en: "a", zh: "b", aliases: [] },
    { en: "d", zh: "e", aliases: [] },
  ]);
});

test("parseGlossary：数据行迁移前后逐条不变——期望值取自迁移前 handoff.mjs 实现（表头用旧实现亦跳过的 English Term，两端可直接对比）", () => {
  const g = parseGlossary(
    "# 术语表\n\n| English Term | Translation | Context |\n|---|---|---|\n" +
      "| pipeline | 管线 | 语境 |\n| MCP | [KEEP] | 缩写 |\n| harness | 外壳/客户端 | 语境 |\n" +
      "| steering | 掌舵 / 引导 / 驾驭 | 语境 |\n| slash-only | / | c |\n| | 空首列 | c |\n| 空次列 | | c |\n" +
      "| keep-lower | [keep] | c |\n| keep-embedded | 前缀 [KEEP] 后缀 | c |\n| two-cells | 两列 |\n|---|---|---|\n" +
      "| after-second-separator | 分隔行后 | c |\n| -dash-first | 以短横开头 | c |\n  | indented | 不以 | 开头 |\n| trailing-no-pipe | 无尾竖线\n"
  );
  assert.deepEqual(g, [
    { en: "pipeline", zh: "管线", aliases: [] },
    { en: "harness", zh: "外壳", aliases: ["客户端"] },
    { en: "steering", zh: "掌舵", aliases: ["引导", "驾驭"] },
    // `/` 单独成列：split + filter 后无主译名 → zh 为 undefined（迁移前既有行为，原样保留；钉住以防未经评估的改动）
    { en: "slash-only", zh: undefined, aliases: [] },
    { en: "keep-embedded", zh: "前缀 [KEEP] 后缀", aliases: [] },
    { en: "two-cells", zh: "两列", aliases: [] },
    { en: "after-second-separator", zh: "分隔行后", aliases: [] },
  ]);
});

// ---------- 形态归一 ----------

test("enVariants：+s / +es（s/x/z/ch/sh）/ y→ies，大小写归一——迁移前输出钉住", () => {
  assert.deepEqual(enVariants("pipeline"), ["pipeline", "pipelines"]);
  assert.deepEqual(enVariants("batch"), ["batch", "batches"]);
  assert.deepEqual(enVariants("BUS"), ["bus", "buses"]);
  assert.deepEqual(enVariants("ox"), ["ox", "oxes"]);
  assert.deepEqual(enVariants("buzz"), ["buzz", "buzzes"]);
  assert.deepEqual(enVariants("coach"), ["coach", "coaches"]);
  assert.deepEqual(enVariants("mesh"), ["mesh", "meshes"]);
  assert.deepEqual(enVariants("capability"), ["capability", "capabilities"]);
  assert.deepEqual(enVariants("Agent"), ["agent", "agents"]);
});

test("surfaceVariants：大小写保持——本身 / 复数（y→ies、s/x/z/ch/sh 加 es、其余加 s）/ 单数（小写 s 且前一字符非 s/i/u）/ 去重", () => {
  assert.deepEqual(surfaceVariants("policy"), ["policy", "policies"]);
  assert.deepEqual(surfaceVariants("Policy"), ["Policy", "Policies"], "大小写保持");
  assert.deepEqual(surfaceVariants("box"), ["box", "boxes"]);
  assert.deepEqual(surfaceVariants("coach"), ["coach", "coaches"]);
  assert.deepEqual(surfaceVariants("mesh"), ["mesh", "meshes"]);
  assert.deepEqual(surfaceVariants("Agent"), ["Agent", "Agents"]);
  // 反例：本身以 s 结尾但前一字符是 s/i/u 的词不产生单数形
  assert.deepEqual(surfaceVariants("bus"), ["bus", "buses"]);
  assert.deepEqual(surfaceVariants("class"), ["class", "classes"]);
  assert.ok(!surfaceVariants("analysis").includes("analysi"), "i+s 结尾不去 s");
  // D7 动机例：条目 IDs 的单数形 ID 是正文合法形态（复数形按规则机械派生，正文不会出现，无害）；
  // 大写 S 结尾不算"小写 s 结尾" → 无单数形
  assert.deepEqual(surfaceVariants("IDs"), ["IDs", "IDses", "ID"]);
  assert.deepEqual(surfaceVariants("IDS"), ["IDS", "IDSes"]);
  assert.deepEqual(surfaceVariants("toggles"), ["toggles", "toggleses", "toggle"]);
  for (const t of ["policy", "IDs", "toggles", "coach", "bus", "class"]) {
    assert.equal(new Set(surfaceVariants(t)).size, surfaceVariants(t).length, `${t}：去重`);
  }
});

test("annoKey：小写；词尾 s 归一（前一字符非 s/i/u 且长度 >3）——«agent» 与 «Agents» 同键；短词与 s/i/u+s 不动", () => {
  assert.equal(annoKey("Agents"), "agent");
  assert.equal(annoKey("agent"), "agent");
  assert.equal(annoKey("Agent"), "agent");
  assert.equal(annoKey("agents"), annoKey("agent"), "D6：同判");
  assert.equal(annoKey("docs"), "doc");
  assert.equal(annoKey("cats"), "cat", "长度 4 过门槛");
  assert.equal(annoKey("the agents"), "the agent");
  // 长度 ≤3 不去 s
  assert.equal(annoKey("bus"), "bus");
  assert.equal(annoKey("gas"), "gas");
  assert.equal(annoKey("IDs"), "ids");
  assert.equal(annoKey("IDS"), "ids");
  // 前一字符是 s/i/u 不去 s
  assert.equal(annoKey("class"), "class");
  assert.equal(annoKey("boss"), "boss");
  assert.equal(annoKey("analysis"), "analysis");
  assert.equal(annoKey("virus"), "virus");
  assert.notEqual(annoKey("Agents"), annoKey("agentx"), "反例：不同词不同键");
  assert.equal(annoKey(""), "");
});

// ---------- 结构化解析：迁移前后输出相同（期望值取自迁移前 final-gate.mjs 实现） ----------

const ledgerOf = (s) => {
  const r = parseLedger(s);
  return { keep: [...r.keep], drop: [...r.drop] };
};

test("parseLedger 夹具 1/3：保留/删除集合，→ 与 -> 均认，无关行忽略——迁移前输出钉住", () => {
  const r = parseLedger("# 台账\n- «alpha» → 保留\n- «beta» -> 删除\n- 无关行\n");
  assert.ok(r.keep instanceof Set && r.drop instanceof Set, "keep / drop 是集合（D14：相同台账行折叠）");
  assert.deepEqual({ keep: [...r.keep], drop: [...r.drop] }, { keep: ["alpha"], drop: ["beta"] });
});

test("parseLedger 夹具 2/3：多词 / 紧贴箭头 / 多余空白 / 大小写敏感 / 重复折叠 / 畸形行不计——迁移前输出钉住", () => {
  assert.deepEqual(
    ledgerOf(
      "# 台账 01\n- «the quick brown fox» → 保留\n-«system»->保留\n-  «spaced term»   →   保留  \n- «intro» →删除\n" +
        "- «Dup» → 保留\n- «Dup» → 保留\n- «Intro» → 删除\n- «malformed» → 删错\n- «arrow-only» →\n" +
        "  - «indented» → 保留\n* «bullet» → 保留\n正文提到 «inline» → 保留 不算\n"
    ),
    { keep: ["the quick brown fox", "system", "spaced term", "Dup"], drop: ["intro", "Intro"] }
  );
});

test("parseLedger 夹具 3/3：空串 / 只有标题（CRLF）→ 两集皆空；CRLF 行尾照常——迁移前输出钉住", () => {
  assert.deepEqual(ledgerOf(""), { keep: [], drop: [] });
  assert.deepEqual(ledgerOf("# 台账 02\n（本 chunk 无 » 标记）\r\n"), { keep: [], drop: [] });
  assert.deepEqual(ledgerOf("- «crlf» → 保留\r\n- «win» -> 删除\r\n"), { keep: ["crlf"], drop: ["win"] });
});

test("parseSpecialPhrases 夹具 1/3：R23 冻结格式（# 注释 / 空行忽略）——迁移前输出钉住", () => {
  assert.deepEqual(parseSpecialPhrases("# 精选表\n\nthe quick brown fox :: 敏捷的棕色狐狸\n\nanother :: 另一个\n"), [
    { en: "the quick brown fox", zh: "敏捷的棕色狐狸" },
    { en: "another", zh: "另一个" },
  ]);
});

test("parseSpecialPhrases 夹具 2/3：两端空白 trim、首个 :: 切分、引用行与 // 行照收、无分隔符与行首 :: 不计、半角冒号不算——迁移前输出钉住", () => {
  assert.deepEqual(
    parseSpecialPhrases(
      "# 精选表\n  the quick brown fox  ::   敏捷的棕色狐狸  \n# 注释行 :: 不算\nno separator line\n:: 开头就是分隔符\n" +
        "a :: b :: c\n> 引用行 :: 算\n// 斜杠注释 :: 也算\n半角冒号: 不算\nx::y\n"
    ),
    [
      { en: "the quick brown fox", zh: "敏捷的棕色狐狸" },
      { en: "a", zh: "b :: c" },
      { en: "> 引用行", zh: "算" },
      { en: "// 斜杠注释", zh: "也算" },
      { en: "x", zh: "y" },
    ]
  );
});

test("parseSpecialPhrases 夹具 3/3：空串 → []；CRLF 行尾与紧贴 :: 照常——迁移前输出钉住", () => {
  assert.deepEqual(parseSpecialPhrases(""), []);
  assert.deepEqual(parseSpecialPhrases("# t\r\n\r\nfoo :: 福\r\nbar::巴\r\n"), [
    { en: "foo", zh: "福" },
    { en: "bar", zh: "巴" },
  ]);
});

// ---------- 模块纪律（S1 / D1 / D2） ----------

test("再导出（D2）：handoff / final-gate / consistency 原路径导出的就是 termbase 的同一函数——import 路径不变", () => {
  assert.equal(handoff.parseGlossary, termbase.parseGlossary);
  assert.equal(handoff.enVariants, termbase.enVariants);
  assert.equal(finalGate.parseLedger, termbase.parseLedger);
  assert.equal(finalGate.parseSpecialPhrases, termbase.parseSpecialPhrases);
  assert.equal(consistency.parseGlossary, termbase.parseGlossary);
});

test("S1 import 纪律：termbase.mjs 只 import node 内建与 ./cli-guard.mjs（status / handoff / verify-mech / final-gate 一个不许有）", () => {
  const src = fs.readFileSync(SCRIPT, "utf-8");
  const specs = [...src.matchAll(/\bfrom\s*["']([^"']+)["']/g)].map((m) => m[1]);
  assert.ok(specs.length >= 1, "夹具自证：源码里有 import 语句");
  for (const s of specs) assert.match(s, /^(node:[a-z_/-]+|\.\/cli-guard\.mjs)$/, `违规 import：${s}`);
  assert.ok(!specs.some((s) => /\/(status|handoff|verify-mech|final-gate)\.mjs$/.test(s)));
});

test("无 CLI 入口：直接以脚本运行 → 退出 0、无任何输出（被 import / 直跑零副作用）", () => {
  const r = spawnSync(process.execPath, [SCRIPT], { encoding: "utf-8" });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, "");
  assert.equal(r.stderr, "");
});

// ---------- 小工具 ----------

test("sha12：sha1 前 12 位十六进制，内容派生（与 handoff / final-gate 同算法）", () => {
  assert.equal(sha12("abc"), "a9993e364706");
  assert.equal(sha12("abc"), crypto.createHash("sha1").update("abc", "utf-8").digest("hex").slice(0, 12));
  assert.match(sha12("中文"), /^[0-9a-f]{12}$/);
  assert.notEqual(sha12("abc"), sha12("abd"));
});

test("writeAtomic：先写 .tmp 再 rename——内容落盘、无 .tmp 残留、覆盖旧件；目录不存在时抛原始错误且不留残件", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tb-"));
  try {
    const file = path.join(dir, "termbase", "candidates-x.md");
    fs.mkdirSync(path.dirname(file));
    writeAtomic(file, "甲\n");
    assert.equal(fs.readFileSync(file, "utf-8"), "甲\n");
    assert.ok(!fs.existsSync(file + ".tmp"), "rename 后无 .tmp 残留");
    writeAtomic(file, "乙\n");
    assert.equal(fs.readFileSync(file, "utf-8"), "乙\n", "覆盖旧件");
    assert.ok(!fs.existsSync(file + ".tmp"));
    const bad = path.join(dir, "nope", "x.md");
    assert.throws(() => writeAtomic(bad, "丙"), (e) => e.code === "ENOENT");
    assert.ok(!fs.existsSync(bad + ".tmp"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
