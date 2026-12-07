# HANDOFF — xl-translator 术语一致性改进（规划阶段交接）

> 交接文档：支持**换机**（一切以远端 git 为准）与**冷启动**（新会话零上下文可继续）。写于 2026-12-08，Ubuntu 云服务器。
> **冷启动读法**：只读本文；要细节再读 plan-v1.md。plan-v0.md、review-G3.md、measure/ 是存档与取证，不必通读。

## 0. 三十秒版

- **这项工作**：给 yiyue31-xl-translator 补"长文章里专有名词 + 文档专有义项"的全文一致性保证。
- **现在在哪**：评估、计划、三角色评审三项完成，计划定稿为 v1（两批）。**实现一行没写**——skill 运行时文件（SKILL.md、scripts/、references/）零改动，本目录只收文档、评审记录和取证脚本。
- **下一步**：先向用户要 §3 的五项裁定，再按 §4 开工批 A。
- **别做**：没拿到裁定不要动 SKILL.md 与 scripts/；不要把 plan-v0 当现行计划；§9 列为"亲手核过"的事实不必重核。

## 1. 用户原话与解读

用户按序给了三条指令（2026-12-07/08）：

1. "是否具备长文章中的专有名词，或者在当前文档中有特殊含义名词的一致性解释？如果没有，如何实现？先列出计划。"
2. "如果没有并且列出计划后，启用多角色评审。"
3. "完成handoff，支持换机+冷启动，然后push到服务器"

"一致性解释"按"译法与首现括注解释全文一致"理解，用户未另作说明。

## 2. 已完成

| 步骤 | 产物 | 结论 |
|---|---|---|
| 能力评估 | plan-v1.md §0–§2 | **部分具备**：表内术语有硬门，但只查"至少出现一次"且可被标题锚行凑数；表外零检查；义项写在术语表里却不传给译者 |
| 计划 v0 | plan-v0.md | 7 项（T1–T7）、3 批 |
| G3 三角色评审 | review-G3.md | 架构 / 工程师 / QA 均"有条件通过"，0 blocker |
| 计划 v1 | plan-v1.md | 6 项、2 批；砍 T4 硬判档与"术语表加两列"，T3 降为只观测 |

支撑计划的三个最硬的实证（均亲手核过）：

- State-of-AI 已交付稿 chunk 13 同一句里，`Altman、Hassabis 与 Musk` 保留英文，`扎克伯格` 译成中文；keep-list 没收 Zuckerberg。
- 5 个已交付运行的裁定台账里，同一括注跨 chunk 重复保留 8 处，其中 3 处是真术语（AI-first、GPT-5.5、Reasoning ×4）。
- keep-list 的"已保留"可被标题双语锚行凑数：commerce-agents 的 `IDs` 正文全写 `ID`，靠锚行那一次放行。

## 3. 待用户裁定

开工前必须先问。用户若开场只说"继续"，先把这五项摆出来，不要替用户选。

| # | 待裁定 | 我的推荐 | 不定的后果 |
|---|---|---|---|
| 1 | 首现括注唯一性的口径：全文一次（现规则，adjudicate-prompt.md:18），还是按章首现 | 先维持全文一次；长书是否放宽由用户定 | T7 是硬判，口径不定就不能设。按现规则，已交付稿有 2 个运行会被判违规 |
| 2 | T5′（译者回传落盘，瘦身版）做不做 | 做，放批 B | 不做则并行批内的表外新词仍靠聊天回传 |
| 3 | 候选频次门槛 N=3 | 3 | 决定覆盖关卡的分母 |
| 4 | SKILL.md 压缩是否单独先做一笔 | 随批 A 开工前做 | 批 A 在 SKILL.md 上净增 70B 以上，不压缩过不了 20,000B 门 |
| 5 | 评审新发现的六条既有问题（plan-v1.md §10）是否登记 backlog | 登记；scoped 死条目与表头幻影条目可随批 A 顺手修 | 不登记会丢 |

## 4. 下一步（按序）

0. 拿到 §3 裁定，把结论追记进 plan-v1.md §8。
1. 定 §7.1 里本机未提交改动的归宿：在原机正式提交，或换机后 `git apply` 补丁。批 A 的 SKILL.md 压缩以它的最终形态为准。
2. 实现批 A。这是编程任务：单 Generator subagent 串行，测试串行。文件级清单见 §5，验收判据见 plan-v1.md §5（V1–V8），基线影响见 plan-v1.md §6。
3. `bash scripts/test/run.sh` 全绿；基线只增不减；新判据登记 scripts/test/README.md。
4. 独立会话评估 → docs/WORKLOG.md 批次条目 → SKILL.md 版本号递增。
5. 批 B（T2′ + T5′ + T3 观测）开工前，先在 5 个真实运行上量三组数：投影加 `# 语境：` 行后的体积、处置混用清单在频次 2 带的噪声、定义句候选的真实召回。

