# 术语候选规则重标（TC-A-11：候选单元改造与重标）

任务卡：TC-A-11（卡面与执行记录在 `HANDOFF.md` §4.1；用户 2026-12-09 裁定 #7）。数据：5 个已交付运行（refined-stock，只读）+ 夹具 `many-01.md`。上一轮标定（TC-A-04，单词候选）的结论、分类口径（`calibration-TC-A.md` §2.4）与占比口径（§2.5）本文沿用，不重述。
本文的数字表、清单表、规则全文由 `docs/term-consistency/measure/calibration.mjs` 从代码与 `calibration-TC-A-11.labels.json` 生成（模板 `measure/calibration-TC-A-11.template.md` 里的占位符由脚本填入），不手抄；重新生成的命令见 §2.7。手写的只有结论与说明。**规则冻结在标签第 5 轮（终稿）**，第 5 轮之后没有再调规则。

## 1. 结论摘要

### 1.1 关卡：过门

候选单元改成"名字跨度"、落位加"语境内的词级包含"（以下称变体 A），再叠加"小写佐证"（变体 B）。六个轮次逐轮的关卡数字（分子分母取自各轮存下的清单 × 人工分类）：

{{gen:variant-summary}}

读法：

- **变体 A 过不了门**：5 运行口径的噪声占比第 0 轮 35.9%、第 2 轮 36.6%（加夹具 29.2% / 29.4%），两轮都 >30%，按 D11 属于"两轮调不好"。加夹具口径虽在 30% 以内，但关卡要求两个口径都 ≤30%。
- **变体 B 过门**：第 1 轮 5 运行 1/23 = 4.3%、6 语料 1/30 = 3.3%；语法修订后的第 3 轮与终稿第 5 轮是 5 运行 1/24 = **4.2%**、6 语料 1/31 = **3.2%**。
- 终稿的关卡清单 6 语料 31 条：真空档 25、已登记异形 5、噪声 1（另 1 条已登记异形带存疑标记）。唯一一条噪声是 claude-code-team 的 `PAGE`（全大写，小写佐证管不了，见 §2.3）。分语料数字见 §4。
- 第 4 轮是量过不采用的对照（§2.5），不参与选型。

### 1.2 选了哪个、为什么

**选变体 B，终稿取标签第 5 轮。**

- 变体 A 剩下的噪声不是再调一轮停用表能掉的：第 2 轮（语法已与终稿相同）的 15 条噪声里，State-of-AI 11 条、claude-code-team 4 条，除 `PAGE` 外全是图表标签与粗体小标题里的普通词（`Build`、`Coding`、`Model`、`Revenue`、`Code`、`Security`……）和报告自身名称的片段（`AI Report`、`State`）——它们被文档用大写排了出来，但文档平时也把它们当普通词用。小写佐证正是为这一类写的：杀掉其中 14 条（§6）。
- 代价几乎不在真实运行里：5 个运行上，变体 A（第 2 轮）与变体 B（第 5 轮）的 ≥3 带清单里真空档都是 18 条，一条没少；少的是噪声 14 条、已登记异形 3 条（`Build` / `Deploy` / `Test`，登记的是 `Stage N: …`）。被小写佐证杀掉的 ≥3 带真空档 3 条全在夹具：`Memory`、`Session`、`Tier`——"首字母大写的普通词被文档当专名用"这一类。（这 3 条是相对终稿语法下的变体 A 而言；其中 `Session` 在变体 A 下才成为候选，不在 TC-A-04 的旧清单里——按旧清单算，被淘汰的是 §5 的 2 条：`Memory`、`Tier`。）真实运行里被杀的真空档只有 1 条，在 State-of-AI 的频次 2 带：`System 2`（技术名，频次 2，本就不进关卡；§6 逐条）。
- 两个机制各自的贡献并不对称，如实记在 §2：跨度语法解决了大头（多词专名整串落位，碎片不再入候选），语境内包含在 ≥3 带只多落位 2 条、≥2 带多落位 7 条，小写佐证只做减法（候选 5 运行 915 → 765）。

### 1.3 评估标准逐条

| 评估标准（任务卡） | 结果 | 证据 |
|---|---|---|
| 噪声占比在"5 运行合计"与"加夹具合计"两个口径下都 ≤30% | 满足（终稿 4.2% / 3.2%） | §1.1 |
| 既有真空档不丢，去向逐条有交代 | 满足：≥3 带 17 条里 15 条仍是 ≥3 带未落位，出关 2 条逐条列出；=2 带 23 条逐条有去向；被小写佐证淘汰的 2 条（都在夹具）逐条列出 | §5 |
| 点名 7 词里在新设计下频次仍 ≥3 的仍是 State-of-AI 的未落位 | 满足：7 词频次都是 3 或以上，全部在未落位清单 | §7 |
| 规格与代码一致；termbase.test.mjs 全绿，handoff / final-gate / status / verify-mech 不被带红 | 满足 | §8、§9 |
| 标定前后 refined-stock 的 `git status --porcelain` 输出相同 | 满足：前后都是空 | §10 |

### 1.4 需要用户确认的事（本卡没有擅自做）

- **小写佐证是裁定 #7 之外新增的机制**。没有它过不了门；有了它，"首字母大写的普通词被文档当专名"的一类不再进候选（夹具的 `Memory`、`Session`、`Tier`）。逐条的边际效果在 §6——进 TC-A-05（终检接入）之前要用户确认采用不采用。
- 终检接入（TC-A-05）、文档登记（TC-A-09）不在本卡，没有碰。

## 2. 设计：三个机制与取舍

规则全文在 §8（S3 / S6 修订稿 + 代码逐字），这一节只说每个机制治什么、代价是什么。例子里的条目都能在 §3–§6 的表里对上。

### 2.1 机制一：名字跨度作候选单元

