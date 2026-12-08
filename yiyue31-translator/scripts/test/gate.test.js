"use strict";

// gate.test.js — 门禁逻辑持久单测（node --test 运行，零依赖）
//   node --test "scripts/test/*.test.js"（Node v25 不吃目录参数，须用 glob 或直指定文件）
// 覆盖 2026-11-24 v3.0.4 三处修复的回归面（源自 automate-grok-bot 实战 + 对抗/多角色评审）：
//   P2 披露解析 a-strict / P4 注释密度计数防虚高 / P5 chronology 字节锚（经 CLI 端到端验证，此处单元级）。
//   v3.0.6 追加第 7 项（中文正文行句末标点 terminal-punct）的回归面。

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");
const { disclosedSkipDims } = require(path.join(__dirname, "..", "verify-pipeline.js"));
const { countEnglishAnnotations, verify, findUnterminatedLines } = require(path.join(__dirname, "..", "verify-mechanical.js"));

// ---------- P2：披露解析 a-strict ----------

test("P2: 带标准标记的否定句不构成披露（实战事故形态）", () => {
  const lines = [
    "**跳过维度**：无（⏭️ SKIPPED：不适用——全部维度均实际执行）。",
    "| Step 6 翻译腔审校 | ✅ 完成 | 修复 17/18（#14 双你的跳过：表锁定） |",
    "翻译腔没有跳过，AI 味也没有跳过",
  ].join("\n");
  assert.deepEqual([...disclosedSkipDims(lines)], []);
});

test("P2: 自由文本'跳过'不再构成披露（含攻击形态与旧区间格式）", () => {
  assert.deepEqual([...disclosedSkipDims("Step 7 AI味审校跳过")], []);
  assert.deepEqual([...disclosedSkipDims("Step 5-7 因限流跳过")], []);
});

test("P2: 标准标记披露——单维 / 区间 / 全半角括号 / 零空白 / 裸⏭(无VS16)", () => {
  assert.deepEqual([...disclosedSkipDims("| Step 5 准确性审校 | ⏭️ SKIPPED(API 限流) | 未执行 |")], ["translation"]);
  assert.deepEqual([...disclosedSkipDims("Step 5-7 ⏭️ SKIPPED(限流)")].sort(), ["ai-tone", "translation", "translationese"]);
  assert.deepEqual([...disclosedSkipDims("Step 5—7 ⏭️ SKIPPED(限流)")].sort(), ["ai-tone", "translation", "translationese"]); // 中文破折号
  assert.deepEqual([...disclosedSkipDims("| Step 9 可读性 | ⏭️SKIPPED(x) |")], ["readability"]); // 零空白
  assert.deepEqual([...disclosedSkipDims("| Step 9 可读性 | ⏭️ SKIPPED(x) |")], ["readability"]); // 显式 VS16
  assert.deepEqual([...disclosedSkipDims("| Step 9 可读性 | ⏭ SKIPPED(x) |")], ["readability"]); // 裸 ⏭（无 VS16，R1 加固）
});

test("P2: 关键词子串碰撞——translationese 行不得误标 translation", () => {
  assert.deepEqual([...disclosedSkipDims("| Step 6 翻译腔审校 | ⏭️ SKIPPED(x) |")], ["translationese"]);
});

// ---------- P4：注释密度计数防虚高 ----------

test("P4: 机械类英文不计（图片/链接/行内代码/fenced/裸 URL）", () => {
  const text = [
    "![图](https://x.com/a.jpg)",
    "[译文](https://y.com/b)",
    "`code(v1)`",
    "```js\nfoo(bar)\n```",
    "裸 https://z.com/c.txt",
  ].join("\n");
  assert.equal(countEnglishAnnotations(text), 0);
});

test("P4: 纯英文括注计数；混排括注为文档化预期差（保留计数）", () => {
  const text = "例行任务（routine）\n（Automation is a way.）\n中文（Slack/Teams）";
  assert.equal(countEnglishAnnotations(text), 3);
});

