# 术语候选规则标定（TC-A-04）

任务卡：`docs/term-consistency/execution-plan-TC-A.md` 的 TC-A-04。数据：5 个已交付运行（refined-stock，只读）+ 夹具 `many-01.md`。
本文的数字表、清单表、噪声主因、规则全文都由 `docs/term-consistency/measure/calibration.mjs` 从代码与 `calibration-TC-A.labels.json` 生成（模板里的 gen 占位符由脚本填入），不手抄；重跑方法见 §2.3。分类数据在 `docs/term-consistency/measure/calibration-TC-A.labels.json`。

## 1. 结论摘要

### 1.1 关卡：未过门

频次 ≥3 的未落位候选里，噪声占比（已登记异形算非噪声）：

| 口径 | 第 0 轮（初稿） | 第 1 轮 | 第 2 轮（终稿） |
|---|---|---|---|
| 5 运行合计 | 110/156 = 70.5% | 74/120 = 61.7% | 67/113 = **59.3%** |
| 5 运行合计（噪声 + 存疑） | 112/156 = 71.8% | 76/120 = 63.3% | 69/113 = **61.1%** |
| 6 语料合计 | 113/169 = 66.9% | 74/130 = 56.9% | 67/123 = **54.5%** |
| 6 语料合计（噪声 + 存疑） | 115/169 = 68.0% | 76/130 = 58.5% | 69/123 = **56.1%** |

两个口径都是 >30%，调了两轮仍不达（D11）。按任务卡停下来：**代码停在第 2 轮的状态、测试全绿，不带病进 TC-A-05**。两轮调规则都是只做减法——新增候选 0、消失 59 条且逐条是噪声，没有任何真空档或已登记异形消失（§5）。

终稿下单独超过 30% 的运行：State-of-AI 62.6%（57/91）、how-the-claude-code-team 100%（4/4）、AI-Native-SDLC 33.3%（2/6）、weight-space 33.3%（4/12）；commerce-agents 与夹具已无噪声（0 条）。逐轮逐语料的占比见 §3.2。

**为什么过不了**：终稿 67 条噪声里 53 条（79%）是"多词专名的碎片"——`Code`（Claude Code）、`Street`（Air Street Capital）、`Bench`（SWE-bench）、`Security`（Claude Code Security）这类普通词，只因处在一个大写的多词名字里才成了句中大写词。候选是单个词、落位是整串相等，多词专名在这套接口下只能以碎片出现。能治它的规则（"左邻是大写词就跳"）会让未登记名字的词条消失——`Autopilot`（Decagon's Autopilot）、`Codex`（OpenAI Codex）、`Koen` / `Shazal`（作者 Matthew Koen、Ali Shazal）；§6 的假想分析显示，即使把这种会误伤的规则加上，也只能降到 41.3% / 35.6%，仍不达 30%。**要过门需要计划变更（多词候选，或落位匹配放宽到词级包含），不是再调一轮停用表能解决的**——见 §10.2 的条数与建议，交用户裁定。

### 1.2 Step 8 ⑧（处置混用清单）：本批不接入

按 S11 末段的定义，终稿规则下 5 个运行共 213 个对象，被列为混用 44 个，逐条人工核对后**真混用 1 个（2.3%）**，远低于 50%。第 0 轮是 268 个对象、48 个被列、1 个真混用。结论：不接入。数据与逐条分类见 §8。

### 1.3 对 N=3 的建议：维持 3，不降到 2

终稿下频次恰为 2 的未落位候选 5 运行 99 条：真空档 23、已登记异形 25、噪声 51（51.5%）；6 语料 104 条，噪声 49.0%。降到 2 会多放进 99 条，其中一半是噪声，和 ≥3 带同质——门槛降低不解决噪声问题，只是放大清单。频次 2 带里确有漏关的真空档（Hyperion、Autopilot、Bitcoin、DRAM、NAV、SMB、XRD、AUC……），但它们要靠 §10.2 的匹配口径或多词候选解决，而不是靠降门槛。分频带数字见 §9。

### 1.4 规则改了什么（三处，都在"可以改的"范围内）

1. **位置规则由黑名单改白名单**：medial 命中处左端字符必须是字母、数字、逗号、右括号右引号、列表连接符（`& + ·`）或提及符（`@ #`），否则跳过。初稿的 21 个跳过字符漏了整整一类：下划线强调标记（`__Prerequisites__`）、项目符号与对勾字形（`● Companies`、`✓ Correct`）、百分号、全角冒号、右花括号——6 个语料里 19 个候选只凭这些位置入关，全是标签与普通词。
2. **词尾边界含拉丁扩展字母**：`Erdős` / `Gordić` / `Nicolás` 不再被截成 `Erd` / `Gordi` / `Nicol`（3 个量法假信号）。
3. **停用表 73 → 256**，按类增补：地名与族名 18、罗马数字 17、通用缩写与记号 9（US / UK / EU / ML / FY / YoY / GB / TB / CNY）、全大写功能词 15、带编号的通名 10（Part / Section / Phase / Figure……）、句首功能词 114（沿用 measure.mjs 的同一份表）。

候选总数 1138 → 1057（少 81：停用表 59、位置白名单 19、词尾边界 3）。

### 1.5 验收点名的 7 个词

终稿下全部仍是 State-of-AI 的未落位候选，分类都是真空档：

| 词 | 频次 | 首现 chunk | 类别 | 在未落位清单 | 分类 | 理由 |
|---|---|---|---|---|---|---|
| Zuckerberg | 3 | 07 | medial | 是 | 真空档 | 人名，未登记（标题 1 次 + 正文 2 次） |
| DNA | 7 | 02 | caps | 是 | 真空档 | 领域缩写，未登记 |
| PPO | 3 | 04 | caps | 是 | 真空档 | 算法名（近端策略优化），未登记 |
| SaaS | 3 | 05 | camel | 是 | 真空档 | 领域缩写，未登记（glossary 只有 SaaSpocalypse） |
| CNN | 3 | 09 | caps | 是 | 真空档 | 媒体机构名，未登记 |
| SQL | 3 | 11 | caps | 是 | 真空档 | 领域缩写，未登记 |
| YAM | 4 | 04 | caps | 是 | 真空档 | 机器人测试台名（项目名），未登记 |

Zuckerberg 在真实运行里是 chunk 07 的标题行 1 次（`### Muse brings Zuckerberg's "personal superintelligence" vision…`）+ 正文 2 次（chunk 07、chunk 13），频次 3、首现 07——D13"标题行计入频次"的验证成立（剥掉标题就不够 3）。

### 1.6 需要用户裁定的事（本卡没有擅自做）

- **多词专名怎么进候选**：这是噪声的大头（79%），也是 =2 带里真空档漏关的原因。见 §10.2 的三种做法与各自影响的条数。
- **落位匹配要不要放宽**（冻结接口）：已登记异形 54 条 + 整串已登记的普通词碎片，在关卡上都会成为 FAIL，评审者得逐条写 ignored。放宽后 5 运行 (a) 未落位从 113 降到 43，真空档 17 条全部保留。见 §10.2。
- **未过门之后怎么走**：TC-A-05（终检接入）按任务卡不进。

## 2. 数据与方法

### 2.1 语料与读法

- 5 个已交付运行：`/home/claude/project/refined-stock/xl-translator/` 下的 `State-of-AI-Report-2026`、`AI-Native-SDLC-playbook-r2`、`weight-space-programming`、`how-the-claude-code-team-does-code-review`、`commerce-agents-anatomy`。下文与分类文件里的短 id 依次是 `soai`、`sdlc`、`wsp`、`ccr`、`com`；夹具是 `fx`。
- 读法与 termbase.mjs 的 CLI 同口径（照 measure.mjs 的先例，只 import 纯函数）：`original-<title>.md` 定 title；`chunks/` 下文件名匹配 `chunk-(\d{2,3})X?-` 的按 NN 排序；译文读 `translated-chunks/translated-chunk-NN.md`；`glossary-<title>.md` 交给 `parseGlossary`；`keep-list-<title>.json` 交给 `loadRegistry`。候选用 `extractTermCandidates`，落位用 `resolveCoverage`（minFreq 3 / 2 / 1 各跑一次），视图用 `candidateView`，⑧ 用 `enVariants`、`surfaceVariants`、`annoKey` 与 verify-mech.mjs 的 `stripMechanical`。
- 只读纪律见 §11。

- State-of-AI-Report-2026：chunk 13、已译 13；glossary 202 条；keep-list 存在（键：keep / properNouns / abbreviations / scoped）。
- AI-Native-SDLC-playbook-r2：chunk 5、已译 5；glossary 195 条；keep-list 存在（键：keep / properNouns / abbreviations / scoped）。
- weight-space-programming：chunk 5、已译 5；glossary 114 条；keep-list 存在（键：keep / properNouns / abbreviations / scoped）；目录里另有 keep-list-weight-space-programming.md、keep-list.json（未读，按 original-<title>.md 定位的规范文件名为准）。
- how-the-claude-code-team-does-code-review：chunk 4、已译 4；glossary 77 条；keep-list 存在（键：keep）。
- commerce-agents-anatomy：chunk 3、已译 3；glossary 133 条；keep-list 存在（键：keep）。
- many-01.md：23 个 chunk（按二级 ATX 标题切，围栏感知）；逐 chunk 字节 1191 / 2159 / 1549 / 2903 / 2018 / 5710 / 12267 / 15630 / 6054 / 19332 / 3737 / 5834 / 7242 / 11503 / 15782 / 6233 / 41991 / 6451 / 2161 / 25724 / 7723 / 28376 / 1933；无术语表、无 keep-list、无译文（全部候选都是未落位，⑧ 不适用）。

### 2.2 夹具切法

`scripts/test/regression/fixtures/many/many-01.md`（233,525B，3446 行）在内存里按**二级 ATX 标题**（`^## `）切成 23 个 chunk，围栏感知（围栏内的 `#` 行不算标题）：第一个围栏外 `## ` 之前的内容（一级标题与前言）是 chunk 1，其后每个 `## ` 小节连同其下子节是一个 chunk；切分后拼接与原文逐字节相同（脚本断言）。取二级而不是一级：真实分段器（segment.mjs）的目标带是 8–15KB，二级小节最接近这个粒度，一级只有 4 段、每段近 50KB。各 chunk 字节数见 §2.1 末行。切法只影响 firstNn——候选与频次是对全部 chunk 聚合的，切点又不在围栏内，逐 chunk 剥离的结果与切法无关。夹具没有术语表、keep-list 和译文，所以全部候选都是未落位，⑧ 不适用。

### 2.3 脚本用法与重跑

`docs/term-consistency/measure/calibration.mjs`，只读、确定性；文件头有全文用法。要点：

- 无参数：按当前 `scripts/termbase.mjs` 打印逐语料数字表。
- `--termbase <file>`：换一份模块来量。复现第 0 轮：`git show 7451b6b:yiyue31-xl-translator/scripts/termbase.mjs > /tmp/tb0/termbase.mjs`（须与 `cli-guard.mjs` 同目录），再 `--termbase /tmp/tb0/termbase.mjs`，数字表应与 §3 的第 0 轮一致。
- `--labels calibration-TC-A.labels.json`：校验分类齐全（三轮清单的并集每条都有分类），打印占比、分频带、噪声主因、⑧、点名 7 词；当前代码的数字表与末轮存的不一致时报错（文档与代码漂移）。本文就是 `--assemble` 模板生成的。
- `--dump <dir>` 把待分类清单连同上下文片段写到 refined-stock 之外；`--snapshot` 追加一轮；`--import <dir>` 并入 `.tsv` 人工分类（5 列，噪声可带第 6 列主因）。写出目标落在 refined-stock 检出内、或在它里面启动，都拒绝运行。
- 重新生成本文（手写部分在同目录的 `calibration-TC-A.template.md`，`{{gen:…}}` 占位符由脚本填入）：

  ```
  node docs/term-consistency/measure/calibration.mjs \
    --labels docs/term-consistency/measure/calibration-TC-A.labels.json \
    --assemble docs/term-consistency/measure/calibration-TC-A.template.md \
    --out docs/term-consistency/calibration-TC-A.md
  ```

### 2.4 分类口径（(a)(b) 共用，逐条人工）