- **治什么**：TC-A-04 终稿噪声的 79% 是多词专名的碎片（`Code` ← Claude Code、`GPT` ← GPT-5.5）——候选是单个词、落位是整串相等，多词专名只能以碎片出现。候选单元改成"名字跨度"：连续的名字词元并成一个候选（`Claude Code`、`Nathan Benaich`、`GPT-5.5`、`APEX-Agents`、`Evo 1`、`Gemma 3 270M`），已登记的多词专名整串落位，未登记的以整串出现在清单上。一个词元的出现只属于它所在的那一个跨度，碎片不再是候选。
- **语法**（全文见 §8.1）：名字词元是 camel / caps / medial 三种形状之一的大写词，可带"单个大写字母 + 连字符"的前缀与"连字符 + 大写或数字开头"的尾段（版本号跟着尾段）；数字词元只作跨度的夹层或结尾；词元之间只认一个空格，或两侧各一个空格的 `&` `+` `·`；不跨行。小写连接词（of / for / and）不吸收：`OpenAI and Anthropic` 是并列的两个名字，`Center for AI Safety` 被拆成 `Center` 与 `AI Safety`——后者交给机制二。
- **相对 TC-A-04 的三处语法修订**（标签第 2 / 3 轮起，终稿沿用）：① medial 的词尾后面可以直接跟连字符（`Terminal-Bench`、`Weight-Space Programming` 整串成候选）；② 词元可以起于小写字母后的连字符（`non-OpenAI` 里的 `OpenAI` 仍是候选；大写字母或数字后的连字符仍然拦——`Qwen3-GPT` 里的 `GPT` 是别的词的尾段）；③ 跨度不以句首功能词起头（`…same QA dataset The QA dataset` 里 `The QA` 不再吞掉 `QA`；连续几个都剥，`The New York Times` 读成 `York Times`）。各修订带来的候选增减见 §2.4。
- **停用表**：单词跨度看词元本身（基形命中也算）；多词跨度只在名字词元全部命中、或整串命中时才丢弃。为什么：`August 2026` / `Stage 3` / `Part III` 这类日期与编号整串丢掉，而 `AI Safety Institute` 这种以停用词开头的真名字不会被静默丢掉。为此停用表补了两条多词地名 `United Kingdom`、`European Union`（256 → 258 条）；在 6 个语料上这两串本来就不是候选，补表后候选与清单逐条不变（§2.4 末表）。
- **不变的部分**：位置规则（白名单）作用于跨度的**起点**；camel / caps 起头的跨度不需要位置规则（与 TC-A-04 一致：图表标签里独占一行的 `GPT-5.5` 仍是候选）；D13 不变——标题行不产候选，已入候选的跨度在标题行里的出现计入频次与首现 chunk。

### 2.2 机制二：语境内的词级包含

- **治什么**：跨度语法吸收不了名字里的小写词与连接词（`SK hynix`、`Center for AI Safety`、`League of Legends`）、所有格与括注（`Liars' Bench`、`Pair(s)`）、带冒号的阶段名（`Stage 3: Build`）、以 `The` 起头的刊名（`The Economist`）——这些名字里的名字词元仍是单词候选，整串相等接不住。候选的**每一处**出现都落在某条已登记多词条目的一处出现之内时，它并没有被单独使用，译法随那条条目走，算落位。
- **为什么必须是"每一处"**：无条件的词级包含会把真缺口藏起来。State-of-AI 里 `Google` 单独用了 19 次（TC-A-04 时 23 次），只登记了 `Google DeepMind`——单独使用就是缺口，不能算落位。
- **条目的出现怎么认**（全文见 §8.2）：条目原文按空白拆段、段间允许同一行内的任意空白、大小写不敏感、两端以字母数字为界、后面不紧跟 `.数字`；只有含 ≥2 个字母数字段的条目参与；必须是同一条目的一处出现包住整条候选，相邻两条拼起来不算；条目逐条各扫一遍（嵌套的 `SWE-bench` 与 `SWE-bench Lite` 都登记时，长条目的出现不丢）。`ignored` 与 `scoped` 不作包含的条目。
- **规模**（终稿，同一批候选分别用只看登记表的 `resolveCoverage` 与多一条包含的 `judgeCoverage` 判，落位数的差）：

{{gen:containment}}

  如实记：≥3 带靠语境内包含落位的只有 2 条（State-of-AI 1、claude-code-team 1），≥2 带另有 7 条（末列）。TC-A-04 清单里大量的已登记异形——`GPT` ← GPT-5.5、`Nathan` / `Benaich` ← Nathan Benaich 这类——是靠机制一整串相等落位的（`GPT-5.5`、`Nathan Benaich`、`APEX-Agents` 本身就登记在 State-of-AI 的 keep-list 里），不是靠这一条。

### 2.3 机制三：小写佐证

- **规则**：候选里的每个字母词（全大写的词不参与），若在同一语料的视图（正文 + 标题行，与候选同一个剥离后的视图）中也以小写整词出现，说明文档把它当普通词用——全是这种词的候选不入候选。
- **为什么看整个候选而不是逐词**：多词专名多由普通词拼成（`Claude Code`、`Hugging Face`、`Air Street Capital`），逐词淘汰会把名字拆散；只要候选里有一个词文档从不当普通词用（`Claude`、`Hugging`），整条就还是名字。
- **为什么全大写的词不参与**：它们的小写形会撞上别的词（`NAV` 撞 `nav`、`RAM` 撞 `ram`），小写出现说明不了什么。代价是只剩全大写词的普通词淘汰不了——终稿唯一的噪声 `PAGE`（网页导航文字 Home PAGE 的大写）就是这一类残留。
- **为什么只看剥过代码与 URL 的视图**：URL、裸域名、行内代码、围栏里的小写不是"文档把它当普通词用"。
- **代价**：首字母大写的普通词被文档当专名用的一类（夹具的 `Memory`、`Session`、`Tier`）不再进候选——这一类靠大写规则本来就抓不准，计划里归批 B 的定义句观测（T3）。真实运行里被杀的真空档是 State-of-AI 频次 2 带的 `System 2`（技术名，2 次）。被杀的真空档逐条见 §6。
- **量过的放宽不采用**：把佐证改成"小写次数不少于大写次数才淘汰"，想把 `Memory`、`Tier` 救回来——量出来与不含佐证的第 2 轮逐格相同，一条也没淘汰（第 4 轮，§1.1）。

### 2.4 语法修订的效果（同一变体相邻两轮的候选差）

三处语法修订同时改、一起量：不含佐证的变体是第 0 轮 → 第 2 轮，含佐证的是第 1 轮 → 第 3 轮；终稿相对第 3 轮只多了两条停用表条目。清单 (a)(b) 的增减一并列出。

{{gen:revision-diffs}}

读法（以含佐证的第 1 轮 → 第 3 轮为例）：