// ---------- 第 7 项：中文正文行句末标点（terminal-punct） ----------
// verify() 夹具不含反引号 / URL / «» / SVG——其余六项零干扰，passed / fails 只反映本项。

const O_PLAIN = "Intro paragraph.\n\nBody paragraph.\n\nClosing paragraph.";
const flaggedLines = (text) => findUnterminatedLines(text).map((u) => u.line);

test("句末标点: 3 行以上缺 → terminal-punct FAIL，消息含总行数与行号", () => {
  const r = verify(O_PLAIN, "缺句号一\n\n缺句号二\n\n缺句号三\n\n缺句号四");
  assert.equal(r.passed, false);
  assert.deepEqual(r.fails.map((f) => f.check), ["terminal-punct"]); // 其余六项零 FAIL
  assert.match(r.fails[0].message, /缺句末标点 4 行 > 阈值 2/);
  for (const n of [1, 3, 5, 7]) assert.ok(r.fails[0].message.includes(`L${n}「`), `消息应含 L${n} 与行内容预览`);
  assert.equal(r.stats.unterminatedCount, 4);
});

test("句末标点: 预览最多 5 行，其余只报行数（detail 仍给全量）", () => {
  const r = verify(O_PLAIN, ["一缺", "二缺", "三缺", "四缺", "五缺", "六缺", "七缺"].join("\n\n"));
  assert.equal(r.fails[0].message.match(/L\d+「/g).length, 5);
  assert.match(r.fails[0].message, /缺句末标点 7 行/);
  assert.match(r.fails[0].message, /其余 2 行/);
  assert.deepEqual(r.fails[0].detail.map((d) => d.line), [1, 3, 5, 7, 9, 11, 13]);
});

test("句末标点: 1~2 行缺 → 不 FAIL，仅 WARN 并列出行号", () => {
  const one = verify(O_PLAIN, "有句号的第一段。\n\n没有句号的第二段");
  assert.equal(one.passed, true);
  assert.deepEqual(one.fails, []);
  assert.equal(one.warns.length, 1);
  assert.match(one.warns[0], /^中文正文行缺句末标点 1 行（≤ 阈值 2）：可能是零星的短行或图注，请人工确认：L3$/);
  const two = verify(O_PLAIN, "有句号的第一段。\n\n第二段缺\n\n第三段也缺");
  assert.equal(two.passed, true);
  assert.deepEqual(two.fails, []);
  assert.equal(two.warns.length, 1);
  assert.match(two.warns[0], /零星的短行或图注，请人工确认：L3、L5$/);
});

test("句末标点: 0 行缺 → 既无 FAIL 也无 WARN", () => {
  const r = verify(O_PLAIN, "第一段有句号。第二句也有！\n\n第三段是疑问句？\n\n引导行如下：\n\n分号收尾；\n\n省略号收尾…\n\n半角句号收尾的中文句子.");
  assert.equal(r.passed, true);
  assert.deepEqual(r.fails, []);
  assert.deepEqual(r.warns, []);
  assert.equal(r.stats.unterminatedCount, 0);
});

