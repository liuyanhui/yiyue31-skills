# HANDOFF — xl-translator 术语一致性改进（规划阶段交接）

> 交接文档：支持**换机**（一切以远端 git 为准）与**冷启动**（新会话零上下文可继续）。
> 写于 2026-12-08，Ubuntu 云服务器：初版 fb123f0；同日按两份评审修订（冷启动模拟 / 换机事实核对，记录在 review-handoff.md）——补第六项裁定、纠正一句不实断言、写明终检失败半径的写法、把基线换成实测数；同日 TC-A-00 完成后新增 §0.1。2026-12-09：TC-A-01 至 TC-A-03 完成后，TC-A-04（标定）未过门，§0.1 顶部改为停点。2026-12-11：TC-A-06、07 完成，TC-A-11 做到第二段中途按用户指示停在检查点，§0.1 顶部改为检查点。2026-12-12：TC-A-11 完成并提交（过门），§0.1 顶部改为现状——下一步 TC-A-05，开工前待用户确认小写佐证。
> **冷启动读法**：先读 §0.1（最新状态）；§6 是坑；其余各节是规划阶段的记录。要细节再读 plan-v1.md 与 execution-plan-TC-A.md。

## 0.1 最新状态（2026-12-12：TC-A-11 完成，下一步 TC-A-05）——与其余各节冲突时以本节为准

**2026-12-12 现状（冷启动先读这段）**

- **已提交**：TC-A-01 / 02 / 03（aec7966 / 0adacd9 / 7451b6b）、TC-A-04 标定记录（2e3378e，未过门）、TC-A-06 括注重复（4a383c1）、TC-A-07 keep-list 正文保留（4fbf921）、**TC-A-11 候选单元改造与重标（be4d462，过门）**。
- **TC-A-11 的结果**：候选单元改成"名字跨度"（`Claude Code`、`GPT-5.5`、`Evo 1` 整串成候选，碎片不再是候选），落位加"语境内的词级包含"（候选的每一处出现都落在某条已登记多词条目之内才落位——单独使用的 `Google` 不因 `Google DeepMind` 落位），抽取加"小写佐证"（字母词在同一语料里也以小写出现则淘汰）。噪声占比由 59.3% / 54.5% 降到 **4.2% / 3.2%**，频次 ≥3 未落位由 123 条降到 31 条（真空档 25、已登记异形 5、噪声 1）。规格修订稿、各轮数字、既有真空档的逐条去向、小写佐证的逐条边际效果都在 `docs/term-consistency/calibration-TC-A-11.md`（先读 §1、§5、§6、§8）。执行计划 §3 的 S2 / S3 / S6 已更新（S3 / S6 的初稿折叠保留）。随本卡并入：glossary 无分隔行时的表头判定收紧为整格（裁定 #9）。
- **下一步是 TC-A-05（终检接入候选覆盖），但开工前要用户确认一件事**：小写佐证是裁定 #7 之外新增的机制，没有它过不了门（对照变体 36.6%）；代价是"首字母大写的普通词被文档当专名"不再进候选（夹具的 `Memory`、`Session`、`Tier`；真实运行的 ≥3 带一条没少）。用户确认之前不进 TC-A-05。
- **其它待用户定**：执行计划 §10 #13（括注重复要不要豁免文件路径与裸域名——TC-A-09 写豁免规则前要定）、#14（keep-list 正文保留对"条目只出现在原文标题行"算不算违规）。之后的顺序：TC-A-05 → 08（⑧ 不接入，只做 ① 的两件事）→ 09 → 10。
- **环境**：本机 API 有 5 小时用量上限，长任务 subagent 已被打断四次。派长任务时要求落磁盘检查点；主会话上下文已经很长，每轮开销大——**剩下的卡建议在新会话里做**，读本节与执行计划的任务卡即可冷启动。
- **重跑标定**：`node docs/term-consistency/measure/calibration.mjs`（只读；按当前 `scripts/termbase.mjs` 的规则）。复现旧轮次用 `--termbase` 指到旧模块（各变体的原型在 `docs/term-consistency/tca11-scratch-2026-12-11.tgz`，原件在 `/tmp/tca11`，易失）。
- **工作区**：干净（只有未提交的执行计划和 `probe/truth/*.json` 残留）。提交只按文件路径 add，执行计划不提交。