## 5. 改哪里（批 A 文件级清单）

| 文件 | 改动 |
|---|---|
| `scripts/termbase.mjs`（新，封闭集 12→13） | 叶子模块，只依赖 node 内建：glossary 解析（表头改结构化识别）、候选提取、落位判定、括注聚合；CLI `--verb coverage` |
| `scripts/handoff.mjs` | parseGlossary 改为自 termbase 再导出 |
| `scripts/verify-mech.mjs` | keep-list 出现判定剔标题双语锚行 + 单复数变体，挂新 check 名 |
| `scripts/consistency.mjs` | ① 计数前剥括注对、加"原文 / 译文次数"两列；⑧ 处置混用清单；自带的 parseGlossary 退役 |
| `scripts/final-gate.mjs` | 覆盖关卡零信任重推导（失败半径 = 参数类）；T7 硬判；parseLedger 改 import |
| `scripts/status.mjs` | 每个裁定批后派生"重复保留 → 非归属 chunk 回 Step 4" |
| `scripts/import-draft.mjs` | BOUNDARY 加 `termbase/` |
| `SKILL.md` | 封闭集计数、Step 2 关卡一条、指针；净增须压缩支付 |
| `references/analysis.md`、`references/adjudicate-prompt.md`、新 `references/terminology.md`（15→16） | 落位三选一与 ignored；并行批内重复由 status 与终检兜底；细则 |
| `scripts/test/` | 新 `unit/termbase.test.mjs`；各脚本正反用例（review-G3.md §三.4 列了 8 条必补）；README 判据登记 |

## 6. 必须知道的不变量与坑

- **工作规则的来源**：本会话遵守 ~/.claude/CLAUDE.md（测试串行、非测试任务 subagent ≤2~3 并行、低内存）与两处项目 CLAUDE.md（不做向后兼容、给 AI 的指令保留 why、不讨好）。换机后这些文件若不在，照本条执行。
- **测试**：`bash scripts/test/run.sh` 严格串行。基线 247（WORKLOG 记载，取 HEAD e4bfe37；本次未跑全套复核）。基线要运行时计数，静态 grep 数不出来——评审与主 agent 两种数法得到 236 和 272。
- **sizes 档 1 在本机工作区是红的**，原因见 §7.1，不是代码问题。
- **字节门**：SKILL.md ≤20,000B 硬门（16,000B 软目标）；references 单件 ≤6,000B，translate-prompt.md 已 5,515B。
- **封闭集**：references 15 件、scripts 12 件，SKILL.md:21-22 逐件枚举，改动要同步计数。
- **import 环**：handoff.mjs 已 import status.mjs 的 scanWorkdir，新模块不能再反向 import。
- **冻结格式**：投影 `English :: 中文 [| 别名]`；final-gate.mjs:368 拿落盘投影与重推导做字节比较；裁定台账行格式；审校报告头。
- **schema 版本不升**：import-draft.mjs:122 严格比较，升版会拒收在途目录。
- **fork 对照契约**：verify-mech.test.mjs:63 的 INHERITED 对照 translator 的 verify-mechanical.js。改变既有判定要挂新 check 名，别动对照项。
- **真实路径调用**：经 symlink 调用脚本会被 cli-guard 拒绝（exit 4）。
- **真实运行目录只读**：refined-stock 的 5 个目录是取证底料，不改。
- **换行**：本仓库无 .gitattributes，字节门按工作区文件字节计。Windows 端若 `core.autocrlf=true`，检出即 CRLF，字节门读数会偏大。那边的配置未核实，开工前先 `git config core.autocrlf` 看一眼（本机未设）。

## 7. 换机

### 7.0 取回

本交接在新分支 `handoff/term-consistency`（基于 master e4bfe37），master 未动。到另一台机器：

```
git fetch origin
git checkout handoff/term-consistency
```

若之后已合入 master，直接 `git pull`。

### 7.1 本机（Ubuntu 云服务器）未带走的东西

交接提交只含本目录，不含以下本机状态：