test("句末标点: 不计入——引用标记后的结构行（标题/图片/表格/HTML/URL/链接/脚注/列表/整行加粗斜体/元信息）", () => {
  const samples = [
    "## 没有句号的标题",
    "![没有句号的图注](https://example.com/a.png)",
    "| 列一 | 没有句号的列二 |",
    "<img src=\"a.png\" alt=\"没有句号的图注\">",
    "<!-- 没有句号的注释 -->",
    "https://example.com/没有句号",
    "[没有句号的链接文本](https://example.com/x)",
    "[^1]: 没有句号的脚注",
    "[ref]: https://example.com/x \"没有句号的标题\"",
    "- 没有句号的无序列表项",
    "* 星号列表项没有句号",
    "+ 加号列表项没有句号",
    "1. 点号有序列表项没有句号",
    "1) 括号有序列表项没有句号",
    "1、顿号有序列表项没有句号",
    "**整行加粗的伪标题**",
    "__下划线加粗的伪标题__",
    "*整行斜体的标语*",
    "_下划线斜体的标语_",
    "> ## 引用块里的标题",
    "> ![引用块里的图](https://example.com/a.png)",
    "> | 引用块里的表格行 |",
    "> <!-- 引用块里的注释 -->",
    "> https://example.com/没有句号",
    "> [引用块里的链接](https://example.com/x)",
    "> [^1]: 引用块里的脚注",
    "> - 引用块里的列表项",
    "> **整行加粗的引用**",
    "> **标签**：引用块里的元信息",
  ];
  for (const s of samples) assert.deepEqual(flaggedLines(s), [], `不应计入：${s}`);
  // 对照：同一句去掉结构形态 → 计入（上面每条确因结构行规则放行）
  assert.deepEqual(flaggedLines("没有句号的普通正文"), [1]);
  // 去掉引用前缀的 **标签**：值 不再是结构行（G9：定义式正文），见下方 G9 用例
  assert.deepEqual(flaggedLines("**标签**：没有句号的值"), [1]);
});

test("句末标点: 不计入——分隔线、fenced 代码块（含围栏行）、缩进代码、YAML frontmatter", () => {
  assert.deepEqual(flaggedLines("正文有句号。\n\n---\n\n* * *\n\n___\n\n正文也有句号。"), []);
  assert.deepEqual(flaggedLines("正文有句号。\n\n```txt\n代码块里没有句号的中文\n```\n\n~~~\n波浪线围栏里也没有句号\n~~~\n\n正文也有句号。"), []);
  assert.deepEqual(flaggedLines("正文有句号。\n\n    四空格缩进的中文没有句号\n\n\tTab 缩进的中文没有句号\n\n正文也有句号。"), []);
  assert.deepEqual(flaggedLines("---\ntitle: 没有句号的中文标题\nauthor: 某人\n---\n\n正文有句号。"), []);
  // 对照：同样几行挪出 frontmatter / 围栏 / 缩进 → 计入
  assert.deepEqual(flaggedLines("正文有句号。\n\ntitle: 没有句号的中文标题"), [3]);
  assert.deepEqual(flaggedLines("正文有句号。\n\n代码块外没有句号的中文"), [3]);
});

test("句末标点: 不计入——去掉行内代码与链接 URL 后不含汉字", () => {
  const samples = [
    "An English line without terminal punctuation",
    "Run `中文命令` now",
    "[a](https://example.com/文档) [b](https://example.com/文档)",
    "（English only, no terminal punctuation）",
  ];
  for (const s of samples) assert.deepEqual(flaggedLines(s), [], `不应计入：${s}`);
  // 对照：汉字在代码之外 → 照常计入
  assert.deepEqual(flaggedLines("运行 `npm install`"), [1]);
});

test("句末标点: 收尾装饰——加粗/斜体收尾符、右引号、右括号（剥掉后再看末字符）", () => {
  const samples = [
    "这是加粗收尾的句子。**",
    "这是下划线加粗收尾的句子。__",
    "这是斜体收尾的句子。*",
    "这是下划线斜体收尾的句子。_",
    "他说：“就这样。”",
    "他轻声说‘好吧。’",
    "他说「就这样。」",
    "他说『就这样。』",
    "右括号紧跟在句号之后。）",
    "半角右括号紧跟在句号之后.)",
  ];
  for (const s of samples) assert.deepEqual(flaggedLines(s), [], `不应计入：${s}`);
  // 对照：同样的装饰、里面没有句末标点 → 仍计入（装饰不替译文补句号）
  for (const s of ["这是加粗收尾但没有句号的句子**", "他说：“就这样”", "右括号前面没有句号）"]) {
    assert.deepEqual(flaggedLines(s), [1], `应计入：${s}`);
  }
});