**此前的检查点（2026-12-11；已被上面取代，仅作记录）**

- **已提交**：TC-A-01 / 02 / 03（aec7966 / 0adacd9 / 7451b6b）、TC-A-04 标定记录（2e3378e，未过门）、TC-A-06 括注重复（4a383c1）、TC-A-07 keep-list 正文保留（4fbf921）。用户 2026-12-09 的追加裁定见执行计划 §1.4：候选规则改为"多词候选 + 词级包含"，重新标定过 30% 才进 TC-A-05；等待期间先做 TC-A-06、07（已做完）。
- **TC-A-11（候选单元改造与重标）做到第二段中途，未提交**。第一段已过门——三个机制：名字跨度作候选单元、语境内的词级包含、小写佐证。频次 ≥3 的未落位从 123 条降到 31 条（真空档 25、已登记异形 5、噪声 1）；噪声占比 5 运行 1/24 = 4.2%、加夹具 1/31 = 3.2%（门槛 30%）。对照：不含量小写佐证的变体是 14/39 = 35.9%（5 运行），过不了。标签 6 轮在 `measure/calibration-TC-A-11.labels.json`。**这些是实现者记录的数字**：主会话只做过一项核对——用工作区代码跑 `calibration.mjs --labels`，"当前代码数字表与第 5 轮一致"；没有独立复算，没有核看分类与既有真空档的去向。
- **停在哪**：`scripts/termbase.mjs` 已移植终稿规则；`scripts/test/unit/termbase.test.mjs` 只改了一部分，**现在 54 个用例里 2 个红**（TA2-3、TA2-12），三个机制的具名用例还没补；`measure/calibration.mjs` 为支持多词候选做了扩展；标定文档 `calibration-TC-A-11.md`、模板、规格修订稿都还没写。
- **工作区就是中断现场，未提交**：`M scripts/termbase.mjs`、`M scripts/test/unit/termbase.test.mjs`、`M docs/term-consistency/measure/calibration.mjs`。同一份改动留了补丁 `docs/term-consistency/tca11-wip-2026-12-11.patch`（对 HEAD 可干净应用，已验证）；原型、各变体与草稿笔记打包在 `docs/term-consistency/tca11-scratch-2026-12-11.tgz`（原件在 `/tmp/tca11`，易失；解包后 `final/` 是终稿原型，`scratch.md` 是实现者的笔记）。
- **恢复**：新会话读执行计划的任务卡 TC-A-11 与本节，接着做第二段剩下的：补完 `termbase.test.mjs` → 写规格修订稿与标定文档（内容清单见任务卡）→ 主会话复核（独立复算两个变体的数字、核看 31 条分类与既有真空档的去向）→ 提交。若工作区已被清掉，先 `git apply docs/term-consistency/tca11-wip-2026-12-11.patch`。若想先回到干净的树：`git checkout -- scripts/termbase.mjs scripts/test/unit/termbase.test.mjs docs/term-consistency/measure/calibration.mjs`（HEAD 是绿的）。
- **进 TC-A-05 之前要用户确认的取舍**：小写佐证是裁定 #7 之外新增的机制。没有它过不了门；有了它，夹具里 `Memory`、`Tier` 这类"首字母大写的普通词被文档当专名"不再进候选。边际效果的逐条清单待第二段的文档给出，TC-A-05 在用户确认前不进。
- **其它待用户定**：执行计划 §10 #13（括注重复要不要豁免文件路径与裸域名）、#14（keep-list 正文保留对"条目只出现在原文标题行"算不算违规）。
- **已裁定、待实施**：glossary 无分隔行分支的表头判定收紧为整格相等（执行计划 §1.4 #9，用户 2026-12-11 同意）——并入 TC-A-11 收尾一起改；现状仍是按规格字面实现。
- **重跑标定**：`node docs/term-consistency/measure/calibration.mjs`（只读；用法见文件头与 `calibration-TC-A.md` §2.3）。注意工作区的规则已是 TC-A-11 终稿，旧的 TC-A-04 标签文件要用 `--termbase` 指到旧模块才能复现。

**此前的停点（2026-12-09；与上面冲突的地方以上面为准）**