- 新增的候选是三处修订各自的结果（State-of-AI 的例子，上下文逐条看过）：① medial 词尾后面可以跟连字符——`Boltz-2`、`Gemma-3-12B`、`Llama-3-8B`、`Riemann-Bench`、`Meta-Harness`，连字符后是小写的 `Tamagotchi`-like 也算；② 小写字母后的连字符不再拦——`Ex-MongoDB CEO CJ Desai` 里的 `MongoDB CEO CJ Desai`；③ 剥掉句首功能词后露出来的——`With GPT-5.2` 的 `GPT-5.2`、`The Kospi` 的 `Kospi`、`Their Director` 的 `Director`，以及下一条里的 `Economist`、`Dalles`、`Jersey`、`FORCE`。
- 消失的候选是被并成整串或被剥掉功能词后的旧形态：`The Dalles` → `Dalles`、`The Economist` → `Economist`、`New Jersey` → `Jersey`、`CEO CJ Desai` → `MongoDB CEO CJ Desai`、`The Python` → `Python`、`The QA` → `QA`。
- 关卡清单的增减很小：含佐证的两个轮次之间只有 5 处——State-of-AI 的 =2 带 `FORCE` 进、`IN FORCE` 出；AI-Native-SDLC 的 =2 带 `UI` 进；weight-space 的 ≥3 带 `QA` 进（旧真空档重新入关，§5）、=2 带 `The Python` 出。

### 2.5 量过不采用的

- **小写佐证的放宽版**（标签第 4 轮，variant 记作 xB）："小写次数不少于大写次数才淘汰"。数字与不含佐证的第 2 轮逐格相同、候选逐条相同——不采用。
- **多词跨度一律要过位置规则**（实现者在代码注释里的记录，本卡收尾未复算）：关卡清单逐条相同，按任务卡原文"位置规则作用于跨度的起点"取与现行一致——camel / caps 起头的跨度免检。
- **停用表去掉 114 个句首功能词**（同上，实现者的记录）：有了小写佐证之后它们作为停用条目已是冗余的（6 个语料的候选逐条相同）；留下是因为跨度语法要用同一份表判断"不以句首功能词起头"。

### 2.6 轮次编号与原型模块的对应

标签文件的轮次编号（0–5）是本文的统一叫法。各轮 `note` 是实现者当时记的内部轮次，与本文的编号不一致，读法如下（§3 各轮表头括号里就是 `note` 原文）：

| 标签轮次 | 变体 | 与终稿的差别 | note 里的内部叫法 | 量用的原型模块（在存档 `tca11-scratch-2026-12-11.tgz` 内；2026-12-13 清理后不在工作区，git 历史的 `ab19366` 里有） |
|---|---|---|---|---|
| 第 0 轮 | A（不含小写佐证） | 语法第一版，停用表 256 条 | "第 0 轮·变体 A" | `tca11/r0A/termbase.mjs` |
| 第 1 轮 | B（含小写佐证） | 语法第一版，停用表 256 条 | "第 0 轮·变体 B" | `tca11/r0B/termbase.mjs` |
| 第 2 轮 | A | 语法与终稿相同，停用表 256 条 | "第 1 轮·不含佐证的对照" | `tca11/r1A/termbase.mjs` |
| 第 3 轮 | B | 语法与终稿相同，停用表 256 条 | "第 1 轮" | `tca11/r1B/termbase.mjs` |
| 第 4 轮 | 对照（量过不采用） | 小写佐证换成放宽版 | "对照（量过不采用）" | `tca11/rxE2/termbase.mjs` |
| 第 5 轮 | B（**终稿**） | 第 3 轮 + 停用表补两条多词地名（258 条） | "第 2 轮（终稿）" | `tca11/r2B/termbase.mjs` |

- 每轮量用的模块由标签里的 `termbaseSha`（模块文件 sha1 前 12 位）标识，就是 §3 各轮表头的 "termbase sha"。收尾时核对：存档里上表六个模块的 sha1 前 12 位与各轮 `termbaseSha` 逐一相同。
- 两个变体的数字出处：变体 A 是第 0 轮（`r0A`）与第 2 轮（`r1A`），变体 B 是第 1 轮（`r0B`）、第 3 轮（`r1B`）与第 5 轮（`r2B`）。
- **存档里 `final/` 不是终稿**：`final/coverage.mjs` 是落回仓库过程中试过的"交替正则一次扫完"版本，嵌套条目会丢长条目的出现（短条目排在前面时），已放弃。终稿以 `r2B/termbase.mjs` 与仓库的 `scripts/termbase.mjs` 为准；收尾时用这两个模块在 6 个语料上逐条比对，候选与 minFreq 1 / 2 / 3 的判定（含 warns）全部相同。

### 2.7 语料、读法与重跑

- 语料与短 id 同 TC-A-04：`State-of-AI-Report-2026`（soai）、`AI-Native-SDLC-playbook-r2`（sdlc）、`weight-space-programming`（wsp）、`how-the-claude-code-team-does-code-review`（ccr）、`commerce-agents-anatomy`（com）；夹具 `many-01.md`（fx），在内存里按二级 ATX 标题切成 23 个 chunk（切法同 TC-A-04 §2.2，切分后拼接与原文逐字节相同）。
- 读法与 termbase.mjs 的 CLI 同口径，只 import 纯函数：候选用 `extractTermCandidates`；落位用 `judgeCoverage`（minFreq 3 / 2 / 1 各跑一次）——语境内包含要读原文才判得了，单调 `resolveCoverage` 拿不到出现位置。
- 分类：沿用 TC-A-04 的标签（同语料同词直接沿用），新增的候选逐条人工分类；标签文件 `meta.aOnly` 为真——只要求 ≥3 带（(a) 清单）分类齐全，频次 2 带不分类。被小写佐证杀掉的 (a) 清单项都有分类；终稿那一对里频次 2 带被杀的 11 条，收尾时补了其中 7 条的分类（读了上下文，逐条理由在标签里；§6）——不补这一节就答不全"杀了哪些真空档"。
- 只读纪律见 §10。

{{gen:anomalies}}

重新生成本文（手写部分在 `docs/term-consistency/measure/calibration-TC-A-11.template.md`）：

```
node docs/term-consistency/measure/calibration.mjs \
  --labels docs/term-consistency/measure/calibration-TC-A-11.labels.json \
  --assemble docs/term-consistency/measure/calibration-TC-A-11.template.md \
  --out docs/term-consistency/calibration-TC-A-11.md
```