- **真空档**：专名或文档专有义项——人名、机构 / 公司 / 产品 / 项目名、地名、模型 / 技术名、领域术语与缩写、文中自造的概念名。评审者需要为它定一个译法并保持一致，而那次运行没有登记。判断用这一句：这篇文档是否把它当作一个名字或术语来用，以至于译法不一致会构成真实缺陷。
- **噪声**：普通词，只因位置或排版才在句中成了大写（位置规则没拦住的句首形态、标题 / 表格 / 图表标签 / frontmatter 泄漏出来的标题式大写）、通用名词与形容词、地名与族名、通用符号与缩写（单位、货币、地区缩写、时间记号、罗马数字）、带编号的通名。抽出来是错的，评审者看了是浪费。
- **已登记异形**：词条本身是专名，那次运行也登记了，只是形态不同（带版本号、连字符整串、全名的一部分、所有格、带括注），被"整串相等"的匹配口径判成未落位。匹配规则是冻结接口，没有改。
- **碎片的分界线**（两类对占比的影响方向相反，所以写明）：候选是某个多词专名的一个成分时，看**这个词条自己**是不是专名。是——人名的姓或名、机构缩写、公司 / 产品 / 项目的独特名、模型系列名、阶段名——归已登记异形（进分母不进分子，压低占比）；不是——普通名词、形容词、通用缩写、型号后缀，如 `Code` ← Claude Code、`Bench` ← SWE-bench、`Pro` ← GPT-5.4 Pro——归噪声，主因记"多词专名的碎片"（进分子，抬高占比）。条数：已登记异形 (a) 29、(b) 25；普通词碎片 (a) 53、(b) 32。§2.5 给出两种归法各走到头的占比。
- **存疑**（`doubt: true`）：按最佳判断归类后仍拿不准的条目，照最佳判断归类、另加标记；报告同时给"噪声占比"与"噪声 + 存疑占比"两个数。没有为了过线把拿不准的归成真空档——存疑的两个方向都有（归噪声的 ML、Report、State；归真空档的 AGI、CEO；归已登记异形的 Maintain、Apollo）。
- 全部条目都是读了上下文片段后逐条写的（每条至多 4 处片段、每侧 44 字符）；没有用模式预填。噪声另逐条归了主因（六类，见 §5）。

### 2.5 占比口径

噪声占比 = (a) 中"噪声"的条数 ÷ (a) 的总条数（真空档 + 噪声 + 已登记异形）；噪声 + 存疑占比的分子是"噪声或存疑"。关卡：5 运行合计与 5 运行 + 夹具合计两个口径都要 ≤30%；单个运行超标不单独构成失败，但在 §3.2 点名。口径敏感性：

| 范围 | (a) 总数 | 本报告口径（普通词碎片算噪声） | 把专名碎片（已登记异形）也算作噪声 | 把普通词碎片全算作非噪声（只剩位置排版与带编号通名） |
|---|---|---|---|---|
| 5 运行合计 | 113 | 67/113 = 59.3% | 96/113 = 85.0% | 14/113 = 12.4% |
| 6 语料合计 | 123 | 67/123 = 54.5% | 96/123 = 78.0% | 14/123 = 11.4% |

### 2.6 ⑧ 的量法（按 S11 末段；按此重跑应得第 0 轮 48、终稿 44）

- **对象**：当前规则下的候选里，频次 ≥2（频次含标题行里的出现，D13），且不在 glossary、也不在 keep 三列表的——包括靠 ignored、scoped 落位的。判"在 glossary"沿用落位口径：有 glossary 条目 g 使 `enVariants(g.en)` 含候选的小写形；判"在三列表"是大小写不敏感的整串相等。对象按单复数归一去重（`annoKey` 相同只算一个，取频次高的词形），否则 `Model` / `Models` 是同一个英文串却各算一次。
- **每一 chunk 的两个数**：原文侧 n、译文侧 m，两侧同一口径——都先过 `stripMechanical`（它是"剥括注对与标题锚行"的超集：还剥围栏、行内代码、URL、裸域名、SVG、链接定义行、HTML 标签；括注对 `[（(][^()（）]*[)）]` 可以跨行），再**去掉 ATX 标题行**（原文标题本来就该译出，留在分子里是假信号），然后数英文串的**整词**出现（字母数字为边界）、**单复数归一**（`surfaceVariants`：本身、复数、以 s 结尾的去 s）、**大小写敏感**（候选的区别正在于大写，归一大小写会把 `Agent` 和普通名词 `agent` 混起来）。
- **混用**：存在某 chunk 的译文里 m > 0（有保留），且存在原文有它的 chunk 里 m < n（有译走或译少）。全部译中文（m 恒 0）与全部保留（m = n）都不算混用。S11 的"在另一部分 chunk 里不出现"读作"原文有它的 chunk 里译文没有"。被列的对象再逐条人工判真混用 / 非真混用。
- 没有 X 块、没有缺译文的 chunk；译文名按两位补零。

### 2.7 已知偏差（量法本身）

- 候选是单个词：多词专名只能以碎片出现——本标定最大的噪声来源，也是 =2 带漏关的原因。
- 候选频次含标题行、行首、句首的出现，与"产生候选的位置规则"不是同一口径（D13）。
- ⑧：单复数归一会把普通名词的复数带进来（`Industry` 带进 Mitsubishi Heavy `Industries`）；剥括注对让"首现括注"成为"单 chunk 内不足"的常见假信号；译文注释里保留的英文标题会让 m > n。这三类都在逐条分类里标成了非真混用。
- 夹具无术语表、无译文，不能量落位与 ⑧，只能量候选的精度。
- 登记形近提示（dump 里的"登记形近"）只是小写后的子串匹配，噪音多，只作阅读辅助，不参与任何判定。

## 3. 逐运行数字表

### 3.1 每轮一份

列：候选与三类各多少；频次 ≥3 的考察数、落位数、未落位数；频次 ≥2 的考察数与未落位数、其中恰为 2 的；三类 WARN（ignored 非候选 / 登记冲突 / 多源一译）与 scoped 死条目；⑧ 的对象数与被列为混用数（夹具无译文，记"—"）。三类 WARN 顺带量，不作关卡：5 个运行的 keep-list 都没有 `ignored` 键，所以"ignored 非候选"恒为 0；登记冲突 0；多源一译 4 条（State-of-AI 2、AI-Native-SDLC 2）；scoped 死条目 4 条（都在 State-of-AI：NO、RL、UN、Universal）。

**第 0 轮**（第 0 轮：初稿规则（TC-A-02/03 交付态，未调）；termbase sha 416fac9ad0b1）,,| 语料 | chunk | 候选 | camel | caps | medial | ≥3 考察 | 落位 | 未落位 | ≥2 考察 | ≥2 未落位 | 恰 2 未落位 | WARN ignored 非候选 | 登记冲突 | 多源一译 | scoped 死条目 | ⑧ 对象 | 被列混用 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 13 | 817 | 111 | 216 | 490 | 229 | 113 | 116 | 373 | 205 | 89 | 0 | 0 | 2 | 4 | 206 | 46 |
| AI-Native-SDLC-playbook-r2 | 5 | 81 | 13 | 17 | 51 | 29 | 15 | 14 | 44 | 19 | 5 | 0 | 0 | 2 | 0 | 19 | 1 |
| weight-space-programming | 5 | 103 | 9 | 22 | 72 | 31 | 13 | 18 | 45 | 27 | 9 | 0 | 0 | 0 | 0 | 27 | 0 |
| how-the-claude-code-team-does-code-review | 4 | 68 | 1 | 19 | 48 | 15 | 8 | 7 | 23 | 12 | 5 | 0 | 0 | 0 | 0 | 11 | 1 |
| commerce-agents-anatomy | 3 | 37 | 0 | 7 | 30 | 6 | 5 | 1 | 14 | 5 | 4 | 0 | 0 | 0 | 0 | 5 | 0 |
| many-01.md | 23 | 32 | 4 | 14 | 14 | 13 | 0 | 13 | 18 | 18 | 5 | 0 | 0 | 0 | 0 | — | — |
| 5 运行合计 | 30 | 1106 | 134 | 281 | 691 | 310 | 154 | 156 | 499 | 268 | 112 | 0 | 0 | 4 | 4 | 268 | 48 |
| 6 语料合计 | 53 | 1138 | 138 | 295 | 705 | 323 | 154 | 169 | 517 | 286 | 117 | 0 | 0 | 4 | 4 | — | — |

**第 1 轮**（第 1 轮：位置规则改白名单（左端须为字母/数字/逗号/右括号右引号/列表连接符/提及符）+ 词尾边界含拉丁扩展字母 + 停用表按类补充（地名族名、罗马数字、通用缩写记号、全大写功能词、带编号通名）；termbase sha fa9f690a5c6f）,,| 语料 | chunk | 候选 | camel | caps | medial | ≥3 考察 | 落位 | 未落位 | ≥2 考察 | ≥2 未落位 | 恰 2 未落位 | WARN ignored 非候选 | 登记冲突 | 多源一译 | scoped 死条目 | ⑧ 对象 | 被列混用 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 13 | 775 | 110 | 205 | 460 | 204 | 111 | 93 | 337 | 172 | 79 | 0 | 0 | 2 | 4 | 173 | 44 |
| AI-Native-SDLC-playbook-r2 | 5 | 67 | 13 | 17 | 37 | 20 | 14 | 6 | 33 | 10 | 4 | 0 | 0 | 2 | 0 | 10 | 0 |
| weight-space-programming | 5 | 95 | 9 | 21 | 65 | 28 | 13 | 15 | 41 | 23 | 8 | 0 | 0 | 0 | 0 | 23 | 0 |
| how-the-claude-code-team-does-code-review | 4 | 64 | 1 | 17 | 46 | 14 | 8 | 6 | 22 | 11 | 5 | 0 | 0 | 0 | 0 | 11 | 1 |
| commerce-agents-anatomy | 3 | 36 | 0 | 7 | 29 | 5 | 5 | 0 | 13 | 4 | 4 | 0 | 0 | 0 | 0 | 4 | 0 |
| many-01.md | 23 | 28 | 4 | 11 | 13 | 10 | 0 | 10 | 15 | 15 | 5 | 0 | 0 | 0 | 0 | — | — |
| 5 运行合计 | 30 | 1037 | 133 | 267 | 637 | 271 | 151 | 120 | 446 | 220 | 100 | 0 | 0 | 4 | 4 | 221 | 45 |
| 6 语料合计 | 53 | 1065 | 137 | 278 | 650 | 281 | 151 | 130 | 461 | 235 | 105 | 0 | 0 | 4 | 4 | — | — |

**第 2 轮**（第 2 轮：停用表并入句首功能词表（沿用 measure.mjs 的同一份：定冠词、代词、疑问词、连词、介词、助动词、数量词）（快照后只润色了 termbase.mjs 的注释，规则与数字不变——calibration.mjs --labels 的漂移核对通过）；termbase sha b6cef7d7fb95）,,| 语料 | chunk | 候选 | camel | caps | medial | ≥3 考察 | 落位 | 未落位 | ≥2 考察 | ≥2 未落位 | 恰 2 未落位 | WARN ignored 非候选 | 登记冲突 | 多源一译 | scoped 死条目 | ⑧ 对象 | 被列混用 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 13 | 773 | 110 | 205 | 458 | 202 | 111 | 91 | 335 | 170 | 79 | 0 | 0 | 2 | 4 | 171 | 43 |
| AI-Native-SDLC-playbook-r2 | 5 | 67 | 13 | 17 | 37 | 20 | 14 | 6 | 33 | 10 | 4 | 0 | 0 | 2 | 0 | 10 | 0 |
| weight-space-programming | 5 | 91 | 9 | 21 | 61 | 25 | 13 | 12 | 37 | 19 | 7 | 0 | 0 | 0 | 0 | 19 | 0 |
| how-the-claude-code-team-does-code-review | 4 | 62 | 1 | 17 | 44 | 12 | 8 | 4 | 20 | 9 | 5 | 0 | 0 | 0 | 0 | 9 | 1 |
| commerce-agents-anatomy | 3 | 36 | 0 | 7 | 29 | 5 | 5 | 0 | 13 | 4 | 4 | 0 | 0 | 0 | 0 | 4 | 0 |
| many-01.md | 23 | 28 | 4 | 11 | 13 | 10 | 0 | 10 | 15 | 15 | 5 | 0 | 0 | 0 | 0 | — | — |
| 5 运行合计 | 30 | 1029 | 133 | 267 | 629 | 264 | 151 | 113 | 438 | 212 | 99 | 0 | 0 | 4 | 4 | 213 | 44 |
| 6 语料合计 | 53 | 1057 | 137 | 278 | 642 | 274 | 151 | 123 | 453 | 227 | 104 | 0 | 0 | 4 | 4 | — | — |

### 3.2 逐轮逐语料的噪声占比（(a) 清单 × 人工分类）

每格：噪声/总数 = 噪声占比（括号内是噪声 + 存疑占比）。com 终稿没有未落位候选，fx 终稿的 10 条全是真空档。

