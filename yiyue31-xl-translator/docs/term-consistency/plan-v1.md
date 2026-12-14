# xl-translator 术语一致性（专名 + 文档专有义项）— 实施计划 v1

> 状态：v0 经 G3 三角色评审（架构 / 工程师 / QA，均"有条件通过"）后修订。日期 2026-12-08。未改任何仓库运行时文件（本目录仅收计划、评审记录与取证脚本）。v0 = plan-v0.md；取证脚本在 measure/。入口与续跑动作见 HANDOFF.md。同日按交接文档评审补注三处：T1 终检失败的写法、T7 的同 chunk 重复、投影体积的限定词。
> 2026-12-13 清理注：下文提到的 `plan-v0.md`、`review-G3.md`、`measure/` 下的一次性取证脚本与旧版交接文档已从工作区删除（git 历史里在 `ab19366` 及之前）；评审的取舍已并入 §9，结论不受影响。批 A 已于 2026-12-13 收官（tag `yiyue31-xl-translator/v0.5.0`），执行、偏离与裁定见 `HANDOFF.md`。
> 问题：长文章里的专有名词、以及"在当前文档里有特殊含义"的名词，译法与解释能否全文一致。

## 0. 结论

**部分具备**。表内术语（glossary）与表内专名（keep-list）有硬门，但门的强度是"至少出现一次"，且可被标题双语锚行凑数；没进表的词零保护；"一词在本文另有一义"写在术语表里却不会传给译者和审校者。

## 1. 现状（已具备）

| 环节 | 机制 | 位置 |
|---|---|---|
| Step 2 译前分析 | `glossary-<title>.md`（`\| English term \| Translation \| Context \|`，一条一译）+ `keep-list-<title>.json`（keep / properNouns / abbreviations / scoped）+ 评审 subagent | SKILL.md Step 2、references/analysis.md |
| Step 3 投影 | glossary × chunk 原文按词面匹配（最长匹配吸收）→ `handoff/projection-chunk-<NN>.md`；只读前两列 | scripts/handoff.mjs:38、:69 |
| Step 5 兑现判 | R8-c：既定译名或别名在译文出现 ≥1 次即过；keep-list：译文完全不含才违规 | scripts/verify-mech.mjs:541、:187 |
| Step 8 清单 | ① 表内纯中文条目裸英文残留；④ 标题译法一致 | scripts/consistency.mjs:32、:104 |
| Step 9 冷读 | 语义层找跨章不一致 | references/cold-reader.md |
| Step 10 终检 | 投影按现行 glossary 对全部 chunk 重推导 | scripts/final-gate.mjs:350-374 |
| 裁定台账 | 括注逐条落盘；终检逐 chunk 按集合对账 | scripts/final-gate.mjs:471-496 |

## 2. 缺口与证据

度量：只读脚本 measure.mjs，跑在 refined-stock 的 5 个已交付运行上（State-of-AI 13 chunk/190KB；AI-Native-SDLC 5/64KB；weight-space 5/64KB；code-review 4/41KB；commerce-agents 3/40KB）。★ = v1 据评审修订。

| # | 缺口 | 证据 |
|---|---|---|
| G1 | 入表靠 Step 2 一次性 LLM 抽取，没有机械候选集做分母 | 机械候选（频次 ≥3）231 个，61 个不在 glossary ∪ keep-list；其中约 36 个是月份地名、7 个是噪声、约 12 个是真空档（Zuckerberg、DNA、PPO、SaaS、Wren、CNN、SQL、YAM、Pentagon、California、Europe、American）。★ 两字母全大写词不在候选类里：State-of-AI 的 `EU` 原文 11 次、译文正文保留 3 次 |
| G2 | 表外专名零检查 | 已交付稿真实不一致：State-of-AI chunk 13 同一句 `Altman、Hassabis 与 Musk` 保留英文、`扎克伯格` 译中文；keep-list 无 Zuckerberg |
| G3 | 义项写在 Context 列，但不进投影 | ★ 危害无实证（未发现因此产生的译错）；真实表 3/5 已在 Context 写义项（State-of-AI glossary:13、SDLC glossary:28/33/42），译者与审校者看不到 |
| G4 | "≥1 次即过"的两处计量漏洞 | ★ 改写。(a) 出现次数可被标题双语锚行凑数：commerce-agents keep 条目 `IDs` 原文 6 次，正文全写 `ID`，靠锚行那一次放行；(b) 清单 ① 把首现括注 `智能体（agent）` 算作裸英文残留。低兑现的 13 条逐条看原文，全是正确的按语境变译，真阳性 0 |
| G5 | 译者自定新词靠聊天回传；术语表变更后已翻 chunk 无提示 | ★ 终检本就按现行术语表对全部 chunk 重推导（final-gate.mjs:366），缺口是晚、且只查"完全缺失"；回传清单断会话即丢；status.mjs:559 只跟译文 sha |
| G6 | 作者显式界定的术语无识别与锚定 | ★ 危害无实证：9 个定义句模式在这 5 篇上几乎零命中，`call(s)` 75 次全是 model calls 之类噪声 |
| G7 | 首现括注"全文唯一"靠串行流程维持，终检不查重复 | ★ 串行下已在漏：5 个运行台账里跨 chunk 重复保留 8 处——3 处真术语（AI-first ×2、GPT-5.5 ×2、Reasoning ×4），5 处 URL 引用括注。并行裁定后同批互相不可见，只会更多 |