同一条命令不带 `--assemble` / `--out` 时只校验：分类齐全，且当前 `scripts/termbase.mjs` 的数字表与标签末轮（第 5 轮）一致——不一致报错 exit 1（规则改了或代码漂移）。复现某一轮：把存档里对应的模块解到 refined-stock 之外（须与 `cli-guard.mjs` 同目录），`--termbase <该模块>`，数字表应与 §3 该轮一致。

## 3. 各轮数字表

### 3.1 每轮一份

列的含义同 TC-A-04 §3.1：候选与三类各多少；频次 ≥3 的考察数、落位数、未落位数；频次 ≥2 的考察数与未落位数、其中恰为 2 的；四类 WARN；⑧ 的对象数与被列为混用数（夹具无译文，记"—"）。⑧ 本卡不接入、不分类，两列只作规模参照。括号里是该轮的 `note` 原文（内部轮次编号，读法见 §2.6）与量用模块的 sha。

{{gen:rounds-table}}

### 3.2 逐轮逐语料的噪声占比（(a) 清单 × 人工分类）

{{gen:round-ratios}}

### 3.3 候选的构成（终稿）

全部候选里多词跨度、带数字词元的跨度、带连字符的跨度各多少。

{{gen:span-stats}}

### 3.4 噪声主因（逐轮）

{{gen:noise-causes}}

## 4. 关卡清单全量及人工分类（终稿）

分语料的分类构成与占比（过门看"5 运行合计"与"6 语料合计"两行）：

{{gen:ratios}}

单语料那几行是"否"的，是分母太小：AI-Native-SDLC 只有 1 条（已登记异形、带存疑），claude-code-team 只有 1 条（噪声 `PAGE`）。关卡口径是两个合计，单语料不单独构成失败。

终稿 (a) 清单（6 语料 31 条），逐语料、按词的码位序：

{{gen:a-list}}

已登记异形 5 条（词条是专名、那次运行也登记了，只是形态不同；在真实使用中会成为关卡上的 FAIL，评审者得逐条写 ignored）：

{{gen:variants}}

存疑 1 条：

{{gen:doubts}}

## 5. 既有真空档的去向

任务卡的硬约束：TC-A-04 终稿标签里标成真空档的词，在新设计下逐条有交代，不许静默消失。下表由脚本从旧标签文件（`calibration-TC-A.labels.json` 末轮）与当前模块算出。去向类别：

- **仍是 ≥3 带未落位** / **降到或留在频次 2 带** / **降到频次 1**：都还在未落位清单上（频次 1 的候选件照列，只是不进关卡）。
- **被小写佐证淘汰**：有意的取舍，原分类与理由在"旧理由"列。
- **不再是候选**：出现全部并入了某个多词跨度（右列给出含它的跨度、频次与状态），或没过位置规则。

{{gen:old-gaps}}

读法：

- **≥3 带 17 条（5 运行）里 15 条仍是 ≥3 带未落位**——任务卡"在新设计下频次仍 ≥3 的必须仍是未落位"成立。出关的 2 条：`Wren`（State-of-AI，3 → 2：有一处并进了 `PolyAI Wren`，仍以 `Wren` 留在 =2 带）与 `AGI`（State-of-AI，7 处里 6 处在已登记的 `ARC-AGI-2` / `ARC-AGI-3` 里、随整串落位，1 处在图表标签 `AGI 2027` 里，频次 1）。
- 夹具的 10 条里 7 条仍是未落位；`QA` 降到 =2 带；`Memory`、`Tier` 被小写佐证淘汰（§6）。
- **=2 带 23 条（5 运行）没有一条出关到"看不见"**：13 条仍留在 =2 带；4 条降到频次 1（`AUC` → `AUC 0.86`、`EV`、`Jensen`、`Senate`）；6 条并入多词跨度——其中 commerce-agents 的 4 个人名碎片并成了 2 个整名候选 `Ali Shazal`、`Matthew Koen`（各频次 2，仍是 =2 带未落位），`CEO` 并入 `MongoDB CEO CJ Desai`、`GitHub` 并入 `Claude Code GitHub Action`（已落位）与 `GitHub Action`。

## 6. 小写佐证的边际效果

相对同语法的不含佐证对照，小写佐证只做减法（新增恒为 0）。两对：第 0 轮 → 第 1 轮（语法第一版），第 2 轮 → 第 5 轮（终稿语法；第 5 轮与第 3 轮逐条相同，也就是"第 2 轮 → 第 3 轮"）。

{{gen:evidence}}

读法（终稿那一对）：

- **杀掉的 (a) 清单项 20 条**：噪声 14（State-of-AI 11、claude-code-team 3）、已登记异形 3（AI-Native-SDLC 的 `Build` / `Deploy` / `Test`）、**真空档 3（都在夹具）**。
- **被杀的真空档逐条**：`many-01.md` 的 `Memory`（存储后端专名，与 JSONL、SQLite 并列作后端名）、`Session`（文中自造的实体名，schema 名）、`Tier`（文中自造的测试分级名 Tier A / B / C 的核心词）。三条都是"首字母大写的普通词被文档当专名用"——文档别处也用小写的 memory / session / tier（佐证正是据此淘汰的）。5 个真实运行的 ≥3 带清单里没有真空档被杀。
- 频次 2 带另有 11 条候选被淘汰，全部有分类：噪声 7（State-of-AI 的 `AI Report 2026`、`Data Center`、`Bench`、`Generate`、`Pass`、`Verify`，AI-Native-SDLC 的 `AI-Native SDLC`）、已登记异形 3（State-of-AI 的 `AI Act` ← EU AI Act、`Claude Opus 5` ← Opus 5、`Large 4 Preview` ← Mistral Large 4 Preview）、**真空档 1：State-of-AI 的 `System 2`**（System 2 / System 1 architecture，技术名）。这一频带本就不进关卡（N=3），但候选件上不再列它们。
- 不受小写佐证影响的 (a) 项逐条列在各语料的"不受影响"里；其中 `PAGE` 是它管不了的残留。

这一节是用户决定采不采用小写佐证的依据。采用：真实运行的 ≥3 带清单上真空档一条没少，少 14 条噪声与 3 条假 FAIL；代价是夹具 ≥3 带的 3 条真空档与 State-of-AI 频次 2 带的 1 条真空档（`System 2`）不再进候选。不采用：变体 A 的 5 运行噪声占比 36.6%，过不了门。