- **进度**：TC-A-01 / 02 / 03 已完成并提交——aec7966（`scripts/termbase.mjs` 地基：四个解析函数迁入并原处再导出）、0adacd9（候选提取与候选件 `--verb candidates`）、7451b6b（落位判定与覆盖关卡 `--verb coverage`，只读）；TC-A-04 的记录提交 2e3378e。
- **TC-A-04 未过门，批 A 停在这里等用户裁定**：标定调了两轮，频次 ≥3 未落位候选里的噪声占比仍是 59.3%（5 运行）/ 54.5%（加夹具），门槛 30%。噪声是结构性的——候选是单个词、落位是整串相等，多词专名只能以碎片出现（终稿噪声的 79% 是 `Code` ← Claude Code 这一类）。结论、数据与三种后续做法在 `docs/term-consistency/calibration-TC-A.md`（先读 §1、§6、§10.2）。
- **不要进 TC-A-05**（终检硬判），也不要在没有裁定的情况下继续往下做。TC-A-06（括注重复）与 TC-A-07（keep-list 正文保留）只依赖 TC-A-01，可以先做，顺序由用户定。
- **顺带得到的结论**：⑧（处置混用清单）真混用占比 2.3%，本批不接入；N=3 维持；规则终稿三处改动（medial 位置规则改白名单、词尾边界含拉丁扩展字母、停用表 73 → 256）已随 TC-A-04 提交，测试全绿。
- **待用户裁定的两件事**：执行计划 §10 #4（glossary 无分隔行时表头正则未锚定，含 "term" 字样的首行条目会被丢）与 §10 #7（本停点）。其余偏离与解读见 §10 #1–#11。
- **重跑标定**：`node docs/term-consistency/measure/calibration.mjs`（只读；用法见文件头与标定文档 §2.3）。

**此前的状态（2026-12-08，仍然有效的部分）**

- **裁定已定**：六项按主 agent 建议采用（用户授权"按照你的建议"），见 `execution-plan-TC-A.md` §1.1。§3 不必再问。
- **执行计划**：`docs/term-consistency/execution-plan-TC-A.md`——11 张任务卡，已过"冷启动可执行性检查"并修订（记录在该文件 §12）。**按用户指示暂未提交**：实现提交时按文件路径 add，不要整目录 add。
- **TC-A-00 已完成**：master 已快进并含交接提交；本机 595 行已分三笔提交（908803d / 8b43bf5 / eb38632）；SKILL.md 压缩到 19,899B，sizes 档 1 转绿；完整 run.sh 247/247。
- **下一步**：以本节顶部的 2026-12-09 停点为准——TC-A-04 未过门，等用户裁定后再继续。（原计划"从 TC-A-01 顺序做到 TC-A-10"在 TC-A-04 中止。）
- **换机**：§7.0 与 §7.1 已过时——master 与 origin/master 一致；本机未入库的只剩 `probe/truth/*.json` 四个未跟踪残留和上面那份未提交的执行计划。
- **TC-A-10 之后**：另开会话做独立评估（执行计划 §11），通过之前不进批 B。


## 0. 三十秒版（初版口径，现状见 §0.1）

- **这项工作**：给 yiyue31-xl-translator 补"长文章里专有名词 + 文档专有义项"的全文一致性保证。
- **现在在哪**：评估、计划、三角色评审三项完成，计划定稿为 v1（7 项、两批）。**实现一行没写**——skill 运行时文件（SKILL.md、scripts/、references/）零改动，本目录只收文档、评审记录和取证脚本。
- **下一步**：先向用户要 §3 的六项裁定，再按 §4 开工批 A。
- **别做**：没拿到裁定不要动 SKILL.md 与 scripts/；不要把 plan-v0 当现行计划；§9 列为"亲手核过"的事实不必重核；不要在 refined-stock 的真实运行目录里跑任何会写文件的命令（§6）。

## 1. 用户原话与解读

用户按序给了指令（2026-12-07/08）：

1. "是否具备长文章中的专有名词，或者在当前文档中有特殊含义名词的一致性解释？如果没有，如何实现？先列出计划。"
2. "如果没有并且列出计划后，启用多角色评审。"
3. "完成handoff，支持换机+冷启动，然后push到服务器"
4. "用subagent评审一下交接文档"

"一致性解释"按"译法与首现括注解释全文一致"理解，用户未另作说明。