| 资产 | 现状 | 处置 |
|---|---|---|
| 本仓库工作区未提交改动（7 文件，+595 / −12） | 已存快照 `local-wip-2026-12-08.patch`（67KB，与工作区一致，反向可干净应用） | 未评审、未测试。换机后需要就 `git apply`；正式做法是在原机提交。内容三块：translator v3.0.6 机械校验第 7 项（verify-mechanical.js、gate.test.js 等 5 文件）；xl-translator SKILL.md 并发条目（同阶段 2-3 并行，+441B → 20,335B，sizes 档 1 因此红）；xl-translator docs/WORKLOG.md 的 P1 实战观测条目（+32 行） |
| 未跟踪的 `probe/truth/*.json` 4 个 | 探针 truth 残留 | 未带（WORKLOG 记为待处置） |
| `/tmp/xl-term-measure/` | 本目录各文件的原件 | 已全部入库，可弃 |
| refined-stock 工作区 2 个未提交文件 | commerce-agents-anatomy 的 events.jsonl、verify-results.json | 与本工作无关，未动 |
| Claude 项目记忆 | 不跨机器 | 本次未写记忆条目（仓库已记录） |

后果：换机后 SKILL.md 是 HEAD 的 19,894B 串行口径版本。plan-v1 里 T7 的动机之一"并行裁定同批不可见"在该状态下不成立；串行下的 3 处真重复仍成立，T7 不受影响。plan-v1 §7 的"先把 SKILL.md 压回门内"也相应变成"为批 A 腾出字节"。

### 7.2 双机路径

两台机器上两个仓库的路径对照表在 refined-stock 的 `scripts/HANDOFF.md` §0（本仓库不重复收录本机路径）。Ubuntu 云服务器上：skills 工程 `/home/claude/skills/yiyue31-skills/`，真实运行数据 `/home/claude/project/refined-stock/xl-translator/`。Windows 本机路径不同，脚本里的 `XL_RUNS_DIR` 要相应设置。

### 7.3 取证脚本

全部只读、一次性；不是测试，不进封闭集。入库时把写死的 skill 路径改成相对路径，运行数据根目录改读环境变量 `XL_RUNS_DIR`（默认值是 Ubuntu 路径，Windows 上要设）。`rv-probe-glossary.mjs` 入库时补了跳过非目录条目的一行。

```
node measure/measure.mjs <运行目录> <title> [full]
node measure/verify-review.mjs          # 括注重复 / 两字母全大写 / scoped 死键
```

5 个运行目录在 refined-stock 的 `xl-translator/` 下：State-of-AI-Report-2026（13 chunk / 190KB）、AI-Native-SDLC-playbook-r2、weight-space-programming、how-the-claude-code-team-does-code-review、commerce-agents-anatomy。本机 Node v25.5.0。

## 8. 决策记录（为什么是现在这样）

- **为什么上机械候选集，而不是只在 Step 8 加一个语义归并 subagent**：后者事实已存在（冷读 + 决策 subagent），State-of-AI 的 Zuckerberg 就是它漏的。缺的是一份机械议程。
- **为什么砍 T4 硬判**：13 条低兑现逐条看原文，全是正确的按语境变译；IDs 案也说明按次数硬判会误杀。次数对比只做 WARN。
- **为什么不给术语表加列**：义项本来就写在 Context 列，缺的只是不进投影。
- **为什么 T7 前移到 status**：只放终检是最贵的暴露点——冻结窗后改一处括注要走 fixer → delta 重审 → 冷读刷新 → pm-review 重生成。
- **为什么模块叫 termbase**：terms.md、term-candidates、terms/、terms.mjs 四个名字相撞，且 import-draft.mjs:65 的 `/^terms/` 规则会牵连。
- **评审意见没采纳的三处**：见 plan-v1.md §9。
- **为什么交接提交在新分支而不是 master**：master 是默认分支，未经用户明示不直接提交。合入办法：`git checkout master && git merge --ff-only handoff/term-consistency && git push`。
- **为什么带 WIP 补丁快照**：那 595 行不是本次会话的产物，是否提交由用户定；不带的话换机即丢，带了不损失任何东西。

## 9. 核对声明

亲手核过（本会话，工具输出在案）：

- plan-v1.md §1 现状各机制的代码位置。
- measure.mjs 在 5 个运行上的全部数字：候选 231 / 61、投影 366 / 13、keep-list 299 / 258 / 2。
- Zuckerberg、IDs、括注重复 8 处、两字母全大写、scoped 死键、表头幻影（3 / 5）。
- sizes.test.mjs 单文件实跑：档 1 红，档 2–3b 绿。

引自评审、未亲自复核：

- 定义句模式近零召回；m 计数的具体偏差（agent 9 / 17 等）；r=0.5 假阳性 3.55%；真实投影均值 1,905B、峰值 2,310B；"13 条真阳性 0"（架构位逐条看）；G5 的"自裁定 14 → 入表 8"。

没做：

- 没跑过完整 run.sh；没核实 Windows 端 git 换行配置；没追查两套候选统计的 2 个差额（QA 位脚本数出 55，measure.mjs 数出 53）。
