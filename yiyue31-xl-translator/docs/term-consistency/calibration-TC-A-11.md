# 术语候选规则重标（TC-A-11：候选单元改造与重标）

任务卡：TC-A-11（卡面与执行记录在 `HANDOFF.md` §4.1；用户 2026-12-09 裁定 #7）。数据：5 个已交付运行（refined-stock，只读）+ 夹具 `many-01.md`。上一轮标定（TC-A-04，单词候选）的结论、分类口径（`calibration-TC-A.md` §2.4）与占比口径（§2.5）本文沿用，不重述。
本文的数字表、清单表、规则全文由 `docs/term-consistency/measure/calibration.mjs` 从代码与 `calibration-TC-A-11.labels.json` 生成（模板 `measure/calibration-TC-A-11.template.md` 里的占位符由脚本填入），不手抄；重新生成的命令见 §2.7。手写的只有结论与说明。**规则冻结在标签第 5 轮（终稿）**，第 5 轮之后没有再调规则。

## 1. 结论摘要

### 1.1 关卡：过门

候选单元改成"名字跨度"、落位加"语境内的词级包含"（以下称变体 A），再叠加"小写佐证"（变体 B）。六个轮次逐轮的关卡数字（分子分母取自各轮存下的清单 × 人工分类）：

| 标签轮次 | 变体 | 候选（5 运行） | (a) 5 运行：真空档 / 已登记异形 / 噪声 = 总数 | 噪声占比 | 噪声+存疑占比 | (a) 6 语料：真空档 / 已登记异形 / 噪声 = 总数 | 噪声占比 | 噪声+存疑占比 | 过门（两口径都 ≤30%） |
|---|---|---|---|---|---|---|---|---|---|
| 第 0 轮 | 不含小写佐证 | 887 | 17 / 8 / 14 = 39 | 14/39 = 35.9% | 17/39 = 43.6% | 26 / 8 / 14 = 48 | 14/48 = 29.2% | 17/48 = 35.4% | 否 |
| 第 1 轮 | 含小写佐证 | 744 | 17 / 5 / 1 = 23 | 1/23 = 4.3% | 2/23 = 8.7% | 24 / 5 / 1 = 30 | 1/30 = 3.3% | 2/30 = 6.7% | 是 |
| 第 2 轮 | 不含小写佐证 | 915 | 18 / 8 / 15 = 41 | 15/41 = 36.6% | 18/41 = 43.9% | 28 / 8 / 15 = 51 | 15/51 = 29.4% | 18/51 = 35.3% | 否 |
| 第 3 轮 | 含小写佐证 | 765 | 18 / 5 / 1 = 24 | 1/24 = 4.2% | 2/24 = 8.3% | 25 / 5 / 1 = 31 | 1/31 = 3.2% | 2/31 = 6.5% | 是 |
| 第 4 轮 | 对照（量过不采用） | 915 | 18 / 8 / 15 = 41 | 15/41 = 36.6% | 18/41 = 43.9% | 28 / 8 / 15 = 51 | 15/51 = 29.4% | 18/51 = 35.3% | 否 |
| 第 5 轮 | 含小写佐证 | 765 | 18 / 5 / 1 = 24 | 1/24 = 4.2% | 2/24 = 8.3% | 25 / 5 / 1 = 31 | 1/31 = 3.2% | 2/31 = 6.5% | 是 |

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

| 语料 | ≥3 考察 | 整串规则落位 | 语境内包含落位 | 未落位 | ≥2 考察 | 整串规则落位 | 语境内包含落位 | 未落位 | 靠语境内包含落位的候选（≥2，附频次） |
|---|---|---|---|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 130 | 110 | 1 | 19 | 224 | 179 | 6 | 39 | DiG（2） Economist（2） GPT-2（2） Lite（2） Riemann（2） SWE（8） |
| AI-Native-SDLC-playbook-r2 | 12 | 11 | 0 | 1 | 17 | 14 | 0 | 3 | — |
| weight-space-programming | 18 | 15 | 0 | 3 | 25 | 21 | 0 | 4 | — |
| how-the-claude-code-team-does-code-review | 7 | 5 | 1 | 1 | 11 | 8 | 1 | 2 | FIG（4） |
| commerce-agents-anatomy | 2 | 2 | 0 | 0 | 8 | 6 | 0 | 2 | — |
| many-01.md | 7 | 0 | 0 | 7 | 10 | 0 | 0 | 10 | — |
| 5 运行合计 | 169 | 143 | 2 | 24 | 285 | 228 | 7 | 50 | DiG（2） Economist（2） GPT-2（2） Lite（2） Riemann（2） SWE（8） FIG（4） |
| 6 语料合计 | 176 | 143 | 2 | 31 | 295 | 228 | 7 | 60 | DiG（2） Economist（2） GPT-2（2） Lite（2） Riemann（2） SWE（8） FIG（4） |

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

**第 0 轮 → 第 2 轮（同为不含小写佐证）**

| 语料 | 候选新增 | 新增的候选 | 候选消失 | 消失的候选 | (a)(b) 清单的增减 |
|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 33 | 2025 Prediction Boltz-2 Chai-2 Chai-3 Counter-Strike Dalles Director EU AI Act Economist FORCE GPT-5.2 Gemini 3 Flash Gemma-3-12B IEA Jersey Kospi Last Ones Llama-3-8B Mercedes-Benz Meta-Harness Meta-Manus Model Factory MongoDB CEO CJ Desai Multi-Teacher Navier-Stokes Nesso-1 Obfuscation Atlas RAISE Act Reasoning Riemann Riemann-Bench Tamagotchi Vending-Bench | 9 | CEO CJ Desai Distillation IN FORCE MEK New Jersey Reasoner Science 0.1 The Dalles The Economist | +Bench FORCE  −IN FORCE |
| AI-Native-SDLC-playbook-r2 | 1 | AI-Native SDLC | 0 | — | +AI-Native SDLC UI |
| weight-space-programming | 2 | Pac-Man Weight-Space Programming | 3 | Programming The Python The QA | +QA  −The Python The QA |
| how-the-claude-code-team-does-code-review | 6 | CLI PR Expert MERGE PULL REQUEST Pre Risk | 3 | AFTER THE MERGE BEFORE THE PULL REQUEST ON EVERY PULL REQUEST | +Risk |
| commerce-agents-anatomy | 1 | Claude Sonnet | 0 | — | 无 |
| many-01.md（夹具，按二级 ATX 标题切） | 3 | Codex OpenAI Responses Session | 0 | — | +Session Markdown QA |

**第 1 轮 → 第 3 轮（同为含小写佐证）**

| 语料 | 候选新增 | 新增的候选 | 候选消失 | 消失的候选 | (a)(b) 清单的增减 |
|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 24 | Boltz-2 Chai-2 Chai-3 Dalles Director Economist FORCE GPT-5.2 Gemini 3 Flash Gemma-3-12B IEA Jersey Kospi Llama-3-8B Mercedes-Benz Meta-Harness Meta-Manus MongoDB CEO CJ Desai Navier-Stokes Nesso-1 Obfuscation Atlas Riemann Riemann-Bench Tamagotchi | 6 | CEO CJ Desai IN FORCE MEK New Jersey The Dalles The Economist | +FORCE  −IN FORCE |
| AI-Native-SDLC-playbook-r2 | 0 | — | 0 | — | +UI |
| weight-space-programming | 2 | Pac-Man Weight-Space Programming | 2 | Programming The Python | +QA  −The Python |
| how-the-claude-code-team-does-code-review | 5 | CLI PR Expert MERGE PULL REQUEST Pre | 3 | AFTER THE MERGE BEFORE THE PULL REQUEST ON EVERY PULL REQUEST | 无 |
| commerce-agents-anatomy | 1 | Claude Sonnet | 0 | — | 无 |
| many-01.md（夹具，按二级 ATX 标题切） | 2 | Codex OpenAI Responses | 0 | — | +Markdown QA |

**第 3 轮 → 第 5 轮（同为含小写佐证）**

| 语料 | 候选新增 | 新增的候选 | 候选消失 | 消失的候选 | (a)(b) 清单的增减 |
|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 0 | — | 0 | — | 无 |
| AI-Native-SDLC-playbook-r2 | 0 | — | 0 | — | 无 |
| weight-space-programming | 0 | — | 0 | — | 无 |
| how-the-claude-code-team-does-code-review | 0 | — | 0 | — | 无 |
| commerce-agents-anatomy | 0 | — | 0 | — | 无 |
| many-01.md（夹具，按二级 ATX 标题切） | 0 | — | 0 | — | 无 |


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

- State-of-AI-Report-2026：chunk 13、已译 13；glossary 202 条；keep-list 存在（键：keep / properNouns / abbreviations / scoped）。
- AI-Native-SDLC-playbook-r2：chunk 5、已译 5；glossary 195 条；keep-list 存在（键：keep / properNouns / abbreviations / scoped）。
- weight-space-programming：chunk 5、已译 5；glossary 114 条；keep-list 存在（键：keep / properNouns / abbreviations / scoped）；目录里另有 keep-list-weight-space-programming.md、keep-list.json（未读，按 original-<title>.md 定位的规范文件名为准）。
- how-the-claude-code-team-does-code-review：chunk 4、已译 4；glossary 77 条；keep-list 存在（键：keep）。
- commerce-agents-anatomy：chunk 3、已译 3；glossary 133 条；keep-list 存在（键：keep）。
- many-01.md：23 个 chunk（按二级 ATX 标题切，围栏感知）；逐 chunk 字节 1191 / 2159 / 1549 / 2903 / 2018 / 5710 / 12267 / 15630 / 6054 / 19332 / 3737 / 5834 / 7242 / 11503 / 15782 / 6233 / 41991 / 6451 / 2161 / 25724 / 7723 / 28376 / 1933；无术语表、无 keep-list、无译文（全部候选都是未落位，⑧ 不适用）。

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

**第 0 轮**（第 0 轮·变体 A：名字跨度 + 语境内的词级包含（不含小写佐证）；停用表沿用 TC-A-04 终稿 256 条；termbase sha ef042e7c25a0）,,| 语料 | chunk | 候选 | camel | caps | medial | ≥3 考察 | 落位 | 未落位 | ≥2 考察 | ≥2 未落位 | 恰 2 未落位 | WARN ignored 非候选 | 登记冲突 | 多源一译 | scoped 死条目 | ⑧ 对象 | 被列混用 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 13 | 696 | 111 | 234 | 351 | 149 | 119 | 30 | 258 | 59 | 29 | 0 | 0 | 2 | 2 | 68 | 13 |
| AI-Native-SDLC-playbook-r2 | 5 | 62 | 13 | 17 | 32 | 18 | 14 | 4 | 28 | 5 | 1 | 0 | 0 | 2 | 0 | 6 | 0 |
| weight-space-programming | 5 | 60 | 9 | 24 | 27 | 17 | 15 | 2 | 27 | 5 | 3 | 0 | 0 | 0 | 0 | 6 | 0 |
| how-the-claude-code-team-does-code-review | 4 | 46 | 1 | 12 | 33 | 12 | 9 | 3 | 17 | 4 | 1 | 0 | 1 | 0 | 0 | 5 | 1 |
| commerce-agents-anatomy | 3 | 23 | 0 | 6 | 17 | 3 | 3 | 0 | 8 | 2 | 2 | 0 | 0 | 0 | 0 | 2 | 0 |
| many-01.md | 23 | 28 | 4 | 12 | 12 | 9 | 0 | 9 | 10 | 10 | 1 | 0 | 0 | 0 | 0 | — | — |
| 5 运行合计 | 30 | 887 | 134 | 293 | 460 | 199 | 160 | 39 | 338 | 75 | 36 | 0 | 1 | 4 | 2 | 87 | 14 |
| 6 语料合计 | 53 | 915 | 138 | 305 | 472 | 208 | 160 | 48 | 348 | 85 | 37 | 0 | 1 | 4 | 2 | — | — |