## 2. 已完成

| 步骤 | 产物 | 结论 |
|---|---|---|
| 能力评估 | plan-v1.md §0–§2 | **部分具备**：表内术语有硬门，但只查"至少出现一次"且可被标题锚行凑数；表外零检查；义项写在术语表里却不传给译者 |
| 计划 v0 | plan-v0.md | 7 项（T1–T7）、3 批 |
| G3 三角色评审 | review-G3.md | 架构 / 工程师 / QA 均"有条件通过"，0 blocker |
| 计划 v1 | plan-v1.md | 7 项、2 批：批 A 四项（T1、T7、keep-list 锚行修正、T6），批 B 三项（T2′、T5′、T3 观测）。砍掉 T4 硬判档与"术语表加两列" |
| 交接文档评审 | review-handoff.md | 冷启动 = 勉强能，换机 = 有缺口，0 blocker；已按评审修订（§10） |

支撑计划的三个最硬的实证（均亲手核过）：

- State-of-AI 已交付稿 chunk 13 同一句里，`Altman、Hassabis 与 Musk` 保留英文，`扎克伯格` 译成中文；keep-list 没收 Zuckerberg。
- 5 个已交付运行的裁定台账里，同一括注跨 chunk 重复保留 8 处，其中 3 处是真术语（AI-first、GPT-5.5、Reasoning ×4）。另有 2 处是同一 chunk 内各保留两次，现有集合对账同样看不见，已并入 T7 的范围。
- keep-list 的"已保留"可被标题双语锚行凑数：commerce-agents 的 `IDs` 正文全写 `ID`，靠锚行那一次放行。

## 3. 待用户裁定（已按建议采用，见 §0.1）

开工前必须先问。用户若开场只说"继续"，先把这六项摆出来，不要替用户选。

| # | 待裁定 | 我的推荐 | 不定的后果 |
|---|---|---|---|
| 1 | 首现括注唯一性的口径：全文一次（现规则，adjudicate-prompt.md:18），还是按章首现 | 先维持全文一次；长书是否放宽由用户定 | T7 是硬判，口径不定就不能设。按现规则，已交付稿有 2 个运行会被判违规 |
| 2 | T5′（译者回传落盘，瘦身版）做不做 | 做，放批 B | 不做则并行批内的表外新词仍靠聊天回传 |
| 3 | 候选频次门槛 N=3 | 3 | 决定覆盖关卡的分母 |
| 4 | SKILL.md 压缩是否单独先做一笔 | 随批 A 开工前做 | 批 A 在 SKILL.md 上净增 70B 以上；干净检出只剩 106B 余量，不压缩过不了 20,000B 门 |
| 5 | 评审新发现的六条既有问题（plan-v1.md §10）是否登记 backlog | 登记；scoped 死条目与表头幻影条目可随批 A 顺手修 | 不登记会丢 |
| 6 | 本机未提交的 595 行改动（§7.1）归宿：在原机正式提交 / 换机后应用补丁 / 丢弃 | 在原机正式提交——那是三块独立成果，不该只活在补丁里；来不及就带补丁走 | 第 4 项的压缩没有基准；补丁会随时间过期 |

## 4. 下一步（按序）（已被 §0.1 与执行计划取代）

0. 拿到 §3 六项裁定，把结论追记进 plan-v1.md §8。
1. 按 §3 第 6 项处置本机未提交改动（§7.1）。批 A 的 SKILL.md 压缩以它的最终形态为准。
2. 实现批 A。这是编程任务：单 Generator subagent 串行，测试串行。文件级清单见 §5，验收判据见 plan-v1.md §5（V1–V8），基线影响见 plan-v1.md §6。
3. `bash scripts/test/run.sh` 全绿，基线只增不减。基线已实测（§6）。新判据登记 scripts/test/README.md。
4. 独立会话评估 → docs/WORKLOG.md 批次条目。版本号是否递增由用户定（0.4.0 自 S2 起一直没动）。
5. 批 B（T2′ + T5′ + T3 观测）开工前，先在 5 个真实运行上量三组数：投影加 `# 语境：` 行后的体积、处置混用清单在频次 2 带的噪声、定义句候选的真实召回。

## 5. 改哪里（批 A 文件级清单）

