// termbase.test.mjs — termbase.mjs 地基模块 + 术语候选提取 + 覆盖判定（术语一致性批 A；TC-A-01 / TC-A-02 / TC-A-03）
//
// 覆盖：
//   - TA1：parseGlossary 表头结构化识别（S2）——四种表头夹具，解析结果不含表头行、数据行逐条正确；
//     无分隔行分支的表头整格判定（裁定 #9：Terminal 这类首行条目不丢）
//   - parseGlossary 现行为保留：[KEEP] 跳过 / `/` 拆主译名与别名 / 空列跳过 / 无分隔行分支 / null·空串 → []
//   - parseGlossary 数据行迁移前后逐条不变（期望值取自迁移前 handoff.mjs 实现，删旧实现之前钉住；次列只有 `/` 的行自 S28 起除外）
//   - enVariants / surfaceVariants / annoKey：单复数与括注归一键（S9、S10）
//   - parseLedger、parseSpecialPhrases 各 3 个夹具：输出 = 迁移前 final-gate.mjs 的输出（删旧实现之前钉住）
//   - 再导出：handoff / final-gate / consistency 原路径导出的是 termbase 的同一函数（D2 单一事实源）
//   - S1 import 纪律：termbase.mjs 只 import node 内建与 ./cli-guard.mjs；被 import 零副作用
//   - sha12 / writeAtomic：内容锚、先写 .tmp 再 rename、无残留、覆盖旧件、失败不吞错
//   - TA2：候选提取（S3 / S4 / S7 的 candidates 部分）——固定夹具逐字节、确定性、视图剥离与 medial 位置规则
//     （TA2-3 初稿跳过字符仍跳；TA2-12 终稿白名单：字母 / 数字 / 逗号 / 右括号右引号 / 列表连接符 / 提及符）、
//     停用表（TA2-4 终稿全文 258 条）、词尾不含拉丁扩展字母（TA2-13）、D13 标题行计入频次 + 超限原子块文件名、
//     CLI（退出码 0/1/2/4、--json 形态、源锚与 status.mjs 同值）；
//     名字跨度（TC-A-11）：TA2-14 多词成候选、TA2-15 连字符与版本号、TA2-16 跨度边界、TA2-17 不以句首功能词起头、
//     TA2-18 位置规则看起点、TA2-19 停用表对多词跨度、TA2-20 小写佐证、TA2-21 D13 与多词跨度
//   - loadRegistry（S5）：前四键与 loadKeepList 逐键相同、ignored 过滤、失败文案逐字相同
//   - TA3：覆盖关卡（S7 的 coverage 部分）——退出码 0 / 1 / 2 / 4、--json 形态、只读性、无 keep-list 按空表
//   - TA4：落位判定（S6）——整串相等不做子串包含、单向单复数、ignored 理由非空、四类 WARN 及其边界、
//     落盘候选件被篡改判定不变；语境内的词级包含（TC-A-11）：TA4-8 正例、TA4-9 每一处都要被包住、
//     TA4-10 条目出现的认法、TA4-11 contained 参数、TA4-12 嵌套条目、TA4-13 CLI
//   - TB1 / TB2 / TB3（批 B 的 termbase 地基，TC-B-01）：glossary 的义项读取 parseGlossaryContexts（S14）、译者回传台账
//     parseReturnLedger（S17）、归并判定 resolveReturns 与 coverage 的 returned / returns（S18；含 CLI 读回传件）
//   - TB6-T1 / TB6-T2：projectionBody（S19）与 findGlossaryFile（S19 / S20 共用的选表规则）——两者是 TB6 那一路的地基，
//     前缀归 TB6，编号带 T 标明用例在 termbase.test（verify-mech.test 的 TB6 用例从 TB6-1 起号，互不相扰）
//   - TC-E-01（S32 共用件第一步）TE1-T1 / TE1-T2：保留版式的替换助手 blankKeepNewlines、HTML 注释与元信息行两条正则常量
//     （只配 String.prototype.replace 用）——consistency ① 的掩码视图取它们
//   - TC-E-02（S32 共用件第二步 + 第 7 条）TE1-T3…T6：七条剥离正则常量（配 replace / match 用、逐条行为手算）、取样视图 sampleView
//     （去围栏 / SVG / HTML 注释 / 元信息行 / 文件开头的 YAML 头——以分隔线开头的不算；行内代码 / URL / 裸域名 / HTML 标签留着）、
//     candidateView 改取常量后 body 逐字节不变（TE1-T5 是钉子）、九条常量的 .source 只在 termbase.mjs 里各一份（TE1-T6）
//   - TC-E-04（S34）TE3-T1…T7：labelAnnotationMatches（标签段上的括注、行号、与现行取法逐条相同）、labelOnlyKeys、同 chunk 按位置去掉
//     标签段上的括注；粗体整句 / 行中加粗 / 表格单元格 / 不带粗体的标签行照判（TE3-T5 是钉子）
//   - TC-E-07（S37）TE6-1 / TE6-2：candidateView 剥 URL（localhost:8080 / IP 地址的 URL——裸域名那一步剥不掉）与剥 HTML 标签
//     （标签属性里的词）的直接钉子（改前绿；TE1-T5 是间接钉子）
//   - TC-E-08（S38.1）TE7-1 / TE7-2 / TE7-7：glossary 数据区再出现的分隔行按 SEPARATOR_RE 判（带对齐冒号的不成幻影条目、带空白的不成条目）；
//     首列以 - 起头的非分隔行开始成条目（既有用例"数据行迁移前后逐条不变"的期望值因此多一行——S38.1 明示的例外）；TE7-13（评估后补的钉子：SEPARATOR_RE 只认短横与冒号）
//     TC-F（2026-12-31）：TF5-1（改前绿的钉子：HTML_TAG_RE 也剥大写 / 混合大小写的标签，S44）、TF4-1 / TF4-2（改前红：带内部空白的分隔行在两处表头判定里也认，S43）与 TF4-3（去空白只去空白）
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
  loadRegistry,
  resolveCoverage,
  judgeCoverage,
  findDuplicateKeeps,
  isExemptAnnotation,
  isPathOrDomain,
  englishAnnotationMatches,
  fenceAwareAnnotationMatches,
  duplicateAnnotations,
  parseGlossaryContexts,
  parseReturnLedger,
  resolveReturns,
  projectionBody,
  findGlossaryFile,
} from "../../termbase.mjs";
import * as termbase from "../../termbase.mjs";
import * as handoff from "../../handoff.mjs";
import * as finalGate from "../../final-gate.mjs";
import * as consistency from "../../consistency.mjs";
import * as verifyMech from "../../verify-mech.mjs";
import { scanWorkdir } from "../../status.mjs";
import { symlinkCliGuard } from "../../cli-guard.mjs";
import { loadKeepList, checkKeepList } from "../../verify-mech.mjs";

const SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "termbase.mjs");

// ---------- TA2 CLI 夹具（系统临时目录，仓库内不留产物） ----------

// 迷你工作目录：original 定 title；三个 chunk，其中 chunk 2 用超限原子块文件名 chunk-02X-big.md
const CH1 = "## Zuckerberg speaks with Chan\n"; // 只有标题行（标题里 Zuckerberg 独占成词；TC-A-11 起标题里的 Mark Zuckerberg 会并成跨度，单词名就不计了）
const CH2 = "Zuckerberg said so. Later, Zuckerberg repeated it, and Sandberg agreed.\n"; // Zuckerberg 正文 2 次（行首那次算出现）
const CH3 = "### Sandberg replies\n\nNothing else here.\n"; // Sandberg 在标题行 1 次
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