## 3. 设计 v1

原则：机械给分母、做聚合、判字面；语义判断归 subagent；主上下文 O(1)；只对确定性结论设硬判。

落点：新模块 `scripts/termbase.mjs`——只依赖 node 内建、只导出纯函数（防与 status.mjs 成环）。glossary 解析、候选提取、落位判定、括注聚合（parseLedger 自 final-gate.mjs:91 迁入）、回传台账解析都在这里；handoff / verify-mech / consistency / final-gate / status 只 import。consistency.mjs:211 的另一份 parseGlossary 退役。细则件 `references/terminology.md`。

### 批 A：机械议程（T1 + T6 + T7 + 两条计量修正）

**T1 候选集做分母**
- 候选三类：鸟形词 / 全大写缩写（≥2 字母）/ 句中大写词。跳过围栏、行内代码、URL、ATX 标题行、行首与句首；停用表含月份及缩写、星期、常见国名族名。
- 产物 `termbase/candidates-<title>.md`（机器件，无时间戳）：候选 | 频次 | 首现 chunk | 类别。
- 落位三选一：glossary 行 / keep-list 条目 / keep-list 新增 `ignored: [{term, reason}]`（理由非空）。
- 落位匹配：整词、大小写不敏感；仅 glossary.en 取单复数变体；不与 keep-list 做子串包含（候选 GPT 不因 keep 条目 GPT-5 算落位）。只在 `scoped` 里出现、不在三列表的键 = 落位 + WARN（那是死条目）。
- 关卡（硬判）：频次 ≥3 的候选零未落位。`termbase.mjs <workdir> --verb coverage` 非零退出并列清单；终检从原文重推导同判。
- 终检失败的写法：`push("global", "<独立 check 名>", …)`。final-gate 的 scope 只有 `global` 和 chunk 号两种（final-gate.mjs:313），没有"参数类"这个值；与"全局作废重走"的区分靠 check 名和动作文案（"补落位后重跑终检，不作废翻译成果"，同 keep-list 解析失败的先例 final-gate.mjs:336）。它会计入"连续 FAIL ≥3 → PENDING-USER"（final-gate.mjs:621-633 数事件流末尾的连续失败，参数类不豁免）。
- 另一条 WARN：不同英文条目译名相同（多源一译）。

**T7 首现括注唯一性**
- 归属 = 最小编号 chunk（首现处保留）；违规方 = 大编号 chunk，文案注"首现 cNN"。
- 比对键 = 译文括注全串，单复数归一（«agent» / «Agents» 同判）；URL 类括注豁免；精选表条目豁免。
- 前移：status 在每个裁定批后派生"重复保留 → 非归属 chunk 回 Step 4"；终检保留硬判。只放终检是最贵的暴露点（冻结窗后删一处括注要走 fixer → delta 重审 → 冷读刷新 → pm-review 重生成）。
- 同一括注在同一 chunk 内保留两次也算重复（AI-Native-SDLC chunk 03 实有 2 处：frontmatter 等），一并判，违规方是该 chunk 内的非首处；现有集合对账看不见它。

**keep-list 出现判定修正**
- 剔除标题双语锚行后再判"译文是否保留"；译文侧按单复数变体匹配（`ID` 满足 `IDs`）。
- 只剥锚行，不剥代码与 URL——keep-list 条目本来就住在那里。
- 挂新 check 名，不动与 translator 的 fork 对照契约（verify-mech.test.mjs:63）。

**T6 Step 8 清单**
- ① 计数前剥 `中文（English）` 括注对；加"原文 n / 译 m"两列（n、m 同口径：整词、单复数、剔锚行、剔更长条目）。全部 WARN，不设 FAIL（原 T4 并入此）。
- ⑧ 处置混用清单：对象 = 不在 glossary / keep 的候选（含 ignored），频次 ≥2；判定前剥括注对与锚行。先量频次 2 带的噪声，再决定是否保留本项。

