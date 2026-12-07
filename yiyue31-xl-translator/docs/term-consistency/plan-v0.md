# xl-translator 术语一致性（专名 + 文档专有义项）— 评估与实施计划 v0

> 状态：草案，待 G3 三角色评审（架构 / 工程师 / QA）。日期 2026-12-08。本计划未改任何仓库文件。
> 问题：长文章里的专有名词、以及"在当前文档里有特殊含义"的名词，译法与解释能否全文一致。

## 0. 结论

**部分具备**。表内术语（glossary）与表内专名（keep-list）有硬门，但门的强度是"至少出现一次"；没进表的词零保护；"一词在本文另有一义"无法在表里表达。

## 1. 现状（已具备，均已核对代码）

| 环节 | 机制 | 位置 |
|---|---|---|
| Step 2 译前分析 | `glossary-<title>.md`（`\| English term \| Translation \| Context \|`，一条一译，双选打回）+ `keep-list-<title>.json`（keep / properNouns / abbreviations / scoped，须原样保留英文）+ 评审 subagent | SKILL.md Step 2、references/analysis.md |
| Step 3 投影 | glossary × chunk 原文按词面匹配（大小写/单复数归一，最长匹配吸收）→ `handoff/projection-chunk-<NN>.md`，译者照投影落译 | scripts/handoff.mjs:69 |
| Step 5 兑现判 | R8-c：投影条目的既定译名或别名在译文**出现 ≥1 次**即过 | scripts/verify-mech.mjs:541 |
| Step 5 keep 判 | 原文含条目而译文**完全不含**才违规 | scripts/verify-mech.mjs:187 |
| Step 8 清单 | ① 表内纯中文条目在全稿残留裸英文；④ 同一英文标题多个中文译名 | scripts/consistency.mjs:32、:104 |
| Step 9 冷读 | 语义层找"同一概念不同译名、同一人物不同称谓" | references/cold-reader.md |
| Step 10 终检 | 投影从 glossary × 原文重推导，不信任落盘件 | scripts/final-gate.mjs:350 |
| 交付后 | 术语统一轻命令（人工触发） | SKILL.md 横切机制 |

## 2. 缺口与证据

度量方式：只读脚本 `measure/measure.mjs`（入库时自 /tmp 迁入，路径已可移植），跑在 refined-stock 的 5 个已交付运行上（State-of-AI 13 chunk/190KB；AI-Native-SDLC 5/64KB；weight-space 5/64KB；code-review 4/41KB；commerce-agents 3/40KB）。

| # | 缺口 | 证据 |
|---|---|---|
| G1 | 专名/术语入表靠 Step 2 一次性 LLM 抽取，没有机械候选集做分母 | 5 个运行的机械候选（鸟形词 / 全大写缩写 / 句中大写词，频次 ≥3）共 231 个，61 个不在 glossary ∪ keep-list。State-of-AI 的 53 个里约 40 个是月份、国名、族名（LLM 本就会），约 12 个是真空档：Zuckerberg、DNA、PPO、SaaS、Wren、CNN、SQL、YAM、Pentagon、California、Europe、American |
| G2 | 表外专名零检查，已交付稿里有真实不一致 | State-of-AI chunk 13 同一句：`Altman、Hassabis 与 Musk` 保留英文，`扎克伯格` 译中文。keep-list 含 Altman / Hassabis / Musk / Amodei / Karpathy，不含 Zuckerberg——现有一切检查都看不见它（没入表） |
| G3 | "一词在本文另有一义"无法表达 | glossary 是平面表、一词一行一译，脚本只读前两列（handoff.mjs:38）。真实运行的应对是临场的：State-of-AI 表头写明"同词多义（memory/generation/live/… 共 11 个）不入本表——译者按语境处理"，另在 analysis-notes 手写"scoped 术语风险表"；AI-Native-SDLC 把 `loop \| 循环 \| SDLC 大循环义`、`control \| 控制措施 \| 治理义` 写进 Context 列——这些义项说明不进投影，译者和审校者都看不到 |
| G4 | 兑现判"≥1 次即过" | 原文出现 ≥3 次的投影条目 366 条，13 条的译名出现不到一半（1 条是量度假象：译法值本身带括注 romaji）。抽看 AI-Native-SDLC 的 loop / control：原文有 feedback loop、close the loop、version control 等搭配，是 多义词按语境变译（`loop` 原 8/译 1、`control` 8/2、`plan` 6/2）；另有 commerce-agents `memory` 3/1、`pricing` 3/1。门的宽松恰好掩盖了 G3。keep-list 侧好得多：299 组里 m=n 258 组，m<n/2 仅 2 组 |
| G5 | 译者自裁定新词经聊天回传，无落盘对账；并行翻译时同批互相不可见 | translate-prompt.md "glossary 外新术语"靠回传清单；SKILL.md 未提交改动把同阶段改为 2-3 个 subagent 并行；status.mjs 的 handoffStale 只跟译文 sha（:559），glossary 变更不会让已翻 chunk 复检。真实运行记录"自裁定 14 条 → 入表 8"，全靠手工 |
| G6 | 作者显式界定的术语（"we call this X / what I mean by X"）无识别、无定位、无锚 | 全仓库无定义句相关代码（grep 无命中）；Step 2 的 analysis 是自由文本 |
| G7 | 首现括注"全文唯一"靠串行累计知识，终检不查重复 | final-gate.mjs:471-496 逐 chunk 按集合对账，同一括注在两个 chunk 都保留时两边都合法。adjudicate-prompt.md:18 依赖"此前 chunk 台账的聚合视图"，而裁定在并行阶段清单里——同批 2-3 个裁定官互相看不到 |