| 语料 | 第 0 轮 | 第 1 轮 | 第 2 轮
|---|---|---|---|
| State-of-AI-Report-2026 | 82/116 = 70.7%（+存疑 71.6%） | 59/93 = 63.4%（+存疑 64.5%） | 57/91 = 62.6%（+存疑 63.7%） |
| AI-Native-SDLC-playbook-r2 | 10/14 = 71.4%（+存疑 78.6%） | 2/6 = 33.3%（+存疑 50.0%） | 2/6 = 33.3%（+存疑 50.0%） |
| weight-space-programming | 10/18 = 55.6%（+存疑 55.6%） | 7/15 = 46.7%（+存疑 46.7%） | 4/12 = 33.3%（+存疑 33.3%） |
| how-the-claude-code-team-does-code-review | 7/7 = 100.0%（+存疑 100.0%） | 6/6 = 100.0%（+存疑 100.0%） | 4/4 = 100.0%（+存疑 100.0%） |
| commerce-agents-anatomy | 1/1 = 100.0%（+存疑 100.0%） | 0/0 = —%（+存疑 NaN%） | 0/0 = —%（+存疑 NaN%） |
| many-01.md（夹具，按二级 ATX 标题切） | 3/13 = 23.1%（+存疑 23.1%） | 0/10 = 0.0%（+存疑 0.0%） | 0/10 = 0.0%（+存疑 0.0%） |
| 5 运行合计 | 110/156 = 70.5%（+存疑 71.8%） | 74/120 = 61.7%（+存疑 63.3%） | 67/113 = 59.3%（+存疑 61.1%） |
| 6 语料合计 | 113/169 = 66.9%（+存疑 68.0%） | 74/130 = 56.9%（+存疑 58.5%） | 67/123 = 54.5%（+存疑 56.1%） |

## 4. 频次 ≥3 未落位全量清单及人工分类

终稿规则下的 (a) 清单（6 语料 123 条），逐运行、按词的码位序；"存疑"标在分类里。清单表由脚本从分类文件生成。

#### State-of-AI-Report-2026（91 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| AGI | 7 | 02 | caps | 真空档（存疑） | 领域缩写（通用人工智能），未登记；6/7 处嵌在已登记的 ARC-AGI-2/3 里，只有图表标签 "AGI 2027" 单独出现 |
| APEX | 4 | 03 | caps | 已登记异形 | 基准简称；登记的是整串 APEX-Agents |
| Act | 6 | 09 | medial | 噪声 | 碎片：EU AI Act / Defense Production Act / RAISE Act 的通名段，整串已登记 |
| Air | 5 | 01 | medial | 噪声 | 碎片：Air Street Capital / Air Street Press 的首词，整串已登记 |
| Alpha | 3 | 01 | medial | 噪声 | 碎片：Zeta Alpha 的末词，整串已登记 |
| Analysis | 8 | 01 | medial | 噪声 | 碎片：Artificial Analysis 的末词，整串已登记 |
| Artificial | 8 | 01 | medial | 噪声 | 碎片：Artificial Analysis 的首词，整串已登记 |
| Benaich | 3 | 01 | medial | 已登记异形 | 姓氏；登记的是全名 Nathan Benaich |
| Bench | 26 | 01 | medial | 噪声 | 碎片：SWE-Bench / Terminal-Bench / Riemann-Bench 等基准名的通名段 |
| Big | 4 | 05 | medial | 噪声 | 普通形容词：标题 Big tech / Big cloud 与已登记的 Big 4 |
| Brown | 3 | 02 | medial | 已登记异形 | 姓氏；登记的是全名 Noam Brown |
| Build | 3 | 02 | medial | 噪声 | 粗体小标题与编号步骤（3 Build tests）里的普通词 |
| CLI | 3 | 11 | caps | 噪声 | 通称缩写，3 处都在已登记的 Codex CLI 里 |
| CNN | 3 | 09 | caps | 真空档 | 媒体机构名，未登记 |
| Capital | 5 | 01 | medial | 噪声 | 碎片：Air Street Capital / Bain Capital 的末词，整串已登记 |
| Center | 3 | 09 | medial | 噪声 | 普通名词：Data Center Watch（已登记整串）与 Data center 短语 |
| Code | 20 | 01 | medial | 噪声 | 碎片：Claude Code / Kimi Code 的末词，整串已登记 |
| Coding | 5 | 01 | medial | 噪声 | 标题、粗体小标题与能力阶梯标签里的普通动名词 |
| Company | 4 | 06 | medial | 噪声 | 表头 Company；Deployment Company（已登记整串）的末词 |
| Composer | 3 | 02 | medial | 已登记异形 | 产品名；登记的是带版本的 Composer 2 |
| Cowork | 4 | 05 | medial | 已登记异形 | 产品名；登记的是整串 Claude Cowork |
| DNA | 7 | 02 | caps | 真空档 | 领域缩写，未登记 |
| Data | 10 | 06 | medial | 噪声 | 普通名词：Data center / Data scientists 短语与图表标签 |
| ER | 4 | 04 | caps | 噪声 | 型号后缀；各处都在已登记的 Gemini ER 2 / ER 1.6 里 |
| Energy | 3 | 07 | medial | 噪声 | 碎片：Siemens Energy 的末词，整串已登记 |
| Epoch | 7 | 02 | medial | 已登记异形 | 机构简称；登记的是 Epoch AI，文中另有单独使用的 Epoch |
| Evo | 3 | 05 | medial | 已登记异形 | 模型系列名；登记的是带版本的 Evo 1 / Evo 2 |
| Exponential | 3 | 05 | medial | 噪声 | 碎片：Exponential View 的首词，整串已登记 |
| Face | 10 | 01 | medial | 噪声 | 碎片：Hugging Face 的末词，整串已登记 |
| Flash | 6 | 01 | medial | 噪声 | 通用型号后缀（Gemini 3 Flash / Step 3.5 Flash 等，整串多已登记） |
| GAIA | 6 | 03 | caps | 已登记异形 | 模型系列名；登记的是带版本的 GAIA-1 至 GAIA-4 |
| GE | 3 | 07 | caps | 已登记异形 | 公司名缩写；登记的是整串 GE Vernova |
| GLM | 9 | 01 | caps | 已登记异形 | 模型系列名；登记的是带版本的 GLM-4.7 / GLM-5.1 / GLM-5.2 |
| GPT | 52 | 01 | caps | 已登记异形 | 模型系列名；登记的都是带型号的整串（GPT-5.5 / GPT-6 Astra 等），文中没有单独的 GPT |
| General | 4 | 01 | medial | 噪声 | 普通形容词：作者简介 General Partner 与 General-purpose |
| Genie | 3 | 03 | medial | 已登记异形 | 模型名；登记的是带版本的 Genie 3 |
| Google | 23 | 01 | medial | 真空档 | 公司名单独用了 23 次，未登记（登记的只有 Google DeepMind） |
| Heavy | 4 | 06 | medial | 噪声 | 普通形容词：标题 Heavy AI spenders 与 Mitsubishi Heavy Industries（已登记整串） |
| House | 5 | 08 | medial | 噪声 | 普通名词：White House 的末词 |
| Hugging | 10 | 01 | medial | 噪声 | 碎片：Hugging Face 的首词，整串已登记 |
| IP | 3 | 09 | caps | 真空档 | 领域缩写（知识产权），未登记 |
| Industry | 3 | 01 | medial | 噪声 | 报告分节名（Section 2: Industry）与节末分类标签，普通名词 |
| Intelligence | 6 | 01 | medial | 噪声 | 普通名词：Intelligence Index / Physical Intelligence（已登记）与 Super Intelligence |
| Kingdom | 3 | 09 | medial | 噪声 | 普通名词：United Kingdom 的末词（同停用表的 United / States） |
| Labs | 6 | 02 | medial | 噪声 | 普通名词：Isomorphic Labs / Periodic Labs（已登记整串）的末词与句首的 Labs |
| Linear | 4 | 02 | medial | 噪声 | 普通形容词：linear attention（已入 glossary）与 Kimi Linear（已登记） |
| Maven | 4 | 09 | medial | 已登记异形 | 项目简称；登记的是整串 Maven Smart System |
| Model | 9 | 04 | medial | 噪声 | 普通名词：标题 Model market share、The Model Factory、图表标签 |
| Models | 7 | 01 | medial | 噪声 | 普通名词：Recursive Language Models / Navigation World Models（已登记）的末词与标题 |
| Nathan | 3 | 01 | medial | 已登记异形 | 人名（名）；登记的是全名 Nathan Benaich |
| Noam | 3 | 02 | medial | 已登记异形 | 人名（名）；登记的是全名 Noam Brown |
| PPO | 3 | 04 | caps | 真空档 | 算法名（近端策略优化），未登记 |
| Pentagon | 6 | 01 | medial | 真空档 | 机构名（五角大楼），未登记 |
| Preview | 11 | 01 | medial | 噪声 | 通用型号后缀；各处都在已登记的 Mythos Preview / Mistral Large 4 Preview 里 |
| Prime | 3 | 01 | medial | 噪声 | 普通词：素数 prime numbers、Prime Minister、Prime Intellect（已登记整串） |
| Pro | 8 | 01 | medial | 噪声 | 通用型号后缀（GPT-5.4 Pro 等） |
| Production | 3 | 06 | medial | 噪声 | 普通名词：Defense Production Act（已登记）与标题 Production feedback |
| Recursive | 3 | 01 | medial | 噪声 | 普通形容词：Recursive Language Models（已登记）、标题与句首 |
| Red | 4 | 01 | medial | 噪声 | 普通形容词：Red Queen / Red Dead Redemption 2（已登记）与图例 Red = high severity |
| Report | 6 | 01 | medial | 噪声（存疑） | 报告自身名称 State of AI Report 的末词（整串未登记），普通名词 |
| Research | 7 | 01 | medial | 噪声 | 普通名词：分节名 Section 1: Research 与 Microsoft Research / Redwood Research（已登记）的末词 |
| Revenue | 3 | 05 | medial | 噪声 | 普通名词：图表轴标签与粗体小标题 Revenue multiples |
| Riemann | 4 | 02 | medial | 已登记异形 | 人名（黎曼）；登记的是 Riemann hypothesis 与 Riemann-Bench |
| Robotics | 4 | 03 | medial | 噪声 | 普通名词：标题 Robotics gets its GPT-2 moment 与 Mind / Sunday / XPENG Robotics（已登记整串）的末词 |
| Run | 3 | 02 | medial | 噪声 | 图表内文里的普通动词（Run a business / 1 Run real work） |
| SIMA | 5 | 03 | caps | 已登记异形 | 模型名；登记的是带版本的 SIMA 2 |
| SK | 4 | 08 | caps | 已登记异形 | 公司名（SK 集团）；登记的是 SK hynix / SK Telecom |
| SQL | 3 | 11 | caps | 真空档 | 领域缩写，未登记 |
| SWE | 9 | 01 | caps | 噪声 | 通称缩写，各处都在已登记的 SWE-bench / SWE-Bench Mobile 里 |
| SaaS | 3 | 05 | camel | 真空档 | 领域缩写，未登记（glossary 只有 SaaSpocalypse） |
| Security | 7 | 06 | medial | 噪声 | 普通名词：Claude Code Security / Frontier Security / Token Security（已登记）与 AI Security Institute 的末词 |
| Standard | 3 | 02 | medial | 噪声 | 普通形容词：Standard Metrics（已登记）与 Standard Gemma 4 |
| State | 8 | 01 | medial | 噪声（存疑） | 报告自身名称 State of AI Report 的首词（整串未登记），普通名词 |
| Street | 5 | 01 | medial | 噪声 | 碎片：Air Street Capital / Air Street Press 的中词，整串已登记 |
| Super | 3 | 02 | medial | 噪声 | 普通词：Super Intelligence 与 Nemotron 3 Super（已登记）的末词 |
| System | 5 | 04 | medial | 噪声 | 普通名词：System 1 / System 2 与 Maven Smart System（已登记）的末词 |
| Thinking | 3 | 02 | medial | 噪声 | 普通词：Thinking Machines / MAI-Thinking-1（已登记）的成分 |
| Trump | 4 | 09 | medial | 真空档 | 人名，未登记 |
| Union | 4 | 07 | medial | 噪声 | 普通名词：European Union 的末词 |
| VC | 3 | 06 | caps | 真空档 | 领域缩写（风险投资），未登记 |
| Verified | 5 | 01 | medial | 噪声 | 普通形容词；各处都在已登记的 SWE-bench Verified 里 |
| Vernova | 3 | 07 | medial | 已登记异形 | 公司专名；登记的是整串 GE Vernova |
| View | 3 | 05 | medial | 噪声 | 碎片：Exponential View 的末词，整串已登记 |
| Warner | 4 | 10 | medial | 已登记异形 | 公司简称；登记的是 Warner Chappell，文中另有单独使用的 Warner |
| White | 5 | 08 | medial | 噪声 | 普通形容词：White House 的首词 |
| World | 5 | 02 | medial | 噪声 | 普通名词：标题 World models、Navigation World Models 与 Agent-World / World of Warcraft（已登记）的末词 |
| Wren | 3 | 06 | medial | 真空档 | 产品名（PolyAI 的 Wren），未登记 |
| YAM | 4 | 04 | caps | 真空档 | 机器人测试台名（项目名），未登记 |
| Zero | 3 | 02 | medial | 噪声 | 普通词：粗体小标题 Zero-data self-play 与 Absolute Zero / R-Zero（已登记）的末词 |
| Zeta | 3 | 01 | medial | 噪声 | 碎片：Zeta Alpha 的首词，整串已登记 |
| Zuckerberg | 3 | 07 | medial | 真空档 | 人名，未登记（标题 1 次 + 正文 2 次） |