**第 1 轮**（第 0 轮·变体 B：A + 小写佐证（候选里每个非全大写的字母词都在语料里以小写整词出现则淘汰）；停用表沿用 TC-A-04 终稿 256 条；termbase sha 16140339583c）,,| 语料 | chunk | 候选 | camel | caps | medial | ≥3 考察 | 落位 | 未落位 | ≥2 考察 | ≥2 未落位 | 恰 2 未落位 | WARN ignored 非候选 | 登记冲突 | 多源一译 | scoped 死条目 | ⑧ 对象 | 被列混用 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 13 | 596 | 111 | 210 | 275 | 125 | 106 | 19 | 213 | 39 | 20 | 0 | 0 | 2 | 2 | 46 | 4 |
| AI-Native-SDLC-playbook-r2 | 5 | 47 | 12 | 16 | 19 | 12 | 11 | 1 | 16 | 2 | 1 | 0 | 0 | 2 | 0 | 2 | 0 |
| weight-space-programming | 5 | 53 | 9 | 23 | 21 | 17 | 15 | 2 | 26 | 4 | 2 | 0 | 0 | 0 | 0 | 5 | 0 |
| how-the-claude-code-team-does-code-review | 4 | 28 | 1 | 12 | 15 | 7 | 6 | 1 | 10 | 2 | 1 | 0 | 0 | 0 | 0 | 3 | 0 |
| commerce-agents-anatomy | 3 | 20 | 0 | 6 | 14 | 3 | 3 | 0 | 8 | 2 | 2 | 0 | 0 | 0 | 0 | 2 | 0 |
| many-01.md | 23 | 25 | 4 | 12 | 9 | 7 | 0 | 7 | 8 | 8 | 1 | 0 | 0 | 0 | 0 | — | — |
| 5 运行合计 | 30 | 744 | 133 | 267 | 344 | 164 | 141 | 23 | 273 | 49 | 26 | 0 | 0 | 4 | 2 | 58 | 4 |
| 6 语料合计 | 53 | 769 | 137 | 279 | 353 | 171 | 141 | 30 | 281 | 57 | 27 | 0 | 0 | 4 | 2 | — | — |

**第 2 轮**（第 1 轮·不含佐证的对照（与第 3 轮同一语法）：medial 可带连字符尾段（Terminal-Bench、Weight-Space）、词元可起于小写字母后的连字符（non-OpenAI）、跨度不以句首功能词起头；termbase sha 37303060e001）,,| 语料 | chunk | 候选 | camel | caps | medial | ≥3 考察 | 落位 | 未落位 | ≥2 考察 | ≥2 未落位 | 恰 2 未落位 | WARN ignored 非候选 | 登记冲突 | 多源一译 | scoped 死条目 | ⑧ 对象 | 被列混用 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 13 | 720 | 112 | 236 | 372 | 155 | 125 | 30 | 272 | 60 | 30 | 0 | 0 | 2 | 2 | 71 | 14 |
| AI-Native-SDLC-playbook-r2 | 5 | 63 | 13 | 18 | 32 | 18 | 14 | 4 | 30 | 7 | 3 | 0 | 0 | 2 | 0 | 8 | 0 |
| weight-space-programming | 5 | 59 | 9 | 24 | 26 | 18 | 15 | 3 | 25 | 4 | 1 | 0 | 0 | 0 | 0 | 4 | 0 |
| how-the-claude-code-team-does-code-review | 4 | 49 | 1 | 12 | 36 | 13 | 9 | 4 | 19 | 5 | 1 | 0 | 1 | 0 | 0 | 6 | 1 |
| commerce-agents-anatomy | 3 | 24 | 0 | 6 | 18 | 2 | 2 | 0 | 8 | 2 | 2 | 0 | 0 | 0 | 0 | 2 | 0 |
| many-01.md | 23 | 31 | 5 | 12 | 14 | 10 | 0 | 10 | 13 | 13 | 3 | 0 | 0 | 0 | 0 | — | — |
| 5 运行合计 | 30 | 915 | 135 | 296 | 484 | 206 | 165 | 41 | 354 | 78 | 37 | 0 | 1 | 4 | 2 | 91 | 15 |
| 6 语料合计 | 53 | 946 | 140 | 308 | 498 | 216 | 165 | 51 | 367 | 91 | 40 | 0 | 1 | 4 | 2 | — | — |

**第 3 轮**（第 1 轮：第 0 轮语法 + 三处修订——medial 可带连字符尾段（Terminal-Bench、Weight-Space 整串成候选）、词元可起于小写字母后的连字符（non-OpenAI 里的 OpenAI 仍是候选）、跨度不以句首功能词起头（The QA 不再吞掉 QA）；停用表仍 256 条；termbase sha 7998e67c6197）,,| 语料 | chunk | 候选 | camel | caps | medial | ≥3 考察 | 落位 | 未落位 | ≥2 考察 | ≥2 未落位 | 恰 2 未落位 | WARN ignored 非候选 | 登记冲突 | 多源一译 | scoped 死条目 | ⑧ 对象 | 被列混用 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 13 | 614 | 112 | 210 | 292 | 130 | 111 | 19 | 224 | 39 | 20 | 0 | 0 | 2 | 2 | 48 | 5 |
| AI-Native-SDLC-playbook-r2 | 5 | 47 | 12 | 16 | 19 | 12 | 11 | 1 | 17 | 3 | 2 | 0 | 0 | 2 | 0 | 3 | 0 |
| weight-space-programming | 5 | 53 | 9 | 23 | 21 | 18 | 15 | 3 | 25 | 4 | 1 | 0 | 0 | 0 | 0 | 4 | 0 |
| how-the-claude-code-team-does-code-review | 4 | 30 | 1 | 12 | 17 | 7 | 6 | 1 | 11 | 2 | 1 | 0 | 0 | 0 | 0 | 3 | 0 |
| commerce-agents-anatomy | 3 | 21 | 0 | 6 | 15 | 2 | 2 | 0 | 8 | 2 | 2 | 0 | 0 | 0 | 0 | 2 | 0 |
| many-01.md | 23 | 27 | 5 | 12 | 10 | 7 | 0 | 7 | 10 | 10 | 3 | 0 | 0 | 0 | 0 | — | — |
| 5 运行合计 | 30 | 765 | 134 | 267 | 364 | 169 | 145 | 24 | 285 | 50 | 26 | 0 | 0 | 4 | 2 | 60 | 5 |
| 6 语料合计 | 53 | 792 | 139 | 279 | 374 | 176 | 145 | 31 | 295 | 60 | 29 | 0 | 0 | 4 | 2 | — | — |

**第 4 轮**（对照（量过不采用）：小写佐证改成'小写次数不少于大写次数才淘汰'——想把夹具的 Memory、Tier 救回来；termbase sha 0716062aa805）,,| 语料 | chunk | 候选 | camel | caps | medial | ≥3 考察 | 落位 | 未落位 | ≥2 考察 | ≥2 未落位 | 恰 2 未落位 | WARN ignored 非候选 | 登记冲突 | 多源一译 | scoped 死条目 | ⑧ 对象 | 被列混用 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 13 | 720 | 112 | 236 | 372 | 155 | 125 | 30 | 272 | 60 | 30 | 0 | 0 | 2 | 2 | 71 | 14 |
| AI-Native-SDLC-playbook-r2 | 5 | 63 | 13 | 18 | 32 | 18 | 14 | 4 | 30 | 7 | 3 | 0 | 0 | 2 | 0 | 8 | 0 |
| weight-space-programming | 5 | 59 | 9 | 24 | 26 | 18 | 15 | 3 | 25 | 4 | 1 | 0 | 0 | 0 | 0 | 4 | 0 |
| how-the-claude-code-team-does-code-review | 4 | 49 | 1 | 12 | 36 | 13 | 9 | 4 | 19 | 5 | 1 | 0 | 1 | 0 | 0 | 6 | 1 |
| commerce-agents-anatomy | 3 | 24 | 0 | 6 | 18 | 2 | 2 | 0 | 8 | 2 | 2 | 0 | 0 | 0 | 0 | 2 | 0 |
| many-01.md | 23 | 31 | 5 | 12 | 14 | 10 | 0 | 10 | 13 | 13 | 3 | 0 | 0 | 0 | 0 | — | — |
| 5 运行合计 | 30 | 915 | 135 | 296 | 484 | 206 | 165 | 41 | 354 | 78 | 37 | 0 | 1 | 4 | 2 | 91 | 15 |
| 6 语料合计 | 53 | 946 | 140 | 308 | 498 | 216 | 165 | 51 | 367 | 91 | 40 | 0 | 1 | 4 | 2 | — | — |

**第 5 轮**（第 2 轮（终稿）：停用表补两条多词地名 United Kingdom、European Union（258 条），其余同第 1 轮；termbase sha ba02beca2411）,,| 语料 | chunk | 候选 | camel | caps | medial | ≥3 考察 | 落位 | 未落位 | ≥2 考察 | ≥2 未落位 | 恰 2 未落位 | WARN ignored 非候选 | 登记冲突 | 多源一译 | scoped 死条目 | ⑧ 对象 | 被列混用 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 13 | 614 | 112 | 210 | 292 | 130 | 111 | 19 | 224 | 39 | 20 | 0 | 0 | 2 | 2 | 48 | 5 |
| AI-Native-SDLC-playbook-r2 | 5 | 47 | 12 | 16 | 19 | 12 | 11 | 1 | 17 | 3 | 2 | 0 | 0 | 2 | 0 | 3 | 0 |
| weight-space-programming | 5 | 53 | 9 | 23 | 21 | 18 | 15 | 3 | 25 | 4 | 1 | 0 | 0 | 0 | 0 | 4 | 0 |
| how-the-claude-code-team-does-code-review | 4 | 30 | 1 | 12 | 17 | 7 | 6 | 1 | 11 | 2 | 1 | 0 | 0 | 0 | 0 | 3 | 0 |
| commerce-agents-anatomy | 3 | 21 | 0 | 6 | 15 | 2 | 2 | 0 | 8 | 2 | 2 | 0 | 0 | 0 | 0 | 2 | 0 |
| many-01.md | 23 | 27 | 5 | 12 | 10 | 7 | 0 | 7 | 10 | 10 | 3 | 0 | 0 | 0 | 0 | — | — |
| 5 运行合计 | 30 | 765 | 134 | 267 | 364 | 169 | 145 | 24 | 285 | 50 | 26 | 0 | 0 | 4 | 2 | 60 | 5 |
| 6 语料合计 | 53 | 792 | 139 | 279 | 374 | 176 | 145 | 31 | 295 | 60 | 29 | 0 | 0 | 4 | 2 | — | — |

### 3.2 逐轮逐语料的噪声占比（(a) 清单 × 人工分类）