| 文件 | 改动 |
|---|---|
| `scripts/termbase.mjs`（新，封闭集 12→13） | 叶子模块，只依赖 node 内建：glossary 解析（表头改结构化识别）、候选提取、落位判定、括注聚合；CLI `--verb coverage` |
| `scripts/handoff.mjs` | parseGlossary 改为自 termbase 再导出 |
| `scripts/verify-mech.mjs` | keep-list 出现判定剔标题双语锚行 + 单复数变体，挂新 check 名 |
| `scripts/consistency.mjs` | ① 计数前剥括注对、加"原文 / 译文次数"两列；⑧ 处置混用清单；自带的 parseGlossary 退役 |
| `scripts/final-gate.mjs` | 覆盖关卡零信任重推导，失败写成 scope=`global` 加独立 check 名（写法见 §6）；T7 硬判；parseLedger 改 import |
| `scripts/status.mjs` | 每个裁定批后派生"重复保留 → 非归属 chunk 回 Step 4" |
| `scripts/import-draft.mjs` | BOUNDARY 加 `termbase/` |
| `SKILL.md` | 封闭集计数、Step 2 关卡一条、指针；净增须压缩支付 |
| `references/analysis.md`、`references/adjudicate-prompt.md`、新 `references/terminology.md`（15→16） | 落位三选一与 ignored；并行批内重复由 status 与终检兜底；细则 |
| `scripts/test/` | 新 `unit/termbase.test.mjs`；各脚本正反用例；README 判据登记 |

review-G3.md §三.4 的"批 A 必补用例"是按 v0 的判据编号写的，与 plan-v1 §5 的 V1–V8 不一一对应，有两处已被 v1 改掉——对照表在 plan-v1 §5 末尾，以 v1 为准。

## 6. 必须知道的不变量与坑

- **工作规则的来源**：本会话遵守 ~/.claude/CLAUDE.md（测试串行、非测试任务 subagent ≤2~3 并行、低内存）与两处项目 CLAUDE.md（不做向后兼容、给 AI 的指令保留 why、不讨好）。换机后这些文件若不在，照本条执行。
- **测试与基线**：`bash scripts/test/run.sh` 严格串行。基线 247 已实测——交接提交 fb123f0 的干净检出 247/247，0 失败 0 跳过。核对法：`bash scripts/test/run.sh 2>&1 | grep '^ℹ tests '`，逐文件求和。
- **sizes 档 1 在本机工作区是红的**，原因是未提交的并发条目（§7.1）；换机后的干净检出是绿的。
- **终检失败的写法**：final-gate.mjs:313 的 scope 只有 `global` 和 chunk 号两种，没有"参数类"这个值。参数类失败写成 `push("global", "<check 名>", …)`，先例是 :336 的 keep-list 解析失败；与"全局作废重走"的区分靠 check 名和动作文案。任何终检 FAIL 都计入"连续 FAIL ≥3 → PENDING-USER"（:621-633），参数类不豁免。
- **取证不得在真实运行目录里跑 CLI**：verify-mech 等 CLI 会往工作目录写 verify-results.json 和 events.jsonl。取证只 import 纯函数。初版评审时有一个评审 subagent 违反了这条，留下的改动已还原（§7.1）。
- **字节门**：SKILL.md ≤20,000B 硬门（16,000B 软目标）；references 单件 ≤6,000B，translate-prompt.md 已 5,515B。
- **封闭集**：references 15 件、scripts 12 件，SKILL.md:21-22 逐件枚举，改动要同步计数。
- **import 环**：handoff.mjs 已 import status.mjs 的 scanWorkdir，新模块不能再反向 import。
- **loadKeepList 只保留 4 个键**（verify-mech.mjs:162-181：keep / properNouns / abbreviations / scoped）。新加的 `ignored` 会被它丢掉，termbase 要自己读原始 JSON。
- **冻结格式**：投影 `English :: 中文 [| 别名]`；final-gate.mjs:368 拿落盘投影与重推导做字节比较；裁定台账行格式；审校报告头。
- **schema 版本不升**：import-draft.mjs:122 严格比较，升版会拒收在途目录。
- **fork 对照契约**：verify-mech.test.mjs:63 的 INHERITED 对照 translator 的 verify-mechanical.js。改变既有判定要挂新 check 名，别动对照项。
- **真实路径调用**：经 symlink 调用脚本会被 cli-guard 拒绝（exit 4）。
- **真实运行目录只读**：refined-stock 的 5 个已交付目录是取证底料，不改，也不在里面跑 CLI。
- **换行**：本仓库无 .gitattributes，字节门按工作区文件字节计。Windows 端若 `core.autocrlf=true`，检出即 CRLF，字节门读数会偏大，补丁也会因上下文行失配而应用失败。那边的配置未核实，开工前先 `git config core.autocrlf` 看一眼（本机未设）。