## 7. 点名 7 词的状态

{{gen:named7}}

7 词在终稿下频次都是 3 或以上，全部仍是 State-of-AI 的未落位候选，分类都是真空档。`Zuckerberg` 仍是标题行 1 次 + 正文 2 次（D13）。

## 8. 规则终稿（S3 / S6 修订稿）

§8.1、§8.2 是给执行计划 §3 的修订稿，写到别人照着能实现；§8.3 的代码由脚本从 `scripts/termbase.mjs` 逐字取，两者收尾时逐条对照过。§8.4 是随本卡并入的 S2 小改动，与 TC-A-11 的规则无关。

### 8.1 S3 候选提取（修订稿）

`extractTermCandidates(chunks)`，入参 `[{ nn, text }]`（按 nn 升序；函数内再排一次，`firstNn` 不依赖调用方）→ `{ candidates: [{ term, count, firstNn, kind }] }`，按 term 码位序。**签名与返回结构不变**，`term` 可以是多词的名字跨度。chunk 文件名规则 `chunk-(\d{2,3})X?-`、视图 `candidateView`（围栏 / 行内代码 / URL / 裸域名 / HTML 标签五步剥离，标题行单独存放）与 TC-A-04 终稿逐字相同。

**(1) 词元。** 逐行匹配 `TOKEN_RE`（标志 `g`），每个命中是一个词元：`name` 组命中是名字词元，`number` 组命中是数字词元。左列是记号（助记，不是语法的一部分），右列是正则源文；`NAME_TOKEN` 与 `TOKEN_RE` 里的大写记号代入各自的源文。

```
CAMEL         [A-Z][a-z0-9]+(?:[A-Z][A-Za-z0-9]*)+(?![A-Za-z0-9\u00C0-\u024F])
CAPS          [A-Z]{2,}(?![A-Za-z0-9])
MEDIAL        [A-Z][a-z]{2,}(?![A-Za-z\u00C0-\u024F])
PIECE         -[A-Z0-9][A-Za-z0-9]*(?:\.[0-9]+)*
NUMBER        (?<![A-Za-z0-9.,])[0-9]+(?:[.,][0-9]+)*[A-Za-z]{0,3}(?![A-Za-z0-9%])
NAME_TOKEN    (?<![A-Za-z0-9])(?<![A-Z0-9]-)(?:[A-Z]-(?=[A-Z]))?(?:(?<camel>CAMEL)|(?<caps>CAPS)|(?<medial>MEDIAL))(?:PIECE)*
TOKEN_RE      (?<name>NAME_TOKEN)|(?<number>NUMBER)
```

`NAME_TOKEN` 代入后的全文，以及 `TOKEN_RE` 代入后的全文（后者的标志是 `g`）：

```
(?<![A-Za-z0-9])(?<![A-Z0-9]-)(?:[A-Z]-(?=[A-Z]))?(?:(?<camel>[A-Z][a-z0-9]+(?:[A-Z][A-Za-z0-9]*)+(?![A-Za-z0-9\u00C0-\u024F]))|(?<caps>[A-Z]{2,}(?![A-Za-z0-9]))|(?<medial>[A-Z][a-z]{2,}(?![A-Za-z\u00C0-\u024F])))(?:-[A-Z0-9][A-Za-z0-9]*(?:\.[0-9]+)*)*
(?<name>(?<![A-Za-z0-9])(?<![A-Z0-9]-)(?:[A-Z]-(?=[A-Z]))?(?:(?<camel>[A-Z][a-z0-9]+(?:[A-Z][A-Za-z0-9]*)+(?![A-Za-z0-9\u00C0-\u024F]))|(?<caps>[A-Z]{2,}(?![A-Za-z0-9]))|(?<medial>[A-Z][a-z]{2,}(?![A-Za-z\u00C0-\u024F])))(?:-[A-Z0-9][A-Za-z0-9]*(?:\.[0-9]+)*)*)|(?<number>(?<![A-Za-z0-9.,])[0-9]+(?:[.,][0-9]+)*[A-Za-z]{0,3}(?![A-Za-z0-9%]))
```

- **名字词元** = camel / caps / medial 三种形状之一的大写词。形状正则与 TC-A-04 终稿相同，只改一处：medial 的词尾后面可以直接跟连字符（原为 `(?![A-Za-z\u00C0-\u024F-])`）。为什么：`Terminal-Bench`、`Weight-Space` 的首段是 medial，不认它整串就成不了候选。连字符后是小写则尾段不吸收，只留首段（`Agent-based` → `Agent`）。词尾边界含拉丁扩展字母的原因不变（`Erdős` 不截成 `Erd`）。
- **附件①**：单个大写字母 + 连字符的前缀（`(?:[A-Z]-(?=[A-Z]))?`）：`V-JEPA`、`R-Zero`。为什么：`V` 单独不是任何形状，但 `V-JEPA` 是登记的整串。
- **附件②**：连字符 + 大写或数字开头的尾段，可多段，版本号跟着尾段（`PIECE`）：`GPT-5.5`、`ARC-AGI-2`、`TTT-Discover`、`Gemma-3-12B`。
- **词元不得起于字母或数字之后**（`(?<![A-Za-z0-9])`），**也不得起于大写字母或数字后的连字符之后**（`(?<![A-Z0-9]-)`）。为什么：`Qwen3.5-397B-A17B` 里的 `A17B`、`Qwen3-GPT` 里的 `GPT` 是别的词的尾段，不是名字。小写字母后的连字符不拦：`non-OpenAI`、`pre-ChatGPT` 里的名字仍是名字。
- **数字词元** = 版本号、参数量（`Evo 1`、`Opus 4.5`、`Gemma 3 270M` 里的 `3` 与 `270M`）；前面不能是字母、数字、逗号或小数点；结尾可以带至多 3 个字母（`270M`、`397B`）；百分数不算（`(?![A-Za-z0-9%])`）。为什么：图表标签 `GPT-5 30%` 不该并成一条。

**(2) 基形、类别、词元停用。**

- 基形：词元以"大写字母 + 连字符"起头（`/^[A-Z]-/`）则去掉前两个字符（`text.slice(2)`），再取第一个连字符之前的部分（`text.split("-")[0]`）。
- 类别：词元命名的分组（camel / caps / medial）。
- 词元停用：`STOP.has(词元原样) || STOP.has(基形)`。