test("句末标点: 尾部整段括注（金句格式）、剥完为空、冒号引导行、半角句号、行首引用标记", () => {
  const samples = [
    "他总结道，**中文译文。（English original）**", // 金句格式：句号在括注内侧，括注须整段剥掉才看得到
    "他总结道，**中文译文。(English original)**", // 半角括注同理
    "这是一句完整的话。（This is a complete sentence.）",
    "结论如下。（见附录（A 节））", // 一层嵌套括注
    "（译注：原文如此）", // 剥完为空也算
    "他的主要观点如下：", // 冒号结尾的引导行
    "中文句子里夹着 English.", // 半角句号
  ];
  for (const s of samples) assert.deepEqual(flaggedLines(s), [], `不应计入：${s}`);
  // 对照：括注前没有句末标点 → 仍计入
  assert.deepEqual(flaggedLines("他总结道，**中文译文（English original）**"), [1]);
  // 行内收尾的金句：括注剥除生效（独立成行的金句见下方 R4 用例）
  assert.deepEqual(flaggedLines("前文，**中文译文。（English original）**"), []);
  // 行首引用标记：引用的正文照常扫描，行号按原文件计
  assert.deepEqual(flaggedLines("> 有句号的引用正文。\n>\n> 没有句号的引用正文"), [3]);
  assert.deepEqual(findUnterminatedLines("> > 嵌套引用没有句号"), [{ line: 1, text: "> > 嵌套引用没有句号" }]);
});

// ---------- 第 2 轮裁定 R1~R4（真实语料回扫暴露的盲区）：每条规则一对——豁免成立 + 相邻反例没豁免过头 ----------

test("R1 右引号清单补全: 直引号 / ' / 》 / 】 之内有句末标点不计入，之内没有仍计入", () => {
  for (const s of [
    '> "你好，Potato，这是我想让你负责的目标：<goal>。据此给自己挑一个名字和一张头像。"', // …头像。"：译文照原文用直引号
    '> "……直到我们得到一个让我满意的目标吗？"', // 问号 + 直引号
    "他轻声说'好吧。'", // 直单引号
    "我读完了《三体》。", // 》
    "详见【注 1】。", // 】
  ]) {
    assert.deepEqual(flaggedLines(s), [], `不应计入：${s}`);
  }
  // 相邻反例：引号之内没有句末标点 → 仍计入（引号只剥壳，不替译文补句号）
  for (const s of ['他叫我"机器人"', "他轻声说'好吧'", "我读完了《三体》", "详见【注 1】"]) {
    assert.deepEqual(flaggedLines(s), [1], `应计入：${s}`);
  }
});

test("R2 临时标记先去掉: 行内金句带 {golden quote} 收尾不计入，同一行去掉句号后计入", () => {
  assert.deepEqual(flaggedLines("开头。**验证循环是基本构件。（Verification loops are the building block）{golden quote}**"), []);
  assert.deepEqual(flaggedLines("开头。**验证循环是基本构件（Verification loops are the building block）{golden quote}**"), [1]);
  // {slang/idiom} 标记同理（标记同样夹在括注与 ** 之间）
  assert.deepEqual(flaggedLines("我想请你**暂且放下怀疑（suspend your disbelief）{slang/idiom}**。"), []);
  assert.deepEqual(flaggedLines("我想请你**暂且放下怀疑（suspend your disbelief）{slang/idiom}**"), [1]);
  // 相邻反例：标记不是通行证——标记之后还有缺句号的正文 → 仍计入
  assert.deepEqual(flaggedLines("开头。**金句。（Golden）{golden quote}** 后续正文缺句号"), [1]);
});