#### AI-Native-SDLC-playbook-r2（6 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| Build | 13 | 01 | medial | 已登记异形 | 阶段名；登记的是 Stage 3: Build |
| Code | 16 | 01 | medial | 噪声 | 碎片：Claude Code 的末词，整串已在 keep-list |
| Deploy | 8 | 01 | medial | 已登记异形 | 阶段名；登记的是 Stage 5: Deploy |
| Maintain | 3 | 01 | medial | 已登记异形（存疑） | 阶段名；登记的是 Stage 6: Maintenance（词形不同），标题与阶段列表用 Maintain |
| Tag | 4 | 05 | medial | 噪声 | 碎片：Claude Tag 的末词，整串已在 keep-list |
| Test | 7 | 01 | medial | 已登记异形 | 阶段名；登记的是 Stage 4: Test |

#### weight-space-programming（12 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| CSAIL | 8 | 01 | caps | 已登记异形 | 机构缩写；登记的是 MIT CSAIL |
| Game | 3 | 01 | medial | 噪声 | 图表记录与字段标签（**Game:**）里的普通名词 |
| Gemma | 6 | 04 | medial | 已登记异形 | 模型系列名；登记的是带版本与参数量的 Gemma 3 270M |
| MIT | 8 | 01 | caps | 已登记异形 | 机构名；登记的是 MIT CSAIL |
| Pair | 3 | 04 | medial | 已登记异形 | 实验 7 的概念名；登记的是 Pair(s)（带括注） |
| Programming | 12 | 01 | medial | 噪声 | 碎片：weight-space programming（已入 glossary）的末词 |
| Python | 29 | 01 | medial | 真空档 | 语言名，未单独登记（glossary 只有 Python kernel / Python sandbox） |
| QA | 3 | 04 | caps | 真空档 | 领域缩写（the QA dataset），未登记 |
| ReLU | 3 | 02 | camel | 真空档 | 激活函数名（技术名），未登记 |
| Strength | 5 | 04 | medial | 噪声 | 图表记录里的字段标签（Strength 1）；正文同一概念用小写 strength |
| Takehi | 3 | 01 | medial | 已登记异形 | 姓氏；登记的是全名 Rikiya Takehi |
| Trained | 3 | 02 | medial | 噪声 | 表头与字段标签（Trained on）里的普通词 |

#### how-the-claude-code-team-does-code-review（4 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| Code | 27 | 01 | medial | 噪声 | 碎片：Claude Code 的末词，整串已在 keep-list |
| FIG | 4 | 02 | caps | 噪声 | 图注标签缩写；整串 FIG A / FIG B / FIG C / FIG D 已在 keep-list |
| PAGE | 4 | 04 | caps | 噪声 | 网页导航文字（Home PAGE / Changelog PAGE）的标题式大写 |
| Security | 3 | 01 | medial | 噪声 | 普通形容词：粗体小标签与标题里的 Security review（security review 已入 glossary） |

#### commerce-agents-anatomy（0 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|

#### many-01.md（夹具，按二级 ATX 标题切）（10 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| API | 15 | 02 | caps | 真空档 | 领域缩写；夹具没有术语表，全部未登记 |
| HTTP | 5 | 03 | caps | 真空档 | 协议名（领域缩写） |
| JSON | 8 | 12 | caps | 真空档 | 数据格式名（领域缩写） |
| JSONL | 18 | 01 | caps | 真空档 | 数据格式名（领域缩写） |
| KV | 3 | 06 | caps | 真空档 | 领域缩写（KV cache） |
| Memory | 5 | 15 | medial | 真空档 | 存储后端专名：与 JSONL、SQLite 并列作后端名（Memory maintains the projection） |
| QA | 3 | 22 | caps | 真空档 | 测试轨道名 Track QA 的核心词（领域缩写） |
| Slack | 4 | 02 | medial | 真空档 | 产品名 |
| Tier | 14 | 08 | medial | 真空档 | 文中自造的测试分级名（Tier A / B / C）的核心词 |
| UI | 7 | 02 | caps | 真空档 | 领域缩写 |


附：频次恰为 2 的未落位清单（终稿，6 语料 104 条），同一分类口径，用于 §9。

#### State-of-AI-Report-2026（79 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| A17B | 2 | 06 | camel | 噪声 | 碎片：型号 Qwen3.5-397B-A17B 的参数量后缀，整串已登记 |
| ATLAS | 2 | 06 | caps | 已登记异形 | 基准/项目简称；登记的是 ATLAS-Finance |
| AUC | 2 | 05 | caps | 真空档 | 领域缩写（AUC 0.86），未登记 |
| Alex | 2 | 13 | medial | 已登记异形 | 人名（名）；登记的是全名 Alex Chalmers / Alex Davies |
| AlphaFold | 2 | 05 | camel | 已登记异形 | 模型系列名；登记的是带版本的 AlphaFold 3 |
| Apollo | 2 | 07 | medial | 已登记异形（存疑） | 项目名 Apollo Go（已登记）的首词；另一处单独指同名的另一家公司（未登记） |
| Atlas | 2 | 08 | medial | 已登记异形 | 产品/项目名；登记的是 Atlas 950 与 Obfuscation Atlas |
| Autopilot | 2 | 06 | medial | 真空档 | 产品名（Decagon 的 Autopilot），未登记 |
| Bill | 2 | 10 | medial | 噪声 | 碎片：Senate Bill 813 / Assembly Bill 1405 的通名段，整串已登记 |
| Bio | 2 | 05 | medial | 噪声 | 碎片：Nabla Bio / Red Queen Bio 的末词，整串已登记 |
| Bitcoin | 2 | 07 | medial | 真空档 | 加密货币名（专名），未登记 |
| Bot | 2 | 04 | medial | 噪声（存疑） | 碎片：未登记的产品名 Gear Bot 的末词 |
| ByteDance | 2 | 02 | camel | 已登记异形 | 公司名；登记的是 ByteDance Seed，另一处是所有格 ByteDance's |
| CEO | 2 | 02 | caps | 真空档（存疑） | 通用职位缩写；与 GDP 同类，未登记 |
| CO | 2 | 06 | caps | 噪声 | 全大写阶段标签 CO-WORK 与化学式 CO₂e 的碎片 |
| Congress | 2 | 10 | medial | 真空档 | 机构名（美国国会），未登记 |
| DRAM | 2 | 08 | caps | 真空档 | 领域缩写（存储器类型），未登记 |
| Deployment | 2 | 06 | medial | 噪声 | 碎片：Deployment Company（已登记）的首词与图表标签 |
| DiG | 2 | 02 | camel | 已登记异形 | 基准简称；登记的是 DiG-bench |
| Diamond | 2 | 02 | medial | 噪声 | 碎片：GPQA Diamond 的末词，整串已登记 |
| E2E | 2 | 11 | camel | 噪声 | 通称缩写（端到端）；两处都在已登记的 CyberGym-E2E 里 |
| EV | 2 | 08 | caps | 真空档 | 领域缩写（企业价值），图表标签，未登记 |
| Economist | 2 | 05 | medial | 已登记异形 | 刊名 The Economist 的专名部分，整串已登记 |
| FORCE | 2 | 10 | caps | 噪声 | 全大写图表标签 IN FORCE 的成分 |
| Friedman | 2 | 06 | medial | 已登记异形 | 公司专名；登记的是 Hellman & Friedman |
| Futures | 2 | 13 | medial | 噪声 | 碎片：AI Futures Project 的中词，整串已登记 |
| Gear | 2 | 04 | medial | 噪声（存疑） | 碎片：未登记的产品名 Gear Bot 的首词 |
| Generate | 2 | 02 | medial | 噪声 | 图表内文里的普通动词 |
| Goldman | 2 | 06 | medial | 已登记异形 | 公司专名；登记的是 Goldman Sachs |
| HOURS | 2 | 09 | caps | 噪声 | 全大写图表标签 GPU-HOURS 的成分 |
| Hellman | 2 | 06 | medial | 已登记异形 | 公司专名；登记的是 Hellman & Friedman |
| Hyperion | 2 | 07 | medial | 真空档 | 项目名（Meta 的 Hyperion 园区），未登记 |
| Improve | 2 | 02 | medial | 噪声 | 图表内文里的普通动词 |
| Institute | 2 | 09 | medial | 噪声 | 普通名词碎片：AI Security Institute / Australian Institute of Health and Welfare |
| JAM | 2 | 05 | caps | 已登记异形 | 模型/项目简称；登记的是 JAM-2 |
| JEPA | 2 | 03 | caps | 已登记异形 | 模型系列名缩写；登记的是 V-JEPA 2.1 |
| Jensen | 2 | 08 | medial | 真空档 | 人名（名）：Jensen Huang 未登记 |
| Language | 2 | 01 | medial | 噪声 | 碎片：Recursive Language Models（已登记）的中词与句首的 Language |
| Large | 2 | 09 | medial | 噪声 | 通用型号段；两处都是 Mistral Large 4 Preview（已登记） |
| Last | 2 | 08 | medial | 噪声 | 句首的普通词与 The Last Ones（已登记）的成分 |
| League | 2 | 03 | medial | 噪声 | 普通名词碎片：Premier League / League of Legends（后者已登记） |
| Learning | 2 | 02 | medial | 噪声 | 普通名词：句首的 Learning 与 Online Experiential Learning（已登记）的末词 |
| Legal | 2 | 05 | medial | 噪声 | 普通形容词：粗体小标题 Legal 与图表短语 Legal Review Table |
| Lite | 2 | 01 | medial | 噪声 | 通用型号段；两处都在已登记的 SWE-bench Lite 里 |
| Machine | 2 | 01 | medial | 噪声 | 碎片：Darwin Gödel Machine / Huxley-Gödel Machine（已登记）的末词 |
| Machines | 2 | 02 | medial | 噪声 | 碎片：Thinking Machines（已登记）的末词 |
| Maduro | 2 | 09 | medial | 已登记异形 | 姓氏；登记的是全名 Nicolás Maduro |
| Metrics | 2 | 05 | medial | 噪声 | 碎片：Standard Metrics 的末词，整串已登记 |
| Mitsubishi | 2 | 07 | medial | 已登记异形 | 公司名；登记的是 Mitsubishi Heavy Industries，另一处是所有格简称 |
| NAV | 2 | 08 | caps | 真空档 | 领域缩写（净资产值），未登记 |
| Narrow | 2 | 01 | medial | 噪声 | 普通形容词：粗体小标题与图例 |
| Office | 2 | 06 | medial | 噪声 | 普通名词：粗体小标题 Office jobs 与图表短语 AI Office |
| Order | 2 | 03 | medial | 噪声 | 普通名词：粗体小标题 Order spending 与未登记的行政令名 Super Intelligence Executive Order 的末词 |
| Partner | 2 | 01 | medial | 噪声 | 碎片：General Partner（已入 glossary）的末词 |
| Pass | 2 | 06 | medial | 噪声 | 指标记号 Pass@1 的碎片 |
| Pay | 2 | 07 | medial | 噪声 | 普通词：Shop Pay（已登记）的末词与标题 Pay for your own power |
| Periodic | 2 | 04 | medial | 已登记异形 | 公司名；登记的是 Periodic Labs，另一处是单独使用的简称 |
| Prediction | 2 | 10 | medial | 噪声 | 标题与粗体小标题里的普通名词 |
| Press | 2 | 09 | medial | 噪声 | 碎片：Air Street Press 的末词，整串已登记 |
| Prize | 2 | 03 | medial | 噪声 | 普通名词碎片：ARC Prize 与 Millennium Prize（后者已登记） |
| Project | 2 | 13 | medial | 噪声 | 碎片：AI Futures Project 的末词，整串已登记 |
| Publishing | 2 | 10 | medial | 噪声 | 普通名词：Sony Music Publishing（已登记）的成分与句首的 Publishing |
| Python | 2 | 06 | medial | 真空档 | 语言名，未登记 |
| Queen | 2 | 01 | medial | 噪声 | 碎片：Red Queen / Red Queen Bio 的末词，整串已登记 |
| RAM | 2 | 02 | caps | 真空档 | 领域缩写（内存），未登记 |
| SMB | 2 | 05 | caps | 真空档 | 领域缩写（中小企业），未登记 |
| Sachs | 2 | 06 | medial | 已登记异形 | 公司专名；登记的是 Goldman Sachs |
| Science | 2 | 04 | medial | 噪声 | 碎片：Terminal-Bench Science 的末词，整串已登记 |
| Scientific | 2 | 07 | medial | 噪声 | 碎片：Core Scientific / Edison Scientific 的末词，整串已登记 |
| Senate | 2 | 10 | medial | 真空档 | 机构名（参议院，a 99-1 Senate vote），未登记；Senate Bill 813 是另一整串（已登记） |
| Services | 2 | 11 | medial | 噪声 | 碎片：Services Australia 的首词，整串已登记 |
| Siemens | 2 | 07 | medial | 已登记异形 | 公司名；登记的是 Siemens Energy |
| Stanley | 2 | 07 | medial | 已登记异形 | 公司专名；登记的是 Morgan Stanley |
| TTT | 2 | 02 | caps | 已登记异形 | 项目名缩写；登记的是 TTT-Discover |
| Telecom | 2 | 09 | medial | 噪声 | 碎片：SK Telecom 的末词，整串已登记 |
| Tier | 2 | 03 | medial | 噪声（存疑） | 带编号的普通名词（FrontierMath Tier 4 = 第 4 级），基准的难度级别标签 |
| TriMul | 2 | 02 | camel | 真空档 | 技术名（一种注意力变体 TriMul），未登记 |
| Verify | 2 | 10 | medial | 噪声 | 图表内文里的普通动词 |
| XRD | 2 | 04 | caps | 真空档 | 领域缩写（X 射线衍射），未登记 |