| 语料 | 第 0 轮 | 第 1 轮 | 第 2 轮 | 第 3 轮 | 第 4 轮 | 第 5 轮
|---|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 11/30 = 36.7%（+存疑 36.7%） | 0/19 = 0.0%（+存疑 0.0%） | 11/30 = 36.7%（+存疑 36.7%） | 0/19 = 0.0%（+存疑 0.0%） | 11/30 = 36.7%（+存疑 36.7%） | 0/19 = 0.0%（+存疑 0.0%） |
| AI-Native-SDLC-playbook-r2 | 0/4 = 0.0%（+存疑 25.0%） | 0/1 = 0.0%（+存疑 100.0%） | 0/4 = 0.0%（+存疑 25.0%） | 0/1 = 0.0%（+存疑 100.0%） | 0/4 = 0.0%（+存疑 25.0%） | 0/1 = 0.0%（+存疑 100.0%） |
| weight-space-programming | 0/2 = 0.0%（+存疑 0.0%） | 0/2 = 0.0%（+存疑 0.0%） | 0/3 = 0.0%（+存疑 0.0%） | 0/3 = 0.0%（+存疑 0.0%） | 0/3 = 0.0%（+存疑 0.0%） | 0/3 = 0.0%（+存疑 0.0%） |
| how-the-claude-code-team-does-code-review | 3/3 = 100.0%（+存疑 100.0%） | 1/1 = 100.0%（+存疑 100.0%） | 4/4 = 100.0%（+存疑 100.0%） | 1/1 = 100.0%（+存疑 100.0%） | 4/4 = 100.0%（+存疑 100.0%） | 1/1 = 100.0%（+存疑 100.0%） |
| commerce-agents-anatomy | 0/0 = —%（+存疑 NaN%） | 0/0 = —%（+存疑 NaN%） | 0/0 = —%（+存疑 NaN%） | 0/0 = —%（+存疑 NaN%） | 0/0 = —%（+存疑 NaN%） | 0/0 = —%（+存疑 NaN%） |
| many-01.md（夹具，按二级 ATX 标题切） | 0/9 = 0.0%（+存疑 0.0%） | 0/7 = 0.0%（+存疑 0.0%） | 0/10 = 0.0%（+存疑 0.0%） | 0/7 = 0.0%（+存疑 0.0%） | 0/10 = 0.0%（+存疑 0.0%） | 0/7 = 0.0%（+存疑 0.0%） |
| 5 运行合计 | 14/39 = 35.9%（+存疑 38.5%） | 1/23 = 4.3%（+存疑 8.7%） | 15/41 = 36.6%（+存疑 39.0%） | 1/24 = 4.2%（+存疑 8.3%） | 15/41 = 36.6%（+存疑 39.0%） | 1/24 = 4.2%（+存疑 8.3%） |
| 6 语料合计 | 14/48 = 29.2%（+存疑 31.3%） | 1/30 = 3.3%（+存疑 6.7%） | 15/51 = 29.4%（+存疑 31.4%） | 1/31 = 3.2%（+存疑 6.5%） | 15/51 = 29.4%（+存疑 31.4%） | 1/31 = 3.2%（+存疑 6.5%） |

### 3.3 候选的构成（终稿）

全部候选里多词跨度、带数字词元的跨度、带连字符的跨度各多少。

| 语料 | 候选 | 多词跨度 | 其中带数字词元 | 其中带连字符 | ≥3 考察 | 落位 | 未落位 | 恰 2 未落位 |
|---|---|---|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 614 | 156 | 45 | 64 | 130 | 111 | 19 | 20 |
| AI-Native-SDLC-playbook-r2 | 47 | 9 | 0 | 0 | 12 | 11 | 1 | 2 |
| weight-space-programming | 53 | 12 | 5 | 6 | 18 | 15 | 3 | 1 |
| how-the-claude-code-team-does-code-review | 30 | 11 | 2 | 0 | 7 | 6 | 1 | 1 |
| commerce-agents-anatomy | 21 | 12 | 0 | 0 | 2 | 2 | 0 | 2 |
| many-01.md | 27 | 3 | 1 | 0 | 7 | 0 | 7 | 3 |
| 5 运行合计 | 765 | 200 | 52 | 70 | 169 | 145 | 24 | 26 |
| 6 语料合计 | 792 | 203 | 53 | 70 | 176 | 145 | 31 | 29 |

### 3.4 噪声主因（逐轮）

| 范围 | 噪声合计 | 多词专名的碎片 | 位置与排版泄漏 | 地名与族名 | 通用符号与缩写 | 带编号的普通名词 | 正则假信号 |
|---|---|---|---|---|---|---|---|
| 第 0 轮 5 运行 | 14 | 5 | 9 | 0 | 0 | 0 | 0 |
| 第 0 轮 6 语料 | 14 | 5 | 9 | 0 | 0 | 0 | 0 |
| 第 1 轮 5 运行 | 1 | 0 | 1 | 0 | 0 | 0 | 0 |
| 第 1 轮 6 语料 | 1 | 0 | 1 | 0 | 0 | 0 | 0 |
| 第 2 轮 5 运行 | 15 | 5 | 10 | 0 | 0 | 0 | 0 |
| 第 2 轮 6 语料 | 15 | 5 | 10 | 0 | 0 | 0 | 0 |
| 第 3 轮 5 运行 | 1 | 0 | 1 | 0 | 0 | 0 | 0 |
| 第 3 轮 6 语料 | 1 | 0 | 1 | 0 | 0 | 0 | 0 |
| 第 4 轮 5 运行 | 15 | 5 | 10 | 0 | 0 | 0 | 0 |
| 第 4 轮 6 语料 | 15 | 5 | 10 | 0 | 0 | 0 | 0 |
| 第 5 轮 5 运行 | 1 | 0 | 1 | 0 | 0 | 0 | 0 |
| 第 5 轮 6 语料 | 1 | 0 | 1 | 0 | 0 | 0 | 0 |

## 4. 关卡清单全量及人工分类（终稿）

分语料的分类构成与占比（过门看"5 运行合计"与"6 语料合计"两行）：

| 语料 | (a) 总数 | 真空档 | 噪声 | 已登记异形 | 存疑 | 噪声占比 | 噪声+存疑占比 | 过门（两口径 ≤30%） |
|---|---|---|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 19 | 15 | 0 | 4 | 0 | 0/19 = 0.0% | 0/19 = 0.0% | 是 |
| AI-Native-SDLC-playbook-r2 | 1 | 0 | 0 | 1 | 1 | 0/1 = 0.0% | 1/1 = 100.0% | 否 |
| weight-space-programming | 3 | 3 | 0 | 0 | 0 | 0/3 = 0.0% | 0/3 = 0.0% | 是 |
| how-the-claude-code-team-does-code-review | 1 | 0 | 1 | 0 | 0 | 1/1 = 100.0% | 1/1 = 100.0% | 否 |
| commerce-agents-anatomy | 0 | 0 | 0 | 0 | 0 | 0/0 = — | 0/0 = — | 无未落位 |
| many-01.md（夹具，按二级 ATX 标题切） | 7 | 7 | 0 | 0 | 0 | 0/7 = 0.0% | 0/7 = 0.0% | 是 |
| 5 运行合计 | 24 | 18 | 1 | 5 | 1 | 1/24 = 4.2% | 2/24 = 8.3% | 是 |
| 6 语料合计 | 31 | 25 | 1 | 5 | 1 | 1/31 = 3.2% | 2/31 = 6.5% | 是 |

单语料那几行是"否"的，是分母太小：AI-Native-SDLC 只有 1 条（已登记异形、带存疑），claude-code-team 只有 1 条（噪声 `PAGE`）。关卡口径是两个合计，单语料不单独构成失败。

终稿 (a) 清单（6 语料 31 条），逐语料、按词的码位序：

#### State-of-AI-Report-2026（19 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| CNN | 3 | 09 | caps | 真空档 | 媒体机构名，未登记 |
| DNA | 7 | 02 | caps | 真空档 | 领域缩写，未登记 |
| Epoch | 5 | 02 | medial | 已登记异形 | 机构简称；登记的是 Epoch AI，文中另有单独使用的 Epoch |
| Fable 5 | 6 | 01 | medial | 已登记异形 | 模型名；登记的是整串 Claude Fable 5（另有 Fable 5.1），文中简写为 Fable 5 |
| GLM-5.3 | 3 | 11 | caps | 真空档 | 具体型号，未登记（登记的是 GLM-4.7 / GLM-5.1 / GLM-5.2） |
| GPT-5 | 4 | 01 | caps | 真空档 | 具体型号，未登记（登记的是 GPT-5 Pro / GPT-5.4 Pro / GPT-5.5 / GPT-5.6 Sol，裸的 GPT-5 没登记） |
| Google | 19 | 01 | medial | 真空档 | 公司名单独用了 23 次，未登记（登记的只有 Google DeepMind） |
| IP | 3 | 09 | caps | 真空档 | 领域缩写（知识产权），未登记 |
| Maven | 3 | 09 | medial | 已登记异形 | 项目简称；登记的是整串 Maven Smart System |
| PPO | 3 | 04 | caps | 真空档 | 算法名（近端策略优化），未登记 |
| Pentagon | 6 | 01 | medial | 真空档 | 机构名（五角大楼），未登记 |
| SQL | 3 | 11 | caps | 真空档 | 领域缩写，未登记 |
| SaaS | 3 | 05 | camel | 真空档 | 领域缩写，未登记（glossary 只有 SaaSpocalypse） |
| Trump | 4 | 09 | medial | 真空档 | 人名，未登记 |
| VC | 3 | 06 | caps | 真空档 | 领域缩写（风险投资），未登记 |
| Warner | 4 | 10 | medial | 已登记异形 | 公司简称；登记的是 Warner Chappell，文中另有单独使用的 Warner |
| White House | 5 | 08 | medial | 真空档 | 机构名（美国行政当局，"白宫"），未登记 |
| YAM | 3 | 04 | caps | 真空档 | 机器人测试台名（项目名），未登记 |
| Zuckerberg | 3 | 07 | medial | 真空档 | 人名，未登记（标题 1 次 + 正文 2 次） |

#### AI-Native-SDLC-playbook-r2（1 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| Maintain | 3 | 01 | medial | 已登记异形（存疑） | 阶段名；登记的是 Stage 6: Maintenance（词形不同），标题与阶段列表用 Maintain |

#### weight-space-programming（3 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| Python | 27 | 01 | medial | 真空档 | 语言名，未单独登记（glossary 只有 Python kernel / Python sandbox） |
| QA | 3 | 04 | caps | 真空档 | 领域缩写（the QA dataset），未登记 |
| ReLU | 3 | 02 | camel | 真空档 | 激活函数名（技术名），未登记 |

#### how-the-claude-code-team-does-code-review（1 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| PAGE | 4 | 04 | caps | 噪声 | 网页导航文字（Home PAGE / Changelog PAGE）的标题式大写 |

#### commerce-agents-anatomy（0 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|

#### many-01.md（夹具，按二级 ATX 标题切）（7 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| API | 12 | 02 | caps | 真空档 | 领域缩写；夹具没有术语表，全部未登记 |
| HTTP | 4 | 03 | caps | 真空档 | 协议名（领域缩写） |
| JSON | 8 | 12 | caps | 真空档 | 数据格式名（领域缩写） |
| JSONL | 18 | 01 | caps | 真空档 | 数据格式名（领域缩写） |
| KV | 3 | 06 | caps | 真空档 | 领域缩写（KV cache） |
| Slack | 4 | 02 | medial | 真空档 | 产品名 |
| UI | 7 | 02 | caps | 真空档 | 领域缩写 |