test("R3 行尾占位符/标签不计入: 槽位与闭合标签收尾放行，占位符不在行尾的正文照常检查", () => {
  for (const s of [
    '> "Potato，我自己通常是这样完成这个目标的：<process>', // 多行提示词在模板槽位处换行
    "第一行<br>",
    '<div align="center">居中的正文</div>', // 行尾 HTML 闭合标签
    '正文收尾</strong>"', // 剥掉引号后是闭合标签
  ]) {
    assert.deepEqual(flaggedLines(s), [], `不应计入：${s}`);
  }
  // 相邻反例：标签不在行尾 / 不是字母开头 → 照常检查
  for (const s of [
    "把 <process> 替换成你自己的流程", // 占位符在行中，行尾是缺句号的正文
    "先看 <div>这里是没有句号的正文",
    "他给我发了 <3", // 非字母开头，不是标签
  ]) {
    assert.deepEqual(flaggedLines(s), [1], `应计入：${s}`);
  }
  // 普通正文行照常检查：有句号即过
  assert.deepEqual(flaggedLines("把 <process> 换成你的流程。"), []);
});

test("R4 独立成行的金句按句子检查: 有句号不计入、缺句号计入；普通整行加粗与 {slang/idiom} 整行加粗仍不计入", () => {
  assert.deepEqual(flaggedLines("**验证循环是基本构件。（Verification loops are the building block）{golden quote}**"), []);
  assert.deepEqual(flaggedLines("**验证循环是基本构件（Verification loops are the building block）{golden quote}**"), [1]);
  // 相邻反例：整行加粗的豁免没有被扩大
  for (const s of [
    "**没有证据，就不算完成**", // 伪标题式整行加粗
    "**暂且放下怀疑（suspend your disbelief）{slang/idiom}**", // 只带 {slang/idiom}：仍是短语
    "**5. SPECIALISTS（每个领域一份）**", // 带括注的伪标题：没有 {golden quote} 标记，仍属整行加粗
  ]) {
    assert.deepEqual(flaggedLines(s), [], `不应计入：${s}`);
  }
});

// ---------- 第 3 轮 G1~G9（评估者实测缺陷 + 边界）：每条一对——新规则成立 + 相邻反例没豁免过头 ----------

test("G1 引用块里的代码: 带引用前缀的围栏与缩进代码不计入；引用块里不在代码块内的正文缺句号仍计入", () => {
  for (const s of [
    "> ```\n> 引用里代码块的中文没有句号\n> ```",
    "> ```js\n> const x = 1\n> 中文注释没有句号\n> ```",
    "> ~~~\n> 波浪线围栏里的中文没有句号\n> ~~~",
    ">     缩进的引用代码没有句号",
    "> > ```\n> > 嵌套引用里的代码中文没有句号\n> > ```",
  ]) {
    assert.deepEqual(flaggedLines(s), [], `不应计入：${s}`);
  }
  // 开围栏带 > 而闭围栏不带也要能闭合：闭合之后的正文照常检查
  assert.deepEqual(flaggedLines("> ```\n> 开围栏带引用标记\n闭围栏不带引用标记的代码行\n```\n正文有句号。\n正文没有句号"), [6]);
  // 相邻反例：引用块里不在代码块内的正文行
  assert.deepEqual(flaggedLines("> ```\n> 代码\n> ```\n>\n> 引用块里不在代码块内的正文没有句号"), [5]);
  assert.deepEqual(flaggedLines("> 引用块里的正文没有句号"), [1]);
});

test("G2 跨行 HTML 注释: <!-- 单独成行的注释直到 --> 都不计入；注释态结束后的正文行照常检查", () => {
  assert.deepEqual(flaggedLines("<!--\n这是跨行注释中间的中文没有句号\n-->"), []);
  // derive-bilingual 生成的披露注释形态
  const tail = "正文有句号。\n\n<!-- derive-bilingual：对齐覆盖率 2/3 节\n- 「某节」：配不齐\n-->\n\n注释后面的正文没有句号\n\n正文也有句号。";
  assert.deepEqual(flaggedLines(tail), [7]);
  assert.deepEqual(flaggedLines("> <!--\n> 引用块里的跨行注释没有句号\n> -->\n>\n> 引用正文没有句号"), [5]);
  // 相邻反例：单行注释不改变状态，前后的正文照常检查
  assert.deepEqual(flaggedLines("正文没有句号\n<!-- 单行注释 -->\n另一行正文也没有句号"), [1, 3]);
});