**(3) 跨度。** 一行之内，从左到右、互不重叠。

- 跨度从一个名字词元起头，往后依次看相邻的词元：下一个是名字词元、中间隔**恰一个空格**或一个连接符（两侧各一个空格的 `&`、`+`、`·`，`/^ [&+·] $/`）→ 并入；下一个是数字词元、中间隔恰一个空格 → 并入；否则跨度结束。不跨行。所以 `Evo 1`、`Opus 4.5`、`Gemma 3 270M`、`Hellman & Friedman`、`Nathan · Benaich` 各是一条跨度。
- 小写词（包括 of / for / and）不是词元。为什么：`X and Y` 是并列的两个名字（`OpenAI and Anthropic`），并成一条是假跨度；`X of Y` 的零件靠语境内包含落位。
- **不以句首功能词起头**：跨度里名字词元多于一个时，起头的名字词元若基形（转小写）在句首功能词表里，就把它剥掉、从下一个名字词元起算；连续几个都剥；剥到只剩一个名字词元为止。比对大小写不敏感。为什么：这些词夹在大写词前面只可能是粘连的句首或伪标题（`…same QA dataset The QA dataset`），让它们起头会把真名吞进一条假跨度。`The Economist` 这类以 The 起头的刊名因此读成 `Economist`。单独成词的功能词不剥，照旧只受停用表管。
- `term` = 跨度的原文（词元与连接符照抄）；跨度的起点 = 剥完之后首个名字词元的起点，终点 = 最后一个词元的终点。被剥掉的句首功能词不单独记出现（`…dataset The QA dataset` 里只有 `QA` 的一处出现，没有 `The` 的）。
- **位置规则作用于跨度的起点**：起点之前的行内文本右去空白，为空 → 行首，不过；非空且末字符命中 `/[A-Za-z0-9,)\]&+·”’@#]/` → 过。camel / caps 起头的跨度不需要位置规则。为什么是白名单而不是黑名单：TC-A-04 实测黑名单逐个补必漏（下划线强调、项目符号、百分号……），反过来定义什么算"句中"才兜得住。
- **停用**：单词跨度（只有一个名字词元、不带数字词元）看词元停用；多词跨度只在名字词元**全部**停用、或 `term` 整串在停用表里时丢弃。为什么：`August 2026` / `Stage 3` / `Part III` 整串丢掉，而 `United Kingdom` 这种以停用词开头的地名要整串加表、`AI Safety Institute` 这种真名字不会被静默丢掉。
- 一个词元的出现只属于它所在的那一个跨度：碎片不再是候选。

**(4) 扫描、计数、成候选。**

- 每个 chunk 的视图文本 = 正文各行 + 换行 + 标题行各行（同一次剥离）。正文行与标题行都逐行取跨度；每处出现记 chunk 号、chunk 下标、视图文本里的起止偏移，以及是否"正文行且起点过了位置规则"。同一个 `term` 串的出现按 chunk 号升序汇在一起；`term` 的类别与停用取首次出现（两者只由 `term` 的写法决定）。
- `count` = 该 `term` 的出现数（含标题行、行首、句首的出现）；`firstNn` = 首次出现的 chunk 号。**D13 不变**：标题行不产候选，已入候选的跨度在标题行里的出现计入频次与首现 chunk。
- `kind` = 跨度剥掉句首功能词之后首个名字词元的形状。
- **成候选的条件**：不停用；至少有一处正文出现的起点过了位置规则；再过小写佐证（(5)）。
- 排序：`term` 的码位序。确定性：无时间戳，同输入字节相同。

**(5) 小写佐证。**

- 小写整词集合：全部 chunk 的视图文本里匹配 `/(?<![A-Za-z0-9À-ɏ])[a-zÀ-ɏ]+(?![A-Za-z0-9À-ɏ])/g` 的词。
- 候选的字母词：`term` 里匹配 `/[A-Za-zÀ-ɏ]+/g` 的词，去掉全大写的（`/^[A-ZÀ-ɏ]+$/`）。剩下的词非空、且全部（转小写后）在小写整词集合里 → 该候选淘汰。
- 为什么、代价、已知残留见 §2.3。

**(6) 停用表。** `STOP` {{gen:stop-size}}，按候选原样匹配，分组如下（全文在 §8.3 的代码里）：

| 组 | 条数 | 内容 |
|---|---|---|
| 月份 | 12 | January … December |
| 月份缩写 | 12 | Jan、Feb、Mar、Apr、Jun、Jul、Aug、Sep、Sept、Oct、Nov、Dec |
| 星期 | 7 | Monday … Sunday |
| 国名、地区、族名（初稿） | 40 | Africa、America、China、English、Europe、United、States…… |
| 地名与族名（TC-A-04 增补） | 18 | Australia、Bahrain、Beijing、London、Singapore、Western、York…… |
| 多词地名（TC-A-11） | 2 | United Kingdom、European Union |
| 全大写常用词 | 2 | AI、OK |
| 罗马数字 | 17 | II、III、IV … XX |
| 通用缩写与记号 | 9 | US、UK、EU、ML、FY、YoY、GB、TB、CNY |
| 全大写功能词 | 15 | THE、OF、AND、IN … WAS |
| 带编号的通名 | 10 | Part、Section、Chapter、Phase、Stage、Step、Figure、Table、Player、Experiment |
| 句首功能词 | 114 | The、This、That … Full（同时用于"跨度不以句首功能词起头"） |

停用词若在文档里另作专名（如姓氏 `May`），评审者人工补登，不改表。

**已知局限**：小写字母起头的名字（`eBay`、`iPhone`）不成词元；只剩全大写词的普通词淘汰不了（`PAGE`）；小写佐证淘汰"首字母大写的普通词被文档当专名"的一类（`Memory`、`Session`、`Tier`），归批 B 的定义句观测。

### 8.2 S6 落位判定（修订稿）

**`resolveCoverage(candidates, glossary, registry, { minFreq = 3, contained = null })`** → `{ unresolved, warns, examined, resolved }`。返回结构不变；选项新增 `contained`（集合或数组，缺省或 null 按空集）。只考察 `count ≥ minFreq` 的候选。判定规则在 S6 原表之上加一行：