## 3. 设计

原则（沿用本 skill 既有分工）：机械给分母、做聚合、判字面；语义判断归 subagent；主上下文 O(1)。

落点：新脚本 `scripts/terms.mjs`（运行时封闭集 12→13）作术语集的叶子模块——glossary 解析从 handoff.mjs 迁入并在 handoff.mjs 再导出（现有 import 方与测试不动）；handoff / verify-mech / consistency / final-gate / status 只 import 它的纯函数。新细则件 `references/terminology.md`（15→16，≤6,000B）承接全部 prompt 侧改动；SKILL.md 每步只留一句指针。

### T1 候选集做分母（批 A）

- `extractTermCandidates(original, manifest)`：剥围栏 / 行内代码 / URL 后抽三类——鸟形词、全大写缩写（≥3 字母）、句中大写词（行首、句首、标点后的不算）；内置停用表（月份 / 星期 / 常见国名族名）。输出 `term-candidates-<title>.md`（机器件，无时间戳，同输入字节相同）：候选 | 频次 | 首现 chunk | 类别。
- 落位三选一：glossary 行 / keep-list 条目 / keep-list 新增 `ignored: [{term, reason}]`。
- 关卡：频次 ≥ N（初值 3）的候选零未落位——`terms.mjs <workdir> --verb coverage` 非零退出并列清单；Step 2 关卡加一条；终检从原文重推导同判（零信任）。
- Step 2 另加一条 WARN：不同英文条目译名相同（多源一译，如 inference / reasoning → 推理）——提醒靠搭配区分或知情接受。

### T2 义项可表达（批 B）

- glossary 加两个可选列：`| English term | Translation | Context | 义项 | 排除搭配 |`。义项 = 该词在本文指什么（一句）；排除搭配 = `;` 分隔的词组，词出现在这些词组里时不归本条管。
- 多义词从"不入表、译者各凭语境"改为"入表 + 义项 + 排除搭配"。
- 投影承载：条目下加一行 `# 义项：…`。投影解析器本就忽略 `#` 行（verify-mech.mjs:395），解析零变更；renderProjection 是纯函数，终检重推导自然同源。无义项的条目投影字节不变。

### T3 定义句锚（批 B）

- 候选集加第四类：定义句模式（call(s) … X / known as / referred to as / what (we|I) mean by / use … to mean / define(s) … as / by … we mean / coined / shorthand for），记逐字摘录 + chunk 号。
- Step 2 对每条裁定：引入了术语的 → glossary 行填义项 + 定义句逐字摘录；不是的 → `ignored` 带理由。
- 机械校验：入表的摘录必须逐字存在于该 chunk 原文（防编造，同精选表 R23 的做法）。
- 译者侧：交接包提示"本 chunk 含 N 条定义句"。审校侧：evaluate-accuracy.md 加一条核对项——带义项的条目每处是否按义项落译、日常义处是否被误套专用译名（why：义项靠语境判，判错只有读到句子的审校者看得见）。
- 先做候选 + WARN，噪声率实测后再决定是否设关卡。

### T4 兑现判从"≥1 次"升级为计数分级（批 C）

- 每个 chunk、每个已登记项算两个数：原文散文出现 n（排除搭配内、更长条目内的不算），译文既定译名 / 别名出现 m。
- keep-list 专名与无义项的 glossary 条目 = 严格类：m=0 → FAIL（现有）；m < ceil(n×r)（r 初值 0.5）→ FAIL；m < n → WARN。
- 带义项或排除搭配的条目 = 语境类：只 WARN，兑现率进 Step 8 清单交决策 subagent。
- 段落对齐不做（脆且无必要）。r 与 N 在 5 个真实运行上量过假阳性再定稿；严格类假阳性 >2% 就整类降 WARN。

### T5 译者回传从聊天文本改为落盘台账（批 C）