### 批 B：义项下发 + 回传落盘（T2′ + T5′ + T3 观测）

**T2′ 义项随投影下发**
- 不加列。renderProjection 把非空 Context 渲成条目下的一行 `# 语境：…`（设截断上限）；投影解析器本就忽略 `#` 行（verify-mech.mjs:395），无 Context 的条目投影字节不变。
- analysis.md 写明：多义词入表，Context 写本文义项与不适用的搭配；固定搭配另立词组条目，走既有最长匹配吸收。
- 投影体积与审校包预算按实数夹具重测。sizes 档 3b 现按写死的 1,400B 估；实测 5 个运行 30 件合计均值 1,182B，但术语表大的文档会超——AI-Native-SDLC 均值 1,904B、峰值 2,310B，commerce-agents 均值 1,867B、峰值 2,064B。

**T5′ 回传落盘（瘦身）**
- 译者只把**表外**自裁定术语写成 `termbase/return-chunk-<NN>.md`（`English :: 本 chunk 译法`，与投影同解析法）；不再逐条确认投影条目（与 R8-c 重复）。
- 脚本聚合两张清单：未归并（每条终态须为 入表 或 ignored 带理由，终检硬判清零）、跨 chunk 一词多译。
- verify-results 记录加 `glossarySha`；status 对"术语表变更后未复检的已翻 chunk"出 WARN + 动作提示，不回退阶段；不升 schema 版本（升了会拒收在途目录）。
- 裁定后的替换由主 agent 手改 + 复检，没有替换脚本——文档如实写。

**T3 观测（不设关卡、不写验收）**
- 候选改为"线索词 + 引号 / 斜体 / 加粗 / 行内代码标记的词"，或与 T1 候选取交集；只出清单 + WARN。
- 摘录核对查全文而非该 chunk（原文变更 re-keying 后按 chunk 查会假 FAIL）。
- 量出真实语料召回后再决定去向。

**取消**：T4 的 FAIL 档与 r 标定；glossary 加"义项 / 排除搭配"两列；原批 C。

## 4. 分批

| 批 | 内容 | 解决 | 门槛 |
|---|---|---|---|
| A | T1 + T7 + keep-list 锚行修正 + T6 | G1 G2 G4 G7 | 为 SKILL.md 腾出字节（见 §7 首条） |
| B | T2′ + T5′ + T3 观测 | G3 G5 G6 | A（共用候选集、ignored、termbase.mjs） |

每批：新会话实现 → run.sh 串行全绿、基线只增不减 → 独立会话评估 → WORKLOG 条目；版本号是否递增由用户定（0.4.0 自 S2 起一直没动）。

## 5. 验收判据（批 A）

| # | 判据 | 正反例 |
|---|---|---|
| V1 | 候选提取：固定小夹具输出逐字节等于钉死串（非空内容神谕）；围栏 / 行内代码 / URL 内的词、ATX 标题行、行首词不入候选；两字母全大写词入候选 | 钉死串比对 |
| V2 | 覆盖关卡：频次 ≥3 未落位 → exit 1 列清单；全落位 → exit 0；频次恰 3 入关、频次 2 不入 | 删 keep-list 某专名 → 1；补回 → 0 |
| V3 | 落位匹配：Zuckerberg 对 ignored zuckerberg 落位；GPT 不因 GPT-5 落位；ignored 空理由 → exit 1；非候选的 ignored → WARN；scoped-only 键 → 落位 + WARN | 五例 |
| V4 | 终检零信任：删件 / 删行 / 加假候选，结论不变；check 名、scope=`global`、动作文案钉死 | 三例 |
| V5 | 括注重复：c03、c07 都保留 «agent» → 违规方 c07、文案含"首现 c03"；«agent» / «Agents» 同判；URL 括注与精选表条目 PASS | 四例 |
| V6 | keep-list 锚行修正：条目只出现在锚行 → FAIL；正文 `ID` 满足 `IDs` | 两例 |
| V7 | Step 8 清单：现有夹具（无 chunks/）仍 exit 0、termFlags 不变、n 列为"—"；括注对不计入 ① | 两例 |
| V8 | 基线：run.sh 串行全绿；247 只增不减（运行时计数；交接提交 fb123f0 的干净检出实测 247/247）；SKILL.md ≤20,000B；references 单件 ≤6,000B；新判据登记 test/README | — |

与 review-G3.md §三.4"批 A 必补用例"的对照（那份清单按 v0 的判据编号写，有两处已被 v1 改掉，以本表为准）：第 1 条 → V1；第 2、3、4 条 → V2、V3；第 5 条 → V4（scope=global 是对的）；第 6 条 → V5；第 7 条 → V7；第 8 条 → V6。第 2 条的"频次 2 进 ⑧ 清单"与第 8 条的"批 C"已随 v1 作废。第 4 条里"同一词既在 keep-list 又在 glossary 且译名不是英文 → WARN"一例本表没收，实现时补进 V3。