## 7. 换机

### 7.0 取回（已过时，见 §0.1）

本交接在新分支 `handoff/term-consistency`，master 未动。到另一台机器：

```
git fetch origin
git checkout handoff/term-consistency
```

若之后已合入 master，直接 `git pull`。换机协议沿用用户惯例：到任一台机器先对各仓库 `git pull`，工作成果当轮 push。

### 7.1 本机（Ubuntu 云服务器）未带走的东西（大部分已过时，见 §0.1）

交接提交只含本目录，不含以下本机状态：

| 资产 | 现状 | 处置 |
|---|---|---|
| 本仓库工作区未提交改动（7 文件，+595 / −12） | 快照 `local-wip-2026-12-08.patch`，与工作区一致；在干净的 e4bfe37 上可干净应用（已实测） | 未评审、未测试。三块：translator v3.0.6 机械校验第 7 项（verify-mechanical.js、gate.test.js 等 5 文件）；xl-translator SKILL.md 并发条目（同阶段 2-3 并行，+441B → 20,335B）；xl-translator docs/WORKLOG.md 的 P1 实战观测条目（+32 行）。归宿待用户裁定（§3 第 6 项）。换机后要应用就 `git apply`；Windows 若 autocrlf=true，加 `--ignore-whitespace`。应用后的测试结果是 246/247，只有 sizes 档 1 红 |
| 未跟踪的 `probe/truth/*.json` 4 个；gitignore 内的 `yiyue31-translator/references/terms.md`（术语种子，14KB，12-07 改过） | 前者是探针 truth 残留，后者是 translator 的运行态文件 | 都没带。5 个已交付运行目录里各有自己的 terms.md 拷贝，取证不受影响 |
| `~/.claude/skills/yiyue31-translator/`（真实目录，不是 symlink；其中 references/terms.md 只有 90B 的空表头） | 来历未查 | 没带；与本工作无关，因同名一并列出 |
| refined-stock 工作区 | 干净，与远端一致。初版评审留下的 2 个文件改动已还原 | 5 个已交付运行目录都在远端，pull 即得 |
| Claude 项目记忆 | 不跨机器 | 本次未写记忆条目（仓库已记录） |

后果：换机后 SKILL.md 是 19,894B 的干净版本，sizes 档 1 是绿的。plan-v1 里 T7 的动机之一"并行裁定同批不可见"在该状态下不成立；串行下的 3 处真重复仍成立，T7 不受影响。

### 7.2 双机路径

两台机器上两个仓库的路径对照表在 refined-stock 的 `scripts/HANDOFF.md` §0（本仓库已跟踪文件里从不收录本机 Windows 路径，沿用）。Ubuntu 云服务器上：skills 工程 `/home/claude/skills/yiyue31-skills/`，真实运行数据 `/home/claude/project/refined-stock/xl-translator/`。Windows 上 `XL_RUNS_DIR` 取 refined-stock 的 Windows 路径再加 `xl-translator`。

### 7.3 取证脚本

全部只读、一次性；不是测试，不进封闭集。入库时把写死的 skill 路径改成相对路径。本机 Node v25.5.0。

```
node measure/measure.mjs   <运行目录> <title> [full]
node measure/qa-cands.mjs  <运行目录> <title> [minFreq]
node measure/qa-t4fp.mjs   <运行目录> <title>
XL_RUNS_DIR=<refined-stock>/xl-translator node measure/verify-review.mjs
XL_RUNS_DIR=<同上> node measure/rv-probe.mjs [only]      # 其余 rv-probe*.mjs 同
```