| 情形 | 结果 |
|---|---|
| 存在 glossary 条目 g，使 `enVariants(g.en)` 含 `term.toLowerCase()` | 落位到 glossary（不变） |
| 三列表里有与 term 大小写不敏感相等的条目（整串相等） | 落位到 keep-list（不变） |
| 存在 `{ term, reason }` 与 term 大小写不敏感相等，且 `reason.trim()` 非空 | 落位到 ignored（不变） |
| term 是 `scoped` 的键但不在三列表 | 落位，并出 WARN `scoped 死条目：`（不变） |
| **term 在 `contained` 里**（按原样比对） | **落位（计入 resolved）** |
| 以上都不是 | `unresolved`，`why = "未落位"`（"只有理由为空的 ignored 条目"时 `why = "ignored 理由为空"`，不变） |

- **不做无条件的子串包含**，两个方向都不做（不变）。
- 四类 `warns` 与它们的考察范围、顺序不变。

**`contained` 怎么算**（`containedTerms(scan, glossary, registry, countAtLeast)`，纯函数，返回 `Set<term>`）：

1. **条目来源**：glossary 每条的 `en`，registry 的 keep / properNouns / abbreviations 的每个条目。`ignored` 与 `scoped` 不参与。为什么：包含的依据是"译法随那条条目走"，只有带译法的登记才算；ignored 只豁免它自己。
2. **只有含 ≥2 个字母数字段的条目参与**（`/[A-Za-z0-9]+/g` 的命中数）。为什么：单词条目包不住别的词。
3. **条目 → 正则**（标志 `gi`）：`(?<![A-Za-z0-9])(?:…)(?![A-Za-z0-9]|\.[0-9])`，中间是条目去首尾空白后按空白拆段、逐段转义、段间 `[^\S\n]+`。为什么：段间允许同一行内的任意空白；不跨行（跨行会把两个挨着的词拼成一条假条目）；大小写不敏感（与整串相等同一口径，登记 `Air Street Capital` 也接得住 `AIR STREET CAPITAL`）；两端以字母数字为界；后面不紧跟 `.数字`（`Opus 5` 不算出现在 `Opus 5.5` 里）。
4. **逐条条目各自扫一遍**每个 chunk 的视图文本（与候选同一个视图），收集每处出现的区间。为什么逐条：条目之间会嵌套（`SWE-bench` 与 `SWE-bench Lite`），并成一条交替正则时同一位置只有先试到的那条算数，长条目的出现会丢。
5. **候选的每一处出现都被单个区间包住**（存在区间 [a, b) 使 a ≤ 起点 且 终点 ≤ b）才加入 `contained`；出现数低于 `countAtLeast`（取 `minFreq`）的候选不参与。为什么是"每一处"、为什么是单个区间：见 §2.2。

**`judgeCoverage(chunks, glossary, registry, { minFreq = 3, candidatesOnDisk = null, originalSha, chunkCount })`**：签名与返回（`{ unresolved, warns, examined, resolved, minFreq }`）不变。内部一次扫描同时得到候选与出现位置，`containedTerms` 用的就是候选 `count` 的同一份出现，再以 `{ minFreq, contained }` 调 `resolveCoverage`；落盘候选件的比对不变。为什么同一次扫描：出现位置各算各的，判据就对不上。

**不变的部分**：CLI 的动词与退出码、`--json` 形态（五键）、S4 候选件格式、S5 登记表读取、`chunk-(\d{2,3})X?-` 文件名规则、D13、依赖方向（termbase 只 import node 内建与 `./cli-guard.mjs`）、括注重复的几个函数。

### 8.3 代码全文（由脚本从 `scripts/termbase.mjs` 逐字取）

抽取侧（句首功能词表与停用表、三类形状与位置规则、候选视图、名字跨度、小写佐证）：

{{gen:rules}}

落位侧（`resolveCoverage`、语境内的词级包含、`judgeCoverage`）：

{{gen:s6-rules}}

### 8.4 附：S2 表头判定收紧（裁定 #9，与 TC-A-11 的规则无关）

无分隔行时，第一表格行的首列去空白后**整格**匹配 `/^(?:english|term|英文|术语)(?:\s*(?:english|term|英文|术语))*$/i`（由 english / term / 英文 / 术语 构成，大小写不敏感，可组合，词间允许空白）才视为表头；带分隔行的表不变。为什么：原来的 `/english|term|英文|术语/i` 未锚定，`Terminal`、`Determinantal` 这类首行条目会被当成表头丢掉——条目被静默吞掉就得不到 glossary 硬判，比多留一行表头危险。5 个真实术语表都带分隔行，解析结果前后逐字节相同。

## 9. 测试

规则落回 `scripts/termbase.mjs` 后串行单跑（一次一个文件）：

- `node --test scripts/test/unit/termbase.test.mjs`：54 → 69 用例，全绿。
- `node --test scripts/test/unit/handoff.test.mjs`：14 用例，全绿。
- `node --test scripts/test/unit/final-gate.test.mjs`：37 用例，全绿。
- `node --test scripts/test/unit/status.test.mjs`：58 用例，全绿。
- `node --test scripts/test/unit/verify-mech.test.mjs`：48 用例，全绿。
- `node --test scripts/test/unit/consistency.test.mjs`：10 用例，全绿。

**改名 1 条**：TA2-12 的标题由"…专名跟在大写词后面照样入"改为"…专名跟在大写词后面并进跨度"（规则变了：Nathan Benaich 并成跨度，Benaich 不再单独成候选）。

**新增 15 条**（名字全文）：