#### AI-Native-SDLC-playbook-r2（4 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| Applied | 2 | 01 | medial | 噪声 | 碎片：Applied AI team 的首词，整串已入 glossary |
| SDK | 2 | 05 | caps | 已登记异形 | 缩写；登记的是 Agent SDK |
| TraditionalAn | 2 | 01 | camel | 噪声 | 排版残留：两个词粘连成的伪鸟形词（Traditional|An） |
| UI | 2 | 03 | caps | 真空档 | 领域缩写，未登记 |

#### weight-space-programming（7 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| Face | 2 | 05 | medial | 噪声 | 碎片：Hugging Face 的末词，整串已登记 |
| GPT | 2 | 01 | caps | 已登记异形 | 模型系列名；登记的是带型号的整串 GPT-6 Astra |
| Hide | 2 | 02 | medial | 噪声 | 界面切换标签（Show … / Hide …） |
| Hugging | 2 | 05 | medial | 噪声 | 碎片：Hugging Face 的首词，整串已登记 |
| Khattab | 2 | 01 | medial | 已登记异形 | 姓氏；登记的是全名 Omar Khattab |
| Teoh | 2 | 01 | medial | 已登记异形 | 姓氏；登记的是全名 Jayden Teoh |
| Zhang | 2 | 01 | medial | 已登记异形 | 姓氏；登记的是全名 Alex Zhang |

#### how-the-claude-code-team-does-code-review（5 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| Action | 2 | 03 | medial | 噪声 | 碎片：GitHub Action / Claude Code GitHub Action 的末词 |
| GitHub | 2 | 03 | camel | 真空档 | 公司/产品名，未单独登记（登记的只有整串 Claude Code GitHub Action） |
| PULL | 2 | 01 | caps | 噪声 | 全大写小标题 BEFORE THE PULL REQUEST 的成分 |
| REQUEST | 2 | 01 | caps | 噪声 | 全大写小标题 BEFORE THE PULL REQUEST / ON EVERY PULL REQUEST 的成分 |
| Slack | 2 | 01 | medial | 真空档 | 产品名，未登记 |

#### commerce-agents-anatomy（4 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| Ali | 2 | 01 | medial | 真空档 | 人名（名）：作者 Ali Shazal 未登记 |
| Koen | 2 | 01 | medial | 真空档 | 人名（姓）：作者 Matthew Koen 未登记 |
| Matthew | 2 | 01 | medial | 真空档 | 人名（名）：作者 Matthew Koen 未登记 |
| Shazal | 2 | 01 | medial | 真空档 | 人名（姓）：作者 Ali Shazal 未登记 |

#### many-01.md（夹具，按二级 ATX 标题切）（5 条）

| 词 | 频次 | 首现 chunk | 类别 | 分类 | 理由 |
|---|---|---|---|---|---|
| Codex | 2 | 08 | medial | 真空档 | 产品名（OpenAI Codex 后端） |
| FIFO | 2 | 17 | caps | 真空档 | 领域缩写（先进先出队列） |
| Markdown | 2 | 20 | medial | 真空档 | 标记语言名 |
| OpenAI | 2 | 08 | camel | 真空档 | 公司名 |
| Responses | 2 | 03 | medial | 真空档 | API 产品名（OpenAI Responses API） |


## 5. 调规则记录

### 5.1 噪声主因（逐轮，(a) 清单里的噪声按主因计数）

| 范围 | 噪声合计 | 多词专名的碎片 | 位置与排版泄漏 | 地名与族名 | 通用符号与缩写 | 带编号的普通名词 | 正则假信号 |
|---|---|---|---|---|---|---|---|
| 第 0 轮 5 运行 | 110 | 53 | 33 | 10 | 9 | 5 | 0 |
| 第 0 轮 6 语料 | 113 | 53 | 33 | 10 | 11 | 6 | 0 |
| 第 1 轮 5 运行 | 74 | 53 | 20 | 0 | 0 | 1 | 0 |
| 第 1 轮 6 语料 | 74 | 53 | 20 | 0 | 0 | 1 | 0 |
| 第 2 轮 5 运行 | 67 | 53 | 13 | 0 | 0 | 1 | 0 |
| 第 2 轮 6 语料 | 67 | 53 | 13 | 0 | 0 | 1 | 0 |

第 0 轮的 110 条噪声：多词专名的碎片 53、位置与排版泄漏 33、地名与族名 10、通用符号与缩写 9、带编号的普通名词 5。三类小头（地名、符号、编号通名共 24 条）译法固定、与文档无关，是停用表的同类项；位置泄漏里有一类是位置规则的整体漏洞（左端字符黑名单漏字形）；碎片是结构性的，规则动不了（§6）。

### 5.2 每轮做了什么

**第 1 轮**（规则优先）：

1. 位置规则黑名单 → 白名单 `/[A-Za-z0-9,)\]&+·”’@#]/`。依据：6 个语料全部入关位置上，左端字符里只出现在噪声前面的是 `_ ● ✓ • ▶ ❚ } % ： σ`；而 `· + & ) ”` 后面出现的是真名字（`2026 · Nathan Benaich`、`Hellman & Friedman`、`TCS + Infosys`、`…going.” Altman`）。字母与数字不能一刀切地跳：`2025 Trump signs`、`99-1 Senate vote` 后面是真空档。直接拦下 19 个候选，全是标签与普通词（`__Prerequisites__`、`● Companies`、`✓ Correct`、`65% 78% Need`）。
2. `CAMEL_RE` / `MEDIAL_RE` 的词尾边界加拉丁扩展字母 `À-ɏ`。
3. 停用表按类补充：地名与族名、罗马数字、通用缩写与记号、全大写功能词、带编号的通名。只收与文档无关的通用词。

前 → 后：(a) 5 运行 110/156 = 70.5% → 74/120 = 61.7%；6 语料 113/169 = 66.9% → 74/130 = 56.9%。**新增 0、消失 51，51 条逐条都是噪声**（下面的清单由脚本按分类文件生成，消失项里非噪声 0 个有据）。

**第 2 轮**：第 1 轮之后位置与排版泄漏还剩 20 条，逐条看入关位置——伪标题 / 字段标签 / 图表记录与正文粘连的句首（`BEFORE THE PULL REQUEST The work…`、`Model A The answer is…`）、数量词之后（`$100M Revenue`、`3 Build tests`）、小节名、未登记名字的碎片。其中只有"句首功能词"是一类可以整体治掉的：这些词在行内以大写出现只可能是粘连的句首，从不是术语；于是把 measure.mjs 度量脚本当初为同一类泄漏写的那份表（114 词）并入停用表。其余位置词（Coding、Industry、Model、Research、Security……）是潜在术语，不能停。

前 → 后：(a) 5 运行 74/120 = 61.7% → 67/113 = 59.3%；6 语料 74/130 = 56.9% → 67/123 = 54.5%。**新增 0、消失 8，8 条逐条都是噪声**。

两轮都不达 30%，按 D11 停。

### 5.3 相对上一轮新增与消失的候选（脚本按分类文件生成；范围是频次 ≥2 的未落位并集与 ⑧ 被列对象）

**第 1 轮 相对第 0 轮**

相对上一轮：候选新增 0、消失 51（消失项里非噪声 0 个）
- State-of-AI-Report-2026：新增 0、消失 33；⑧ 新增 0、消失 2
    − Australia → 噪声
    − Bahrain → 噪声
    − Beijing → 噪声
    − Brussels → 噪声
    − CNY → 噪声
    − Companies → 噪声
    − EU → 噪声
    − Erd → 噪声
    − FY → 噪声
    − Finland → 噪声
    − Forty → 噪声
    − GB → 噪声
    − Gulf → 噪声
    − IN → 噪声
    − Iran → 噪声
    − London → 噪声
    − ML → 噪声（存疑）
    − Memphis → 噪声
    − Mexican → 噪声
    − Pennsylvania → 噪声
    − Phase → 噪声
    − Player → 噪声
    − Researchers → 噪声
    − San → 噪声
    − Saudi → 噪声
    − Singapore → 噪声
    − TB → 噪声
    − UK → 噪声
    − US → 噪声
    − Virginia → 噪声
    − Western → 噪声
    − YoY → 噪声
    − York → 噪声
- AI-Native-SDLC-playbook-r2：新增 0、消失 9；⑧ 新增 0、消失 1
    − All → 噪声
    − How → 噪声
    − Infrastructure → 噪声
    − Lagging → 噪声
    − Leading → 噪声
    − Prerequisites → 噪声
    − The → 噪声
    − What → 噪声
    − Where → 噪声
- weight-space-programming：新增 0、消失 4；⑧ 新增 0、消失 0
    − Canberra → 噪声
    − Correct → 噪声
    − Experiment → 噪声
    − Not → 噪声
- how-the-claude-code-team-does-code-review：新增 0、消失 1；⑧ 新增 0、消失 0
    − THE → 噪声
- commerce-agents-anatomy：新增 0、消失 1；⑧ 新增 0、消失 0
    − Part → 噪声
- many-01.md（夹具，按二级 ATX 标题切）：新增 0、消失 3；⑧ 新增 0、消失 0
    − II → 噪声
    − III → 噪声
    − Part → 噪声

**第 2 轮 相对第 1 轮**

相对上一轮：候选新增 0、消失 8（消失项里非噪声 0 个）
- State-of-AI-Report-2026：新增 0、消失 2；⑧ 新增 0、消失 1
    − New → 噪声
    − The → 噪声
- weight-space-programming：新增 0、消失 4；⑧ 新增 0、消失 0
    − One → 噪声
    − The → 噪声
    − Then → 噪声
    − What → 噪声
- how-the-claude-code-team-does-code-review：新增 0、消失 2；⑧ 新增 0、消失 0
    − How → 噪声
    − The → 噪声

## 6. 要过门还差什么（假想分析，不是判定口径）

终稿噪声的主因是碎片。能治碎片的位置规则是"左邻是大写词（含所有格、隔着数字）就跳"（L），更狠的是再加"右邻是大写词就跳"（L+Rq）。在终稿之上模拟这两种规则（只做减法，带分类的候选逐条看还有没有入关位置）：