读 `XL_RUNS_DIR` 的是 5 个：verify-review、rv-probe、rv-probe2、rv-probe3、rv-probe-glossary；默认值是本机路径，换机要设。取证对象是 `xl-translator/` 下 5 个已交付目录：State-of-AI-Report-2026、AI-Native-SDLC-playbook-r2、weight-space-programming、how-the-claude-code-team-does-code-review、commerce-agents-anatomy。那里另有 2 个未交付目录和 1 个散落文件，不在取证范围。

## 8. 决策记录（为什么是现在这样）

- **为什么上机械候选集，而不是只在 Step 8 加一个语义归并 subagent**：后者事实已存在（冷读 + 决策 subagent），State-of-AI 的 Zuckerberg 就是它漏的。缺的是一份机械议程。
- **为什么砍 T4 硬判**：13 条低兑现逐条看原文，全是正确的按语境变译；IDs 案也说明按次数硬判会误杀。次数对比只做 WARN。
- **为什么不给术语表加列**：义项本来就写在 Context 列，缺的只是不进投影。
- **为什么 T7 前移到 status**：只放终检是最贵的暴露点——冻结窗后改一处括注要走 fixer → delta 重审 → 冷读刷新 → pm-review 重生成。
- **为什么模块叫 termbase**：terms.md、term-candidates、terms/、terms.mjs 四个名字相撞，且 import-draft.mjs:65 的 `/^terms/` 规则会牵连。
- **为什么终检失败写成 scope=`global`**：代码里只有 `global` 和 chunk 号两种取值（§6）。
- **为什么带 WIP 补丁快照**：那 595 行不是本次会话的产物，是否提交由用户定；不带的话换机即丢，带了不损失任何东西。
- **为什么还原 refined-stock 的 2 个文件**：那是初版评审 subagent 违反只读约束留下的，不是用户的改动。还原前存了差异（原机 /tmp/xl-handoff-review/ 下）。
- **为什么交接提交在新分支而不是 master**：master 是默认分支，未经用户明示不直接提交。合入办法：`git checkout master && git merge --ff-only handoff/term-consistency && git push`。
- **评审意见没采纳的**：计划评审三处见 plan-v1.md §9；交接文档评审一处见 review-handoff.md 文末（"应用补丁会让 fork 对照测试变红"，实测不成立）。

## 9. 核对声明

亲手核过（本会话，工具输出在案）：

- plan-v1.md §1 现状各机制的代码位置。
- measure.mjs 在 5 个运行上的全部数字：候选 231 / 61、投影 366 / 13、keep-list 299 / 258 / 2。
- Zuckerberg、IDs、括注重复（跨 chunk 8 处 + 同 chunk 2 处）、两字母全大写、scoped 死键、表头幻影（3 / 5）。
- 交接提交 fb123f0 的干净检出：完整 run.sh 247/247；e4bfe37 + 补丁：246/247，仅 sizes 档 1 红；补丁可干净应用。
- 终检 scope 的取值、连续 FAIL 的计数方式；投影体积 5 个运行逐个均值与峰值。
- refined-stock 那 2 个文件的改动内容（一条 chunk 02 的校验记录、一行事件）及还原后的状态。

引自评审、未亲自复核：

- 定义句模式近零召回；m 计数的具体偏差（agent 9 / 17 等）；r=0.5 假阳性 3.55%；"13 条真阳性 0"（架构位逐条看）；G5 的"自裁定 14 → 入表 8"。

没做：

- 没在本机带未提交改动的工作区跑完整 run.sh（只单跑过 sizes、verify-mech 两个文件）；没核实 Windows 端 git 换行配置；没追查两套候选统计的 2 个差额（QA 位脚本数出 55，measure.mjs 数出 53）；`~/.claude/skills/yiyue31-translator/` 的来历没查。

## 10. 交接文档评审（2026-12-08）

| 评审 | 判定 | 发现 | 处置 |
|---|---|---|---|
| 冷启动模拟：零上下文的新会话只凭交接文档续跑 | 勉强能 | 3 major、4 minor、3 nit | 除一条外全采纳；"应用补丁会让 fork 对照测试变红"实测不成立 |
| 换机事实核对：文档说的与实际是否一致 | 有缺口 | 1 major、4 minor、3 nit | 全采纳，其中一条部分采纳（Windows 路径仍不写进本仓库） |

两份报告原文与逐条处置见 review-handoff.md。