## 6. 基线影响（既有断言被改变，而非新增）

| 位置 | 变化 |
|---|---|
| consistency.mjs:211 parseGlossary → consistency.test.mjs:36-43 | 退役后 [KEEP] 条目处理口径变化 |
| verify-mech.test.mjs:63 INHERITED（fork 对照契约） | keep-list 锚行修正挂新 check 名，保持对照不变 |
| handoff.mjs:42 表头识别 | 改结构化识别（首个分隔行之前的一行）；3/5 真实表头是 `English`，现解析器产出幻影条目 `English :: Translation`（未进落盘投影，潜在假 FAIL） |
| sizes.test.mjs:162 投影附件预算 | 常量 1,400B 改实数（随批 B） |
| SKILL.md:21-22 封闭集、test/README GR5"11 个 CLI" | 12→13；无测试校验，需人工对账 |

## 7. 约束

- SKILL.md 的字节：原机工作区是 20,335B，超 20,000B 硬门（sizes.test.mjs 档 1 在原机实跑红；未提交的并发条目 +441B 所致）；换机后的干净检出是 19,894B，在门内。两种口径下批 A 都要腾位——封闭集逐件枚举，加两件至少 +30B，再加指针。并发条目落地后的压缩目标 ≤19,925B。口径说明见 HANDOFF.md §0.1（写的是旧版 §7.1 的内容，节号对照见其 §13）。
- translate-prompt.md 已 5,515B（上限 6,000B）：译者只读它，回传台账格式与 `# 语境：` 说明必须写进去，先腾位。
- 低内存：测试串行；实现与评估分会话。
- 不做向后兼容，不回填已交付目录。

## 8. 待裁定

1. 括注唯一性的口径：全文一次（现规则），还是按章首现。已交付的 weight-space 稿里 Reasoning 在 4 个 chunk 各注一次，按现规则算违规；T7 设硬判前须先定。
2. T5′ 瘦身版做不做。
3. 候选频次门槛 N=3。
4. SKILL.md 压缩是否单独先做一笔。
5. 评审新发现的六条既有问题（§10）是否登记 backlog。（原第 5 项"计划与评审记录是否落进仓库 docs"已办：即本目录，入口 HANDOFF.md。）

## 9. 评审记录（2026-12-08，三角色并行、互不知晓）

| 角色 | 判定 | 主要发现 |
|---|---|---|
| 架构 | 有条件通过 | T4 硬判无实证（13 条真阳性 0）；T7 会误杀已交付稿且落点太晚；加两列非最小；T5 过重 |
| 工程师 | 有条件通过 | terms.mjs 会成环；m 计数口径不稳；两字母全大写漏；T3 零召回；terms-stale 无锚 |
| QA | 有条件通过 | V9 方向反；落位匹配语义未定；T6 无判据且改输入面；基线影响漏三处 |

取舍：以上各条全部采纳，除三处——
- QA 建议 m 计数同时剥行内代码与 URL：对 keep-list 条目不适用，只剥锚行。
- 工程师位称 US / UK 是混用高发区（译文保留 9 / 1）：那 9 / 1 次在标题锚行里，剥锚行后正文为 0 / 0；只有 EU 是真混用。两字母词照样入候选。
- 架构位建议 ⑧ 先量再定：采纳，故 ⑧ 标注"先量噪声再决定是否保留"。

三位均独立复现了 231/61、366/13、Zuckerberg 实例与 sizes 档 1 红。

## 10. 评审新发现的既有问题（不在本计划内）

1. keep-list 的 `scoped` 键若不在三列表里就是死条目，从不被检查（verify-mech.mjs:189 只遍历三列表）。State-of-AI 六键五死，AI-Native-SDLC 一键死。
2. glossary 表头靠字面 `English term` 识别，3/5 真实表头为 `English`，解析器产幻影条目。
3. sizes 档 3b 的投影附件预算是写死的常量 1,400B；AI-Native-SDLC 的真实投影均值 1,904B、峰值 2,310B 已超它，而测试无感（5 个运行合计均值 1,182B 未超）。
4. consistency ① 把首现括注算作裸英文残留。
5. 并发改动的两个副作用：串行增强段在同批并行时缺省（handoff.mjs:125）；"全文已裁定保留术语集"同批不可见（T7 前移即其兜底）。
6. keep-list `scoped` 按 chunk 号定位，原文变更 re-keying 后失配。