- `TA1 表头收紧（执行计划 §1.4 #9）：无分隔行时首列整格判定——首列由 english / term / 英文 / 术语构成（大小写不敏感、可组合）才是表头；Terminal、Determinantal 这类含表头字样的首行条目不丢；带分隔行的表不受影响`
- `TA2-14 名字跨度：相邻的名字词元并成一个候选，整串是 term——两个词（Claude Code）、连接符 & / + / ·（Hellman & Friedman、TCS + Infosys、Nathan · Benaich）；kind 取首个词元的形状；碎片不再是候选；候选件照列整串`
- `TA2-15 连字符与版本号：名字词元带走连字符尾段与版本号，不被切开——GPT-5.5、APEX-Agents、V-JEPA 2.1、ARC-AGI-2、Gemma-3-12B、TTT-Discover 各是一个 term；别的词的尾段不是词元（Qwen3-GPT 里没有 GPT）；连字符后是小写则尾段不吸收、小写字母后的连字符不拦`
- `TA2-16 跨度的边界：小写连接词（of / for / and）不吸收；不跨行；词元之间只认一个空格——名字里的小写词把名字拆成几个单词候选（Center / AI Safety / League / Legends），留给语境内包含去落位（TA4-8）`
- `TA2-17 跨度不以句首功能词起头：起头的功能词从跨度上剥掉、从下一个名字词元起算（The QA → QA、THE QA → QA，比对大小写不敏感）；连续几个都剥（The New York Times → York Times）；只剩功能词时照旧受停用表管；The Economist 读成 Economist`
- `TA2-18 位置规则作用于跨度的起点：medial 起头的多词跨度，起点在行首 / 句首 / 括号后 → 整条不产候选（后面词元的左端是字母也不算）；camel / caps 起头的跨度免检（列表标记后、项目符号后照样入）`
- `TA2-19 停用表对多词跨度：名字词元全部命中（August 2026、Stage 3、Part III、Figure 2）或整串命中（United Kingdom、European Union）才丢弃；以停用词起头的真名字不丢（AI Safety Institute、May Smith）；单词跨度看基形（Jan-Aug）`
- `TA2-20 小写佐证：候选里的字母词（全大写除外）都在同一语料的视图里以小写整词出现 → 不入候选（Model、Data Center、Build Tests）；有一个词不是普通词就保留（Google、Claude Code）；全大写缩写不参与（NAV 不因小写 nav 被淘汰）；只看剥过代码与 URL 的视图；跨 chunk 生效`
- `TA2-21 D13 与多词跨度：标题行不产候选（只在标题里出现的多词跨度不入，camel 起头也一样）；已入候选的跨度在标题行里的出现计入 count 与 firstNn；一个词元的出现只属于它所在的那个跨度——标题里的 Mark Zuckerberg 不再给 Zuckerberg 计数`
- `TA4-8 语境内的词级包含：候选的每一处出现都落在某条已登记多词条目的一处出现之内 → 落位（SK ← SK hynix；Center / AI Safety ← Center for AI Safety）；glossary 与三列表都算、大小写不敏感；单词条目、ignored、scoped 键不参与`
- `TA4-9 语境内包含要求每一处出现都被包住：只登记 Google DeepMind 时，单独使用的 Google 不落位；同一个跨度串有一处不在条目之内就不落位（SK：2 处在 SK hynix 里、1 处单独用）；标题行里的那次出现也要被包住；相邻两条条目的出现拼起来不算`
- `TA4-10 已登记条目的出现怎么认：按空白拆段、段间允许同一行内的任意空白（不跨行）；大小写不敏感；两端以字母数字为界；后面不紧跟 .数字`
- `TA4-11 resolveCoverage 的 contained：在其中的候选落位（resolved 计数、不入 unresolved）；与 ignored 理由为空并存时算落位；接受 Set 或数组，缺省 / null 按空集（TC-A-03 的行为不变）；contained 里的词不是候选、或候选不到门槛 → 无副作用；不改变 WARN`
- `TA4-12 嵌套条目：SWE-bench 与 SWE-bench Lite 都登记时，长条目的出现不因短条目排在前面而丢——Lite 落位；只登记短条目时 Lite 不落位`
- `TA4-13 CLI 走同一条判定：语境内包含让 coverage exit 0（结论行「全部落位」），--json 仍是五键；删掉那条多词条目 → exit 1、人话逐条列出；candidates 动词的候选件照列整串；判定只读`

**既有用例里被改的断言**（每条先按终稿规则手算，再改；"规则变了"还是"夹具跟随"逐条注明）：

- TA2-1 的固定夹具：标题行由 `# CoreWeave Raises Funding` 改为 `# CoreWeave raises funding`（**夹具跟随**：Title Case 的三个词元会并成一条只在标题里出现的跨度，CoreWeave 在标题里的那次就归那条跨度、不再计入单词名）。钉死的候选表 4 行不变（CoreWeave 4 = 正文 3 + 标题 1、GPU 1、Nvidia 2、OpenAI 1）。
- TA2-3：`IOU NATO CamelCase` 改为 `IOU, plus NATO in CamelCase`（**夹具跟随**：相邻的大写词元会并成一条跨度）；位置规则的垫词由大写的 `Pre` 换成小写的 `see`（**夹具跟随**：`Pre` 自己是名字词元，`Pre Zeta` 并成跨度、起点在行首 → 不产候选）。
- TA2-4：停用表副本补 `United Kingdom`、`European Union`（**规则变了**：停用表 256 → 258）；`with May Smith.` 的期望由 `["Smith"]` 改为 `["May Smith"]`（**规则变了**：以停用词起头的多词跨度不丢）。
- TA2-12：垫词 `Pre` → `see`（夹具跟随，同上）；白名单里"`Nathan`、`Hellman &` 之后入 medial"的断言改为 `see Nathan Zeta tail.` → `["Nathan Zeta"]`、`see Hellman & Zeta tail.` → `["Hellman & Zeta"]`（**规则变了**：并进跨度）。
- TA2-13：`with Zeta-ness` 的期望由 `[]` 改为 `["Zeta"]`（**规则变了**：medial 词尾后面可以直接跟连字符，尾段是小写则不吸收）。
- TA2-5 / TA2-7 / TA2-9 / TA2-10 共用的 CLI 迷你工作目录：标题行 `## Mark Zuckerberg speaks with Chan` → `## Zuckerberg speaks with Chan`，`### Sheryl Sandberg replies` → `### Sandberg replies`（**夹具跟随**：`Mark Zuckerberg`、`Sheryl Sandberg` 会并成跨度，单词名就不够 3 次了）；期望值（Zuckerberg 3 / 首现 01、Sandberg 2 / 首现 02）不变。
- TA3 / TA4 既有用例（TA3-1 … TA3-7、TA4-1 … TA4-7）一条未改。

## 10. 只读纪律核对

refined-stock 的 `git status --porcelain`，开工前与收工后各跑一次，输出都是空的（0 字节）：

```
$ git -C /home/claude/project/refined-stock status --porcelain
（空）
```

标定与收尾全程只对 refined-stock 用 `readFileSync` / `readdirSync` / `existsSync`，只 import 纯函数，没有在里面跑任何 CLI；中间产物（比对脚本、5 个术语表的解析快照）都放在 /tmp。收工后 porcelain 仍为空。