已登记异形 5 条（词条是专名、那次运行也登记了，只是形态不同；在真实使用中会成为关卡上的 FAIL，评审者得逐条写 ignored）：

| 语料 | 词 | 频次 | 类别 | 理由 |
|---|---|---|---|---|
| State-of-AI-Report-2026 | Epoch | 5 | medial | 机构简称；登记的是 Epoch AI，文中另有单独使用的 Epoch |
| State-of-AI-Report-2026 | Fable 5 | 6 | medial | 模型名；登记的是整串 Claude Fable 5（另有 Fable 5.1），文中简写为 Fable 5 |
| State-of-AI-Report-2026 | Maven | 3 | medial | 项目简称；登记的是整串 Maven Smart System |
| State-of-AI-Report-2026 | Warner | 4 | medial | 公司简称；登记的是 Warner Chappell，文中另有单独使用的 Warner |
| AI-Native-SDLC-playbook-r2 | Maintain | 3 | medial | 阶段名；登记的是 Stage 6: Maintenance（词形不同），标题与阶段列表用 Maintain |

存疑 1 条：

| 语料 | 频带 | 词 | 频次 | 分类 | 理由 |
|---|---|---|---|---|---|
| AI-Native-SDLC-playbook-r2 | ≥3 | Maintain | 3 | 已登记异形（存疑） | 阶段名；登记的是 Stage 6: Maintenance（词形不同），标题与阶段列表用 Maintain |

## 5. 既有真空档的去向

任务卡的硬约束：TC-A-04 终稿标签里标成真空档的词，在新设计下逐条有交代，不许静默消失。下表由脚本从旧标签文件（`calibration-TC-A.labels.json` 末轮）与当前模块算出。去向类别：

- **仍是 ≥3 带未落位** / **降到或留在频次 2 带** / **降到频次 1**：都还在未落位清单上（频次 1 的候选件照列，只是不进关卡）。
- **被小写佐证淘汰**：有意的取舍，原分类与理由在"旧理由"列。
- **不再是候选**：出现全部并入了某个多词跨度（右列给出含它的跨度、频次与状态），或没过位置规则。

**旧终稿≥3带的真空档（27 条 = 5 运行 17 + 夹具 10）**

- 5 运行 17 条：仍是 ≥3 带未落位 15，降到 / 留在频次 2 带 1，不再是候选（并入跨度或没过位置规则） 1
- 夹具 10 条：仍是 ≥3 带未落位 7，降到 / 留在频次 2 带 1，被小写佐证淘汰 2

| 语料 | 词 | 旧频次 | 旧理由 | 新设计下的去向 | 含它的多词跨度（频次，状态） |
|---|---|---|---|---|---|
| State-of-AI-Report-2026 | AGI | 7 | 领域缩写（通用人工智能），未登记；6/7 处嵌在已登记的 ARC-AGI-2/3 里，只有图表标签 "AGI 2027" 单独出现 | 不再是候选：出现全部并入了多词跨度（见右列） | AGI 2027（1，频次 1，未落位）；ARC-AGI-2（3，已落位）；ARC-AGI-3（3，已落位） |
| State-of-AI-Report-2026 | CNN | 3 | 媒体机构名，未登记 | 仍是 ≥3 带未落位（频次 3 → 3） | — |
| State-of-AI-Report-2026 | DNA | 7 | 领域缩写，未登记 | 仍是 ≥3 带未落位（频次 7 → 7） | — |
| State-of-AI-Report-2026 | Google | 23 | 公司名单独用了 23 次，未登记（登记的只有 Google DeepMind） | 仍是 ≥3 带未落位（频次 23 → 19） | Google DeepMind（3，已落位）；Google Scholar（1，频次 1，未落位） |
| State-of-AI-Report-2026 | IP | 3 | 领域缩写（知识产权），未登记 | 仍是 ≥3 带未落位（频次 3 → 3） | — |
| State-of-AI-Report-2026 | PPO | 3 | 算法名（近端策略优化），未登记 | 仍是 ≥3 带未落位（频次 3 → 3） | — |
| State-of-AI-Report-2026 | Pentagon | 6 | 机构名（五角大楼），未登记 | 仍是 ≥3 带未落位（频次 6 → 6） | — |
| State-of-AI-Report-2026 | SQL | 3 | 领域缩写，未登记 | 仍是 ≥3 带未落位（频次 3 → 3） | — |
| State-of-AI-Report-2026 | SaaS | 3 | 领域缩写，未登记（glossary 只有 SaaSpocalypse） | 仍是 ≥3 带未落位（频次 3 → 3） | — |
| State-of-AI-Report-2026 | Trump | 4 | 人名，未登记 | 仍是 ≥3 带未落位（频次 4 → 4） | — |
| State-of-AI-Report-2026 | VC | 3 | 领域缩写（风险投资），未登记 | 仍是 ≥3 带未落位（频次 3 → 3） | — |
| State-of-AI-Report-2026 | Wren | 3 | 产品名（PolyAI 的 Wren），未登记 | 降到频次 2 带，未落位（频次 3 → 2） | PolyAI Wren（1，频次 1，未落位） |
| State-of-AI-Report-2026 | YAM | 4 | 机器人测试台名（项目名），未登记 | 仍是 ≥3 带未落位（频次 4 → 3） | — |
| State-of-AI-Report-2026 | Zuckerberg | 3 | 人名，未登记（标题 1 次 + 正文 2 次） | 仍是 ≥3 带未落位（频次 3 → 3） | — |
| weight-space-programming | Python | 29 | 语言名，未单独登记（glossary 只有 Python kernel / Python sandbox） | 仍是 ≥3 带未落位（频次 29 → 27） | — |
| weight-space-programming | QA | 3 | 领域缩写（the QA dataset），未登记 | 仍是 ≥3 带未落位（频次 3 → 3） | — |
| weight-space-programming | ReLU | 3 | 激活函数名（技术名），未登记 | 仍是 ≥3 带未落位（频次 3 → 3） | — |
| many-01.md（夹具，按二级 ATX 标题切） | API | 15 | 领域缩写；夹具没有术语表，全部未登记 | 仍是 ≥3 带未落位（频次 15 → 12） | — |
| many-01.md（夹具，按二级 ATX 标题切） | HTTP | 5 | 协议名（领域缩写） | 仍是 ≥3 带未落位（频次 5 → 4） | HTTP 400（1，频次 1，未落位） |
| many-01.md（夹具，按二级 ATX 标题切） | JSON | 8 | 数据格式名（领域缩写） | 仍是 ≥3 带未落位（频次 8 → 8） | — |
| many-01.md（夹具，按二级 ATX 标题切） | JSONL | 18 | 数据格式名（领域缩写） | 仍是 ≥3 带未落位（频次 18 → 18） | — |
| many-01.md（夹具，按二级 ATX 标题切） | KV | 3 | 领域缩写（KV cache） | 仍是 ≥3 带未落位（频次 3 → 3） | — |
| many-01.md（夹具，按二级 ATX 标题切） | Memory | 5 | 存储后端专名：与 JSONL、SQLite 并列作后端名（Memory maintains the projection） | **被小写佐证淘汰**（不含佐证的第 2 轮里仍是候选） | — |
| many-01.md（夹具，按二级 ATX 标题切） | QA | 3 | 测试轨道名 Track QA 的核心词（领域缩写） | 降到频次 2 带，未落位（频次 3 → 2） | — |
| many-01.md（夹具，按二级 ATX 标题切） | Slack | 4 | 产品名 | 仍是 ≥3 带未落位（频次 4 → 4） | — |
| many-01.md（夹具，按二级 ATX 标题切） | Tier | 14 | 文中自造的测试分级名（Tier A / B / C）的核心词 | **被小写佐证淘汰**（不含佐证的第 2 轮里仍是候选） | — |
| many-01.md（夹具，按二级 ATX 标题切） | UI | 7 | 领域缩写 | 仍是 ≥3 带未落位（频次 7 → 7） | — |

**旧终稿=2带的真空档（28 条 = 5 运行 23 + 夹具 5）**

- 5 运行 23 条：降到 / 留在频次 2 带 13，降到频次 1 4，不再是候选（并入跨度或没过位置规则） 6
- 夹具 5 条：降到 / 留在频次 2 带 2，降到频次 1 1，不再是候选（并入跨度或没过位置规则） 2

| 语料 | 词 | 旧频次 | 旧理由 | 新设计下的去向 | 含它的多词跨度（频次，状态） |
|---|---|---|---|---|---|
| State-of-AI-Report-2026 | AUC | 2 | 领域缩写（AUC 0.86），未登记 | 降到频次 1，未落位（候选件照列，不进关卡） | AUC 0.86（1，频次 1，未落位） |
| State-of-AI-Report-2026 | Autopilot | 2 | 产品名（Decagon 的 Autopilot），未登记 | 仍在频次 2 带，未落位（频次不变） | — |
| State-of-AI-Report-2026 | Bitcoin | 2 | 加密货币名（专名），未登记 | 仍在频次 2 带，未落位（频次不变） | — |
| State-of-AI-Report-2026 | CEO | 2 | 通用职位缩写；与 GDP 同类，未登记 | 不再是候选：出现全部并入了多词跨度（见右列） | MongoDB CEO CJ Desai（1，频次 1，未落位） |
| State-of-AI-Report-2026 | Congress | 2 | 机构名（美国国会），未登记 | 仍在频次 2 带，未落位（频次不变） | — |
| State-of-AI-Report-2026 | DRAM | 2 | 领域缩写（存储器类型），未登记 | 仍在频次 2 带，未落位（频次不变） | — |
| State-of-AI-Report-2026 | EV | 2 | 领域缩写（企业价值），图表标签，未登记 | 降到频次 1，未落位（候选件照列，不进关卡） | — |
| State-of-AI-Report-2026 | Hyperion | 2 | 项目名（Meta 的 Hyperion 园区），未登记 | 仍在频次 2 带，未落位（频次不变） | — |
| State-of-AI-Report-2026 | Jensen | 2 | 人名（名）：Jensen Huang 未登记 | 降到频次 1，未落位（候选件照列，不进关卡） | — |
| State-of-AI-Report-2026 | NAV | 2 | 领域缩写（净资产值），未登记 | 仍在频次 2 带，未落位（频次不变） | — |
| State-of-AI-Report-2026 | Python | 2 | 语言名，未登记 | 仍在频次 2 带，未落位（频次不变） | — |
| State-of-AI-Report-2026 | RAM | 2 | 领域缩写（内存），未登记 | 仍在频次 2 带，未落位（频次不变） | — |
| State-of-AI-Report-2026 | SMB | 2 | 领域缩写（中小企业），未登记 | 仍在频次 2 带，未落位（频次不变） | — |
| State-of-AI-Report-2026 | Senate | 2 | 机构名（参议院，a 99-1 Senate vote），未登记；Senate Bill 813 是另一整串（已登记） | 降到频次 1，未落位（候选件照列，不进关卡） | — |
| State-of-AI-Report-2026 | TriMul | 2 | 技术名（一种注意力变体 TriMul），未登记 | 仍在频次 2 带，未落位（频次不变） | — |
| State-of-AI-Report-2026 | XRD | 2 | 领域缩写（X 射线衍射），未登记 | 仍在频次 2 带，未落位（频次不变） | — |
| AI-Native-SDLC-playbook-r2 | UI | 2 | 领域缩写，未登记 | 仍在频次 2 带，未落位（频次不变） | — |
| how-the-claude-code-team-does-code-review | GitHub | 2 | 公司/产品名，未单独登记（登记的只有整串 Claude Code GitHub Action） | 不再是候选：出现全部并入了多词跨度（见右列） | Claude Code GitHub Action（1，已落位）；GitHub Action（1，频次 1，未落位） |
| how-the-claude-code-team-does-code-review | Slack | 2 | 产品名，未登记 | 仍在频次 2 带，未落位（频次不变） | — |
| commerce-agents-anatomy | Ali | 2 | 人名（名）：作者 Ali Shazal 未登记 | 不再是候选：出现全部并入了多词跨度（见右列） | Ali Shazal（2，=2 未落位） |
| commerce-agents-anatomy | Koen | 2 | 人名（姓）：作者 Matthew Koen 未登记 | 不再是候选：出现全部并入了多词跨度（见右列） | Matthew Koen（2，=2 未落位） |
| commerce-agents-anatomy | Matthew | 2 | 人名（名）：作者 Matthew Koen 未登记 | 不再是候选：出现全部并入了多词跨度（见右列） | Matthew Koen（2，=2 未落位） |
| commerce-agents-anatomy | Shazal | 2 | 人名（姓）：作者 Ali Shazal 未登记 | 不再是候选：出现全部并入了多词跨度（见右列） | Ali Shazal（2，=2 未落位） |
| many-01.md（夹具，按二级 ATX 标题切） | Codex | 2 | 产品名（OpenAI Codex 后端） | 降到频次 1，未落位（候选件照列，不进关卡） | OpenAI Codex（1，频次 1，未落位） |
| many-01.md（夹具，按二级 ATX 标题切） | FIFO | 2 | 领域缩写（先进先出队列） | 仍在频次 2 带，未落位（频次不变） | — |
| many-01.md（夹具，按二级 ATX 标题切） | Markdown | 2 | 标记语言名 | 仍在频次 2 带，未落位（频次不变） | — |
| many-01.md（夹具，按二级 ATX 标题切） | OpenAI | 2 | 公司名 | 不再是候选：出现全部并入了多词跨度（见右列） | OpenAI Codex（1，频次 1，未落位）；OpenAI Responses（1，频次 1，未落位） |
| many-01.md（夹具，按二级 ATX 标题切） | Responses | 2 | API 产品名（OpenAI Responses API） | 不再是候选：出现全部并入了多词跨度（见右列） | OpenAI Responses（1，频次 1，未落位） |