test("G3 frontmatter 闭合: 前 100 行内有闭合 --- 才跳过且正文照常检查；无闭合时开头的 --- 按分隔线", () => {
  assert.deepEqual(flaggedLines("---\ntitle: 中文标题没有句号\nauthor: 某人\n---\n\n正文有句号。"), []);
  assert.deepEqual(flaggedLines("---\ntitle: 中文标题没有句号\n---\n\n正文没有句号"), [5]);
  assert.deepEqual(flaggedLines("---\n中文没有句号"), [2]);
  // 闭合行恰在第 100 行 → 算 frontmatter；落到第 101 行 → 不算
  const at100 = ["---", "title: 中文标题没有句号", ...Array(97).fill("x"), "---", "中文没有句号"].join("\n");
  const at101 = ["---", "title: 中文标题没有句号", ...Array(98).fill("x"), "---", "中文没有句号"].join("\n");
  assert.deepEqual(flaggedLines(at100), [101]);
  assert.deepEqual(flaggedLines(at101), [2, 102]);
});

test("G4 行尾 HTML 实体: &nbsp; &mdash; &#160; &#xA0; 当收尾装饰剥掉；剥掉后没有句号仍然计入", () => {
  for (const s of ["需要手动刷新页面&nbsp;", "一句话&mdash;", "句尾空格&#160;&#xA0;", "加粗收尾却没有句号**&nbsp;"]) {
    assert.deepEqual(flaggedLines(s), [1], `应计入：${s}`);
  }
  // 相邻反例：实体之前有句末标点 → 通过（实体只是装饰，既不构成句号也不吞掉句号）
  for (const s of ["请手动刷新页面。&nbsp;", "先读这一句话。&mdash;", "句子。&#160;"]) {
    assert.deepEqual(flaggedLines(s), [], `不应计入：${s}`);
  }
});

test("G5 全角列表标记: 1）、全角数字加 ．、)） 认作列表项；小数与紧贴文字的数字行照常计入", () => {
  for (const s of ["1）没有句号的列表项", "１２．全角序号的列表项", "３、顿号列表项没有句号", "１) 半角括号全角数字"]) {
    assert.deepEqual(flaggedLines(s), [], `不应计入：${s}`);
  }
  // 相邻反例：半角 . ) 后没有空格（小数 / 紧贴文字）不是列表；序号后面直接接文字也不是
  for (const s of ["2.5 亿人使用的服务没有句号", "1)括号紧贴文字", "１２３４年的事情没有句号"]) {
    assert.deepEqual(flaggedLines(s), [1], `应计入：${s}`);
  }
});

test("G6 逗号/顿号收尾: 跨行句子的中间行不计入；在其他位置折行的续行仍计入", () => {
  for (const s of ["上一句还没说完，", "还有并列的几项没有列完、", "他说“先别急，”"]) {
    assert.deepEqual(flaggedLines(s), [], `不应计入：${s}`);
  }
  // 相邻反例：只豁免这两种——半角逗号、无标点折行的续行照常计入；连写三行无句号仍 FAIL
  assert.deepEqual(flaggedLines("以半角逗号收尾,"), [1]);
  assert.deepEqual(flaggedLines("上一句还没说完\n下半句在下一行"), [1, 2]);
  const runon = "第一行没有句号\n第二行也没有句号\n第三行还是没有句号";
  assert.deepEqual(flaggedLines(runon), [1, 2, 3]);
  assert.equal(verify(O_PLAIN, runon).passed, false);
});