| 规则 | (a) 5 运行：真空档 / 已登记异形 / 噪声 = 总数 → 噪声占比 | (a) 6 语料噪声占比 | (b) 5 运行存活：真空档 / 已登记异形 / 噪声 | 会消失的非噪声词条（a；b） |
|---|---|---|---|---|
| 终稿（第 2 轮） | 17 / 29 / 67 = 113 → 59.3% | 54.5%（67/123） | 23 / 25 / 51 | 无；无 |
| 终稿 + 左邻是大写词就跳 | 17 / 22 / 34 = 73 → 46.6% | 41.0%（34/83） | 20 / 17 / 24 | soai:Benaich soai:Brown soai:Cowork soai:Riemann soai:Vernova wsp:Pair wsp:Takehi；soai:Apollo soai:Atlas soai:Autopilot soai:Economist soai:Sachs soai:Stanley wsp:Khattab wsp:Teoh wsp:Zhang com:Koen com:Shazal |
| 终稿 + 左邻、右邻是大写词都跳 | 17 / 20 / 26 = 63 → 41.3% | 35.6%（26/73） | 19 / 16 / 19 | soai:Benaich soai:Brown soai:Cowork soai:Nathan soai:Noam soai:Riemann soai:Vernova wsp:Pair wsp:Takehi；soai:Apollo soai:Atlas soai:Autopilot soai:Economist soai:Mitsubishi soai:Sachs soai:Stanley wsp:Khattab wsp:Teoh wsp:Zhang com:Koen com:Matthew com:Shazal |

读法：

- 两种规则都会让**真空档词条**消失——L 让 `Autopilot`（Decagon's Autopilot）、`Koen`、`Shazal`（作者 Matthew Koen、Ali Shazal）从 =2 带消失，夹具的 `Codex`（OpenAI Codex）同理；L+Rq 再让 `Matthew` 消失，这个名字就完全看不见了。按任务卡"消失的必须上一轮都是噪声，只要有一个真空档消失就是回归"，这两种规则不能采用。
- 即使采用，也只是 46.6% / 41.0%（L）与 41.3% / 35.6%（L+Rq），仍不达 30%。**所以"未过门"不取决于我对回归规则的取舍**：在"候选是单个词、落位是整串相等"的接口下，30% 够不着。
- 消失的已登记异形（Benaich、Brown、Nathan……）本身无所谓——整串登记着；但同一条规则也会让未登记的多词人名整体不可见，这是单词候选的固有限制，需要在计划层面解决。

## 7. 规则终稿

与 `scripts/termbase.mjs` 逐字一致（由脚本从源文件取：停用表、三类规则与位置规则、候选视图）。

```js
// 停用表（S3 初稿 + TC-A-04 标定增补；按候选原样匹配）。
// 只收与具体文档无关的通用词，不收语料里的专名。停用词若在文档里另作专名（如姓氏 May），评审者人工补登，不改表。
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
  // 罗马数字（Part II / Part III 一类编号符号，不是术语；IV 在医学文本里另作"静脉注射"缩写，遇到时人工补登）
  "II", "III", "IV", "VI", "VII", "VIII", "IX", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX",
  // 通用缩写与记号：地区缩写（同 Europe / European，译法固定）、全大写常用缩写（同 AI）、财年时间记号（同月份星期）、
  // 单位与货币代码（标定里 US 频次 61、EU 11、UK 11 全是噪声）
  "US", "UK", "EU", "ML", "FY", "YoY", "GB", "TB", "CNY",
  // 全大写的功能词（全大写小标题、图表标签的残留：BEFORE THE PULL REQUEST、IN FORCE；标定里 THE 在 ccr 频次 8）
  "THE", "OF", "AND", "IN", "ON", "TO", "FOR", "BY", "OR", "IS", "NOT", "BUT", "IF", "ARE", "WAS",
  // 带编号的通名（Part 1 / Phase 3 / Figure 2：章节、阶段、图表的编号引用，不是术语）
  "Part", "Section", "Chapter", "Phase", "Stage", "Step", "Figure", "Table", "Player", "Experiment",
  // 句首功能词：定冠词、代词、疑问词、连词、介词、助动词、数量词。位置规则只认左端字符，认不出"伪标题 / 字段标签 /
  // 图表记录与正文粘连"的句首（BEFORE THE PULL REQUEST The work…、Model A The answer is…），标定里 The 在 State-of-AI
  // 频次 149、在 AI-Native-SDLC 109。这些词在行内以大写出现只可能是粘连的句首，从不是术语。
  // 表沿用 measure.mjs 度量脚本的同一份（它当初就是为同一类泄漏写的）。
  "The", "This", "That", "These", "Those", "There", "Then", "They", "Their", "Theirs", "Them", "We", "Our", "Ours", "You",
  "Your", "He", "She", "His", "Her", "Him", "It", "Its", "But", "And", "Or", "Nor", "So", "If", "In", "On", "At", "To",
  "For", "From", "With", "As", "By", "Of", "Is", "Are", "Was", "Were", "Be", "Been", "Being", "Has", "Have", "Had", "Do",
  "Does", "Did", "Not", "No", "Yes", "What", "When", "Where", "Which", "Who", "Whom", "Whose", "Why", "How", "While",
  "Since", "After", "Before", "Because", "Although", "Though", "However", "Even", "Still", "Yet", "Now", "Just", "Most",
  "Many", "Some", "Any", "All", "Both", "Each", "Every", "One", "Two", "Three", "First", "Second", "Also", "More", "Less",
  "Than", "Per", "Via", "About", "Across", "Over", "Under", "Into", "Out", "Up", "Down", "Such", "Other", "Another", "Only",
  "Same", "New", "Old", "Several", "Half", "Full",
]);

// 三类规则（S3 初稿，TC-A-04 标定后定稿）。三类形状互斥：一个词只有一种类别。
// 词尾边界含拉丁扩展字母（À-ɏ：ő ć á é ü ñ …）：不然 Erdős / Gordić / Nicolás 会被截成 Erd / Gordi / Nicol——
// 截出来的半截词永远不是术语（标定实测这三个都是量法假信号）。
const LATIN_TAIL = "\\u00C0-\\u024F";
const CAMEL_RE = new RegExp(`(?<![A-Za-z0-9])[A-Z][a-z0-9]+(?:[A-Z][A-Za-z0-9]*)+(?![A-Za-z0-9${LATIN_TAIL}])`, "g"); // 内部含大写的鸟形词
const CAPS_RE = /(?<![A-Za-z0-9])[A-Z]{2,}(?![A-Za-z0-9])/g; // 全大写缩写，两个字母起
const MEDIAL_RE = new RegExp(`(?<![A-Za-z])[A-Z][a-z]{2,}(?![A-Za-z${LATIN_TAIL}-])`, "g"); // 句中大写词——只看正文、逐行
// medial 的位置规则：命中处左侧文本（右去空白）为空 → 行首，跳过；左端字符不在下述集合 → 跳过。
// 为什么是白名单而不是黑名单：标定（TC-A-04）实测初稿的 21 个跳过字符漏了一整类——下划线强调标记（__Prerequisites__）、
// 项目符号与对勾字形（● Companies、✓ Correct）、百分号（65% 78% Need）、全角冒号、右花括号，6 个语料里 19 个候选
// 只凭这些位置入关，全是标签与普通词；黑名单逐个补必漏，所以反过来定义什么算"句中"。
// 左端是字母 / 数字 / 逗号 / 右括号右引号 / 列表连接符 / 提及符才算句中：标定里 Nathan · Benaich、Hellman & Friedman、
// TCS + Infosys、"…going.” Altman"、99-1 Senate vote、2025 Trump signs 这些位置后面是真名字，不能一刀切地跳。
// 左端是字母时既有专名也有普通词（Claude Code、Nathan Benaich 的后半截是登记过的整串）——这一类标定里量出来
// 是噪声大头，但"左邻是大写词就跳"会误伤 Decagon's Autopilot、OpenAI Codex、Matthew Koen 这类未登记的名字，没有采用。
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
```

## 8. Step 8 ⑧ 去留结论与数据

**结论：真混用占比 2.3%，低于 50%，本批不接入。**

| 语料 | ⑧ 对象 | 被列为混用 | 真混用 | 非真混用 | 真混用占比 |
|---|---|---|---|---|---|
| State-of-AI-Report-2026 | 171 | 43 | 1 | 42 | 2.3% |
| AI-Native-SDLC-playbook-r2 | 10 | 0 | 0 | 0 | — |
| weight-space-programming | 19 | 0 | 0 | 0 | — |
| how-the-claude-code-team-does-code-review | 9 | 1 | 0 | 1 | 0.0% |
| commerce-agents-anatomy | 4 | 0 | 0 | 0 | — |
| 5 运行合计 | 213 | 44 | 1 | 43 | 2.3% |

#### State-of-AI-Report-2026（被列 43 条）