读法：

- **≥3 带 17 条（5 运行）里 15 条仍是 ≥3 带未落位**——任务卡"在新设计下频次仍 ≥3 的必须仍是未落位"成立。出关的 2 条：`Wren`（State-of-AI，3 → 2：有一处并进了 `PolyAI Wren`，仍以 `Wren` 留在 =2 带）与 `AGI`（State-of-AI，7 处里 6 处在已登记的 `ARC-AGI-2` / `ARC-AGI-3` 里、随整串落位，1 处在图表标签 `AGI 2027` 里，频次 1）。
- 夹具的 10 条里 7 条仍是未落位；`QA` 降到 =2 带；`Memory`、`Tier` 被小写佐证淘汰（§6）。
- **=2 带 23 条（5 运行）没有一条出关到"看不见"**：13 条仍留在 =2 带；4 条降到频次 1（`AUC` → `AUC 0.86`、`EV`、`Jensen`、`Senate`）；6 条并入多词跨度——其中 commerce-agents 的 4 个人名碎片并成了 2 个整名候选 `Ali Shazal`、`Matthew Koen`（各频次 2，仍是 =2 带未落位），`CEO` 并入 `MongoDB CEO CJ Desai`、`GitHub` 并入 `Claude Code GitHub Action`（已落位）与 `GitHub Action`。

## 6. 小写佐证的边际效果

相对同语法的不含佐证对照，小写佐证只做减法（新增恒为 0）。两对：第 0 轮 → 第 1 轮（语法第一版），第 2 轮 → 第 5 轮（终稿语法；第 5 轮与第 3 轮逐条相同，也就是"第 2 轮 → 第 3 轮"）。

**第 0 轮（不含佐证）→ 第 1 轮（含佐证）**

| 语料 | (a) 条数：不含 → 含 | (a) 被佐证淘汰：噪声 / 已登记异形 / 真空档 / 未分类 | (b) 带被淘汰 |
|---|---|---|---|
| State-of-AI-Report-2026 | 30 → 19 | 11 / 0 / 0 / 0 | 9 |
| AI-Native-SDLC-playbook-r2 | 4 → 1 | 0 / 3 / 0 / 0 | 0 |
| weight-space-programming | 2 → 2 | 0 / 0 / 0 / 0 | 1 |
| how-the-claude-code-team-does-code-review | 3 → 1 | 2 / 0 / 0 / 0 | 0 |
| commerce-agents-anatomy | 0 → 0 | 0 / 0 / 0 / 0 | 0 |
| many-01.md（夹具，按二级 ATX 标题切） | 9 → 7 | 0 / 0 / 2 / 0 | 0 |

- State-of-AI-Report-2026：噪声 11：AI Report（存疑）、Build、Coding、Industry、Model、Pro、Research、Revenue、Run、State（存疑）、Verified；(b) 带被淘汰且有分类的：AI Act（已登记异形）、AI Report 2026（噪声，存疑）、Claude Opus 5（已登记异形）、Data Center（噪声）、Generate（噪声）、Large 4 Preview（已登记异形）、Pass（噪声）、System 2（真空档）、Verify（噪声）；不受影响：CNN（仍是未落位）、DNA（仍是未落位）、Epoch（仍是未落位）、Fable 5（仍是未落位）、GLM-5.3（仍是未落位）、GPT-5（仍是未落位）、Google（仍是未落位）、IP（仍是未落位）、Maven（仍是未落位）、PPO（仍是未落位）、Pentagon（仍是未落位）、SQL（仍是未落位）、SaaS（仍是未落位）、Trump（仍是未落位）、VC（仍是未落位）、Warner（仍是未落位）、White House（仍是未落位）、YAM（仍是未落位）、Zuckerberg（仍是未落位）
- AI-Native-SDLC-playbook-r2：已登记异形 3：Build、Deploy、Test；不受影响：Maintain（仍是未落位）
- weight-space-programming：不受影响：Python（仍是未落位）、ReLU（仍是未落位）
- how-the-claude-code-team-does-code-review：噪声 2：Code、Security；不受影响：PAGE（仍是未落位）
- commerce-agents-anatomy：
- many-01.md（夹具，按二级 ATX 标题切）：真空档 2：Memory、Tier；不受影响：API（仍是未落位）、HTTP（仍是未落位）、JSON（仍是未落位）、JSONL（仍是未落位）、KV（仍是未落位）、Slack（仍是未落位）、UI（仍是未落位）

**第 2 轮（不含佐证）→ 第 5 轮（含佐证）**（第 5 轮与第 3 轮的候选、(a)(b) 清单逐条相同——这一对也就是第 2 轮 → 第 3 轮）

| 语料 | (a) 条数：不含 → 含 | (a) 被佐证淘汰：噪声 / 已登记异形 / 真空档 / 未分类 | (b) 带被淘汰 |
|---|---|---|---|
| State-of-AI-Report-2026 | 30 → 19 | 11 / 0 / 0 / 0 | 10 |
| AI-Native-SDLC-playbook-r2 | 4 → 1 | 0 / 3 / 0 / 0 | 1 |
| weight-space-programming | 3 → 3 | 0 / 0 / 0 / 0 | 0 |
| how-the-claude-code-team-does-code-review | 4 → 1 | 3 / 0 / 0 / 0 | 0 |
| commerce-agents-anatomy | 0 → 0 | 0 / 0 / 0 / 0 | 0 |
| many-01.md（夹具，按二级 ATX 标题切） | 10 → 7 | 0 / 0 / 3 / 0 | 0 |

- State-of-AI-Report-2026：噪声 11：AI Report（存疑）、Build、Coding、Industry、Model、Pro、Research、Revenue、Run、State（存疑）、Verified；(b) 带被淘汰且有分类的：AI Act（已登记异形）、AI Report 2026（噪声，存疑）、Bench（噪声）、Claude Opus 5（已登记异形）、Data Center（噪声）、Generate（噪声）、Large 4 Preview（已登记异形）、Pass（噪声）、System 2（真空档）、Verify（噪声）；不受影响：CNN（仍是未落位）、DNA（仍是未落位）、Epoch（仍是未落位）、Fable 5（仍是未落位）、GLM-5.3（仍是未落位）、GPT-5（仍是未落位）、Google（仍是未落位）、IP（仍是未落位）、Maven（仍是未落位）、PPO（仍是未落位）、Pentagon（仍是未落位）、SQL（仍是未落位）、SaaS（仍是未落位）、Trump（仍是未落位）、VC（仍是未落位）、Warner（仍是未落位）、White House（仍是未落位）、YAM（仍是未落位）、Zuckerberg（仍是未落位）
- AI-Native-SDLC-playbook-r2：已登记异形 3：Build、Deploy、Test；(b) 带被淘汰且有分类的：AI-Native SDLC（噪声）；不受影响：Maintain（仍是未落位）
- weight-space-programming：不受影响：Python（仍是未落位）、QA（仍是未落位）、ReLU（仍是未落位）
- how-the-claude-code-team-does-code-review：噪声 3：Code、Risk、Security；不受影响：PAGE（仍是未落位）
- commerce-agents-anatomy：
- many-01.md（夹具，按二级 ATX 标题切）：真空档 3：Memory、Session、Tier；不受影响：API（仍是未落位）、HTTP（仍是未落位）、JSON（仍是未落位）、JSONL（仍是未落位）、KV（仍是未落位）、Slack（仍是未落位）、UI（仍是未落位）


读法（终稿那一对）：

- **杀掉的 (a) 清单项 20 条**：噪声 14（State-of-AI 11、claude-code-team 3）、已登记异形 3（AI-Native-SDLC 的 `Build` / `Deploy` / `Test`）、**真空档 3（都在夹具）**。
- **被杀的真空档逐条**：`many-01.md` 的 `Memory`（存储后端专名，与 JSONL、SQLite 并列作后端名）、`Session`（文中自造的实体名，schema 名）、`Tier`（文中自造的测试分级名 Tier A / B / C 的核心词）。三条都是"首字母大写的普通词被文档当专名用"——文档别处也用小写的 memory / session / tier（佐证正是据此淘汰的）。5 个真实运行的 ≥3 带清单里没有真空档被杀。
- 频次 2 带另有 11 条候选被淘汰，全部有分类：噪声 7（State-of-AI 的 `AI Report 2026`、`Data Center`、`Bench`、`Generate`、`Pass`、`Verify`，AI-Native-SDLC 的 `AI-Native SDLC`）、已登记异形 3（State-of-AI 的 `AI Act` ← EU AI Act、`Claude Opus 5` ← Opus 5、`Large 4 Preview` ← Mistral Large 4 Preview）、**真空档 1：State-of-AI 的 `System 2`**（System 2 / System 1 architecture，技术名）。这一频带本就不进关卡（N=3），但候选件上不再列它们。
- 不受小写佐证影响的 (a) 项逐条列在各语料的"不受影响"里；其中 `PAGE` 是它管不了的残留。

