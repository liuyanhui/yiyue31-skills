// termbase.test.mjs — termbase.mjs 地基模块 + 术语候选提取（术语一致性批 A；TC-A-01 / TC-A-02）
//
// 覆盖：
//   - TA1：parseGlossary 表头结构化识别（S2）——四种表头夹具，解析结果不含表头行、数据行逐条正确
//   - parseGlossary 现行为保留：[KEEP] 跳过 / `/` 拆主译名与别名 / 空列跳过 / 无分隔行分支 / null·空串 → []
//   - parseGlossary 数据行迁移前后逐条不变（期望值取自迁移前 handoff.mjs 实现，删旧实现之前钉住）
//   - enVariants / surfaceVariants / annoKey：单复数与括注归一键（S9、S10）
//   - parseLedger、parseSpecialPhrases 各 3 个夹具：输出 = 迁移前 final-gate.mjs 的输出（删旧实现之前钉住）
//   - 再导出：handoff / final-gate / consistency 原路径导出的是 termbase 的同一函数（D2 单一事实源）
//   - S1 import 纪律：termbase.mjs 只 import node 内建与 ./cli-guard.mjs；被 import 零副作用
//   - sha12 / writeAtomic：内容锚、先写 .tmp 再 rename、无残留、覆盖旧件、失败不吞错
//   - TA2：候选提取（S3 / S4 / S7 的 candidates 部分）——固定夹具逐字节、确定性、视图剥离与 medial 位置规则、
//     停用表、D13 标题行计入频次 + 超限原子块文件名、CLI（退出码 0/1/2/4、--json 形态、源锚与 status.mjs 同值）
//
// 运行：node --test scripts/test/unit/termbase.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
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
  STOP,
  candidateView,
  extractTermCandidates,
  renderCandidates,
} from "../../termbase.mjs";
import * as termbase from "../../termbase.mjs";
import * as handoff from "../../handoff.mjs";
import * as finalGate from "../../final-gate.mjs";
import * as consistency from "../../consistency.mjs";
import { scanWorkdir } from "../../status.mjs";
import { symlinkCliGuard } from "../../cli-guard.mjs";

const SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "termbase.mjs");

// ---------- TA2 CLI 夹具（系统临时目录，仓库内不留产物） ----------