| 词 | 频次 | 类别 | 触发 | 每 chunk 译文 m / 原文 n | 分类 | 理由 |
|---|---|---|---|---|---|---|
| Act | 6 | medial | 跨 chunk | c09 0/1，c10 1/4 | 非真混用 | 碎片：Defense Production Act 译《国防生产法》、RAISE Act 保留、EU AI Act 译"欧盟 AI 法案"，是三个整串各自的既定处置 |
| Big | 4 | medial | 跨 chunk | c05 1/1，c07 0/2 | 非真混用 | 普通形容词：Big 4（已登记）保留，Big cloud 译"大型云厂商" |
| Bot | 2 | medial | 跨 chunk | c04 2/2，c11 0/1 | 非真混用 | 单复数归一带进了另一处的普通名词 Bots（译作机器人）；Gear Bot 两处都保留 |
| Capital | 5 | medial | 单 chunk 内 | c01 2/1，c06 1/2，c13 1/1 | 非真混用 | c01 译文 2 / 原文 1 是括注对在原文被剥、译文改写成逗号没被剥；c06 的表头 Capital 译"融资"、Bain Capital 保留 |
| Center | 3 | medial | 跨 chunk | c09 0/2，c10 1/1 | 非真混用 | 普通名词：Data Center Watch（已登记）保留，Data Center revenue 译"数据中心收入" |
| Code | 20 | medial | 单 chunk 内 | c01 2/3，c02 2/2，c04 2/2，c05 2/2，c06 4/4，c11 7/7 | 非真混用 | Claude Code 一律保留；c01 少的一处是图表内文里的普通名词 Code（代码） |
| Coding | 5 | medial | 跨 chunk | c01 0/1，c06 1/3 | 非真混用 | 普通词：能力阶梯标签 Coding 保留，Coding also improves / comprehension quiz 译出 |
| Company | 4 | medial | 跨 chunk | c06 1/3，c07 0/1，c08 0/1，c09 0/1，c12 0/1 | 非真混用 | Deployment Company（已登记）保留，表头 Company 与普通名词译出 |
| Data | 10 | medial | 跨 chunk | c06 0/2，c07 0/2，c09 0/2，c10 1/2，c13 0/1 | 非真混用 | 普通名词：Data scientists / Data center 等图表标签译出，只在 Data Center Watch 里保留 |
| Deployment | 2 | medial | 跨 chunk | c06 1/1，c08 0/1 | 非真混用 | Deployment Company（已登记）保留，图表标签 Deployment planned 译出 |
| GPT | 52 | caps | 单 chunk 内 | c01 7/7，c02 4/2，c03 14/14，c04 5/5，c05 1/1，c09 1/1，c10 1/1，c11 7/8，c12 8/8 | 非真混用 | 带型号的整串一律保留；c02 译文 4 / 原文 2、c11 少的 1 处在括注内，都是量法假信号 |
| General | 4 | medial | 跨 chunk | c01 0/1，c03 1/2，c13 0/1 | 非真混用 | General Partner 按 glossary 译"普通合伙人"，General Reasoning（已登记）保留 |
| Heavy | 4 | medial | 跨 chunk | c06 0/1，c07 1/1 | 非真混用 | 普通形容词：Heavy spenders 译出，Mitsubishi Heavy Industries（已登记）保留 |
| Industry | 3 | medial | 跨 chunk | c01 0/1，c07 1/1，c10 0/1 | 非真混用 | 分节名 Industry 译"产业"；c07 的 1 处是单复数归一带进的 Heavy Industries（保留） |
| Intelligence | 6 | medial | 单 chunk 内 | c01 2/2，c02 1/1，c09 1/2 | 非真混用 | 普通名词：Intelligence Index / Physical Intelligence（已登记）保留，Super Intelligence 译出 |
| Labs | 6 | medial | 跨 chunk | c02 0/2，c04 1/1，c05 2/2，c06 0/1，c12 0/1 | 非真混用 | 普通名词：Periodic Labs / Isomorphic Labs（已登记）保留，句首的 Labs 译"实验室" |
| Language | 2 | medial | 跨 chunk | c01 1/1，c12 0/1 | 非真混用 | Recursive Language Models（已登记）保留，Language mismatch 译出 |
| Last | 2 | medial | 跨 chunk | c08 0/1，c11 1/1 | 非真混用 | 普通词：Last year 译出，The Last Ones（已登记）保留 |
| League | 2 | medial | 跨 chunk | c03 0/1，c13 1/1 | 非真混用 | 普通名词：Premier League 译"英超联赛"，League of Legends（已登记）保留 |
| Learning | 2 | medial | 单 chunk 内 | c02 1/2 | 非真混用 | Online Experiential Learning（已登记）保留，Learning from itself 译出 |
| Linear | 4 | medial | 单 chunk 内 | c02 2/3 | 非真混用 | 普通形容词：linear attention 按 glossary 译"线性注意力"，Kimi Linear（已登记）保留 |
| Maduro | 2 | medial | 单 chunk 内 | c09 1/2 | 真混用 | 同一人名：全名 Nicolás Maduro 保留，单用姓氏的 Maduro raid 译作"马杜罗" |
| Model | 9 | medial | 跨 chunk | c01 1/1，c03 0/1，c04 1/2，c08 0/1，c09 0/1，c10 0/1，c11 0/5，c12 0/1 | 非真混用 | 普通名词 model 多处译"模型"；保留的是专名整串 Recursive Language Models 与产品名 Model |
| Office | 2 | medial | 跨 chunk | c06 0/1，c10 1/1 | 非真混用 | 普通名词：Office jobs 译出，机构名 AI Office 保留 |
| Preview | 11 | medial | 单 chunk 内 | c01 2/2，c03 1/1，c09 2/2，c11 3/4，c12 1/1 | 非真混用 | 型号后缀：各整串都保留，c11 少的 1 处在括注内（首现括注，量法假信号） |
| Prime | 3 | medial | 跨 chunk | c01 1/1，c04 0/1，c11 0/1 | 非真混用 | 普通词：prime numbers / Prime Minister 译出，Prime Intellect（已登记）保留 |
| Publishing | 2 | medial | 跨 chunk | c10 1/1，c12 0/1 | 非真混用 | Sony Music Publishing（已登记）保留，Publishing safety work 译出且那一处在括注内 |
| Recursive | 3 | medial | 单 chunk 内 | c01 1/2 | 非真混用 | Recursive Language Models（已登记）保留，Recursive calls 译出 |
| Red | 4 | medial | 跨 chunk | c01 1/1，c03 1/1，c11 0/1，c12 1/1 | 非真混用 | 普通形容词：Red Queen 等整串（已登记）保留，图例 Red 译"红" |
| Report | 6 | medial | 跨 chunk | c01 1/0，c02 0/1，c06 0/1，c12 0/1，c13 1/1 | 非真混用 | 报告名 State of AI Report 译文注释里保留、正文译《AI 现状报告》（原文注释那一处在括注对里被剥）；复数归一带进普通名词 Reports |
| Research | 7 | medial | 跨 chunk | c01 0/2，c02 1/1，c10 1/1，c11 0/2 | 非真混用 | Microsoft Research / Redwood Research（已登记）保留，分节名 Research 译出 |
| Riemann | 4 | medial | 跨 chunk | c02 1/1，c03 1/1，c04 0/1 | 非真混用 | 两个登记条目：Riemann-Bench 保留，Riemann hypothesis 译"黎曼猜想" |
| Security | 7 | medial | 跨 chunk | c06 1/1，c09 0/1，c11 2/2，c12 1/1，c13 0/1 | 非真混用 | 普通名词：Claude Code Security 等整串保留，AI Security Institute 译出，c11 少的一处在括注内 |
| Senate | 2 | medial | 单 chunk 内 | c10 1/2 | 非真混用 | Senate Bill 813（整串已登记）保留，a 99-1 Senate vote 译"参议院" |
| Standard | 3 | medial | 跨 chunk | c02 0/1，c05 1/1，c13 1/1 | 非真混用 | 普通形容词：Standard Metrics（已登记）保留，Standard Gemma 4 译出 |
| State | 8 | medial | 跨 chunk | c01 1/0，c02 0/1，c03 0/1，c10 0/5，c11 0/1，c13 1/1 | 非真混用 | 报告名 State of AI Report 译文注释里保留、正文译出（同 Report）；复数归一带进 States（各州） |
| Super | 3 | medial | 跨 chunk | c02 1/1，c09 0/1 | 非真混用 | 普通词：Nemotron 3 Super（已登记）保留，Super Intelligence 译出 |
| Tier | 2 | medial | 跨 chunk | c02 0/1，c03 2/2 | 非真混用 | 带编号的普通名词：Tiers 1 to 3 译"1 至 3 级"、Tier 4 保留，译法有出入但 Tier 不是专名 |
| Universal | 3 | medial | 跨 chunk | c02 1/1，c09 0/1，c10 0/1 | 非真混用 | Universal Verifier（已登记）保留；另两处是图表标签（译出）与另一家公司 Universal（译"环球"） |
| Verified | 5 | medial | 单 chunk 内 | c01 1/1，c02 2/3，c12 1/1 | 非真混用 | SWE-bench Verified（已登记）保留，图例 Verified 译"已验证" |
| Warner | 4 | medial | 单 chunk 内 | c10 1/4 | 非真混用 | 两个主体：合资方 Warner Chappell（保留）与单独的 Warner（华纳音乐，译"华纳"） |
| World | 5 | medial | 跨 chunk | c02 1/1，c03 0/1，c13 1/1 | 非真混用 | 普通名词：Agent-World / World of Warcraft（已登记）保留，world models 译出 |
| Zero | 3 | medial | 单 chunk 内 | c02 2/3 | 非真混用 | R-Zero / Absolute Zero（已登记）保留，Zero-data self-play 译出 |

#### how-the-claude-code-team-does-code-review（被列 1 条）

| 词 | 频次 | 类别 | 触发 | 每 chunk 译文 m / 原文 n | 分类 | 理由 |
|---|---|---|---|---|---|---|
| Code | 27 | medial | 单 chunk 内 | c01 9/10，c02 3/3，c03 2/2，c04 7/8 | 非真混用 | Claude Code 整串一律保留；c01、c04 的差额来自括注（Code Review for Claude Code 等）与 frontmatter |


读法：被列的 44 条里只有 1 条真混用——`Maduro`：全名 Nicolás Maduro 保留，单用姓氏的 Maduro raid 译作"马杜罗"。其余 43 条是普通词或碎片（`Data`、`Model`、`Code`、`Security` 这些候选本身不是术语，它们"一部分保留一部分译走"是因为处在不同的名字或普通义里）与量法假信号（`Preview` 的差额在首现括注里、`GPT` 某个 chunk 译文里出现得比原文还多）。第 0 轮被列的 48 条里有 4 条随规则消失（State-of-AI 的 Australia、EU、The，AI-Native-SDLC 的 The），没有新增；两轮被列对象的真混用都只有 Maduro 这 1 条。

## 9. 对 N=3 的建议

| 语料 | 频带 | 未落位 | 真空档 | 噪声 | 已登记异形 | 存疑 | 噪声占比 |
|---|---|---|---|---|---|---|---|
| State-of-AI-Report-2026 | ≥3 | 91 | 14 | 57 | 20 | 3 | 62.6% |
| State-of-AI-Report-2026 | =2 | 79 | 16 | 43 | 20 | 5 | 54.4% |
| State-of-AI-Report-2026 | =1（未分类，只给规模） | 312 | — | — | — | — | — |
| AI-Native-SDLC-playbook-r2 | ≥3 | 6 | 0 | 2 | 4 | 1 | 33.3% |
| AI-Native-SDLC-playbook-r2 | =2 | 4 | 1 | 2 | 1 | 0 | 50.0% |
| AI-Native-SDLC-playbook-r2 | =1（未分类，只给规模） | 27 | — | — | — | — | — |
| weight-space-programming | ≥3 | 12 | 3 | 4 | 5 | 0 | 33.3% |
| weight-space-programming | =2 | 7 | 0 | 3 | 4 | 0 | 42.9% |
| weight-space-programming | =1（未分类，只给规模） | 44 | — | — | — | — | — |
| how-the-claude-code-team-does-code-review | ≥3 | 4 | 0 | 4 | 0 | 0 | 100.0% |
| how-the-claude-code-team-does-code-review | =2 | 5 | 2 | 3 | 0 | 0 | 60.0% |
| how-the-claude-code-team-does-code-review | =1（未分类，只给规模） | 26 | — | — | — | — | — |
| commerce-agents-anatomy | ≥3 | 0 | 0 | 0 | 0 | 0 | — |
| commerce-agents-anatomy | =2 | 4 | 4 | 0 | 0 | 0 | 0.0% |
| commerce-agents-anatomy | =1（未分类，只给规模） | 20 | — | — | — | — | — |
| many-01.md（夹具，按二级 ATX 标题切） | ≥3 | 10 | 10 | 0 | 0 | 0 | 0.0% |
| many-01.md（夹具，按二级 ATX 标题切） | =2 | 5 | 5 | 0 | 0 | 0 | 0.0% |
| many-01.md（夹具，按二级 ATX 标题切） | =1（未分类，只给规模） | 13 | — | — | — | — | — |

- ≥3 带（(a)）：5 运行 113 条，真空档 17、已登记异形 29、噪声 67（59.3%）。
- =2 带：5 运行 99 条，真空档 23、已登记异形 25、噪声 51（51.5%）；6 语料 104 条，真空档 28、噪声 51（49.0%）。
- =1 带（没有分类，只给规模）：5 运行 429 条（312 + 27 + 44 + 26 + 20），夹具 13 条。

建议维持 N=3，理由见 §1.3。等 §10.2 的匹配口径或多词候选裁定之后，=2 带值得重新量一次再议。

## 10. 异常与局限

### 10.1 目录与数据的异常

- `weight-space-programming` 目录里另有一个 `keep-list.json`（与规范的 `keep-list-weight-space-programming.json` 逐字节相同）和 `keep-list-weight-space-programming.md`、`source-en.md`，都没有读；按 `original-<title>.md` 定位的规范文件名为准。
- `how-the-claude-code-team-does-code-review` 与 `commerce-agents-anatomy` 的 keep-list 只有 `keep` 一个键（专名、缩写也放在 keep 里，且"类别说明：…"文字本身是 keep 的条目）；5 个 keep-list 都没有 `ignored` 键。
- `commerce-agents-anatomy` 的 `events.jsonl`、`verify-results.json` 修改时间是 2026-12-08 06:55，早于本次标定；内容与 HEAD 一致（porcelain 为空），不是本次所为。
- State-of-AI 是 PDF 转换的幻灯片：全大写小标题与正文同行、图表内文作引用块、`<!-- pN -->` 页码注释——噪声里"位置与排版泄漏"多半来自它。

### 10.2 已登记异形：清单、形态与建议（供用户裁定）

