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

{{gen:named7}}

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

{{gen:anomalies}}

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

{{gen:sensitivity}}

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

{{gen:rounds-table}}

### 3.2 逐轮逐语料的噪声占比（(a) 清单 × 人工分类）

每格：噪声/总数 = 噪声占比（括号内是噪声 + 存疑占比）。com 终稿没有未落位候选，fx 终稿的 10 条全是真空档。

{{gen:round-ratios}}

## 4. 频次 ≥3 未落位全量清单及人工分类

终稿规则下的 (a) 清单（6 语料 123 条），逐运行、按词的码位序；"存疑"标在分类里。清单表由脚本从分类文件生成。

{{gen:a-list}}

附：频次恰为 2 的未落位清单（终稿，6 语料 104 条），同一分类口径，用于 §9。

{{gen:b-list}}

## 5. 调规则记录

### 5.1 噪声主因（逐轮，(a) 清单里的噪声按主因计数）

{{gen:noise-causes}}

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

{{gen:diff}}

## 6. 要过门还差什么（假想分析，不是判定口径）

终稿噪声的主因是碎片。能治碎片的位置规则是"左邻是大写词（含所有格、隔着数字）就跳"（L），更狠的是再加"右邻是大写词就跳"（L+Rq）。在终稿之上模拟这两种规则（只做减法，带分类的候选逐条看还有没有入关位置）：

{{gen:whatif}}

读法：

- 两种规则都会让**真空档词条**消失——L 让 `Autopilot`（Decagon's Autopilot）、`Koen`、`Shazal`（作者 Matthew Koen、Ali Shazal）从 =2 带消失，夹具的 `Codex`（OpenAI Codex）同理；L+Rq 再让 `Matthew` 消失，这个名字就完全看不见了。按任务卡"消失的必须上一轮都是噪声，只要有一个真空档消失就是回归"，这两种规则不能采用。
- 即使采用，也只是 46.6% / 41.0%（L）与 41.3% / 35.6%（L+Rq），仍不达 30%。**所以"未过门"不取决于我对回归规则的取舍**：在"候选是单个词、落位是整串相等"的接口下，30% 够不着。
- 消失的已登记异形（Benaich、Brown、Nathan……）本身无所谓——整串登记着；但同一条规则也会让未登记的多词人名整体不可见，这是单词候选的固有限制，需要在计划层面解决。

## 7. 规则终稿

与 `scripts/termbase.mjs` 逐字一致（由脚本从源文件取：停用表、三类规则与位置规则、候选视图）。

{{gen:rules}}

## 8. Step 8 ⑧ 去留结论与数据

**结论：真混用占比 2.3%，低于 50%，本批不接入。**

{{gen:mix8}}

读法：被列的 44 条里只有 1 条真混用——`Maduro`：全名 Nicolás Maduro 保留，单用姓氏的 Maduro raid 译作"马杜罗"。其余 43 条是普通词或碎片（`Data`、`Model`、`Code`、`Security` 这些候选本身不是术语，它们"一部分保留一部分译走"是因为处在不同的名字或普通义里）与量法假信号（`Preview` 的差额在首现括注里、`GPT` 某个 chunk 译文里出现得比原文还多）。第 0 轮被列的 48 条里有 4 条随规则消失（State-of-AI 的 Australia、EU、The，AI-Native-SDLC 的 The），没有新增；两轮被列对象的真混用都只有 Maduro 这 1 条。

## 9. 对 N=3 的建议

{{gen:band}}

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

{{gen:variants}}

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

{{gen:frag}}

### 10.3 存疑项

{{gen:doubts}}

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