test("G7 setext 标题: 下一行是 === / --- 下划线时本行是标题；下划线之下是正文", () => {
  assert.deepEqual(flaggedLines("标题文字\n===\n\n正文没有句号"), [4]);
  assert.deepEqual(flaggedLines("小节标题\n---\n正文也没有句号"), [3]);
  assert.deepEqual(flaggedLines("> 引用块里的标题文字\n> ===\n>\n> 引用正文没有句号"), [4]);
  // 相邻反例：下划线不足 3 个 / 行内还有别的字符 → 不是标题，两行都按正文检查
  assert.deepEqual(flaggedLines("标题文字\n=="), [1]);
  assert.deepEqual(flaggedLines("标题文字\n=== 后面还有别的字符"), [1, 2]);
});

test("G8 无前导竖线的表格: 含 | 且下一行是分隔行 → 表头并进入表格态，到空行或不含 | 的行为止", () => {
  assert.deepEqual(flaggedLines("列一 | 列二\n--- | ---\n单元格甲 | 单元格乙\n第二行也没有句号 | 列\n\n表格后面的正文没有句号"), [6]);
  assert.deepEqual(flaggedLines("| 列一 | 列二 |\n| :---: | ---: |\n| 甲 | 乙 |"), []);
  // 相邻反例：含 | 但下一行不是分隔行 → 不是表格；表格态在不含 | 的行结束，该行照常检查
  assert.deepEqual(flaggedLines("按 a|b 分隔的正文没有句号\n下一行不是分隔行"), [1, 2]);
  assert.deepEqual(flaggedLines("列一 | 列二\n--- | ---\n甲 | 乙\n表格结束后的正文没有句号"), [4]);
});

test("G9 **标签**：值 的豁免只给带引用前缀的行: 不带的计入，带的仍不计入", () => {
  assert.deepEqual(flaggedLines("**核心观点**：这是正文第一句后面没有句号"), [1]);
  assert.deepEqual(flaggedLines("> **来源**：https://example.com"), []);
  // Step 10 元信息头形态
  const head = "> **原文**：Example Title\n> **作者**：\n> **来源**：https://example.com\n> **字数**：3,303（中文）\n\n---\n\n正文有句号。";
  assert.deepEqual(flaggedLines(head), []);
  // 相邻反例：带句号的加粗标签行照常通过——上一条计入是因为缺句号，不是因为形态
  assert.deepEqual(flaggedLines("**核心观点**：这是正文第一句。"), []);
});

test("句末标点: maxUnterminated 参数生效（传 0 时 1 行缺失即 FAIL；放宽后 3 行只 WARN）", () => {
  const one = "有句号的段落。\n\n没有句号的段落";
  assert.equal(verify(O_PLAIN, one).passed, true);
  const strict = verify(O_PLAIN, one, { maxUnterminated: 0 });
  assert.equal(strict.passed, false);
  assert.deepEqual(strict.fails.map((f) => f.check), ["terminal-punct"]);
  const three = "缺句号一\n\n缺句号二\n\n缺句号三";
  assert.equal(verify(O_PLAIN, three).passed, false);
  const loose = verify(O_PLAIN, three, { maxUnterminated: 5 });
  assert.equal(loose.passed, true);
  assert.deepEqual(loose.fails, []);
  assert.equal(loose.warns.length, 1);
});

test("句末标点: stats 暴露 unterminatedCount / maxUnterminated（默认 2，非法阈值回落默认）", () => {
  const t = "有句号。\n\n缺句号一\n\n缺句号二\n\n缺句号三";
  const r = verify(O_PLAIN, t);
  assert.equal(r.stats.unterminatedCount, 3);
  assert.equal(r.stats.maxUnterminated, 2);
  assert.equal(verify(O_PLAIN, t, { maxUnterminated: 10 }).stats.maxUnterminated, 10);
  // 非法阈值不得把硬判关掉（NaN / 负数 → 默认 2 → 仍 FAIL）
  for (const bad of [NaN, -1, "3", 2.5]) {
    const x = verify(O_PLAIN, t, { maxUnterminated: bad });
    assert.equal(x.stats.maxUnterminated, 2, `非法值 ${String(bad)} 应回落默认`);
    assert.equal(x.passed, false);
  }
});