| 语料 | 词 | 频次 | 类别 | 理由 |
|---|---|---|---|---|
| State-of-AI-Report-2026 | APEX | 4 | caps | 基准简称；登记的是整串 APEX-Agents |
| State-of-AI-Report-2026 | Benaich | 3 | medial | 姓氏；登记的是全名 Nathan Benaich |
| State-of-AI-Report-2026 | Brown | 3 | medial | 姓氏；登记的是全名 Noam Brown |
| State-of-AI-Report-2026 | Composer | 3 | medial | 产品名；登记的是带版本的 Composer 2 |
| State-of-AI-Report-2026 | Cowork | 4 | medial | 产品名；登记的是整串 Claude Cowork |
| State-of-AI-Report-2026 | Epoch | 7 | medial | 机构简称；登记的是 Epoch AI，文中另有单独使用的 Epoch |
| State-of-AI-Report-2026 | Evo | 3 | medial | 模型系列名；登记的是带版本的 Evo 1 / Evo 2 |
| State-of-AI-Report-2026 | GAIA | 6 | caps | 模型系列名；登记的是带版本的 GAIA-1 至 GAIA-4 |
| State-of-AI-Report-2026 | GE | 3 | caps | 公司名缩写；登记的是整串 GE Vernova |
| State-of-AI-Report-2026 | GLM | 9 | caps | 模型系列名；登记的是带版本的 GLM-4.7 / GLM-5.1 / GLM-5.2 |
| State-of-AI-Report-2026 | GPT | 52 | caps | 模型系列名；登记的都是带型号的整串（GPT-5.5 / GPT-6 Astra 等），文中没有单独的 GPT |
| State-of-AI-Report-2026 | Genie | 3 | medial | 模型名；登记的是带版本的 Genie 3 |
| State-of-AI-Report-2026 | Maven | 4 | medial | 项目简称；登记的是整串 Maven Smart System |
| State-of-AI-Report-2026 | Nathan | 3 | medial | 人名（名）；登记的是全名 Nathan Benaich |
| State-of-AI-Report-2026 | Noam | 3 | medial | 人名（名）；登记的是全名 Noam Brown |
| State-of-AI-Report-2026 | Riemann | 4 | medial | 人名（黎曼）；登记的是 Riemann hypothesis 与 Riemann-Bench |
| State-of-AI-Report-2026 | SIMA | 5 | caps | 模型名；登记的是带版本的 SIMA 2 |
| State-of-AI-Report-2026 | SK | 4 | caps | 公司名（SK 集团）；登记的是 SK hynix / SK Telecom |
| State-of-AI-Report-2026 | Vernova | 3 | medial | 公司专名；登记的是整串 GE Vernova |
| State-of-AI-Report-2026 | Warner | 4 | medial | 公司简称；登记的是 Warner Chappell，文中另有单独使用的 Warner |
| State-of-AI-Report-2026 | ATLAS | 2 | caps | 基准/项目简称；登记的是 ATLAS-Finance |
| State-of-AI-Report-2026 | Alex | 2 | medial | 人名（名）；登记的是全名 Alex Chalmers / Alex Davies |
| State-of-AI-Report-2026 | AlphaFold | 2 | camel | 模型系列名；登记的是带版本的 AlphaFold 3 |
| State-of-AI-Report-2026 | Apollo | 2 | medial | 项目名 Apollo Go（已登记）的首词；另一处单独指同名的另一家公司（未登记） |
| State-of-AI-Report-2026 | Atlas | 2 | medial | 产品/项目名；登记的是 Atlas 950 与 Obfuscation Atlas |
| State-of-AI-Report-2026 | ByteDance | 2 | camel | 公司名；登记的是 ByteDance Seed，另一处是所有格 ByteDance's |
| State-of-AI-Report-2026 | DiG | 2 | camel | 基准简称；登记的是 DiG-bench |
| State-of-AI-Report-2026 | Economist | 2 | medial | 刊名 The Economist 的专名部分，整串已登记 |
| State-of-AI-Report-2026 | Friedman | 2 | medial | 公司专名；登记的是 Hellman & Friedman |
| State-of-AI-Report-2026 | Goldman | 2 | medial | 公司专名；登记的是 Goldman Sachs |
| State-of-AI-Report-2026 | Hellman | 2 | medial | 公司专名；登记的是 Hellman & Friedman |
| State-of-AI-Report-2026 | JAM | 2 | caps | 模型/项目简称；登记的是 JAM-2 |
| State-of-AI-Report-2026 | JEPA | 2 | caps | 模型系列名缩写；登记的是 V-JEPA 2.1 |
| State-of-AI-Report-2026 | Maduro | 2 | medial | 姓氏；登记的是全名 Nicolás Maduro |
| State-of-AI-Report-2026 | Mitsubishi | 2 | medial | 公司名；登记的是 Mitsubishi Heavy Industries，另一处是所有格简称 |
| State-of-AI-Report-2026 | Periodic | 2 | medial | 公司名；登记的是 Periodic Labs，另一处是单独使用的简称 |
| State-of-AI-Report-2026 | Sachs | 2 | medial | 公司专名；登记的是 Goldman Sachs |
| State-of-AI-Report-2026 | Siemens | 2 | medial | 公司名；登记的是 Siemens Energy |
| State-of-AI-Report-2026 | Stanley | 2 | medial | 公司专名；登记的是 Morgan Stanley |
| State-of-AI-Report-2026 | TTT | 2 | caps | 项目名缩写；登记的是 TTT-Discover |
| AI-Native-SDLC-playbook-r2 | Build | 13 | medial | 阶段名；登记的是 Stage 3: Build |
| AI-Native-SDLC-playbook-r2 | Deploy | 8 | medial | 阶段名；登记的是 Stage 5: Deploy |
| AI-Native-SDLC-playbook-r2 | Maintain | 3 | medial | 阶段名；登记的是 Stage 6: Maintenance（词形不同），标题与阶段列表用 Maintain |
| AI-Native-SDLC-playbook-r2 | Test | 7 | medial | 阶段名；登记的是 Stage 4: Test |
| AI-Native-SDLC-playbook-r2 | SDK | 2 | caps | 缩写；登记的是 Agent SDK |
| weight-space-programming | CSAIL | 8 | caps | 机构缩写；登记的是 MIT CSAIL |
| weight-space-programming | Gemma | 6 | medial | 模型系列名；登记的是带版本与参数量的 Gemma 3 270M |
| weight-space-programming | MIT | 8 | caps | 机构名；登记的是 MIT CSAIL |
| weight-space-programming | Pair | 3 | medial | 实验 7 的概念名；登记的是 Pair(s)（带括注） |
| weight-space-programming | Takehi | 3 | medial | 姓氏；登记的是全名 Rikiya Takehi |
| weight-space-programming | GPT | 2 | caps | 模型系列名；登记的是带型号的整串 GPT-6 Astra |
| weight-space-programming | Khattab | 2 | medial | 姓氏；登记的是全名 Omar Khattab |
| weight-space-programming | Teoh | 2 | medial | 姓氏；登记的是全名 Jayden Teoh |
| weight-space-programming | Zhang | 2 | medial | 姓氏；登记的是全名 Alex Zhang |

54 条（(a) 29、(b) 25）按形态分五类：

| 形态 | 条数 | 例子 | 登记的是 |
|---|---|---|---|
| 型号名带版本号 / 参数量 | 11 | GPT、GLM、Evo、GAIA、SIMA、Genie、Composer、AlphaFold、Atlas、Gemma | GPT-5.5、GLM-4.7、Evo 1、Gemma 3 270M…… |
| 连字符拼接的整串 | 7 | APEX、ATLAS、DiG、JEPA、JAM、TTT、SDK | APEX-Agents、V-JEPA 2.1、TTT-Discover、Agent SDK |
| 人名的一部分 | 11 | Nathan / Benaich、Noam / Brown、Alex、Maduro、Takehi、Khattab、Teoh、Zhang、Riemann | Nathan Benaich、Noam Brown、Rikiya Takehi…… |
| 多词机构 / 公司 / 项目名的一部分 | 20 | Cowork、GE / Vernova、SK、MIT / CSAIL、Epoch、Maven、Warner、Apollo、ByteDance、Goldman / Sachs、Hellman / Friedman / Stanley、Mitsubishi、Siemens、Periodic、Economist | Claude Cowork、GE Vernova、MIT CSAIL、Goldman Sachs…… |
| 阶段 / 概念名登记在带前缀或括注的条目里 | 5 | Build、Deploy、Maintain、Test、Pair | Stage 3: Build、Pair(s) |

这些在真实使用中都会成为关卡上的 FAIL：频次 ≥3 的 29 条每一条都要评审者手写一条 ignored。落位判定是冻结接口，本卡没有动；可以调的不只停用表与位置规则，"词的边界"也是候选规则的一部分。三种做法与影响（都没有实施）：

1. **词的边界**（候选规则，S3 范围内）：把连字符整串、连同紧跟的版本号作为一个候选（`GPT-5.5`、`APEX-Agents`、`TTT-Discover`）。上表前两类里连字符相接的能直接被整串相等接住；空格相隔的版本号（`Evo 1`、`Gemma 3 270M`）接不住。会新增一批"未登记的具体型号"候选（如 `GPT-5.2` 没登记而 `GPT-5.5` 登记了），它们是真缺口，但清单会变长。
2. **落位匹配放宽到词级包含**（冻结接口，须用户裁定）：候选是某条已登记多词条目的一个整词时视为落位。影响：已登记异形 54 条全部落位；普通词碎片里理由写明"整串已登记"的 (a) 41 条、(b) 28 条也落位。5 运行 (a) 未落位 113 → 43，真空档 17 条全部保留。拆分见下表。
3. **多词候选**（计划变更）：把连续的大写词合成一个候选，治"整串未登记"的碎片（`White House`、`State of AI Report`、`Gear Bot`）和未登记的多词人名（commerce-agents 的作者 Matthew Koen、Ali Shazal，现在靠 4 个碎片牵出）。

| 频带 | 碎片 | 条数 | 词 |
|---|---|---|---|
| ≥3 | 理由里写明整串已登记 | 41 | Act Air Alpha Analysis Artificial Big CLI Capital Center Code ER Energy Exponential Face Flash Heavy Hugging Intelligence Labs Linear Models Preview Production Recursive Red Robotics SWE Security Street Super Thinking Verified View World Zero Zeta Code Tag Programming Code FIG |
| ≥3 | 整串未登记（White House、State of AI Report 一类）或登记情况混合 | 12 | Bench Data General House Kingdom Pro Report State Union White Game Trained |
| =2 | 理由里写明整串已登记 | 28 | A17B Bill Bio Deployment Diamond Futures Language Large League Learning Lite Machine Machines Metrics Partner Pay Press Prize Project Publishing Queen Science Scientific Services Telecom Applied Face Hugging |
| =2 | 整串未登记（White House、State of AI Report 一类）或登记情况混合 | 4 | Bot Gear Institute Action |

### 10.3 存疑项

| 语料 | 频带 | 词 | 频次 | 分类 | 理由 |
|---|---|---|---|---|---|
| State-of-AI-Report-2026 | ≥3 | AGI | 7 | 真空档（存疑） | 领域缩写（通用人工智能），未登记；6/7 处嵌在已登记的 ARC-AGI-2/3 里，只有图表标签 "AGI 2027" 单独出现 |
| State-of-AI-Report-2026 | ≥3 | Report | 6 | 噪声（存疑） | 报告自身名称 State of AI Report 的末词（整串未登记），普通名词 |
| State-of-AI-Report-2026 | ≥3 | State | 8 | 噪声（存疑） | 报告自身名称 State of AI Report 的首词（整串未登记），普通名词 |
| State-of-AI-Report-2026 | =2 | Apollo | 2 | 已登记异形（存疑） | 项目名 Apollo Go（已登记）的首词；另一处单独指同名的另一家公司（未登记） |
| State-of-AI-Report-2026 | =2 | Bot | 2 | 噪声（存疑） | 碎片：未登记的产品名 Gear Bot 的末词 |
| State-of-AI-Report-2026 | =2 | CEO | 2 | 真空档（存疑） | 通用职位缩写；与 GDP 同类，未登记 |
| State-of-AI-Report-2026 | =2 | Gear | 2 | 噪声（存疑） | 碎片：未登记的产品名 Gear Bot 的首词 |
| State-of-AI-Report-2026 | =2 | Tier | 2 | 噪声（存疑） | 带编号的普通名词（FrontierMath Tier 4 = 第 4 级），基准的难度级别标签 |
| AI-Native-SDLC-playbook-r2 | ≥3 | Maintain | 3 | 已登记异形（存疑） | 阶段名；登记的是 Stage 6: Maintenance（词形不同），标题与阶段列表用 Maintain |

### 10.4 量法的已知偏差

见 §2.7。

## 11. 只读纪律核对

refined-stock 的 `git status --porcelain`，开工前与收工后各跑一次，输出都是空的（0 字节）：

```
$ git -C /home/claude/project/refined-stock status --porcelain
（空）
```

另做了一次比 porcelain 更细的核对：`find /home/claude/project/refined-stock -type f -not -path '*/.git/*'` 的全量清单（路径、字节、mtime，3702 个文件）开工前存一份、收工后比对，一致。标定全程只对 refined-stock 用 `readFileSync` / `readdirSync` / `existsSync` / `realpathSync`，没有在里面跑任何 CLI；中间产物（待分类清单、上下文片段、模拟脚本）都放在 /tmp。

## 12. 测试

规则终稿落回 `scripts/termbase.mjs` 后串行单跑：

- `node --test scripts/test/unit/termbase.test.mjs`：48 → 50 用例（新增 TA2-12 位置规则白名单、TA2-13 词尾拉丁字母边界），全绿。
- `node --test scripts/test/unit/handoff.test.mjs`：14 用例，全绿。
- `node --test scripts/test/unit/final-gate.test.mjs`：35 用例，全绿。

钉死值的改动：TA2-1 的候选表删了 `EU 1`、`US 1` 两行、候选数 6 → 4（先按新规则手算：US、EU 是 caps 形状，标定后入停用表）；TA2-3 / TA2-4 里拿 US、EU 当 caps 正例的地方换成 GPU、NATO、IOU；TA2-4 的停用表副本改成终稿全文。