这一节是用户决定采不采用小写佐证的依据。采用：真实运行的 ≥3 带清单上真空档一条没少，少 14 条噪声与 3 条假 FAIL；代价是夹具 ≥3 带的 3 条真空档与 State-of-AI 频次 2 带的 1 条真空档（`System 2`）不再进候选。不采用：变体 A 的 5 运行噪声占比 36.6%，过不了门。

## 7. 点名 7 词的状态

| 词 | 频次 | 首现 chunk | 类别 | 在未落位清单 | 分类 | 理由 |
|---|---|---|---|---|---|---|
| Zuckerberg | 3 | 07 | medial | 是 | 真空档 | 人名，未登记（标题 1 次 + 正文 2 次） |
| DNA | 7 | 02 | caps | 是 | 真空档 | 领域缩写，未登记 |
| PPO | 3 | 04 | caps | 是 | 真空档 | 算法名（近端策略优化），未登记 |
| SaaS | 3 | 05 | camel | 是 | 真空档 | 领域缩写，未登记（glossary 只有 SaaSpocalypse） |
| CNN | 3 | 09 | caps | 是 | 真空档 | 媒体机构名，未登记 |
| SQL | 3 | 11 | caps | 是 | 真空档 | 领域缩写，未登记 |
| YAM | 3 | 04 | caps | 是 | 真空档 | 机器人测试台名（项目名），未登记 |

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

**(6) 停用表。** `STOP` 停用表 258 条，按候选原样匹配，分组如下（全文在 §8.3 的代码里）：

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