// 迷你工作目录：original 定 title；三个 chunk，其中 chunk 2 用超限原子块文件名 chunk-02X-big.md
const CH1 = "## Mark Zuckerberg speaks with Chan\n"; // 只有标题行
const CH2 = "Zuckerberg said so. Later, Zuckerberg repeated it, and Sandberg agreed.\n"; // Zuckerberg 正文 2 次（行首那次算出现）
const CH3 = "### Sheryl Sandberg replies\n\nNothing else here.\n"; // Sandberg 在标题行 1 次
const CHUNKS = () => [{ nn: 1, text: CH1 }, { nn: 2, text: CH2 }, { nn: 3, text: CH3 }];
const mkWorkdir = (title) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ta2-"));
  fs.writeFileSync(path.join(dir, `original-${title}.md`), "# Source\n\nMark Zuckerberg spoke.\n", "utf-8");
  fs.mkdirSync(path.join(dir, "chunks"));
  fs.writeFileSync(path.join(dir, "chunks", "chunk-01-intro.md"), CH1, "utf-8");
  fs.writeFileSync(path.join(dir, "chunks", "chunk-02X-big.md"), CH2, "utf-8");
  fs.writeFileSync(path.join(dir, "chunks", "chunk-03-tail.md"), CH3, "utf-8");
  return dir;
};
const cli = (args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf-8" });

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

test("TA2-11 CLI 入口：无参数 → 打印用法、exit 1；--help → exit 0；缺 --verb / 未知动词 → exit 1 + stderr 提示且不写盘；被 import 零副作用", () => {
  // 同级脚本惯例（status.mjs / handoff.mjs）：无位置参数 → 用法 + exit 1；--help → exit 0；动词错 → exit 1
  const none = cli([]);
  assert.equal(none.status, 1);
  assert.ok(none.stdout.includes("termbase.mjs —") && none.stdout.includes("--verb candidates"), none.stdout);
  assert.equal(none.stderr, "");
  const help = cli(["--help"]);
  assert.equal(help.status, 0);
  assert.equal(help.stdout, none.stdout, "--help 与无参数打印同一份用法");
  const dir = mkWorkdir("arg");
  try {
    const noVerb = cli([dir]);
    assert.equal(noVerb.status, 1);
    assert.ok(noVerb.stderr.includes("缺 --verb"), noVerb.stderr);
    assert.equal(noVerb.stdout, "");
    const bad = cli([dir, "--verb", "bogus"]);
    assert.equal(bad.status, 1);
    assert.ok(bad.stderr.includes("未知动词：bogus"), bad.stderr);
    assert.equal(bad.stdout, "");
    assert.equal(cli([dir, "--verb"]).status, 1, "--verb 后无值按缺省处理");
    assert.ok(!fs.existsSync(path.join(dir, "termbase")), "用法错不写盘");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  // 被 import 零副作用（TC-A-01 的"直跑无输出"用例因有了 CLI 而由本用例接管）
  const imp = spawnSync(process.execPath, ["--input-type=module", "-e", `import(${JSON.stringify(pathToFileURL(SCRIPT).href)})`], { encoding: "utf-8" });
  assert.equal(imp.status, 0, imp.stderr);
  assert.equal(imp.stdout, "");
  assert.equal(imp.stderr, "");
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

// ---------- TA2：候选提取 / 候选件 / CLI（S3、S4、S7 的 candidates 部分；TC-A-02） ----------
//
// 钉死字符串先按 S3 规则手算、再拿程序输出对照，两边一致才钉（不是程序出什么就钉什么）。

// 单 chunk 夹具的逐行手算（行号 = 数组下标 + 1）：
//   L1  标题行：不产生候选（Raises / Funding 不入）；CoreWeave 已在正文入候选，此处计 1 次（D13）
//   L3  CoreWeave（camel）；Nvidia（medial，左端 h）；US（caps）；July、English 是 medial 形状但被停用表拦；
//       OK、AI 是 caps 形状但被停用表拦；The 在句首（左端 .）不入
//   L4  URL https://example.com/OpenRouter 与裸域名 MetaPlatform.com 整段剥掉（OpenRouter / MetaPlatform 不入）；
//       行内代码 `SaaS` 剥掉（SaaS 不入）；See 在行首不入
//   L6-9 围栏：GPT、AzureOpenAI 不入；围栏里的那次 US 不计频次
//   L11 列表项：camel 不受位置限制，CoreWeave 再计 1；GPU（caps）
//   L12 HTML 标签整段剥掉（Zuckerberg 不入）；Nvidia 再计 1（左端 y）；EU（caps）；Backed 在行首不入
//   L14-17 表格：Vendor / Share 单元首（左端 |）不入；CoreWeave 在单元首仍入（camel 无位置规则）；OpenAI 入
//   → CoreWeave 4（正文 3 + 标题 1）、Nvidia 2、US 1、GPU 1、EU 1、OpenAI 1；码位序 CoreWeave < EU < GPU < Nvidia < OpenAI < US
const FIX1 = [
  "# CoreWeave Raises Funding",
  "",
  "CoreWeave raised a round with Nvidia in July 2026. The deal was OK for US investors and AI firms, in English.",
  "See https://example.com/OpenRouter and `SaaS` for details; visit MetaPlatform.com today.",
  "",
  "```python",
  "GPT = 3",
  "US = 3",
  "AzureOpenAI = 1",
  "```",
  "",
  "- CoreWeave leads the GPU market.",
  "Backed by Nvidia <img alt=\"Zuckerberg\" src=\"z.png\"> it filed in the EU.",
  "",
  "| Vendor | Share |",
  "|---|---|---|",
  "| CoreWeave | 40% |",
  "| OpenAI | 35% |",
  "",
].join("\n");
const FIX1_EXPECTED = [
  "# 机器生成（termbase.mjs）——勿手改；重跑覆盖",
  "# 源锚：原文 sha abcdef012345｜chunk 1 个｜候选 6 个",
  "| 候选 | 频次 | 首现 chunk | 类别 |",
  "|---|---|---|---|",
  "| CoreWeave | 4 | 01 | camel |",
  "| EU | 1 | 01 | caps |",
  "| GPU | 1 | 01 | caps |",
  "| Nvidia | 2 | 01 | medial |",
  "| OpenAI | 1 | 01 | camel |",
  "| US | 1 | 01 | caps |",
  "",
].join("\n");

test("TA2-1 固定夹具（围栏 / 行内代码 / URL / 裸域名 / HTML 标签 / ATX 标题 / 列表项 / 表格行 / 句中大写词 / 鸟形词 / 两字母全大写 / 月份 / 停用词）：候选件输出逐字节等于钉死字符串，且非空", () => {
  const out = renderCandidates(extractTermCandidates([{ nn: 1, text: FIX1 }]).candidates, { originalSha: "abcdef012345", chunkCount: 1 });
  assert.ok(FIX1_EXPECTED.length > 0 && out.length > 0, "钉死字符串与输出都非空");
  assert.equal(out, FIX1_EXPECTED);
  assert.deepEqual(candidateView(FIX1).headings, ["# CoreWeave Raises Funding"], "标题行被分离出正文视图");
});

test("TA2-2 确定性：同输入连跑两次字节相同；产物不含时间戳", () => {
  const chunks = [{ nn: 1, text: FIX1 }, { nn: 2, text: "## CoreWeave again\n\nAnother Nvidia take, with EU and US.\n" }];
  const run = () => renderCandidates(extractTermCandidates(chunks).candidates, { originalSha: "0123456789ab", chunkCount: 2 });
  const a = run();
  assert.ok(Buffer.from(run(), "utf-8").equals(Buffer.from(a, "utf-8")), "两次渲染字节相同");
  assert.deepEqual(extractTermCandidates(chunks), extractTermCandidates(chunks), "结构化结果深相等");
  assert.deepEqual(extractTermCandidates(chunks).candidates, extractTermCandidates([...chunks].reverse()).candidates, "入参顺序颠倒结果不变");
  // 不含时间戳：无 ISO 日期、无时分秒
  assert.doesNotMatch(a, /\d{4}-\d{2}-\d{2}/);
  assert.doesNotMatch(a, /\d{2}:\d{2}/);
});

const probe = (text) => extractTermCandidates([{ nn: 1, text }]).candidates.map((c) => c.term);

test("TA2-3 视图剥离与位置规则：围栏内 / 行内代码内 / URL 内的词不入候选；只在标题行里出现的词不入；行首、句首、列表标记后、表格单元首的词不入 medial", () => {
  // 四类剥离 + 标题行：只有正文里的 Anchor（medial）、EU / US（caps）、CamelCase（camel）入
  const FIX3 = [
    "# HeadingOnly CamelHeading HTS",
    "",
    "Text with Anchor and EU US CamelCase here.",
    "",
    "```",
    "FencedOnly FencedCamel FTS",
    "```",
    "",
    "Inline `InlineOnly IOC` here. Link https://example.com/UrlOnly/URS now.",
    "",
  ].join("\n");
  assert.deepEqual(extractTermCandidates([{ nn: 1, text: FIX3 }]).candidates, [
    { term: "Anchor", count: 1, firstNn: 1, kind: "medial" },
    { term: "CamelCase", count: 1, firstNn: 1, kind: "camel" },
    { term: "EU", count: 1, firstNn: 1, kind: "caps" },
    { term: "US", count: 1, firstNn: 1, kind: "caps" },
  ]);
  assert.deepEqual(candidateView(FIX3).headings, ["# HeadingOnly CamelHeading HTS"]);
  assert.deepEqual(probe("~~~\nTildedOnly TTS\n~~~\n"), [], "~~~ 围栏同剥");
  // 全部被排除 → 候选 0 个，仍渲染表头（列出全部候选，不限频次）
  assert.equal(
    renderCandidates([], { originalSha: "000000000000", chunkCount: 1 }),
    "# 机器生成（termbase.mjs）——勿手改；重跑覆盖\n# 源锚：原文 sha 000000000000｜chunk 1 个｜候选 0 个\n| 候选 | 频次 | 首现 chunk | 类别 |\n|---|---|---|---|\n"
  );
  // medial 位置规则：左端字符（S3 集合逐字）→ 跳过
  for (const ch of [".", "!", "?", "…", ":", ";", "(", "[", "\"", "“", "‘", "'", "*", "|", ">", "/", "-", "—", "–"]) {
    assert.deepEqual(probe(`Pre ${ch} Zeta tail.`), [], `左端字符 ${JSON.stringify(ch)} → 不入 medial`);
  }
  assert.deepEqual(probe("Zeta starts the line."), [], "行首");
  assert.deepEqual(probe("  Zeta indented."), [], "缩进行首（左去空白为空）");
  assert.deepEqual(probe("- Zeta item"), [], "列表标记后的首词（-）");
  assert.deepEqual(probe("* Zeta item"), [], "列表标记后的首词（*）");
  assert.deepEqual(probe("1. Zeta item"), [], "有序列表标记后的首词");
  assert.deepEqual(probe("| Zeta | two |"), [], "表格单元首词");
  assert.deepEqual(probe("> Zeta quoted"), [], "引用首词");
  // 对照：句中入（逗号、右单引号不在跳过集合）
  assert.deepEqual(probe("Pre Zeta tail."), ["Zeta"]);
  assert.deepEqual(probe("Pre, Zeta tail."), ["Zeta"]);
  assert.deepEqual(probe("Pre’ Zeta tail."), ["Zeta"]);
  // 位置规则只管 medial：camel / caps 在行首、列表标记后、单元首照样入
  assert.deepEqual(probe("CoreWeave starts."), ["CoreWeave"]);
  assert.deepEqual(probe("- CoreWeave item"), ["CoreWeave"]);
  assert.deepEqual(probe("| CoreWeave | EU |"), ["CoreWeave", "EU"]);
});

// S3 初稿停用表全文（TC-A-04 标定后若有增删，同步改此处——让改表成为一次有意识的改动）
const STOP_S3 = [
  "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December",
  "Jan", "Feb", "Mar", "Apr", "Jun", "Jul", "Aug", "Sep", "Sept", "Oct", "Nov", "Dec",
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
  "Africa", "African", "America", "American", "Americans", "Asia", "Asian", "Britain", "British", "California", "China",
  "Chinese", "England", "English", "Europe", "European", "France", "French", "Germany", "German", "India", "Indian",
  "Italy", "Italian", "Japan", "Japanese", "Korea", "Korean", "Middle", "East", "Russia", "Russian", "Spain", "Spanish",
  "Taiwan", "Taiwanese", "Texas", "Washington", "United", "States",
  "AI", "OK",
];

test("TA2-4 停用表：US、EU 入 caps；July、Jan 不入；STOP 与 S3 初稿全文逐字一致，每个停用词放在句中也不入", () => {
  // The 在行首不入；July、Jan 是 medial 形状（左端 n）但被停用表拦；AI、OK 是 caps 形状但被停用表拦
  assert.deepEqual(extractTermCandidates([{ nn: 1, text: "The US and the EU met in July, then in Jan; AI said OK." }]).candidates, [
    { term: "EU", count: 1, firstNn: 1, kind: "caps" },
    { term: "US", count: 1, firstNn: 1, kind: "caps" },
  ]);
  assert.deepEqual([...STOP].sort(), [...STOP_S3].sort(), "STOP 全文 = S3 初稿");
  // 每个停用词各占一行、放在句中位置（全是 medial 或 caps 形状，不被拦就必入候选）→ 一个都不入
  const text = STOP_S3.map((w, i) => `w${i} ${w} t${i}`).join("\n");
  assert.deepEqual(extractTermCandidates([{ nn: 1, text }]).candidates, []);
  // 停用表按原样匹配；May 作姓氏时由标定人工补登，不改表
  assert.deepEqual(probe("with May Smith."), ["Smith"]);
});

// 迷你工作目录：original 定 title；三个 chunk，其中 chunk 2 用超限原子块文件名 chunk-02X-big.md
// （定义见文件顶部 SCRIPT 之后）

test("TA2-5 D13：正文 2 次 + 标题 1 次的词 count 为 3、firstNn 取最早那处（标题所在的 chunk 1）；CLI 把 chunk-02X-big.md 当作 chunk 2 读入", () => {
  // Zuckerberg：正文 2（chunk 2）+ 标题 1（chunk 1）= 3，首现 chunk 1；Sandberg：正文 1（chunk 2）+ 标题 1（chunk 3）= 2，首现 chunk 2；
  // Chan / Mark / Sheryl 只在标题行里 → 不入候选
  const expected = [
    { term: "Sandberg", count: 2, firstNn: 2, kind: "medial" },
    { term: "Zuckerberg", count: 3, firstNn: 1, kind: "medial" },
  ];
  assert.deepEqual(extractTermCandidates(CHUNKS()).candidates, expected);
  assert.deepEqual(extractTermCandidates(CHUNKS().reverse()).candidates, expected, "入参顺序颠倒结果不变");
  assert.equal(extractTermCandidates([{ nn: 2, text: CH2 }]).candidates.find((c) => c.term === "Zuckerberg").count, 2, "没有标题行那个 chunk 时只剩正文的 2 次");
  // CLI：文件名 chunk-02X-big.md → nn 2（Sandberg 首现 02、chunk 计 3 个）
  const dir = mkWorkdir("soai");
  try {
    const r = cli([dir, "--verb", "candidates", "--json"]);
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(r.stdout).candidates, expected);
    const file = fs.readFileSync(path.join(dir, "termbase", "candidates-soai.md"), "utf-8");
    assert.equal(file, [
      "# 机器生成（termbase.mjs）——勿手改；重跑覆盖",
      `# 源锚：原文 sha ${sha12(fs.readFileSync(path.join(dir, "original-soai.md"), "utf-8"))}｜chunk 3 个｜候选 2 个`,
      "| 候选 | 频次 | 首现 chunk | 类别 |",
      "|---|---|---|---|",
      "| Sandberg | 2 | 02 | medial |",
      "| Zuckerberg | 3 | 01 | medial |",
      "",
    ].join("\n"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA2-6 CLI 工作目录异常 → exit 2：缺 original 的目录；有 original 但 chunks/ 无 chunk 文件的目录；--json 出 { exitCode, errors }；不写任何文件", () => {
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), "ta2-empty-"));
  try {
    const r = cli([empty, "--verb", "candidates"]);
    assert.equal(r.status, 2, r.stderr);
    assert.ok(r.stderr.includes("缺 original-<title>.md"), r.stderr);
    assert.equal(r.stdout, "");
    assert.ok(!fs.existsSync(path.join(empty, "termbase")), "出错不建目录");
    const rj = cli([empty, "--verb", "candidates", "--json"]);
    assert.equal(rj.status, 2);
    assert.deepEqual(JSON.parse(rj.stdout), { exitCode: 2, errors: ["缺 original-<title>.md（未初始化的工作目录？）"] });
    assert.equal(rj.stderr, "", "--json 时错误只走 stdout 的 JSON");
  } finally {
    fs.rmSync(empty, { recursive: true, force: true });
  }
  const noChunks = fs.mkdtempSync(path.join(os.tmpdir(), "ta2-nochunks-"));
  try {
    fs.writeFileSync(path.join(noChunks, "original-x.md"), "# x\n", "utf-8");
    const r = cli([noChunks, "--verb", "candidates"]);
    assert.equal(r.status, 2, r.stderr);
    assert.ok(r.stderr.includes("chunks/"), r.stderr);
    fs.mkdirSync(path.join(noChunks, "chunks"));
    fs.writeFileSync(path.join(noChunks, "chunks", "notes.md"), "Not a chunk with CoreWeave.\n", "utf-8"); // 不匹配 chunk-(\d{2,3})X?- 的文件不算
    assert.equal(cli([noChunks, "--verb", "candidates"]).status, 2, "chunks/ 在但无 chunk 文件");
    assert.ok(!fs.existsSync(path.join(noChunks, "termbase")), "出错不建目录");
  } finally {
    fs.rmSync(noChunks, { recursive: true, force: true });
  }
});

test("TA2-7 CLI 正常目录写出 termbase/candidates-<title>.md：目录自动建、内容 = 纯函数渲染、无 .tmp 残留、重跑字节相同", () => {
  const dir = mkWorkdir("acme");
  try {
    const out = path.join(dir, "termbase", "candidates-acme.md");
    assert.ok(!fs.existsSync(path.join(dir, "termbase")), "夹具自证：起初无 termbase/");
    const r1 = cli([dir, "--verb", "candidates"]);
    assert.equal(r1.status, 0, r1.stderr);
    assert.ok(r1.stdout.includes("termbase/candidates-acme.md") && r1.stdout.includes("候选 2 个"), r1.stdout);
    assert.ok(fs.existsSync(out), "文件落盘");
    assert.ok(!fs.existsSync(out + ".tmp"), "rename 后无 .tmp 残留");
    const bytes1 = fs.readFileSync(out);
    const pure = renderCandidates(extractTermCandidates(CHUNKS()).candidates, {
      originalSha: sha12(fs.readFileSync(path.join(dir, "original-acme.md"), "utf-8")),
      chunkCount: 3,
    });
    assert.equal(bytes1.toString("utf-8"), pure, "落盘内容 = 纯函数渲染");
    const r2 = cli([dir, "--verb", "candidates"]);
    assert.equal(r2.status, 0, r2.stderr);
    assert.ok(fs.readFileSync(out).equals(bytes1), "重跑字节相同");
    assert.ok(!fs.existsSync(out + ".tmp"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA2-8 CLI 经 symlink 调用 → exit 4 + stderr 警示（S3⑤ 守卫先于 CLI 入口，--help 也不放行）", () => {
  assert.equal(symlinkCliGuard(SCRIPT), null, "真实路径直连不命中");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ta2-link-"));
  try {
    const fake = path.join(tmp, "fake-termbase.mjs");
    fs.symlinkSync(SCRIPT, fake);
    const r = spawnSync(process.execPath, [fake, "--help"], { encoding: "utf-8" });
    assert.equal(r.status, 4, r.stderr);
    assert.ok(r.stderr.includes("symlink 防呆") && r.stderr.includes(SCRIPT), r.stderr);
    assert.equal(r.stdout, "", "--help 未被放行");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("TA2-9 CLI --json 形态：{ candidates, outPath }（恰两键）；candidates 与纯函数结果深相等", () => {
  const dir = mkWorkdir("jsn");
  try {
    const r = cli([dir, "--verb", "candidates", "--json"]);
    assert.equal(r.status, 0, r.stderr);
    const j = JSON.parse(r.stdout);
    assert.deepEqual(Object.keys(j).sort(), ["candidates", "outPath"]);
    assert.equal(j.outPath, path.join(dir, "termbase", "candidates-jsn.md"));
    assert.deepEqual(j.candidates, extractTermCandidates(CHUNKS()).candidates);
    assert.equal(r.stderr, "");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA2-10 源锚同值：候选件头部的原文 sha == status.mjs scanWorkdir 的 inv.originalSha（fileSha 算法）；原文改动锚跟着变", () => {
  const dir = mkWorkdir("sha");
  try {
    const outFile = path.join(dir, "termbase", "candidates-sha.md");
    const originalFile = path.join(dir, "original-sha.md");
    const run = () => {
      const r = cli([dir, "--verb", "candidates"]);
      assert.equal(r.status, 0, r.stderr);
      const m = fs.readFileSync(outFile, "utf-8").match(/^# 源锚：原文 sha ([0-9a-f]{12})｜chunk 3 个｜候选 2 个$/m);
      assert.ok(m, "头部有 12 位 sha 锚");
      return m[1];
    };
    const sha = run();
    // status.mjs:375 的口径：inv.originalSha = fileSha(inv.originalFile)——终检手里只有它，重渲染后要与落盘件逐字相等
    assert.equal(sha, scanWorkdir(dir).originalSha, "与 scanWorkdir 同值");
    // fileSha 算法逐字（status.mjs:71）：sha12(fs.readFileSync(p, "utf-8"))
    assert.equal(sha, sha12(fs.readFileSync(originalFile, "utf-8")));
    assert.equal(sha, crypto.createHash("sha1").update(fs.readFileSync(originalFile, "utf-8"), "utf-8").digest("hex").slice(0, 12));
    // 内容派生而非时间戳：原文一改锚就变，且仍与 scanWorkdir 同值
    fs.writeFileSync(originalFile, "# Source\n\nChanged.\n", "utf-8");
    const sha2 = run();
    assert.notEqual(sha2, sha);
    assert.equal(sha2, scanWorkdir(dir).originalSha);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