test("TA1 表头收紧（执行计划 §1.4 #9）：无分隔行时首列整格判定——首列由 english / term / 英文 / 术语构成（大小写不敏感、可组合）才是表头；Terminal、Determinantal 这类含表头字样的首行条目不丢；带分隔行的表不受影响", () => {
  const ROW = { en: "agent", zh: "智能体", aliases: [] };
  // 正例：整格是表头词（或其组合）→ 跳过
  for (const h of ["English", "english", "English Term", "ENGLISH  TERM", "英文", "术语", "英文术语", "英文 术语", "英文 term"]) {
    assert.deepEqual(parseGlossary(`| ${h} | 译名 |\n| agent | 智能体 |\n`), [ROW], `表头「${h}」`);
  }
  // 反例：含表头字样但不是整格 → 是数据行，一行不丢（收紧前被未锚定的 /english|term|英文|术语/i 当表头丢掉）
  for (const en of ["Terminal", "Determinantal", "Terms", "subterm", "terminology", "Englishman", "英文术语表"]) {
    assert.deepEqual(parseGlossary(`| ${en} | 译名 |\n| agent | 智能体 |\n`), [{ en, zh: "译名", aliases: [] }, ROW], `首行条目「${en}」`);
  }
  // 表头判定只看第一条表格行；带分隔行的表照旧按结构识别（分隔行之上的全跳，之下的照收）
  assert.deepEqual(parseGlossary("| English | 译名 |\n| Terminal | 终端 |\n"), [{ en: "Terminal", zh: "终端", aliases: [] }]);
  assert.deepEqual(parseGlossary("| 英文术语 | 译名 |\n|---|---|\n| Term | 术语 |\n| Terminal | 终端 |\n"), [
    { en: "Term", zh: "术语", aliases: [] },
    { en: "Terminal", zh: "终端", aliases: [] },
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

test("parseGlossary：数据行迁移前后逐条不变（次列只有 `/` 的行除外——S28 第 3 处）——期望值取自迁移前 handoff.mjs 实现（表头用旧实现亦跳过的 English Term，两端可直接对比。订正 2026-12-29，S38.1 / TC-E-08：夹具里的 -dash-first 行自此开始成条目——以前靠「首列以 - 起头就跳」顺带跳掉，期望值多一行）", () => {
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
    // 次列只有 `/` 的行（slash-only）自 S28 / TC-D-03 起不成条目
    { en: "keep-embedded", zh: "前缀 [KEEP] 后缀", aliases: [] },
    { en: "two-cells", zh: "两列", aliases: [] },
    { en: "after-second-separator", zh: "分隔行后", aliases: [] },
    // S38.1 / TC-E-08：首列以 - 起头的非分隔行自此成条目（以前靠"以 - 起头就跳"顺带跳掉）
    { en: "-dash-first", zh: "以短横开头", aliases: [] },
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

// ---------- TA6：括注重复（S9；TC-A-06）——跨 chunk 聚合在此（TA6-1 / TA6-2）；URL 与精选表左值的豁免、同 chunk 在
// verify-mech.test.mjs（TA6-3 / TA6-4）；文件路径与裸域名的豁免在此（TA6-5 / TA6-6；TC-A-12） ----------

const keepOf = (s) => parseLedger(s).keep;

test("TA6-1 跨 chunk 重复保留：c03 与 c07 都保留 «agent» → cross 一条，owner 3、violators [7]；单 chunk 保留 / 三 chunk / 两条重复的排序 / 空输入", () => {
  // 入参故意把 c07 放在 c03 之前：归属仍是最小 chunk 号，违规方是其余
  const r = findDuplicateKeeps([
    { nn: 7, keep: keepOf("- «agent» → 保留\n") },
    { nn: 3, keep: keepOf("- «agent» → 保留\n- «system» → 保留\n") },
  ]);
  assert.deepEqual(r, { cross: [{ key: "agent", owner: 3, violators: [7] }] });
  assert.deepEqual(Object.keys(r), ["cross"], "返回恰一键 cross");
  assert.deepEqual(Object.keys(r.cross[0]), ["key", "owner", "violators"], "每条恰三键");
  // 反例：只有一个 chunk 保留（另一 chunk 是删除行）→ 不算重复
  assert.deepEqual(
    findDuplicateKeeps([{ nn: 3, keep: keepOf("- «agent» → 保留\n") }, { nn: 7, keep: keepOf("- «agent» → 删除\n") }]),
    { cross: [] },
  );
  // 三个 chunk 都保留：owner = 最小号，violators = 其余（升序）
  assert.deepEqual(findDuplicateKeeps([3, 7, 5].map((nn) => ({ nn, keep: keepOf("- «agent» → 保留\n") }))), {
    cross: [{ key: "agent", owner: 3, violators: [5, 7] }],
  });
  // 两条重复各成一条：按 owner 升序；同 owner 按键的码位序
  assert.deepEqual(
    findDuplicateKeeps([
      { nn: 2, keep: keepOf("- «beta» → 保留\n- «alpha» → 保留\n") },
      { nn: 1, keep: keepOf("- «beta» → 保留\n") },
      { nn: 4, keep: keepOf("- «alpha» → 保留\n") },
      { nn: 1, keep: keepOf("- «gamma» → 保留\n") },
      { nn: 3, keep: keepOf("- «gamma» → 保留\n") },
    ]),
    {
      cross: [
        { key: "beta", owner: 1, violators: [2] },
        { key: "gamma", owner: 1, violators: [3] },
        { key: "alpha", owner: 2, violators: [4] },
      ],
    },
  );
  // 空输入 / 不传选项 / 保留集为空（台账缺失）→ 无重复
  assert.deepEqual(findDuplicateKeeps([]), { cross: [] });
  assert.deepEqual(findDuplicateKeeps([{ nn: 1, keep: new Set() }, { nn: 2, keep: new Set() }], {}), { cross: [] });
});

test("TA6-2 单复数归一（D6）：c03 保留 «agent»、c07 保留 «Agents» 算同一括注 → key agent、owner 3、violators [7]；大小写同理；归一键不同的形态不算同一括注", () => {
  assert.deepEqual(
    findDuplicateKeeps([{ nn: 3, keep: keepOf("- «agent» → 保留\n") }, { nn: 7, keep: keepOf("- «Agents» → 保留\n") }]),
    { cross: [{ key: "agent", owner: 3, violators: [7] }] },
  );
  assert.deepEqual(
    findDuplicateKeeps([{ nn: 7, keep: keepOf("- «AGENT» → 保留\n") }, { nn: 3, keep: keepOf("- «agents» → 保留\n") }]),
    { cross: [{ key: "agent", owner: 3, violators: [7] }] },
  );
  // 已交付运行里的真术语：大小写归一后同键
  assert.deepEqual(
    findDuplicateKeeps([{ nn: 2, keep: keepOf("- «AI-first» → 保留\n") }, { nn: 5, keep: keepOf("- «ai-first» → 保留\n") }]),
    { cross: [{ key: "ai-first", owner: 2, violators: [5] }] },
  );
  // 同一 chunk 同时保留 «agent» 与 «Agents»：只是一个 chunk，不成 cross（是否重复由译文出现次数判，D14）
  assert.deepEqual(
    findDuplicateKeeps([{ nn: 3, keep: keepOf("- «agent» → 保留\n- «Agents» → 保留\n") }, { nn: 7, keep: new Set() }]),
    { cross: [] },
  );
  // 反例：归一键不同就不算同一括注——annoKey 的边界（长度 ≤3 不去 s；前一字符是 s / i / u 不去 s；多词看词尾）
  const noCross = (a, b) =>
    assert.deepEqual(findDuplicateKeeps([{ nn: 1, keep: keepOf(`- «${a}» → 保留\n`) }, { nn: 6, keep: keepOf(`- «${b}» → 保留\n`) }]), { cross: [] }, `${a} 与 ${b}`);
  noCross("IDs", "ID");
  noCross("bus", "bu");
  noCross("class", "clas");
  noCross("virus", "viru");
  noCross("analysis", "analysi");
  noCross("agent", "agentscape");
  // 多词括注看词尾：«the agents» 与 «the agent» 同键
  assert.deepEqual(
    findDuplicateKeeps([{ nn: 1, keep: keepOf("- «the agents» → 保留\n") }, { nn: 6, keep: keepOf("- «The Agent» → 保留\n") }]),
    { cross: [{ key: "the agent", owner: 1, violators: [6] }] },
  );
});

// ---------- TC-A-12：括注豁免加文件路径与裸域名（S9 修订稿；用户 2026-12-12 裁定）----------
//
// 为什么豁免：这一类在译文里原样保留，不存在译法漂移；真实运行的同 chunk 重复 13 处里有 10 处是它。
// 为什么设闸（只认"小写扩展名 + 主干不混合大小写"）：豁免一个真术语括注等于漏掉一次重复检查。
// 两条路径（findDuplicateKeeps / duplicateAnnotations）都只调 isExemptAnnotation，判定只有那一处。

// 卡面正例：文件路径与裸域名
const PATH_OR_DOMAIN_YES = [
  "plan.md",
  "settings.json",
  ".env",
  ".claude/settings.json",
  "CLAUDE.md",
  ".claude/skills/secure-api-review/SKILL.md",
  "airstreet.com",
  "press.airstreet.com",
  "airstreet.com/event",
];
// 卡面反例 + 它被哪道闸拦下
const PATH_OR_DOMAIN_NO = [
  ["GPT-5.5", "点号后是数字（扩展名须是 2–10 个小写字母）"],
  ["Node.js", "主干混合大小写"],
  ["Next.js", "主干混合大小写"],
  ["ASP.NET", "扩展名大写"],
  ["Claude 3.5 Sonnet", "含空白"],
  ["and/or", "没有点分扩展名段"],
  ["chunks/03", "没有点分扩展名段"],
  ["agent", "没有点分扩展名段"],
  ["python 3.12", "含空白"],
];

test("TA6-5 isPathOrDomain：正例（文件路径与裸域名）为 true；反例为 false 且逐条注明被哪道闸拦下；每道闸另有只改一处的最小对照", () => {
  for (const s of PATH_OR_DOMAIN_YES) assert.equal(isPathOrDomain(s), true, `正例「${s}」`);
  for (const [s, gate] of PATH_OR_DOMAIN_NO) assert.equal(isPathOrDomain(s), false, `反例「${s}」——闸：${gate}`);
  // 每道闸的最小对照（只改一处，结论翻转）——反例的"闸"不是注释里的说法，是量出来的：
  //   主干混合大小写：CLAUDE.md（全大写）豁免，Claude.md（混合）不豁免；加目录前缀排除裸域名那条正则后同理
  assert.equal(isPathOrDomain("Claude.md"), false, "闸：主干混合大小写");
  assert.equal(isPathOrDomain("lib/node.js"), true, "同一段、主干全小写 → 豁免");
  assert.equal(isPathOrDomain("lib/Node.js"), false, "同一段、主干混合大小写 → 不豁免");
  //   扩展名大写：主干照旧全大写，只差扩展名大小写
  assert.equal(isPathOrDomain("CLAUDE.MD"), false, "闸：扩展名大写");
  //   点号后是数字：python3.12 去掉空白后仍不豁免
  assert.equal(isPathOrDomain("python3.12"), false, "闸：点号后是数字");
  //   含空白：CLAUDE .md 只多一个空格
  assert.equal(isPathOrDomain("CLAUDE .md"), false, "闸：含空白");
  //   没有点分扩展名段：补上扩展名就豁免（主干 03 不含字母）
  assert.equal(isPathOrDomain("chunks/03.md"), true, "闸：没有点分扩展名段");
  // 作用于去首尾空白后的串：首尾空白不算"含空白"
  assert.equal(isPathOrDomain("  .claude/settings.json \n"), true, "去首尾空白后判断");
  assert.equal(isPathOrDomain(" airstreet.com/event "), true);
  // 域名形而主干混合大小写（Airstreet.com）：裸域名正则只认小写，文件名段的主干又是混合 → 不认
  assert.equal(isPathOrDomain("Airstreet.com"), false, "域名标签含大写，且主干 Airstreet 混合大小写");
  // 入参任意：null / undefined / 空串 / 纯空白 → false
  for (const v of [null, undefined, "", "   "]) assert.equal(isPathOrDomain(v), false, `入参 ${String(v)}`);
});

test("TA6-6 文件路径与裸域名的豁免两条路径都跟随：同 chunk 与跨 chunk 都不报、不依赖精选表；真术语的重复照报；判据看原串不看归一键", () => {
  // 同 chunk（duplicateAnnotations）：同一括注出现两次，是文件路径 / 裸域名时不报——不传 exempt 也一样（这一类不看精选表）
  assert.deepEqual(duplicateAnnotations("计划（plan.md）见下，另见计划（plan.md）。"), []);
  assert.deepEqual(duplicateAnnotations("规范（CLAUDE.md）与规范（CLAUDE.md）。"), []);
  assert.deepEqual(
    duplicateAnnotations("配置（.claude/settings.json）与配置（.claude/settings.json）、站点（airstreet.com/event）与站点（airstreet.com/event）。"),
    [],
  );
  // 对照：形似而不豁免的括注出现两次 → 照报（key 是 annoKey 的输出：词尾 s 被归一掉，与豁免判据无关）
  assert.deepEqual(duplicateAnnotations("运行时（Node.js）与运行时（Node.js）。"), [{ key: "node.j", count: 2 }]);
  assert.deepEqual(duplicateAnnotations("模型（GPT-5.5）与模型（GPT-5.5）。"), [{ key: "gpt-5.5", count: 2 }]);
  assert.deepEqual(duplicateAnnotations("甲（and/or）与乙（and/or）。"), [{ key: "and/or", count: 2 }]);
  // 豁免的那几处整体跳过，同一句里的真术语重复照报——豁免不吞别处的检查
  assert.deepEqual(duplicateAnnotations("计划（plan.md）与计划（plan.md）；智能体（agent）与（agent）。"), [{ key: "agent", count: 2 }]);
  // 跨 chunk（findDuplicateKeeps）：两个 chunk 的台账都保留同一文件路径 / 裸域名 → 无 cross
  const both = (s) => [3, 7].map((nn) => ({ nn, keep: keepOf(`- «${s}» → 保留\n`) }));
  assert.deepEqual(findDuplicateKeeps(both("plan.md")), { cross: [] });
  assert.deepEqual(findDuplicateKeeps(both("CLAUDE.md")), { cross: [] });
  assert.deepEqual(findDuplicateKeeps(both(".claude/settings.json")), { cross: [] });
  assert.deepEqual(findDuplicateKeeps(both("airstreet.com/event")), { cross: [] });
  // 对照：同一夹具里放一个真术语（agent）重复 → 照报，且只报它
  const mixed = (nn) => ({ nn, keep: keepOf("- «plan.md» → 保留\n- «agent» → 保留\n") });
  assert.deepEqual(findDuplicateKeeps([mixed(3), mixed(7)]), { cross: [{ key: "agent", owner: 3, violators: [7] }] });
  assert.deepEqual(findDuplicateKeeps(both("Node.js")), { cross: [{ key: "node.j", owner: 3, violators: [7] }] });
  // 一个 chunk 写豁免形、另一个写不豁免形（Plan.md 主干混合大小写）：豁免的那处整体跳过，只剩一个 chunk → 不成 cross
  assert.deepEqual(
    findDuplicateKeeps([{ nn: 3, keep: keepOf("- «plan.md» → 保留\n") }, { nn: 7, keep: keepOf("- «Plan.md» → 保留\n") }]),
    { cross: [] },
  );
  // 判据看原串、不看归一键：«Claude.md» 主干混合大小写 → 不豁免；归一键抹平大小写后是 claude.md，拿键去判会被误豁免
  assert.equal(annoKey("Claude.md"), "claude.md");
  assert.equal(isPathOrDomain("Claude.md"), false);
  assert.equal(isPathOrDomain("claude.md"), true);
  assert.deepEqual(findDuplicateKeeps(both("Claude.md")), { cross: [{ key: "claude.md", owner: 3, violators: [7] }] });
  assert.deepEqual(duplicateAnnotations("（Claude.md）与（Claude.md）。"), [{ key: "claude.md", count: 2 }]);
  // 豁免判定函数本身：这一类不需要精选表；精选表左值照旧按原样相等豁免
  assert.equal(isExemptAnnotation(".claude/settings.json", null), true);
  assert.equal(isExemptAnnotation("Node.js", null), false);
  assert.equal(isExemptAnnotation("Claude.md", null), false);
  assert.equal(isExemptAnnotation("Node.js", new Set(["Node.js"])), true, "左值原样相等");
  assert.equal(isExemptAnnotation("Claude.md", new Set(["claude.md"])), false, "左值不做大小写归一");
});

// ---------- TC-A-13：同 chunk 重复不计标题双语锚行（S9 的 2026-12-13 修订；独立评估发现，用户确认修）----------
//
// 为什么：锚行是英文标题照录，其中的括号（*… recursive self-improvement (RSI)*）不是译文括注。不剥锚行时，
// 同 chunk 里这个术语唯一的一处真括注会与它同键，被报成重复（State-of-AI c01 实有：译标题里一处 + 锚行一处）——
// status 把阶段打回 adjudicate、终检报 annotation-dup，而照提示"只留首处"是修不掉的。判定改在剥掉锚行的译文上做，
// 与 keep-list 正文保留（S10）同一条理由：锚行是原文照录，不算译文。跨 chunk 那条路径按台账保留集判，不受影响。

test("TA6-7 同 chunk 重复不计标题双语锚行：锚行里英文标题自带的括号与同 chunk 的真括注同键 → 不报（真括注在正文 / 在译标题里两种形态）；只有锚行一处 → 不报；两处真括注 + 锚行 → 照报且 count 为 2；非标题后的斜体行里的括注照数", () => {
  // 形态一（最常见）：译标题不带括注，正文里唯一一处真括注；锚行是英文标题，自带 (RSI)
  const bodyAnno = ["## 递归自我改进", "*Recursive Self-Improvement (RSI)*", "", "RSI 追求的是递归自我改进（RSI）。", ""].join("\n");
  assert.deepEqual(duplicateAnnotations(bodyAnno), []);
  // 形态二（State-of-AI c01 的实形）：真括注在译标题里，锚行自带同键括号
  const headingAnno = [
    "### 卡帕的热潮：递归自我改进（RSI）",
    "*Kappa's autoresearch popularized the rush to recursive self-improvement (RSI)*",
    "",
    "RSI 追求的是让 AI 自主打造更好的 AI。",
    "",
  ].join("\n");
  assert.deepEqual(duplicateAnnotations(headingAnno), []);
  // 只有锚行一处（没有任何真括注）→ 不报
  assert.deepEqual(duplicateAnnotations("## 一节\n*Recursive Self-Improvement (RSI)*\n\n正文。\n"), []);
  // 标题与锚行之间夹空行：锚行照样剥（取标题后首个非空行）；锚行用全角括号同理
  assert.deepEqual(duplicateAnnotations("## 一节\n\n\n*Recursive Self-Improvement (RSI)*\n\n递归自我改进（RSI）。\n"), []);
  assert.deepEqual(duplicateAnnotations("## 一节\n*递归（RSI）*\n\n递归自我改进（RSI）。\n"), []);
  // 对照：两处真括注 + 锚行 → 照报，count 是 2（锚行那一处不计）
  assert.deepEqual(
    duplicateAnnotations("## 一节\n*Recursive Self-Improvement (RSI)*\n\n递归自我改进（RSI）启动，RSI 再现（RSI）。\n"),
    [{ key: "rsi", count: 2 }],
  );
  // 对照：不是标题后的斜体行不算锚行，其中的括注照数；7 个 # 不是标题，其后一行不剥
  assert.deepEqual(duplicateAnnotations("前文。\n\n*强调（agent）*\n\n智能体（agent）再次出现。\n"), [{ key: "agent", count: 2 }]);
  assert.deepEqual(duplicateAnnotations("####### 七个井号\n*（agent）*\n\n智能体（agent）。\n"), [{ key: "agent", count: 2 }]);
  // 三类豁免不受影响：锚行剥掉之后，正文里的重复照旧按豁免判
  assert.deepEqual(duplicateAnnotations("## 一节\n*Kappa (plan.md)*\n\n计划（plan.md）与计划（plan.md）。\n"), []);
  // 判定用的剥离与 keep-list 正文保留是同一个函数（迁入 termbase，verify-mech 原处再导出——verify-mech.test TA6-8）
  assert.equal(verifyMech.stripHeadingAnchors, termbase.stripHeadingAnchors);
  assert.equal(termbase.stripHeadingAnchors("## 一节\n*Anchor (RSI)*\n正文"), "## 一节\n \n正文");
});

// ---------- TC-A-06 做法B：括注匹配迁入 termbase（迁移前后输出相同 + 原处再导出） ----------
//
// 为什么迁：duplicateAnnotations 要用同一套围栏感知匹配，status.mjs 的状态推导也要用 duplicateAnnotations，
// 而 verify-mech.mjs 已 import status.mjs——匹配函数留在 verify-mech 则 status 反向 import 即成环。

// 期望值取自迁移前 verify-mech.mjs 的实现（2026-12-09 迁移前实取，逐格照抄）；每行 = [文本, englishAnnotationMatches, fenceAwareAnnotationMatches]
const ANNOTATION_FIXTURES = [
  ["散文（advisory）\n```\nmake test (all green)\n```\n更多散文", ["advisory", "all green"], ["advisory"]],
  ["甲(agent)与乙（Agents），丙（system）", ["agent", "Agents", "system"], ["agent", "Agents", "system"]],
  ["（alpha）\n~~~\n（beta）\n~~~\n（gamma）", ["alpha", "beta", "gamma"], ["alpha", "gamma"]],
  ["（agent）与（agent）", ["agent", "agent"], ["agent", "agent"]],
  ["a(b) c(x y) 乙（a）丙（）", [], []],
  ["（https://example.com/a）", ["https://example.com/a"], ["https://example.com/a"]],
  ["```js\n（agent）", ["agent"], ["agent"]],
  ["x(a(b)y) z(c)", [], []],
  ["（ spaced term ）与（混合abc中文）", [" spaced term ", "混合abc中文"], [" spaced term ", "混合abc中文"]],
  ["", [], []],
  [null, [], []],
];

test("TC-A-06 做法B 迁入：englishAnnotationMatches / fenceAwareAnnotationMatches 的输出 = 迁移前实现实取钉住（围栏内不计、半全角括号、重复保留、URL、不足两字母、嵌套括号、未闭合围栏、空串与 null）", () => {
  for (const [text, e, f] of ANNOTATION_FIXTURES) {
    assert.deepEqual(englishAnnotationMatches(text), e, `englishAnnotationMatches(${JSON.stringify(text)})`);
    assert.deepEqual(fenceAwareAnnotationMatches(text), f, `fenceAwareAnnotationMatches(${JSON.stringify(text)})`);
  }
  // 围栏感知只在围栏闭合时生效（未闭合围栏是代码本体未完，不剥）；括注内容原样返回、不 trim
  assert.equal(fenceAwareAnnotationMatches("（ spaced term ）")[0], " spaced term ");
});

test("TC-A-06 做法B 再导出：verify-mech 原路径导出的 englishAnnotationMatches / fenceAwareAnnotationMatches / duplicateAnnotations 就是 termbase 的同一函数", () => {
  assert.equal(verifyMech.englishAnnotationMatches, termbase.englishAnnotationMatches);
  assert.equal(verifyMech.fenceAwareAnnotationMatches, termbase.fenceAwareAnnotationMatches);
  assert.equal(verifyMech.duplicateAnnotations, termbase.duplicateAnnotations);
  assert.equal(duplicateAnnotations, termbase.duplicateAnnotations);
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
//   L1  标题行：不产生候选（raises / funding 小写，不是词元）；CoreWeave 已在正文入候选，此处计 1 次（D13）。
//       （TC-A-11 起标题若写成 Title Case「CoreWeave Raises Funding」，三个词元会并成一条只在标题里出现的跨度，
//        CoreWeave 的这次就归那条跨度、不再计入单词名——标题里的多词跨度见 TA2-21）
//   L3  CoreWeave（camel）；Nvidia（medial，左端 h）；US 是 caps 形状但被停用表拦（TC-A-04：通用地区缩写）；
//       July、English 是 medial 形状但被停用表拦；OK、AI 是 caps 形状但被停用表拦；The 在句首（左端 .）不入
//   L4  URL https://example.com/OpenRouter 与裸域名 MetaPlatform.com 整段剥掉（OpenRouter / MetaPlatform 不入）；
//       行内代码 `SaaS` 剥掉（SaaS 不入）；See 在行首不入
//   L6-9 围栏：GPT、AzureOpenAI 不入；围栏里的那次 US 不计频次
//   L11 列表项：camel 不受位置限制，CoreWeave 再计 1；GPU（caps，不在停用表）
//   L12 HTML 标签整段剥掉（Zuckerberg 不入）；Nvidia 再计 1（左端 y）；EU 是 caps 形状但被停用表拦；Backed 在行首不入
//   L14-17 表格：Vendor / Share 单元首（左端 |）不入；CoreWeave 在单元首仍入（camel 无位置规则）；OpenAI 入
//   → CoreWeave 4（正文 3 + 标题 1）、GPU 1、Nvidia 2、OpenAI 1；码位序 CoreWeave < GPU < Nvidia < OpenAI
//   （TC-A-04 之前另有两行 EU 1、US 1：初稿停用表没收地区缩写，标定后入表——改的就是这两行与候选计数）
const FIX1 = [
  "# CoreWeave raises funding",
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
  "# 源锚：原文 sha abcdef012345｜chunk 1 个｜候选 4 个",
  "| 候选 | 频次 | 首现 chunk | 类别 |",
  "|---|---|---|---|",
  "| CoreWeave | 4 | 01 | camel |",
  "| GPU | 1 | 01 | caps |",
  "| Nvidia | 2 | 01 | medial |",
  "| OpenAI | 1 | 01 | camel |",
  "",
].join("\n");

test("TA2-1 固定夹具（围栏 / 行内代码 / URL / 裸域名 / HTML 标签 / ATX 标题 / 列表项 / 表格行 / 句中大写词 / 鸟形词 / 两字母全大写 / 月份 / 停用词）：候选件输出逐字节等于钉死字符串，且非空", () => {
  const out = renderCandidates(extractTermCandidates([{ nn: 1, text: FIX1 }]).candidates, { originalSha: "abcdef012345", chunkCount: 1 });
  assert.ok(FIX1_EXPECTED.length > 0 && out.length > 0, "钉死字符串与输出都非空");
  assert.equal(out, FIX1_EXPECTED);
  assert.deepEqual(candidateView(FIX1).headings, ["# CoreWeave raises funding"], "标题行被分离出正文视图");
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
  // 四类剥离 + 标题行：只有正文里的 Anchor（medial）、IOU / NATO（caps，不在停用表）、CamelCase（camel）入
  //（IOU、NATO、CamelCase 之间用小写词隔开：相邻的大写词元会并成一条跨度，见 TA2-14）
  //（TC-A-04 之前这里用的是 EU / US：地区缩写标定后入停用表，正例换成不在表里的缩写）
  const FIX3 = [
    "# HeadingOnly CamelHeading HTS",
    "",
    "Text with Anchor and IOU, plus NATO in CamelCase here.",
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
    { term: "IOU", count: 1, firstNn: 1, kind: "caps" },
    { term: "NATO", count: 1, firstNn: 1, kind: "caps" },
  ]);
  assert.deepEqual(candidateView(FIX3).headings, ["# HeadingOnly CamelHeading HTS"]);
  assert.deepEqual(probe("~~~\nTildedOnly TTS\n~~~\n"), [], "~~~ 围栏同剥");
  // 全部被排除 → 候选 0 个，仍渲染表头（列出全部候选，不限频次）
  assert.equal(
    renderCandidates([], { originalSha: "000000000000", chunkCount: 1 }),
    "# 机器生成（termbase.mjs）——勿手改；重跑覆盖\n# 源锚：原文 sha 000000000000｜chunk 1 个｜候选 0 个\n| 候选 | 频次 | 首现 chunk | 类别 |\n|---|---|---|---|\n"
  );
  // medial 位置规则：左端字符（S3 集合逐字）→ 跳过。垫词用小写的 see——大写的 Pre 自己是名字词元（TC-A-11），
  // 放在这里会把"Zeta 的左端字符"与"Pre 所在跨度的起点"混在一起
  for (const ch of [".", "!", "?", "…", ":", ";", "(", "[", "\"", "“", "‘", "'", "*", "|", ">", "/", "-", "—", "–"]) {
    assert.deepEqual(probe(`see ${ch} Zeta tail.`), [], `左端字符 ${JSON.stringify(ch)} → 不入 medial`);
  }
  assert.deepEqual(probe("Zeta starts the line."), [], "行首");
  assert.deepEqual(probe("  Zeta indented."), [], "缩进行首（左去空白为空）");
  assert.deepEqual(probe("- Zeta item"), [], "列表标记后的首词（-）");
  assert.deepEqual(probe("* Zeta item"), [], "列表标记后的首词（*）");
  assert.deepEqual(probe("1. Zeta item"), [], "有序列表标记后的首词");
  assert.deepEqual(probe("| Zeta | two |"), [], "表格单元首词");
  assert.deepEqual(probe("> Zeta quoted"), [], "引用首词");
  // 对照：句中入（逗号、右单引号不在跳过集合）。垫词用小写的 see：TC-A-11 起大写的 Pre 是名字词元，
  // "Pre Zeta tail." 并成跨度 Pre Zeta、起点在行首 → 不产候选（见 TA2-18）；Pre, / Pre’ 里的 Pre 不与 Zeta 相邻，
  // Zeta 的左端是 , / ’ → 入
  assert.deepEqual(probe("see Zeta tail."), ["Zeta"]);
  assert.deepEqual(probe("Pre, Zeta tail."), ["Zeta"]);
  assert.deepEqual(probe("Pre’ Zeta tail."), ["Zeta"]);
  // 位置规则只管 medial：camel / caps 在行首、列表标记后、单元首照样入
  assert.deepEqual(probe("CoreWeave starts."), ["CoreWeave"]);
  assert.deepEqual(probe("- CoreWeave item"), ["CoreWeave"]);
  assert.deepEqual(probe("| CoreWeave | NATO |"), ["CoreWeave", "NATO"]);
});

// 停用表终稿全文（TC-A-04 标定后定、TC-A-11 补两条多词地名；与 scripts/termbase.mjs 的 STOP 逐字一致——改表须同改此处，让改表成为一次有意识的改动）
const STOP_FINAL = [
  "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December",
  "Jan", "Feb", "Mar", "Apr", "Jun", "Jul", "Aug", "Sep", "Sept", "Oct", "Nov", "Dec",
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
  "Africa", "African", "America", "American", "Americans", "Asia", "Asian", "Britain", "British", "California", "China",
  "Chinese", "England", "English", "Europe", "European", "France", "French", "Germany", "German", "India", "Indian",
  "Italy", "Italian", "Japan", "Japanese", "Korea", "Korean", "Middle", "East", "Russia", "Russian", "Spain", "Spanish",
  "Taiwan", "Taiwanese", "Texas", "Washington", "United", "States",
  "AI", "OK",
  "Australia", "Bahrain", "Beijing", "Brussels", "Canberra", "Finland", "Gulf", "Iran", "London", "Memphis", "Mexican",
  "Pennsylvania", "San", "Saudi", "Singapore", "Virginia", "Western", "York",
  "United Kingdom", "European Union",
  "II", "III", "IV", "VI", "VII", "VIII", "IX", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX",
  "US", "UK", "EU", "ML", "FY", "YoY", "GB", "TB", "CNY",
  "THE", "OF", "AND", "IN", "ON", "TO", "FOR", "BY", "OR", "IS", "NOT", "BUT", "IF", "ARE", "WAS",
  "Part", "Section", "Chapter", "Phase", "Stage", "Step", "Figure", "Table", "Player", "Experiment",
  "The", "This", "That", "These", "Those", "There", "Then", "They", "Their", "Theirs", "Them", "We", "Our", "Ours", "You",
  "Your", "He", "She", "His", "Her", "Him", "It", "Its", "But", "And", "Or", "Nor", "So", "If", "In", "On", "At", "To",
  "For", "From", "With", "As", "By", "Of", "Is", "Are", "Was", "Were", "Be", "Been", "Being", "Has", "Have", "Had", "Do",
  "Does", "Did", "Not", "No", "Yes", "What", "When", "Where", "Which", "Who", "Whom", "Whose", "Why", "How", "While",
  "Since", "After", "Before", "Because", "Although", "Though", "However", "Even", "Still", "Yet", "Now", "Just", "Most",
  "Many", "Some", "Any", "All", "Both", "Each", "Every", "One", "Two", "Three", "First", "Second", "Also", "More", "Less",
  "Than", "Per", "Via", "About", "Across", "Over", "Under", "Into", "Out", "Up", "Down", "Such", "Other", "Another", "Only",
  "Same", "New", "Old", "Several", "Half", "Full",
];

test("TA2-4 停用表：GPU、NATO 入 caps（不在表里）；US、EU、The、Part、II 不入；STOP 与终稿全文逐字一致，每个停用词放在句中也不入", () => {
  // The 在行首不入；US、EU 是 caps 形状但被停用表拦（TC-A-04：通用地区缩写）；July、Jan 是 medial 形状但被拦；
  // AI、OK 是 caps 形状但被拦；GPU、NATO 不在表里 → 入
  assert.deepEqual(extractTermCandidates([{ nn: 1, text: "The US and the EU met in July, then in Jan; AI said OK to NATO and GPU makers." }]).candidates, [
    { term: "GPU", count: 1, firstNn: 1, kind: "caps" },
    { term: "NATO", count: 1, firstNn: 1, kind: "caps" },
  ]);
  assert.deepEqual([...STOP].sort(), [...STOP_FINAL].sort(), "STOP 全文 = 终稿");
  // 每个停用词各占一行、放在句中位置（左端是数字，位置规则放行；全是 medial 或 caps 形状，不被拦就必入候选）→ 一个都不入
  const text = STOP_FINAL.map((w, i) => `w${i} ${w} t${i}`).join("\n");
  assert.deepEqual(extractTermCandidates([{ nn: 1, text }]).candidates, []);
  // 停用表按原样匹配（大小写敏感、整词）；May 单独成词时被拦。以停用词起头的多词跨度不丢（TC-A-11：
  // AI Safety Institute 这类真名字不能被静默丢掉）——May Smith 整串成候选，评审者照常落位
  assert.deepEqual(probe("with May Smith."), ["May Smith"]);
  assert.deepEqual(probe("with Usa and Parts today."), ["Parts", "Usa"]);
});

test("TA2-12 位置规则终稿（白名单）：左端是字母 / 数字 / 逗号 / 右括号右引号 / 列表连接符（& + ·）/ 提及符才入 medial；下划线强调标记、项目符号与对勾等字形、百分号、全角冒号、右花括号与其他符号 → 不入；专名跟在大写词后面并进跨度", () => {
  // 不入：标定里只出现在噪声前面的左端字符（下划线粗斜体标记 __Prerequisites__、● Companies、✓ Correct、
  // 65% 78% Need、**原文**：The、复制按钮的 }），以及其他未列出的符号
  for (const ch of ["_", "●", "✓", "•", "▶", "❚", "%", "}", "：", "σ", "=", "~", "^"]) {
    assert.deepEqual(probe(`see ${ch} Zeta tail.`), [], `左端字符 ${JSON.stringify(ch)} → 不入 medial`);
  }
  assert.deepEqual(probe("__Zeta label__"), [], "下划线强调标记的行首词");
  assert.deepEqual(probe("w0 __Zeta__ t0"), [], "数字后的下划线标记仍不入（看的是紧邻的左端字符）");
  // 入：字母（含大写——A Slack thread）、数字（2025 Trump signs、99-1 Senate vote 这类年份与比分之后）、
  // 逗号（In July, Anthropic shipped）、右括号与右引号、列表连接符、提及符。
  // 垫词：小写的 see 是纯左端；A 不是任何形状的词元；Pre, / Pre’ / Pre @ / Pre # 里的 Pre 是行首的名字词元
  // （自己不产候选），与 Zeta 之间隔着标点、不并跨度——Zeta 的左端分别是 , / ’ / @ / #
  for (const left of ["see", "A", "2025", "99-1", "Pre,", "(see chart)", "rates)", "[1]", "said”", "Pre’", "a +", "2026 ·", "Pre @", "Pre #"]) {
    assert.deepEqual(probe(`${left} Zeta tail.`), ["Zeta"], `左端 ${JSON.stringify(left)} → 入 medial`);
  }
  // 左端是名字词元（Nathan Benaich、Hellman & Friedman）：白名单照旧放行，但 Zeta 不再单独成候选，并进跨度（TC-A-11）；
  // 跨度的起点是 Nathan / Hellman，所以前置小写的 see 让它过位置规则
  assert.deepEqual(probe("see Nathan Zeta tail."), ["Nathan Zeta"]);
  assert.deepEqual(probe("see Hellman & Zeta tail."), ["Hellman & Zeta"]);
  // 对照：camel / caps 不受位置规则约束，标记之后照样入
  assert.deepEqual(probe("● CoreWeave item"), ["CoreWeave"]);
  assert.deepEqual(probe("✓ EUX here"), ["EUX"]);
});

test("TA2-13 词尾边界含拉丁扩展字母：Erdős 不截成 Erd、Kanté 不截成 Kant、François 不截成 François 的前半；后面是非字母的 Unicode 符号时照常入", () => {
  // 标定实测：State-of-AI 的 Erd 是非 ASCII 字母截断出来的量法假信号（Erdős problems 已登记）
  assert.deepEqual(probe("resolved three Erdős problems about patterns."), []);
  assert.deepEqual(probe("with Kanté today."), []);
  assert.deepEqual(probe("with François today."), []);
  assert.deepEqual(probe("with OpenAIé today."), [], "camel 的词尾同一边界");
  // 右侧是 Unicode 标点 / 符号（不在拉丁扩展区）不算字母：照常成候选
  assert.deepEqual(probe("with Zeta—ok"), ["Zeta"]);
  assert.deepEqual(probe("with Zeta→ok"), ["Zeta"]);
  assert.deepEqual(probe("naïve Zeta tail"), ["Zeta"], "左端不是拉丁字母边界所在（看右端），naïve 的 ï 不影响");
  // 连字符后接小写：尾段不吸收，首段照常成候选（Agent-based → Agent；TC-A-11 订正了初稿的 `(?![A-Za-z-])`）
  assert.deepEqual(probe("with Zeta-ness"), ["Zeta"]);
});

// ---------- TA2-14 … TA2-21：名字跨度（TC-A-11 的三个机制在抽取侧；规则冻结在标定终稿） ----------
//
// 手算口径（与 scripts/termbase.mjs 的 lineSpans / collectCandidates 一致）：逐行找名字词元（camel / caps / medial
// 三种形状，可带连字符尾段），相邻（恰一个空格，或两侧各一个空格的 & + ·）的名字词元、隔一个空格的数字词元并成
// 跨度；跨度不以句首功能词起头（起头的剥掉）；medial 起头的跨度看起点的位置规则；停用表按"名字词元全部命中或
// 整串命中"丢；至少一处正文出现过了位置规则才成候选；候选里的字母词（全大写除外）都在语料里以小写整词出现 → 淘汰。
// 成候选 = 过位置规则的正文出现 ≥ 1；标题行、行首、句首的出现只计频次。

test("TA2-14 名字跨度：相邻的名字词元并成一个候选，整串是 term——两个词（Claude Code）、连接符 & / + / ·（Hellman & Friedman、TCS + Infosys、Nathan · Benaich）；kind 取首个词元的形状；碎片不再是候选；候选件照列整串", () => {
  // 行首的 Anthropic 不过位置规则 → 不入；and / plus 是小写 → 两侧的名字不并
  const text = "Anthropic ships Claude Code today with Nathan Benaich and Hellman & Friedman plus TCS + Infosys, Nathan · Benaich wrote.\n";
  const { candidates } = extractTermCandidates([{ nn: 1, text }]);
  assert.deepEqual(candidates, [
    { term: "Claude Code", count: 1, firstNn: 1, kind: "medial" },
    { term: "Hellman & Friedman", count: 1, firstNn: 1, kind: "medial" },
    { term: "Nathan Benaich", count: 1, firstNn: 1, kind: "medial" },
    { term: "Nathan · Benaich", count: 1, firstNn: 1, kind: "medial" }, // 码位序：B（U+0042）在 ·（U+00B7）前
    { term: "TCS + Infosys", count: 1, firstNn: 1, kind: "caps" },
  ]);
  // 一个词元的出现只属于它所在的那一个跨度：Code、Benaich、Friedman、Infosys、TCS 都不单独成候选
  assert.ok(!candidates.some((c) => ["Claude", "Code", "Nathan", "Benaich", "Hellman", "Friedman", "TCS", "Infosys", "Anthropic"].includes(c.term)));
  // 同一个跨度串跨 chunk 合计频次；首现 chunk 取最早
  const two = extractTermCandidates([{ nn: 2, text: "see Claude Code again.\n" }, { nn: 1, text: "with Claude Code today.\n" }]).candidates;
  assert.deepEqual(two, [{ term: "Claude Code", count: 2, firstNn: 1, kind: "medial" }]);
  assert.ok(renderCandidates(candidates, { originalSha: "000000000000", chunkCount: 1 }).includes("| Hellman & Friedman | 1 | 01 | medial |"), "候选件（S4）照列整串，格式不变");
});

test("TA2-15 连字符与版本号：名字词元带走连字符尾段与版本号，不被切开——GPT-5.5、APEX-Agents、V-JEPA 2.1、ARC-AGI-2、Gemma-3-12B、TTT-Discover 各是一个 term；别的词的尾段不是词元（Qwen3-GPT 里没有 GPT）；连字符后是小写则尾段不吸收、小写字母后的连字符不拦", () => {
  const { candidates } = extractTermCandidates([{ nn: 1, text: "with GPT-5.5 and APEX-Agents; see V-JEPA 2.1, ARC-AGI-2, Evo 1, Opus 4.5 and Gemma 3 270M today.\n" }]);
  assert.deepEqual(candidates, [
    { term: "APEX-Agents", count: 1, firstNn: 1, kind: "caps" }, // caps + 连字符尾段 -Agents
    { term: "ARC-AGI-2", count: 1, firstNn: 1, kind: "caps" }, // 多段尾段 -AGI-2
    { term: "Evo 1", count: 1, firstNn: 1, kind: "medial" }, // 名字词元 + 数字词元
    { term: "GPT-5.5", count: 1, firstNn: 1, kind: "caps" }, // 尾段 -5 带版本号 .5
    { term: "Gemma 3 270M", count: 1, firstNn: 1, kind: "medial" }, // 数字词元作夹层与结尾（270M 是数字词元）
    { term: "Opus 4.5", count: 1, firstNn: 1, kind: "medial" },
    { term: "V-JEPA 2.1", count: 1, firstNn: 1, kind: "caps" }, // 单个大写字母 + 连字符的前缀
  ]);
  assert.deepEqual(probe("with TTT-Discover and Gemma-3-12B today."), ["Gemma-3-12B", "TTT-Discover"]);
  // 词元不得起于字母 / 数字之后，也不得起于大写字母或数字后的连字符之后：Qwen 是 medial（后面跟的是数字），
  // GPT（3- 之后）与 A17B（B- 之后）是别的词的尾段 → 只有 Qwen，频次 2
  assert.deepEqual(extractTermCandidates([{ nn: 1, text: "with Qwen3-GPT and Qwen3.5-397B-A17B today.\n" }]).candidates, [
    { term: "Qwen", count: 2, firstNn: 1, kind: "medial" },
  ]);
  // 连字符后是小写：尾段不吸收，只留首段；小写字母后的连字符不拦，名字仍是名字
  assert.deepEqual(probe("with Agent-based, non-OpenAI and pre-ChatGPT today."), ["Agent", "ChatGPT", "OpenAI"]);
});

test("TA2-16 跨度的边界：小写连接词（of / for / and）不吸收；不跨行；词元之间只认一个空格——名字里的小写词把名字拆成几个单词候选（Center / AI Safety / League / Legends），留给语境内包含去落位（TA4-8）", () => {
  assert.deepEqual(probe("with OpenAI and Anthropic today; the Center for AI Safety and League of Legends are names."), [
    "AI Safety", // AI 在停用表、Safety 不在 → 整串不丢
    "Anthropic",
    "Center",
    "League",
    "Legends",
    "OpenAI",
  ]);
  // 不跨行：第二行的 Code 在行首，不过位置规则
  assert.deepEqual(probe("with Claude\nCode today."), ["Claude"]);
  // 两个空格：不是相邻，各自成词（Code 的左端是字母 → 过位置规则）
  assert.deepEqual(probe("with Claude  Code today."), ["Claude", "Code"]);
});

test("TA2-17 跨度不以句首功能词起头：起头的功能词从跨度上剥掉、从下一个名字词元起算（The QA → QA、THE QA → QA，比对大小写不敏感）；连续几个都剥（The New York Times → York Times）；只剩功能词时照旧受停用表管；The Economist 读成 Economist", () => {
  // 第一处 QA 左端是 the；第二处 "The QA" 剥掉 The，起点 QA 的左端是 The（字母）→ 两处都过位置规则
  assert.deepEqual(extractTermCandidates([{ nn: 1, text: "on the same QA dataset The QA dataset: x.\n" }]).candidates, [
    { term: "QA", count: 2, firstNn: 1, kind: "caps" },
  ]);
  assert.deepEqual(probe("w0 THE QA dataset t0."), ["QA"]);
  assert.deepEqual(probe("with The New York Times today."), ["York Times"]); // The、New 都是句首功能词
  assert.deepEqual(probe("with This That today."), []); // 剥掉 This 后只剩 That（停用词）
  assert.deepEqual(probe("w0 Yes t0."), []); // 单独成词的功能词只受停用表管
  assert.deepEqual(probe("The Economist reported."), ["Economist"]); // 以 The 起头的刊名：读成 Economist，左端 The 是字母
});

test("TA2-18 位置规则作用于跨度的起点：medial 起头的多词跨度，起点在行首 / 句首 / 括号后 → 整条不产候选（后面词元的左端是字母也不算）；camel / caps 起头的跨度免检（列表标记后、项目符号后照样入）", () => {
  assert.deepEqual(probe("Zeta Alpha beta."), []); // 行首
  assert.deepEqual(probe("(Zeta Alpha) ok."), []); // 左端 (
  assert.deepEqual(probe("Pre. Zeta Alpha ok."), []); // 句首：Zeta 的左端是 .（Pre 自己在行首，也不入）
  assert.deepEqual(probe("see Zeta Alpha ok."), ["Zeta Alpha"]);
  assert.deepEqual(probe("- GPT 4 is here."), ["GPT 4"]); // caps 起点免检
  assert.deepEqual(probe("● CoreWeave Max here"), ["CoreWeave Max"]); // camel 起点免检
});

test("TA2-19 停用表对多词跨度：名字词元全部命中（August 2026、Stage 3、Part III、Figure 2）或整串命中（United Kingdom、European Union）才丢弃；以停用词起头的真名字不丢（AI Safety Institute、May Smith）；单词跨度看基形（Jan-Aug）", () => {
  assert.deepEqual(
    extractTermCandidates([
      { nn: 1, text: "In August 2026 the Stage 3 of Part III and Figure 2 passed; the United Kingdom and European Union met; AI Safety Institute opened; with May Smith too.\n" },
    ]).candidates,
    [
      { term: "AI Safety Institute", count: 1, firstNn: 1, kind: "caps" }, // AI 在停用表，Safety / Institute 不在
      { term: "May Smith", count: 1, firstNn: 1, kind: "medial" }, // May 在停用表，Smith 不在
    ]
  );
  assert.deepEqual(probe("w0 United Kingdom t0"), [], "整串命中 → 丢");
  assert.deepEqual(probe("w0 European Union t0"), [], "整串命中 → 丢");
  assert.deepEqual(probe("w0 Jan-Aug t0"), [], "单词跨度按基形（Jan）命中 → 丢");
  assert.deepEqual(probe("w0 GPT 4 t0"), ["GPT 4"], "GPT 不在停用表：带数字的跨度照留");
});

test("TA2-20 小写佐证：候选里的字母词（全大写除外）都在同一语料的视图里以小写整词出现 → 不入候选（Model、Data Center、Build Tests）；有一个词不是普通词就保留（Google、Claude Code）；全大写缩写不参与（NAV 不因小写 nav 被淘汰）；只看剥过代码与 URL 的视图；跨 chunk 生效", () => {
  // 淘汰：Model ← model；Data Center 两个词都有小写形；Build Tests 同理
  assert.deepEqual(probe("with Model today. The model works."), []);
  assert.deepEqual(probe("with Data Center today; our data center is near."), []);
  assert.deepEqual(probe("w0 Build Tests t0; the build fails, tests pass."), []);
  // 保留：Google 没有小写形；Claude Code 里 code 有小写形、claude 没有 → 整条仍是名字
  assert.deepEqual(probe("with Google today."), ["Google"]);
  assert.deepEqual(probe("with Claude Code today; write code carefully."), ["Claude Code"]);
  // 全大写不参与：NAV 不会撞上小写 nav
  assert.deepEqual(probe("with NAV today; the nav bar works."), ["NAV"]);
  assert.deepEqual(probe("w0 PAGE t0"), ["PAGE"], "只剩全大写词的淘汰不了——已知的残留噪声");
  // 只看剥过代码与 URL 的视图：google 只出现在 URL、裸域名、行内代码里 → 不算佐证
  assert.deepEqual(probe("Visit https://example.com/google/path and `google` in code; with Google today."), ["Google"]);
  assert.deepEqual(probe("with Google today; see google.com for details."), ["Google"]);
  assert.deepEqual(probe("with Zeta today.\n```\nzeta\n```\n"), ["Zeta"], "围栏里的小写不算");
  // 跨 chunk：小写形在另一个 chunk 里也算
  assert.deepEqual(extractTermCandidates([{ nn: 1, text: "with Zeta today." }]).candidates, [{ term: "Zeta", count: 1, firstNn: 1, kind: "medial" }]);
  assert.deepEqual(extractTermCandidates([{ nn: 1, text: "with Zeta today." }, { nn: 2, text: "the zeta function." }]).candidates, []);
});

test("TA2-21 D13 与多词跨度：标题行不产候选（只在标题里出现的多词跨度不入，camel 起头也一样）；已入候选的跨度在标题行里的出现计入 count 与 firstNn；一个词元的出现只属于它所在的那个跨度——标题里的 Mark Zuckerberg 不再给 Zuckerberg 计数", () => {
  // 标题 1 处（chunk 1，只计频次）+ 正文 2 处（chunk 2）= 3，首现 chunk 1
  assert.deepEqual(
    extractTermCandidates([{ nn: 1, text: "## Claude Code ships\n" }, { nn: 2, text: "with Claude Code today and Claude Code tomorrow.\n" }]).candidates,
    [{ term: "Claude Code", count: 3, firstNn: 1, kind: "medial" }]
  );
  // 只在标题里：整条跨度没有过位置规则的正文出现 → 不入；CoreWeave 的那次归这条跨度
  assert.deepEqual(extractTermCandidates([{ nn: 1, text: "# CoreWeave Raises Funding\n\nnothing else here.\n" }]).candidates, []);
  // 标题里的 Zuckerberg 属于跨度 Mark Zuckerberg：正文 2 处（行首那处只计频次）→ count 2、首现 chunk 2（不到门槛）
  assert.deepEqual(
    extractTermCandidates([{ nn: 1, text: "## Mark Zuckerberg speaks\n" }, { nn: 2, text: "Zuckerberg said so. Later, Zuckerberg repeated it.\n" }]).candidates,
    [{ term: "Zuckerberg", count: 2, firstNn: 2, kind: "medial" }]
  );
});

// 迷你工作目录：original 定 title；三个 chunk，其中 chunk 2 用超限原子块文件名 chunk-02X-big.md
// （定义见文件顶部 SCRIPT 之后）

test("TA2-5 D13：正文 2 次 + 标题 1 次的词 count 为 3、firstNn 取最早那处（标题所在的 chunk 1）；CLI 把 chunk-02X-big.md 当作 chunk 2 读入", () => {
  // Zuckerberg：正文 2（chunk 2）+ 标题 1（chunk 1）= 3，首现 chunk 1；Sandberg：正文 1（chunk 2）+ 标题 1（chunk 3）= 2，首现 chunk 2；
  // Chan 只在标题行里 → 不入候选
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

// ---------- TA3 / TA4：覆盖关卡与落位判定（S5 / S6 / S7 的 coverage 部分；TC-A-03） ----------
//
// 落位规则与 warns 文案按 S6 逐字；规格没写死处按实现选择钉住（见各用例注释）——改它得是一次有意识的改动。
// 现成夹具（文件顶部 mkWorkdir）：Zuckerberg 频次 3（首现 chunk 01）、Sandberg 频次 2（首现 chunk 02），都是 medial。

const CAND = (term, count = 3, firstNn = 1, kind = "medial") => ({ term, count, firstNn, kind });
const EMPTY_REGISTRY = { keep: [], properNouns: [], abbreviations: [], scoped: {}, ignored: [] };
const withReg = (patch) => ({ ...EMPTY_REGISTRY, ...patch });
const G = (en, zh, aliases = []) => ({ en, zh, aliases });
const ZUCK_UNRESOLVED = { term: "Zuckerberg", count: 3, firstNn: 1, kind: "medial", why: "未落位" };
const TAIL = "——补 glossary 行 / keep-list 条目 / ignored 带理由后重跑";
const STALE_WARN = "候选件与重推导不一致——判以重推导为准，建议重跑 termbase.mjs --verb candidates";
const scopedDeadWarn = (term) =>
  `scoped 死条目：${term}（scoped 的键不在 keep / properNouns / abbreviations 三列表里，chunk 限定不生效——补进三列表或删除该键）`;
const whys = (r) => r.unresolved.map((u) => u.why);

// 自定内容的工作目录：original 定 title；chunk 正文按序号写成 chunk-<NN>-c.md
const mkWorkdirWith = (title, chunkTexts, original = "# Source\n\nSome text.\n") => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ta3-"));
  fs.writeFileSync(path.join(dir, `original-${title}.md`), original, "utf-8");
  fs.mkdirSync(path.join(dir, "chunks"));
  chunkTexts.forEach((text, i) => fs.writeFileSync(path.join(dir, "chunks", `chunk-${String(i + 1).padStart(2, "0")}-c.md`), text, "utf-8"));
  return dir;
};
const writeRegistry = (dir, title, data) =>
  fs.writeFileSync(path.join(dir, `keep-list-${title}.json`), typeof data === "string" ? data : JSON.stringify(data, null, 2), "utf-8");
const writeGlossary = (dir, title, rows) =>
  fs.writeFileSync(
    path.join(dir, `glossary-${title}.md`),
    "| English | Translation | Context |\n|---|---|---|\n" + rows.map((r) => `| ${r[0]} | ${r[1]} | ${r[2] ?? "语境"} |`).join("\n") + "\n",
    "utf-8"
  );
// 工作目录快照：递归清单（目录只记路径）+ 每个文件的 sha1
const snapshot = (root) => {
  const out = [];
  const walk = (rel) => {
    for (const name of fs.readdirSync(path.join(root, rel)).sort()) {
      const r = path.join(rel, name);
      if (fs.statSync(path.join(root, r)).isDirectory()) {
        out.push(`${r}/`);
        walk(r);
      } else {
        out.push(`${r}  ${crypto.createHash("sha1").update(fs.readFileSync(path.join(root, r))).digest("hex")}`);
      }
    }
  };
  walk("");
  return out;
};

// ---------- loadRegistry（S5） ----------

test("loadRegistry（S5）：前四键与 loadKeepList 逐键深相等（可直接当 keepList 用）；ignored 缺省 []，缺 term / 空白 term / 非对象元素丢弃，其余元素原样保留", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ta3-reg-"));
  try {
    const p = path.join(dir, "keep-list-x.json");
    fs.writeFileSync(
      p,
      JSON.stringify({
        keep: ["OpenAI", 42, "Teams"], // Teams 在三列表里且带 scoped 限定 → scope 才生效（只写 scoped 不写三列表是死条目，checkKeepList 不遍历）
        properNouns: ["Zuckerberg"],
        abbreviations: ["MCP"],
        scoped: { Teams: [4] },
        ignored: [
          { term: "July", reason: "月份" },
          { term: "   ", reason: "空白 term" },
          { reason: "缺 term" },
          { term: "" },
          { term: null, reason: "null term" },
          "裸字符串",
          null,
          7,
          // 理由为空的条目在读取层保留——它是不是落位由 resolveCoverage 判（why「ignored 理由为空」），不在读取层丢
          { term: "gpt", reason: "" },
          // 非字符串 term 按字符串形态保留（与 checkKeepList 的 String(term) 同款宽松），丢弃反而让它不可见
          { term: 42, reason: "非字符串 term" },
        ],
      }),
      "utf-8"
    );
    const reg = loadRegistry(p);
    const kl = loadKeepList(p);
    assert.deepEqual({ keep: reg.keep, properNouns: reg.properNouns, abbreviations: reg.abbreviations, scoped: reg.scoped }, kl);
    assert.deepEqual(Object.keys(reg), ["keep", "properNouns", "abbreviations", "scoped", "ignored"]);
    assert.deepEqual(reg.ignored, [{ term: "July", reason: "月份" }, { term: "gpt", reason: "" }, { term: 42, reason: "非字符串 term" }]);
    // 直接当 keepList 用：checkKeepList（verify 的第 4 项）对两份登记表输出相同——scoped 在生效的 chunk 判、不在的不判
    for (const nn of [4, 5]) {
      assert.deepEqual(checkKeepList("Uses Teams here", "这里用", reg, nn), checkKeepList("Uses Teams here", "这里用", kl, nn));
    }
    assert.deepEqual(checkKeepList("Uses Teams here", "这里用", reg, 4), ["Teams"], "chunk 4 在 scope 内 → 判");
    assert.deepEqual(checkKeepList("Uses Teams here", "这里用", reg, 5), [], "chunk 5 不在 scope 内 → 不判");
    // 键缺省 / 类型不对 → 与 loadKeepList 相同的缺省；ignored 缺省 []
    const p2 = path.join(dir, "keep-list-y.json");
    for (const text of ["{}", '{"keep":"x","scoped":"y","ignored":"z"}', "[]"]) {
      fs.writeFileSync(p2, text);
      assert.deepEqual(loadRegistry(p2), EMPTY_REGISTRY, text);
    }
    assert.equal(loadRegistry(null), null);
    assert.equal(loadRegistry(""), null);
    assert.equal(loadRegistry(undefined), null);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("loadRegistry（S5）：失败文案同 loadKeepList——读不出（路径是目录 / 文件不存在）与 JSON 解析失败各抛 Error，message 与 loadKeepList 逐字相等", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ta3-req-"));
  try {
    const bad = path.join(dir, "bad.json");
    fs.writeFileSync(bad, "{bad");
    const msgOf = (fn) => {
      try {
        fn();
        return null;
      } catch (e) {
        return e.message;
      }
    };
    const parseMsg = msgOf(() => loadRegistry(bad));
    assert.ok(parseMsg.startsWith(`keep-list JSON 解析失败（${bad}）：`), parseMsg);
    assert.equal(parseMsg, msgOf(() => loadKeepList(bad)));
    const readMsg = msgOf(() => loadRegistry(dir));
    assert.ok(readMsg.startsWith(`keep-list 文件读取失败（${dir}）：EISDIR`), readMsg);
    assert.equal(readMsg, msgOf(() => loadKeepList(dir)));
    assert.ok(msgOf(() => loadRegistry(path.join(dir, "nope.json"))).startsWith("keep-list 文件读取失败（"), "文件不存在也是读盘失败");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- TA3：覆盖关卡（退出码与只读性） ----------

test("TA3-1 有频次 ≥3 的未落位候选 → exit 1，人话逐条列出（结论行 + `- 候选「X」…未落位…`，只走 stdout）；补 glossary 行后全部落位 → exit 0", () => {
  const dir = mkWorkdir("ta31");
  try {
    const r = cli([dir, "--verb", "coverage"]);
    assert.equal(r.status, 1);
    assert.equal(r.stderr, "", "未落位不是用法错：不走 stderr");
    assert.equal(
      r.stdout,
      [
        "❌ 覆盖判定未过：频次 ≥3 的候选 1 个，落位 0 个，未落位 1 个",
        `- 候选「Zuckerberg」（频次 3，首现 chunk 01，medial）未落位${TAIL}`,
        "",
      ].join("\n")
    );
    assert.ok(!fs.existsSync(path.join(dir, "termbase")), "coverage 不建 termbase/");
    writeGlossary(dir, "ta31", [["Zuckerberg", "扎克伯格"]]);
    const ok = cli([dir, "--verb", "coverage"]);
    assert.equal(ok.status, 0);
    assert.equal(ok.stderr, "");
    assert.equal(ok.stdout, "✅ 覆盖判定通过：频次 ≥3 的候选 1 个，全部落位\n");
    assert.ok(!fs.existsSync(path.join(dir, "termbase")), "exit 0 的跑法同样不建 termbase/");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA3-2 频次恰 3 入关、频次 2 不入关：默认门槛只考察 Zuckerberg；--min-freq 2 才把 Sandberg 纳入；--min-freq 4 无人入关 → exit 0", () => {
  const { candidates } = extractTermCandidates(CHUNKS());
  assert.deepEqual(candidates.map((c) => [c.term, c.count]), [["Sandberg", 2], ["Zuckerberg", 3]], "夹具自证：Sandberg 2、Zuckerberg 3");
  const r = resolveCoverage(candidates, [], null);
  assert.deepEqual(r, { unresolved: [ZUCK_UNRESOLVED], warns: [], examined: 1, resolved: 0 });
  // Sandberg 登进了 keep-list 也不改变"不入关"：不被考察，也不计入 resolved
  const r2 = resolveCoverage(candidates, [], withReg({ keep: ["Sandberg"] }));
  assert.deepEqual([r2.examined, r2.resolved], [1, 0]);
  assert.deepEqual(r2.unresolved, r.unresolved);
  // 门槛降到 2：Sandberg 入关并落位
  const r3 = resolveCoverage(candidates, [], withReg({ keep: ["Sandberg"] }), { minFreq: 2 });
  assert.deepEqual(r3, { unresolved: [ZUCK_UNRESOLVED], warns: [], examined: 2, resolved: 1 });
  // 门槛升到 4：无人入关
  assert.deepEqual(resolveCoverage(candidates, [], null, { minFreq: 4 }), { unresolved: [], warns: [], examined: 0, resolved: 0 });
  // CLI
  const dir = mkWorkdir("ta32");
  try {
    const a = cli([dir, "--verb", "coverage", "--min-freq", "2"]);
    assert.equal(a.status, 1);
    assert.equal(a.stderr, "");
    assert.equal(
      a.stdout,
      [
        "❌ 覆盖判定未过：频次 ≥2 的候选 2 个，落位 0 个，未落位 2 个",
        `- 候选「Sandberg」（频次 2，首现 chunk 02，medial）未落位${TAIL}`,
        `- 候选「Zuckerberg」（频次 3，首现 chunk 01，medial）未落位${TAIL}`,
        "",
      ].join("\n")
    );
    const b = cli([dir, "--verb", "coverage", "--min-freq", "4"]);
    assert.equal(b.status, 0);
    assert.equal(b.stdout, "✅ 覆盖判定通过：频次 ≥4 的候选 0 个，全部落位\n");
    const j = JSON.parse(cli([dir, "--verb", "coverage", "--json", "--min-freq", "2"]).stdout);
    assert.deepEqual([j.examined, j.resolved, j.minFreq], [2, 0, 2]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA3-3 只读性：coverage 跑前跑后，工作目录的递归清单与每个文件的 sha 逐项相等（exit 0 / exit 1 / exit 2 / --json 四种跑法，含候选件被篡改时），无 .tmp 残留", () => {
  const dir = mkWorkdir("ta33");
  try {
    // 备齐 coverage 会读的全部输入：候选件（candidates 动词生成）、glossary、keep-list
    assert.equal(cli([dir, "--verb", "candidates"]).status, 0);
    writeGlossary(dir, "ta33", [["Zuckerberg", "扎克伯格"]]);
    writeRegistry(dir, "ta33", { ignored: [{ term: "Ghost", reason: "x" }] }); // 出一条 ignored 非候选 WARN——有 WARN 也不写盘
    const before = snapshot(dir);
    assert.ok(
      // original、chunks/ 与 3 个 chunk、glossary、keep-list、termbase/ 与候选件 = 9 项
      before.length === 9 && before.includes("chunks/") && before.includes("termbase/") && before.some((l) => l.startsWith("termbase/candidates-ta33.md  ")),
      "夹具自证：清单含 original、3 个 chunk、glossary、keep-list、候选件"
    );
    // [参数, 期望退出码]：全部落位 + WARN（0）；Sandberg 未落位（1）；--json（0）
    const runs = [
      [[dir, "--verb", "coverage"], 0],
      [[dir, "--verb", "coverage", "--min-freq", "2"], 1],
      [[dir, "--verb", "coverage", "--json"], 0],
    ];
    for (const [args, code] of runs) {
      const r = cli(args);
      assert.equal(r.status, code, r.stderr);
      assert.deepEqual(snapshot(dir), before, `跑 ${args.slice(2).join(" ")} 后清单不变`);
    }
    // 登记表解析失败（exit 2）同样不动盘
    const keepFile = path.join(dir, "keep-list-ta33.json");
    const goodRegistry = fs.readFileSync(keepFile);
    fs.writeFileSync(keepFile, "{bad");
    const broken = snapshot(dir);
    assert.equal(cli([dir, "--verb", "coverage"]).status, 2);
    assert.deepEqual(snapshot(dir), broken, "exit 2 后清单不变");
    fs.writeFileSync(keepFile, goodRegistry);
    assert.deepEqual(snapshot(dir), before, "还原后与基线一致（夹具自证）");
    // 候选件被篡改：只提示，不被"顺手修复"，也不动别的
    const candFile = path.join(dir, "termbase", "candidates-ta33.md");
    fs.writeFileSync(candFile, "tampered\n");
    const tampered = snapshot(dir);
    const rt = cli([dir, "--verb", "coverage"]);
    assert.equal(rt.status, 0);
    assert.ok(rt.stdout.includes(`⚠ ${STALE_WARN}`));
    assert.deepEqual(snapshot(dir), tampered, "篡改件原样留着");
    assert.ok(!fs.readdirSync(path.join(dir, "termbase")).some((f) => f.endsWith(".tmp")), "无 .tmp 残留");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA3-4 registry 为 null（没有 keep-list 文件）时按空表处理、不抛错：纯函数结果与空登记表逐项相等；CLI 不因缺 keep-list 报 exit 2", () => {
  const { candidates } = extractTermCandidates(CHUNKS());
  const viaNull = resolveCoverage(candidates, [], null);
  assert.deepEqual(Object.keys(viaNull), ["unresolved", "warns", "examined", "resolved"]);
  assert.deepEqual(viaNull, { unresolved: [ZUCK_UNRESOLVED], warns: [], examined: 1, resolved: 0 });
  assert.deepEqual(viaNull, resolveCoverage(candidates, [], EMPTY_REGISTRY));
  // undefined / 空对象 / 字段类型不对的登记表同样按空表
  for (const reg of [undefined, {}, { keep: "x", ignored: "x", scoped: "x", properNouns: null }]) {
    assert.deepEqual(resolveCoverage(candidates, null, reg), viaNull, JSON.stringify(reg) ?? "undefined");
  }
  // 有 glossary、没 keep-list：照样按 glossary 落位
  assert.deepEqual(resolveCoverage(candidates, [G("Zuckerberg", "扎克伯格")], null), { unresolved: [], warns: [], examined: 1, resolved: 1 });
  // 编排函数与 CLI：工作目录没有 keep-list 文件
  const dir = mkWorkdir("ta34");
  try {
    assert.ok(!fs.existsSync(path.join(dir, "keep-list-ta34.json")), "夹具自证：无 keep-list 文件");
    assert.deepEqual(judgeCoverage(CHUNKS(), [], null), { unresolved: [ZUCK_UNRESOLVED], warns: [], examined: 1, resolved: 0, minFreq: 3 });
    const r = cli([dir, "--verb", "coverage"]);
    assert.equal(r.status, 1, "未落位是 1，不是 2");
    assert.equal(r.stderr, "");
    assert.equal(r.stdout, `❌ 覆盖判定未过：频次 ≥3 的候选 1 个，落位 0 个，未落位 1 个\n- 候选「Zuckerberg」（频次 3，首现 chunk 01，medial）未落位${TAIL}\n`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA3-5 登记表解析失败 → exit 2：stderr 一行 `❌ keep-list JSON 解析失败（<路径>）：…`、stdout 空、不判定；--json 出 { exitCode, errors }；读不出（路径是目录）同样 exit 2", () => {
  const dir = mkWorkdir("ta35");
  try {
    const p = path.join(dir, "keep-list-ta35.json");
    writeRegistry(dir, "ta35", "{bad");
    const r = cli([dir, "--verb", "coverage"]);
    assert.equal(r.status, 2);
    assert.equal(r.stdout, "", "解析失败不输出判定");
    assert.ok(r.stderr.startsWith(`❌ keep-list JSON 解析失败（${p}）：`) && r.stderr.endsWith("\n") && r.stderr.trimEnd().split("\n").length === 1, r.stderr);
    assert.ok(!r.stderr.includes("候选「"), "先解析登记表、后判定：解析失败时没有任何候选行");
    const rj = cli([dir, "--verb", "coverage", "--json"]);
    assert.equal(rj.status, 2);
    assert.equal(rj.stderr, "", "--json 时错误只走 stdout 的 JSON");
    const j = JSON.parse(rj.stdout);
    assert.deepEqual(Object.keys(j), ["exitCode", "errors"]);
    assert.equal(j.exitCode, 2);
    assert.equal(j.errors.length, 1);
    assert.ok(j.errors[0].startsWith(`keep-list JSON 解析失败（${p}）：`), j.errors[0]);
    // 读不出：keep-list 路径是个目录
    fs.rmSync(p);
    fs.mkdirSync(p);
    const rd = cli([dir, "--verb", "coverage"]);
    assert.equal(rd.status, 2);
    assert.equal(rd.stdout, "");
    assert.ok(rd.stderr.startsWith(`❌ keep-list 文件读取失败（${p}）：EISDIR`), rd.stderr);
    assert.ok(!fs.existsSync(path.join(dir, "termbase")), "出错不建目录");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA3-6 CLI --json 形态：{ unresolved, warns, examined, resolved, minFreq }（恰五键、键序同 S7），与纯函数 judgeCoverage 的结果深相等；--min-freq 原样入 minFreq", () => {
  const dir = mkWorkdir("ta36");
  try {
    writeRegistry(dir, "ta36", { ignored: [{ term: "Ghost", reason: "x" }] });
    const expected = (minFreq, examined) => ({
      unresolved: examined === 1 ? [ZUCK_UNRESOLVED] : [CAND("Sandberg", 2, 2), ZUCK_UNRESOLVED].map((c) => ({ ...c, why: "未落位" })),
      warns: ["ignored 非候选：Ghost"],
      examined,
      resolved: 0,
      minFreq,
    });
    const r = cli([dir, "--verb", "coverage", "--json"]);
    assert.equal(r.status, 1);
    assert.equal(r.stderr, "");
    assert.equal(r.stdout, JSON.stringify(expected(3, 1), null, 2) + "\n");
    const r2 = cli([dir, "--verb", "coverage", "--json", "--min-freq", "2"]);
    assert.equal(r2.status, 1);
    assert.equal(r2.stdout, JSON.stringify(expected(2, 2), null, 2) + "\n");
    assert.deepEqual(JSON.parse(r2.stdout), expected(2, 2));
    // 与纯函数同值（无候选件 → candidatesOnDisk 为 null）
    const pure = judgeCoverage(CHUNKS(), [], loadRegistry(path.join(dir, "keep-list-ta36.json")), { minFreq: 2, candidatesOnDisk: null });
    assert.deepEqual(JSON.parse(r2.stdout), pure);
    assert.deepEqual(Object.keys(pure), ["unresolved", "warns", "examined", "resolved", "minFreq"]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA3-7 用法错与守卫：--min-freq 非整数 / 0 / 负数 / 缺值 → exit 1，只走 stderr、不碰工作目录；exit 1 的两个来源在输出上不混淆；--help 列出两个动词与 --min-freq；coverage 经 symlink 调用 → exit 4", () => {
  const dir = mkWorkdir("ta37");
  try {
    const before = snapshot(dir);
    for (const [raw, shown] of [["x", "x"], ["3.5", "3.5"], ["0", "0"], ["-1", "-1"], ["1e3", "1e3"], [undefined, "缺值"]]) {
      const args = raw === undefined ? [dir, "--verb", "coverage", "--min-freq"] : [dir, "--verb", "coverage", "--min-freq", raw];
      const r = cli(args);
      assert.equal(r.status, 1, `--min-freq ${shown}`);
      assert.equal(r.stdout, "", `--min-freq ${shown}：用法错不走 stdout`);
      assert.equal(r.stderr, `❌ --min-freq 须为 ≥1 的整数（收到：${shown}）\n`);
    }
    assert.deepEqual(snapshot(dir), before, "用法错不碰工作目录");
    // 同为 exit 1：未落位走 stdout、stderr 为空，行文点明"候选…未落位"；用法错反之
    const unresolved = cli([dir, "--verb", "coverage"]);
    assert.equal(unresolved.status, 1);
    assert.equal(unresolved.stderr, "");
    assert.ok(unresolved.stdout.includes("候选「Zuckerberg」") && unresolved.stdout.includes("未落位"));
    assert.ok(!unresolved.stdout.includes("❌ --min-freq"));
    // 合法值：前导零按整数认
    const ok = cli([dir, "--verb", "coverage", "--json", "--min-freq", "03"]);
    assert.equal(JSON.parse(ok.stdout).minFreq, 3);
    // candidates 动词不理会 --min-freq（它的输出不属于本用例，只看退出码）
    assert.equal(cli([dir, "--verb", "candidates", "--min-freq", "0"]).status, 0);
    // --help 与缺 --verb 的提示都列出 coverage
    const help = cli(["--help"]);
    assert.equal(help.status, 0);
    for (const s of ["--verb coverage [--min-freq N] [--json]", "只读，不写任何文件", "minFreq", "keep-list 解析失败"]) {
      assert.ok(help.stdout.includes(s), `--help 应含：${s}`);
    }
    assert.equal(cli([dir]).stderr, "❌ 缺 --verb（candidates / coverage）\n");
    // symlink 守卫先于动词分派：coverage 也拦
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ta3-link-"));
    try {
      const fake = path.join(tmp, "fake-termbase.mjs");
      fs.symlinkSync(SCRIPT, fake);
      const r = spawnSync(process.execPath, [fake, dir, "--verb", "coverage"], { encoding: "utf-8" });
      assert.equal(r.status, 4, r.stderr);
      assert.ok(r.stderr.includes("symlink 防呆") && r.stderr.includes(SCRIPT), r.stderr);
      assert.equal(r.stdout, "");
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- TA4：落位判定（S6） ----------

test("TA4-1 候选 Zuckerberg 对 ignored 的 zuckerberg → 落位（大小写不敏感、理由非空）：resolved 计 1，不报未落位，也不报「ignored 非候选」；CLI exit 0", () => {
  const zuck = CAND("Zuckerberg");
  const ig = { term: "zuckerberg", reason: "人名" };
  assert.deepEqual(resolveCoverage([zuck], [], withReg({ ignored: [ig] })), { unresolved: [], warns: [], examined: 1, resolved: 1 });
  // 不只是"没报未落位"：同一条 ignored 不触发非候选 WARN；真正不在候选里的条目照报
  assert.deepEqual(resolveCoverage([zuck], [], withReg({ ignored: [ig, { term: "Sandberg", reason: "人名" }] })).warns, ["ignored 非候选：Sandberg"]);
  // 按字面"整串相等"、不 trim：带前导空格的 term 不等于候选
  const padded = resolveCoverage([zuck], [], withReg({ ignored: [{ term: " zuckerberg", reason: "人名" }] }));
  assert.deepEqual([padded.resolved, padded.unresolved, padded.warns], [0, [ZUCK_UNRESOLVED], ["ignored 非候选： zuckerberg"]]);
  // CLI
  const dir = mkWorkdir("ta41");
  try {
    writeRegistry(dir, "ta41", { ignored: [{ term: "zuckerberg", reason: "人名" }] });
    const r = cli([dir, "--verb", "coverage"]);
    assert.equal(r.status, 0);
    assert.equal(r.stderr, "");
    assert.equal(r.stdout, "✅ 覆盖判定通过：频次 ≥3 的候选 1 个，全部落位\n");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA4-2 不做子串包含（两个方向）：候选 GPT 不因 keep 条目 GPT-5 落位；候选 agent 不因 glossary 条目 agentic 落位；短条目同样接不住长候选", () => {
  const gpt = CAND("GPT", 3, 1, "caps");
  // 候选 GPT × 三列表条目 GPT-5：三张表都一样
  for (const list of ["keep", "properNouns", "abbreviations"]) {
    assert.deepEqual(resolveCoverage([gpt], [], withReg({ [list]: ["GPT-5"] })).unresolved, [{ ...gpt, why: "未落位" }], list);
  }
  // 候选 GPT × glossary / ignored / scoped 键 GPT-5：其余三处也不是子串匹配
  assert.deepEqual(whys(resolveCoverage([gpt], [G("GPT-5", "生成式预训练模型")], null)), ["未落位"]);
  assert.deepEqual(whys(resolveCoverage([gpt], [], withReg({ ignored: [{ term: "GPT-5", reason: "x" }] }))), ["未落位"]);
  assert.deepEqual(whys(resolveCoverage([gpt], [], withReg({ scoped: { "GPT-5": [1] } }))), ["未落位"]);
  // 候选 agent × glossary 条目 agentic：agent 是评估标准字面的手造候选；Agent 是原文抽得出的同形
  const agent = CAND("agent");
  assert.deepEqual(resolveCoverage([agent], [G("agentic", "智能体的")], null).unresolved, [{ ...agent, why: "未落位" }]);
  assert.deepEqual(whys(resolveCoverage([CAND("Agent")], [G("agentic", "智能体的")], null)), ["未落位"]);
  // 反向：短条目接不住长候选
  assert.deepEqual(whys(resolveCoverage([CAND("OpenAI", 3, 1, "camel")], [], withReg({ abbreviations: ["AI"] }))), ["未落位"]);
  assert.deepEqual(whys(resolveCoverage([CAND("Agentic")], [G("agent", "智能体")], null)), ["未落位"]);
  // 落位只看 g.en：主译名 / 别名里出现英文不算
  assert.deepEqual(whys(resolveCoverage([agent], [G("agentic", "智能体", ["agent"])], null)), ["未落位"]);
  assert.deepEqual(whys(resolveCoverage([gpt], [G("生成式模型", "GPT")], null)), ["未落位"]);
  // 对照：整串相等即落位
  assert.equal(resolveCoverage([gpt], [], withReg({ keep: ["GPT"] })).resolved, 1);
  assert.equal(resolveCoverage([gpt], [G("gpt", "生成式预训练模型")], null).resolved, 1);
  assert.equal(resolveCoverage([CAND("OpenAI", 3, 1, "camel")], [G("OpenAI", "开放人工智能")], null).resolved, 1);
});

test("TA4-3 ignored 理由为空或纯空白 → unresolved 且 why 为「ignored 理由为空」→ CLI exit 1；缺 reason / 非字符串 reason 同样算空；别处能落位就不算未落位", () => {
  const zuck = CAND("Zuckerberg");
  const blankOnly = (ignored, patch = {}) => resolveCoverage([zuck], [], { ...withReg({ ignored }), ...patch });
  const expected = [{ ...zuck, why: "ignored 理由为空" }];
  for (const ig of [
    [{ term: "Zuckerberg", reason: "" }],
    [{ term: "Zuckerberg", reason: "   " }],
    [{ term: "Zuckerberg" }], // 缺 reason
    [{ term: "zuckerberg", reason: null }], // 非字符串 reason
    [{ term: "Zuckerberg", reason: 42 }],
  ]) {
    const r = blankOnly(ig);
    assert.deepEqual([r.unresolved, r.examined, r.resolved, r.warns], [expected, 1, 0, []], JSON.stringify(ig));
  }
  // 空理由条目挡不住别处的落位：同词在 glossary / 三列表 / scoped 死键 → 照常落位
  const blank = [{ term: "Zuckerberg", reason: "  " }];
  assert.deepEqual(resolveCoverage([zuck], [G("Zuckerberg", "扎克伯格")], withReg({ ignored: blank })).unresolved, []);
  assert.deepEqual(resolveCoverage([zuck], [], withReg({ keep: ["Zuckerberg"], ignored: blank })), { unresolved: [], warns: [], examined: 1, resolved: 1 });
  assert.deepEqual(resolveCoverage([zuck], [], withReg({ scoped: { Zuckerberg: [2] }, ignored: blank })), { unresolved: [], warns: [scopedDeadWarn("Zuckerberg")], examined: 1, resolved: 1 });
  // 同词两条 ignored，一条空一条非空 → "存在"非空理由即落位（不看先后）
  assert.deepEqual(resolveCoverage([zuck], [], withReg({ ignored: [{ term: "Zuckerberg", reason: "" }, { term: "Zuckerberg", reason: "人名" }] })), { unresolved: [], warns: [], examined: 1, resolved: 1 });
  assert.deepEqual(resolveCoverage([zuck], [], withReg({ ignored: [{ term: "Zuckerberg", reason: "人名" }, { term: "Zuckerberg", reason: "" }] })).resolved, 1);
  // 对照：非空理由（两侧带空白）→ 落位
  assert.equal(resolveCoverage([zuck], [], withReg({ ignored: [{ term: "Zuckerberg", reason: " 人名 " }] })).resolved, 1);
  // CLI：空理由 → exit 1，人话行点明原因；补上理由 → exit 0
  const dir = mkWorkdir("ta43");
  try {
    writeRegistry(dir, "ta43", { ignored: [{ term: "Zuckerberg", reason: "   " }] });
    const r = cli([dir, "--verb", "coverage"]);
    assert.equal(r.status, 1);
    assert.equal(r.stderr, "");
    assert.equal(
      r.stdout,
      [
        "❌ 覆盖判定未过：频次 ≥3 的候选 1 个，落位 0 个，未落位 1 个",
        `- 候选「Zuckerberg」（频次 3，首现 chunk 01，medial）未落位（ignored 理由为空）${TAIL}`,
        "",
      ].join("\n")
    );
    const j = JSON.parse(cli([dir, "--verb", "coverage", "--json"]).stdout);
    assert.equal(j.unresolved[0].why, "ignored 理由为空");
    writeRegistry(dir, "ta43", { ignored: [{ term: "Zuckerberg", reason: "人名" }] });
    assert.equal(cli([dir, "--verb", "coverage"]).status, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// TA4-4 夹具：三个词各在句中出现 3 次（标题行不产候选；行首的 One / Two / Three 不入 medial）
const TA44_CHUNK = ["One Alpha with Beta and Gamma.", "Two Alpha with Beta and Gamma.", "Three Alpha with Beta and Gamma."].join("\n");
const TA44_REGISTRY = {
  keep: ["Gamma"],
  scoped: { Beta: [1] },
  ignored: [
    { term: "Alpha", reason: "内部代号" },
    { term: "Nosuch", reason: "手滑多写" },
  ],
};
const TA44_GLOSSARY = [
  ["Gamma", "伽马", "代号"],
  ["Delta", "得尔塔", "甲"],
  ["Epsilon", "得尔塔", "乙"],
];
const SCOPED_DEAD_WARN = scopedDeadWarn("Beta");
const CONFLICT_WARN = "登记冲突：Gamma（keep-list 要求保留原文，glossary 译作「伽马」）";
const NOT_CANDIDATE_WARN = "ignored 非候选：Nosuch";
const MULTI_SOURCE_WARN = "多源一译：「得尔塔」← Delta、Epsilon";

test("TA4-4 四类 WARN：ignored 含非候选项 → WARN；scoped 死键 → 落位 + WARN；同一词既在 keep 又在 glossary（纯中文译名）→ WARN；两条 glossary 译名相同 → 多源一译 WARN", () => {
  const cands = extractTermCandidates([{ nn: 1, text: TA44_CHUNK }]).candidates;
  assert.deepEqual(cands, ["Alpha", "Beta", "Gamma"].map((t) => CAND(t)), "夹具自证：三个词各 3 次、首现 chunk 01、medial");
  const dir = mkWorkdirWith("ta44", [TA44_CHUNK]);
  try {
    writeRegistry(dir, "ta44", TA44_REGISTRY);
    writeGlossary(dir, "ta44", TA44_GLOSSARY);
    const glossary = parseGlossary(fs.readFileSync(path.join(dir, "glossary-ta44.md"), "utf-8"));
    const registry = loadRegistry(path.join(dir, "keep-list-ta44.json"));
    const r = resolveCoverage(cands, glossary, registry);
    // Alpha 经 ignored 落位；Beta 经 scoped 死键落位；Gamma 经 keep（兼 glossary）落位——四条 WARN 都不改变落位
    assert.deepEqual(r, {
      unresolved: [],
      warns: [SCOPED_DEAD_WARN, CONFLICT_WARN, NOT_CANDIDATE_WARN, MULTI_SOURCE_WARN],
      examined: 3,
      resolved: 3,
    });
    // 编排函数走的是同一条判定；CLI 的人话输出：结论行 + 逐条 `⚠ `，exit 0
    assert.deepEqual(judgeCoverage([{ nn: 1, text: TA44_CHUNK }], glossary, registry), { ...r, minFreq: 3 });
    const c = cli([dir, "--verb", "coverage"]);
    assert.equal(c.status, 0, "WARN 不影响退出码");
    assert.equal(c.stderr, "");
    assert.equal(
      c.stdout,
      [
        "✅ 覆盖判定通过：频次 ≥3 的候选 3 个，全部落位",
        `⚠ ${SCOPED_DEAD_WARN}`,
        `⚠ ${CONFLICT_WARN}`,
        `⚠ ${NOT_CANDIDATE_WARN}`,
        `⚠ ${MULTI_SOURCE_WARN}`,
        "",
      ].join("\n")
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA4-5 候选 Agents 对 glossary 条目 agent → 落位（单向：enVariants(agent) 含 agents）；反向条目 Agents 接不住候选 agent；keep-list 三列表整串相等、不做单复数归一", () => {
  const agents = CAND("Agents");
  assert.deepEqual(resolveCoverage([agents], [G("agent", "智能体")], null), { unresolved: [], warns: [], examined: 1, resolved: 1 });
  // 大小写不敏感；条目的复数形同样接得住；y→ies 也认
  for (const en of ["AGENT", "Agent", "agents"]) {
    assert.equal(resolveCoverage([agents], [G(en, "智能体")], null).resolved, 1, en);
  }
  assert.equal(resolveCoverage([CAND("Policies")], [G("policy", "政策")], null).resolved, 1);
  // 反向不成立——按 S6 字面，不"顺手对称化"（真实语料里是否造成假缺口由 TC-A-04 标定来量）
  const agent = CAND("agent");
  for (const en of ["Agents", "agents"]) {
    assert.deepEqual(resolveCoverage([agent], [G(en, "智能体")], null).unresolved, [{ ...agent, why: "未落位" }], en);
  }
  // keep-list 三列表：整串相等（大小写不敏感），单复数不归一
  assert.equal(resolveCoverage([agents], [], withReg({ keep: ["AGENTS"] })).resolved, 1);
  for (const list of ["keep", "properNouns", "abbreviations"]) {
    assert.deepEqual(whys(resolveCoverage([agents], [], withReg({ [list]: ["agent"] }))), ["未落位"], `${list}：agent 接不住 Agents`);
    assert.equal(resolveCoverage([agents], [], withReg({ [list]: ["Agents"] })).resolved, 1, `${list}：Agents 接得住`);
  }
});

test("TA4-6 落盘候选件被删行 / 改频次 / 加假候选 → coverage 判定不变（unresolved 与未篡改时完全相同），warns 恰好多一条不一致提示；候选件不存在或一致时不出提示；只读、不修复", () => {
  const dir = mkWorkdir("ta46");
  try {
    const candFile = path.join(dir, "termbase", "candidates-ta46.md");
    // 基线：还没有候选件 → 不出提示
    const base = cli([dir, "--verb", "coverage", "--json"]);
    assert.equal(base.status, 1);
    const baseline = JSON.parse(base.stdout);
    assert.deepEqual(baseline, { unresolved: [ZUCK_UNRESOLVED], warns: [], examined: 1, resolved: 0, minFreq: 3 });
    // 候选件由 candidates 动词生成 → 与重推导一致 → 无提示，结果与基线相同
    assert.equal(cli([dir, "--verb", "candidates"]).status, 0);
    const fresh = fs.readFileSync(candFile, "utf-8");
    assert.deepEqual(JSON.parse(cli([dir, "--verb", "coverage", "--json"]).stdout), baseline);
    const lines = fresh.split("\n");
    assert.deepEqual(lines.slice(4, 6), ["| Sandberg | 2 | 02 | medial |", "| Zuckerberg | 3 | 01 | medial |"], "夹具自证：候选件的数据行");
    const tampered = {
      "删行（删掉未落位的 Zuckerberg 那行）": lines.filter((l) => !l.startsWith("| Zuckerberg")).join("\n"),
      "改频次（Zuckerberg 3 → 1，看起来已不到门槛）": fresh.replace("| Zuckerberg | 3 | 01 |", "| Zuckerberg | 1 | 01 |"),
      "加假候选（Ghost 频次 9）": fresh.replace("| Sandberg | 2 |", "| Ghost | 9 | 01 | medial |\n| Sandberg | 2 |"),
    };
    for (const [label, text] of Object.entries(tampered)) {
      assert.notEqual(text, fresh, `${label}：夹具自证——确实改了`);
      fs.writeFileSync(candFile, text);
      const r = cli([dir, "--verb", "coverage", "--json"]);
      assert.equal(r.status, 1, label);
      assert.deepEqual(JSON.parse(r.stdout), { ...baseline, warns: [STALE_WARN] }, label);
      assert.equal(fs.readFileSync(candFile, "utf-8"), text, `${label}：只读，不修复候选件`);
    }
    // 人话输出里是一条 `⚠ ` 行，排在结论与未落位清单之后
    fs.writeFileSync(candFile, tampered["加假候选（Ghost 频次 9）"]);
    const h = cli([dir, "--verb", "coverage"]);
    assert.equal(h.status, 1);
    assert.equal(h.stdout, `❌ 覆盖判定未过：频次 ≥3 的候选 1 个，落位 0 个，未落位 1 个\n- 候选「Zuckerberg」（频次 3，首现 chunk 01，medial）未落位${TAIL}\n⚠ ${STALE_WARN}\n`);
    // 已有别的 WARN 时也恰好多一条，且排最后
    writeRegistry(dir, "ta46", { ignored: [{ term: "Ghost", reason: "x" }] });
    assert.deepEqual(JSON.parse(cli([dir, "--verb", "coverage", "--json"]).stdout), { ...baseline, warns: ["ignored 非候选：Ghost", STALE_WARN] });
    // 编排函数的纯函数口径：同参重渲染字节相等 → 无提示；null → 不比对；不等 → 一条
    const opts = { originalSha: sha12(fs.readFileSync(path.join(dir, "original-ta46.md"), "utf-8")), chunkCount: 3 };
    assert.deepEqual(judgeCoverage(CHUNKS(), [], null, { ...opts, candidatesOnDisk: fresh }).warns, []);
    assert.deepEqual(judgeCoverage(CHUNKS(), [], null, opts).warns, [], "candidatesOnDisk 缺省 null → 不比对");
    assert.deepEqual(judgeCoverage(CHUNKS(), [], null, { ...opts, candidatesOnDisk: `${fresh}x` }).warns, [STALE_WARN]);
    // 源锚 / chunk 数不是写盘时的同参数 → 整件字节不等 → 同样算不一致
    assert.deepEqual(judgeCoverage(CHUNKS(), [], null, { ...opts, candidatesOnDisk: fresh, chunkCount: 2 }).warns, [STALE_WARN]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA4-7 四类 WARN 的边界（负对照）：译名含 ASCII 字母不出登记冲突；scoped 键在三列表里不算死条目；低频候选（频次 1）不触发「ignored 非候选」；译名不同或含 ASCII 字母不出多源一译；多源一译与候选无关", () => {
  const [alpha, beta, gamma] = ["Alpha", "Beta", "Gamma"].map((t) => CAND(t));
  // 登记冲突：只看 glossary 主译名是否纯中文
  const conflict = (zh, aliases = []) => resolveCoverage([gamma], [G("Gamma", zh, aliases)], withReg({ keep: ["Gamma"] })).warns;
  assert.deepEqual(conflict("伽马"), [CONFLICT_WARN]);
  assert.deepEqual(conflict("Gamma 版"), [], "译名含 ASCII 字母：保留原文与译出并不矛盾");
  assert.deepEqual(conflict("Gamma 版", ["伽马"]), [], "只看主译名，别名是中文也不影响");
  // 只在一处落位不出冲突
  assert.deepEqual(resolveCoverage([gamma], [G("Gamma", "伽马")], null).warns, []);
  assert.deepEqual(resolveCoverage([gamma], [], withReg({ properNouns: ["gamma"] })).warns, []);
  // scoped 死条目：键在三列表里 → 活条目，不出 WARN（大小写不敏感地"在三列表"）；进哪张表都算
  for (const list of ["keep", "properNouns", "abbreviations"]) {
    assert.deepEqual(resolveCoverage([beta], [], withReg({ [list]: ["beta"], scoped: { Beta: [1] } })), { unresolved: [], warns: [], examined: 1, resolved: 1 }, list);
  }
  // 死条目是登记表自身的事实：候选已由 glossary 落位，WARN 照出（落位仍计 1）
  assert.deepEqual(resolveCoverage([beta], [G("Beta", "贝塔")], withReg({ scoped: { Beta: [1] } })), { unresolved: [], warns: [SCOPED_DEAD_WARN], examined: 1, resolved: 1 });
  // scoped 键按原样查找（同 checkKeepList 的 scoped[t]）：键 beta 接不住候选 Beta
  assert.deepEqual(resolveCoverage([beta], [], withReg({ scoped: { beta: [1] } })), { unresolved: [{ ...beta, why: "未落位" }], warns: [], examined: 1, resolved: 0 });
  // ignored 非候选看"任何频次"：是候选（哪怕频次 1、不入关）就不报；不入关的候选也不被它落位
  assert.deepEqual(resolveCoverage([alpha, CAND("Omicron", 1, 1)], [], withReg({ ignored: [{ term: "Omicron", reason: "低频也先登记" }] })), {
    unresolved: [{ ...alpha, why: "未落位" }],
    warns: [],
    examined: 1,
    resolved: 0,
  });
  // 多源一译：译名不同 / 含 ASCII 字母 / 同一英文重复两行，都不报
  assert.deepEqual(resolveCoverage([], [G("Delta", "得尔塔"), G("Epsilon", "艾普西隆")], null).warns, []);
  assert.deepEqual(resolveCoverage([], [G("Delta", "D 版"), G("Epsilon", "D 版")], null).warns, []);
  assert.deepEqual(resolveCoverage([], [G("Delta", "得尔塔"), G("Delta", "得尔塔")], null).warns, [], "同一英文不算「两个不同英文条目」");
  // 与候选无关：没有候选也报；按字面，单复数两条同译也报（是否造成噪声由 TC-A-04 标定来量）
  assert.deepEqual(resolveCoverage([], [G("Delta", "得尔塔"), G("Epsilon", "得尔塔")], null), { unresolved: [], warns: [MULTI_SOURCE_WARN], examined: 0, resolved: 0 });
  assert.deepEqual(resolveCoverage([], [G("agent", "智能体"), G("agents", "智能体")], null).warns, ["多源一译：「智能体」← agent、agents"]);
  // 三条同译并成一条，按术语表顺序列英文
  assert.deepEqual(resolveCoverage([], [G("a1", "甲"), G("b2", "乙"), G("c3", "甲"), G("d4", "甲")], null).warns, ["多源一译：「甲」← a1、c3、d4"]);
});

// ---------- TA4-8 … TA4-13：语境内的词级包含（TC-A-11；S6 修订稿） ----------
//
// 手算口径：先抽候选（TA2-14 … TA2-21 的规则——出现按跨度串各算各的），再判"候选的每一处出现（正文 + 标题行，
// 含不过位置规则的）是否都落在某条已登记多词条目（glossary 的 en、keep / properNouns / abbreviations 的条目；
// 含 ≥2 个字母数字段）的一处出现之内"。
// 条目的出现：按空白拆段、段间同一行内任意空白、大小写不敏感、两端字母数字为界、后面不紧跟 .数字。
// 全部被包住 → 落位（计入 resolved，不入 unresolved）；有一处不在 → 未落位。其余落位规则与 TA4-1 … TA4-7 相同。

test("TA4-8 语境内的词级包含：候选的每一处出现都落在某条已登记多词条目的一处出现之内 → 落位（SK ← SK hynix；Center / AI Safety ← Center for AI Safety）；glossary 与三列表都算、大小写不敏感；单词条目、ignored、scoped 键不参与", () => {
  // SK：名字里的小写词 hynix 不是词元 → SK 是单词候选，整串相等接不住
  const sk = [{ nn: 1, text: "with SK hynix today, SK hynix again and SK hynix once more.\n" }];
  const SK = { term: "SK", count: 3, firstNn: 1, kind: "caps" };
  assert.deepEqual(extractTermCandidates(sk).candidates, [SK], "夹具自证");
  assert.deepEqual(judgeCoverage(sk, [], null), { unresolved: [{ ...SK, why: "未落位" }], warns: [], examined: 1, resolved: 0, minFreq: 3 });
  assert.deepEqual(judgeCoverage(sk, [G("SK hynix", "SK 海力士")], null), { unresolved: [], warns: [], examined: 1, resolved: 1, minFreq: 3 });
  for (const list of ["keep", "properNouns", "abbreviations"]) {
    assert.deepEqual(judgeCoverage(sk, [], withReg({ [list]: ["sk hynix"] })), { unresolved: [], warns: [], examined: 1, resolved: 1, minFreq: 3 }, `${list}：多词条目也算，大小写不敏感`);
  }
  // 不参与的：只有一个字母数字段的条目（hynix 包不住任何别的词）、scoped 的键
  for (const registry of [withReg({ keep: ["hynix"] }), withReg({ scoped: { "SK hynix": [1] } })]) {
    assert.deepEqual(judgeCoverage(sk, [], registry).unresolved, [{ ...SK, why: "未落位" }]);
  }
  // ignored 只按整串相等落位（TA4-1），不作包含的条目
  const ig = judgeCoverage(sk, [], withReg({ ignored: [{ term: "SK hynix", reason: "专名" }] }));
  assert.deepEqual([ig.unresolved, ig.warns], [[{ ...SK, why: "未落位" }], ["ignored 非候选：SK hynix"]]);
  // 名字里的小写连接词把名字拆成几个单词候选：Center 与 AI Safety 的每一处都在 Center for AI Safety 之内
  const cfas = [{ nn: 1, text: "w0 Center for AI Safety t0\nw1 Center for AI Safety t1\nw2 Center for AI Safety t2\n" }];
  assert.deepEqual(extractTermCandidates(cfas).candidates, [
    { term: "AI Safety", count: 3, firstNn: 1, kind: "caps" },
    { term: "Center", count: 3, firstNn: 1, kind: "medial" },
  ]);
  assert.deepEqual(judgeCoverage(cfas, [], null).unresolved.map((u) => u.term), ["AI Safety", "Center"]);
  assert.deepEqual(judgeCoverage(cfas, [G("Center for AI Safety", "AI 安全中心")], null), { unresolved: [], warns: [], examined: 2, resolved: 2, minFreq: 3 });
});

test("TA4-9 语境内包含要求每一处出现都被包住：只登记 Google DeepMind 时，单独使用的 Google 不落位；同一个跨度串有一处不在条目之内就不落位（SK：2 处在 SK hynix 里、1 处单独用）；标题行里的那次出现也要被包住；相邻两条条目的出现拼起来不算", () => {
  // Google DeepMind 3 处（整串相等落位）；Google 单独使用 3 处——出现按跨度串各算各的，单词跨度 Google 没有一处
  // 在条目之内 → 未落位（不因"Google 是某条条目的一部分"落位）
  const glossary = [G("Google DeepMind", "谷歌深度思维")];
  const lone = [{ nn: 1, text: "with Google DeepMind a, Google DeepMind b and Google DeepMind c. We use Google alone, Google again and Google often.\n" }];
  assert.deepEqual(judgeCoverage(lone, glossary, null), { unresolved: [{ term: "Google", count: 3, firstNn: 1, kind: "medial", why: "未落位" }], warns: [], examined: 2, resolved: 1, minFreq: 3 });
  // 对照：没有一处单独使用 → 没有 Google 这个候选，只有整串
  const all = [{ nn: 1, text: "with Google DeepMind a, Google DeepMind b and Google DeepMind c.\n" }];
  assert.deepEqual(judgeCoverage(all, glossary, null), { unresolved: [], warns: [], examined: 1, resolved: 1, minFreq: 3 });
  // 同一个跨度串部分在条目之内：SK 3 处里 2 处在 SK hynix 里、1 处单独用 → 仍不落位（不是"有一处在就算"）
  const partial = [{ nn: 1, text: "with SK hynix today, SK alone and SK hynix again.\n" }];
  assert.deepEqual(judgeCoverage(partial, [G("SK hynix", "SK 海力士")], null), { unresolved: [{ term: "SK", count: 3, firstNn: 1, kind: "caps", why: "未落位" }], warns: [], examined: 1, resolved: 0, minFreq: 3 });
  // 标题行里的那次出现自己不产候选，但计入出现、也要被包住：标题 1 + 条目内 3 = 4
  const inHeading = [{ nn: 1, text: "## SK in brief\n\nwith SK hynix a, SK hynix b and SK hynix c.\n" }];
  assert.deepEqual(judgeCoverage(inHeading, [G("SK hynix", "SK 海力士")], null).unresolved, [{ term: "SK", count: 4, firstNn: 1, kind: "caps", why: "未落位" }]);
  // 相邻两条条目（Claude Code、GitHub Action）拼起来不算一条出现：跨度 Claude Code GitHub Action 不落位
  const adjacent = [{ nn: 1, text: "w0 Claude Code GitHub Action t0\nw1 Claude Code GitHub Action t1\nw2 Claude Code GitHub Action t2\n" }];
  assert.deepEqual(judgeCoverage(adjacent, [G("Claude Code", "克劳德代码"), G("GitHub Action", "动作")], null), {
    unresolved: [{ term: "Claude Code GitHub Action", count: 3, firstNn: 1, kind: "medial", why: "未落位" }],
    warns: [],
    examined: 1,
    resolved: 0,
    minFreq: 3,
  });
});

test("TA4-10 已登记条目的出现怎么认：按空白拆段、段间允许同一行内的任意空白（不跨行）；大小写不敏感；两端以字母数字为界；后面不紧跟 .数字", () => {
  const at1 = (chunks, registry) => judgeCoverage(chunks, [], registry, { minFreq: 1 });
  const U = (term, kind) => ({ term, count: 1, firstNn: 1, kind, why: "未落位" });
  // 段间任意空白：Air / Street / Capital 之间是多个空格（不成跨度，三个单词候选），条目仍认得出这一处出现
  const ws = [{ nn: 1, text: "w0 Air  Street   Capital t0\n" }];
  assert.deepEqual(at1(ws, withReg({ keep: ["Air Street Capital"] })), { unresolved: [], warns: [], examined: 3, resolved: 3, minFreq: 1 });
  // 不跨行：Air Street 换行后接 Capital，条目在视图里没有出现
  const nl = [{ nn: 1, text: "w0 Air Street\nCapital t0\n" }];
  assert.deepEqual(at1(nl, withReg({ keep: ["Air Street Capital"] })).unresolved, [U("Air Street", "medial")]);
  // 大小写不敏感：登记小写的 air street capital，接得住全大写的跨度
  const caps = [{ nn: 1, text: "w0 AIR STREET CAPITAL t0\n" }];
  assert.deepEqual(at1(caps, withReg({ properNouns: ["air street capital"] })), { unresolved: [], warns: [], examined: 1, resolved: 1, minFreq: 1 });
  // 左端以字母数字为界：Test Suite 不算出现在 ReTest Suite 里
  const re = [{ nn: 1, text: "w0 ReTest Suite t0\n" }];
  assert.deepEqual(at1(re, withReg({ keep: ["Test Suite"] })).unresolved, [U("ReTest Suite", "camel")]);
  // 右端以字母数字为界：OpenAI Codex 不算出现在 OpenAI CodexCLI 里
  const cl = [{ nn: 1, text: "w0 OpenAI CodexCLI t0\n" }];
  assert.deepEqual(at1(cl, withReg({ keep: ["OpenAI Codex"] })).unresolved, [U("OpenAI CodexCLI", "camel")]);
  // 后面不紧跟 .数字：Opus 与 5.5 之间两个空格 → 候选是 Opus；Opus 5 不算出现在 Opus  5.5 里，Opus 5.5 算
  const op = [{ nn: 1, text: "w0 Opus  5.5 t0\n" }];
  assert.deepEqual(at1(op, withReg({ keep: ["Opus 5"] })).unresolved, [U("Opus", "medial")]);
  assert.deepEqual(at1(op, withReg({ keep: ["Opus 5.5"] })), { unresolved: [], warns: [], examined: 1, resolved: 1, minFreq: 1 });
});

test("TA4-11 resolveCoverage 的 contained：在其中的候选落位（resolved 计数、不入 unresolved）；与 ignored 理由为空并存时算落位；接受 Set 或数组，缺省 / null 按空集（TC-A-03 的行为不变）；contained 里的词不是候选、或候选不到门槛 → 无副作用；不改变 WARN", () => {
  const sk = CAND("SK", 3, 1, "caps");
  const unresolved = { unresolved: [{ ...sk, why: "未落位" }], warns: [], examined: 1, resolved: 0 };
  const resolved = { unresolved: [], warns: [], examined: 1, resolved: 1 };
  assert.deepEqual(resolveCoverage([sk], [], null), unresolved, "缺省：不传 contained");
  assert.deepEqual(resolveCoverage([sk], [], null, {}), unresolved);
  assert.deepEqual(resolveCoverage([sk], [], null, { contained: null }), unresolved);
  assert.deepEqual(resolveCoverage([sk], [], null, { contained: new Set() }), unresolved);
  assert.deepEqual(resolveCoverage([sk], [], null, { contained: new Set(["SK"]) }), resolved);
  assert.deepEqual(resolveCoverage([sk], [], null, { contained: ["SK"] }), resolved);
  assert.deepEqual(resolveCoverage([sk], [], null, { contained: ["sk"] }), unresolved, "按原样比对，大小写敏感（与 judgeCoverage 传进来的是候选原形一致）");
  // "ignored 理由为空"只留给确实没落位的：contained 落了位就不算未落位
  assert.deepEqual(resolveCoverage([sk], [], withReg({ ignored: [{ term: "SK", reason: " " }] }), { contained: ["SK"] }), resolved);
  // 不是候选的词、不到门槛的候选：不被考察，也不报任何东西
  assert.deepEqual(resolveCoverage([sk, CAND("Ghost", 1, 1, "caps")], [], null, { contained: ["SK", "Ghost", "Nobody"] }), resolved);
  // WARN 照出：scoped 死键是登记表自身的事实
  assert.deepEqual(resolveCoverage([sk], [], withReg({ scoped: { SK: [1] } }), { contained: ["SK"] }), { unresolved: [], warns: [scopedDeadWarn("SK")], examined: 1, resolved: 1 });
});

test("TA4-12 嵌套条目：SWE-bench 与 SWE-bench Lite 都登记时，长条目的出现不因短条目排在前面而丢——Lite 落位；只登记短条目时 Lite 不落位", () => {
  // 连字符后是小写：尾段不吸收 → SWE 与 Lite 是两个单词候选，各自的出现都在 SWE-bench Lite 之内
  const nest = [{ nn: 1, text: "w0 SWE-bench Lite t0\nw1 SWE-bench Lite t1\nw2 SWE-bench Lite t2\n" }];
  const LITE = { term: "Lite", count: 3, firstNn: 1, kind: "medial" };
  assert.deepEqual(extractTermCandidates(nest).candidates, [LITE, { term: "SWE", count: 3, firstNn: 1, kind: "caps" }], "夹具自证");
  for (const list of [["SWE-bench", "SWE-bench Lite"], ["SWE-bench Lite", "SWE-bench"]]) {
    assert.deepEqual(judgeCoverage(nest, [], withReg({ properNouns: list })), { unresolved: [], warns: [], examined: 2, resolved: 2, minFreq: 3 }, list.join(" / "));
  }
  // 只登记短条目：SWE 落位，Lite 的出现不在 SWE-bench 之内 → 未落位
  assert.deepEqual(judgeCoverage(nest, [], withReg({ properNouns: ["SWE-bench"] })), { unresolved: [{ ...LITE, why: "未落位" }], warns: [], examined: 2, resolved: 1, minFreq: 3 });
});

test("TA4-13 CLI 走同一条判定：语境内包含让 coverage exit 0（结论行「全部落位」），--json 仍是五键；删掉那条多词条目 → exit 1、人话逐条列出；candidates 动词的候选件照列整串；判定只读", () => {
  const dir = mkWorkdirWith("ta413", ["with SK hynix today, SK hynix again and SK hynix once more.\n"]);
  try {
    // 没有术语表：SK 未落位 → exit 1
    const bare = cli([dir, "--verb", "coverage"]);
    assert.equal(bare.status, 1);
    assert.equal(bare.stderr, "");
    assert.equal(bare.stdout, `❌ 覆盖判定未过：频次 ≥3 的候选 1 个，落位 0 个，未落位 1 个\n- 候选「SK」（频次 3，首现 chunk 01，caps）未落位${TAIL}\n`);
    writeGlossary(dir, "ta413", [["SK hynix", "SK 海力士", "专名"]]);
    const before = snapshot(dir);
    const r = cli([dir, "--verb", "coverage"]);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stderr, "");
    assert.equal(r.stdout, "✅ 覆盖判定通过：频次 ≥3 的候选 1 个，全部落位\n");
    assert.deepEqual(JSON.parse(cli([dir, "--verb", "coverage", "--json"]).stdout), { unresolved: [], warns: [], examined: 1, resolved: 1, minFreq: 3 });
    assert.deepEqual(snapshot(dir), before, "判定只读");
    assert.equal(cli([dir, "--verb", "candidates"]).status, 0);
    assert.ok(fs.readFileSync(path.join(dir, "termbase", "candidates-ta413.md"), "utf-8").includes("| SK | 3 | 01 | caps |"));
    // 整串登记的条目接不住别的词：换成 SK Telecom → SK 的 3 处都不在它之内 → exit 1
    writeGlossary(dir, "ta413", [["SK Telecom", "SK 电信", "专名"]]);
    assert.equal(cli([dir, "--verb", "coverage"]).status, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ======================================================================
// 批 B 的 termbase 地基（TC-B-01；规格 S14 / S17 / S18，判据 TB1–TB3）
// 规格没写死处的实现选择钉在用例里（见各处注释）——改它得是一次有意识的改动。
// ======================================================================

// ---------- TB1：glossary 的义项读取（S14） ----------

// 夹具：有分隔行的表——四类行各有（有义项 / [KEEP] 且第三格有字 / 第三格只有空白 / 没有第三格），
// 外加 只取第三格、同 en 两行、两侧空白 三条边界
const TB1_TEXT = [
  "# 术语表（TB1）",
  "",
  "| English | Translation | Context |",
  "|---|---|---|",
  "| agent | 智能体 | AI 系统语境下 |",
  "| MCP | [KEEP] | 缩写 |",
  "| harness | 外壳/客户端 |   |",
  "| pipeline | 管线 |",
  "| steering | 掌舵 / 引导 | 控制语境 |",
  "| no-tail-pipe | 译名 | 语境",
  "| four-cells | 甲 | 第一义项 | 多出的格 |",
  "| agent | 智能体二 | 后者覆盖 |",
  "|   spaced   |  译  |   两侧空白  |",
  "",
].join("\n");

test("TB1-1 有义项的行取到：返回 Map，值 = 第三列去首尾空白后的串；键与 parseGlossary 的 en 逐字相同（每个键都能在 parseGlossary 的结果里按 en 找到）", () => {
  const ctx = parseGlossaryContexts(TB1_TEXT);
  assert.ok(ctx instanceof Map, "返回 Map");
  assert.deepEqual([...ctx], [
    ["agent", "后者覆盖"],
    ["steering", "控制语境"],
    ["four-cells", "第一义项"],
    ["spaced", "两侧空白"],
  ]);
  // 键逐字相同：按 en 在 parseGlossary 的结果里找得到，且 parseGlossary 里除同 en 的重复行外每条 en 都查过
  const ens = parseGlossary(TB1_TEXT).map((g) => g.en);
  for (const [en] of ctx) assert.ok(ens.includes(en), `键「${en}」须是 parseGlossary 某条条目的 en`);
  for (const en of new Set(ens)) assert.equal(ctx.has(en), !["MCP", "harness", "pipeline", "no-tail-pipe"].includes(en), `「${en}」有无义项`);
});

test("TB1-2 不收的四种行（反例，与 TB1-1 的正例成对）：[KEEP] 行第三格有字也不收；表头第三格是 Context 也不收（有分隔行 / 无分隔行 / 多行表头）；没有第三格的行不收；第三格只有空白的行不收——[KEEP] 与表头在 parseGlossary 里同样不是条目，另两种照常是条目", () => {
  const ctx = parseGlossaryContexts(TB1_TEXT);
  for (const en of ["MCP", "harness", "pipeline", "English", "Context"]) assert.ok(!ctx.has(en), `「${en}」不该有义项`);
  const values = [...ctx.values()];
  assert.ok(!values.includes("Context") && !values.includes("缩写"), "表头格与 [KEEP] 行的第三格都没进来");
  // 正例对照：同一张表里 agent / steering 取到了（否则上面的"不收"只是因为什么都没取到）
  assert.equal(ctx.get("agent"), "后者覆盖");
  assert.equal(ctx.get("steering"), "控制语境");
  // parseGlossary 对这些行照常：[KEEP] 与表头不入条目；harness（第三格空白）与 pipeline（无第三格）是条目
  const ens = parseGlossary(TB1_TEXT).map((g) => g.en);
  assert.ok(!ens.includes("MCP") && !ens.includes("English"), "[KEEP] 与表头不是条目");
  assert.ok(ens.includes("harness") && ens.includes("pipeline"), "无义项的行照常是条目");
  // 表头三种形态都不收：有分隔行（上面）；无分隔行（首列整格判定）；分隔行之上两行的多行表头
  const noSep = "| English | Translation | Context |\n| agent | 智能体 | 语境 |\n";
  assert.deepEqual([...parseGlossaryContexts(noSep)], [["agent", "语境"]]);
  const multi = "| English | Translation | Context |\n| 术语 | 译名 | 备注 |\n|---|---|---|---|\n| agent | 智能体 | 语境 |\n";
  assert.deepEqual([...parseGlossaryContexts(multi)], [["agent", "语境"]]);
  // 反例对照：首列不是表头词（Terminal）时那一行是条目，第三格就是它的义项
  assert.deepEqual([...parseGlossaryContexts("| Terminal | 终端 | 语境 |\n| agent | 智能体 | 语境 |\n")], [["Terminal", "语境"], ["agent", "语境"]]);
});

test("TB1-3 只取第三格（多出的格丢）；无尾竖线的三列行不取义项（parseGlossary 照常成条目）；同一 en 两行都有义项时后者覆盖（parseGlossary 两行都收，不去重）", () => {
  const ctx = parseGlossaryContexts(TB1_TEXT);
  assert.equal(ctx.get("four-cells"), "第一义项", "第四格「多出的格」丢");
  assert.ok(!ctx.has("no-tail-pipe"), "第三格不以 | 收尾 → 不取");
  assert.equal(ctx.get("agent"), "后者覆盖");
  assert.equal(ctx.size, 4);
  // 对照：同一行补上尾竖线就取到了
  assert.deepEqual([...parseGlossaryContexts("| no-tail-pipe | 译名 | 语境 |\n")], [["no-tail-pipe", "语境"]]);
  // parseGlossary：无尾竖线的行照常成条目（既有行为）；同 en 两行两条都收
  const g = parseGlossary(TB1_TEXT);
  assert.deepEqual(g.find((x) => x.en === "no-tail-pipe"), { en: "no-tail-pipe", zh: "译名", aliases: [] });
  assert.deepEqual(g.filter((x) => x.en === "agent"), [{ en: "agent", zh: "智能体", aliases: [] }, { en: "agent", zh: "智能体二", aliases: [] }]);
  // 覆盖方向：后者覆盖前者，不是反过来
  assert.equal(parseGlossaryContexts("| a | 甲 | 一 |\n| a | 乙 | 二 |\n").get("a"), "二");
  // 后一行没有义项不抹掉前一行取到的值（没有第三格 → 不算"后者有义项"）
  assert.equal(parseGlossaryContexts("| a | 甲 | 一 |\n| a | 乙 |\n").get("a"), "一");
});

test("TB1-4 parseGlossary 的返回形状与结果不变（TA1 原用例不动）：含义项的表上仍是 [{ en, zh, aliases }]（恰三键、无新增字段）、逐条值与从前相同；parseGlossaryContexts 对 null / undefined / 空串 → 空 Map，CRLF 行尾照常", () => {
  const g = parseGlossary(TB1_TEXT);
  assert.deepEqual(g, [
    { en: "agent", zh: "智能体", aliases: [] },
    { en: "harness", zh: "外壳", aliases: ["客户端"] },
    { en: "pipeline", zh: "管线", aliases: [] },
    { en: "steering", zh: "掌舵", aliases: ["引导"] },
    { en: "no-tail-pipe", zh: "译名", aliases: [] },
    { en: "four-cells", zh: "甲", aliases: [] },
    { en: "agent", zh: "智能体二", aliases: [] },
    { en: "spaced", zh: "译", aliases: [] },
  ]);
  assert.deepEqual([...new Set(g.flatMap((x) => Object.keys(x)))], ["en", "zh", "aliases"], "没有新增字段");
  // TA1 的数据夹具解析结果仍与 DATA_EXPECTED 相同
  assert.deepEqual(parseGlossary("| English | Translation | Context |\n|---|---|---|\n" + DATA), DATA_EXPECTED);
  // 义项读取的空输入与 CRLF
  for (const t of [null, undefined, ""]) assert.deepEqual(parseGlossaryContexts(t), new Map(), String(t));
  assert.deepEqual([...parseGlossaryContexts("| a | b | c |\r\n| d | e |   |\r\n| f | [KEEP] | g |\r\n")], [["a", "c"]]);
});

test("TB1-5 已知局限与空列（钉住，防未经评估的改动）：第三格含 `\\|` 时值在反斜杠处截断（HANDOFF §1.2 #7 一族的既有问题）；空首列 / 空次列的行即使有第三格也不收（键必须能在 parseGlossary 里找到）", () => {
  assert.deepEqual([...parseGlossaryContexts("| a | 甲 | 前半 \\| 后半 |\n")], [["a", "前半 \\"]]);
  assert.deepEqual([...parseGlossaryContexts("| | 空首列 | 语境 |\n| b | | 语境 |\n|  |   |  |\n")], []);
  // 对照：空首列 / 空次列的行在 parseGlossary 里本来也不是条目
  assert.deepEqual(parseGlossary("| | 空首列 | 语境 |\n| b | | 语境 |\n"), []);
});

// ---------- TB2：译者回传台账解析（S17） ----------
//
// 每行 `English :: 译法`，与投影同一种行语法；# 起头的行（含缩进的）与空行忽略。

test("TB2-1 `English :: 译法` 解析：两侧去空白后都非空才算一条；取第一个 ::（译法里的 :: 留在 zh 里）；zh 里的 | 不拆别名；返回恰两键 entries, bad，条目恰两键 en, zh", () => {
  const r = parseReturnLedger("# 译者回传：chunk 03\n\n  # 缩进的注释 :: 也不是条目\nAgent :: 智能体\n  super factory  ::  超级工厂 | 超工厂  \nMLOps :: MLOps :: 运维\n");
  assert.deepEqual(r, {
    entries: [
      { en: "Agent", zh: "智能体" },
      { en: "super factory", zh: "超级工厂 | 超工厂" },
      { en: "MLOps", zh: "MLOps :: 运维" },
    ],
    bad: [],
  });
  assert.deepEqual(Object.keys(r), ["entries", "bad"]);
  assert.deepEqual(r.entries.map((e) => Object.keys(e)), [["en", "zh"], ["en", "zh"], ["en", "zh"]]);
  // 对照：parseProjection 同样取第一个 ::，但会把 zh 里的 | 拆成别名——回传台账不拆
  assert.deepEqual(verifyMech.parseProjection("super factory :: 超级工厂 | 超工厂"), [{ en: "super factory", zh: "超级工厂", aliases: ["超工厂"] }]);
});

test("TB2-2 `#` 起头的行（含缩进的）与空行（含纯空白行）忽略：既不进 entries 也不进 bad；非注释行里行中的 # 不是注释", () => {
  const r = parseReturnLedger("# 注释 :: 不算条目\n   # 缩进注释\n\t# 制表符注释\n\n   \nC# :: C 井号\nAgent :: 智能体 # 行尾注释不是注释，留在译法里\n");
  assert.deepEqual(r, {
    entries: [{ en: "C#", zh: "C 井号" }, { en: "Agent", zh: "智能体 # 行尾注释不是注释，留在译法里" }],
    bad: [],
  });
});

test("TB2-3 缺 :: 或一侧为空 → 进 bad（trim 后原文照录）且不进 entries：无分隔符、只有译法、只有英文、两侧皆空、半角冒号不算；成对的英文大小写不同各算各的", () => {
  const r = parseReturnLedger("没有分隔符的一行\n:: 只有译法\nOnlyEnglish ::\nOnlyEnglish ::   \n  ::  \nEnglish only: 冒号不算\nGood :: 好\nagent :: 智能体\nAgent :: 智能体\n");
  assert.deepEqual(r, {
    entries: [{ en: "Good", zh: "好" }, { en: "agent", zh: "智能体" }, { en: "Agent", zh: "智能体" }],
    bad: ["没有分隔符的一行", ":: 只有译法", "OnlyEnglish ::", "OnlyEnglish ::", "::", "English only: 冒号不算"],
  });
});

test("TB2-4 同文件重复键照收（行序不变）；null / undefined / 空串 / 纯注释与空行 → { entries: [], bad: [] }；CRLF 行尾照常", () => {
  assert.deepEqual(parseReturnLedger("Agent :: 智能体\nAgent :: 代理\nAgent :: 智能体\n"), {
    entries: [{ en: "Agent", zh: "智能体" }, { en: "Agent", zh: "代理" }, { en: "Agent", zh: "智能体" }],
    bad: [],
  });
  for (const t of [null, undefined, ""]) assert.deepEqual(parseReturnLedger(t), { entries: [], bad: [] }, String(t));
  assert.deepEqual(parseReturnLedger("# 无表外术语\n\n  \n"), { entries: [], bad: [] }, "S17：没有表外术语时只写一行注释");
  assert.deepEqual(parseReturnLedger("Agent :: 智能体\r\n坏行\r\n"), { entries: [{ en: "Agent", zh: "智能体" }], bad: ["坏行"] });
});

// ---------- TB3：归并判定与 coverage 的 returned（S18） ----------
//
// returns = [{ nn, entries, text }]：entries 是 parseReturnLedger 的 entries，text 是该 chunk 的现译文（没有译文的 chunk 不传）。
// 四表互斥，判定顺序 stale（译法不在译文里）→ unmerged（没有任何终态）→ conflict（与表不一致）→ 其余 merged。
// 结果元素：{ nn, en, zh } + 问题表带 why；conflict 另带 zhMain（glossary 条目的主译名，S19 文案用）；merged 带 where（落在哪里）。

const RET = (nn, entries, text) => ({ nn, entries, text });
const R = (en, zh) => ({ en, zh });
const EMPTY4 = () => ({ unmerged: [], conflict: [], stale: [], merged: [] });

test("TB3-1 stale 正反例：译法不在该 chunk 译文里（子串包含，同 R8-c）→ stale，why「不在译文里」，其余三表为空；译法在译文里 → 不是 stale，落到后续规则；没给 text → 不判 stale；text 为空串按字符串判", () => {
  const r = resolveReturns([RET(1, [R("Agent", "智能体")], "这里 Agents 各处。")], [], null);
  assert.deepEqual(r, { ...EMPTY4(), stale: [{ nn: 1, en: "Agent", zh: "智能体", why: "不在译文里" }] });
  // 反例：译文含「智能体」→ 不 stale；glossary 与 registry 都空 → 未归并（后续规则）
  assert.deepEqual(resolveReturns([RET(1, [R("Agent", "智能体")], "这里的智能体很好。")], [], null), {
    ...EMPTY4(),
    unmerged: [{ nn: 1, en: "Agent", zh: "智能体", why: "未归并" }],
  });
  // 子串包含即可，不要求整词、不看大小写归一（与 R8-c 同一字面判法）
  assert.deepEqual(resolveReturns([RET(1, [R("Agent", "能体")], "这里的智能体很好。")], [], null).stale, []);
  // 只看 zh 是否在译文里：英文 en 出现在译文里不算
  assert.equal(resolveReturns([RET(1, [R("Agent", "千兆工厂")], "这里 Agent 出现了。")], [], null).stale.length, 1);
  // 没给 text（没有译文的 chunk 不该传；传了也不判 stale）；undefined 同；空串按字符串判 → stale
  assert.deepEqual(resolveReturns([RET(1, [R("Agent", "智能体")])], [], null).stale, []);
  assert.deepEqual(resolveReturns([RET(1, [R("Agent", "智能体")], undefined)], [], null).stale, []);
  assert.equal(resolveReturns([RET(1, [R("Agent", "智能体")], "")], [], null).stale.length, 1);
});

test("TB3-2 unmerged 正反例：en 没有任何终态 → unmerged，why「未归并」（glossary / registry 为 null、登记表全空都一样）；只有空理由的 ignored 条目 → why「ignored 理由为空」；有一条理由非空就不算未归并（落 merged）；在 glossary / 三列表登记了也不算", () => {
  const ret = [RET(2, [R("super factory", "超级工厂")], "这里是超级工厂。")];
  const U = (why) => ({ ...EMPTY4(), unmerged: [{ nn: 2, en: "super factory", zh: "超级工厂", why }] });
  assert.deepEqual(resolveReturns(ret, [], null), U("未归并"));
  assert.deepEqual(resolveReturns(ret, null, null), U("未归并"));
  assert.deepEqual(resolveReturns(ret, [], withReg({})), U("未归并"));
  // 只有空理由的 ignored（大小写不敏感相等；缺 reason / 非字符串 reason 同样算空）
  for (const reason of ["", "   ", undefined, null, 42]) {
    assert.deepEqual(resolveReturns(ret, [], withReg({ ignored: [{ term: "Super Factory", reason }] })), U("ignored 理由为空"), String(reason));
  }
  assert.deepEqual(resolveReturns(ret, [], withReg({ ignored: [{ term: "Super Factory" }] })), U("ignored 理由为空"));
  // 反例：有一条理由非空 → merged（where ignored；不看先后）
  const ig = [{ term: "super factory", reason: "" }, { term: "Super Factory", reason: "译者自定" }];
  for (const list of [ig, [...ig].reverse()]) {
    assert.deepEqual(resolveReturns(ret, [], withReg({ ignored: list })), { ...EMPTY4(), merged: [{ nn: 2, en: "super factory", zh: "超级工厂", where: "ignored" }] });
  }
  // 反例：在 glossary 登记且译法一致 → merged（where glossary）；在三列表登记 → merged（where keep-list）
  assert.deepEqual(resolveReturns(ret, [G("Super Factory", "超级工厂")], null), { ...EMPTY4(), merged: [{ nn: 2, en: "super factory", zh: "超级工厂", where: "glossary" }] });
  assert.deepEqual(resolveReturns(ret, [], withReg({ keep: ["SUPER FACTORY"] })), { ...EMPTY4(), merged: [{ nn: 2, en: "super factory", zh: "超级工厂", where: "keep-list" }] });
});

test("TB3-3 conflict 正反例：en 经 ① 落在 glossary 而 zh 不在该条目的主译名与别名里 → conflict，why「与表不一致」，带该条目的主译名 zhMain；zh 等于主译名或任一别名 → merged；别名只在同一条目内算；别处也能落位不等于与表一致；glossary 为 null 时 ① 不参与，永远不出 conflict", () => {
  const glossary = [G("super factory", "超级工厂", ["超工厂"]), G("gigafactory", "千兆工厂")];
  const C = (en, zh) => ({ nn: 3, en, zh, why: "与表不一致", zhMain: "超级工厂" });
  assert.deepEqual(resolveReturns([RET(3, [R("super factory", "千兆工厂")], "本 chunk 译千兆工厂。")], glossary, null), { ...EMPTY4(), conflict: [C("super factory", "千兆工厂")] });
  assert.deepEqual(Object.keys(resolveReturns([RET(3, [R("super factory", "千兆工厂")], "本 chunk 译千兆工厂。")], glossary, null).conflict[0]), ["nn", "en", "zh", "why", "zhMain"]);
  // 反例：等于主译名 / 等于别名 → merged（where glossary）
  for (const zh of ["超级工厂", "超工厂"]) {
    assert.deepEqual(resolveReturns([RET(3, [R("super factory", zh)], `本 chunk 译${zh}。`)], glossary, null), { ...EMPTY4(), merged: [{ nn: 3, en: "super factory", zh, where: "glossary" }] }, zh);
  }
  // 别名只在同一条目内算：译法等于别的条目的译名仍是 conflict
  assert.deepEqual(resolveReturns([RET(3, [R("super factory", "千兆工厂")], "译千兆工厂。")], glossary, null).conflict, [C("super factory", "千兆工厂")]);
  // 反例对照：在 keep-list 也登记了，译法仍与 glossary 不一致 → conflict（入表的那个译法是全文准绳）
  assert.deepEqual(resolveReturns([RET(3, [R("super factory", "千兆工厂")], "译千兆工厂。")], glossary, withReg({ keep: ["super factory"] })).conflict, [C("super factory", "千兆工厂")]);
  // glossary 为 null → ① 不参与：没有 conflict，走三列表落位
  assert.deepEqual(resolveReturns([RET(3, [R("super factory", "千兆工厂")], "译千兆工厂。")], null, withReg({ keep: ["super factory"] })), { ...EMPTY4(), merged: [{ nn: 3, en: "super factory", zh: "千兆工厂", where: "keep-list" }] });
  // 对照：同一个 en 在表里，译法一致就不报
  assert.deepEqual(resolveReturns([RET(3, [R("super factory", "超级工厂")], "译超级工厂。")], glossary, null).conflict, []);
});

test("TB3-4 单向归并与规则 ①②③ 各有「只在这一处」的用例：表里 Agents 不归并回传 agent、表里 agent 归并回传 Agents；只登记 glossary（①）→ merged where glossary；只登记三列表（②：三张表各自、大小写不敏感、整串相等、不做单复数归一）→ merged where keep-list；只登记带理由的 ignored（③）→ merged where ignored；只登记 scoped（④，给机械候选的）不算终态 → unmerged", () => {
  // 单向（同 S6 ①）：enVariants(g.en) 含回传英文的小写
  assert.deepEqual(resolveReturns([RET(1, [R("agent", "智能体")], "译智能体。")], [G("Agents", "智能体")], null).unmerged, [{ nn: 1, en: "agent", zh: "智能体", why: "未归并" }]);
  assert.deepEqual(resolveReturns([RET(1, [R("Agents", "智能体")], "译智能体。")], [G("agent", "智能体")], null), { ...EMPTY4(), merged: [{ nn: 1, en: "Agents", zh: "智能体", where: "glossary" }] });
  // 回传 Agents 落在条目 agent 上之后，译法仍要与那条比
  assert.deepEqual(resolveReturns([RET(1, [R("AGENTS", "智能体")], "译智能体。")], [G("agent", "代理")], null).conflict, [{ nn: 1, en: "AGENTS", zh: "智能体", why: "与表不一致", zhMain: "代理" }]);
  // ① 只在 glossary：登记表全空；大小写不敏感
  const ret = [RET(1, [R("Alpha", "甲")], "译甲。")];
  const M = (where, en = "Alpha", zh = "甲") => ({ ...EMPTY4(), merged: [{ nn: 1, en, zh, where }] });
  assert.deepEqual(resolveReturns(ret, [G("Alpha", "甲")], withReg({})), M("glossary"));
  assert.deepEqual(resolveReturns(ret, [G("ALPHA", "甲")], withReg({})), M("glossary"), "① 大小写不敏感");
  // ② 只在三列表：三张表各自；整串相等（Alpha-2 接不住 Alpha）；不做单复数归一（agent 接不住 Agents）
  for (const list of ["keep", "properNouns", "abbreviations"]) {
    assert.deepEqual(resolveReturns(ret, null, withReg({ [list]: ["alpha"] })), M("keep-list"), list);
    assert.deepEqual(resolveReturns(ret, null, withReg({ [list]: ["Alpha-2"] })).unmerged, [{ nn: 1, en: "Alpha", zh: "甲", why: "未归并" }], `${list}：Alpha-2 接不住 Alpha`);
  }
  assert.deepEqual(resolveReturns([RET(1, [R("Agents", "智能体")], "译智能体。")], null, withReg({ keep: ["agent"] })).unmerged, [{ nn: 1, en: "Agents", zh: "智能体", why: "未归并" }]);
  // ③ 只在 ignored：理由非空（大小写不敏感）；理由为空不算
  assert.deepEqual(resolveReturns(ret, null, withReg({ ignored: [{ term: "ALPHA", reason: "内部代号" }] })), M("ignored"));
  assert.deepEqual(resolveReturns(ret, null, withReg({ ignored: [{ term: "ALPHA", reason: " " }] })).unmerged, [{ nn: 1, en: "Alpha", zh: "甲", why: "ignored 理由为空" }]);
  // ④ scoped 不是终态：只登记 scoped → unmerged
  assert.deepEqual(resolveReturns(ret, null, withReg({ scoped: { Alpha: [1] } })).unmerged, [{ nn: 1, en: "Alpha", zh: "甲", why: "未归并" }]);
  // 多处都登记：where 取第一条命中的规则（① → ② → ③）
  assert.deepEqual(resolveReturns(ret, [G("Alpha", "甲")], withReg({ keep: ["Alpha"], ignored: [{ term: "Alpha", reason: "x" }] })).merged, [{ nn: 1, en: "Alpha", zh: "甲", where: "glossary" }]);
  assert.deepEqual(resolveReturns(ret, null, withReg({ keep: ["Alpha"], ignored: [{ term: "Alpha", reason: "x" }] })).merged, [{ nn: 1, en: "Alpha", zh: "甲", where: "keep-list" }]);
});

test("TB3-5 互斥与优先级：zh 不在译文里优先判 stale——en 没登记也是 stale 不是 unmerged；与表不一致也是 stale 不是 conflict；已登记且译法一致但不在译文里也是 stale 不是 merged；每条回传恰落在一张表里，文件内行序保持", () => {
  const glossary = [G("super factory", "超级工厂")];
  const reg = withReg({ ignored: [{ term: "Ghost", reason: "不是术语" }] });
  const r = resolveReturns(
    [RET(4, [R("Ghost", "幽灵"), R("super factory", "千兆工厂"), R("super factory", "超级工厂"), R("ghost", "幽灵")], "本 chunk 有超级工厂。")],
    glossary,
    reg
  );
  assert.deepEqual(r, {
    stale: [
      { nn: 4, en: "Ghost", zh: "幽灵", why: "不在译文里" },
      { nn: 4, en: "super factory", zh: "千兆工厂", why: "不在译文里" },
      { nn: 4, en: "ghost", zh: "幽灵", why: "不在译文里" },
    ],
    unmerged: [],
    conflict: [],
    merged: [{ nn: 4, en: "super factory", zh: "超级工厂", where: "glossary" }],
  });
  assert.equal(r.stale.length + r.unmerged.length + r.conflict.length + r.merged.length, 4);
  // 对照：译法都进了译文之后各归各位——Ghost 经 ignored 落位（merged）；super factory 与表不一致（conflict）
  const r2 = resolveReturns([RET(4, [R("Ghost", "幽灵"), R("super factory", "千兆工厂")], "有幽灵，有千兆工厂。")], glossary, reg);
  assert.deepEqual([r2.stale, r2.unmerged, r2.conflict, r2.merged], [
    [],
    [],
    [{ nn: 4, en: "super factory", zh: "千兆工厂", why: "与表不一致", zhMain: "超级工厂" }],
    [{ nn: 4, en: "Ghost", zh: "幽灵", where: "ignored" }],
  ]);
});

test("TB3-6 chunk 号升序、文件内行序；null 入参不抛：returns 为 null / undefined / [] / 元素为 null / entries 为 null → 四表皆空；glossary 与 registry 同时为 null 时非 stale 的回传落 unmerged；空 en / zh 的条目跳过", () => {
  assert.deepEqual(resolveReturns(null, [], null), EMPTY4());
  assert.deepEqual(resolveReturns(undefined, [G("a", "甲")], withReg({})), EMPTY4());
  assert.deepEqual(resolveReturns([], [G("a", "甲")], withReg({})), EMPTY4());
  assert.deepEqual(resolveReturns([null, RET(1, null, "x"), { nn: 2 }, { entries: [] }], null, null), EMPTY4(), "元素为 null / entries 为 null 或缺省 / entries 为空 → 没有回传");
  // 顺序：入参 [3, 1, 2] → 输出按 nn 升序；同一 chunk 内按行序
  const r = resolveReturns([RET(3, [R("c", "丙")], "丙"), RET(1, [R("b", "乙"), R("a", "甲")], "甲乙"), RET(2, [R("d", "丁")], "丁")], null, null);
  assert.deepEqual(r.unmerged.map((u) => [u.nn, u.en]), [[1, "b"], [1, "a"], [2, "d"], [3, "c"]]);
  assert.deepEqual([r.stale, r.conflict, r.merged], [[], [], []]);
  // glossary 与 registry 同时为 null：没有 stale 的回传没有终态 → unmerged
  assert.deepEqual(resolveReturns([RET(1, [R("a", "甲")], "甲")], null, null), { ...EMPTY4(), unmerged: [{ nn: 1, en: "a", zh: "甲", why: "未归并" }] });
  // 空白条目跳过（parseReturnLedger 不会产出；手搭夹具时防崩）
  assert.deepEqual(resolveReturns([RET(1, [null, { en: "", zh: "甲" }, { en: "a", zh: "" }, R("a", "甲")], "甲")], null, null).unmerged, [{ nn: 1, en: "a", zh: "甲", why: "未归并" }]);
  // 入参不被改动
  const input = [RET(2, [R("b", "乙")], "乙"), RET(1, [R("a", "甲")], "甲")];
  const copy = JSON.parse(JSON.stringify(input));
  resolveReturns(input, null, null);
  assert.deepEqual(input, copy);
});

test("TB3-7 resolveCoverage 的 returned：「ignored 非候选」不对回传过的英文出；元素按原样比对（调用方给小写）、不经 annoKey（回传 agents 不让 ignored agent 免报，反之亦然）；不改落位与未落位；judgeCoverage 加 returns 入参自己算集合（回传英文的小写），不传 / null / 空 行为不变，返回仍是五键", () => {
  const cands = [CAND("Zuckerberg")];
  const reg = withReg({ ignored: [{ term: "Ghost", reason: "x" }, { term: "agent", reason: "普通词" }] });
  const base = { unresolved: [ZUCK_UNRESOLVED], warns: ["ignored 非候选：Ghost", "ignored 非候选：agent"], examined: 1, resolved: 0 };
  assert.deepEqual(resolveCoverage(cands, [], reg), base, "不传 returned：两条都报（既有行为）");
  assert.deepEqual(resolveCoverage(cands, [], reg, { returned: null }), base);
  assert.deepEqual(resolveCoverage(cands, [], reg, { returned: [] }), base);
  assert.deepEqual(resolveCoverage(cands, [], reg, { returned: ["ghost"] }), { ...base, warns: ["ignored 非候选：agent"] });
  assert.deepEqual(resolveCoverage(cands, [], reg, { returned: new Set(["ghost"]) }), { ...base, warns: ["ignored 非候选：agent"] });
  // 不经 annoKey：单复数不归一
  assert.equal(annoKey("agents"), "agent", "夹具自证：annoKey 会把 agents 归成 agent");
  assert.deepEqual(resolveCoverage(cands, [], reg, { returned: ["agents"] }), base, "回传 agents 不让 ignored agent 免报");
  assert.deepEqual(resolveCoverage(cands, [], withReg({ ignored: [{ term: "agents", reason: "x" }] }), { returned: ["agent"] }).warns, ["ignored 非候选：agents"], "反向也不归一");
  // 按原样比对：大小写不同不算（judgeCoverage 传进来的已是小写，与 contained 同口径）
  assert.deepEqual(resolveCoverage(cands, [], reg, { returned: ["Ghost"] }), base);
  // returned 只管 WARN，不让候选落位
  assert.deepEqual(resolveCoverage(cands, [], withReg({ ignored: [{ term: "Zuckerberg", reason: "" }] }), { returned: ["zuckerberg"] }), {
    unresolved: [{ ...CAND("Zuckerberg"), why: "ignored 理由为空" }],
    warns: [],
    examined: 1,
    resolved: 0,
  });
  // judgeCoverage：returns 同 resolveReturns 的入参形态，只用 entries 的 en（小写、不经 annoKey）
  const chunks = CHUNKS();
  const j0 = judgeCoverage(chunks, [], reg);
  assert.deepEqual([j0.warns, Object.keys(j0)], [["ignored 非候选：Ghost", "ignored 非候选：agent"], ["unresolved", "warns", "examined", "resolved", "minFreq"]]);
  const j1 = judgeCoverage(chunks, [], reg, { returns: [{ nn: 1, entries: [R("Ghost", "幽灵"), { en: "AGENT", zh: "代理" }], text: "幽灵" }] });
  assert.deepEqual(j1, { ...j0, warns: [] });
  assert.deepEqual(Object.keys(j1), Object.keys(j0));
  assert.deepEqual(judgeCoverage(chunks, [], reg, { returns: null }), j0);
  assert.deepEqual(judgeCoverage(chunks, [], reg, { returns: [] }), j0);
  assert.deepEqual(judgeCoverage(chunks, [], reg, { returns: [null, { nn: 1, entries: null }, { nn: 2 }] }), j0);
  assert.deepEqual(judgeCoverage(chunks, [], reg, { returns: [{ nn: 1, entries: [R("Agents", "代理")] }] }).warns, ["ignored 非候选：Ghost", "ignored 非候选：agent"], "judgeCoverage 算的集合同样不经 annoKey：回传 Agents 不让 ignored agent 免报；这次没回传 Ghost 照报");
});

test("TB3-8 coverage 动词 CLI 也传 returns：termbase/ 下文件名合 ^return-chunk-(\\d{2,3})\\.md$ 的回传件读进来，其英文（小写比对）不再报「ignored 非候选」；命名不合规的文件不读；坏行不影响 coverage（不 exit 2）；读不出来 → exit 2；没有回传件时输出与从前逐字相同；--json 仍五键；只读；--help 提到回传件", () => {
  const dir = mkWorkdir("tb38");
  try {
    writeRegistry(dir, "tb38", { ignored: [{ term: "Ghost", reason: "x" }] });
    const head = "❌ 覆盖判定未过：频次 ≥3 的候选 1 个，落位 0 个，未落位 1 个";
    const item = `- 候选「Zuckerberg」（频次 3，首现 chunk 01，medial）未落位${TAIL}`;
    // 没有回传件：与从前相同（照报）
    const before = cli([dir, "--verb", "coverage"]);
    assert.equal(before.status, 1);
    assert.equal(before.stdout, [head, item, "⚠ ignored 非候选：Ghost", ""].join("\n"));
    assert.ok(!fs.existsSync(path.join(dir, "termbase")), "coverage 不建 termbase/");
    // 写回传件：Ghost 回传过 → 不再报；判定本身不变（Zuckerberg 仍未落位 → exit 1）
    fs.mkdirSync(path.join(dir, "termbase"));
    const tb = (name) => path.join(dir, "termbase", name);
    fs.writeFileSync(tb("return-chunk-02.md"), "Ghost :: 幽灵\n", "utf-8");
    const snap = snapshot(dir);
    const r = cli([dir, "--verb", "coverage"]);
    assert.equal(r.status, 1);
    assert.equal(r.stderr, "");
    assert.equal(r.stdout, [head, item, ""].join("\n"));
    assert.deepEqual(JSON.parse(cli([dir, "--verb", "coverage", "--json"]).stdout), { unresolved: [ZUCK_UNRESOLVED], warns: [], examined: 1, resolved: 0, minFreq: 3 });
    assert.deepEqual(snapshot(dir), snap, "只读");
    // 命名不合规的文件不读（不合规的回传件由 status 报 returnsStray）：英文照报
    fs.rmSync(tb("return-chunk-02.md"));
    const stray = ["return-chunk-2.md", "return-chunk-03.txt", "Return-chunk-03.md", "returnchunk-03.md", "return-chunk-03.md.bak"];
    for (const name of stray) fs.writeFileSync(tb(name), "Ghost :: 幽灵\n", "utf-8");
    assert.ok(cli([dir, "--verb", "coverage"]).stdout.includes("⚠ ignored 非候选：Ghost"), "不合规文件名里的英文不算回传");
    for (const name of stray) fs.rmSync(tb(name));
    // 三位数 chunk 号合规；英文小写比对；坏行只是坏行（verify-mech 的事），coverage 只看解析出的条目、不 exit 2
    fs.writeFileSync(tb("return-chunk-007.md"), "# 回传\nghost :: 幽灵\n这行没有分隔符\n", "utf-8");
    const r3 = cli([dir, "--verb", "coverage"]);
    assert.equal(r3.status, 1, r3.stderr);
    assert.equal(r3.stderr, "");
    assert.equal(r3.stdout, [head, item, ""].join("\n"));
    // 读不出来（路径是目录）→ exit 2，只走 stderr，不判定；--json 出 { exitCode, errors }
    fs.rmSync(tb("return-chunk-007.md"));
    fs.mkdirSync(tb("return-chunk-02.md"));
    const bad = cli([dir, "--verb", "coverage"]);
    assert.equal(bad.status, 2);
    assert.equal(bad.stdout, "");
    assert.ok(bad.stderr.startsWith(`❌ 回传件读取失败（${tb("return-chunk-02.md")}）：EISDIR`), bad.stderr);
    assert.deepEqual(JSON.parse(cli([dir, "--verb", "coverage", "--json"]).stdout), { exitCode: 2, errors: [bad.stderr.replace(/^❌ /, "").trimEnd()] });
    // --help 提到 coverage 读回传件
    assert.ok(cli(["--help"]).stdout.includes("return-chunk-<NN>.md"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- TB6-T1 / TB6-T2：projectionBody 与 findGlossaryFile（S19 / S20 的地基；前缀归 TB6） ----------

test("TB6-T1 projectionBody：去掉 `# 源锚：…` 这一行——锚行变、正文不变 → 正文与 sha12 都相同，正文变 → 不同；没有锚行的文本原样返回（不是 handoff 格式也一样）；null / undefined → \"\"；行中的 `# 源锚：` 不是锚行；CRLF、缩进、末行无换行的锚行都去得掉", () => {
  const entry = { en: "agent", zh: "智能体", aliases: ["代理"] };
  const a = handoff.renderProjection([entry], { glossarySha: "aaaaaaaaaaaa", chunkSha: "bbbbbbbbbbbb", nn: 3 });
  const b = handoff.renderProjection([entry], { glossarySha: "cccccccccccc", chunkSha: "bbbbbbbbbbbb", nn: 3 });
  assert.equal(a.split("\n")[1], "# 源锚：glossary sha aaaaaaaaaaaa × chunk 03 原文 sha bbbbbbbbbbbb", "夹具自证：第二行是锚行");
  assert.equal(projectionBody(a), "# 机器生成（handoff.mjs）——勿手改；重跑覆盖\nagent :: 智能体 | 代理\n");
  assert.equal(projectionBody(a), projectionBody(b), "锚行变、正文不变 → 正文相同");
  assert.equal(sha12(projectionBody(a)), sha12(projectionBody(b)));
  const c = handoff.renderProjection([{ ...entry, zh: "代理", aliases: ["智能体"] }], { glossarySha: "aaaaaaaaaaaa", chunkSha: "bbbbbbbbbbbb", nn: 3 });
  assert.notEqual(sha12(projectionBody(a)), sha12(projectionBody(c)), "正文变 → 不同");
  const d = handoff.renderProjection([entry], { glossarySha: "aaaaaaaaaaaa", chunkSha: "eeeeeeeeeeee", nn: 3 });
  assert.equal(sha12(projectionBody(a)), sha12(projectionBody(d)), "原文 sha 变了也只动锚行");
  // 没有锚行 → 原样返回（含非 handoff 格式的任意文本）
  for (const t of ["", "agent :: 智能体\n", "# 只有普通注释\n\n正文\n", "# 源锚 不是锚行：缺全角冒号\nx :: 甲\n", "x :: 甲 # 源锚：在行中不算\n"]) {
    assert.equal(projectionBody(t), t, JSON.stringify(t));
  }
  assert.equal(projectionBody(null), "");
  assert.equal(projectionBody(undefined), "");
  // CRLF、缩进、末行无换行
  assert.equal(projectionBody("# a\r\n# 源锚：x\r\nb :: 乙\r\n"), "# a\r\nb :: 乙\r\n");
  assert.equal(projectionBody("# a\n  # 源锚：x\nb :: 乙\n"), "# a\nb :: 乙\n");
  assert.equal(projectionBody("a :: 甲\n# 源锚：x"), "a :: 甲\n");
  assert.equal(projectionBody("# 源锚：x\na :: 甲\n"), "a :: 甲\n");
});

test("TB6-T2 findGlossaryFile：目录序第一个以 glossary- 起头的名字（与 handoff.mjs:179 / final-gate.mjs:347 的现行写法同值，不排序、不挑扩展名），返回 path.join(root, 名字)（与 status 的 inv.originalFile 同口径）；没有 → null；root 为空 → null；只读", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tb6t2-"));
  try {
    assert.equal(findGlossaryFile(dir), null, "空目录");
    fs.writeFileSync(path.join(dir, "original-t.md"), "# S\n", "utf-8");
    fs.writeFileSync(path.join(dir, "keep-list-t.json"), "{}", "utf-8");
    assert.equal(findGlossaryFile(dir), null, "只有 original 与 keep-list");
    fs.writeFileSync(path.join(dir, "glossary-t.md"), "| English | Translation |\n|---|---|\n", "utf-8");
    assert.equal(findGlossaryFile(dir), path.join(dir, "glossary-t.md"));
    // 多个 glossary-*：取目录序第一个——与现行写法逐式同值（现行写法不排序，这里也不排序）
    fs.writeFileSync(path.join(dir, "glossary-a.md"), "x", "utf-8");
    fs.writeFileSync(path.join(dir, "glossary-z.md"), "x", "utf-8");
    assert.equal(findGlossaryFile(dir), path.join(dir, fs.readdirSync(dir).find((f) => /^glossary-/.test(f))));
    assert.match(path.basename(findGlossaryFile(dir)), /^glossary-/);
    // 以 glossary- 起头才算：大小写不同、不在起头、没有连字符都不算；有连字符不挑扩展名
    const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), "tb6t2b-"));
    try {
      for (const name of ["GLOSSARY-x.md", "my-glossary-x.md", "glossary.md", "glossary"]) fs.writeFileSync(path.join(dir2, name), "x", "utf-8");
      assert.equal(findGlossaryFile(dir2), null);
      fs.writeFileSync(path.join(dir2, "glossary-notes.txt"), "x", "utf-8");
      assert.equal(findGlossaryFile(dir2), path.join(dir2, "glossary-notes.txt"));
    } finally {
      fs.rmSync(dir2, { recursive: true, force: true });
    }
    // 只读；root 为空 → null
    const snap = snapshot(dir);
    findGlossaryFile(dir);
    assert.deepEqual(snapshot(dir), snap);
    for (const root of [null, undefined, ""]) assert.equal(findGlossaryFile(root), null);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});


// ---------- TD2：wholeRe（S27；TC-D-02）——keep-list 条目的整词匹配正则：verify-mech 第 4.5 项与取证脚本 measure-d.mjs 共用这一份 ----------
// import 写在文末（ESM 的 import 声明提升，位置不限）：既有的一行不动；旧树（86fac2d）没有这个导出 → 本文件整份加载失败，即红跑的预期结果。
// 【改前红】= 对改前的树实跑的颜色（本文件的 TD2 用例在旧树上都是"整文件加载失败"）。
import { wholeRe } from "../../termbase.mjs";

test("TD2-T1 【改前红】wholeRe：条目先转义；以字母数字下划线起头 / 收尾的那一头要求边界（串首或非字母数字下划线），另一头不要求；大小写敏感；无 g 标志（可重复 test）；每次返回新正则（纯函数）", () => {
  const hit = (term, text) => wholeRe(term).test(text);
  // 普通词：两头都是词字符 → 两头都要边界
  assert.equal(hit("lint", "run lint now"), true);
  assert.equal(hit("lint", "lint."), true);
  assert.equal(hit("lint", "(lint)"), true);
  assert.equal(hit("lint", "lint\n"), true, "换行是边界");
  assert.equal(hit("lint", "run linter now"), false, "右边界：后面跟字母");
  assert.equal(hit("lint", "run DELINT now"), false, "左边界：前面是字母");
  assert.equal(hit("lint", "pre_lint"), false, "下划线算词字符");
  assert.equal(hit("lint", "lint_x"), false);
  assert.equal(hit("lint", "lINT"), false, "大小写敏感");
  // 头尾非词字符：那一头不要求边界，另一头照要求
  assert.equal(hit("C++", "C++11"), true);
  assert.equal(hit("C++", "AC++"), false, "起头的 C 是词字符：左边界仍要求");
  assert.equal(hit(".github/workflows/", "x.github/workflows/y"), true);
  assert.equal(hit("C+", "see AC++"), false);
  assert.equal(hit("(API)", "call (API) now"), true);
  // 转义：正则元字符按字面
  assert.equal(hit("a.b", "a.b"), true);
  assert.equal(hit("a.b", "axb"), false);
  assert.equal(hit("a+b", "a+b"), true);
  assert.equal(hit("a+b", "aab"), false);
  // 多词条目：整串、两端判边界、不归一空白
  assert.equal(hit("Slack Connector", "the Slack Connector relays"), true);
  assert.equal(hit("Slack Connector", "XSlack Connector"), false);
  assert.equal(hit("Slack Connector", "Slack Connectors"), false);
  assert.equal(hit("Slack Connector", "Slack  Connector"), false);
  // 纯函数 / 无状态：无 g 标志，重复 test 不衰减；两次调用各自新正则
  const re = wholeRe("lint");
  assert.equal(re.global, false);
  assert.equal(re.test("lint") && re.test("lint"), true);
  assert.notEqual(wholeRe("lint"), wholeRe("lint"));
  assert.equal(wholeRe("a.b").source, "(^|[^A-Za-z0-9_])a\\.b($|[^A-Za-z0-9_])");
  assert.equal(wholeRe("C++").source, "(^|[^A-Za-z0-9_])C\\+\\+");
  assert.equal(wholeRe(".github/workflows/").source, "\\.github\\/workflows\\/"); // .source 把 / 序列化成 \/（V8）
});

// ---------- TD3：零碎小修五处（S28；TC-D-03）——termbase 这头的三处：次列只有 `/` 的行不成条目（第 3 处）、第二张表的表头不成条目（第 4 处）、
// stripHeadingAnchors 识别围栏（第 5 处）。【改前红】= 对改前的树（949b3d1）实跑的颜色；（钉子，改前绿）= 改前就绿、钉住新判法不许扩大的边界。
// 第 3 处的明示例外：既有用例「parseGlossary：数据行迁移前后逐条不变」的 slash-only 行按规格改写（期望从 zh: undefined 改成不成条目）。

test("TD3-T1 【改前红】parseGlossary：次列只有 `/` 的行不成条目——`/`、`//`、`/ /` 三种写法都跳过（拆不出主译名；zh: undefined 的条目进投影后才会炸）；`中文 / English`（主译名 + 别名）、`甲/`、`/甲` 不受影响", () => {
  const g = parseGlossary(
    "| English Term | Translation | C |\n|---|---|---|\n" +
      "| slash | / | c |\n| double-slash | // | c |\n| spaced-slash | / / | c |\n" +
      "| zh-en | 中文 / English | c |\n| trailing | 甲/ | c |\n| leading | /甲 | c |\n"
  );
  assert.deepEqual(g, [
    { en: "zh-en", zh: "中文", aliases: ["English"] },
    { en: "trailing", zh: "甲", aliases: [] },
    { en: "leading", zh: "甲", aliases: [] },
  ]);
  assert.ok(!g.some((e) => ["slash", "double-slash", "spaced-slash"].includes(e.en)), "次列只有 `/` 的三种行都不是条目");
  assert.ok(g.every((e) => e.zh !== undefined), "没有任何 zh 为 undefined 的条目");
  // 无分隔行的表同判：判据在 isEntryRow（条目行判据），与表头怎么识别无关
  assert.deepEqual(parseGlossary("| slash | / |\n| agent | 智能体 |\n"), [{ en: "agent", zh: "智能体", aliases: [] }]);
});

test("TD3-T2 【改前红】parseGlossaryContexts 同判：次列只有 `/` 的行带义项也不进 Map（与 parseGlossary 共用同一条条目行判据——键必须能在 parseGlossary 的结果里找到）；同一张表里正常的行照收", () => {
  const text =
    "| English Term | Translation | Context |\n|---|---|---|\n| slash | / | 义项甲 |\n| agent | 智能体 | 语境 |\n| double | // | 义项乙 |\n| spaced | / / | 义项丙 |\n";
  assert.deepEqual([...parseGlossaryContexts(text)], [["agent", "语境"]]);
  // 对照：parseGlossary 对同一张表也不收这三行——两个解析器对"哪些行是条目"的判定不分叉
  assert.deepEqual(parseGlossary(text), [{ en: "agent", zh: "智能体", aliases: [] }]);
});

test("TD3-T3 【改前红】parseGlossary / parseGlossaryContexts：第二张表的表头不成条目——第二条分隔行正上方紧邻的一行首列整格命中表头判据（English Term、Term、中文「英文 术语」/「英文术语」）→ 无幻影条目；两表的数据行逐条正确；表间有无空行都一样", () => {
  const data = [{ en: "agent", zh: "智能体", aliases: [] }, { en: "pipeline", zh: "管线", aliases: [] }];
  const two = (h2, gap) =>
    `| English Term | Translation | Context |\n|---|---|---|\n| agent | 智能体 | 语境 |${gap}| ${h2} | Translation | Context |\n|---|---|---|\n| pipeline | 管线 | 语境 |\n`;
  for (const [h2, gap] of [["English Term", "\n\n"], ["English Term", "\n"], ["Term", "\n"], ["英文 术语", "\n\n"], ["英文术语", "\n"]]) {
    const text = two(h2, gap);
    const label = `第二张表表头「${h2}」、表间${gap === "\n" ? "无" : "有"}空行`;
    const g = parseGlossary(text);
    assert.deepEqual(g, data, label);
    noPhantomHeader(g);
    assert.deepEqual([...parseGlossaryContexts(text)], [["agent", "语境"], ["pipeline", "语境"]], `${label}：义项读取同样不收第二张表的表头`);
  }
});

test("TD3-T4 （钉子，改前绿）第二张表表头判法的收窄：数据行紧贴第二条分隔行（two-cells 形态——首列不是表头词）→ 照成条目；两张表之间的数据行（夹在第一张表的数据之后、第二张表的表头之前）→ 照成条目；数据区中间首列是 term 的真条目（后面没有分隔行）→ 照成条目；含表头字样但不是整格的首列即使紧贴分隔行 → 照成条目", () => {
  // 数据行紧贴第二条分隔行：既有夹具（迁移前后逐条不变）钉住的形态——"凡紧邻分隔行的表格行都当表头"会把它吞掉
  // （夹具要先有第一张表：没有的话这条 |---| 就是第一条分隔行，之上的按既有规则全是表头——与第 4 处无关）
  assert.deepEqual(parseGlossary("| English Term | Translation |\n|---|---|\n| agent | 智能体 |\n| two-cells | 两列 |\n|---|---|\n| after | 之后 |\n"), [
    { en: "agent", zh: "智能体", aliases: [] },
    { en: "two-cells", zh: "两列", aliases: [] },
    { en: "after", zh: "之后", aliases: [] },
  ]);
  // 两张表之间的数据行：只钉"它没被吞"——第二张表的表头本身收不收是 TD3-T3 的事（旧树把它收成幻影条目），
  // 所以把那一条滤掉再比整表：顺序与其余各行一条不少。若判法放宽成"紧邻分隔行的连续表格行都当表头"，between（紧贴表头）与 two-cells 都会被吞 → 红
  const g2 = parseGlossary(
    "| English Term | Translation |\n|---|---|\n| agent | 智能体 |\n| between | 两表之间 |\n| English Term | Translation |\n|---|---|\n| pipeline | 管线 |\n"
  );
  assert.deepEqual(
    g2.filter((e) => e.en !== "English Term"),
    [
      { en: "agent", zh: "智能体", aliases: [] },
      { en: "between", zh: "两表之间", aliases: [] },
      { en: "pipeline", zh: "管线", aliases: [] },
    ]
  );
  // 数据区中间首列是 term 的真条目：后面没有分隔行 → 不是表头
  assert.deepEqual(parseGlossary("| English Term | Translation |\n|---|---|\n| Term | 术语 |\n| Terminal | 终端 |\n"), [
    { en: "Term", zh: "术语", aliases: [] },
    { en: "Terminal", zh: "终端", aliases: [] },
  ]);
  // 含表头字样但不是整格（Terms）：即使紧贴第二条分隔行也是条目——不认表头字面的真条目被静默吞掉，比多留一行表头危险
  assert.deepEqual(parseGlossary("| English Term | Translation |\n|---|---|\n| Terms | 条款 |\n|---|---|\n"), [{ en: "Terms", zh: "条款", aliases: [] }]);
});

test("TD3-T5 【改前红】stripHeadingAnchors：围栏内的 `#` 行不当标题——``` 围栏、~~~ 围栏、带信息串的围栏（```md）、缩进的围栏行里的 `# 注释` 后跟 `*斜体*` 行原样保留；没闭合的围栏到文末都算围栏内；围栏字符不同不互关（``` 开的围栏里 ~~~ 不关）", () => {
  const strip = termbase.stripHeadingAnchors;
  const inner = "# 注释\n*斜体*\n";
  // 改前：围栏内的 `# 注释` 被当标题、其后的 `*斜体*` 被当锚行置为一个空格
  assert.equal(strip("```\n" + inner + "```\n"), "```\n" + inner + "```\n", "``` 围栏");
  assert.equal(strip("~~~\n" + inner + "~~~\n"), "~~~\n" + inner + "~~~\n", "~~~ 围栏");
  assert.equal(strip("```md\n" + inner + "```\n"), "```md\n" + inner + "```\n", "带信息串");
  assert.equal(strip("  ```\n" + inner + "  ```\n"), "  ```\n" + inner + "  ```\n", "缩进的围栏行（trim 后起头）");
  assert.equal(strip("```\n" + inner), "```\n" + inner, "没闭合的围栏到文末都算围栏内");
  assert.equal(strip("```\n~~~\n" + inner), "```\n~~~\n" + inner, "围栏字符不同不互关");
  assert.equal(strip("```\n~~~\n" + inner + "```\n"), "```\n~~~\n" + inner + "```\n", "同上，之后遇到 ``` 才关");
  // 对照：去掉围栏行就剥——证明上面没剥是因为围栏，不是文本形态
  assert.equal(strip(inner), "# 注释\n \n");
});

test("TD3-T6 （钉子，改前绿）stripHeadingAnchors：围栏外照剥——围栏之前的标题；围栏闭合之后的标题（``` 与 ~~~ 各一）；标题后隔空行的锚行照剥的既有行为不变；标题后紧跟围栏行（第一个非空行是围栏行、不是锚行）→ 不动", () => {
  const strip = termbase.stripHeadingAnchors;
  assert.equal(strip("# 之前\n*Anchor Before*\n\n```\ncode\n```\n"), "# 之前\n \n\n```\ncode\n```\n");
  assert.equal(strip("```\ncode\n```\n# 之后\n*Anchor After*\n"), "```\ncode\n```\n# 之后\n \n");
  assert.equal(strip("~~~\ncode\n~~~\n# 之后\n*Anchor After*\n"), "~~~\ncode\n~~~\n# 之后\n \n");
  assert.equal(strip("# 标题\n\n*Anchor*\n正文"), "# 标题\n\n \n正文");
  assert.equal(strip("# 标题\n```\n*不是锚*\n```\n"), "# 标题\n```\n*不是锚*\n```\n");
});

// ---------- TC-E-01（S32 共用件第一步）：保留版式的替换助手 + ① 掩码视图的两条正则 ----------
// 【改前红】= 对改前的树（f78d44c）实跑的颜色：改前的树上 termbase.blankKeepNewlines / HTML_COMMENT_RE / META_LINE_RE 都不存在
// （namespace import 下是 undefined——replace 的替换值是 undefined 时会被当成字符串 "undefined"、pattern 是 undefined 时按字面 "undefined" 找）。

test("TE1-T1 【改前红】blankKeepNewlines：与被替换的串等长的空白——\\n 原位保留、其余每个 UTF-16 码元换成半角空格（星平面字符占两个码元 → 两个空格）", () => {
  // 手算：匹配串「```x\ny```」= 9 个码元——「```x」4 个 → 4 个空格；\n 原位；「y```」4 个 → 4 个空格。结果 = "a" + 4 空格 + "\n" + 4 空格 + "b"。
  assert.equal("a```x\ny```b".replace(/```[\s\S]*?```/g, termbase.blankKeepNewlines), "a" + "    " + "\n" + "    " + "b");
  // 手算："中文\n😀\n" = 6 个码元（中 1、文 1、\n 1、😀 2、\n 1）→ 返回值长 6；\n 仍在下标 2、5；其余 4 个码元都是空格
  const r = termbase.blankKeepNewlines("中文\n😀\n");
  assert.equal(r.length, 6);
  assert.equal(r.indexOf("\n"), 2);
  assert.equal(r.lastIndexOf("\n"), 5);
  assert.ok([...r].every((c) => c === " " || c === "\n"), "除换行外全是空格：" + JSON.stringify(r));
  assert.equal(r.replace(/\n/g, ""), " ".repeat(4));
  // 作 replace 的替换函数用：多余实参（偏移、整串）不影响；「<!-- a -->」10 个码元 → 10 个空格
  assert.equal("x<!-- a -->y".replace(/<!-- a -->/g, termbase.blankKeepNewlines), "x" + " ".repeat(10) + "y");
});

test("TE1-T2 【改前红】HTML_COMMENT_RE 与 META_LINE_RE（只配 String.prototype.replace 用）：HTML 注释整段剥、没闭合的只剥前一处的；元信息行整行剥（全 / 半角冒号、行首空白、> 后无空格都认），非元信息行原样；同一个常量连着 replace 两次结果相同", () => {
  // 手算：flags——HTML_COMMENT_RE 只有 g；META_LINE_RE 有 g、m（^ $ 按行）
  assert.equal(termbase.HTML_COMMENT_RE.flags, "g");
  assert.equal(termbase.META_LINE_RE.flags, "gm");
  // 手算：「<!-- a -->」→ " "；"x" 留；跨行的「<!-- 多\n行 -->」→ " "；"y" 留 → " x y"。
  //       没闭合的：「<!-- a -->」剥掉；「x<!-- 没闭合」里没有 -->、整段不剥 → " x<!-- 没闭合"
  assert.equal("<!-- a -->x<!-- 多\n行 -->y".replace(termbase.HTML_COMMENT_RE, " "), " x y");
  assert.equal("<!-- a -->x<!-- 没闭合".replace(termbase.HTML_COMMENT_RE, " "), " x<!-- 没闭合");
  // 手算（元信息行逐行）：
  //   「> **原文**：The Book」   > + 空格 + **原文** + ：+ 到行尾   → 剥
  //   「  > **Source**: x」      行首空白、半角冒号                → 剥
  //   「>**来源**：y」           > 后没有空格                      → 剥
  //   「> 普通引用」             没有 **…**                         → 留
  //   「> **原文**」             没有冒号                           → 留
  //   「> 见 **原文**：z」       ** 不在 > 之后                     → 留
  //   「正文 **原文**：w」       不以 > 起头                        → 留
  const meta = "> **原文**：The Book\n  > **Source**: x\n>**来源**：y\n> 普通引用\n> **原文**\n> 见 **原文**：z\n正文 **原文**：w\n";
  assert.equal(meta.replace(termbase.META_LINE_RE, " "), " \n \n \n> 普通引用\n> **原文**\n> 见 **原文**：z\n正文 **原文**：w\n");
  // 同一个常量连着 replace 两次结果相同（replace 每次从头匹配，不留 lastIndex 状态）
  assert.equal(meta.replace(termbase.META_LINE_RE, " "), meta.replace(termbase.META_LINE_RE, " "));
  assert.equal("<!-- a -->x<!-- 多\n行 -->y".replace(termbase.HTML_COMMENT_RE, " "), "<!-- a -->x<!-- 多\n行 -->y".replace(termbase.HTML_COMMENT_RE, " "));
});

// ---------- TC-E-02（S32 共用件第二步 + 第 7 条）：七条剥离正则常量、取样视图 sampleView、只留一份 ----------
// 【改前红】= 对改前的树（6e8ebce）实跑的颜色：改前的树上 termbase.FENCE_BACKTICK_RE … / sampleView 都不存在（namespace import 下是 undefined——
// .flags / .source 读 undefined 的属性即抛、replace 的 pattern 是 undefined 时按字面 "undefined" 找）。TE1-T5 是钉子（candidateView 改取常量后 body 逐字节不变）。

const TE2_SEVEN = ["FENCE_BACKTICK_RE", "FENCE_TILDE_RE", "SVG_RE", "INLINE_CODE_RE", "URL_RE", "BARE_URL_RE", "HTML_TAG_RE"];

test("TE1-T3 【改前红】七条新常量：都是带 g 标志的 RegExp、逐条行为手算；同一个常量连着 replace 两次结果相同、replace 之后再 match 不受影响（不带 lastIndex 状态）", () => {
  const R = termbase;
  // (a) 七个都是 RegExp、flags 都是 "g"（改前：undefined instanceof RegExp 为 false → 这一句红）
  for (const k of TE2_SEVEN) {
    assert.ok(R[k] instanceof RegExp, `${k} 存在且是 RegExp`);
    assert.equal(R[k].flags, "g", `${k}.flags`);
  }
  // (b) 手算：
  //   围栏「```x\ny```」：``` + 信息串 x（不跨行）+ \n + lazy 到闭合 ``` → 整块 → " " → "a b"；~~~ 同
  //   两个 <svg>…</svg> 各 lazy 到第一个 </svg> → 各 " " → " x "
  //   行内代码「`b`」→ " "，左右原有的空格留着 → "a   c"
  //   URL 止于全角右括号之前（全角 ）在排除集里）→ 「见  ）后」
  //   裸域名带路径 example.com/a（前面是空格、不是字母 / 数字 / 点 / 连字符）→ " "；左右原有的空格留着 → "x   y"（三个空格——与行内代码那条同一算法；
  //     任务书 v1 写的是两个空格，改前的树上实取是三个，以实值为准）
  //   标签 <br>、</p> → 各 " " → "a b "
  assert.equal("a```x\ny```b".replace(R.FENCE_BACKTICK_RE, " "), "a b");
  assert.equal("a~~~x\ny~~~b".replace(R.FENCE_TILDE_RE, " "), "a b");
  assert.equal("<svg a>b</svg>x<svg>c</svg>".replace(R.SVG_RE, " "), " x ");
  assert.equal("a `b` c".replace(R.INLINE_CODE_RE, " "), "a   c");
  assert.equal("见 https://a.b/c）后".replace(R.URL_RE, " "), "见  ）后");
  assert.equal("x example.com/a y".replace(R.BARE_URL_RE, " "), "x   y");
  assert.equal("a<br>b</p>".replace(R.HTML_TAG_RE, " "), "a b ");
  // (c) 同一个常量连着 replace 两次结果相同（replace 对 g 正则进函数先把 lastIndex 置 0、不留在匹配里）
  const cases = [
    ["FENCE_BACKTICK_RE", "a```x\ny```b"], ["FENCE_TILDE_RE", "a~~~x\ny~~~b"], ["SVG_RE", "<svg a>b</svg>x<svg>c</svg>"],
    ["INLINE_CODE_RE", "a `b` c"], ["URL_RE", "见 https://a.b/c）后"], ["BARE_URL_RE", "x example.com/a y"], ["HTML_TAG_RE", "a<br>b</p>"],
  ];
  for (const [k, s] of cases) assert.equal(s.replace(R[k], " "), s.replace(R[k], " "), `${k} 连着 replace 两次`);
  // replace 之后再 match（extractSvg 的用法）：match 同样先把 lastIndex 置 0，上一行 replace 用过的常量不影响它。
  // 手算：夹具里两个 svg 块左右没有空格，各换成一个空格 → 「前文 中缀 后文」；match 取两块原文
  assert.deepEqual("前文<svg a>甲</svg>中缀<svg>乙</svg>后文".replace(R.SVG_RE, " "), "前文 中缀 后文");
  assert.deepEqual("前文<svg a>甲</svg>中缀<svg>乙</svg>后文".match(R.SVG_RE), ["<svg a>甲</svg>", "<svg>乙</svg>"]);
});

test("TE1-T4 【改前红】sampleView：行内代码 / 括注 / URL / 裸域名 / HTML 标签都留着；两种围栏各换成一个空格；HTML 注释剥；文件开头的 YAML 头整块去掉——以 --- 分隔线开头（下一行不是「键: 值」）的不剥、不在文件开头的不剥、没闭合的不剥", () => {
  const sv = termbase.sampleView;
  // (a) 手算：没有围栏 / SVG / 注释 / 元信息行、不以 --- 起头 → 原串
  const a = "属于 `CLAUDE.md` 或提示词，见 https://example.com/a 与 example.org/b、<b>粗体</b>（note）。";
  assert.equal(sv(a), a);
  // (b) 手算：``` 围栏「```js\nconst a = 1;\n```」→ " "；~~~ 围栏「~~~\nx = 1;\n~~~」→ " " → "甲\n \n乙\n \n丙"
  assert.equal(sv("甲\n```js\nconst a = 1;\n```\n乙\n~~~\nx = 1;\n~~~\n丙"), "甲\n \n乙\n \n丙");
  // (c) 手算：两段 HTML 注释（第二段跨行）各 → " " → " x y"
  assert.equal(sv("<!-- a -->x<!-- 多\n行 -->y"), " x y");
  // (d) YAML 头正例：首行 ---、下一行 title: 甲 是键值、到下一条 --- 线（含两头与末尾换行）→ 整块去掉 → "\n正文。\n"；
  //     键前有空白（ a-b.c）、键含 - .、闭合线后带空白（---  ）都算 → "正文。\n"
  assert.equal(sv("---\ntitle: 甲\n---\n\n正文。\n"), "\n正文。\n");
  assert.equal(sv("---\n a-b.c: 1\n---  \n正文。\n"), "正文。\n");
  // (e) 反例：以 --- 分隔线开头、下一行不是键值的 chunk 不剥（哪怕后面另有 --- 线）——否则会把开头的正文整段剥掉
  const e1 = "---\n\n正文第一段。\n\n---\n\n正文第二段。\n";
  const e2 = "---\n正文不是键值。\n\n---\n\n后面。\n";
  assert.equal(sv(e1), e1);
  assert.equal(sv(e2), e2);
  // (f) 不在文件开头的 --- 块不剥
  const f = "前言。\n\n---\ntitle: 甲\n---\n\n正文。\n";
  assert.equal(sv(f), f);
  // (g) 没有闭合的 --- 线不剥
  const g = "---\ntitle: 甲\n\n正文。\n";
  assert.equal(sv(g), g);
});

// FIX3 在 TA2-3 的用例体里是局部 const（:755 附近），这里逐字再写一份（命名 FIX3_T5；不动 TA2-3）
const FIX3_T5 = [
  "# HeadingOnly CamelHeading HTS",
  "",
  "Text with Anchor and IOU, plus NATO in CamelCase here.",
  "",
  "```",
  "FencedOnly FencedCamel FTS",
  "```",
  "",
  "Inline `InlineOnly IOC` here. Link https://example.com/UrlOnly/URS now.",
  "",
].join("\n");

test("TE1-T5 （钉子，改前绿）candidateView 改取常量后 body 逐字节不变：FIX1 与 FIX3（TA2-3 的夹具）的 body 等于改前的树上实取的两串", () => {
  // 期望值 = 改前的树上 candidateView(...).body 的实取（主会话 2026-12-26 取；实现者 2026-12-26 在改前的树上按文件里的 FIX1 再取一遍——
  // 任务书 R10 抄的那一串分隔行是两组 |---|---|，文件里的 FIX1（:713）是三组 |---|---|---|，以文件里的夹具为准）：
  //   FIX1：标题行分出去；L4 的 URL / 行内代码 / 裸域名各 → " "（「See   and   for details; visit   today.」）；围栏块 → " "（一个空格占一行）；L12 的 <img …> → " "；
  //         表格三行原样（分隔行 |---|---|---| 是夹具原文）
  //   FIX3：围栏 → " "；「Inline   here. Link   now.」
  assert.equal(candidateView(FIX1).body, "\nCoreWeave raised a round with Nvidia in July 2026. The deal was OK for US investors and AI firms, in English.\nSee   and   for details; visit   today.\n\n \n\n- CoreWeave leads the GPU market.\nBacked by Nvidia   it filed in the EU.\n\n| Vendor | Share |\n|---|---|---|\n| CoreWeave | 40% |\n| OpenAI | 35% |\n");
  assert.equal(candidateView(FIX3_T5).body, "\nText with Anchor and IOU, plus NATO in CamelCase here.\n\n \n\nInline   here. Link   now.\n");
});

test("TE1-T6 【改前红】剥离正则只留一份：九条常量（R1 的七条 + HTML_COMMENT_RE + META_LINE_RE）的 .source 在 termbase.mjs 里各恰 1 次，在 verify-mech.mjs 与 consistency.mjs 里各 0 次", () => {
  // 为什么读源码文本：本卡的核心交付是"只留一份"——只钉行为钉不住"有人又抄了一份"。
  // 手算（改后）：termbase.mjs 里每条只在 const 定义那一行出现一次；verify-mech.mjs 的 stripMechanical / paragraphUnits / extractSvg、
  //   consistency.mjs 的 proseOnly 都改取常量、不再有字面量。extractCode（``` 带捕获组、行内代码带括号）与 extractUrls（字符类里多一个 >）
  //   的正则与常量不同文，本来就不计。改前：termbase.mjs 里围栏各 2 次、其余各 1 次；verify-mech.mjs 里围栏各 2 次、SVG 2 次…… → 红
  const dir = path.dirname(SCRIPT);
  const src = Object.fromEntries(["termbase.mjs", "verify-mech.mjs", "consistency.mjs"].map((f) => [f, fs.readFileSync(path.join(dir, f), "utf-8")]));
  const count = (text, s) => text.split(s).length - 1;
  const nine = [...TE2_SEVEN, "HTML_COMMENT_RE", "META_LINE_RE"];
  for (const k of nine) {
    assert.ok(termbase[k] instanceof RegExp, `${k} 存在`);
    const s = termbase[k].source;
    assert.equal(count(src["termbase.mjs"], s), 1, `${k}.source 在 termbase.mjs 里恰 1 次`);
    assert.equal(count(src["verify-mech.mjs"], s), 0, `${k}.source 在 verify-mech.mjs 里 0 次`);
    assert.equal(count(src["consistency.mjs"], s), 0, `${k}.source 在 consistency.mjs 里 0 次`);
  }
});

// ---------- TC-E-04（S34）：括注重复不判界面标签 ----------
//
// 为什么：界面标签（**实验设置（Setup）**、**回答（Answer）** 游戏：…）逐节重复是版式决定的，译者删不掉；已交付译文里 11 处重复括注有 7 处
// 是它（plan-TC-E.md §2.5）。判法只有一处——labelAnnotationMatches（括注串、行号、是否落在粗体标签段上）：同 chunk 按位置去掉标签段上的
// 再计数；跨 chunk 由调用方用 labelOnlyKeys 把"至少一处、且每一处都在标签段上"的键从保留集里减掉（status.test 的 TE3-S、
// final-gate.test 的 TE3-F 在两个入口上钉）。
// 期望值：改前的输出取改前的真函数；新口径取规格 S34.2 写法的参照实现（主会话在改前的树上用脚本算的，/tmp/tce-04/pre-values.out）。

// 夹具（文本逐字——pre-values.mjs 里是同一份）
const TE3 = {
  // 标签形态（落在粗体标签段上）
  LAB_WSP:
    "**推理（Reasoning）**\n\n权重空间里的程序是激活值上的函数。\n\n**推理（Reasoning）**\n\n每个头部各有一份。\n", // wsp 实形：独占一行的粗体标签，两次
  LAB_LIST: "- **真值（Truth）：**每个头部都有一份。\n\n- **真值（Truth）：**每个头部都有一份。\n", // 列表符号、冒号在粗体里；标签后跟同行的说明文字
  LAB_FORMS: [
    "**推理（Reasoning）**", // 独占一行
    "- **真值（Truth）：**每个头部都有一份。", // 列表符号 + 冒号在粗体里
    "1. **真值（Truth）**：每个头部都有一份。", // 有序列表 + 冒号在粗体外
    "**回答（Answer）** 游戏：玩家输入的是激活值。", // 标签后跟同行的说明文字
    "  **推理(Reasoning)**", // 行首缩进、半角括号
    "**回答（Answer）** **推理（Reasoning）**", // 同行连着的两个粗体段，各算
  ].join("\n\n") + "\n",
  LAB_MIX: "**推理（Reasoning）**\n\n正文里再提推理（Reasoning）一次，末尾又提推理（Reasoning）。\n", // 一处标签 + 两处正文
  // 照判形态（不在粗体标签段上）
  SENT_AI:
    "**Air Street Capital 普通合伙人，投资 AI 优先（AI-first）公司。**\n\n**Air Street Capital 普通合伙人，投资 AI 优先（AI-first）公司。**\n", // soai 实形：粗体整句
  MID_BOLD: "这份**报告（Report）**值得细读。\n\n那份**报告（Report）**也值得。\n", // 行中加粗片段
  TABLE_CELL: "| 维度 | 评价 |\n|---|---|\n| 推理（Reasoning） | 高 |\n| 推理（Reasoning） | 中 |\n", // 表格单元格
  PLAIN_LABEL: "推理（Reasoning）：第一段。\n\n推理（Reasoning）：第二段。\n", // 不带粗体的标签行
  SEMI_LABEL: "**先建台账；再复核（Check）**\n\n**先建台账；再复核（Check）**\n", // 括号前那段含分号
  GAP_BOLD: "**前言** 与 **推理（Reasoning）**\n\n**前言** 与 **推理（Reasoning）**\n", // 两个粗体段之间有字
  TAIL_BOLD: "**推理（Reasoning）是权重空间里的程序**\n\n**推理（Reasoning）是权重空间里的程序**\n", // 粗体段里括注后还有字
  // 行号：多行围栏之后、标题双语锚行之后
  LINES_FIX: [
    "## 一", // 1
    "", // 2
    "正文（First）一段。", // 3
    "", // 4
    "```md", // 5
    "# 不是标题（Fake）", // 6  围栏里
    "```", // 7
    "", // 8
    "~~~", // 9
    "x（Fenced）", // 10  围栏里
    "~~~", // 11
    "", // 12
    "## 二", // 13
    "*Heading Two (H2)*", // 14  标题双语锚行
    "", // 15
    "**推理（Reasoning）**", // 16
    "", // 17
    "末段（Last）。", // 18
  ].join("\n") + "\n",
};
const TE3_JUDGED = ["SENT_AI", "MID_BOLD", "TABLE_CELL", "PLAIN_LABEL", "SEMI_LABEL", "GAP_BOLD", "TAIL_BOLD"];

test("TE3-T1 【改前红】labelAnnotationMatches：标签形态的括注都落在粗体标签段上（onLabel = true），行号与原文对得上；返回 [{ s, lineNo, onLabel }]；入参任意", () => {
  const f = termbase.labelAnnotationMatches;
  assert.deepEqual(f(TE3.LAB_WSP), [
    { s: "Reasoning", lineNo: 1, onLabel: true },
    { s: "Reasoning", lineNo: 5, onLabel: true },
  ]);
  assert.deepEqual(f(TE3.LAB_LIST), [
    { s: "Truth", lineNo: 1, onLabel: true },
    { s: "Truth", lineNo: 3, onLabel: true },
  ]);
  assert.deepEqual(f(TE3.LAB_FORMS), [
    { s: "Reasoning", lineNo: 1, onLabel: true }, // 独占一行
    { s: "Truth", lineNo: 3, onLabel: true }, // 列表符号 + 冒号在粗体里
    { s: "Truth", lineNo: 5, onLabel: true }, // 有序列表 + 冒号在粗体外
    { s: "Answer", lineNo: 7, onLabel: true }, // 标签后跟同行的说明文字
    { s: "Reasoning", lineNo: 9, onLabel: true }, // 行首缩进、半角括号
    { s: "Answer", lineNo: 11, onLabel: true }, // 同行连着的两个粗体段：各算
    { s: "Reasoning", lineNo: 11, onLabel: true },
  ]);
  // s 是括号内的原串、不去首尾空白——与现行取法给的是同一个串（调用方照旧 trim）
  assert.deepEqual(f("（ Spaced Out ）"), [{ s: " Spaced Out ", lineNo: 1, onLabel: false }]);
  // 入参任意
  assert.deepEqual([f(null), f(undefined), f(123), f("")], [[], [], [], []]);
});

test("TE3-T2 【改前红】同 chunk：粗体标签段上的括注不进计数——独占一行的标签两次、列表里的标签两次、六种写法的标签都不报（改前各报一条）", () => {
  assert.deepEqual(termbase.duplicateAnnotations(TE3.LAB_WSP), []);
  assert.deepEqual(termbase.duplicateAnnotations(TE3.LAB_LIST), []);
  assert.deepEqual(termbase.duplicateAnnotations(TE3.LAB_FORMS), []);
});

test("TE3-T3 【改前红】按位置去掉、不按括注串：同一个括注串一处在标签段上、两处在正文 → 报，count 是 2（改前 3）", () => {
  assert.deepEqual(termbase.duplicateAnnotations(TE3.LAB_MIX), [{ key: "reasoning", count: 2 }]);
});

test("TE3-T4 【改前红】labelOnlyKeys：至少有一处、且每一处都在粗体标签段上的键；键按 annoKey 归一（与台账键可比）", () => {
  const f = termbase.labelOnlyKeys;
  assert.deepEqual(f(TE3.LAB_WSP), new Set(["reasoning"]));
  assert.deepEqual(f("**智能体（Agents）**\n\n**智能体（agents）**\n"), new Set(["agent"]), "归一键");
  assert.deepEqual(f(TE3.LAB_MIX), new Set(), "有一处在正文：不算");
  assert.deepEqual(f(TE3.PLAIN_LABEL), new Set(), "没有粗体：不算");
  assert.deepEqual(f(TE3.LINES_FIX), new Set(["reasoning"]));
  assert.deepEqual([f(""), f(null)], [new Set(), new Set()]);
});

test("TE3-T5 【改前绿·钉子】照判：粗体整句、行中加粗片段、表格单元格、不带粗体的标签行、括号前含分号、两个粗体段之间有字、粗体段里括注后还有字——重复照报（只调 duplicateAnnotations）", () => {
  const expected = {
    SENT_AI: [{ key: "ai-first", count: 2 }],
    MID_BOLD: [{ key: "report", count: 2 }],
    TABLE_CELL: [{ key: "reasoning", count: 2 }],
    PLAIN_LABEL: [{ key: "reasoning", count: 2 }],
    SEMI_LABEL: [{ key: "check", count: 2 }],
    GAP_BOLD: [{ key: "reasoning", count: 2 }],
    TAIL_BOLD: [{ key: "reasoning", count: 2 }],
  };
  for (const [name, want] of Object.entries(expected)) {
    assert.deepEqual(termbase.duplicateAnnotations(TE3[name]), want, `${name}：照判`);
  }
});

test("TE3-T6 【改前红】照判：这七种形态的括注都不在粗体标签段上（onLabel = false）", () => {
  for (const name of TE3_JUDGED) {
    const got = termbase.labelAnnotationMatches(TE3[name]);
    assert.ok(got.length >= 2, `${name}：前置——夹具里至少两处括注`);
    assert.deepEqual(got.map((a) => a.onLabel), got.map(() => false), `${name}：不在标签段上`);
  }
});

test("TE3-T7 【改前红】与现行取法逐条相同、行号与原文对得上：多行围栏之后的括注行号不变；围栏里与标题双语锚行里的括注照旧不取", () => {
  assert.deepEqual(termbase.labelAnnotationMatches(TE3.LINES_FIX), [
    { s: "First", lineNo: 3, onLabel: false },
    { s: "Reasoning", lineNo: 16, onLabel: true },
    { s: "Last", lineNo: 18, onLabel: false },
  ]);
  // 括注串序列与现行取法逐条相同（同一条正则、同样不看围栏与锚行）
  const legacy = termbase.fenceAwareAnnotationMatches(termbase.stripHeadingAnchors(TE3.LINES_FIX));
  assert.deepEqual(legacy, ["First", "Reasoning", "Last"]);
  assert.deepEqual(termbase.labelAnnotationMatches(TE3.LINES_FIX).map((a) => a.s), legacy);
  // 行号指回原文的那一行
  const lines = TE3.LINES_FIX.split("\n");
  for (const a of termbase.labelAnnotationMatches(TE3.LINES_FIX)) {
    assert.ok(lines[a.lineNo - 1].includes(`（${a.s}）`), `第 ${a.lineNo} 行应有（${a.s}）`);
  }
  // 全部夹具上逐条相同
  for (const [name, text] of Object.entries(TE3)) {
    assert.deepEqual(termbase.labelAnnotationMatches(text).map((a) => a.s), termbase.fenceAwareAnnotationMatches(termbase.stripHeadingAnchors(text)), name);
  }
});

// ---------- TC-E-07（S37）：用例补三处——候选视图的两步剥离 ----------
//
// 为什么：plan-TC-E.md §2.7 复做变异时发现，把 candidateView 里"剥 URL""剥 HTML 标签"这两步删掉，当时的用例全绿——没被钉住。
// TC-E-02 之后 TE1-T5 钉住了 candidateView 的 body 逐字节不变（间接钉住）；这里按卡面点名的两个例子直接钉：URL 里的词、
// HTML 标签属性里的词都不进正文视图。两条都是改前绿的钉子（钉的是现行判定，不改程序）。

test("TE6-1 【改前绿·钉子】candidateView 剥 URL：https://localhost:8080/AdminPanel、http://192.168.1.1/AdminPanel 里的 AdminPanel 不进正文视图", () => {
  // 这两条 URL 的主机名不带"点 + 字母顶域"（localhost:8080、192.168.1.1）——裸域名那一步剥不掉它们，只有"剥 URL"这一步管用
  const { body } = candidateView("Open https://localhost:8080/AdminPanel or http://192.168.1.1/AdminPanel today.\n");
  assert.ok(!body.includes("AdminPanel"), "URL 里的 AdminPanel 不进正文视图：" + JSON.stringify(body));
  assert.ok(body.includes("Open") && body.includes("today"), "URL 之外的词留着（剥的是整条 URL，不是整行）：" + JSON.stringify(body));
});

test("TE6-2 【改前绿·钉子】candidateView 剥 HTML 标签：<img alt=\"OpenRouter\"> 里的 OpenRouter 不进正文视图", () => {
  const { body } = candidateView('See <img alt="OpenRouter" src="o.png"> for details.\n');
  assert.ok(!body.includes("OpenRouter"), "标签属性里的 OpenRouter 不进正文视图：" + JSON.stringify(body));
  assert.ok(body.includes("See") && body.includes("details"), "标签之外的词留着：" + JSON.stringify(body));
});

// ---------- TC-E-08（S38.1）：glossary 数据区再出现的分隔行按 SEPARATOR_RE 判 ----------
//
// 为什么：数据区跳行的判法以前是"首列以 - 起头就跳"，不是表头判定用的 SEPARATOR_RE。带对齐冒号的分隔行（| :---: | ---: |）漏过去，
// 被收成幻影条目 { en: ":---:", zh: "---:" }（HANDOFF backlog #19，TC-D-03 实现期发现）；首列以 - 起头的真条目则被顺带跳掉（不是规则）。
// 现在两处同一条判法：首列去掉所有空白后命中 SEPARATOR_RE 才跳。两处变化各钉一条（改前红）；"去掉所有空白"另钉一条（改前绿）。

test("TE7-1 【改前红】glossary 数据区里带对齐冒号的分隔行不成条目：| :---: | ---: |、| :--- | ---: |、| : --- : | 不是幻影条目", () => {
  const g = parseGlossary(
    "| English Term | Translation |\n|---|---|\n| pipeline | 管线 |\n| :---: | ---: |\n| agent | 智能体 |\n| :--- | ---: |\n| harness | 外壳 |\n| : --- : | 不是条目 |\n"
  );
  assert.deepEqual(g, [
    { en: "pipeline", zh: "管线", aliases: [] },
    { en: "agent", zh: "智能体", aliases: [] },
    { en: "harness", zh: "外壳", aliases: [] },
  ]);
});

test("TE7-2 【改前红】glossary 首列以 - 起头的非分隔行开始成条目：| -dash-first | 以短横开头 |、| --force | 强制 | 是条目", () => {
  const g = parseGlossary("| English Term | Translation |\n|---|---|\n| pipeline | 管线 |\n| -dash-first | 以短横开头 |\n| --force | 强制 |\n");
  assert.deepEqual(g, [
    { en: "pipeline", zh: "管线", aliases: [] },
    { en: "-dash-first", zh: "以短横开头", aliases: [] },
    { en: "--force", zh: "强制", aliases: [] },
  ]);
});

test("TE7-7 【改前绿·钉子】glossary 数据区里带空白的分隔行不成条目：| - - - |、| -- - -- | 按去掉所有空白之后判（改前靠\"以 - 起头就跳\"也跳）", () => {
  assert.deepEqual(parseGlossary("| English | 中文 |\n|---|---|\n| - - - | 不是条目 |\n| -- - -- | 也不是 |\n| pipeline | 管线 |\n"), [
    { en: "pipeline", zh: "管线", aliases: [] },
  ]);
});

// 评估之后补的钉子（2026-12-30；评估 subagent 的变异 X16——把 SEPARATOR_RE 放宽成 [-:=]——全绿，HANDOFF §10 #75）：改前就是绿的，钉的是现行定义。
// 卡面约束"SEPARATOR_RE 本身不变"这张卡做到了，但它的定义此前没有用例钉；只认短横与冒号——等号、下划线一类的"分隔行"不是 Markdown 的分隔行，照成条目。
test("TE7-13 【评估后补·钉子】SEPARATOR_RE 只认短横与冒号：| :-: |、| ::: |、| -:- | 是分隔行、不成条目；| === |、| = | 不是分隔行、照成条目", () => {
  assert.deepEqual(
    parseGlossary(
      "| English Term | Translation |\n|---|---|\n| pipeline | 管线 |\n| :-: | --- |\n| agent | 智能体 |\n| ::: | :: |\n| harness | 外壳 |\n| -:- | 不是条目 |\n| === | 等号 |\n| = | 一个等号 |\n"
    ),
    [
      { en: "pipeline", zh: "管线", aliases: [] },
      { en: "agent", zh: "智能体", aliases: [] },
      { en: "harness", zh: "外壳", aliases: [] },
      { en: "===", zh: "等号", aliases: [] },
      { en: "=", zh: "一个等号", aliases: [] },
    ]
  );
});

// ---------- TC-F-04（HANDOFF S43）：glossary 判分隔行的三处同一条 ----------
//
// 为什么：S38.1 只把数据区跳行换成"首列去掉所有空白后命中 SEPARATOR_RE"，表头判定（第一条分隔行）与第二张表的表头判定仍只去
// 首尾空白——带内部空白的分隔行（短横之间夹空格）落在那两处时，表头行会成幻影条目。现在三处同一条（isSep）。
// 两条改前红（两处表头判定），一条改前绿的钉子（去空白只去空白：别的字符不因去空白而变成分隔行）。

test("TF4-1 【改前红】首条分隔行带内部空白时也认：| - - - | - - - | 之上的 Term (English) 那一行不成幻影条目", () => {
  const g = parseGlossary("| Term (English) | 中文译名 |\n| - - - | - - - |\n| pipeline | 管线 |\n");
  assert.deepEqual(g, [{ en: "pipeline", zh: "管线", aliases: [] }]);
});

test("TF4-2 【改前红】第二张表的表头、它下面的分隔行带内部空白时也认：English | 中文 那一行不成幻影条目", () => {
  const g = parseGlossary("| English Term | Translation |\n|---|---|\n| pipeline | 管线 |\n| English | 中文 |\n| : - : | --- |\n| agent | 智能体 |\n");
  assert.deepEqual(g, [
    { en: "pipeline", zh: "管线", aliases: [] },
    { en: "agent", zh: "智能体", aliases: [] },
  ]);
});

test("TF4-3 【改前绿·钉子】去空白只去空白：首列去空白后是 ===、-x- 的行不是分隔行——两处表头判定都不因它吞掉表头行，它们自己也照成条目", () => {
  const g = parseGlossary(
    "| Term (English) | 中文译名 |\n| = = = | = = = |\n| pipeline | 管线 |\n| English | 中文 |\n| = = = | --- |\n| agent | 智能体 |\n| - x - | 不是分隔行 |\n"
  );
  assert.deepEqual(g, [
    { en: "Term (English)", zh: "中文译名", aliases: [] },
    { en: "= = =", zh: "= = =", aliases: [] },
    { en: "pipeline", zh: "管线", aliases: [] },
    { en: "English", zh: "中文", aliases: [] },
    { en: "= = =", zh: "---", aliases: [] },
    { en: "agent", zh: "智能体", aliases: [] },
    { en: "- x -", zh: "不是分隔行", aliases: [] },
  ]);
});

// ---------- TC-F-05（HANDOFF S44）：钉子——HTML_TAG_RE 也剥大写 / 混合大小写的标签 ----------
//
// 为什么：这条行为一直没有用例钉住——把 HTML_TAG_RE 的字符类改成只认小写，整套全绿（TC-E-07 评估时的变异 X2）。不改程序。

test("TF5-1 【改前绿·钉子】candidateView 也剥大写 / 混合大小写的 HTML 标签：<IMG ALT=\"X\">、<Br> 里的属性文字与标签名不进正文视图", () => {
  const { body } = candidateView('See <IMG ALT="Guardword"> and a <Br> break here.\n');
  assert.ok(!body.includes("Guardword"), "大写标签属性里的 Guardword 不进正文视图：" + JSON.stringify(body));
  assert.ok(!body.includes("<IMG") && !body.includes("<Br>"), "标签本身剥掉：" + JSON.stringify(body));
  assert.ok(body.includes("See") && body.includes("break here"), "标签之外的词留着：" + JSON.stringify(body));
});