- 译者新增输出 `terms/return-chunk-<NN>.md`，行格式 `English :: 本 chunk 译法`（与投影同解析法）：投影条目的确认或偏离声明 + 候选集中本 chunk 出现的表外词的自裁定。
- `terms.mjs --verb reconcile` 做四件机械事：自报译法不在译文 → 打回；与既定译名不一致 → 打回；同一 English 跨 chunk ≥2 种译法 → 离群清单（一源多译）；每条表外回传的终态必须是 入表 或 `ignored` 带理由，否则算未归并。
- status.mjs 加"术语归并"队列；glossary 变更后已翻 chunk 标 terms-stale，动作是复检（重跑 Step 5）不是重翻；终检硬判未归并清零。同批并行译者的冲突在归并时裁定，落选方走机械替换 + 复检。

### T6 Step 8 清单扩两项（批 A）

- ① 表加"原文 n / 译 m"两列。
- ⑧ 表外候选（频次 2 至 N-1）跨 chunk"保留英文 / 译中文"混用——今天量出 6 个候选，人工核对属实 1 个（Zuckerberg）。机械只拼料，决策仍归决策 subagent。

### T7 首现括注唯一性的机械兜底（批 A）

- final-gate 新增：同一括注在 ≥2 个 chunk 的台账里都是"保留"→ FAIL，归属最小编号 chunk；精选表条目豁免（R23 本就要求再现也兑现）。
- adjudicate-prompt.md 补一句：并行批内看不到同批裁定，重复由终检兜底、打回归属 chunk。

## 4. 分批

| 批 | 内容 | 解决 | 依赖 |
|---|---|---|---|
| A 候选分母 | T1 + T6 + T7 | G1 G2 G7 | 先把 SKILL.md 压回 20,000B 内 |
| B 义项 | T2 + T3 | G3 G6 | A（共用候选集与 ignored） |
| C 兑现与回传 | T4 + T5 | G4 G5 | B（分级依赖义项列） |

每批：新会话实现 → run.sh 串行全绿、基线 247 只增不减 → 独立会话评估（沿用 S 系列流程）→ 版本号递增 + WORKLOG 批次条目。批 A 落地后即可拦住 Zuckerberg 这一类；批 B / C 是把门收紧。

## 5. 机械验收（草拟，评审后定稿）

| # | 判据 | 正反例 |
|---|---|---|
| V1 | 候选提取确定性：同输入重跑字节相同、无时间戳 | 两次输出逐字节相等 |
| V2 | 覆盖关卡：频次 ≥N 候选未落位 → exit 1 并列清单；全部落位 → exit 0 | 删 keep-list 中某专名 → exit 1；补回 → exit 0 |
| V3 | 终检零信任：删 `term-candidates` 文件不影响判定（从原文重推导） | 删件后终检结论不变 |
| V4 | 投影义项注记：有义项的条目投影含 `# 义项：` 行；parseProjection 结果与无注记时相同；无义项条目投影字节不变 | 现有投影字节等式夹具保持绿 |
| V5 | 排除搭配：`version control` 处不计 control 的应兑现数；control 独立出现仍计 | 正反各一 |
| V6 | 定义句摘录不在原文 → FAIL；在 → PASS | 正反各一 |
| V7 | 兑现计数：专名 n=6、m=1 → FAIL；m=6 → PASS；语境类条目同数据 → 仅 WARN | 三例 |
| V8 | 回传台账：存在未归并行 → 终检 FAIL 且 status 队列列出；入表或 ignored 后 → PASS | 正反各一 |
| V9 | 括注重复：同一括注两 chunk 都"保留" → FAIL 且指向小编号 chunk；精选表条目同情况 → PASS | 正反各一 |
| V10 | 基线：run.sh 串行全绿，247 只增不减；SKILL.md ≤20,000B；references 单件 ≤6,000B | — |

## 6. 约束

- SKILL.md 现 20,335B，已超 20,000B 硬门——`sizes.test.mjs` 档 1 实跑红（未提交的并发条目改动 +441B 所致，与本计划无关）。本计划对 SKILL.md 的净增量按 ≤0 设计：细则全进 references/terminology.md。
- 低内存：测试串行（run.sh）；实现会话与评估会话分开。
- 默认不做向后兼容：已交付的 5 个目录不受影响，也不回填。
- 真实运行目录在 refined-stock（另一个仓库），标定脚本只读。

## 7. 待裁定

1. T5 做不做。推荐做（放批 C）；不做的话并行批内的表外新词仍靠聊天回传。
2. glossary 是否加两列。推荐加；替代方案是只用词组条目 + 最长匹配吸收，但吸收是全有或全无，词组也列不全。
3. N=3、r=0.5 两个初值。
4. SKILL.md 超门的压缩是否单独先做一笔。

## 8. 附：旁观察（未追查）

- commerce-agents 已交付稿 chunk 02：keep-list 条目 `IDs` 原文 6 次、译文 0 次（按现行 keep-list 判应 FAIL），交付仍为 PASS——原因未查（可能 waiver，或交付后 keep-list 改过）。