```js
// 句首功能词（小写）：定冠词、代词、疑问词、连词、介词、助动词、数量词。两个用处——
//   ① 并入下面的停用表（TC-A-04）：位置规则只认左端字符，认不出"伪标题 / 字段标签 / 图表记录与正文粘连"的句首
//      （BEFORE THE PULL REQUEST The work…、Model A The answer is…），标定里 The 在 State-of-AI 频次 149、在
//      AI-Native-SDLC 109。表沿用 measure.mjs 度量脚本的同一份（它当初就是为同一类泄漏写的）。
//   ② 名字跨度不以它们起头（TC-A-11，见 lineSpans）。
// 量过：有了小写佐证之后，它们作为停用表条目已是冗余的（去掉后 6 个语料的候选逐条相同）；留下是因为 ②。
const SENTENCE_FUNCTION_WORDS = [
  "The", "This", "That", "These", "Those", "There", "Then", "They", "Their", "Theirs", "Them", "We", "Our", "Ours", "You",
  "Your", "He", "She", "His", "Her", "Him", "It", "Its", "But", "And", "Or", "Nor", "So", "If", "In", "On", "At", "To",
  "For", "From", "With", "As", "By", "Of", "Is", "Are", "Was", "Were", "Be", "Been", "Being", "Has", "Have", "Had", "Do",
  "Does", "Did", "Not", "No", "Yes", "What", "When", "Where", "Which", "Who", "Whom", "Whose", "Why", "How", "While",
  "Since", "After", "Before", "Because", "Although", "Though", "However", "Even", "Still", "Yet", "Now", "Just", "Most",
  "Many", "Some", "Any", "All", "Both", "Each", "Every", "One", "Two", "Three", "First", "Second", "Also", "More", "Less",
  "Than", "Per", "Via", "About", "Across", "Over", "Under", "Into", "Out", "Up", "Down", "Such", "Other", "Another", "Only",
  "Same", "New", "Old", "Several", "Half", "Full",
];

// 停用表（S3 初稿 + TC-A-04 / TC-A-11 标定增补；按候选原样匹配）。
// 只收与具体文档无关的通用词，不收语料里的专名。停用词若在文档里另作专名（如姓氏 May），评审者人工补登，不改表。
// 多词跨度的丢弃条件见 lineSpans：名字词元全部命中，或整串命中。
export const STOP = new Set([
  // 月份
  "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December",
  // 月份缩写
  "Jan", "Feb", "Mar", "Apr", "Jun", "Jul", "Aug", "Sep", "Sept", "Oct", "Nov", "Dec",
  // 星期
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
  // 国名、地区、族名
  "Africa", "African", "America", "American", "Americans", "Asia", "Asian", "Britain", "British", "California", "China",
  "Chinese", "England", "English", "Europe", "European", "France", "French", "Germany", "German", "India", "Indian",
  "Italy", "Italian", "Japan", "Japanese", "Korea", "Korean", "Middle", "East", "Russia", "Russian", "Spain", "Spanish",
  "Taiwan", "Taiwanese", "Texas", "Washington", "United", "States",
  // 全大写常用词
  "AI", "OK",
  // —— 以下是 TC-A-04 标定增补（防的是真实语料里量出的四类噪声；逐类见 docs/term-consistency/calibration-TC-A.md）——
  // 地名与族名（同上组；标定里漏收的：Australia / Iran 各占一条未落位，London / Singapore 等是首都国名，译法固定）
  "Australia", "Bahrain", "Beijing", "Brussels", "Canberra", "Finland", "Gulf", "Iran", "London", "Memphis", "Mexican",
  "Pennsylvania", "San", "Saudi", "Singapore", "Virginia", "Western", "York",
  // 多词地名（TC-A-11）：多词跨度只在名字词元全部命中或整串命中停用表时丢弃——单词条目接不住以停用词开头的
  // United Kingdom 这种地名，要整串加表（标定里 State-of-AI 各出现 2 次）
  "United Kingdom", "European Union",
  // 罗马数字（Part II / Part III 一类编号符号，不是术语；IV 在医学文本里另作"静脉注射"缩写，遇到时人工补登）
  "II", "III", "IV", "VI", "VII", "VIII", "IX", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX",
  // 通用缩写与记号：地区缩写（同 Europe / European，译法固定）、全大写常用缩写（同 AI）、财年时间记号（同月份星期）、
  // 单位与货币代码（标定里 US 频次 61、EU 11、UK 11 全是噪声）
  "US", "UK", "EU", "ML", "FY", "YoY", "GB", "TB", "CNY",
  // 全大写的功能词（全大写小标题、图表标签的残留：BEFORE THE PULL REQUEST、IN FORCE；标定里 THE 在 ccr 频次 8）
  "THE", "OF", "AND", "IN", "ON", "TO", "FOR", "BY", "OR", "IS", "NOT", "BUT", "IF", "ARE", "WAS",
  // 带编号的通名（Part 1 / Phase 3 / Figure 2：章节、阶段、图表的编号引用，不是术语）
  "Part", "Section", "Chapter", "Phase", "Stage", "Step", "Figure", "Table", "Player", "Experiment",
  ...SENTENCE_FUNCTION_WORDS,
]);

// 三类形状（TC-A-04 终稿逐字相同；互斥：一个词只有一种类别）。词尾边界含拉丁扩展字母（À-ɏ：ő ć á é ü ñ …）：
// 不然 Erdős / Gordić / Nicolás 会被截成 Erd / Gordi / Nicol——截出来的半截词永远不是术语（标定实测这三个都是量法假信号）。
const LATIN_TAIL = "\\u00C0-\\u024F";
const CAMEL_SRC = `[A-Z][a-z0-9]+(?:[A-Z][A-Za-z0-9]*)+(?![A-Za-z0-9${LATIN_TAIL}])`; // 内部含大写的鸟形词
const CAPS_SRC = `[A-Z]{2,}(?![A-Za-z0-9])`; // 全大写缩写，两个字母起
// 句中大写词。后面可以直接跟连字符（TC-A-11 订正了 TC-A-04 的 `(?![A-Za-z-])`）：Terminal-Bench、Weight-Space 的
// 首段是 medial，不认它，整串就成不了候选。连字符后是小写的不吸收，只留首段（Agent-based → Agent）。
const MEDIAL_SRC = `[A-Z][a-z]{2,}(?![A-Za-z${LATIN_TAIL}])`;
// 位置规则（作用于 medial 单词、以及以 medial 词元起头的跨度的起点）：命中处左侧文本（右去空白）为空 → 行首，跳过；
// 左端字符不在下述集合 → 跳过。
// 为什么是白名单而不是黑名单：TC-A-04 实测初稿的 21 个跳过字符漏了一整类——下划线强调标记（__Prerequisites__）、
// 项目符号与对勾字形（● Companies、✓ Correct）、百分号（65% 78% Need）、全角冒号、右花括号，6 个语料里 19 个候选
// 只凭这些位置入关，全是标签与普通词；黑名单逐个补必漏，所以反过来定义什么算"句中"。
// 左端是字母 / 数字 / 逗号 / 右括号右引号 / 列表连接符 / 提及符才算句中：标定里 Hellman & Friedman、TCS + Infosys、
// "…going.” Altman"、99-1 Senate vote、2025 Trump signs 这些位置后面是真名字，不能一刀切地跳。
const MEDIAL_KEEP_LEFT_RE = /[A-Za-z0-9,)\]&+·”’@#]/;

// 候选视图：剥机械结构 + 分离标题行 → { body, headings }（headings 是剥过机械结构的标题行数组）。
// 导出供 TC-A-05（终检重推导）与 TC-A-08（原文出现次数）复用——避免出现第三份正则拷贝。
// 剥离正则抄自 verify-mech.mjs stripMechanical 的 :220-235（围栏 :220、行内代码 :222、URL :223、
// 裸域名 :227、HTML 标签 :234）——termbase 不得 import verify-mech（D1，否则成环），两处须保持一致：
// 改其一必须同改另一。每项替换为空格而非空串：防止拼接出新的伪相邻。
// 只剥 S3 列出的这五步；stripMechanical 另有的 SVG / 链接定义行 / 括注 / keep-list 条目不在此剥。
// 标题行（^#{1,6}\s 起）单独存放：不产生候选（D13——只在标题里出现的专名归标题树预译与 consistency ④ 管）。
export function candidateView(text) {
  let s = String(text ?? "");
  s = s.replace(/```[^\n`]*\n?[\s\S]*?```/g, " ").replace(/~~~[^\n~]*\n?[\s\S]*?~~~/g, " ");
  s = s.replace(/`[^`\n]+`/g, " ");
  s = s.replace(/https?:\/\/[^\s)"'`，。、）]+/g, " ");
  s = s.replace(/(?<![A-Za-z0-9.-])((?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,})(\/[^\s)"'`，。、）]*)?/g, " ");
  s = s.replace(/<\/?[a-zA-Z][^>]*>/g, " ");
  const headings = [];
  const body = [];
  for (const line of s.split("\n")) (/^#{1,6}\s/.test(line) ? headings : body).push(line);
  return { body: body.join("\n"), headings };
}

// ---------- 名字跨度（TC-A-11） ----------
//
// 为什么：TC-A-04 量出单词候选的噪声是结构性的——终稿噪声的 79% 是多词专名的碎片（Code ← Claude Code、
// GPT ← GPT-5.5）：候选是单个词、落位是整串相等，多词专名只能以碎片出现，再调停用表也下不去（两轮仍 59.3%）。
// 候选单元改成"名字跨度"：连续的名字词元并成一个候选，已登记的多词专名整串落位，未登记的以整串出现在清单上。
// 一个词元的出现只属于它所在的那一个跨度——碎片不再是候选（Code、Bench、Face 从清单上消失）。
//
// 名字词元 = 三类形状之一的大写词，可带两样附件：
//   ① 单个大写字母 + 连字符的前缀（V-JEPA、R-Zero、E-CommerceBench）：V 单独不是任何形状，但 V-JEPA 是登记的整串；
//   ② 连字符 + 大写或数字开头的尾段，可多段（GPT-5.5、ARC-AGI-2、TTT-Discover、Gemma-3-12B）。
// 词元不得起于字母、数字之后，也不得起于大写字母或数字后的连字符之后：Qwen3.5-397B-A17B 里的 A17B、Qwen3-GPT 里的
// GPT 是别的词的尾段，不是名字。小写字母后的连字符不拦：non-OpenAI、pre-ChatGPT 里的名字仍是名字（与 TC-A-04 的
// 词边界一致）。
// 数字词元 = 版本号、参数量（Evo 1、Opus 4.5、Gemma 3 270M 里的 3 与 270M），只作跨度的夹层或结尾；百分数不算
// （图表标签 "GPT-5 30%" 不该并成一条）。
const HYPHEN_PIECE_SRC = `-[A-Z0-9][A-Za-z0-9]*(?:\\.[0-9]+)*`;
const NAME_TOKEN_SRC = `(?<![A-Za-z0-9])(?<![A-Z0-9]-)(?:[A-Z]-(?=[A-Z]))?(?:(?<camel>${CAMEL_SRC})|(?<caps>${CAPS_SRC})|(?<medial>${MEDIAL_SRC}))(?:${HYPHEN_PIECE_SRC})*`;
const NUMBER_SRC = `(?<![A-Za-z0-9.,])[0-9]+(?:[.,][0-9]+)*[A-Za-z]{0,3}(?![A-Za-z0-9%])`;
const TOKEN_RE = new RegExp(`(?<name>${NAME_TOKEN_SRC})|(?<number>${NUMBER_SRC})`, "g");
// 跨度里名字词元之间的连接符（两侧各一个空格）：Hellman & Friedman、TCS + Infosys、Nathan · Benaich。
// 小写连接词（of / for / and）不吸收：标定里 "X and Y" 是并列的两个名字（OpenAI and Anthropic ×10），并成一条是假跨度；
// "X of Y" 的零件要么是登记了的整串（League of Legends——零件靠语境内包含落位），要么是普通名词短语（State of AI Report）。
const CONNECTOR_GAP_RE = /^ [&+·] $/;
// 词元的"基形"：形状词本身（去掉单字母前缀与连字符尾段）——类别、停用表、句首功能词、小写佐证都看它
const baseOf = (text) => (/^[A-Z]-/.test(text) ? text.slice(2) : text).split("-")[0];
// 句首功能词的小写形（跨度起点按大小写不敏感比对）
const SENTENCE_FUNCTION = new Set(SENTENCE_FUNCTION_WORDS.map((w) => w.toLowerCase()));

// 一行里的跨度（从左到右、互不重叠）→ [{ term, i, j, kind, stop, eligible }]，i / j 是行内偏移。
//   跨度 = 名字词元，后接由单个空格隔开的名字词元或数字词元；名字词元之间也可隔连接符。不跨行。
//   不以句首功能词起头：它们夹在大写词前面只可能是粘连的句首（"…same QA dataset The QA dataset"、伪标题 IN FORCE），
//   让它们起头会把真名吞进一条假跨度（The QA 吞掉 QA，旧真空档 QA 就此降到频次 1 出关）。去掉它、从下一个名字词元
//   起算；The Economist 这类以 The 起头的刊名因此读成 Economist，靠语境内包含落位。单独成词的照旧，只受停用表管
//   （图表标签 YES / NO 不受影响）。比对大小写不敏感：全大写小标题里的 THE、IN 也算。
//   位置规则作用于跨度的起点（规则见 MEDIAL_KEEP_LEFT_RE）。camel / caps 形状的单词词元不需要位置规则（与 TC-A-04
//   一致：图表标签里独占一行的 GPT-5.5 仍是候选），camel / caps 起点的多词跨度同样免检——标定里量过，多词跨度一律
//   要过位置规则的变体关卡清单逐条相同，按任务卡原文取"与现行一致"。
//   停用表：单词跨度看词元本身（基形命中也算：Jan-Aug 的基形是 Jan）；多词跨度只在名字词元全部命中、或整串命中时
//   丢弃——August 2026 / Stage 3 / Part III 这类日期与编号整串丢掉，而 United Kingdom 这种要整串加表、
//   AI Safety Institute 这种以停用词开头的真名字不会被静默丢掉。
function lineSpans(line) {
  const toks = [];
  for (const m of line.matchAll(TOKEN_RE)) {
    if (m.groups.number != null) toks.push({ name: false, i: m.index, j: m.index + m[0].length });
    else {
      const base = baseOf(m[0]);
      toks.push({ name: true, base, kind: m.groups.camel != null ? "camel" : m.groups.caps != null ? "caps" : "medial", stop: STOP.has(m[0]) || STOP.has(base), i: m.index, j: m.index + m[0].length });
    }
  }
  const out = [];
  let k = 0;
  while (k < toks.length) {
    const first = toks[k];
    if (!first.name) { k++; continue; }
    const parts = [line.slice(first.i, first.j)];
    const names = [first];
    let end = first.j;
    let e = k + 1;
    for (let nx = toks[e]; nx; nx = toks[e]) {
      const gap = line.slice(end, nx.i);
      if (nx.name && (gap === " " || CONNECTOR_GAP_RE.test(gap))) { parts.push(gap, line.slice(nx.i, nx.j)); names.push(nx); end = nx.j; e++; }
      else if (!nx.name && gap === " ") { parts.push(gap, line.slice(nx.i, nx.j)); end = nx.j; e++; }
      else break;
    }
    while (names.length > 1 && SENTENCE_FUNCTION.has(names[0].base.toLowerCase())) { names.shift(); parts.splice(0, 2); }
    const head = names[0];
    const term = parts.join("");
    const multi = names.length > 1 || end !== head.j;
    const left = line.slice(0, head.i).trimEnd();
    const whitelisted = !!left && MEDIAL_KEEP_LEFT_RE.test(left[left.length - 1]);
    const eligible = head.kind !== "medial" || whitelisted;
    const stop = !multi ? head.stop : names.every((t) => t.stop) || STOP.has(term);
    out.push({ term, i: head.i, j: end, kind: head.kind, stop, eligible });
    k = e;
  }
  return out;
}

// 扫描全部 chunk：每个跨度串的出现位置（正文 + 标题行，带 chunk 号与绝对偏移，供词级包含用）。
// 视图文本 = 正文 + "\n" + 标题行（与 candidateView 同一次剥离）。出现按 chunk 号升序压入。
function scanChunks(chunks) {
  const views = (Array.isArray(chunks) ? chunks : [])
    .map((c) => ({ nn: Number(c.nn), ...candidateView(c.text) }))
    .sort((a, b) => a.nn - b.nn);
  const occ = new Map(); // term → [{ nn, ci, s, e, ok }]；ok = 正文里起点过了位置规则的出现
  const info = new Map(); // term → { kind, stop }
  views.forEach((v, ci) => {
    const visit = (text, base, isHeading) => {
      let at = base;
      for (const line of text.split("\n")) {
        for (const s of lineSpans(line)) {
          if (!info.has(s.term)) info.set(s.term, { kind: s.kind, stop: s.stop });
          (occ.get(s.term) ?? occ.set(s.term, []).get(s.term)).push({ nn: v.nn, ci, s: at + s.i, e: at + s.j, ok: !isHeading && s.eligible });
        }
        at += line.length + 1;
      }
    };
    visit(v.body, 0, false);
    visit(v.headings.join("\n"), v.body.length + 1, true);
  });
  return {
    occ,
    info,
    viewTexts: () => views.map((v) => v.body + "\n" + v.headings.join("\n")),
  };
}

// 小写佐证：候选里的每个字母词（全大写的词不参与），若在同一语料的散文视图（正文 + 标题行，与候选同一个视图）中
// 也以小写整词出现，说明文档把它当普通词用；全是这种词的候选不入候选。
// 为什么：只做跨度与语境内包含时，图表标签与粗体小标题里的普通词（Revenue、Data scientists、Build tests、
// Standard Gemma 4）仍是噪声——TC-A-11 第 0 轮量得 5 运行噪声占比 35.9%，加了这一条降到 4.3%。
// 为什么看整个候选而不是逐词：多词专名多由普通词拼成（Claude Code、Hugging Face、Air Street Capital），逐词淘汰会把
// 名字拆散；只要候选里有一个词文档从不当普通词用（Claude、Hugging），整条就还是名字。
// 为什么全大写的词不参与：它们的小写形会撞上别的词（NAV 撞 nav、RAM 撞 ram），小写出现说明不了什么；全大写小标题的
// 残留（IN FORCE、THE PULL REQUEST）靠其余的词淘汰，只剩全大写词的（PAGE）淘汰不了——已知的残留噪声。
// 代价：首字母大写的普通词被文档当专名用的一类（夹具里的 Memory、Tier、Session）不再进候选——这类靠大写规则本来就
// 抓不准，归批 B 的定义句观测（T3）。量过"小写次数不少于大写次数才淘汰"的放宽：救得回这三条，也把 Model、Coding、
// Build 这类噪声全放回来（5 运行 36.6%），不采用。
function lowercaseAttested(texts) {
  const set = new Set();
  for (const t of texts) for (const m of t.matchAll(/(?<![A-Za-z0-9À-ɏ])[a-zÀ-ɏ]+(?![A-Za-z0-9À-ɏ])/g)) set.add(m[0]);
  return set;
}
function commonWordCandidate(term, lowerSet) {
  const words = [];
  for (const m of term.matchAll(/[A-Za-zÀ-ɏ]+/g)) if (!/^[A-ZÀ-ɏ]+$/.test(m[0])) words.push(m[0]); // 全大写的缩写不参与
  return words.length > 0 && words.every((w) => lowerSet.has(w.toLowerCase()));
}

// 候选提取（S3）：chunks = [{ nn, text }]（约定按 nn 升序；此处再排一次，firstNn 不依赖调用方）→
// { candidates: [{ term, count, firstNn, kind }] }，按 term 码位序。term 可以是多词的名字跨度。
//   kind：跨度首个词元的形状（camel / caps / medial）。
//   count：该跨度在全部 chunk 的正文视图 + 标题行里的出现次数（D13）。
//   firstNn：首次出现（正文或标题）的 chunk 号。
//   成候选的条件：非停用；至少有一处正文出现的起点过了位置规则——只在标题行、行首、句首出现的跨度不产候选
//   （D13：只在标题里出现的专名归标题树预译与 consistency ④ 管），但它们的出现计入 count 与 firstNn；再过小写佐证。
function collectCandidates(scan) {
  const lowerSet = lowercaseAttested(scan.viewTexts());
  const candidates = [];
  for (const [term, list] of scan.occ) {
    if (scan.info.get(term).stop || !list.some((o) => o.ok)) continue;
    if (commonWordCandidate(term, lowerSet)) continue;
    candidates.push({ term, count: list.length, firstNn: list[0].nn, kind: scan.info.get(term).kind });
  }
  // 码位序：候选是 BMP 字符（含连接符 ·），UTF-16 码元序即码位序
  candidates.sort((a, b) => (a.term < b.term ? -1 : a.term > b.term ? 1 : 0));
  return candidates;
}
```

落位侧（`resolveCoverage`、语境内的词级包含、`judgeCoverage`）：

```js
// 落位判定（S6；纯函数）。candidates 是 extractTermCandidates 的结果（或任一 [{ term, count, firstNn, kind }]），
// glossary 是 parseGlossary 的结果，registry 是 loadRegistry 的结果或 null（无 keep-list 文件 → 按空表）。
// 只考察 count ≥ minFreq 的候选：examined = 这些候选的个数，resolved = 其中落位的个数。
// 落位规则（逐条按 S6；**不做无条件的子串包含**——那会造成假落位，让关卡形同虚设）：
//   ① glossary：存在条目 g 使 enVariants(g.en) 含 term.toLowerCase()——单向：条目 agent 接得住候选 Agents，
//      条目 Agents 接不住候选 agent（是否对称由标定 TC-A-04 量，不在此"顺手对称化"）；
//   ② keep-list 三列表：有与 term 大小写不敏感相等的条目（整串相等，不 trim、不做单复数归一）；
//   ③ ignored：term 大小写不敏感相等且 reason.trim() 非空（非字符串 reason 视同空）；
//   ④ scoped：term 是 scoped 的键（原样查找，同 checkKeepList 的 scoped[t]）但不在三列表 → 落位并出 WARN——
//      死键是登记表自身的事实，候选已由 glossary / ignored 落位时 WARN 照出；
//   ⑥ 语境内的词级包含（TC-A-11）：term 在 options.contained 里——它的每一处出现都落在某条已登记多词条目的一处
//      出现之内。出现覆盖由 judgeCoverage 从原文算好传进来（本函数不读盘）；contained 缺省为空集。
//   ⑤ 都不是 → unresolved：只有理由为空的 ignored 条目 → why = "ignored 理由为空"；其余 → why = "未落位"。
// warns 是字符串数组，每条自带前缀词。考察范围：scoped 死条目、登记冲突只看入关候选；ignored 非候选看
// 任何频次的候选；多源一译与候选无关。顺序确定：逐候选（码位序）的 scoped 死条目、登记冲突 →
// ignored 非候选（登记表顺序）→ 多源一译（术语表顺序）。
export function resolveCoverage(candidates, glossary, registry, { minFreq = 3, contained = null } = {}) {
  const cands = Array.isArray(candidates) ? candidates : [];
  const reg = registry ?? {};
  const listKeys = new Set(
    [reg.keep, reg.properNouns, reg.abbreviations].flatMap((l) => (Array.isArray(l) ? l : [])).map(lower)
  );
  const scoped = reg.scoped && typeof reg.scoped === "object" ? reg.scoped : {};
  const ignored = (Array.isArray(reg.ignored) ? reg.ignored : [])
    .map((e) => ({ term: String(e?.term ?? ""), reason: typeof e?.reason === "string" ? e.reason : "" }))
    .filter((e) => e.term.trim() !== "");
  const gEntries = (Array.isArray(glossary) ? glossary : [])
    .filter((g) => g != null && typeof g.en === "string")
    .map((g) => ({ g, variants: enVariants(g.en) }));
  const candKeys = new Set(cands.map((c) => lower(c?.term)));
  const covered = contained instanceof Set ? contained : new Set(contained ?? []);

  const unresolved = [];
  const warns = [];
  let examined = 0;
  let resolved = 0;
  for (const c of cands) {
    if (!(c.count >= minFreq)) continue;
    examined++;
    const term = String(c.term);
    const tl = term.toLowerCase();
    const gHits = gEntries.filter((x) => x.variants.includes(tl)).map((x) => x.g);
    const inLists = listKeys.has(tl);
    const igHits = ignored.filter((e) => e.term.toLowerCase() === tl);
    const scopedDead = Object.hasOwn(scoped, term) && !inLists;
    // "存在"一条理由非空的 ignored 即落位；"只有"空理由条目才算「ignored 理由为空」
    if (gHits.length || inLists || igHits.some((e) => e.reason.trim() !== "") || scopedDead || covered.has(term)) {
      resolved++;
    } else {
      unresolved.push({ term, count: c.count, firstNn: c.firstNn, kind: c.kind, why: igHits.length ? "ignored 理由为空" : "未落位" });
    }
    if (scopedDead) {
      warns.push(`scoped 死条目：${term}（scoped 的键不在 keep / properNouns / abbreviations 三列表里，chunk 限定不生效——补进三列表或删除该键）`);
    }
    if (inLists) {
      // term 同时落位 keep-list 与 glossary，且 glossary 译名是纯中文（不含 ASCII 字母）——两处指令互相矛盾
      for (const g of gHits) {
        if (g.zh && !hasAsciiLetter(g.zh)) warns.push(`登记冲突：${term}（keep-list 要求保留原文，glossary 译作「${g.zh}」）`);
      }
    }
  }
  for (const e of ignored) {
    if (!candKeys.has(e.term.toLowerCase())) warns.push(`ignored 非候选：${e.term}`);
  }
  // 多源一译：术语表自身的性质，与候选无关——两个不同英文条目的主译名相同且不含 ASCII 字母
  const byZh = new Map();
  for (const { g } of gEntries) {
    if (!g.zh || hasAsciiLetter(g.zh)) continue;
    const ens = byZh.get(g.zh) ?? new Set();
    ens.add(g.en);
    byZh.set(g.zh, ens);
  }
  for (const [zh, ens] of byZh) {
    if (ens.size >= 2) warns.push(`多源一译：「${zh}」← ${[...ens].join("、")}`);
  }
  return { unresolved, warns, examined, resolved };
}

// ---------- 语境内的词级包含（TC-A-11） ----------
//
// 为什么：跨度语法吸收不了名字里的小写词与连接词（SK hynix、Center for AI Safety、League of Legends）、所有格与括注
// （Liars' Bench、Adam's Law、Pair(s)）、带冒号的阶段名（Stage 3: Build）、以句首功能词起头的刊名（The Economist）——
// 这些名字里的名字词元仍是单词候选，整串相等接不住。候选的每一处出现都落在某条已登记多词条目的一处出现之内时，
// 它并没有被单独使用，译法随那条条目走，算落位。
// 为什么必须是"每一处"：无条件的词级包含会把真缺口藏起来——State-of-AI 里 Google 单独用了 19 次、只登记了
// Google DeepMind，单独使用就是缺口，不能算落位。
// 已登记条目的出现怎么认：条目原文按空白拆成段、段间允许同一行内的任意空白（不跨行——跨行会把两个挨着的词拼成一条
// 假条目）、大小写不敏感（与整串相等同一口径：登记 Air Street Capital 也接得住全大写的 AIR STREET CAPITAL）、
// 两端以字母数字为界、后面不紧跟 ".数字"（Opus 5 不算出现在 Opus 5.5 里）。只有含 ≥2 个字母数字段的条目才可能
// 包住别的词，单词条目不参与。

// 条目 → 匹配它全部出现的正则；只有一个字母数字段的条目返回 null
function entryPattern(entry) {
  const runs = String(entry ?? "").match(/[A-Za-z0-9]+/g) ?? [];
  if (runs.length < 2) return null;
  return `(?<![A-Za-z0-9])(?:${String(entry).trim().split(/\s+/).map(escRe).join("[^\\S\\n]+")})(?![A-Za-z0-9]|\\.[0-9])`;
}
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// 区间覆盖索引：starts 升序，maxEnd[i] = 前 i + 1 个区间里最大的右端点。
// covers(s, e) ⟺ 存在单个区间 [a, b) 使 a ≤ s 且 e ≤ b——必须是同一条目的一处出现包住整条候选，相邻两条拼起来不算。
function coverIndex(intervals) {
  intervals.sort((x, y) => x[0] - y[0]);
  const starts = intervals.map((x) => x[0]);
  const maxEnd = [];
  let cur = -1;
  for (const [, e] of intervals) { cur = Math.max(cur, e); maxEnd.push(cur); }
  return {
    covers(s, e) {
      let lo = 0;
      let hi = starts.length; // 二分：最后一个 start ≤ s 的下标 + 1
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (starts[mid] <= s) lo = mid + 1;
        else hi = mid;
      }
      return lo > 0 && maxEnd[lo - 1] >= e;
    },
  };
}

// 算出"每一处出现都被已登记多词条目包住"的候选：Set<term>。纯函数。
// scan 是 scanChunks 的结果（候选与出现位置同源）；countAtLeast 以下的候选不参与（调用方只考察达门槛的）。
// 每条条目各自扫一遍：条目之间会嵌套（SWE-bench 与 SWE-bench Lite、Terminal-Bench 与 Terminal-Bench 2.0），
// 并成一条交替正则时同一位置只有先试到的那条算数，长条目的出现会丢。实测不慢：State-of-AI 的 653 条专名 × 13 个 chunk
// 约 160 毫秒。
function containedTerms(scan, glossary, registry, countAtLeast = 1) {
  const add = (entry) => {
    const p = entryPattern(entry);
    if (p) patterns.push(new RegExp(p, "gi"));
  };
  const patterns = [];
  for (const g of Array.isArray(glossary) ? glossary : []) if (g != null) add(g.en);
  const reg = registry ?? {};
  for (const k of ["keep", "properNouns", "abbreviations"]) for (const e of Array.isArray(reg[k]) ? reg[k] : []) add(e);
  const out = new Set();
  if (!patterns.length) return out;
  const covers = scan.viewTexts().map((text) => {
    const iv = [];
    for (const re of patterns) for (const m of text.matchAll(re)) iv.push([m.index, m.index + m[0].length]);
    return coverIndex(iv);
  });
  for (const [term, list] of scan.occ) {
    if (list.length < countAtLeast) continue;
    if (list.every((o) => covers[o.ci].covers(o.s, o.e))) out.add(term);
  }
  return out;
}

// 覆盖判定的编排：读盘之后的输入 → 判定结果。CLI 与终检（TC-A-05）共用这一条路径——终检手里只有 inv
// （工作目录清单），要在不调 CLI 的情况下走同一判定。纯函数：不读盘、不写盘。
//   chunks：[{ nn, text }]（chunk 原文；候选从这里重推导，S3）
//   glossary：parseGlossary 的结果（缺术语表 → null / []）；registry：loadRegistry 的结果或 null
//   candidatesOnDisk：落盘候选件全文；null（文件不存在）→ 不比对。非 null 时须同时给 originalSha 与
//   chunkCount（candidates 动词写盘时的同参数）——不一致只追加一条 warns，不影响判定。
// 候选与出现位置出自同一次扫描：语境内包含（containedTerms）用的是候选 count 的同一份出现，判据才对得上。
export function judgeCoverage(chunks, glossary, registry, { minFreq = 3, candidatesOnDisk = null, originalSha, chunkCount } = {}) {
  const scan = scanChunks(Array.isArray(chunks) ? chunks : []);
  const candidates = collectCandidates(scan);
  const r = resolveCoverage(candidates, glossary, registry, { minFreq, contained: containedTerms(scan, glossary, registry, minFreq) });
  if (candidatesOnDisk != null && candidatesOnDisk !== renderCandidates(candidates, { originalSha, chunkCount })) {
    r.warns.push(CANDIDATES_STALE_WARN);
  }
  return { unresolved: r.unresolved, warns: r.warns, examined: r.examined, resolved: r.resolved, minFreq };
}
```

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
