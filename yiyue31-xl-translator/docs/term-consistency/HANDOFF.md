# HANDOFF — xl-translator 术语一致性改进（批 A、批 B 都已收官：tag v0.5.0 / v0.6.0；下一批已立一张卡 TC-C-01，未开工）

> **这是唯一的交接文档。** 只读本文就能冷启动接着做；细节记录（标定报告）在 §12 的索引里，按需再读。规划阶段的评审记录与历史工作稿已在 2026-12-13 的清理中删除，在 git 历史里（§12 末）。
> 写于 2026-12-08（规划阶段），2026-12-12 重写为单一交接文档：把原 §0.1 的现状、未提交的执行计划（§1–§11）与两份标定报告的结论并进来。旧版（规划阶段的交接文档）在 git 历史里：`git show 9ca91e5:yiyue31-xl-translator/docs/term-consistency/HANDOFF.md`；`plan-v1.md` 里提到的"HANDOFF §N"指的是它，节号对照见 §13。
> **冷启动读法**：先读 §0（现状、怎么接着做、环境、坑）；开工某张卡时读 §4 里那张卡与它引用的规格节（§3）；要背景再读 §1、§2；对账用 §10。

## 0. 现状与读法

这项工作给 `yiyue31-xl-translator` 补"长文章里专有名词 + 文档专有义项"的全文一致性保证。批 A 四项：候选集做分母（含终检零信任重推导）、首现括注唯一性、keep-list 正文保留修正、Step 8 清单的计量修正；外加地基模块 `scripts/termbase.mjs` 与文档登记——**已收官**（独立评估通过，tag `yiyue31-xl-translator/v0.5.0`）。批 B 两项：**义项随投影下发**（T2′）与**译者回传落盘**（T5′），2026-12-15 定稿——规格 S14–S22、七张卡（§4.2）。plan-v1 列进批 B 的定义句观测（T3）裁定不做机械观测，改为 Step 2 评审的一条检查（§1.7 #13）。**批 B 的七张卡 2026-12-16 至 17 全部做完**（每卡一笔提交；TC-B-07 收尾时 run.sh 402/402），**独立评估 2026-12-17 已做**（新会话，报告 `evaluation-TC-B.md`）：结论是通过；带出的两项经用户裁定已修（TC-B-08、TC-B-09，§1.8 #18、#19；修完 run.sh 404/404）。同日用户同意后全部提交并 push、版本号升到 0.6.0；用户定先另开会话抽核两张修复卡——**抽核已做、通过**（2026-12-17 夜至 18 凌晨；§11 第 21 条五点都成立，证据在 §4.2 两张卡的"抽核"行）；抽核带出一条范围外的发现（§10 #35：合并后落到 `re-review` 的 chunk 不进队列），**用户 2026-12-18 回"同意"——先打 tag、#35 另立卡排下一批**（§1.9 #20；卡在 §4.3，暂名 TC-C-01，未开工）。**批 B 收官**：tag `yiyue31-xl-translator/v0.6.0` 打在本笔（抽核记录与收官的文档提交）。**没有阻塞点**；下一批还没规划。

### 0.1 最新状态（2026-12-18）——与其余各节冲突时以本节为准

**已提交**（都在 master，按卡分开）：

| 卡 | 提交 | 一句话 |
|---|---|---|
| TC-A-00 | 908803d / 8b43bf5 / eb38632 | 前置落定：master 快进、595 行遗留改动分三笔提交、SKILL.md 压到 19,899B |
| TC-A-01 | aec7966 | `scripts/termbase.mjs` 地基；四个解析函数迁入并原处再导出 |
| TC-A-02 | 0adacd9 | 候选提取与候选件 `--verb candidates` |
| TC-A-03 | 7451b6b | 落位判定与覆盖关卡 `--verb coverage`（只读） |
| TC-A-04 | 2e3378e | 标定记录：**未过门**（噪声 59.3% / 54.5%），按 D11 停下 |
| TC-A-05 | 1d10332 | 终检接入候选覆盖：第 2.5 段，`term-coverage`（global），零信任重推导 |
| TC-A-06 | 4a383c1 | 首现括注唯一性：status 派生回 `adjudicate` + 终检 6.5 段硬判 |
| TC-A-07 | 4fbf921 | keep-list 正文保留：`stripHeadingAnchors` 抽取 + 检查 `keep-list-body` |
| TC-A-08 | c83a60e | Step 8 清单：① 换共享散文视图（D8），加原文 / 译名出现次数两列 |
| TC-A-11 | be4d462 | 候选单元改造与重标：**过门**（噪声 4.2% / 3.2%） |
| TC-A-12 | 8b7d1d6 | 括注重复豁免文件路径与裸域名：`isPathOrDomain`，两条路径共用 |
| TC-A-09 | 4175f63 | 文档与登记：`terminology.md`、SKILL.md 五处、test/README 的 TC-A 判据表、import-draft 边界 |
| TC-A-10 | b78789b | 收尾：完整测试 343/343、基线对账零删除零改名、WORKLOG 条目 |
| TC-A-13 | 782d4e7 | 括注重复不计标题双语锚行：`stripHeadingAnchors` 迁入 termbase 并原处再导出，同 chunk 计数先剥锚行（评估发现，用户确认修） |
| 发布 | a0a93b0 | 版本号 0.4.0 → 0.5.0；tag `yiyue31-xl-translator/v0.5.0`（本仓库第一个 tag，用户 2026-12-13 选定） |
| 文档 | 47a62e3、0ea25a7、3ce6f4e、9ca91e5、d608960、a8a3f67、8f66de4、1a8a407、c5c0d66、ab19366 | 交接入口的历次刷新与一次检查点留档（其中 WIP 补丁已在 be4d462 删除）；ab19366 是评估通过后的收官，tag 打在它上面；d608960 是本文的重写，a8a3f67 是三项裁定的记录，8f66de4、1a8a407、c5c0d66 是 TC-A-05、08、12 的收尾 |
| 清理 | `9e32c78`、`5316ad0` | 批 A 收官后的清理（用户 2026-12-13 要求）：删除规划阶段的中间产物（12 个跟踪文件 + 历史工作稿），订正五处过期内容；清单见 §10 #25、§12。第二笔 `5316ad0`（2026-12-14）处置 `probe/truth/` 的四个未跟踪文件：提交 `soai-r1.json`、`soai-r2.json`，删除 `r1.json`、`20261105T154111Z.json`（§1.6 #12） |
| 批 B 规划 | 2cd235f | 2026-12-15，用户同意入库：批 B 的计划 `plan-TC-B.md`（v1，经三角色评审）、取证脚本 `measure/measure-b.mjs`、本文的批 B 部分——规格 S14–S22、§4.2 的七张卡、§1.7 的五项裁定与开工前的两项答复、D16–D20、§5 的 TB 表。只动 `docs/term-consistency/` 下的这三件：没有改代码、测试与运行时文档，没有重跑测试（基线仍是 `5316ad0` 的 346/346）；当时未 push，2026-12-17 随批 B 收官一并 push |
| TC-B-01 | 109d3e1 | 2026-12-16，termbase 地基（S14、S17、S18，另 S19 的 `projectionBody` 与共用的 `findGlossaryFile`）：五个新导出 `parseGlossaryContexts`、`parseReturnLedger`、`resolveReturns`、`projectionBody`、`findGlossaryFile`；`resolveCoverage` 加 `returned`、`judgeCoverage` 加 `returns`、coverage 动词读回传件。只改 `scripts/termbase.mjs` 与 `scripts/test/unit/termbase.test.mjs`（72 → 91）；两处选表调用点留给 TC-B-02 |
| TC-B-02 | ac1bc24 | 2026-12-16，投影带义项（S15）、审校包预算改实数（S16）：`renderProjection` 加 `contexts`（条目行后跟 `# 语境：…`），`runHandoff` 与终检重推导同参、选表都换 `findGlossaryFile`；sizes 档 3b 预算 1,400 → 4,300、附件 3,800 → 6,700。改 `handoff.mjs`、`final-gate.mjs`、`sizes.test.mjs`、`handoff.test.mjs`（14 → 20）、`final-gate.test.mjs`（45 → 46） |
| TC-B-03 | cae5666 | 2026-12-16，机械校验（S19）：`verify()` 加 `glossary` / `registry` / `returns` 与两项新检查 `return-format`、`return-merged`；CLI 自动读回传件、术语表、登记表（D18）；记录加 `projectionSha`（D19）；登记类 FAIL 不写 `reject`（D17）；新 WARN"投影早于现行术语表"。只改 `verify-mech.mjs` 与 `verify-mech.test.mjs`（49 → 57）；实现 subagent 被 API 用量上限打断在返回报告之前，验收由主会话从磁盘检查点接着做完 |
| TC-B-04 | 2597a85 | 2026-12-16，status（S20）：`scanWorkdir` 多读回传件、术语表、登记表、落盘投影；`deriveState` 出五类回传 ⚠ 与投影三条（投影正文变了的 chunk 阶段回 `verify`）；`fingerprint()` 加术语表 sha 与回传摘要（D16）；`retranslate` / `restart` 清回传件（D20）。只改 `status.mjs` 与 `status.test.mjs`（58 → 70） |
| TC-B-05 | 92e74cd | 2026-12-16，终检（S21）：第 2 段与 Step 5 同参调 `verify()`，登记类 FAIL（`return-merged` / `return-format`）逐条拆开，不合规的回传件只 WARN；2.5 段的 `judgeCoverage` 传 `returns`；只有登记类 FAIL 时摘要 / pending.md 菜单 / REPORT 结论写第三档"登记类：…不作废译文、不重审"（§1.7 #17）。只改 `final-gate.mjs` 与 `final-gate.test.mjs`（46 → 56） |
| TC-B-06 | 83fa26c | 2026-12-16，文档与登记（S22）：`translate-prompt.md`、`analysis.md`、`terminology.md`（新两节）、`SKILL.md`（六处 + 五处腾位 + Step 10 第三档）、`unify.md`、`scripts/test/README.md`（`## TC-B 判据` TB1–TB10、终检判据契约、档 3 预算数）。只改这六个文件；SKILL.md 19,972 → 19,975B，terminology.md 5,483 → 5,996B |
| TC-B-07 | 9b0a382 | 2026-12-16 至 17，收尾（主会话）：完整 run.sh exit 0、402/402；基线对账——`5316ad0` 的 335 条 `test(` 定义行零缺失零改名；sizes 三档全绿；WORKLOG 的 TC-B 条目；本文的收官刷新（§0.1、§0.2、§0.3、§4.2、§5、§6、§7、§13）。不改代码与既有断言 |
| TC-B-08 / TC-B-09 | cabaca4 | 2026-12-17，评估带出的两张修复卡（用户裁定，§1.8 #18、#19；评估会话自己做、自己验收）：TC-B-08 缺键按 null——`status.mjs` 的 `deriveState` 对没有 `projectionSha` 键的校验记录不再整段跳过，同样出一条"没带投影"的汇总 ⚠，`TB7-9` 改写；TC-B-09 合并后回退的 chunk 进队列——`buildQueue` 在全局阶段先给阶段是 translate / adjudicate / verify 的 chunk 的动作（`backStepAction`），人话段此时不写"全部过审"，新增 `TB7-13`、`TB7-14`。只改 `scripts/status.mjs` 与 `scripts/test/unit/status.test.mjs`（70 → 72）；完整 run.sh 404/404 |
| 评估 | 1434162 | 2026-12-17，批 B 的独立评估报告 `evaluation-TC-B.md`（新文件，结论是通过）与登记：本文、`docs/WORKLOG.md`、`scripts/test/README.md`（TB7 行的判据与用例所在、FR5）。只改文档 |
| 发布 | 1f81a9b | 版本号 0.5.0 → 0.6.0（用户 2026-12-17 同意，按建议）。tag `yiyue31-xl-translator/v0.6.0` 打在下一行那一笔上（用户 2026-12-17 定"先抽核"，2026-12-18 抽核通过后回"同意"；附注 tag，已 push） |
| 抽核与收官 | 本笔 | 只动文档（本文、`docs/WORKLOG.md`）：用户"先抽核"这一裁定的记录；另开会话的抽核结论——**2026-12-17 夜至 18 凌晨已做，通过**（§4.2 两张卡下的"抽核"一行）；带出的一条范围外发现登记在 §10 #35，用户 2026-12-18 回"同意"——先打 tag、#35 另立卡排下一批（§1.9 #20，卡在 §4.3）。**tag `yiyue31-xl-translator/v0.6.0` 打在本笔**（提交号见 `git tag -n1 yiyue31-xl-translator/v0.6.0`；下次改本文时换成提交号） |

**测试基线**（`bash scripts/test/run.sh`，严格串行；**2026-12-16 在 TC-B-07 收尾时实跑完整套件：exit 0，402/402；2026-12-17 两张修复卡之后复跑：exit 0，404/404**，15 个文件，0 失败 0 跳过 0 todo。三列分别是 TC-A-00 时、批 B 开工前（`5316ad0`，346）、现在）：

| 文件 | TC-A-00 | 批 B 前 | 现在 | 文件 | TC-A-00 | 批 B 前 | 现在 |
|---|---|---|---|---|---|---|---|
| consistency | 10 | 14 | 14 | segment | 11 | 11 | 11 |
| derive-bilingual | 23 | 23 | 23 | sizes | 4 | 4 | 4 |
| final-gate | 35 | 45 | **56** | status | 55 | 58 | **72** |
| handoff | 14 | 14 | **20** | termbase | — | 72 | **91** |
| import-draft | 10 | 11 | 11 | verify-mech | 40 | 49 | **57** |
| merge | 18 | 18 | 18 | word-counter | 3 | 3 | 3 |
| probe | 9 | 9 | 9 | merge.regression | 7 | 7 | 7 |
| | | | | segment.regression | 8 | 8 | 8 |
| **合计** | **247** | **346** | **404** | | | | |

粗体是批 B 变过的文件。基线对账，批 A：247 + 99 = 346——TC-A-10 时是 247 + 96 = 343（consistency +4、final-gate +9、import-draft +1、status +3、verify-mech +8、新文件 termbase 71），TC-A-13 再 +3（termbase 72、verify-mech 49、final-gate 45）；取 TC-A-00 之后的树 eb38632，14 个基线文件的每一条 `test(` 行（含循环里带缩进的定义）逐字仍在，零删除零改名（2026-12-13 评估会话与 TC-A-13 收尾各复核一次；评估会话另查了全部非空行，不在了的 24 条都是夹具与 import 行，见 `evaluation-TC-A.md` §2）。 **批 B 的对账（2026-12-16，TC-B-07）**：开工基线是 `5316ad0` 的 346；346 + 56 = 402（termbase +19、handoff +6、final-gate +1 + 10、verify-mech +8、status +12）；取 `5316ad0` 的树，15 个测试文件的 335 条 `test(` 定义行（含循环里带缩进的定义）逐字仍在，零删除零改名；既有断言值只改了 `sizes.test.mjs` 档 3b 的两处预算数。**下一批的开工基线就是这一组数**（树 = TC-B-09 之后的提交：status 72、合计 404）。

**工作区与远端**：

- **工作区**：干净（2026-12-18）——"先抽核"的裁定、抽核结论、#35 的裁定与卡随收官那一笔提交（§0.1 表里的"抽核与收官"），只动本文与 `docs/WORKLOG.md`，没有改代码、测试与运行时文档。其余都已提交并 push：批 B 各卡的改动（每卡一笔）；评估会话（2026-12-17）留下的改动经用户同意后同日分两笔提交——修复卡 TC-B-08 / TC-B-09：`cabaca4`（`scripts/status.mjs`、`scripts/test/unit/status.test.mjs`）；评估与登记：`1434162`（`docs/term-consistency/evaluation-TC-B.md`、本文、`docs/WORKLOG.md`、`scripts/test/README.md`）。批 B 规划的三件（`plan-TC-B.md`、`measure/measure-b.mjs`、本文的批 B 部分）2026-12-15 经用户同意，随 `2cd235f` 入库；批 B 各卡的改动随各自的提交入库（每卡一笔，见上表）。`probe/truth/` 下曾有四个未跟踪的 truth 文件，2026-12-14 按用户裁定处置：已交付的 State-of-AI 运行用的 `soai-r1.json`、`soai-r2.json` 已提交，试跑残留 `r1.json`、`20261105T154111Z.json` 已删除（§1.6 #12）。
- **2026-12-13 按用户要求全部提交并 push**：TC-A-13 `782d4e7`（代码、测试、terminology.md、test/README）、版本号 0.5.0 `a0a93b0`、交接入口 `ab19366`（评估报告 `evaluation-TC-A.md`、WORKLOG 的 TC-A 条目、本文）；批 A 的 21 笔提交随同 push。本仓库此前没有任何 tag，也没有命名惯例——这次定的是附注 tag、名字 `<技能目录>/v<版本>`，打在收官的那笔提交上。
- **2026-12-13 ~ 14 收官后的清理**（用户要求"清理过期和无用的文档和内容。保证工程简洁，干净"）：删除规划阶段的 13 个中间文件（12 个跟踪文件 + 未跟踪的历史工作稿 `execution-plan-TC-A.md`），订正五处过期内容，一笔提交；清单、理由与取回方法见 §10 #25、§12。
- **2026-12-17 按用户同意全部提交并 push**（用户原话"1-2按你的建议执行"）：修复卡 `cabaca4`（TC-B-08 / TC-B-09）、评估与登记（`1434162`）、版本号 0.6.0（`1f81a9b`）三笔，连同此前未 push 的 8 笔（批 B 规划 `2cd235f` + TC-B-01 至 07）一起 push，共 11 笔。**tag `yiyue31-xl-translator/v0.6.0` 还没打**：用户 2026-12-17 定"先抽核"——另开会话抽核两张修复卡，通过后再打（"下一步"第 3 条）；抽核 2026-12-17 夜至 18 凌晨已做、通过，用户 2026-12-18 回"同意"后 tag 打在收官那一笔上并 push。
- **本地与 origin/master 对齐**（2026-12-18 收官那一笔 push 之后；此前远端停在 `5316ad0`，本地最多 ahead 11）。批 B 期间每张实现卡提交一笔、都不 push（用户 2026-12-15 同意，§1.7 末）；批 B 的提交至此已全部 push。换机前先确认 `git status -sb` 没有 ahead（有新提交时先问用户 push 不 push）。
- `refined-stock` 仓库（`/home/claude/project/refined-stock`）的 `git status --porcelain` 为空，全程只读。

**下一步与阻塞点**（2026-12-18 更新）：

1. **批 A 的实现、文档与收尾全部完成**（TC-A-10 是批 A 的最后一笔，评估后追加了 TC-A-13）。批 A 的十三张卡加 TC-A-13 都有结论；裁定见 §1.5、§1.6。TC-A-04 按 D11 停下、由 TC-A-11 接替，状态保持"停下待裁定"（§10 #23）。
2. **独立评估已做，结论是通过**（2026-12-13，新会话；报告 `docs/term-consistency/evaluation-TC-A.md`）——§11 十条逐条成立，§8 完成的定义第 7 条满足。评估带出的处置见报告 §1：括注重复不剥标题双语锚行 1 条（报告 §3.1——State-of-AI 同 chunk 重复剩下的 3 处里有 1 处是锚行造成的，重跑会报出假的 `annotation-dup`）——**已由 TC-A-13 修掉**（`782d4e7`；同 chunk 重复 3 → 2）；范围问题 1 条（`US` / `UK` / `EU` 入停用表翻转了 plan-v1 §9 的取舍，报告 §3.2）——**用户 2026-12-13 裁定接受现状**（§1.6 #10）；登记缺口与观察 10 条（报告 §3.3–§3.6）。
3. **抽核已做（2026-12-17 夜至 18 凌晨，另开会话、只读）：§11 第 21 条五点都成立，两张修复卡 TC-B-08 / TC-B-09 抽核通过**（2026-12-18 更新）——证据在 §4.2 两张卡的"抽核"行：HEAD 上 status 72/72；现在的测试文件对改前的 `9b0a382` 实跑恰红 TB7-9 / TB7-13 / TB7-14 三条；变异验证确认"补审队列让位"的断言分得出顺序；5 个已交付运行 `/tmp` 拷贝上新旧对照与执行记录一致。带出一条**范围外**的发现（既有行为，不是这两张卡引入的；卡面明确排除）：合并后回退的 chunk 改了译文、过了 Step 5 落在 `re-review` 时，`merged` 阶段不排补审、人话仍写"全部过审"——现象、复现、影响见 §10 #35。**用户 2026-12-18 回"同意"（按建议）**：先打 tag、#35 另立卡排下一批（§1.9 #20；卡在 §4.3，暂名 TC-C-01，未开工）。**tag `yiyue31-xl-translator/v0.6.0` 已打**：附注 tag，打在收官那一笔文档提交上（§0.1 表里的"抽核与收官"），已 push。**批 B 的独立评估已做，结论是通过**（新会话，报告 `docs/term-consistency/evaluation-TC-B.md`）：§11 第 11–20 条逐条成立——自跑 run.sh exit 0、402/402，基线 `5316ad0` 零删除零改名，S14–S22 与计划逐字节相同，D16–D20 都在代码里，5 个已交付运行上的重算与取证逐格相同，`/tmp` 闭环实跑（真实 CLI）确认 §1.7 #15 ①、#16、#17 按裁定落地；没有应修的实现缺陷。§8 完成的定义第 8 条成立。**评估带出的两项，用户 2026-12-17 回"同意"、都按建议裁定要改**（§1.8 #18、#19）——修复卡 TC-B-08、TC-B-09 已做完并通过验收（§4.2；评估会话自己做、自己验收，所以另开会话抽核，见下）：完整 run.sh exit 0、**404/404**；改动在 `scripts/status.mjs`、`scripts/test/unit/status.test.mjs`（提交 `cabaca4`）与文档（`1434162`）。当时的两项（评估报告 §3.2、§3.3，都不改变现有判定）：① 范围问题——`status.mjs` 对没有 `projectionSha` 键的旧记录"一律不判"（S20 的规格；按项目约定是为旧结构保留的兼容分支），评估建议另立卡改成"缺键按 null"；② 规格缺口——S20 末条"阶段回 verify 后队列自然给出 verify-mech 的动作"只在合并前成立，合并后回退的 chunk 只剩 ⚠、动作指令仍是全局动作（批 A 评估 §3.4 第 1 条已就括注重复报过同一缺口），评估建议另立卡让 `buildQueue` 在全局阶段也先给回退 chunk 的动作。另有观察三条（报告 §3.4）。**提交、版本号 0.6.0、push 已做**（用户 2026-12-17 同意，按建议）；tag 当时没打——两张修复卡是评估会话自己做、自己验收的，只有一双眼睛看过，而 §11 第 21 条本来就要求独立会话重点抽核它们。当时给用户的两种做法（现在就打 / 先抽核再打），**用户定了"先抽核"**。**抽核怎么做**（2026-12-17 已照此做完，留作先例）：① 由另开的会话做，只读——不改代码与测试、不提交、不打 tag；实现这两张卡的会话不能自己查自己。② 对象是提交 `cabaca4`（只动 `scripts/status.mjs` 与 `scripts/test/unit/status.test.mjs`），规格是 §4.2 的 TC-B-08、TC-B-09 两张卡与 §1.8 #18、#19。③ 查什么以 §11 第 21 条的五点为准；流程之外的额外核对从简。④ 实跑一律串行；要在真实运行上对照改前后的行为，拷到 `/tmp` 再跑（refined-stock 只读，§0.3），取改前的树用 `git archive 9b0a382 ./scripts`（路径要这样写；写成 `9b0a382:./scripts` 解出来是空的）。⑤ 结论写进 §4.2 两张卡下的"抽核"一行与本条，再汇报给用户：通过，或有问题（逐条写现象、怎么复现、影响、建议）。有问题就停下等用户定——修不修由用户说了算，要修就另立卡，修完 tag 打在最后一笔提交上。⑥ 通过之后，用户开口了才打 tag（附注 tag，打在该批最后一笔提交上）并推。本文与 WORKLOG 里为这次裁定改的几行，同样等用户开口再提交。批 B 的计划 `plan-TC-B.md`（v1，2026-12-15）已过三角色评审（三位都是"有条件通过"，major 已全部落进 v1；记录在它的 §10）；它的 §8 五条，用户 2026-12-15 回"按建议来"，全部按建议裁定（§1.7 #13–#17）。规格 S14–S22 已逐字并入本文 §3，卡面在 §4.2（七张），判据在 §5，新增决定 D16–D20 在 §2，取证数字在计划的 §2。**开工前的两件事用户已于 2026-12-15 回"同意"**（都按建议，§1.7 末）：① 规划的三件（计划、取证脚本、本文的批 B 部分）单独提交入库——就是 `2cd235f`；② 批 B 沿用 D15，每张实现卡完成并通过验收后提交一笔，不 push。**阻塞点**：没有。下一批还没规划——启动时先把 §4.3 那张卡"开工前要定的"三件事定下来（都是产品口径，要用户明确答复，§0.2 第 3 条）。
4. 供用户知悉、尚未裁定的（不阻塞）：§10 #20 的副作用（① 与 en-residue 共用视图后，形似括注对或裸域名的 glossary 术语两个检查都看不到）。原先列在这里的另三件已由批 B 接走，不必再单独裁定：§10 #19 的半径文案（§1.7 #17，TC-B-05 落地）；SKILL.md 的 Step 3 / 4 / 6 标题写"串行"、与并发纪律的"2-3 个并行"表述不一致，以及 SKILL.md 两处措辞省略（S22，TC-B-06 落地）；`final-gate.mjs --help` 缺 6.5 一行已在 2026-12-13 的清理里补上。批 B 的版本号 0.6.0 用户 2026-12-17 已定，tag 已打（第 3 条）。
5. **检查点已清（2026-12-16）**：TC-B-03 的实现 subagent 被 API 5 小时用量上限打断（429）——实现与自检已做完，最终报告没有返回；用户先指示"在检查点停下"，随后回"继续"，主会话从磁盘检查点（本机 `/tmp/tc-b-03/` 的日志，换机后没有）接着把验收做完并提交。经过见 §4.2 TC-B-03 的执行记录与 §10 #29。再遇到用量上限时照此处理：现场留在工作区、不提交半成品，恢复步骤写进那张卡的执行记录。
6. **评估检查点已清（2026-12-17）**：批 B 的独立评估在新会话里开工，做到一半按用户指示停在检查点，用户回"继续"后从检查点接着做完；现场只有文档改动，没有提交。之后遇检查点照此处理。**以下是停下当时的记录，留作先例（"还差什么"与"恢复步骤"都已执行）**：批 B 的独立评估在新会话里开工，做到一半用户指示"在检查点停下"。**做到哪**：§11 第 11、12、13、14、15、17 条已有结果（都成立）；第 16、19、20 条各做了一部分。结果与证据写在 `docs/term-consistency/evaluation-TC-B.md`——当时是草稿，结论未出。**还差什么**：第 18 条（在 `/tmp` 里搭目录走闭环）整条未做；第 19 条余下"没有新的 CLI 动词与清单"的核对；第 20 条余下 schema 版本未变、没有回填已交付目录；第 16 条余下"各卡的实跑都在 `/tmp` 拷贝上"的核对；TB9 的"包 ≤40,000B"断言没有亲见；报告的结论一节与 WORKLOG 的评估栏没写。**一条待用户裁定的范围问题**（草稿 §3.2）：`status.mjs` 对没有 `projectionSha` 键的旧记录一律不判（S20 的规格、§10 #30 ⑥）——按项目约定是为旧结构保留的兼容分支；去向是接受并登记为裁定，或另立卡改成"缺键按 null"。**现场在工作区、没有提交**：`evaluation-TC-B.md`（新文件）与本文（本条、§0.2 第 2 条、§12 的索引行）；没有改代码、测试与运行时文档；stash 列表为空；refined-stock 的 porcelain 为空。证据在本机 `/tmp/eval-tc-b/`（`run.log` 与三个一次性脚本；换机后没有）。**恢复步骤**：新会话读 §0 → 读草稿报告的 §0（里面有第 18 条搭目录可借的夹具出处）→ 按 18 → 19 → 20 → 16 → TB9 的顺序做完 → 写结论、更新本节与 WORKLOG 的评估栏 → 汇报，并问版本号 / tag / push（D12）与 §3.2 的裁定。

### 0.2 怎么接着做（冷启动步骤）

1. **对表**：`git log --oneline` 从新到旧应是——收官那一笔（§0.1 表里的"抽核与收官"，只动本文与 `docs/WORKLOG.md`；提交号见 `git tag -n1 yiyue31-xl-translator/v0.6.0`，tag 打在它上面）、版本号提交 `1f81a9b`（§0.1 表里的"发布"，只动 `SKILL.md` 的 `version` 一行，0.6.0）、评估与登记 `1434162`（"评估"，只动文档）、修复卡 `cabaca4`（TC-B-08 / TC-B-09）、批 B 各卡（TC-B-07 `9b0a382` 往回到 TC-B-01 `109d3e1`，每卡一笔）、批 B 规划提交 `2cd235f`（§0.1 表里的"批 B 规划"，只动 `docs/term-consistency/` 下的三件），它之前是 `5316ad0`（2026-12-14 的第二笔清理提交，处置探针 truth），再之前是同日的第一笔清理 `9e32c78`，再之前一笔 `ab19366` 是批 A 的收官，tag `yiyue31-xl-translator/v0.5.0` 打在那里。`git describe --tags`：以 `yiyue31-xl-translator/v0.6.0` 开头（之后有新提交时带 `-<距它的提交数>-g<短号>`）。`git status --short` 现在应为空（§0.1"工作区"）；出现改动时看 §0.1"下一步"有没有写明（停在检查点时它会写明工作区留着哪张卡的改动，不要丢弃）；`git status -sb` 不应有 `ahead`（2026-12-18 已全部 push；有新提交时 ahead 等于其笔数）。对不上先查清再动手。
2. **下一步**：批 B 的七张卡已全部做完（2026-12-16 至 17），独立评估已做（2026-12-17，结论是通过，报告 `docs/term-consistency/evaluation-TC-B.md`）。评估带出的两项已裁定（§1.8 #18、#19）并由 TC-B-08、TC-B-09 修掉（`cabaca4`）。**提交、版本号 0.6.0、push 都已做**（用户 2026-12-17 同意）。**抽核已做（2026-12-17 夜至 18 凌晨，另开会话、只读；§11 第 21 条五点通过，证据见 §4.2 两张卡的"抽核"行）**。带出的一条范围外发现在 §10 #35（合并后回退的 chunk 落到 `re-review` 时 `merged` 阶段不排补审），用户 2026-12-18 裁定另立卡排下一批（§1.9 #20；卡在 §4.3）。**tag `yiyue31-xl-translator/v0.6.0` 已打并 push**（2026-12-18，用户回"同意"后；附注 tag，打在收官那一笔文档提交上——做法照批 A：`git tag -a <名> -F <message 文件> <提交>`，再 `git push origin <名>`，message 体例见 `git tag -n99 yiyue31-xl-translator/v0.5.0`）。**批 B 到此收官，没有待做的活。下一步（用户要启动下一批时）**：规划阶段先定 §4.3 那张卡（暂名 TC-C-01）"开工前要定的"三件事——都是产品口径，要用户明确答复（第 3 条）；批名、卡号、版本号照 D12 由用户定。再做新卡时做法不变（批 A、批 B 通用）：读 §4.2 里那张卡与它引用的规格节（§3 的 S14–S22）→ 派一个实现 subagent（第 4 条）→ 主会话按卡上的"评估方法"实跑验收 → 通过后提交一笔、不 push（用户 2026-12-15 同意，§1.7 末）。背景材料：`plan-TC-B.md`（取证 §2、评审记录与取舍 §10）、plan-v1.md §3、本文 §2、§10、§11。版本号与 tag 照 D12。
3. **有阻塞点先问用户**：涉及产品口径或范围的事要明确的答复，用户只说"继续"不当作同意（先例：小写佐证，2026-12-12 用户明确答复"采用"，记在 §1.5）。
4. **卡是怎么做的**（批 A 的做法，批 B 照用）：一张卡一张卡做——读 §4 里那张卡与它引用的规格节 → 派**一个**实现 subagent（任务书只给当前卡与它引用的规格节、硬约束、报告格式；不要让它读全文）→ 主会话按卡上的"评估方法"实跑验收 → 通过后按文件路径提交，message 以任务 ID 开头，末尾带 `Co-Authored-By: Claude Code <noreply@anthropic.com>`。
   - 行号按名字定位，对不上就在报告里说明。
   - 实现者若报"计划有错"并停下：是技术决定且只有一个与既有纪律一致的做法时（如 §10 #12 的 import 环），主会话裁定、登记 §10、让它接着做；涉及产品口径或范围时停下问用户。
   - 实现 subagent 返回乱码或空报告时先看磁盘：零改动就没有可接续的检查点，主会话手上有全部规格时自己做更省（§10 #22）。
   - 每张卡完成时顺手做的事：更新 §4 该卡的执行记录与 §10；涉及交接入口的，更新 §0.1。

### 0.3 环境与纪律（必须遵守）

- **工作规则的来源**：`~/.claude/CLAUDE.md`（测试串行；非测试任务 subagent ≤2~3 并行；低内存；核对有上限——流程规定的关卡照做，流程外不自己加核对）与两处项目 `CLAUDE.md`（不做向后兼容；给 AI 的指令保留"为什么"；不讨好用户，保持中立）。换机后这些文件若不在，照本条执行。
- **测试**：`bash scripts/test/run.sh` 严格串行；每张卡只跑自己涉及的测试文件，一次一个（`node --test scripts/test/unit/<文件>`）；完整 run.sh 只在收尾与交接时跑。不要对目录跑 `node --test`。
- **subagent**：编程任务一次只派一个实现 subagent。**本机 API 有 5 小时用量上限**（429 / 1308，报文里带重置时间），长任务已被打断四次——任务书里要求它分批落盘（磁盘上的状态就是检查点）；被打断后先看检查点，剩下的若只是验收与机械步骤，主会话自己做完更省，恢复一个上下文很大的 subagent 要整体重读、容易再撞限额。**批 B 的教训（2026-12-16）**：实现 subagent 的报告要在最终自检之前落盘（纯文本，`/tmp/<卡号>/report.txt`——写盘工具对 subagent 拒写 .md 报告类文件），否则被限额打断时最终回复会丢（TC-B-03，§10 #29）；任务书里写明不要用 `git stash` 之类会动工作区的命令。用户说"在检查点停下"时：不再派活、不跑验收、不提交，现场留在工作区，把"做到哪、还差什么"写进那张卡的执行记录，回"继续"后从磁盘检查点接着做。
- **内存**：本机约 1.9GB；排查先看 `free -m`。
- **`refined-stock` 只读**：`/home/claude/project/refined-stock/xl-translator/<run>/` 是已交付的真实运行。取证只 import 纯函数或读文件，**不在里面跑任何 CLI**（verify-mech、final-gate 等会往运行目录写校验记录和事件），**也不对真实目录调 `status.mjs` 的 `scanWorkdir`**（含 `node status.mjs <run>`）：它的 `reconcileSuspend`（status.mjs:239，`scanWorkdir` 在 :468 调）在事件流里有未消解的 `suspend` 而没有 `pending.md` 时会自愈写盘——5 个已交付运行都没有 `pending.md`，State-of-AI 的事件流里有 2 条 `suspend`。要在真实数据上跑 status、verify-mech、final-gate、handoff 或 `scanWorkdir`，先把运行目录拷到 `/tmp` 再跑；跑前跑后确认 `git -C /home/claude/project/refined-stock status --porcelain` 为空。
- **提交**：只按文件路径 `git add`，不用 `git add -A` / `git add .`，不整目录 add；已交付运行新产生的 `probe/truth/<run>.json` 随运行提交（§1.6 #12），试跑产生的在确认没有运行引用后删掉，不留未跟踪文件。提交与 push 默认都等用户开口；批 B 的例外已获同意——每张实现卡通过验收后提交一笔，不 push（§1.7 末）。
- **已同意的事一次做完**（用户 2026-12-18 在 v0.6.0 收官途中插话："非必要不要问我""尽量自动执行"）：用户对一条建议回"同意"之后，把它连带的常规步骤（写记录、提交、push、打 tag）一次做完，不逐步停下来等开口——先例是 v0.6.0 的收官（§0.1 表里的"抽核与收官"）。范围不清或涉及产品口径的事仍然要问（§0.2 第 3 条）；没有被同意过的事，提交、push、版本号、tag 照旧等用户开口。
- **真实路径调用**：经 symlink 调用脚本会被 `cli-guard` 拒绝（exit 4）。

### 0.4 必须知道的不变量与坑

- **字节门**：`SKILL.md` ≤20,000B 硬门（16,000B 软目标），现在 19,975B（2026-12-16 批 B 的 TC-B-06 之后；离硬门 25B）；references 单件 ≤6,000B（`terminology.md` 已 5,996B、`translate-prompt.md` 5,741B——前者离门 4B，再加内容要先压措辞）。压缩只动措辞，按三层规则保留 goal-why。
- **封闭集**：`SKILL.md` 的 Directory 行逐件枚举 scripts 与 references。scripts 13 件（含 `termbase.mjs`）、references 16 件（含 `terminology.md`），SKILL.md 已在 TC-A-09 同步；没有测试校验，人工对账。
- **终检失败的写法**：`final-gate.mjs` 的 `push(scope, check, message)`，scope 只有 `"global"` 和 chunk 号，没有"参数类"——参数类失败写成 `push("global", "<独立 check 名>", …)`。任何终检 FAIL 都计入"连续 FAIL ≥3 → PENDING-USER"，参数类不豁免。
- **依赖图（2026-12-09 订正）**：termbase ← status、verify-mech、handoff、consistency、final-gate；verify-mech → status（既有边）；**status 不得 import verify-mech**（会成环）——status 要用的函数放 termbase。括注匹配函数与 `duplicateAnnotations` 的实现因此住在 termbase，verify-mech 原处再导出。
- **termbase 的 import 纪律**：只允许 `node:fs`、`node:path`、`node:crypto`、`node:url`、`./cli-guard.mjs`。
- **loadKeepList 只保留 4 个键**（keep / properNouns / abbreviations / scoped）。新加的 `ignored` 会被它丢掉——termbase 的 `loadRegistry` 自己读原始 JSON，返回值可以直接当 keepList 传给 `verify()`。
- **冻结格式**：投影 `English :: 中文 [| 别名]`（终检拿落盘投影与重推导做字节比较；批 B 起条目行之后可跟一条 `# 语境：…` 行，属注释——S15）；回传台账 `English :: 本 chunk 译法`（`#` 起头是注释——S17）；候选件（S4）；裁定台账行 `- «english» → 保留|删除`；审校报告头。
- **schema 版本不升**：`import-draft.mjs` 严格比较，升版会拒收在途目录。
- **fork 对照契约**：`verify-mech.test.mjs` 的 INHERITED 对照用例拿本脚本与 `yiyue31-translator/scripts/verify-mechical.js` 在同一夹具上比判定。改变既有判定要挂新 check 名，别动对照项；对照夹具不得触发 xl 独有的检查。
- **源锚同值**：候选件头部的"原文 sha"与 `status.mjs` 的 `inv.originalSha` 同算法同值（终检重渲染后要与落盘件逐字节比较）。
- **换行**：本仓库无 `.gitattributes`，字节门按工作区文件字节计。Windows 端若 `core.autocrlf=true`，字节门读数会偏大（本机未设）。

### 0.5 标定得到的事实（剩余各卡要用）

全部来自 5 个已交付运行 + 夹具 `many-01.md` 的只读标定，报告在 `docs/term-consistency/calibration-TC-A.md`（单词候选规则，未过门）与 `calibration-TC-A-11.md`（终稿，过门）。

- **候选规则终稿**（S3 修订稿）：名字跨度作候选单元、语境内的词级包含、小写佐证。频次 ≥3 的未落位候选 31 条（真空档 25、已登记异形 5、噪声 1），噪声占比 5 运行 4.2%、加夹具 3.2%。不含量小写佐证的对照变体是 36.6%，过不了门。
- **小写佐证的代价**：首字母大写的普通词被文档当专名用的一类不再进候选（夹具的 `Memory`、`Session`、`Tier`；真实运行只有 State-of-AI 频次 2 带的 `System 2`）。5 个真实运行 ≥3 带的真空档一条没少。写进 terminology.md 的"已知局限"；这一类原先归批 B 的定义句观测，2026-12-15 裁定不做机械观测（§1.7 #13），改由 Step 2 评审的线索词检查与译者回传承接（TC-B-06 落地时 terminology.md 那句同步改）。
- **其它已知局限**：小写字母起头的名字（`eBay`、`iPhone`）不成词元；只剩全大写词的普通词淘汰不了（`PAGE`）；`surfaceVariants` 的单数形误差（`News` → `New`）；`Wren`（State-of-AI）因一处并入多词跨度，频次从 3 降到 2，出了关卡。
- **⑧（Step 8 处置混用清单）不接入**：按 S11 定义被列为混用的 44 条里真混用 1 条（2.3%），远低于 50%。TC-A-08 只做 ① 的两件事。
- **N=3 维持**：频次 2 带的未落位候选里噪声过半，降门槛只是放大清单。
- **真实运行上新检查的实跑结果**（纯函数、只读）：
  - 括注重复——跨 chunk 重复 3 个键：`ai-first`（c01 → c13）、`gpt-5.5`（c04 → c11）、`reasoning`（c01 → c02/03/04）；**同 chunk 重复 13 处**，多为文件路径括注（`plan.md`、`review.md`、`.claude/settings.json`）与裸域名（`airstreet.com/event`）——原 S9 的豁免只覆盖带 scheme 的 URL 与精选表左值，不覆盖这一类；2026-12-12 用户裁定豁免（S9 修订稿，新卡 TC-A-12）。主会话定规格时用纯函数量过：豁免后剩 3 处真实术语——`RSI` ×2、`Reasoning` ×3、`Reasoning` ×2。2026-12-13 独立评估查出其中 `RSI` ×2 有一处在标题双语锚行里、不是译文括注，TC-A-13 改为先剥锚行再数：剩 2 处（`Reasoning` ×3、×2）。
  - keep-list 正文保留——5 条：正文 2 条（`Erdős problems`、`pull request`），条目只出现在原文标题行的 3 条（`Millennium Prize`、`ROI`、`M&A`；译文标题译成了中文，锚行照录）。按 S10 算违规；2026-12-12 用户裁定维持算违规（标题也是正文），规格不动。
  - 动机实例 `IDs`（正文写 `ID`）按 D7 是合法形态，`keep-list-body` 不报。

## 1. 裁定

### 1.1 六项裁定

用户授权"按照你的建议"，以下按主 agent 建议写入。要改，改这张表即可。

| # | 事项 | 采用 | 落在哪张卡 |
|---|---|---|---|
| 1 | 首现括注唯一性的口径 | 维持全文一次（现规则，adjudicate-prompt.md:18） | TC-A-06 |
| 2 | T5′ 译者回传落盘 | 做，放批 B | 不在本批 |
| 3 | 候选频次门槛 N | 3；标题行里的出现计入频次（D13）；标定后可调，调了要登记 §10 | TC-A-04 |
| 4 | SKILL.md 压缩 | 先在 TC-A-00 把并发条目压回门内，TC-A-09 再为新增内容腾位 | TC-A-00、TC-A-09 |
| 5 | 评审新发现的六条既有问题 | 登记（§1.2）；本批顺手修两条：表头幻影（TC-A-01）、scoped 死条目给 WARN（TC-A-03） | — |
| 6 | 本机 595 行未提交改动 | 在原机正式提交，三笔分开 | TC-A-00 |

### 1.2 既有问题登记（backlog）

| # | 问题 | 本批处置 |
|---|---|---|
| 1 | keep-list 的 scoped 键不在三列表时是死条目（verify-mech.mjs:189 只遍历三列表） | 覆盖关卡给 WARN；真正修复会改变既有判定，另立 |
| 2 | glossary 表头靠字面识别，3/5 真实表产幻影条目 `English :: Translation` | 本批修（TA1） |
| 3 | sizes 档 3b 的投影附件预算是写死的 1,400B（sizes.test.mjs:162） | 批 B 随 T2′ 改实数 |
| 4 | consistency ① 把首现括注算作裸英文残留 | 本批修（TA11） |
| 5 | 并行的两个副作用：串行增强段同批缺省（handoff.mjs:125）；"全文已裁定保留术语集"同批不可见 | 后者由 T7 兜底（本批）；前者待议 |
| 6 | keep-list scoped 按 chunk 号定位，原文变更 re-keying 后失配 | 登记，与提案 S4① schema 版本化一并考虑 |
| 7 | （TC-A-01 实现期发现，既有行为）glossary 第二列只有 `/` 时主译名为 undefined，投影里渲染成 `undefined` | 登记不改；另立。迁移时按"输出不变"原样保留并钉进回归 |
| 8 | （TC-A-01 实现期发现，既有行为）glossary 同文件有第二张带表头的表时，第二个表头行仍成幻影条目（S2 只处理第一条分隔行） | 登记不改；另立 |

### 1.3 两件 git 动作（TC-A-00，已获授权并执行）

- **master 快进合入交接分支**：`git checkout master && git merge --ff-only handoff/term-consistency && git push origin master`。之后批 A 在 master 上做。
- **提交本机未提交的 595 行**，三笔：translator v3.0.6（5 文件）；xl-translator SKILL.md 并发条目（压缩后）；xl-translator WORKLOG.md 的 P1 观测条目。

为什么必须先做：批 A 要改 SKILL.md 和 WORKLOG.md，这两个文件现在带着未提交改动，不先落定就会出现"批 A 的提交里混着旧改动"。

### 1.4 2026-12-09 追加裁定（TC-A-04 未过门后，用户回复"同意"）

主 agent 汇报停点时给了建议，用户回复"同意"。按建议采用：

| # | 事项 | 采用 | 落在哪张卡 |
|---|---|---|---|
| 7 | 候选规则怎么改 | **多词候选 + 落位放宽到词级包含**，重新标定；过了 30% 才进 TC-A-05。只放宽落位不够（未落位 113 → 43，剩余项里噪声仍占多数） | 待补卡：修订 S3 / S6 后重标 |
| 8 | 等待期间做什么 | 先做只依赖 TC-A-01 的 TC-A-06、TC-A-07；TC-A-05、08、09、10 排在重标之后 | 即行 |
| 9 | glossary 无分隔行分支的表头正则（§10 #4） | 2026-12-08 的"同意"曾按"维持现状"理解；**2026-12-11 用户问明后同意收紧**：无分隔行时，首列去空白、转小写后整格等于 english / english term / term / 英文 / 术语才算表头，`Terminal`、`Determinantal` 这类不再被当表头丢掉；带分隔行的表与 5 个真实术语表的解析结果不变（已核实 5 个真实术语表都带分隔行） | 并入 TC-A-11 收尾实施：`parseGlossary` 的表头判定改一行多一点，补一条 TA1 用例 |

### 1.5 2026-12-12 的三项裁定（原"待用户裁定"；用户逐项明确答复）

| # | 事项 | 现状 | 主会话的建议 | 阻塞什么 |
|---|---|---|---|---|
| A | **小写佐证采不采用** | 已随 TC-A-11 落在代码里并提交；它是裁定 #7 之外新增的机制 | 采用：没有它过不了门（对照 36.6%），有了它 4.2%；真实运行 ≥3 带的真空档一条没少。逐条边际效果在 `calibration-TC-A-11.md` §6 | **TC-A-05**：用户确认之前不进 |
| B | 括注重复要不要豁免文件路径与裸域名（§10 #13） | 按 S9 只豁免带 scheme 的 URL 与精选表左值；真实运行上同 chunk 重复 13 处多是这两类 | 豁免：它们保留英文是天然一致的，不存在译法漂移 | 不阻塞；TC-A-09 写豁免规则前定了最好 |
| C | keep-list 条目只出现在原文标题行、被译成中文算不算违规（§10 #14） | 按 S10 算（"原文含该条目"含标题行） | 维持算违规：标题也是正文，`ROI` 别处保留、标题里译成"投资回报率"就是不一致 | 不阻塞；terminology.md 照现行规格写 |

**裁定（2026-12-12，新会话冷启动时逐项问，用户明确选择；上表保留裁定前的现状与建议备查）**：

| # | 裁定 | 落在哪 |
|---|---|---|
| A | **采用**小写佐证。代价——首字母大写的普通词被文档当专名用的一类不再进候选（夹具的 `Memory`、`Session`、`Tier`，State-of-AI 频次 2 带的 `System 2`）——写进 terminology.md 的"已知局限"，这一类归批 B 的定义句观测（T3） | 代码已在 TC-A-11（be4d462）；**TC-A-05 据此开工**。本记录的提交先于 TC-A-05 的提交（git log 可核） |
| B | **豁免**文件路径与裸域名的括注（跨 chunk 与同 chunk 共用）。判据见 §3 的 S9 修订稿 | **新卡 TC-A-12**（§4.2，排 TC-A-08 之后、TC-A-09 之前）；TC-A-09 的 terminology.md 按修订后的 S9 写 |
| C | **维持算违规**：标题也是正文，S10 不动 | 无改动；terminology.md 照现行 S10 写 |

截至 2026-12-12 没有待裁定的项；其后的裁定见 §1.6，还差用户表态的事见 §0.1。

**实现期新登记的既有问题**（都不在本批修，记下来免得丢）：

| # | 问题 | 来源 |
|---|---|---|
| 9 | `node scripts/status.mjs --help` 退出码是 1 | TC-A-06 实现者顺带看到 |
| 10 | `stripHeadingAnchors` 不识别围栏：围栏内 `# 注释` 后跟斜体行会被当锚行剥掉（S10 要求语义不变，没动） | TC-A-07 |
| 11 | `checkKeepList` 的"原文含该条目"是子串包含（条目 `US` 会命中 `STATUS`）——fork 继承口径，没动 | TC-A-07 |
| 12 | 终检 6.5 段沿用第 6 段的跳过条件（缺译文或缺原文的 chunk 不进聚合），而 status 的 `annotationKeeps` 覆盖全部 chunk；没有译文的违规方不会被改阶段，但 ⚠ 照出 | TC-A-06 |
| 13 | 终检的 chunk 集取自 manifest（`scanWorkdir`），termbase CLI 的 `readWorkdir` 取自 `chunks/` 目录列举。正常状态是同一批文件（TA5-2 的基线用真实 CLI 生成候选件，与终检重推导逐字节一致）。病态下不一致：`chunks/` 里多出 manifest 没登的 chunk 文件时，第 1 段分母复核看不到它，而 CLI 的候选件会多算——终检报"候选件与重推导不一致"，重跑 candidates 消不掉（只是 WARN）；该文件的候选也不进终检判定。同类：第 2 段取目录里第一个 `glossary-*` 文件，CLI 取 `glossary-<title>.md` | TC-A-05 实现者报告；主会话裁定维持现状、登记不改（与 #7、#8 同一处置）——修法要么让分母复核报多余文件（改变既有判定），要么让 CLI 改读 manifest（动 S7 冻结的文件名规则），都另立 |

### 1.6 评估后与清理期间的三项裁定（2026-12-13 ~ 14）

| # | 事项 | 裁定 | 落在哪 |
|---|---|---|---|
| 10 | `US` / `UK` / `EU` 入停用表。第一轮标定把它们分类为噪声后收进"通用缩写与记号"一组（§10 #8），这改掉了 plan-v1 §9"两字母词照样入候选……只有 EU 是真混用"的取舍与 V1 的"两字母全大写词入候选"，当时没有上报 | **接受现状**：留在停用表，不入候选（用户 2026-12-13 确认）。依据：它们是通用地区缩写；State-of-AI 译文里 `美国` 61 处、`欧盟` 12 处，留下英文的只在专名（`EU-27`、`EU AI Act`、`US Government`）与照录的英文标题里，没有 EU / 欧盟混用；改成要检查，每篇提到美英欧的文章都会多出 1–3 条要人工忽略的提示。代价：这三个词单独使用时的译法一致性没有机器兜底 | 无改动；§10 #8 据此追认。两字母全大写词作为一类仍是候选（termbase.mjs 的 `CAPS_SRC`，两个字母起） |
| 11 | 提交、push 与 tag：批 A 收官时打哪个 tag、版本号要不要升（仓库此前没有任何 tag、没有命名惯例；D12 把版本号留给用户定） | **提交并 push**；附注 tag `yiyue31-xl-translator/v0.5.0`，SKILL.md 的版本号 0.4.0 → 0.5.0（用户 2026-12-13 从三个选项里选定，另两个是沿用 0.4.0、日期式不带版本号）。命名从此定为「<技能目录>/v<版本>」的附注 tag，打在该批收官的那笔提交上 | TC-A-13 `782d4e7`、版本号 `a0a93b0`、交接入口 `ab19366`（tag 打在这里）；D12 |
| 12 | `probe/truth/` 下四个未跟踪的 truth 文件（2026-10 ~ 11 留下；此前各批按"新 run+truth 属 S2⑦"的口径没有收进各自的提交，见 `docs/eval-S2.md` 的已知遗留与 `docs/improvement-proposal.md`）怎么处置 | **已交付运行用的提交，试跑残留删除**（用户 2026-12-14 采纳建议）。`soai-r1.json`、`soai-r2.json` 提交：State-of-AI 运行的交接文档引用的就是这两份，终检的探针命中比对靠 `--probe-truth` 传入，不提交则换机或干净检出后该运行重跑终检核对不了探针；`soai-r1` 用现行脚本按同一 run 名已不能原样再生。`r1.json`、`20261105T154111Z.json` 删除：没有已交付运行引用，文件名是试跑形态（不带 `--run` 的时间戳缺省名、只有轮次名），用现行脚本可逐字节再生 | 提交在清理的第二笔。惯例沿用 `714d253`（"补跟踪 … 探针 truth（兄弟文件均已跟踪；终检重入复放依赖）"）：已交付运行的 truth 随运行提交 |

### 1.7 批 B 的五项裁定（2026-12-15）

`plan-TC-B.md` 的 §8 列了五条待裁定、各带一句建议；用户 2026-12-15 回"按建议来"，五条全部按建议裁定。取证的数字在计划的 §2，评审的取舍在它的 §10。

| # | 事项 | 裁定 | 落在哪 |
|---|---|---|---|
| 13 | T3 定义句观测做不做（plan-v1 把它列在批 B：线索词 + 标记的词，只出清单与 WARN） | **不做机械观测**；线索词写进 Step 2 评审 subagent 的一条检查（called / known as / termed / defined as / we call / refers to 各 grep 一遍，读那几句，看被界定的词有没有入表）。依据：放宽线索词重量过，5 篇 12 句线索句、6 句是真定义，被界定的词里只有 1 个没登记（`System 2 / System 1`）；机械清单每篇 0–7 句、一半是噪声。那 1 个正是小写佐证看不到的一类（§0.5），评审读那几句就抓得到；译者回传落地后也是这一类的信号。代价：这一类没有机器兜底 | S22（`analysis.md` 的评审检查；`terminology.md` §1 的"归定义句观测"改指它）；TC-B-06。plan-v1 的批 B 范围因此缩小 |
| 14 | 审校包的附件预算 3,800B → 6,700B | **接受**。投影带义项后 30 件投影的峰值 4,216B：预算常量 1,400 → 4,300，附件上限 3,800 → 6,700；审校单元包的 40,000B 上限不动。代价（已向用户披露）：按 plan-TC-B.md §2.4 估，最大的审校单元包约 37.8KB（State-of-AI c01），30 件里 6 件余量不足 10%；术语表更大的文档会撞 40KB，出口是"首审切半送审" | S16；TC-B-02；TB9 |
| 15 | 两处早拦（plan-v1 写的是"未归并终检硬判清零"与"术语表变更出 WARN、不回退阶段"） | **都往前拦**：① 回传未归并、与表不一致、不在译文里 → Step 5 机械校验就 FAIL（处置是补登记或改台账，不动译文；登记类 FAIL 不写 `reject` 事件，D17）；② 术语表变更后投影正文变了的 chunk → status 把阶段回到 `verify`（D19）。依据同 D5：只放终检是最贵的暴露点；①早报才能让同批并行的后一个 chunk 用上新表，②不回退的话 chunk 会带着旧表走完审校、统稿、冷读、pm-review，终检才报 `term-fidelity` | S18、S19、S20；D17、D19；TC-B-01、TC-B-03、TC-B-04 |
| 16 | 译者回传的终态与"跨 chunk 一词多译"（评审新增的待裁定项） | **`ignored` 仍是回传的终态**（plan-v1 的设计；评审架构位"ignored 对回传不算归并"的建议不采纳）；**入表之后，别的 chunk 回传的译法与表不一致 → 直接 FAIL**（`conflict`），不另出清单（v0 的"未归并多译清单"撤回）；归 `ignored` 的键不再比多译。为什么：普通词组（"state-of-the-art"）入表会让 R8-c 过度约束，ignored 是它们的正当去处；只看英文有没有登记的话，入表即清，等于对"两个 chunk 各译各的"一字不报；归 ignored 是主 agent 的显式决定，理由写在 ignored 里 | S18；TC-B-01；TB3 |
| 17 | 登记类失败的半径文案（§10 #19 的悬案） | **加第三档**：终检摘要、pending.md 菜单、REPORT 结论在"FAIL 里只有登记类检查（`term-coverage`、`return-merged`、`return-format`）"时写"登记类：补登记后重跑终检（回传类先重跑 Step 5）——不作废译文、不重审"；混有别的 FAIL 时照旧（scoped / global 两档）。为什么：此前只有两档，登记类会被写成"回退 Step 6/7 + 接缝复查 + pm-review 重生成"，照做等于白走一轮 | S21；TC-B-05；TB8。§10 #19 的半径文案就此结案 |

版本号与 tag 不在这五条里：批 B 收官时按 D12 另问。

### 1.8 评估后的两项裁定（2026-12-17）

批 B 的独立评估（`evaluation-TC-B.md` §3.2、§3.3）带出两项，各给了 A（代码不动）/ B（改代码）两个去向并建议 B；用户 2026-12-17 回"同意"，两项都按建议裁定。

| # | 事项 | 裁定 | 落在哪 |
|---|---|---|---|
| 18 | 升级前的校验记录（没有 `projectionSha` 键）在 status 里"一律不判"（S20；§10 #30 ⑥）——按项目约定是为旧结构保留的兼容分支，这个例外没有单独要过 | **改掉：缺键按 null 处理**。记录没有这个键时与值为 null 同样出一条"没带投影（R8-c 未执行）——带 --projection 重跑"的汇总提示；复检后提示消失、投影三条生效。代价：这条提示对升级前确实带过投影的 chunk 理由不准。为什么：项目约定以不做兼容为默认；S15 对同类旧产物（升级前的落盘投影）就是"照报、重跑即消" | TC-B-08；S20 的括注订正 |
| 19 | 合并之后，投影变更把 chunk 回到 `verify` 只剩 ⚠、不进队列——S20 末条"阶段回 verify 后队列自然给出 verify-mech 的动作"只在合并前成立；批 A 评估 §3.4 第 1 条已就括注重复报过同一缺口 | **改掉：队列在所有阶段都先给回退 chunk 的动作**。`buildQueue` 在全局阶段先找阶段是 translate / adjudicate / verify 的 chunk（residue 不算），有就给它的动作，再轮到冻结窗补审队列与全局动作；人话段对这种目录不再写"全部 N chunk 过审"。为什么：裁定 #15 与 D5 要的都是往前拦，合并后只剩提示与它们的理由相悖；一处改动补齐两个缺口 | TC-B-09；S20 末条、S9 的说明订正 |

这两张修复卡由评估会话自己做、自己验收（与 TC-A-13、§10 #24 同类偏离）：问题是它查出来的，代码位置与夹具都在上下文里。验收不因谁实现而省；下次独立评估重点抽核这两张卡的产物。

**同日的两项答复**（主会话就开工前的两件事给出建议，用户回"同意"，都按建议）：① 规划的三件——`plan-TC-B.md`、`measure/measure-b.mjs`、本文的批 B 部分——单独提交一笔入库（§0.1 表里的"批 B 规划"）；② 批 B 沿用 D15：每张实现卡（TC-B-01–06）完成并通过自身验收后提交一笔，**不 push**；push 与收官时的版本号、tag 一起等用户开口。

### 1.9 抽核后的一项裁定（2026-12-18）

批 B 两张修复卡的抽核（§4.2 的"抽核"行）带出一条范围外的发现（§10 #35）。抽核给了两个去向——接受并登记为已知局限、直接打 tag；或另立卡修掉（tag 打在修复前或后都行）——并建议"先打 tag、另立卡排下一批"；用户 2026-12-18 回"同意"，按建议裁定。

| # | 事项 | 裁定 | 落在哪 |
|---|---|---|---|
| 20 | 合并后回退的 chunk 改了译文、过了 Step 5 落在 `re-review` 时，`merged` 阶段不排补审、人话仍写"全部过审"——既有行为（批 A 的 TC-A-06 起），不是 TC-B-08 / TC-B-09 引入的；卡面与 §10 #34 ② 明确把 review / re-review 排除在外 | **先打 tag，另立卡排下一批。** 为什么这样建议：它是旧行为，v0.6.0 没有让它更糟；修它要动队列与人话，还有三件产品口径的事要先定（写在卡上），值得单独立卡，不塞进已评估过的这一批 | tag `yiyue31-xl-translator/v0.6.0`（打在收官那一笔上，已 push）；卡在 §4.3（暂名 TC-C-01，未开工） |

## 2. 相对 plan-v1 的新增决定

实现后的独立评估拿这一节对账。执行中再有偏离，登记到 §10。

| # | 决定 | 理由 |
|---|---|---|
| D1 | 新模块叫 `termbase.mjs`，只依赖 node 内建与 `./cli-guard.mjs` | handoff.mjs 已 import status.mjs；新模块若反向 import 即成环 |
| D2 | `enVariants`、`parseLedger`、`parseSpecialPhrases` 迁入 termbase，原处再导出 | 单一事实源；现有 import 方与测试不改路径 |
| D3 | 候选件路径 `termbase/candidates-<title>.md`；CLI 两个动词 `candidates`（生成）与 `coverage`（只读判定） | 生成与判定分开：判定零副作用 |
| D4 | 终检新检查：check 名 `term-coverage`，scope 字面值 `"global"` | final-gate.mjs:313 的 scope 只有 `global` 或 chunk 号 |
| D5 | 括注重复：违规方的 chunk 阶段回 `adjudicate`，并出 ⚠ 提示；residue 阶段不被覆盖；队列在所有阶段都先给违规方的 adjudicate 动作（2026-12-17 订正，TC-B-09——此前只在合并前经队列生效，批 A 评估 §3.4 第 1 条） | 只提示不拦截会拖到终检才暴露；residue 是更强的停修信号 |
| D6 | 括注归一键 = 小写 + 去词尾 s（词尾 s 前不是 s/i/u 时） | 让 «agent» 与 «Agents» 同判 |
| D7 | keep-list 正文保留用大小写保持的单复数变体匹配 | 条目 `IDs`、正文 `ID` 是合法形态；已知误差见 S10 |
| D8 | consistency ① 的散文视图改用 verify-mech 的 `stripMechanical` | 与 en-residue 检查同一个视图，不再各算各的 |
| D9 | `termbase/` 在 draft 导入边界里归"受"类 | 候选件可重生成，批 B 的回传台账是人工件 |
| D10 | 不改 `fingerprint()`（status.mjs:465）——批 B 起有例外，见 D16 | 加字段会改变全部夹具的 status.md 头部；台账变更总伴随译文变更，指纹已随之变化（术语表与回传件不满足这个前提） |
| D11 | 标定是关卡：噪声占比 >30% 且两轮调不好就停，上报用户 | 规则没在真实语料上量过 |
| D12 | SKILL.md 版本号在批 A 期间不动；2026-12-13 收官时由用户定为 0.5.0（§1.6 #11）。批 B 同样：收官时由用户定 | 是否递增由用户定 |
| D13 | 标题行不产生候选，但已入候选的词在标题行里的出现计入频次 | 否则正文 2 次、标题 1 次的专名会从关卡下溜走——State-of-AI 的 Zuckerberg 正是如此（最初的导火索） |
| D14 | "同 chunk 重复"以译文里同一括注的出现次数为准，不看台账行数 | 台账解析返回集合，相同的行被折叠；读者看到的是译文 |
| D15 | 每张实现卡完成并通过自身验收后提交一笔，message 以任务ID 开头；批 B 沿用，提交不 push（用户 2026-12-15 同意，§1.7 末） | 多张卡改同一文件，事后拆不开 |
| D16 | `fingerprint()` 加术语表 sha 与回传件摘要——D10 的例外 | D10 的前提"台账变更总伴随译文变更"对术语表不成立；不进指纹，只改术语表之后 status.md 的视图已陈旧（阶段回了 verify）而指纹不变 |
| D17 | 登记类 FAIL（fails 全是 `return-merged` / `return-format`）不写 `reject` 事件 | `reject` 数的是译文被打回的次数；回传在归并前必 FAIL 一次，占"同 chunk 打回 ≤2"的额度没有意义 |
| D18 | 回传检查用的登记表自动读（目录序第一个 `keep-list-*.json`；给了 `--keep-list` 则优先）；既有 keep-list 检查的输入不变 | SKILL.md Step 5 的调用行没有 `--keep-list`；不自动读，keep-list 与 ignored 里已登记的回传会被成批误报"未归并" |
| D19 | verify-results 记录新增 `projectionSha` = 投影正文（去掉锚行）的摘要，不是 plan-v1 写的 `glossarySha` | status 要判的是"这个 chunk 的投影在它校验之后变没变"；术语表 sha 一改，全部 chunk 的投影文件都变，分不出谁真受影响 |
| D20 | 回传件每次翻译都写（覆盖）；`retranslate` / `restart` 清掉它 | 不写的话重翻后旧台账滞留，对已经不存在的译法报 FAIL |

实现后的订正：D1 的依赖图漏了既有的 verify-mech → status 边，订正见 §3 的 S1 与 §10 #12。 D16–D20 是批 B 的（2026-12-15 定稿，出自 `plan-TC-B.md` §9）；D10 对术语表与回传件不适用，以 D16 为准。

## 3. 规格（冻结接口——先定接口再编码）

行号以 2026-12-08 工作区为准，之后多个文件改过，按名字定位。S1–S13 是批 A 的规格，全部已实现：S2、S3、S6 含 2026-12-12 的修订稿（TC-A-11）；S9 有 2026-12-12 的豁免修订稿（TC-A-12）与 2026-12-13 的修订（同 chunk 计数先剥标题双语锚行，TC-A-13）。S14–S22 是批 B 的规格，行号以 `5316ad0`（2026-12-15）为准。

### S1 模块与依赖方向

- `scripts/termbase.mjs`：`import` 只允许 `node:fs`、`node:path`、`node:crypto`、`node:url`、`./cli-guard.mjs`。**禁止** import status.mjs、handoff.mjs、verify-mech.mjs、final-gate.mjs。
- 依赖图（改后；2026-12-09 按 TC-A-06 订正，原图漏了既有的 verify-mech → status，见 §10 #12）：status → termbase；verify-mech → status、termbase；handoff → termbase、status；consistency → termbase、verify-mech；final-gate → termbase、handoff、verify-mech、status。**status 不得 import verify-mech**（verify-mech.mjs 已 import status.mjs，反向即成环）——status 要用的函数放 termbase。
- 运行时封闭集 scripts 12 → 13；termbase.mjs 的 CLI 入口接 `symlinkCliGuard`（同其余脚本，经 symlink 调用 exit 4）。

### S2 glossary 解析

`parseGlossary(text)` → `[{ en, zh, aliases }]`。现行为（handoff.mjs:38-50）保留：`[KEEP]` 条目跳过；第二列按 `/` 拆成主译名与别名；首列或次列为空的行跳过。

改一处——表头识别由"首列字面等于 `english term`"改为**结构化**：
- 取所有以 `|` 开头的表格行。找到第一条分隔行（首列去空白后只含 `-` 与 `:`，如 `|---|`、`| :---: |`）。分隔行及其之上的表格行全部视为表头，跳过。
- 没有分隔行：第一表格行的首列**整格**是表头词才跳过（去空白、转小写后由 english / term / 英文 / 术语 构成，可组合，如 `English term`、`英文术语`），其余照常。（2026-12-12 按 §1.4 #9 收紧：原为未锚定的 `/english|term|英文|术语/i`，会把 `Terminal` 这类首行条目当表头丢掉。）
- 表头之上的非表格行（`#` 标题、`<!--` 注释）本来就不以 `|` 开头，自然跳过。

### S3 候选提取

> **2026-12-12 修订稿（TC-A-11）——以本段为准；完整规格（正则全文、停用表分组、代码全文）在 `docs/term-consistency/calibration-TC-A-11.md` §8.1、§8.3。下面的初稿已被取代，仅作记录。**
>
> - **候选单元是名字跨度**：camel / caps / medial 三种形状的名字词元，可带"单个大写字母 + 连字符"前缀与"连字符 + 大写或数字"的尾段、版本号；同一行内，相邻词元隔恰一个空格或连接符（`&` `+` `·`）并入，数字词元（版本号、参数量）并入——`Claude Code`、`GPT-5.5`、`V-JEPA 2.1`、`Gemma 3 270M`、`Hellman & Friedman` 各是一条。`term` 是跨度的原文，可以是多词串；一个词元的出现只属于它所在的那一个跨度，**碎片不再是候选**。
> - 小写词不是词元，不跨行；跨度不以句首功能词起头（起头的功能词剥掉）；位置规则作用于跨度的起点（白名单，camel / caps 起头免检）；停用：单词跨度看词元，多词跨度只在词元全部停用或整串在表时丢弃（`AI Safety Institute` 这类以停用词开头的真名字不被静默丢掉）。停用表 258 条，新增两条多词地名。
> - **小写佐证**：候选的字母词（全大写的除外）全部在同一语料的视图文本里以小写整词出现 → 淘汰（文档把它当普通词用）。代价：首字母大写的普通词被文档当专名用的一类（夹具的 `Memory`、`Session`、`Tier`）不再进候选，归批 B 的定义句观测（T3）。
> - 不变：`extractTermCandidates` 的签名与返回结构、`chunk-(\d{2,3})X?-`、视图五步剥离、D13、确定性。


### S4 候选件格式（冻结）

`renderCandidates(candidates, { originalSha, chunkCount })` → 字符串。列出**全部**候选（不限频次）：

```
# 机器生成（termbase.mjs）——勿手改；重跑覆盖
# 源锚：原文 sha <12hex>｜chunk <N> 个｜候选 <M> 个
| 候选 | 频次 | 首现 chunk | 类别 |
|---|---|---|---|
| CoreWeave | 12 | 03 | camel |
```

首现 chunk 两位补零。

### S5 登记表读取

keep-list JSON 新增可选键：

```json
"ignored": [ { "term": "July", "reason": "月份" } ]
```

`loadRegistry(keepListPath)`：读盘并解析；失败抛 Error（文案同 loadKeepList，verify-mech.mjs:162-182）。返回 `{ keep, properNouns, abbreviations, scoped, ignored }`——前四键与 `loadKeepList` 相同，所以可以直接当 keepList 传给 `verify()`。`ignored` 缺省为 `[]`；元素缺 `term` 或 `term` 为空白的丢弃。

### S6 落位判定

> **2026-12-12 修订稿（TC-A-11）——以本段为准；完整规格在 `docs/term-consistency/calibration-TC-A-11.md` §8.2。下面的初稿已被取代，仅作记录。**
>
> - `resolveCoverage(candidates, glossary, registry, { minFreq = 3, contained = null })`：签名与返回结构不变，选项新增 `contained`。落位规则在下表之上加一行：**term 在 `contained` 里 → 落位（计入 resolved）**。其余各行、`unresolved` 元素结构、四类 `warns` 与考察范围都不变；仍不做无条件的子串包含。
> - **`contained`（语境内的词级包含）**：候选的**每一处**出现都被单条已登记多词条目（glossary 的 `en`、keep 三列表；含 ≥2 个字母数字段；`ignored` 与 `scoped` 不参与）的一处出现包住，才算落位。条目出现按空白拆段、不跨行、大小写不敏感、两端以字母数字为界、后面不紧跟 `.数字`。为什么是"每一处"：单独使用了 19 次的 `Google` 不因登记了 `Google DeepMind` 落位——单独使用就是缺口；而 `SK` 的每一处都在 `SK hynix` / `SK Telecom` 里，落位。
> - `judgeCoverage` 的签名与返回不变：内部一次扫描同时得到候选与出现位置，再以 `{ minFreq, contained }` 调 `resolveCoverage`。


### S7 CLI

```
node termbase.mjs <workdir> --verb candidates [--json]
node termbase.mjs <workdir> --verb coverage   [--min-freq N] [--json]
```

- 目录自读，不经 scanWorkdir：`original-<title>.md` 定 title；`chunks/` 下文件名匹配 `chunk-(\d{2,3})X?-` 的按 NN 排序；`glossary-<title>.md`；`keep-list-<title>.json`。
- `candidates`：写 `termbase/candidates-<title>.md`（先写 `.tmp` 再 rename）。
- `coverage`：**只读**，不写任何文件。先解析登记表，再 `resolveCoverage`。人话输出：一行结论，然后逐条列 unresolved（`- 候选「X」…未落位…`），再逐条列 warns（`⚠ …`）。
- 退出码：`0` 正常（coverage 无 unresolved）；`1` coverage 有 unresolved；`2` 工作目录异常或登记表解析失败；`4` symlink 调用。
- `--json`：`{ candidates, outPath }` 或 `{ unresolved, warns, examined, resolved, minFreq }`。

### S8 终检：候选覆盖（零信任重推导）

在 final-gate.mjs 第 2 段（:350-378）之后、第 3 段（:380）之前新增：

```
// ---- 2.5 术语候选覆盖（global；零信任：候选与落位均从原文 × 登记表重推导，不读 termbase/candidates）----
```

- :331-337 的 `loadKeepList(keepPath)` 换成 `loadRegistry(keepPath)`；解析失败的既有 `push("global", "params", …)` 不变；keep-list 文件不存在时 keepList 仍为 null，S6 按空表处理。
- 候选从 `inv.chunks` 的原文重算（S3）；落位判定用 S6，`minFreq` 固定 3（标定改了就同步改并登记 §10）。
- 每条 unresolved → `push("global", "term-coverage", message)`，message 逐字：

  `候选「${term}」（频次 ${count}，首现 chunk ${nn2}，${kind}）未落位${理由为空 ? "（ignored 理由为空）" : ""}——补 glossary 行 / keep-list 条目 / ignored 带理由后重跑终检（不作废翻译成果）`

- 每条 warn → `warns.push(...)`。
- 落盘候选件若与重推导不一致 → `warns.push("候选件与重推导不一致——判以重推导为准，建议重跑 termbase.mjs --verb candidates")`（同投影的先例，:367-370）。
- 文件头注释的检查清单补一项；`printHelp` 补一行。

它会计入"连续 FAIL ≥3 → PENDING-USER"（:621-635），不豁免。

### S9 括注重复

归一键：`annoKey(s)` = 小写后，若以 `s` 结尾、前一个字符不是 s/i/u、长度 >3，则去掉词尾 s。以下两类括注一律跳过：以 `http://` 或 `https://` 开头的；在精选表左值集合（`exempt`）里的。

> **2026-12-12 修订（用户裁定，§1.5 的 B）——豁免加一类：文件路径与裸域名的括注。** 为什么：它们在译文里原样保留是天然一致的，不存在译法漂移；按原规格，真实运行上同 chunk 重复 13 处里有 10 处是这一类（§10 #13），重跑时会多报一批 annotation-dup。跨 chunk 与同 chunk 共用——判定只有 `isExemptAnnotation` 一处，status.mjs 与 final-gate.mjs 不动。
>
> - **判据**（termbase 纯函数 `isPathOrDomain(s)`，作用于去首尾空白后的括注串）：不含空白，且满足其一——
>   - **裸域名**：`^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:/\S*)?$`（`airstreet.com`、`press.airstreet.com`、`airstreet.com/event`）；
>   - **文件路径**：含一个带扩展名的文件名段——`(?:^|[/\\.])[A-Za-z0-9_-]*\.[a-z]{2,10}(?=$|[/\\?:#])`，且该段的**主干不是大小写混合**（全小写、全大写或不含字母；主干 = 该段去掉起首的 `/`、`\` 或 `.`，再去掉末尾的扩展名）。例：`plan.md`、`settings.json`、`.env`、`.claude/settings.json`、`.claude/agents`、`docs/foo/bar.md`、`CLAUDE.md`、`.claude/skills/secure-api-review/SKILL.md`。
> - **为什么这样设闸**：豁免一个真术语括注等于漏掉一次重复检查，所以只认"小写扩展名 + 主干不混合大小写"。`Node.js`、`Next.js`（主干混合大小写）是产品名，不算；`ASP.NET`（扩展名是大写）不算；`GPT-5.5`（点号后是数字）、`Claude 3.5 Sonnet`（含空白）不算；`and/or`、`chunks/03`（没有点分扩展名段）不算。判据作用于**原串**而不是归一键——`annoKey` 会把大小写抹平，判据需要原串的大小写。
> - **量过的结果**（纯函数、只读，5 个已交付运行）：同 chunk 重复 13 处 → 3 处，剩下的是真实术语 `RSI` ×2、`Reasoning` ×3、`Reasoning` ×2。初稿写的是"整串不含大写字母"，量出来只降到 6 处——漏掉三个全大写的文件名（`CLAUDE.md`、`SKILL.md`、`REVIEW.md`），冻结前改掉了。
> - **已知局限**（写进 terminology.md）：不含任何点分扩展名段的路径（`chunks/03`）、带大写扩展名的文件名、主干混合大小写的文件名（`MyComponent.tsx`、`Claude.md`）不在豁免内，照常计入重复；全小写写出的带点产品名（`node.js`、`asp.net`）会被当成文件名豁免。

> **2026-12-13 修订（独立评估发现，用户确认修；TC-A-13）——同 chunk 的计数先剥标题双语锚行。** 为什么：锚行是英文标题照录，其中自带的括号（`*… recursive self-improvement (RSI)*`）不是译文括注；不剥则同 chunk 里这个术语唯一的一处真括注会与它同键、被报成重复（State-of-AI c01 实有），status 把阶段打回 `adjudicate`、终检报 `annotation-dup`，而照提示"只留首处"修不掉——首处是真括注，第二处按契约不能改。与 S10 同一条理由：锚行是原文照录，不算译文。
>
> - **做法**：`stripHeadingAnchors` 的函数体迁入 termbase.mjs、verify-mech.mjs 原处再导出（D2 的先例；termbase 不能反向 import，会成环）；`duplicateAnnotations` 在 `stripHeadingAnchors(text)` 上取括注。status.mjs 与 final-gate.mjs 的调用点、文案、跨 chunk 路径（按台账保留集判）都不动。
> - **量过的结果**（纯函数、只读，5 个已交付运行）：同 chunk 重复 3 处 → 2 处，剩下 weight-space 的 `reasoning` ×3、×2（列表标签里真实反复出现的括注）。

**跨 chunk**——termbase 纯函数 `findDuplicateKeeps(ledgers, { exempt })` → `{ cross: [{ key, owner, violators }] }`。`ledgers = [{ nn, keep: Set<string> }]`，`keep` 即 `parseLedger(text).keep`（是集合）。同一键出现在 ≥2 个不同 chunk 的保留集里 → 一条 cross，owner = 最小的 chunk 号，violators = 其余。

**同 chunk**——verify-mech.mjs 导出 `duplicateAnnotations(text, { exempt })` → `[{ key, count }]`：用 `fenceAwareAnnotationMatches(text)`（:99-104，返回带重复的数组）取译文里的括注内容串，按 `annoKey` 计数，只留 count ≥2 的。**判据是译文里同一括注出现 ≥2 次，不看台账行数**（D14）。
（2026-12-09 订正：`fenceAwareAnnotationMatches` 与 `duplicateAnnotations` 的**实现**迁入 termbase.mjs，verify-mech.mjs 在原处再导出——import 路径与导出名不变；否则 status.mjs 调它会成环，见 §10 #12。2026-12-13 订正：取括注前先经 `stripHeadingAnchors` 剥标题双语锚行，见上方修订与 §10 #24。）

**status.mjs**：
- `scanWorkdir`（:366）增两个字段：`inv.annotationKeeps`（Map，chunk 号 → 该台账的保留集；台账文件缺失则为空集）与 `inv.specialPhraseEns`（精选表左值集合）。
- `deriveState`（:482）：逐 chunk 推导之前算 cross；逐 chunk 内算 `within = duplicateAnnotations(t.text, …)`（无译文则空）；合成 `st.annotationDups = { cross, within: [{ nn, key, count }] }`。
- 逐 chunk 阶段推导（:507-550）末尾，在 residue 覆盖（:545-548）之后加一层：`s.stage !== "residue"` 且该 chunk 是 violator 或有 within 记录 → `s.stage = "adjudicate"`。
- 提示走 `st.warnings`（不要新开渲染通道——`plainLines`:866、`renderColdStart`:992、`--json`:1234 与 `plainSelfCheck` 的 ⚠ 行数断言 :901-902 都自动跟着走）：
  - cross：`括注重复：「${key}」全文已在 chunk ${nn2(owner)} 首现保留，chunk ${nn2(v)} 须回 Step 4 删除该标记`
  - within：`括注重复：chunk ${nn2(nn)} 译文里「${key}」出现 ${count} 次——回 Step 4 只留首处`

**final-gate.mjs**：第 6 段（:471-496）循环里已逐 chunk 解析台账、也拿得到译文，收集后紧接新增：

```
// ---- 6.5 括注重复（T7；scoped/chunk）----
```

- cross：每个 violator → `push(v, "annotation-dup", \`括注重复：「${key}」全文已在 chunk ${nn2(owner)} 保留，本 chunk 再现应删除标记（首现 c${nn2(owner)}）\`)`
- within：`push(nn, "annotation-dup", \`括注重复：「${key}」在本 chunk 译文出现 ${count} 次——只保留首处\`)`
- 豁免同上。

**夹具随规则更新**（阻塞项 B1）：`scripts/test/unit/status.test.mjs:96` 的 `pushThroughVerify` 给每个 chunk 写同一条 `- «alpha» → 保留`。按本节实现后，凡把多个 chunk 推完的用例都会因 «alpha» 重复保留而变红（如 :469 起的 chapterMap 用例断言 `global === "ready-merge"`）。处置：该夹具的台账行改成 `- «alpha-${n}» → 保留`；个别用例若依赖字面 «alpha»，在该用例内覆盖。这是夹具跟随新规则，不是放宽检查。

### S10 keep-list 正文保留

**抽取**（verify-mech.mjs）：把 `stripMechanical`（:207-236）第 ① 步"标题双语锚行"（:212-219）抽成导出函数 `stripHeadingAnchors(text)`，语义不变：每个标题行（`^#{1,6}\s`）**之后的首个非空行**（中间的空行跳过）若为独占一行的 `*…*`，该行置为空格。`stripMechanical` 改为调用它。

**新检查**（`verify()` 内，第 4 项 keep-list 之后）：

- `check: "keep-list-body"`。
- 对每个 keep / properNouns / abbreviations 条目（scoped 条目按 `chunkNn` 过滤，规则同 checkKeepList）：原文含该条目，而 `stripHeadingAnchors(translatedText)` 不含它的任一 `surfaceVariants` → FAIL。
- message：`keep-list 条目只出现在标题双语锚行、正文未保留：${term}（锚行是原文照录，不算译文保留）`；`detail: term`。
- `surfaceVariants(term)`（termbase，大小写保持）：term 本身、复数形（词尾 y → ies；s/x/z/ch/sh 结尾加 es；其余加 s）、单数形（小写 s 结尾且前一字符不是 s/i/u 时去 s）。去重。
- **只剥锚行**，不剥代码与 URL——keep-list 条目本来就住在那里。
- 既有 `checkKeepList` 与 `keep-list` 检查（:483-487）一字不改。
- 已知误差：`News` 的单数形是 `New`，正文出现独立的 `New` 会让 `News` 被判已保留。验收不覆盖这一类；写进 terminology.md。

### S11 Step 8 清单（consistency.mjs）

- ① 的散文视图由 `proseOnly(mergedText)` 改为 `stripMechanical(mergedText)`（剥括注对、锚行、代码、URL、HTML 标签）。
- ① 表加两列，表头：`| 术语 | 已定译法 | 正文裸英文出现次数 | 原文出现次数 | 译名出现次数 |`。
  - `runConsistency` 读 `chunks/`（文件名匹配同 S7）拼成 `originalText` 传给 `buildChecklist`；没有 `chunks/` 目录则传 null。
  - 原文出现次数 n：`originalText` 剥围栏、行内代码、URL（正则同 S3）后，整词、单复数归一计数；`originalText` 为 null → `—`。
  - 译名出现次数 m：`stripHeadingAnchors(mergedText)` 中主译名与别名的出现次数之和。
- ⑧ 处置混用清单：**默认不接入**。仅当 TC-A-04 的结论是接入时才做。定义：对象是不在 glossary、也不在 keep 三列表的候选（含 ignored），频次 ≥2。混用 = 剥括注对与标题锚行后，该英文串在部分 chunk 的译文里原样出现、在另一部分 chunk 里不出现；或在单个 chunk 里的出现次数少于原文出现次数。

### S12 draft 导入边界

import-draft.mjs 的 `BOUNDARY`（:54-87）"受"类末尾（:67 之后）加一行：`{ re: /^termbase$/, act: "keep" },`。

### S13 文档与字节

| 文件 | 改动 |
|---|---|
| `SKILL.md` Directory 行 | scripts（13）补 `termbase.mjs`；references（16）补 `terminology.md` |
| `SKILL.md` Step 2 | 关卡行补"候选零未落位（`termbase.mjs --verb coverage`）" |
| `SKILL.md` Step 4 | 关卡行补"括注无重复保留" |
| `SKILL.md` Step 5 | 补一句正文保留判定 |
| `SKILL.md` 横切机制 | 一句指针指向 terminology.md |
| `references/terminology.md`（新，≤6,000B） | 候选三类与停用表终稿、小写佐证及其已知局限（§1.5 的 A）、落位三选一、ignored 格式、两条 CLI 用法、括注重复规则与豁免（含文件路径与裸域名，S9 修订稿）、正文保留规则与已知误差、Step 8 清单 ① 两列的口径与已知局限（§10 #20） |
| `references/analysis.md` | Step 2 增：先跑 `--verb candidates`，评审 subagent 逐条落位，`--verb coverage` 过了才进下一关 |
| `references/adjudicate-prompt.md` | "全文唯一"条补一句：并行批内看不到同批裁定，重复由 status 与终检拦，打回归非首现 chunk（why 同条现有） |
| `scripts/test/README.md` | 新表 `## TC-A 判据`（§5），放在 `## S3b 判据` 之后、`## 维护规约`（:282）之前；目录结构树（根是 `scripts/test/`）补 `unit/termbase.test.mjs`——运行时脚本 `termbase.mjs` 不在这棵树里；GR5 行（:259）"11 个 CLI"改"12" |
| `docs/WORKLOG.md` | TC-A 批次条目 |

字节：SKILL.md 净增估计 150–250B。TC-A-00 先把它压到 ≤19,900B，TC-A-09 付清新增后须 ≤20,000B（目标 ≤19,950B）。压缩只动措辞，按项目 CLAUDE.md 的三层规则：保留 goal-why，删复述、动机史与装饰。候选来源：并发条目在"执行者"注（:29）与横切机制（:115）各写了一遍，合并为一处；两处对"交付即止 / 双语对照"的重复表述。

**S14–S22 是批 B 的规格**（2026-12-15 定稿：`plan-TC-B.md` v1 经三角色评审后逐字并入，评审取舍见它的 §10；行号以 `5316ad0` 为准，按名字定位。其中写的 `§2.x`、`§8 第 N 条` 指的是那份计划的节号——取证与当时的待裁定项，不是本文的节号。之后要改规格，改这里，不改计划：计划的 §3 留作评审过的原文）。

### S14 glossary 的义项读取（termbase）

`parseGlossaryContexts(text)` → `Map<string, string>`：键是条目英文（与 `parseGlossary` 的 `en` 逐字相同），值是第三列去首尾空白后的串。只收 `[KEEP]` 之外、第三列非空的行；表头跳过规则同 S2。

- 实现上把行匹配的正则扩出可选的第三格，两个函数共用同一个行迭代。**`parseGlossary` 的返回形状与结果一字不变**——为什么不直接给它加字段：TA1 等二十多条断言用 `deepEqual` 比较 `[{ en, zh, aliases }]`，加字段全部变红；S2 又把这个形状冻结成了终检与 coverage 的输入。工程师位用候选正则在 5 份真实表与 18 组边界输入上实跑过：条目逐字相同。
- 钉死的边界：第三格去空白后为空的不收；只取第三格，多出的格丢；第三格须以 `|` 收尾才取（与行匹配正则一致；真实表 0 例无尾竖线）；同一 `en` 两行都有义项时后者覆盖（一条一译的表本就该被双选打回）。
- 已知局限：第三格里的 `\|` 让值在反斜杠处截断（HANDOFF §1.2 #7 一族的既有问题）。

### S15 投影带义项（handoff.mjs；终检重推导）

- `renderProjection(entries, { glossarySha, chunkSha, nn, contexts = null })`：`contexts` 是 S14 的结果。条目行之后，若该条目有义项，紧跟一行 `# 语境：${clip(义项)}`。`contexts` 为 null 或取不到时不出这一行，**此时输出与现在逐字节相同**（无义项的条目投影不变；既有调用不传 `contexts` 就不受影响）。
- `clip(s)`：折叠空白并去首尾；超过 120 个字符（按字符串长度计，与既有截断同口径）截到 119 加 `…`。为什么是 120：§2.1 量出 774 条次里只有 3 条超过 120，再往下截省不了体积。
- `runHandoff` 读术语表后调 S14，逐 chunk 传 `contexts`。
- 终检第 2 段的重推导同样要传——不传，落盘件与重推导在每个含义项条目的 chunk 上都"不一致"，全是假 WARN。两处选术语表文件用同一条规则（目录序第一个 `glossary-*`，handoff.mjs:179 与 final-gate.mjs:347 本来就一致）。
- `parseProjection` 不动（`#` 行本来就忽略），R8-c 的输入不变。
- 冻结格式补一句（HANDOFF §0.4）：条目行之后可跟一条 `# 语境：` 行，属注释。
- 已知效应：升级前生成的落盘投影不含义项行，终检会对它们报"投影不一致"的 WARN——重跑 handoff.mjs 即消；不做兼容（项目约定）。

### S16 审校包预算（sizes 档 3b）

handoff 投影的预算常量 1,400 → **4,300**（§2.1 的峰值 4,216B 上浮到整百——是 5 个运行的峰值，不是上界）；附件预算上限 3,800 → **6,700**（风格卡 ≤2,000 + 投影 4,300 + brief ~400）；审校单元包的 40,000B 上限不动——夹具口径（估数）31,785B → 约 34,685B。文件头注释、档 3 的判据文案（scripts/test/README.md:160）与断言文案同步。

### S17 回传台账（格式冻结；人工件）

- 路径 `termbase/return-chunk-<NN>.md`，NN 两位补零；文件名须合 `^return-chunk-(\d{2,3})\.md$`。
- **每次翻译都写、覆盖**：译者交稿时写；没有表外自定术语就只写一行 `# 无表外术语`。为什么要总是写：重翻后新译文没有表外术语时，旧台账若留在原地，会对已经不存在的译法报 FAIL。
- 每行 `English :: 本 chunk 译法`，与投影同一种行语法；`#` 起头的行（含缩进的）与空行忽略。
- `parseReturnLedger(text)`（termbase 纯函数）→ `{ entries: [{ en, zh }], bad: [string] }`：取第一个 `::`，两侧去空白后都非空才算一条；`zh` 里的 `|` 不拆别名（它就是这个 chunk 的译法写法）；缺 `::` 或一侧为空的非注释行进 `bad`（trim 后原文照录）。同一英文在一个文件里出现两行照收。null 或空文本 → `{ entries: [], bad: [] }`。
- `retranslate`、`restart` 两个动词把 `termbase/return-chunk-*.md` 一并清掉（候选件留着）——其它逐 chunk 件都随这两个动词清空，回传件不能例外。

### S18 归并判定（termbase 纯函数）

`resolveReturns(returns, glossary, registry)`，`returns = [{ nn, entries, text }]`（`text` 是该 chunk 的现译文；没有译文的 chunk 不传）→ `{ unmerged, conflict, stale, merged }`。逐条回传（chunk 号升序、文件内行序）判三种结果，互斥：

1. **`stale`（译法不在译文里）**：`text` 不含 `zh`（子串包含，同 R8-c 的命中判定）。为什么硬判：回传件是译文的台账，修复环里改了译法就得同步改它——与裁定台账同一条纪律（"只改译文不改台账即 FAIL"）；台账可信了，下面两条才可信。
2. **`unmerged`（未归并）**：`en` 没有任何终态。终态按 S6 的前三条判：① glossary 条目的 `enVariants(g.en)` 含回传英文的小写（单向，同 S6 ①）；② keep-list 三列表有大小写不敏感相等的条目；③ `ignored` 有大小写不敏感相等的 `term` 且理由非空。不用 ④ scoped 与 ⑥ 语境内包含——那是给机械候选的；回传是译者写下的串，入表时照抄即可。`why` 取 `ignored 理由为空`（只有空理由的 ignored 条目时）或 `未归并`。
3. **`conflict`（译法与表不一致）**：`en` 经 ① 落在 glossary，而 `zh` 不在该条目的主译名与别名里。

- 为什么把"与表不一致"单列：v0 只看英文有没有登记，同批并行的两个 chunk 一个回传"超级工厂"、一个回传"千兆工厂"，后者会因前者已入表而被判"已归并"，一字不报。单列之后，入表的那个译法就是全文的准绳，别的 chunk 译得不一样当场 FAIL，不必等 R8-c 复检，也不依赖调用时有没有带 `--projection`。多义词随语境的合法写法写进别名列（第二列按 `/` 拆），这是术语表既有的机制。
- 为什么不另出"跨 chunk 一词多译"清单：入表之后它就是 `conflict`；归 `ignored` 的键（主 agent 判它不是术语）不再比多译——那是显式决定，理由写在 ignored 里。v0 的"只列未归并的 variants"取消。
- `glossary` 或 `registry` 为 null → 对应的规则跳过；`returns` 为 null 或空 → 四个结果都为空。
- `resolveCoverage` 加选项 `returned`（集合，元素是回传英文的小写，不经 `annoKey`）："ignored 非候选"的 WARN 不对它们出。为什么：译者回传的普通词组本来就不是靠大写规则抽出来的候选，走 ignored 是它的正常终态，不该每次 coverage 都报一声。`judgeCoverage` 加 `returns` 入参自己算这个集合；termbase CLI 的 `coverage` 动词也读回传件传进去（否则术语表更新后重跑 coverage，CLI 报、终检不报）。

### S19 机械校验与记录（verify-mech.mjs）

- `verify()` 新增三个可选项：`glossary`（`parseGlossary` 的结果或 null）、`registry`（归并判定用的登记表；缺省用 `keepList`）、`returns`（S17 的结果）。**`returns` 为 null / undefined 时整段跳过**（同投影的"无输入跳过"），既有调用方与用例不受影响；空台账（`entries` 与 `bad` 都空）零检查。新检查两项，列在 R8-c 之后，顺序是先 `return-format` 后 `return-merged`（各按文件内行序）：
  - `return-format`：每条坏行一条 FAIL——`译者回传台账有解析不了的行：${line}——每行写成 \`English :: 译法\`（# 起头是注释）`；`detail: { line }`。
  - `return-merged`：S18 的每条 `unmerged` / `conflict` / `stale` 一条 FAIL，message 按 `why` 三选一（逐字）：
    - 未归并：`译者回传未归并：「${en}」本 chunk 译「${zh}」${理由为空 ? "（ignored 理由为空）" : ""}——入 glossary 行 / keep-list 条目 / ignored 带理由后重跑（译文不作废）`
    - 与表不一致：`译者回传与术语表不一致：「${en}」已登记为「${主译名}」，本 chunk 译「${zh}」——改译文；或把「${zh}」加为别名并复检其它 chunk`
    - 不在译文里：`译者回传的译法不在译文里：「${en}」译「${zh}」——回传件是译文的台账，改了译文就同步改它`
    - `detail: { en, zh, why }`。
- CLI：译文在 `translated-chunks/` 下时自动读三样（都从 root，不存在的按缺省）——回传件 `<root>/termbase/return-chunk-<NN>.md`（NN 取自译文文件名、两位补零；`--chunk-nn` 不参与）；术语表（`findGlossaryFile(root)`，目录序第一个 `glossary-*`）；**回传检查用的登记表**：给了 `--keep-list` 就用它，否则读目录序第一个 `keep-list-*.json`。既有 keep-list 检查的输入不变（仍只在给了 `--keep-list` 时才有）。为什么要自动读：SKILL.md Step 5 的调用行没有 `--keep-list`，靠它的话 keep-list 与 ignored 里已经登记的回传会被成批误报"未归并"。`loadKeepList` 换成 `loadRegistry`（多一个 `ignored`，其余四键逐式相同——S5）。
- 记录加 **`projectionSha`**：`sha12(projectionBody(projectionText))`，不带投影为 null。`projectionBody`（termbase 纯函数）= 投影文本去掉 `# 源锚：glossary sha … × chunk … 原文 sha …` 这一行。为什么不是 plan-v1 写的 `glossarySha`、为什么去掉锚行：锚行带着术语表的 sha，术语表每改一次每个 chunk 的投影文件都会变；去掉它，正文只在**这个 chunk 的条目或义项**变了时才变——status 据此只让真正受影响的 chunk 复检（S20）。
- 新 WARN（CLI 层，不在 `verify()` 里——`verify()` 手里没有现行术语表的 sha）：投影头的 glossary sha（正则取；取不到就不比）不等于 `sha12(术语表文件文本)`（与 handoff.mjs:182 同算法同值）→ `投影早于现行术语表（投影 …，现行 …）——先重跑 handoff.mjs 再校验`。只 WARN 不 FAIL：登记与流程问题不该占译文的打回计数，status 会拦（S20）。
- **登记类 FAIL 不写 `reject` 事件**（fails 全是 `return-merged` / `return-format` 时）：`reject` 数的是译文被打回的次数，这里的处置是补登记或改台账，不动译文；否则头一回 Step 5 必 FAIL（译者写下回传的那一刻每条都是未归并），白占一次"同 chunk 打回 ≤2"的额度。记录照写。

### S20 status：回传聚合与投影变更提示

- `scanWorkdir` 读：`termbase/` 下文件名合规的回传件（`inv.returns`，chunk 号 → `{ entries, bad }`）；文件名不合规的、chunk 号不在 manifest 的、chunk 还没有译文的 → `inv.returnsStray`；术语表（`findGlossaryFile`，`inv.glossary = { file, sha, entries }`，没有则 null）；登记表（`loadRegistry`，包在 try / catch 里，失败按 null，不抛）；每个有记录的 chunk 的落盘投影 `handoff/projection-chunk-<NN>.md`。
- `deriveState`：
  - `st.returns = resolveReturns(...)` 的结果加 `bad` 与 `returnsStray`。提示走 `st.warnings`（人话行、冷启动卡、`--json`、自检的 ⚠ 行数断言自动跟着走——S9 的先例）：
    - 未归并一条汇总：`译者回传未归并 ${n} 条（c03 12、c04 8）——逐条归并：入 glossary 行 / keep-list 条目 / ignored 带理由；再重跑 handoff.mjs 与这些 chunk 的 Step 5`。
    - 与表不一致、不在译文里：每条一行，文案同 S19（去掉"本 chunk"前的检查名）。
    - 坏行每行一条：`回传台账 c${nn} 有解析不了的行：${line}——每行写成 \`English :: 译法\``。
    - 不合规的回传件每个一行：`termbase/${file} 不是回传台账的命名（return-chunk-<NN>.md，NN 两位补零且在 manifest 里）——改名或删除`。
  - **投影三条**（记录里没有 `projectionSha` 这个键的，按键值为 null 处理——2026-12-17 订正，裁定 §1.8 #18、TC-B-08；原文是"记录里没有 `projectionSha` 这个键——升级前的旧记录——一律不判"）：
    1. `projectionSha` 为 null（这次校验没带投影）→ 一条汇总：`chunk 01、02 的机械校验没带投影（R8-c 未执行）——带 --projection 重跑`。这是把既有的缺口摆到明处，不是新判定。
    2. 落盘投影头的 glossary sha 不等于现行 sha（任一有译文的 chunk）→ 一条：`术语表已变更，投影未重生成——重跑 handoff.mjs`。
    3. 有译文的 chunk，`sha12(projectionBody(落盘投影))` 不等于记录的 `projectionSha` → **阶段回到 `verify`**（只在阶段已过 verify 时；residue 不被覆盖；位置同 status.mjs:585 括注重复的先例）+ 一条：`chunk 03 的投影在它校验之后变了（术语表变更）——复检 verify-mech（带 --projection）`。落盘投影缺失 → 只提示"缺落盘投影——重跑 handoff.mjs"，不回退。
  - 为什么回退阶段（v0 与 plan-v1 写的都是"只提示"）：术语表一改，别的 chunk 的校验记录就不再代表当前判定——这和括注重复（D5：违规方回 `adjudicate`，"只提示不拦截会拖到终检才暴露"）是同一类事。回退的代价只是一次 verify-mech；不回退的代价是带着旧表走完审校、统稿、冷读、pm-review，终检才报 term-fidelity。精确到"投影正文变了的 chunk"是为了不让每次归并回传都把全部 chunk 打回去。
- `fingerprint()` 加 `glossary:${sha}` 与 `returns:${摘要}`（全部回传件按文件名排序后的内容摘要）。D10 的前提是"台账变更总伴随译文变更"，对术语表不成立——不进指纹的话，只改了术语表之后 status.md 的视图已陈旧（阶段回了 verify）而指纹不变。
- 队列与动作文案：阶段回 verify 后，队列在所有阶段都先给这个 chunk 的 verify-mech 动作（合并之后也一样；此时人话段不写"全部 N chunk 过审"）——2026-12-17 订正，裁定 §1.8 #19、TC-B-09。原文是"不改队列与动作文案：阶段回 verify 后队列自然给出 verify-mech 的动作"，那句只在合并前成立。

### S21 终检（final-gate.mjs）

- 第 2 段逐 chunk 调 `verify()` 时传 `glossary`、`registry`（即已有的 `keepList`）、该 chunk 的 `returns`（按文件名读 `termbase/return-chunk-<NN>.md`，读不到按空台账）——与 Step 5 同参。
- `verify()` 的 FAIL 落到终检时**把登记类逐条拆开**：`check` 是 `return-merged` / `return-format` 的每条各自 `push(c.nn, f.check, f.message)`，其余的仍合成今天那一条 `verify`。为什么拆：今天只列前 3 条，一个 chunk 有 5 条未归并就要跑三轮才看全，"连续 FAIL ≥3 → PENDING-USER"会被截断耗光。
- 不合规的回传件 → `warns`。2.5 段的 `judgeCoverage` 传 `returns`（S18）。
- **登记类的半径文案**：摘要、pending.md 菜单、REPORT 结论今天只有两档（scoped / global）。加第三档——fails 里只有登记类检查（`term-coverage`、`return-merged`、`return-format`）时写 `登记类：补登记后重跑终检（回传类先重跑 Step 5）——不作废译文、不重审`；混有别的 FAIL 时照旧。这也顺手解决了 HANDOFF §10 #19（`term-coverage` 的 message 说"不作废翻译成果"，摘要却说"全局作废重走"）。属产品口径，进 §8 第 5 条。
- 文件头注释的检查清单、`printHelp`、README 的终检判据契约同步。
- **已知局限**（写进 terminology.md）：回传台账是人工件，删了就没有可判的——零信任管不到"译者写了却被人删了"；译者回传消息里的条数由主 agent 与文件行数对一下。归 `ignored` 的键不再比多译。

### S22 文档

| 文件 | 改动 |
|---|---|
| `references/translate-prompt.md` | 输入 ③ 补一句：条目下的 `# 语境：` 行是本文档对该词的义项限定，按它落译。"glossary 外新术语"条改成写回传台账（路径、每行格式、每次翻译都写、没有就写一行注释）。输出条改成回传"落盘路径 + 一行结论 + 回传台账路径与条数" |
| `references/analysis.md` | glossary 一节补"义项（Context 列）怎么写"：多义词入表，Context 写本文义项与不适用的搭配；固定搭配另立词组条目，走既有的最长匹配吸收；它会随投影下发给译者与审校者，超过 120 字符截断——所以写成给译者看的一句限定，**不写来源与维护备注**。评审一条补语义检查：被文档当专名用的普通词有没有入表（候选规则的小写佐证看不到这一类），线索词 called / known as / termed / defined as / we call / refers to 各 grep 一遍、读那几句 |
| `references/terminology.md` | 新两节：义项下发、译者回传（规则、检查名、已知局限）；§1 里"归定义句观测"那句改指 Step 2 评审的检查项；适用范围一句补两项 |
| `SKILL.md` | Step 3 的回传句改台账；横切机制"术语一致性"的指针补义项下发与译者回传；Step 3 / 4 / 6 标题去掉"串行"（标题写串行、并发纪律写 2-3 个并行——独立评估 §3.6 第 1 条）；"交付后"的术语统一轻命令如实写：没有替换脚本（plan-v1 T5′ 末条） |
| `references/unify.md` | 统稿替换类一行的"机械替换"改成"统稿替换"（读起来像有脚本，实际没有） |
| `scripts/test/README.md` | `## TC-B 判据`（TB1–TB10）；终检判据契约补 `return-merged`、`return-format`、登记类半径与两条 WARN；档 3 判据文案的 1,400 / 3,800 同步；GR5 不变（没有新 CLI） |
| `docs/WORKLOG.md` | TC-B 批次条目 |

## 4. 任务卡

字段说明：**任务ID** 唯一；**描述** 要做什么；**约束** 不许做什么；**任务产出** 落盘物；**评估标准** 可机械核对的勾选项；**评估方法** 谁怎么核；**依赖** 前置任务ID；**最大轮次** 不通过时的重做上限；**状态** 待开始 / 进行中 / 已完成。字段与 `yiyue31-orchestrator` 读的 task-list 同构——要交给它执行，把本节拆成 `task-list.md` 即可。

全局约束（每张卡都适用）：编程任务，单个实现 subagent 串行；测试一次只跑一个文件；不在 `/home/claude/project/refined-stock` 下跑任何 CLI，也不对真实运行目录调 `scanWorkdir`（§0.3）；每张实现卡（批 A 的 TC-A-01–09、批 B 的 TC-B-01–06）完成并通过自身评估标准后提交一笔（D15；批 B 沿用，用户 2026-12-15 同意——提交、不 push，§1.7 末）；执行中偏离计划就写进 §10。提交时按文件路径 add，不要整目录 add `docs/term-consistency/`（曾有未跟踪的历史工作稿 `execution-plan-TC-A.md`，用户指示不提交；2026-12-13 清理时已删除，内容在本文 §1–§11）。

批 B 另有几条，每张卡都适用：**红用例先行**（先加会红的用例、实跑确认红且失败原因正是新判定，再改实现）；既有断言值一行不改（基线 = `5316ad0` 的 346/346，只增不减）；每张实现卡的验收含一步**真实运行只读实跑**，由主会话做，实现 subagent 不碰 `refined-stock`（只 import 纯函数或读文件；要跑 CLI 就把运行目录拷到 `/tmp`；跑前跑后 refined-stock 的 porcelain 为空）；SKILL.md ≤20,000B、references 单件 ≤6,000B；封闭集不变（没有新文件进 references 与 scripts）；不加 CLI 动词、不升 schema 版本、不做向后兼容、不回填已交付目录；规格没写死处的实现选择由实现者定并写进报告，主会话登记 §10——涉及产品口径或范围时停下问用户（§0.2 第 3 条）。

### 4.1 已完成的卡（卡面与执行记录）

- 任务ID: TC-A-00
- 描述: 前置落定。①master 快进合入交接分支；②提交本机未提交改动，三笔分开：(a) translator v3.0.6 的 5 个文件；(b) xl-translator SKILL.md 并发条目，提交前压缩到 ≤19,900B；(c) xl-translator docs/WORKLOG.md 的 P1 观测条目。
- 执行记录（2026-12-08，主会话）: master 快进到 afe6415 后三笔提交——908803d（translator v3.0.6，gate.test.js 单文件 30/30）、8b43bf5（并发纪律入 SKILL.md + 压缩 436B → 19,899B，会话守卫细则迁 references/env-playbook.md）、eb38632（WORKLOG P1 条目）；sizes 四档绿；完整 run.sh 247/247。truth 残留四个文件未动。
- 状态: 已完成

- 任务ID: TC-A-01
- 描述: 建 `scripts/termbase.mjs` 地基（S1、S2）。(a) `parseGlossary`：从 handoff.mjs:38-50 迁入，表头改结构化识别；(b) `enVariants` 从 handoff.mjs:53-60 迁入；新增 `surfaceVariants`、`annoKey`（S9、S10 的定义）；(c) `parseLedger`、`parseSpecialPhrases` 从 final-gate.mjs:91-110 迁入；(d) 自带 `sha12` 与"先写 .tmp 再 rename"的原子写小函数；(e) handoff.mjs 与 final-gate.mjs 在原处再导出迁走的函数；(f) consistency.mjs:211-225 的旧 parseGlossary 删实现、原处写 `export { parseGlossary } from "./termbase.mjs";` 再导出（consistency.test.mjs:20 具名导入它，直接删会让整个测试文件加载失败）；checkTerms（:32-46）改字段名并删掉 `isKeep` 分支（[KEEP] 已在解析层跳过）。
- 执行记录（2026-12-08，新会话）: 实现 subagent 一轮完成；主会话实跑——禁用 import 的 grep 无输出；handoff 14/14、final-gate 35/35、consistency 10/10、verify-mech 40/40、termbase 22/22（TA1 具名用例 4 条）；提交 aec7966。偏离见 §10 #2、#3；按规格字面实现但需用户裁定的边界见 §10 #4；实现期新发现的既有问题见 §1.2 #7、#8。
- 状态: 已完成

- 任务ID: TC-A-02
- 描述: 候选提取与候选件生成（S3、S4、S7 的 candidates 部分）。termbase.mjs 增 `extractTermCandidates`、`renderCandidates`，CLI `--verb candidates`（含 `--json`、退出码 0/2/4、symlink 守卫）。
- 执行记录（2026-12-09，新会话）: 实现 subagent 一轮完成；主会话独立手算 TA2-1 夹具（CoreWeave 4、Nvidia 2、US / GPU / EU / OpenAI 各 1）与钉死字符串逐行一致；实跑 termbase 32/32、handoff 14/14、final-gate 35/35；提交 0adacd9。计划没写死处的实现选择见 §10 #5。
- 状态: 已完成

- 任务ID: TC-A-03
- 描述: 落位判定与覆盖关卡（S5、S6、S7 的 coverage 部分）。termbase.mjs 增 `loadRegistry`、`resolveCoverage`，CLI `--verb coverage`。
- 执行记录（2026-12-09，新会话）: 实现 subagent 一轮完成；主会话实跑 termbase 48/48、handoff 14/14、final-gate 35/35，写盘调用只出现在 writeAtomic 与 candidates 建目录两处（coverage 只读）；提交 7451b6b。规格含糊处的解读见 §10 #6。
- 状态: 已完成

- 任务ID: TC-A-04
- 描述: 标定。用 TC-A-02、TC-A-03 的纯函数，在 5 个已交付运行与一个夹具上量候选提取与落位，写 `docs/term-consistency/calibration-TC-A.md`，定规则终稿与 ⑧ 的去留。数据位置：`/home/claude/project/refined-stock/xl-translator/` 下的 `State-of-AI-Report-2026`、`AI-Native-SDLC-playbook-r2`、`weight-space-programming`、`how-the-claude-code-team-does-code-review`、`commerce-agents-anatomy`；夹具 `scripts/test/regression/fixtures/many/many-01.md`（233,525B，按标题切成多 chunk 再喂）。读法仿 `docs/term-consistency/measure/measure.mjs`。⑧ 的定义见 S11 末段。
- 执行记录（2026-12-09，新会话）: **未过门，按 D11 停下**。实现 subagent 两次因 API 用量上限中断，均从磁盘检查点接续做完：三轮，(a) 169 → 130 → 123 条、(b) 117 → 105 → 104 条、⑧ 48 → 45 → 44 条逐条人工分类。噪声占比（5 运行 / 加夹具）：70.5% / 66.9% → 61.7% / 56.9% → 59.3% / 54.5%，两轮仍 >30%。主因：终稿 67 条噪声里 53 条是多词专名的碎片——候选是单个词、落位是整串相等，再调停用表无解。主会话核对：独立复算第 0 轮与终稿的数字逐格一致；逐条核看 State-of-AI 的 91 条分类（标签具体、理由可信；个别可争，翻转不改变结论）；点名 7 词在终稿下仍是未落位；盲分类复核因差距过大未做。实跑 termbase 50/50、handoff 14/14、final-gate 35/35；refined-stock porcelain 前后均为空。记录提交 2e3378e（`docs/term-consistency/calibration-TC-A.md`、`measure/calibration.mjs`、`calibration-TC-A.labels.json`、`calibration-TC-A.template.md`、规则终稿）。评估标准里只有"噪声占比 ≤30%"一条不达，其余五条都满足。
- 状态: 停下待裁定（标定做完，未过门）

- 任务ID: TC-A-06
- 描述: 首现括注唯一性（S9）。termbase.mjs 增 `findDuplicateKeeps`（跨 chunk）；verify-mech.mjs 导出 `duplicateAnnotations`（同 chunk，按译文出现次数）；status.mjs 的 scanWorkdir 增 `annotationKeeps` 与 `specialPhraseEns`，deriveState 增 `st.annotationDups`、违规方阶段回 `adjudicate`、⚠ 提示；final-gate.mjs 新增第 6.5 段。另：status.test.mjs:96 夹具的台账行按 S9 末段改成按 chunk 区分。
- 执行记录（2026-12-09，新会话）: 实现 subagent 做到一半停下上报——S1 依赖图漏了既有的 verify-mech → status 边，照 S9 字面做会成环；主会话裁定不成环的做法（括注匹配函数与 `duplicateAnnotations` 的实现迁入 termbase、verify-mech 原处再导出，status 只 import termbase），见 §10 #12；恢复后一轮做完。主会话实跑：status 58/58、final-gate 37/37、verify-mech 42/42、termbase 54/54、consistency 10/10、handoff 14/14；依赖图 0 个环；只读实跑 5 个已交付运行——跨 chunk 重复找出 ai-first、gpt-5.5、reasoning，同 chunk 重复 13 处（§10 #13）。提交 4a383c1。
- 状态: 已完成

- 任务ID: TC-A-07
- 描述: keep-list 正文保留（S10）。verify-mech.mjs：把 stripMechanical 第 ① 步抽成导出函数 `stripHeadingAnchors`；新增检查 `keep-list-body`；头注释（:6-20）与 printHelp（:676-701）补项。
- 执行记录（2026-12-09，新会话）: 实现 subagent 一轮完成，严格按"先加字节等价用例再做重构"的顺序（TA10 的期望值在动 `stripMechanical` 之前实取）。主会话实跑：verify-mech 48/48、final-gate 37/37、consistency 10/10、status 58/58；只读实跑 5 个已交付运行——`keep-list-body` 共 5 条（§10 #14）。提交 4fbf921。
- 状态: 已完成

- 任务ID: TC-A-11
- 描述: 候选单元改造与重标（用户 2026-12-09 裁定 #7，见 §1.4）。TC-A-04 量出噪声是结构性的：候选是单个词、落位是整串相等，多词专名只能以碎片出现（终稿噪声的 79%）。本卡把两头一起改——**候选从"单个词"改成"名字跨度"**：连续的大写词、连字符与版本号并成一个单元（`Claude Code`、`Nathan Benaich`、`GPT-5.5`、`APEX-Agents`、`Evo 1`、`Gemma 3 270M`），已登记的多词专名整串落位，未登记的以整串出现在清单上；**落位在整串相等之外加"语境内的词级包含"**：候选的每一处出现都落在某条已登记条目的一处出现之内才算落位（治 `SK` ← SK hynix 这类含小写或连接词的残留）。先用原型在 5 个运行 + 夹具上量，**过门再定稿**：修订 S3 / S6 规格、落回 `scripts/termbase.mjs` 并过测试。
- 执行记录（2026-12-10 至 12-11，检查点）: 实现 subagent 做到第二段中途被 API 用量上限打断，用户指示"在检查点停下来"。**第一段已过门**（实现者记录的数字，主会话尚未独立复算与核看分类）：变体 A（名字跨度 + 语境内词级包含，不含小写佐证）频次 ≥3 未落位 48 条、噪声 14/39 = 35.9%（5 运行）；变体 B（A + 小写佐证）30 条、噪声 1/23；终稿（停用表补两条多词地名，258 条）31 条——真空档 25、已登记异形 5、噪声 1，噪声占比 5 运行 1/24 = 4.2%、加夹具 1/31 = 3.2%。主会话做过的一项核对：用工作区代码跑 `calibration.mjs --labels calibration-TC-A-11.labels.json`，"当前代码数字表与第 5 轮一致"。**第二段停在中途**：`scripts/termbase.mjs` 已移植；`termbase.test.mjs` 2 红（TA2-3、TA2-12），具名用例未补；`calibration.mjs` 已扩展；规格修订稿、标定文档、模板未写。工作区保留中断现场（三个已跟踪文件未提交），另留 `docs/term-consistency/tca11-wip-2026-12-11.patch` 与 `tca11-scratch-2026-12-11.tgz`。恢复步骤见 HANDOFF §0.1 顶部。**收尾时并入裁定 #9**：glossary 无分隔行分支的表头判定收紧为整格相等（`parseGlossary`），补一条 TA1 用例；现状是未收紧（HEAD 与工作区都按规格字面实现）。
- 执行注: 两轮仍不达 30% → 同 D11，停下来上报。
- 状态: 已完成（2026-12-12）

- 任务ID: TC-A-05
- 描述: 终检接入候选覆盖（S8）。final-gate.mjs 新增第 2.5 段，`loadKeepList` 换成 `loadRegistry`，头注释与 printHelp 补项。
- 约束: 不读 `termbase/candidates`。check 名、scope 字面值、message 文案按 S8 逐字。绿夹具若被新检查触发，补夹具的登记，不得给检查加旁路或放宽。
- 执行记录（2026-12-12，新会话）: 用户明确答复采用小写佐证（§1.5 的 A，记录在 a8a3f67）后开工；实现 subagent 一轮完成。final-gate.mjs 第 2.5 段调 `judgeCoverage`（与 Step 2 覆盖关卡同一条判定），每条未落位 `push("global", "term-coverage", S8 文案)`；`loadKeepList` 换成 `loadRegistry`，解析失败时既有的 `params` 一条照报、2.5 段不下判定。主会话验收：final-gate.test.mjs 44/44（既有 37 + 新增 TA5-1 至 TA5-7，既有断言一行未改），status.test.mjs 58/58（它 import 了 `runGate`），diff 与 S8 逐字核对；greenDir 夹具没被新检查触发（只抽出 URL、频次 1），没有补登记。提交 1d10332。规格含糊处的解读与登记见 §10 #19。
- 状态: 已完成（2026-12-12）

- 任务ID: TC-A-08
- 描述: Step 8 清单的计量修正（S11）。consistency.mjs：① 散文视图改用 `stripMechanical`，加原文与译文次数两列。⑧ 不接入（TC-A-04 结论：44 条里真混用 1 条）。
- 约束: 没有 `chunks/` 目录时行为保持（exit 0、termFlags 数不变、新列为 `—`）。n 与 m 的口径按 S11。
- 执行记录（2026-12-12，新会话）: 实现 subagent 一轮完成。① 的判定视图换成 `stripMechanical`（D8）；① 表加「原文出现次数 / 译名出现次数」两列——n 读 `chunks/` 经 `candidateView` 按 `surfaceVariants` 各形态整词计数相加，m 在 `stripHeadingAnchors(mergedText)` 里逐字数主译名与别名；无 `chunks/` 时两列都是 `—`，表前出一行披露。`stats.termFlags` 元素新增 `sourceCount` / `zhCount`。主会话验收：consistency.test.mjs 14/14（既有 10 + 新增 TA11-1 / 2 / 3 / 5，既有断言一行未改），termbase.test.mjs 69/69（它 import 了 consistency.mjs），diff 与 S11 逐字核对。提交 c83a60e。规格含糊处的解读、规格外的一行披露、以及一条经裁定的副作用见 §10 #20。
- 状态: 已完成（2026-12-12）

- 任务ID: TC-A-12
- 描述: 括注重复豁免文件路径与裸域名（S9 修订稿；用户 2026-12-12 裁定，§1.5 的 B）。termbase.mjs 增纯函数 `isPathOrDomain(s)` 并导出，`isExemptAnnotation` 加这一类；跨 chunk 与同 chunk 两条路径自动跟随。
- 执行记录（2026-12-12，新会话）: 实现 subagent 一轮完成。主会话验收：termbase 71/71（既有 69 + 新增 TA6-5、TA6-6，既有断言一行未改）、verify-mech 48/48、status 58/58、final-gate 44/44（串行逐文件）；用实现后的函数在 5 个已交付运行上纯函数只读实跑——同 chunk 重复 13 → 3（`RSI` ×2、`Reasoning` ×3、`Reasoning` ×2），跨 chunk 仍是 ai-first、gpt-5.5、reasoning 三个键；refined-stock 的 porcelain 前后均为空。`status.mjs` 不动；`final-gate.mjs` 只订正两处描述豁免范围的注释。提交 8b7d1d6。解读与已知局限见 §10 #21。
- 状态: 已完成（2026-12-12）

- 任务ID: TC-A-09
- 描述: 文档与登记（S12、S13、§5）。SKILL.md 五处；新建 references/terminology.md；analysis.md、adjudicate-prompt.md 各补一段；import-draft.mjs 的 BOUNDARY 加一行；scripts/test/README.md 加判据表、补目录结构树、改 GR5 计数。
- 执行记录（2026-12-12，新会话）: **由主会话自己实现**——派出的实现 subagent 失效（返回乱码、磁盘零改动；记录里只有两次工具入参校验失败，没有用量上限的错误码），没有重派，理由见 §10 #22。产物：`import-draft.mjs` 边界表加 `termbase/` 受类，import-draft.test.mjs 10 → 11（TA12）；`scripts/test/README.md` 新增 `## TC-A 判据`（TA1–TA13）、目录树补 termbase.test.mjs、GR5 改 12 个 CLI、终检判据契约的引言补指针；新建 `references/terminology.md` 5,381B（五节）；`analysis.md` 增"术语候选与落位（关卡）"、`adjudicate-prompt.md` 的"全文唯一"补一句；`SKILL.md` 19,899 → 19,945B（五处新增 + 七处措辞压缩）。验收：sizes.test.mjs 4/4、import-draft.test.mjs 11/11；判据表引用的 21 对"文件 + 用例名前缀"逐条 grep 全部对上；SKILL.md 封闭集与磁盘逐件对账（references 16 件、scripts 12 个 .mjs + segment/）。提交 4175f63。
- 状态: 已完成（2026-12-12）

- 任务ID: TC-A-10
- 描述: 收尾。跑完整测试、对账基线、写 WORKLOG 条目并提交、汇报。
- 执行记录（2026-12-12，新会话，主会话实跑）: `bash scripts/test/run.sh` exit 0，343/343，15 个文件，skip 与 todo 均为 0；sizes 三档全绿。基线对账：247 + 96 = 343，逐文件对 TC-A-00 之后的树 eb38632，基线每一条用例行在 HEAD 逐字仍在，零删除零改名。WORKLOG 有 TC-A 条目，评估栏写"待独立评估"。提交 = WORKLOG 条目 + 本文。
- 状态: 已完成（2026-12-12）

- 任务ID: TC-A-13
- 描述: 括注重复不计标题双语锚行（S9 的 2026-12-13 修订；独立评估 `evaluation-TC-A.md` §3.1，用户 2026-12-13 确认修）。同 chunk 判据改在剥掉标题双语锚行的译文上数：`stripHeadingAnchors` 的函数体迁入 termbase.mjs、verify-mech.mjs 原处再导出（D2 的先例）；`duplicateAnnotations` 在剥掉锚行的文本上取括注。status.mjs 与 final-gate.mjs 的调用点、文案、跨 chunk 路径（按台账保留集判）不动。
- 约束: 迁入前后 `stripHeadingAnchors` 对同一输入输出不变（TA10 的字节等价照旧钉着 `stripMechanical`）；termbase 的 import 纪律不变；文案不动。
- 评估方法: 先加会红的用例再改实现——TA6-7（termbase：锚行里的括号不计，两种形态 + 对照）、TA8-3（final-gate：英文标题自带 `(RSI)` 时整检 PASS）、TA6-8（verify-mech：再导出的是同一函数对象）；相关测试文件串行逐个跑、完整 run.sh 一次；用实现后的纯函数在 5 个已交付运行上只读复算，同 chunk 重复应从 3 处降到 2 处，跨 chunk 仍是 3 个键；refined-stock 的 porcelain 前后为空。
- 执行记录（2026-12-13，评估会话，主会话自己实现）: 用户回"要"后开工。**由主会话自己实现，没有派实现 subagent**——问题是主会话查出来的，规格、代码位置、夹具都在上下文里；同一天三个评估 subagent 并行已被 API 用量上限全部打断（§10 #24）。顺序照卡片：先加 TA6-7、TA8-3 → 实跑确认红（termbase 72 条里红 1、final-gate 45 条里红 1，失败原因正是 `括注重复：「rsi」在本 chunk 译文出现 2 次——只保留首处`，其余检查没有被夹具触发）→ 改实现 → 绿。验收：termbase 72/72、verify-mech 49/49、final-gate 45/45、status 58/58、consistency 14/14、handoff 14/14（串行逐文件）；完整 run.sh exit 0，**346/346**（343 + 3），15 个文件，0 失败 0 跳过 0 todo；基线 `eb38632` 的 236 条 `test(` 定义行零缺失；sizes 三档全绿（SKILL.md 19,945B，terminology.md 5,483B）。只读复算：同 chunk 重复 3 → 2（State-of-AI c01 的 `rsi ×2` 消失；weight-space 的 `reasoning` ×3、×2 不变），跨 chunk 仍是 `ai-first`、`gpt-5.5`、`reasoning`；refined-stock 的 porcelain 前后均为空；termbase 的 import 没有新增。文档：terminology.md §3 补一句；README 与 §5 的 TA6 / TA8 行同步。提交 `782d4e7`（2026-12-13，用户要求提交并 push）。
- 状态: 已完成（2026-12-13），提交 782d4e7

### 4.2 批 B 的卡（TC-B-01 至 TC-B-07，2026-12-15 立卡，2026-12-16 至 17 全部完成；评估后 2026-12-17 追加两张修复卡 TC-B-08、TC-B-09）

批 B 的七张卡（2026-12-15 立卡；规格在 §3 的 S14–S22，判据在 §5 的 TB 表）。做法同 §0.2 第 4 条。执行记录与状态**就地更新，卡不挪动**；每张卡做完时顺手更新 §0.1 与 §10，并把它的用例名登记到 §5 的"用例实际所在"。

- 任务ID: TC-B-01
- 描述: termbase 地基（S14、S17、S18）。`scripts/termbase.mjs` 增五个导出、改三处。① `parseGlossaryContexts(text)` → `Map<en, 义项>`：与 `parseGlossary` 共用同一个行迭代，`parseGlossary` 的返回形状与结果一字不变；边界照 S14（`[KEEP]` 与表头不收、第三格去空白后为空的不收、只取第三格、须以 `|` 收尾、同一 `en` 后者覆盖）。② `parseReturnLedger(text)` → `{ entries: [{ en, zh }], bad: [string] }`（S17）。③ `resolveReturns(returns, glossary, registry)` → `{ unmerged, conflict, stale, merged }`，逐条判 `stale` / `unmerged` / `conflict`，互斥（S18）。④ `projectionBody(text)`：投影文本去掉 `# 源锚：…` 一行（S19）。⑤ `findGlossaryFile(root)`：目录序第一个以 `glossary-` 起头的文件——把 handoff.mjs:179 与 final-gate.mjs:347 的现行写法（`readdirSync(dir).find(f => /^glossary-/.test(f))`）抽成函数；本卡只新增，两处调用点留给 TC-B-02 换。⑥ `resolveCoverage` 加选项 `returned`、`judgeCoverage` 加 `returns` 入参（自己算集合：回传英文的小写，不经 `annoKey`），termbase CLI 的 `coverage` 动词读回传件传进去。
- 约束: termbase 的 import 纪律不变（只有 node 内建与 `./cli-guard.mjs`）；`parseGlossary` 的返回形状与结果不变；既有导出只加可选项或入参，不传时行为与结果不变；既有断言值一行不改；新函数都是纯函数（`findGlossaryFile` 只读目录）。
- 任务产出: termbase.mjs 的五个新导出与 coverage 的三处改动；termbase.test.mjs 新增 TB1–TB3 的用例（前缀 `TB1-`、`TB2-`、`TB3-`）。
- 评估标准: (a) TB1–TB3 的每个子项都有具名用例，正例与反例成对，不是只断言"不抛错"；(b) termbase 既有 72 条一行未改、全绿；(c) 只读实跑——`parseGlossaryContexts` 在 5 个已交付运行上的条数：AI-Native-SDLC 98、State-of-AI 189、commerce 75、code-review 56、weight-space 0，键逐个能在 `parseGlossary` 的结果里按 `en` 找到；没有回传件的 5 个运行上 `resolveReturns` 四个结果都为空。
- 评估方法: 主会话。先看实现者报告里"红过"的证据（新用例在改实现前实跑为红），再串行跑 termbase.test.mjs 与 final-gate.test.mjs（TA5 的夹具用真实 CLI 生成候选件，coverage 的入参变了会在这里露出来）；只读实跑同 (c)，跑前跑后 refined-stock 的 porcelain 为空。
- 依赖: 无（批 B 的第一张）。
- 最大轮次: 3。
- 执行记录（2026-12-16，新会话）: 实现 subagent 一轮完成（约 21 分钟，没有被用量上限打断）。红用例先行：先写 19 条新用例 + 只有签名的桩，实跑 91 条里红 19 条（恰是新用例，全是断言失败、没有加载错误），既有 72 条全绿；再写真实现。红跑之后改过两处新用例的期望值（TB3-6 的第四个入参、TB3-7 期望的 warns），都是期望写错、实现照规格。产物：`parseGlossaryContexts`（与 `parseGlossary` 共用行迭代 `glossaryRows`，行匹配正则扩出可选的第三格）、`parseReturnLedger`、`resolveReturns`（四表 `{ unmerged, conflict, stale, merged }`；问题表元素 `{ nn, en, zh, why }`，`conflict` 另带 `zhMain`，`merged` 带 `where`；`why` 四值：未归并 / ignored 理由为空 / 与表不一致 / 不在译文里）、`projectionBody`、`findGlossaryFile`（返回 `path.join(root, 名字)` 或 null）；`resolveCoverage` 加 `returned`、`judgeCoverage` 加 `returns`（`returnedKeys` 换算）、coverage 动词读 `termbase/return-chunk-<NN>.md`。只改 `scripts/termbase.mjs`（224 增 17 删，删行都是 `parseGlossary` 重构搬位与帮助文案）与 `scripts/test/unit/termbase.test.mjs`（452 增 0 删）；`handoff.mjs:179` 与 `final-gate.mjs:347` 两处选表调用点没动，留给 TC-B-02。主会话验收：termbase 91/91、final-gate 45/45（串行逐文件）；只读实跑 5 个已交付运行——义项条数 AI-Native-SDLC 98、State-of-AI 189、commerce 75、code-review 56、weight-space 0，与 plan-TC-B.md §2.1 的取证逐个相同，键逐个能在 `parseGlossary` 的结果里按 `en` 找到；`parseGlossary` 在 5 份真实表（721 条）上的结果与 `2cd235f` 版逐字相同（单测只钉了夹具，这一项是主会话验收时另比的）；`findGlossaryFile` 与现行选表规则同值；`resolveReturns([])` 四表为空；refined-stock 的 porcelain 前后均为空。用例：TB1-1 至 TB1-5、TB2-1 至 TB2-4、TB3-1 至 TB3-8，另有 TB6-T1（`projectionBody`）、TB6-T2（`findGlossaryFile`）。规格没写死处的实现选择与两条过目事项的裁定见 §10 #27。
- 状态: 已完成（2026-12-16）

- 任务ID: TC-B-02
- 描述: 投影带义项，审校包预算改实数（S15、S16）。① `scripts/handoff.mjs`：`renderProjection(entries, { glossarySha, chunkSha, nn, contexts = null })`——条目行之后，该条目有义项时紧跟一行 `# 语境：${clip(义项)}`；`clip` 折叠空白、超过 120 个字符截到 119 加 `…`；`contexts` 为 null 或取不到时输出与现在逐字节相同。`runHandoff` 改用 `findGlossaryFile` 选表，读表后调 `parseGlossaryContexts`，逐 chunk 传 `contexts`。② `scripts/final-gate.mjs` 第 2 段的重推导同样传 `contexts`，选表也换 `findGlossaryFile`（与 handoff 同一条规则）。③ `scripts/test/unit/sizes.test.mjs` 档 3b：投影预算常量 1,400 → 4,300，附件预算上限 3,800 → 6,700，审校单元包 ≤40,000B 不动；文件头注释与断言文案同步。
- 约束: `parseProjection` 不动（`#` 行本来就忽略），R8-c 的输入不变；不传 `contexts` 的调用输出逐字节不变；既有断言只改 sizes.test.mjs:162–163 的两处预算数，其余一行不改（handoff.test.mjs:175 的 `runHandoff` 夹具术语表两条都带 Context，落盘投影会多出 `# 语境：c`，既有断言都是 `includes()` 与幂等比较，不会红——所以要有 TB4 的真断言）；4,300 是 5 个运行的峰值上浮到整百，不是上界，文案里写明。
- 任务产出: handoff.mjs、final-gate.mjs（重推导一处、选表一处）、sizes.test.mjs；handoff.test.mjs、final-gate.test.mjs 新增 TB4 用例。
- 评估标准: (a) TB4：条目下一行恰是 `# 语境：c`、没义项的条目后没有（钉住 `runHandoff` 真的传了 `contexts`）；真 `runHandoff` 生成的投影跑终检没有"投影不一致"WARN，换成旧格式投影则有；不传 `contexts` 逐字节相同；折叠空白先于截断、超 120 截断加 `…`；`parseProjection` 忽略义项行。(b) TB9：常量 4,300、附件 ≤6,700、包 ≤40,000（夹具口径估数约 34,685B）。(c) 只读实跑——用改后的 `renderProjection` 与 `parseGlossaryContexts` 在内存里重渲染 5 个已交付运行的 30 件投影（不在运行目录里跑 handoff.mjs，它会写盘），体积应等于 plan-TC-B.md §2.1 表里 L=120 一列：均值 2,555B、峰值 4,216B（逐运行的均值 / 峰值：AI-Native-SDLC 3,242 / 3,824，State-of-AI 2,574 / 4,216，commerce 3,836 / 4,183，code-review 2,841 / 3,254，weight-space 820 / 1,521）；对不上先查是量法口径的差别还是实现错，登记 §10。
- 评估方法: 主会话。"红过"的证据；串行跑 handoff.test.mjs、final-gate.test.mjs、sizes.test.mjs；只读实跑同 (c)；porcelain 前后为空。
- 依赖: TC-B-01。
- 最大轮次: 3。
- 执行记录（2026-12-16，新会话）: 实现 subagent 一轮完成（约 11 分钟）。红用例先行：先加 TB4-1…7 与 sizes 档 3b 的常量，对 HEAD 的实现实跑——handoff 20 条里红 6、final-gate 46 条里红 1、sizes 4 条里红 1（附件估数 5,967B 超 3,800B：只把常量改成 4,300、上限没动，证明估数随常量走），全是断言失败，既有用例全绿；用例自身出过两处笔误（TB4-2 的旧格式字面量多一个换行、TB4-3 / 4 的取行下标），订正后对 HEAD 复跑确认红；再改实现。产物：`renderProjection(entries, { glossarySha, chunkSha, nn, contexts = null })`——条目行后紧跟 `# 语境：${clip(义项)}`，`clip` 折叠 `\s+`、去首尾、超 120 截到 119 加 `…`，不传或取不到时输出逐字节不变；`runHandoff` 用 `findGlossaryFile` 选表、只读一次，`parseGlossary` / `parseGlossaryContexts` / sha 锚同出一份文本；final-gate 第 2 段的重推导同参、选表同规则；sizes 档 3b 常量 4,300、附件上限 6,700、包 ≤40,000B（估数 34,685B）。只改 `handoff.mjs`（29 增 10 删）、`final-gate.mjs`（9 增 6 删）、`sizes.test.mjs`（6 增 4 删——头注两行与 :162–163）、`handoff.test.mjs`（138 增 0 删）、`final-gate.test.mjs`（36 增 0 删）。主会话验收：handoff 20/20、final-gate 46/46、sizes 4/4（串行逐文件）；只读实跑——用改后的 `projectionFor` / `renderProjection` / `parseGlossaryContexts` 在内存里重渲染 5 个已交付运行的 30 件投影，体积与 plan-TC-B.md §2.1 的 L=120 一列逐运行相同（均值 / 峰值：AI-Native-SDLC 3,242 / 3,824，State-of-AI 2,574 / 4,216，commerce 3,836 / 4,183，code-review 2,841 / 3,254，weight-space 820 / 1,521；合计 2,555 / 4,216），不传 `contexts` 的体积也同取证的现值（合计 1,182 / 2,310）；refined-stock 的 porcelain 前后均为空。用例：handoff.test 的 TB4-1 至 TB4-6、final-gate.test 的 TB4-7；TB9 是 sizes 档 3b。实现 subagent 的报告文件没有写成（写盘工具对 subagent 拒写 .md 报告），红跑与绿跑的日志在本机 `/tmp/tc-b-02/`；它为复跑红用过一次 `git stash`，验收时 stash 列表为空。规格没写死处的实现选择见 §10 #28。
- 状态: 已完成（2026-12-16）

- 任务ID: TC-B-03
- 描述: 机械校验（S19）。`scripts/verify-mech.mjs`：① `verify()` 新增三个可选项 `glossary`、`registry`（缺省用 `keepList`）、`returns`；`returns` 为 null / undefined 时整段跳过，空台账零检查。新检查两项，列在 R8-c 之后，先 `return-format`（坏行每条 FAIL）后 `return-merged`（S18 的 `unmerged` / `conflict` / `stale` 每条 FAIL，message 按 `why` 三选一），文案与 `detail` 逐字照 S19。② CLI：译文在 `translated-chunks/` 下时自动读三样——回传件 `<root>/termbase/return-chunk-<NN>.md`（NN 取自译文文件名，`--chunk-nn` 不参与）、术语表（`findGlossaryFile`）、回传检查用的登记表（给了 `--keep-list` 就用它，否则目录序第一个 `keep-list-*.json`）；`loadKeepList` 换成 `loadRegistry`，既有 keep-list 检查的输入不变。③ 记录加 `projectionSha = sha12(projectionBody(projectionText))`，不带投影为 null。④ 新 WARN（CLI 层，不在 `verify()` 里）：投影头的 glossary sha（正则取；取不到就不比）不等于 `sha12(术语表文件文本)` → `投影早于现行术语表（投影 …，现行 …）——先重跑 handoff.mjs 再校验`。⑤ fails 全是 `return-merged` / `return-format` 时不写 `reject` 事件（记录照写）。
- 约束: `verify()` 保持纯函数（不读盘——sha 比对放 CLI 层）；`returns` 缺省时输出与现在逐字节相同，INHERITED 对照夹具不得触发新检查、对照断言一行不改；既有 keep-list 检查仍只在给了 `--keep-list` 时才有；文案逐字；不改既有 check 名与退出码规则。
- 任务产出: verify-mech.mjs；verify-mech.test.mjs 新增 TB5、TB6 用例。
- 评估标准: (a) TB5：`returns` 缺省与空台账都零检查；三种 `why` 各一条 FAIL，文案与 `detail` 钉死；先 `return-format` 后 `return-merged`；旧形态 keepList（没有 `ignored` / `scoped` 键）与 null glossary 不抛；只有登记类 FAIL 时不写 `reject` 事件，对照（混有译文类 FAIL）照写。(b) TB6：自动读三样（`--keep-list` 显式优先；没传时回传检查用自动读到的）；`projectionSha` 等于 `sha12(projectionBody(projection))`，不带投影与非 handoff 格式的头都为 null 且不抛；锚行变、正文不变 → `projectionSha` 不变；术语表改一字 → WARN 而 `passed` 不变。(c) 既有 49 条一行未改。(d) 实跑——把 5 个已交付运行各拷一份到 `/tmp`，在拷贝上跑 CLI：新检查零触发（没有回传件）、记录带 `projectionSha`；"投影早于现行术语表"出不出如实记录（已交付运行的落盘投影未必是在终版术语表下生成的）。
- 评估方法: 主会话。"红过"的证据；串行跑 verify-mech.test.mjs、status.test.mjs（verify-mech → status 的既有边；记录多了一个字段）；`/tmp` 拷贝上实跑同 (d)；porcelain 前后为空。
- 依赖: TC-B-01。
- 最大轮次: 3。
- 执行记录（2026-12-16，新会话；中途停在检查点一次）: 实现 subagent 把实现与自检都做完后，被 API 5 小时用量上限打断（429），**最终报告没有返回**（规格没写死处的实现选择由主会话从 diff 里读出来，登记 §10 #29）；用户先指示"在检查点停下"，现场留在工作区，回"继续"后主会话从磁盘检查点（本机 `/tmp/tc-b-03/` 的日志，换机后没有）接着验收。红用例先行（实现者的 `red.log`）：verify-mech 57 条里红 8 条、既有 49 条全绿、全是断言失败；实现者的自检日志：verify-mech 57/57、status 58/58、final-gate 46/46、consistency 14/14、termbase 91/91。产物：`verify()` 加可选项 `glossary` / `registry`（缺省用 `keepList`，显式 null 不回落）/ `returns`（S17 的结果），`returns` 缺省整段跳过、空台账零检查；新检查 10.5 `return-format`（坏行每条 FAIL）、10.6 `return-merged`（未归并 → 与表不一致 → 不在译文里，各表内行序；message 按 `why` 三选一），列在 R8-c 之后；CLI 在译文位于 `translated-chunks/` 下时自动读回传件（NN 取自译文文件名）、术语表（`findGlossaryFile`）、登记表（`--keep-list` 优先，否则目录序第一个 `keep-list-*.json`），既有 keep-list 检查仍只在给了 `--keep-list` 时才有；记录加 `projectionSha`（在 `translationSha` 之后）；新 WARN"投影早于现行术语表"只 WARN 不 FAIL；登记类 FAIL 不写 `reject` 事件（记录照写）。只改 `scripts/verify-mech.mjs`（119 增 10 删）与 `scripts/test/unit/verify-mech.test.mjs`（373 增 0 删）。主会话验收：verify-mech 57/57、status 58/58（串行逐文件）；`/tmp` 拷贝上实跑——5 个已交付运行各拷一份，30 个 chunk 逐个带 `--projection` 跑 CLI：新检查零触发、记录的 `projectionSha` 30 个都与 `sha12(projectionBody(投影))` 相等、"投影早于现行术语表"0 处；另与 HEAD 版脚本（`git archive HEAD ./scripts` 解到 `/tmp`）同参对照，30 个 chunk 的 `passed` / `fails` / `warns` 逐字相同（其中 5 个 chunk 整检未过是既有的——没带真实运行用的 `--brief` / `--keep-list`，两版相同）；refined-stock 的 porcelain 前后均为空。用例：TB5-1 至 TB5-5、TB6-1 至 TB6-3，都在 verify-mech.test.mjs。规格没写死处的实现选择见 §10 #29。
- 状态: 已完成（2026-12-16）

- 任务ID: TC-B-04
- 描述: status（S20）。`scripts/status.mjs`：① `scanWorkdir` 多读——`termbase/` 下文件名合规的回传件（`inv.returns`）；文件名不合规的、chunk 号不在 manifest 的、chunk 还没有译文的（`inv.returnsStray`）；术语表（`findGlossaryFile`，`inv.glossary = { file, sha, entries }`，没有则 null）；登记表（`loadRegistry`，包在 try / catch 里，失败按 null、不抛）；每个有记录的 chunk 的落盘投影 `handoff/projection-chunk-<NN>.md`。② `deriveState`：`st.returns` = `resolveReturns(...)` 的结果加 `bad` 与 `returnsStray`；五类 ⚠ 走 `st.warnings`（未归并一条汇总、与表不一致、不在译文里、坏行、不合规文件，文案照 S20）；投影三条——记录里没有 `projectionSha` 这个键（升级前的旧记录）一律不判，`projectionSha` 为 null → 一条"没带投影"汇总，落盘投影头的 glossary sha ≠ 现行 sha → 一条，投影正文 ≠ 记录 → **阶段回到 `verify`**（只在阶段已过 verify 时；residue 不被覆盖；位置同 status.mjs:585 括注重复的先例）加一条；落盘投影缺失 → 只提示、不回退。③ `fingerprint()` 加 `glossary:${sha}` 与 `returns:${摘要}`（D16）。④ `retranslate`、`restart` 的清空名单加 `termbase/return-chunk-*.md`（status.mjs:1086、:1105；D20）。队列与动作文案不改。
- 约束: status 不得 import verify-mech（S1）；文案逐字照 S20；回退只在阶段已过 verify 时，residue 优先；既有夹具没有术语表、回传件，记录没有 `projectionSha` 键 → 零新增 ⚠，status.test.mjs 既有 58 条一行不改。
- 任务产出: status.mjs；status.test.mjs 新增 TB7 用例。
- 评估标准: TB7 的每个子项都有具名用例——未归并 → ⚠ 汇总行与 `--json` 的 `returns`（含 `bad` 与不合规文件）；与表不一致、不在译文里、坏行、不合规文件各有 ⚠；`projectionSha` 为 null → 一条"没带投影"⚠；投影未重生成 → ⚠；投影正文变了 → 阶段回 `verify`（在本来是 done 的夹具上断言）而 residue 不被覆盖；旧记录（无该键）与没有术语表的目录 → 没有新增 ⚠；keep-list JSON 损坏不崩；指纹含术语表 sha 与回传摘要；`retranslate` / `restart` 清掉回传件。既有 58 条一行未改。实跑——5 个已交付运行各拷一份到 `/tmp`，在拷贝上跑 status（不碰真实目录，§0.3）：旧记录没有 `projectionSha` → 投影三条零 ⚠；没有回传件 → `returns` 为空、没有回传类 ⚠；除"术语表已变更，投影未重生成"之外没有新增 ⚠（这一条出不出如实记录）。
- 评估方法: 主会话。"红过"的证据；串行跑 status.test.mjs、final-gate.test.mjs、handoff.test.mjs、verify-mech.test.mjs（都 import status）；`/tmp` 拷贝上实跑；porcelain 前后为空。
- 依赖: TC-B-01。
- 最大轮次: 3。
- 执行记录（2026-12-16，新会话）: 实现 subagent 一轮完成（约 19 分钟；按新的任务书先把报告落盘再做最终自检，报告在本机 `/tmp/tc-b-04/report.txt`）。红用例先行：先写 12 条 TB7 用例、对 HEAD 的实现实跑——70 条里红 12 条、既有 58 条全绿、全是断言失败；再改实现。绿跑第一遍发现测试侧过滤 S20 行的正则漏了两种形态，只改了那一行正则，断言没动。产物：`scanWorkdir` 末尾多读（全部只读）——`inv.returns`（chunk 号 → `{ entries, bad }`）、`inv.returnsStray`（`[{ file, why }]`，why 取 name / manifest / untranslated）、`inv.returnsDigest`、`inv.glossary`（`{ file, sha, entries }` 或 null）、`inv.registryFile` / `inv.registry`（`loadRegistry`，try / catch → null）、`inv.projections`（有记录的 chunk 的落盘投影文本）；`fingerprint()` 末尾多 `glossary:${sha}` 与 `returns:${摘要}` 两段；`deriveState` 在逐 chunk 循环里括注重复那一层之后判投影三条（只对记录带 `projectionSha` 键的 chunk；正文变了且阶段在 review / re-review / done 时回 `verify`，residue 不被覆盖），循环后 `st.returns` = 四表加 `bad` 与 `returnsStray`，五类回传 ⚠ 与四条投影 ⚠ 进 `st.warnings`；`retranslate` 清该章 chunk 的回传件（含补零不规范的同 chunk 名）、`restart` 清全部 `return-chunk-*.md`，候选件都留着。只改 `scripts/status.mjs`（119 增 2 删——删的两行是头注释续行与 import 拆行，都是扩写）与 `scripts/test/unit/status.test.mjs`（504 增 0 删）。主会话验收：status 70/70、final-gate 46/46、handoff 20/20、verify-mech 57/57（串行逐文件）；`/tmp` 拷贝上实跑——5 个已交付运行各拷一份跑 status，并与 HEAD 版脚本（`git archive HEAD ./scripts` 解到 `/tmp`）在同一拷贝路径上先后对照（时间戳归一后比）：回传类与投影类 ⚠ 0 条，`returns` 六表皆空，`--json` 只多 `state.returns` 一个键，`status.md` 除"产物指纹"一行外逐行相同（指纹因 D16 变了），"术语表已变更，投影未重生成"0 处（5 个运行都没有 `termbase/`，记录都没有 `projectionSha` 键）；refined-stock 的 porcelain 前后均为空。用例：TB7-1 至 TB7-12，都在 status.test.mjs。规格没写死处的实现选择，与主会话对实现者提请裁定的三条的裁定，见 §10 #30。
- 状态: 已完成（2026-12-16）

- 任务ID: TC-B-05
- 描述: 终检（S21）。`scripts/final-gate.mjs`：① 第 2 段逐 chunk 调 `verify()` 时传 `glossary`、`registry`（即已有的 `keepList`）、该 chunk 的 `returns`（按文件名读回传件，读不到按空台账）——与 Step 5 同参。② `verify()` 的 FAIL 落到终检时把登记类逐条拆开：`check` 是 `return-merged` / `return-format` 的每条各自 `push(c.nn, f.check, f.message)`，其余仍合成今天那一条 `verify`（final-gate.mjs:369–371）。③ 不合规的回传件 → `warns`；2.5 段的 `judgeCoverage` 传 `returns`。④ 登记类的半径文案（§1.7 #17）：fails 里只有登记类检查（`term-coverage`、`return-merged`、`return-format`）时，摘要、pending.md 菜单、REPORT 结论写"登记类：补登记后重跑终检（回传类先重跑 Step 5）——不作废译文、不重审"（三处按各自的既有句式落，final-gate.mjs:669、:679）；混有别的 FAIL 时照旧。⑤ 文件头注释的检查清单、`printHelp` 同步（README 的终检判据契约归 TC-B-06）。
- 约束: 既有两档半径的文案与判法不动（既有文案用例不改）；不改 `term-coverage` 的 message 与 scope（D4、S8）；回传件缺失按空台账、不抛；除登记类之外不扩大逐条拆开的范围。
- 任务产出: final-gate.mjs；final-gate.test.mjs 新增 TB8 用例。
- 评估标准: TB8——与 Step 5 同参：未归并、坏行按违规 chunk FAIL，`{ scope, check }` 字面是 `return-merged` / `return-format`，4 条以上逐条列出不截断；只有登记类 FAIL 时摘要 / 菜单写"登记类：…不作废译文、不重审"（`term-coverage` 单独 FAIL 时也走这一档），混有其它 FAIL 时照旧；2.5 段传 `returns`（回传词在 ignored 里时不报"ignored 非候选"）；回传件缺失按空台账、不抛。既有 45 条一行未改。实跑——`/tmp` 拷贝上跑终检：没有回传件的 5 个运行零 `return-*` FAIL、不出登记类半径；除 S15 的已知效应（升级前生成的落盘投影不含义项行，报"投影不一致"WARN）外没有新增 FAIL / WARN——基线取旧脚本：在仓库根（技能目录的上一级）`git archive 5316ad0 yiyue31-xl-translator/scripts | tar -x -C <另一个 /tmp 目录>` 后跑那一份（脚本互相 import，只取一个文件跑不起来），或对照运行目录里交付时的终检报告。
- 评估方法: 主会话。"红过"的证据；串行跑 final-gate.test.mjs、status.test.mjs、handoff.test.mjs；`/tmp` 拷贝上实跑；porcelain 前后为空。
- 依赖: TC-B-03（`verify()` 的入参）；顺序上排在 TC-B-02、TC-B-04 之后（同一个 final-gate.mjs、同一批夹具）。
- 最大轮次: 3。
- 执行记录（2026-12-16，新会话）: 实现 subagent 一轮完成（约 17 分钟；报告先落盘，在本机 `/tmp/tc-b-05/report.txt`）。红用例先行：先写 10 条 TB8 用例、对 HEAD 的实现实跑（定稿的证据是把 HEAD 的整棵 `scripts/` 解到 `/tmp`、放入最终版测试文件再跑的一遍）——56 条里红 10 条、既有 46 条全绿、全是断言失败；再改实现。绿跑中订正过三条用例的期望（坏行夹具里误含 `::`、两条期望的顺序写反），都是期望写错、实现没动。产物：第 2 段逐 chunk 读 `termbase/return-chunk-<NN>.md`（缺失按空台账、不抛），`verify()` 多传 `glossary` / `registry`（即 `keepList`）/ `returns`；登记类 FAIL（`return-merged` / `return-format`）逐条 `push(c.nn, f.check, f.message)`，其余仍合成一条 `verify`（条数只数合成的那几条）；不合规的回传件（用 `scanWorkdir` 分好的 `inv.returnsStray`）每个出一条 WARN；2.5 段的 `judgeCoverage` 传 `returns`；登记类半径——fails 非空且全是 `term-coverage` / `return-merged` / `return-format` 时，摘要、pending.md 菜单、REPORT 结论写"登记类：补登记后重跑终检（回传类先重跑 Step 5）——不作废译文、不重审"，退出码、`radius` 字段与连续 FAIL 计数不变；头注与 `--help` 同步。只改 `scripts/final-gate.mjs`（73 增 14 删——删行都是被改写的同一行）与 `scripts/test/unit/final-gate.test.mjs`（375 增 0 删）。主会话验收：final-gate 56/56、status 70/70、handoff 20/20（串行逐文件）；`/tmp` 拷贝上实跑——5 个已交付运行各拷一份，新脚本与基线 `5316ad0`（批 B 开工前的树，`git archive` 解到 `/tmp`）各跑一遍终检（同参，都不带 `--probe-truth`），比人读输出与 `REPORT.md` 的行：退出码、FAIL 项数（270 / 25 / 129 / 3 / 9）逐个相同，新脚本多出的行只有 S15 的已知效应——"投影文件与重推导不一致"WARN 共 50 行（weight-space 的术语表没有义项，0 行），commerce 与 code-review 另多出 REPORT 里"## 遗留 WARN"一节的标题与两个空行（旧版没有 WARN、没有这一节）；`return-*` 0 处、"登记类"0 处；refined-stock 的 porcelain 前后均为空。已交付运行在升级后的终检下本来就有 FAIL（批 A 新增的检查、没带 `--probe-truth`），新旧相同。用例：TB8-1 至 TB8-10，都在 final-gate.test.mjs。规格没写死处的实现选择与主会话对一条提请裁定事项的裁定见 §10 #31。
- 状态: 已完成（2026-12-16）

- 任务ID: TC-B-06
- 描述: 文档与登记（S22）。照 S22 的表逐文件改：`references/translate-prompt.md`（输入 ③ 补义项行一句；"glossary 外新术语"条改成写回传台账——路径、每行格式、每次翻译都写、没有就写一行注释；输出条改成回传"落盘路径 + 一行结论 + 回传台账路径与条数"）；`references/analysis.md`（glossary 一节补"义项怎么写"与"不写来源与维护备注"；评审补一条语义检查：线索词各 grep 一遍，看被文档当专名用的普通词有没有入表——§1.7 #13）；`references/terminology.md`（新两节：义项下发、译者回传；§1 里"归定义句观测"那句改指 Step 2 评审的检查项；适用范围补两项；S21 的已知局限）；`SKILL.md`（Step 3 的回传句改台账；横切机制"术语一致性"的指针补义项下发与译者回传；Step 3 / 4 / 6 标题去掉"串行"；"交付后"的术语统一轻命令如实写：没有替换脚本）；`references/unify.md`（"机械替换"改成"统稿替换"）；`scripts/test/README.md`（`## TC-B 判据` TB1–TB10；终检判据契约补 `return-merged`、`return-format`、登记类半径与两条 WARN；档 3 判据文案的 1,400 / 3,800 同步；GR5 不变）。
- 约束: SKILL.md ≤20,000B 硬门——现 19,972B，六处改动净增约 +106B，要先腾位：至少 100B，按 120B 备（目标 ≤19,980B）；可压且只动措辞的是 Directory 行 terms.md 的括注（105 → 约 60B）、test/ 括注里的"，不计入运行时封闭集"（约 27B）、"（夹具钉死 test/README）"（30B）、"原文 sha 变更 → "（22B），压缩按三层规则保留 goal-why。references 单件 ≤6,000B：translate-prompt.md 5,515B（余 485B，估计 +200B）；terminology.md 5,483B（余 517B，两节约 400B、订正约 60B——贴着上限，先压 §3、§5 的措辞；两节只写规则、检查名与局限，译者侧的格式放 translate-prompt.md）。文档写的是 TC-B-01–05 实现出来的行为：检查名、文案、路径、预算数逐条照代码，不照计划的估计值。封闭集不变。
- 任务产出: SKILL.md、translate-prompt.md、analysis.md、terminology.md、unify.md、scripts/test/README.md 六个文件的改动。
- 评估标准: (a) sizes 三档全绿：SKILL.md ≤20,000B（目标 ≤19,980B），references 16 件各 ≤6,000B；(b) `## TC-B 判据` 的 TB1–TB10 与本文 §5 一致，引用的"文件 + 用例名前缀"逐条 grep 全部对上；(c) S22 表的每一格在对应文件里都有落点，抽查检查名、路径、预算数与代码一致；(d) SKILL.md 的压缩处逐处读，规则本体仍在别处（terminology.md、test/README），没丢 goal-why；Directory 行的封闭集与磁盘逐件对账，不变。
- 评估方法: 主会话跑 `node --test scripts/test/unit/sizes.test.mjs`；判据表引用逐条 grep；对照 S22 表逐格核落点；压缩处逐处读。这张卡改动零散、要读的规格多，可以由主会话自己实现（TC-A-09 的先例）；做与验收是同一人时，独立评估重点抽核它的产物（§11 第 17 条）。
- 依赖: TC-B-01 至 TC-B-05。
- 最大轮次: 2。
- 执行记录（2026-12-16，新会话）: 实现 subagent 两轮完成——第一轮约 18 分钟，六个文件里五个做完，`terminology.md` 的新两节按 6,000B 的门放不下（草稿 943B、既有段落全压后余 663B），停下请裁定；主会话裁定后第二轮约 7 分钟做完；报告在本机 `/tmp/tc-b-06/report.txt`。产物：`translate-prompt.md`（5,515 → 5,741B：输入 ③ 补义项行一句；"glossary 外新术语"改成写回传台账——路径、每次翻译都写并覆盖旧件、每行格式、没有就写一行 `# 无表外术语`；输出条改成回传"落盘路径 + 一行结论 + 回传台账路径与条数"）；`analysis.md`（1,769 → 2,552B：Context 列怎么写、不写来源与维护备注；评审的线索词语义检查）；`terminology.md`（5,483 → 5,996B，离门 4B：§1"归定义句观测"改指 Step 2 评审的语义检查、适用范围补两项、既有段落按三层规则压 15 处共 −259B、新两节 §6 义项下发与 §7 译者回传共 676B）；`SKILL.md`（19,972 → 19,975B：Step 3 的回传句改台账、"术语一致性"指针补两项、Step 3 / 4 / 6 标题去掉"串行"、"交付后"如实写"全稿手改（无替换脚本…）"、Step 10 的半径分级补第三档最短提法"登记类 = 补登记重跑终检（不作废、不重审）"；五处腾位共 −117B）；`unify.md`（"机械替换"改"统稿替换"）；`scripts/test/README.md`（45,918 → 54,526B：新表 `## TC-B 判据` TB1–TB10 与"用例实际所在"，终检判据契约补 `return-merged` / `return-format`、登记类半径与两条新 WARN，档 3 的 1,400 / 3,800 同步成 4,300 / 6,700——README 里有两处，SP1 行一并改）。主会话验收：`node --test scripts/test/unit/sizes.test.mjs` 4/4；字节 SKILL.md 19,975B、terminology.md 5,996B、translate-prompt.md 5,741B、analysis.md 2,552B、unify.md 1,814B；references 16 件、scripts 12 个 .mjs 加 `segment/`，封闭集不变；README 的 TC-B 表十行的判据与"防什么"两列与本文 §5 逐字相同（脚本比），引用的"文件 + 前缀"逐条 grep 条数全部对上，README 里 1,400 / 3,800 零残留；S22 表逐格有落点，抽查第三档半径文案、两条 WARN、预算数与代码一致；`SKILL.md` 五处与 `terminology.md` 十五处压缩逐处读过，压掉的都是动机史、复述或指针，规则与例子都在。主会话另改一处：`unify.md` 括注末尾的"统稿替换"去掉（"统稿替换类（…等统稿替换）"同义反复）。规格没写死处的实现选择与主会话的两条裁定见 §10 #32。
- 状态: 已完成（2026-12-16）

- 任务ID: TC-B-07
- 描述: 收尾。① 完整 `bash scripts/test/run.sh`（严格串行）：exit 0，0 失败 0 跳过 0 todo。② 基线对账：取 `5316ad0` 的树，15 个测试文件的每一条 `test(` 定义行（含循环里带缩进的定义）逐字仍在 HEAD，零删除零改名；用例数 = 346 + 新增，逐文件数更新到 §0.1。③ sizes 三档。④ `docs/WORKLOG.md` 的 TC-B 条目（评估栏写"待独立评估"）。⑤ 本文刷新：§0.1、§4.2 各卡的执行记录与状态、§5 的"用例实际所在"、§6、§10、§12。⑥ 汇报。
- 约束: 不在收尾里顺手改代码或既有断言——发现的问题登记 §10、另立卡；push、版本号与 tag 等用户开口（D12）。
- 任务产出: WORKLOG 的 TC-B 条目、本文的刷新、§0.1 的测试基线表。
- 评估标准: run.sh exit 0；346 + 新增 = 实数，逐文件对得上；基线零删除零改名；sizes 三档全绿；WORKLOG 有 TC-B 条目；§5 的"用例实际所在"按实际的用例名登记；§4.2 七张卡的状态都有结论。
- 评估方法: 主会话实跑（同 TC-A-10）。之后另开会话做独立评估（§11 第 11–20 条）。
- 依赖: TC-B-01 至 TC-B-06。
- 最大轮次: 2。
- 执行记录（2026-12-16 至 17，主会话）: ① 完整 `bash scripts/test/run.sh`（逐文件严格串行）exit 0，**402/402**，15 个文件，0 失败 0 跳过 0 todo（逐文件数在 §0.1 的基线表）。② 基线对账：`git archive 5316ad0 ./scripts/test` 解到 `/tmp` 后逐文件比——15 个文件的 335 条 `test(` 定义行（含循环里带缩进的定义）逐字仍在，零删除零改名；346 + 56 = 402（termbase +19、handoff +6、final-gate +11、verify-mech +8、status +12）。③ sizes 三档全绿：SKILL.md 19,975B（目标 ≤19,980B），references 16 件最大 5,996B（terminology.md），审校单元包估数 34,685B；封闭集不变（scripts 13 件、references 16 件）。④ WORKLOG 的 TC-B 条目（评估栏写"待独立评估"）。⑤ 本文刷新：§0.1（提交表、测试基线表、下一步）、§0.2、§0.3 的教训、§4.2 的标题与这张卡、§5 的"用例实际所在"、§6 与 §7 的实际、§13。没有改代码与既有断言；refined-stock 的 porcelain 为空。§8 完成的定义：第 1–7 条成立，第 8 条（独立评估）2026-12-17 已做、结论是通过（`evaluation-TC-B.md`）。
- 状态: 已完成（2026-12-17）

- 任务ID: TC-B-08
- 描述: 缺键按 null（§1.8 #18）。`scripts/status.mjs` 的 `deriveState`：投影三条的入口去掉"`projectionSha` 键在场"这个条件——记录没有该键时与值为 null 同样处理（进"没带投影"的汇总提示），不再为升级前的旧记录整段跳过。
- 约束: 只动这一处条件；文案不变；"正文变了 → 阶段回 verify"仍只在记录有 sha 时判；`status.test.mjs` 的既有断言一行不改，只改写 TB7-9（批 B 的用例，期望随裁定翻转）；其它测试文件不动。
- 任务产出: `status.mjs`（一处条件）；`status.test.mjs` 的 TB7-9 改写；S20 的括注订正；§5 与 test/README 的 TB7 行同步；§10 #30 ⑥ 加订正注。
- 评估标准: 改写后的 TB7-9 对 HEAD 的实现实跑为红（失败原因正是"缺键时没有出没带投影"）；改实现后 status 全绿；`/tmp` 拷贝上实跑 status——5 个已交付运行各出一条"没带投影"的汇总 ⚠（它们的记录都没有该键），其余 ⚠ 与改前相同；porcelain 前后为空。
- 评估方法: 评估会话自己做、自己验收（§1.8 末）。红用例先行；串行跑 status.test.mjs、final-gate.test.mjs、handoff.test.mjs、verify-mech.test.mjs（都 import status）；完整 run.sh 在 TC-B-09 之后跑一次。
- 依赖: 无。
- 最大轮次: 2。
- 执行记录（2026-12-17，评估会话）: 开工前先量波及面——试改后 status.test.mjs 70 条里只有 TB7-9 变红，随即还原。红用例先行：改写 TB7-9（(a) 删键 → 一条"没带投影"汇总、阶段不动、不比投影头与正文，复检对齐后消失；(b) 没有术语表照旧；(c) 既有夹具只多这一条），对 HEAD 的实现实跑 70 条里红 1 条，失败原因正是"缺键 → 一条「没带投影」汇总"（实际为空）；再改实现——`deriveState` 投影三条的入口去掉"键在场"的条件并改注释（1 行）。验收：status 70/70、final-gate 56/56、handoff 20/20、verify-mech 57/57（串行逐文件）；`/tmp` 拷贝上实跑——5 个已交付运行各拷两份，HEAD 版与新版 status 同参对照（归一时间戳后比）：每个运行恰多一行 `⚠ chunk 01、…的机械校验没带投影（R8-c 未执行）——带 --projection 重跑`，退出码相同，"投影在它校验之后变了""投影未重生成"都是 0 处；refined-stock 的 porcelain 前后均为空。文档：S20 的括注订正、§5 / test/README 的 TB7 行同步（与 TC-B-09 一起做）；§10 #30 ⑥ 没有另加注，订正登记在 §10 #33。
- 状态: 已完成（2026-12-17）；提交 `cabaca4`（同日，用户同意后）
- 抽核: **通过**（2026-12-17 夜至 18 凌晨，另开会话，只读、没派 subagent；做法照 §0.1"下一步"第 3 条，查 §11 第 21 条）。① 入口：`deriveState` 投影三条的入口是 `if (v != null)`（status.mjs:655），缺键与值为 null 同走 `v.projectionSha == null` → `noProj`；全文已无 `hasOwnProperty`；投影头与正文的比对仍只在有 sha 的 `else` 里。② 断言强度（TB7-9）：`setRecord(…, { projectionSha: undefined })` 真删键；对 S20 ⚠ 列表 `deepEqual`——恰一条汇总、阶段不动、缺键时不比投影头与正文（各埋了一个会触发的夹具）、复检后列表缩短 → 三个都有 sha 时出"投影未重生成" → 清零；过滤正则 `S20_W_RE` 覆盖 S20 全部行首。③ 实跑（串行）：HEAD 上 `node --test scripts/test/unit/status.test.mjs` 72/72；红检——现在的测试文件对 `9b0a382` 的 `scripts/`（`git archive 9b0a382 ./scripts` 解到 `/tmp`）实跑，72 条里红 1 条（TB7-9：实际 `[]`、期望一条汇总），其余 69 条照过；5 个已交付运行 `/tmp` 拷贝上新旧对照（同一路径先后跑、归一时间戳后比）：每个运行恰多一行 `⚠ chunk 01、… 的机械校验没带投影（R8-c 未执行）——带 --projection 重跑`（5 / 13 / 3 / 4 / 5，共 30 个 chunk），其余逐行相同、退出码相同、没有新写文件；refined-stock 前后 porcelain 均为空。备注（不影响结论）：改写后的 TB7-9 不再有"缺键 + 缺落盘投影"的子项（旧版有；行为由同一个 `if` 决定）。证据在本机 `/tmp/spot-tc-b/`（红检 `red.log`、变异 `mut.log`、5 个运行的对照输出 `runs/`；换机后没有）。

- 任务ID: TC-B-09
- 描述: 合并后回退的 chunk 进队列（§1.8 #19）。`scripts/status.mjs`：① `buildQueue` 在 `state.global !== "per-chunk"` 分支的开头、冻结窗补审队列之前——若有 chunk 的阶段是 translate / adjudicate / verify（residue 不算），返回它的动作（与 per-chunk 分支同一个映射、同一组 inputs / outputs）；没有才照旧（冻结窗补审队列 → 全局动作）。② 人话段：全局阶段下有这种 chunk 时不再写"全部 N chunk 过审"，另写一行（带"已完成 X/N"，供人话自检核对），冻结窗提示行照出。③ 冷启动卡随 queue 自动跟随。
- 约束: residue 不回队（S2④）；冻结窗补审队列的判法与单元不变，只让位于回退 chunk；没有回退 chunk 时三段输出与现在逐字节相同（既有 70 条一行不改）；per-chunk 分支、`inv.pending` / `needsResegment` / RAM 与水位守卫的先后不动；review / re-review 阶段的 chunk 不在此列（冻结窗由补审队列管，统稿替换类按 `unify.md` 以 consistency 重扫代替重审）。
- 任务产出: `status.mjs`；`status.test.mjs` 新增 TB7-13（投影变更回 verify）、TB7-14（括注重复回 adjudicate）；S20 末条与 S9 的说明订正；§5 与 test/README 的 TB7 行同步。
- 评估标准: 新用例对 HEAD 的实现实跑为红；status 全绿（70 + 2）；闭环脚本重跑——合并后的目录里投影变更后动作指令是 `step: verify`、人话行不再写"全部过审"；`/tmp` 拷贝上实跑 status——5 个已交付运行的人读输出与改前逐行相同（它们的 chunk 都是 done / residue）；完整 run.sh exit 0；porcelain 前后为空。
- 评估方法: 同 TC-B-08。
- 依赖: TC-B-08（同一个文件、同一批夹具）。
- 最大轮次: 2。
- 执行记录（2026-12-17，评估会话）: 开工前先量波及面——试改（全局分支开头找回退的 chunk）后 status.test.mjs 70/70，没有既有用例依赖"合并后跳过回退的 chunk"，随即还原。红用例先行：新增 TB7-13（投影变更回 verify：merged 与 cold-read 两个全局阶段、residue 不抢动作位、补审队列让位、复检后动作回到全局那一步）、TB7-14（括注重复回 adjudicate），对当时的实现实跑 72 条里红 2 条，失败点正是"队列给的是全局的 consistency"；再改实现——`buildQueue` 在全局分支开头先找阶段是 translate / adjudicate / verify 的 chunk 并给它的动作，动作映射抽成 `backStepAction` 供 per-chunk 分支共用（输出逐字不变），人话段在全局阶段有这种 chunk 时另写一行。绿跑中订正过 TB7-14 的一处期望（人话行是逐个列"chunk 02「待裁定」、chunk 03「待裁定」"，期望写成了合并列表），实现没动。验收：status 72/72；完整 run.sh exit 0、**404/404**；闭环脚本重跑加 4 条动作断言全部成立——合并后 Step 5 没过 → `step: verify`，投影变更 → `step: verify` 且不写"全部过审"，复检后 → `step: final-gate`（脚本里另有 2 条阶段 1 的旧预期因 TC-B-08 而变——夹具手写的记录没有该键，多一条"没带投影"，属裁定 #18 的效应；那条 D16 指纹仍是脚本自己没核到）；`/tmp` 拷贝上实跑——5 个已交付运行各拷两份对照：AI-Native-SDLC、code-review、commerce 除 TC-B-08 的那一行外逐行相同；**State-of-AI 与 weight-space 的动作指令从"（无待派发动作）"变成 `step: adjudicate`（chunk 11 / chunk 02）**——卡面"它们的 chunk 都是 done / residue"的前提对这两个运行不成立，它们在批 A 的括注重复规则下本就有违规方（§0.5），这正是裁定 #19 要补的缺口；交付态的人话段不变；refined-stock 的 porcelain 前后均为空。文档：S20 末条、§2 的 D5 行、§5 / test/README 的 TB7 行与 README 冻结窗判据的 FR5 同步；S9 的正文没有队列的描述，没有改。见 §10 #34。
- 状态: 已完成（2026-12-17）；提交 `cabaca4`（同日，用户同意后）
- 抽核: **通过**（2026-12-17 夜至 18 凌晨，另开会话，只读；同上）。① 队列：`buildQueue` 全局分支开头 `state.chunks.find(inBackStage)`（status.mjs:770–771）在冻结窗补审队列（:774–788）与 `stepMap` 之前；`BACK_STAGES` 只有 translate / adjudicate / verify，residue 不在内；`needsResegment` / `inv.pending` 仍在它前面；per-chunk 分支与它共用 `backStepAction`，inputs / outputs 的表达式与改前逐字相同。② 人话：全局分支有回退 chunk 时写"当前全局阶段：…，已完成 X/N：chunk NN「…」——回退的 chunk 先做…"（:1026–1028），否则照旧（:1030）；冻结窗提示行照出。③ 断言强度：TB7-13（verify 回退——merged 与 cold-read 两个阶段、residue 不抢动作位、补审队列为空、复检后回全局那一步；inputs / outputs / `queue.q` 都是 `deepEqual`，人话行正反都断）、TB7-14（adjudicate 回退——动作位给第一个回退的 chunk、人话行列出两个、改掉违规方后回原样）；红检同上，各红在"队列先给回退 chunk 的 verify / adjudicate"（实际 `consistency`）；变异验证——把那两行挪到补审队列之后（`/tmp` 副本），72 条里恰 TB7-13 变红（冻结窗那段 `action` 成了 null），"补审队列让位"的断言分得出顺序。④ 实跑：同一组 `/tmp` 拷贝——AI-Native-SDLC、code-review、commerce 除 TC-B-08 那一行外逐行相同；State-of-AI 与 weight-space 的动作段从"（无待派发动作）"变成 `step: adjudicate`（chunk 11 / chunk 02），人话段不变，与执行记录一致（记录里"交付态的人读输出不变"指人话段）。备注（不影响结论）：全局阶段的 `translate` 回退没有具名用例（映射与 per-chunk 分支共用）；交付态走 `plainLines` 更前面的分支，人话写"已交付"、回退只在 ⚠ 行与动作段里（#34 ④ 的选择）。**带出一条范围外的发现**（既有行为，改前改后相同；卡面与 #34 ② 明确把 review / re-review 排除在外）：回退的 chunk 改了译文、过了 Step 5 落在 `re-review` 时，`merged` 阶段的动作仍是 `consistency`、补审单元 0 个、人话写"全部 3 chunk 过审"——现象、复现、影响与建议见 §10 #35；用户 2026-12-18 裁定另立卡排下一批（§1.9 #20，卡在 §4.3）。

### 4.3 下一批已立的卡（未开工）

2026-12-18 立的一张（用户裁定 §1.9 #20）：批 B 抽核带出的范围外发现（§10 #35）。**批名与卡号都是暂名**——下一批还没规划，以规划时为准；规格节、判据（TB）与 test/README 的登记也留给规划阶段。卡上"开工前要定的"三件事是产品口径，要用户明确答复（§0.2 第 3 条），定了再开工。

- 任务ID: TC-C-01（暂名）
- 描述: 合并后、统稿完成前（全局阶段 `merged` / `consistency`）落到 review / re-review 的 chunk 进队列。① `buildQueue`：这两个阶段里有 chunk 的阶段是 review / re-review 时，给它 delta 补审单元——变化节 × 4 维差集，首审缺席给整 chunk 单元，与冻结窗补审队列同一个判法（抽成共用）；排在全局动作之前、回退 chunk（translate / adjudicate / verify，TC-B-09）之后。② `plainLines`：全局阶段只要有 chunk 没到 done / residue，就不写"全部 N chunk 过审"，照实写（已完成 X/N、哪些 chunk 在什么阶段）。为什么：TC-B-09 把回退的 chunk 送到 verify / adjudicate，但同 chunk 括注重复的修法是改译文，过了 Step 5 就落到 re-review——这两个阶段没有队列，"往前拦"（#15、D5）到这里断了，人话还写"全部过审"。
- 约束: **不覆盖 `delivered`**——5 个已交付运行里 AI-Native-SDLC-r2（5 个 chunk）与 commerce（3 个 chunk）的全部 chunk 现在就在 `review` 阶段（立卡时用 `--json` 量的），算进去它们会被排满补审；不动阶段推导（`deriveState`）；冻结窗补审队列的判法、单元与硬门不变；没有这种 chunk 也没有回退 chunk 时三段输出与现在逐字节相同；既有断言只加不改（冻结窗阶段的人话行若要跟着改，见"开工前要定的"第 3 件）；status 不得 import verify-mech（S1）。
- 任务产出: `scripts/status.mjs`；`scripts/test/unit/status.test.mjs` 新增用例；规格节、判据、`scripts/test/README.md` 的登记；运行时文档（`terminology.md`、SKILL.md）如涉及——字节门照旧（SKILL.md 离硬门 25B，`terminology.md` 离门 4B）。
- 评估标准: 新用例对改前的实现实跑为红；§10 #35 的探针改后期望——`merged` 阶段 chunk 03 在 re-review 时队列出 4 个单元（冷读阶段与合并前现在就是 4 个）、人话不写"全部 3 chunk 过审"；回退 chunk 仍排在补审之前；`delivered` 阶段输出不变（5 个已交付运行 `/tmp` 拷贝上与改前逐行相同）；完整 run.sh 全绿、基线零删除零改名（开工基线 404）。
- 评估方法: 同批 B 的卡（§0.2 第 4 条）：红用例先行，主会话按"评估标准"实跑验收；之后另开会话评估，做与验收是同一人时重点抽核它（§11 第 22 条）。
- 开工前要定的（产品口径）: ① 冻结窗补审轮的硬门（`FREEZE_ROUND_MAX` ≤2，项目级）在 `merged` / `consistency` 阶段套不套——这两个阶段现在没有"补审轮"计数；给了队列就得定轮数怎么记、超限怎么处置。② 回退的 chunk 改过译文之后合并稿要不要重生成：给一步 `merge` 动作（重跑 merge.mjs）、只在人话里提示、还是不管（终检自会报）——现在下一步是对着按改动前 chunk 文本生成的 `merged-draft.md` 做 consistency。③ 人话行在"有 chunk 在 review / re-review"时的文案、它与回退 chunk 那一行（TC-B-09）是合成一行还是各写一行，以及冻结窗三个阶段的人话行要不要一并改（现在冷读阶段排着补审队列时也写"全部 N chunk 过审"）。
- 依赖: 无（可在 v0.6.0 的树上做）。
- 最大轮次: 3。
- 执行记录: 未开工。
- 状态: 已立、未开工（排下一批；用户 2026-12-18 同意）

---

## 5. 判据表（登记进 scripts/test/README.md 的内容）

| # | 判据 | 防什么 | 钉死用例（测试名开头） |
|---|---|---|---|
| TA1 | glossary 表头结构化识别：分隔行及其上的表格行全跳过；`[KEEP]` 跳过、`/` 拆别名不变 | 表头字面变化产出幻影条目（潜在假 FAIL） | termbase.test "TA1 " |
| TA2 | 候选提取：确定性、视图剥离、三类规则、停用表、标题行计入频次、超限原子块不漏 | 候选件不可复现；代码与标题里的词误入；正文 2 次标题 1 次的专名漏关 | termbase.test "TA2-" |
| TA3 | 覆盖关卡退出码与只读性 | 有未落位却放行；判定时写盘 | termbase.test "TA3-" |
| TA4 | 落位匹配：整词、单复数、不做子串包含、ignored 理由非空、四类 WARN | 子串包含造成假落位；空理由绕过关卡 | termbase.test "TA4-" |
| TA5 | 终检零信任重推导：scope=`global`、check=`term-coverage`、文案钉死；删件与篡改不改结论 | 删候选件灭判；失败半径写成不存在的值 | final-gate.test "TA5-" |
| TA6 | 括注重复：跨 chunk 按台账保留集聚合（归属、违规方、单复数归一、URL 与精选表豁免）；同 chunk 按译文出现次数（不计标题双语锚行）；文件路径与裸域名豁免（两条路径） | 同一术语多处括注；英文标题自带的括号被当成第二处括注（假 FAIL） | termbase.test "TA6-" |
| TA7 | status 派生：违规方阶段回 adjudicate、⚠ 行、`--json` 出 annotationDups；residue 不被覆盖 | 重复拖到终检才暴露 | status.test "TA7-" |
| TA8 | 终检括注重复硬判：scope 为违规 chunk、文案含"首现 cNN" | 裁定台账互相矛盾仍交付 | final-gate.test "TA8-" |
| TA9 | keep-list 正文保留：只在锚行出现即 FAIL；单复数变体；代码与 URL 内保留不误报；既有 keep-list 判定不变 | 锚行那次"出现"让检查放行 | verify-mech.test "TA9-" |
| TA10 | stripHeadingAnchors 抽取的字节等价 | 重构改变散文视图，涟及既有判定 | verify-mech.test "TA10 " |
| TA11 | Step 8 清单：括注对不计残留、原文与译文次数两列、无 chunks/ 时降级 | 首现括注被当裸英文残留 | consistency.test "TA11-" |
| TA12 | draft 导入：`termbase/` 受类保留 | 导入后半成品丢了候选件与回传台账 | import-draft.test "TA12 " |
| TA13 | 基线与字节门：run.sh 全绿、247 只增不减、SKILL.md 与 references 字节（不要求具名用例） | 回归；字节门失守 | sizes.test / 运行时计数 |

**批 B 的判据**（2026-12-15 定稿；TC-B-06 登记进 `scripts/test/README.md` 的 `## TC-B 判据`。评审 QA 位逐条给出了"能区分正确实现与错误实现的最小输入"，已并在表里）：

| # | 判据 | 防什么 | 钉死用例（测试名开头） |
|---|---|---|---|
| TB1 | 义项读取：有 Context 的行取到；`[KEEP]` 行、表头、无 Context 的行、第三格只有空白的行不取；只取第三格（多出的格丢）；无尾竖线的三列行不取义项；键与 `parseGlossary` 的 `en` 逐字相同；`parseGlossary` 的返回形状与结果不变（TA1 原用例不动） | 给 `parseGlossary` 加字段，涟及二十多条既有断言 | termbase.test "TB1-" |
| TB2 | 回传解析：`English :: 译法` 解析；`#`（含缩进）与空行忽略；取第一个 `::`；`zh` 里的 `\|` 不拆别名；缺 `::`、一侧为空进 `bad`（trim 后照录）；同文件重复键照收；null → 空台账 | 坏行被静默吞掉，自定译法无声丢失 | termbase.test "TB2-" |
| TB3 | 归并判定：`stale` / `unmerged` / `conflict` 三种结果各有正反例；单向归并（表里 `Agents` 不归并回传 `agent`）；规则 ① ② ③ 各有"只在这一处"的用例；`zh` 不在译文里优先判 `stale`；null 入参不抛；`returned` 的元素是英文小写（不经 `annoKey`），回传 `Agents` 不让 ignored `agent` 免报；coverage 动词 CLI 也传 returns | 空理由绕过；入表后别的 chunk 译法不同却一字不报；回传走 ignored 被 coverage 反复报 | termbase.test "TB3-" |
| TB4 | 投影义项行：条目下一行 `# 语境：`（位置钉死，不是文件末尾汇总）；不传 `contexts` 时与旧版逐字节相同；折叠空白先于截断、超 120 截断加 `…`；**真 `runHandoff` 落盘的文件里有义项的条目下一行恰是 `# 语境：c`、没义项的条目后没有**（既有断言全是 `includes()`，钉不住"忘了传 contexts"）；**真 `runHandoff` 生成的投影跑终检 → 无"投影不一致"WARN，换成旧格式投影 → 有**；`parseProjection` 忽略义项行 | 无义项的条目字节变了；实现者忘了在 `runHandoff` 或终检传 `contexts` 而测试全绿 | handoff.test、final-gate.test "TB4-" |
| TB5 | 机械校验的回传检查：`returns` 缺省与空台账都零检查（INHERITED 对照夹具不触发）；三种 `why` 各一条 FAIL，文案与 `detail` 钉死；先 `return-format` 后 `return-merged`；旧形态 keepList（没有 `ignored` / `scoped` 键）与 null glossary 不抛；只有登记类 FAIL 时不写 `reject` 事件（对照：混有译文类 FAIL 照写） | 自定译法没有着落就放行；新检查把 fork 对照用例带红；登记问题白占打回额度 | verify-mech.test "TB5-" |
| TB6 | CLI 与记录：自动读回传件 / 术语表 / 登记表（`--keep-list` 显式优先；没传时回传检查用自动读到的）；记录的 `projectionSha` 等于 `sha12(projectionBody(projection))`，不带投影与非 handoff 格式的头都为 null 且不抛；锚行变、正文不变 → `projectionSha` 不变；投影头 sha 等于 `sha12(术语表文本)` → 无 WARN，术语表改一字 → WARN 而 `passed` 不变 | 漏传 `--keep-list` 时成批假 FAIL；拿重渲染文本算 sha，WARN 永远清不掉；术语表一改全部 chunk 都被当成变了 | verify-mech.test "TB6-" |
| TB7 | status：未归并 → ⚠ 汇总行与 `--json` 的 `returns`（含 `bad` 与不合规文件）；与表不一致、不在译文里、坏行、不合规文件 → 各有 ⚠；`projectionSha` 为 null → 一条"没带投影"⚠；投影未重生成 → ⚠；投影正文变了 → 阶段回 `verify`（在本来是 done 的夹具上断言）而 residue 不被覆盖；记录缺 `projectionSha` 键（升级前的记录）按 null 处理 → 一条"没带投影"⚠、不当成已变更；没有术语表的目录 → 投影头没得比；合并后退回到 translate / adjudicate / verify 的 chunk → 队列先给它的动作、人话行不写"全部过审"；keep-list JSON 损坏不崩；指纹含术语表 sha 与回传摘要；`retranslate` / `restart` 清掉回传件 | 主 agent 到终检才知道有回传没归并；术语表改了阶段不动；`null` 被当成"已变更"常驻 ⚠ | status.test "TB7-" |
| TB8 | 终检：与 Step 5 同参——未归并、坏行按违规 chunk FAIL，`{ scope, check }` 字面是 `return-merged` / `return-format`，4 条以上逐条列出不截断；只有登记类 FAIL 时摘要 / 菜单写"登记类：…不作废译文、不重审"，混有其它 FAIL 时照旧（既有文案用例不动）；2.5 段传 returns（回传词在 ignored 里时不报"ignored 非候选"）；回传件缺失按空台账、不抛 | 台账互相矛盾仍交付；处置者按摘要白走一轮 Step 6/7；`term-coverage` 的摘要与 message 打架（HANDOFF §10 #19） | final-gate.test "TB8-" |
| TB9 | 审校包预算：投影预算常量 4,300、附件预算 ≤6,700、包 ≤40,000（夹具口径，估数） | 预算估数与真实投影脱节（plan-v1 §10 第 3 条） | sizes.test 档 3b |
| TB10 | 基线与字节门：run.sh 串行全绿；346 只增不减；SKILL.md ≤20,000B；references 单件 ≤6,000B；判据登记 | 回归；字节门失守 | sizes.test / 运行时计数 |

**用例实际所在（2026-12-12 核对，TC-A-09 登记时以此为准）**：

| 判据 | 所在文件 | 用例名前缀与备注 |
|---|---|---|
| TA1 | termbase.test.mjs | `TA1 `（4 条表头夹具）+ 1 条表头收紧（裁定 #9，名字以 `TA1 表头收紧` 开头） |
| TA2 | termbase.test.mjs | `TA2-1` 至 `TA2-21`（TA2-4 的 caps 正例已改用 GPU / NATO；TA2-12 标题微调过） |
| TA3 | termbase.test.mjs | `TA3-1` 至 `TA3-7` |
| TA4 | termbase.test.mjs | `TA4-1` 至 `TA4-13`（TA4-8 起是语境内包含） |
| TA5 | final-gate.test.mjs | `TA5-1` 至 `TA5-7`（TA5-2 把"删行改频次"拆成删行、改频次两个变体，共四种篡改；TA5-7 是 chunk 读不到不抛错，超出卡上点名的六条） |
| TA11 | consistency.test.mjs | `TA11-1`、`TA11-2`、`TA11-3`、`TA11-5`（TA11-5 是术语转义、译名逐字数；TA11-4 因 ⑧ 不接入不适用，没有用例） |
| TA6 | termbase.test.mjs、verify-mech.test.mjs | `TA6-1`、`TA6-2` 在 termbase；`TA6-3`、`TA6-4` 在 verify-mech（`duplicateAnnotations` 的实现在 termbase、verify-mech 原处再导出）；`TA6-5`、`TA6-6`（文件路径与裸域名豁免）、`TA6-7`（不计标题双语锚行）在 termbase.test.mjs；`TA6-8`（`stripHeadingAnchors` 迁入后的原处再导出）在 verify-mech.test.mjs（TC-A-13） |
| TA7 | status.test.mjs | `TA7-1` 至 `TA7-3` |
| TA8 | final-gate.test.mjs | `TA8-1` 至 `TA8-3`（TA8-3：标题双语锚行不触发，TC-A-13） |
| TA9 | verify-mech.test.mjs | `TA9-1` 至 `TA9-5` |
| TA10 | verify-mech.test.mjs | `TA10 ` |
| TA12 | import-draft.test.mjs | `TA12 `（`termbase/` 受类保留） |
| TA13 | sizes.test.mjs 三档 + run.sh 运行时计数 | 不要求具名用例 |

**TB1–TB10 的用例实际所在**（TC-B-07 汇总，2026-12-16；与立卡时的预期逐条相同，TC-B-06 已把 TB 表与本段登记进 `scripts/test/README.md` 的 `## TC-B 判据`）：TB1–TB3 在 termbase.test.mjs；TB4 在 handoff.test.mjs 与 final-gate.test.mjs；TB5、TB6 在 verify-mech.test.mjs；TB7 在 status.test.mjs；TB8 在 final-gate.test.mjs；TB9 是 sizes.test.mjs 档 3b；TB10 不要求具名用例。

**实际（各卡完成时登记）**：TB1、TB2、TB3 在 termbase.test.mjs——`TB1-1` 至 `TB1-5`、`TB2-1` 至 `TB2-4`、`TB3-1` 至 `TB3-8`（TC-B-01）。另 `TB6-T1`（`projectionBody`）、`TB6-T2`（`findGlossaryFile`）也在 termbase.test.mjs：前缀归 TB6，编号带 T 标明所在文件，verify-mech.test 的 TB6 用例从 TB6-1 起号（TC-B-01）。TB4 在 handoff.test.mjs 与 final-gate.test.mjs——`TB4-1` 至 `TB4-6`（纯函数、clip、parseProjection、真 `runHandoff` 落盘）在前者，`TB4-7`（真 `runHandoff` 的投影跑终检：含义项行无 WARN、旧格式有）在后者，编号跨文件连续；TB9 是 sizes.test.mjs 档 3b（TC-B-02）。TB5、TB6 在 verify-mech.test.mjs——`TB5-1` 至 `TB5-5`、`TB6-1` 至 `TB6-3`（TC-B-03）；连同 TC-B-01 的 `TB6-T1` / `TB6-T2`（在 termbase.test.mjs）。TB7 在 status.test.mjs——`TB7-1` 至 `TB7-12`（TC-B-04；`TB7-9` 于 2026-12-17 按裁定 §1.8 #18 改写，TC-B-08），`TB7-13`、`TB7-14`（TC-B-09）。TB8 在 final-gate.test.mjs——`TB8-1` 至 `TB8-10`（TC-B-05）。

## 6. 基线影响（既有断言或夹具被改变，而不是新增）

| 位置 | 变化 | 处置 |
|---|---|---|
| status.test.mjs:96（pushThroughVerify 夹具） | 每个 chunk 的台账都是同一条 «alpha» 保留，按新规则会被判重复保留 | 台账行改 `«alpha-${n}»`；断言值不改（B1） |
| consistency.test.mjs:20（具名导入 parseGlossary） | 实现迁走 | 靠 consistency.mjs 原处再导出保持，不改 import |
| consistency.test.mjs:36-44（checkTerms 用例） | parseGlossary 换实现后字段名从 `translation` 变 `zh`；`[KEEP]` 条目不再出现在解析结果里 | 断言值不变（仍是 1 条、term 为 pipeline），只改夹具字段名 |
| consistency.test.mjs:118-129（workdir 夹具） | ① 的散文视图变了 | 预期不变：裸 `pipeline` 仍报 1 条；新列为 `—` |
| verify-mech.test.mjs:58-70（INHERITED） | 新增 xl 独有的 FAIL 检查 | 用例夹具不得触发 `keep-list-body`；对照断言一行不改 |
| final-gate.test.mjs 的 greenDir 夹具 | 新增 global 检查 | 先跑；若触发，给夹具补登记 |
| handoff.test.mjs:44-52、:104-119 | parseGlossary、enVariants 换成再导出 | 不变 |
| sizes.test.mjs 档 2 | references 从 15 件变 16 件 | 断言是 `>= 14`，不变 |
| scripts/test/README.md:259（GR5 "11 个 CLI"） | 多一个 CLI | 改"12" |
| SKILL.md:21-22（封闭集逐件枚举） | 12→13、15→16 | 同步改，无测试校验，人工对账 |

**批 B**（基线 `5316ad0`；2026-12-15 的预估，实现后以实际为准，红了就登记）：

| 位置 | 变化 | 处置 |
|---|---|---|
| sizes.test.mjs:162–163 | 预算常量 1,400 → 4,300、附件上限 3,800 → 6,700 | 断言值随预算改实数；包上限 40,000 不动（TC-B-02） |
| handoff.test.mjs:175 的 `runHandoff` 夹具 | 术语表两条都带 Context（"c"），落盘投影多出 `# 语境：c` | 既有断言不会红（都是 `includes()` 与幂等比较）——QA 位在副本上模拟"只改 `renderProjection`、`runHandoff` 忘传"仍 14/14 全绿；靠 TB4 的新增断言钉（TC-B-02） |
| final-gate.test.mjs:216 的夹具术语表 | 带 Context（`语境`），该夹具没有落盘投影 | 无影响（登记备查） |
| verify-mech.test.mjs:450–459（CLI `--projection` 夹具） | 投影头是 `# 投影`，不是 handoff 格式 | 记录的 `projectionSha` 为 null、不抛（TB6 钉；TC-B-03） |
| verify-mech.mjs:731（CLI 读登记表） | `loadKeepList` → `loadRegistry` | 既有检查的输入不变（四键逐式相同；D18） |
| verify-results.json 的记录 | 多一个字段 `projectionSha` | 既有断言逐字段取值，不深比较整条记录 |
| status 的 `fingerprint()` | 多两段（术语表 sha、回传摘要） | status.md 头部的指纹行变长；若有用例钉了字面值，跟随更新（先跑，红了登记；TC-B-04） |
| status.test.mjs 的既有夹具 | `scanWorkdir` 多读几类文件 | 夹具没有术语表、回传件，记录没有 `projectionSha` 键 → 无新增 ⚠（QA 位实跑 58/58；TC-B-04） |
| verify-mech.test.mjs:58–70（INHERITED） | `verify()` 新增两项检查 | 夹具没有回传件 → 不触发；对照断言一行不改（TC-B-03） |
| SKILL.md Step 3 / 4 / 6 标题 | 去掉"串行" | 对齐并发纪律（用户 2026-10-28 指令；TC-B-06） |
| 已交付运行的落盘投影（不在仓库里） | 升级前生成的不含义项行 | 终检对它们报"投影不一致"WARN，重跑 handoff.mjs 即消；不做兼容（S15） |

**批 B 的实际（2026-12-16，TC-B-07 核对）**：上表各行都与预估一致。既有断言值只改了 `sizes.test.mjs` 档 3b 的两处预算数；`handoff.test.mjs:175` 的夹具如预估没有红（由 TB4 钉住）；`verify-mech.test.mjs:450–459` 的夹具记录 `projectionSha` 为 null（TB6-2 钉）；指纹变长没有让任何用例变红（没有用例钉字面值，只有 CS1 一处动态取值）；INHERITED 对照两处都没有触发新检查。 **评估后追加（2026-12-17）**：TC-B-08 把 `TB7-9` 的期望按裁定翻转（批 B 自己的用例，不在 `5316ad0` 的基线里），TC-B-09 新增 `TB7-13`、`TB7-14`；status 70 → 72，合计 402 → 404，既有用例一行未改。

## 7. 顺序、会话与内存

```
TC-A-00 → 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09 → 10
                         └─（06、07 只依赖 01，可提前，但仍一次只做一张）
```

**2026-12-09 修订后的顺序**（TC-A-04 未过门，用户裁定见 §1.4；2026-12-12 按裁定 §1.5 的 B 插入 TC-A-12）：

```
00 → 01 → 02 → 03 → 04（未过门，停）→ 06 → 07 → 11（候选单元改造与重标，须过门）→ 05 → 08 → 12（括注重复豁免文件路径与裸域名）→ 09 → 10
```

- **新会话做**：新会话开头先读 HANDOFF.md 的 §0（现状、怎么接着做、环境与坑），再读它的 §3 与当前任务卡。
- **单 subagent 串行**：这是编程任务，实现 subagent 一次只派一个。
- **测试**：每张卡只跑自己涉及的测试文件（一次一个）；完整 run.sh 只在 TC-A-00 与 TC-A-10 各跑一次。
- **提交**：每张实现卡（01–09）完成即提交（D15）。
- **上下文**：主会话只编排，不读实现细节；实现 subagent 的输入只给当前任务卡与它引用的规格节。
- **评估分会话**：TC-A-10 之后另开会话做独立评估（§11）。

**批 B 的顺序**（2026-12-15 定稿）：

```
01 → 02 → 03 → 04 → 05 → 06 → 07
```

- 依赖：02、03、04 只依赖 01；05 依赖 03（`verify()` 的入参），排在 02、04 之后；06 依赖 01–05；07 依赖 01–06。一次只做一张。
- **新会话做**：开头先读本文 §0，再读 §4.2 里当前的卡与它引用的规格节（S14–S22）。开工前的两件事用户已答复（§1.7 末），不必再问。
- **单 subagent 串行**：实现 subagent 一次只派一个；任务书只给当前卡与它引用的规格节、硬约束、报告格式。
- **测试**：每张卡只跑自己涉及的测试文件（一次一个）；完整 run.sh 只在 TC-B-07 跑一次——基线 `5316ad0` 的 346/346 与逐文件数在 §0.1，开工前不必重跑。
- **提交**：每张实现卡完成并通过验收后提交一笔（D15，用户 2026-12-15 同意）；每笔 message 以任务 ID 开头；不 push，push 等用户开口。
- **上下文**：主会话只编排，不读实现细节。
- **评估分会话**：TC-B-07 之后另开会话做独立评估（§11 第 11–20 条）。
- **实际（2026-12-16 至 17）**：按此顺序在同一会话内做完；TC-B-06 由实现 subagent 做两轮（第一轮停下请裁定），TC-B-07 由主会话做；TC-B-03 的实现 subagent 中途被用量上限打断、停在检查点一次。

## 8. 完成的定义

批 A 算完，当且仅当：

1. 十三张卡（TC-A-00 至 TC-A-12）都有结论，§10 的偏离登记完整（TC-A-04 按 D11 停下、由 TC-A-11 接替，状态是"停下待裁定"而不是"已完成"，见 §10 #23）。
2. `bash scripts/test/run.sh` exit 0，用例数 = 247 + 新增，零删除零改名。
3. sizes 三档全绿；SKILL.md ≤20,000B，references 16 件各 ≤6,000B。
4. calibration-TC-A-11.md 落盘，噪声占比达标（过门的那一轮；calibration-TC-A.md 是未过门的前一轮记录）。
5. test/README 有 TC-A 判据表，TA1–TA12 各有具名用例。
6. WORKLOG 有 TC-A 条目；提交按卡分开；`git status` 干净（当时除外的 truth 残留已于 2026-12-14 处置，§1.6 #12）。
7. 独立评估会话给出结论。评估通过之前不进批 B。

批 B 算完，当且仅当：

1. 七张卡（TC-B-01 至 TC-B-07）都有结论，§10 的偏离登记完整。
2. `bash scripts/test/run.sh` exit 0，用例数 = 346 + 新增，零删除零改名（基线 `5316ad0`）。
3. sizes 三档全绿；SKILL.md ≤20,000B（目标 ≤19,980B），references 16 件各 ≤6,000B；封闭集不变。
4. S14–S22 都已落地：TB1–TB10 登记进 test/README 的 `## TC-B 判据`，TB1–TB8 各有具名用例，本文 §5 的"用例实际所在"按实际登记。
5. 五条裁定（§1.7 #13–#17）与 D16–D20 在代码和文档里确实是这样实现的；T3 没有做机械观测。
6. 各卡的"真实运行只读实跑"结果记进执行记录，与 plan-TC-B.md §2 的取证对得上；refined-stock 的 porcelain 全程为空。
7. WORKLOG 有 TC-B 条目；提交按卡分开（D15，用户 2026-12-15 同意）；版本号与 tag 在收官时问过用户（D12）；push 等用户开口。
8. 独立评估会话给出结论（§11 第 11–20 条）。

**2026-12-18：批 B 收官**——八条都成立，另加两张修复卡（TC-B-08、TC-B-09）与它们的抽核（§11 第 21 条，通过）；用户 2026-12-18 回"同意"后打 tag `yiyue31-xl-translator/v0.6.0` 并 push。抽核带出的一项（§10 #35）不在这一批，已立卡排下一批（§4.3）。

## 9. 风险与对策

| 风险 | 对策 |
|---|---|
| 新 global 检查在现有绿夹具上误触发，整批 PASS 用例变 global FAIL | 补夹具登记，不给检查加旁路（TC-A-05 的约束） |
| 标定发现噪声超标 | 调停用表或规则，≤2 轮；仍不达标就停，上报用户（D11） |
| 违规方阶段回 adjudicate 打乱既有状态机用例 | 除 :96 夹具跟随新规则外，以既有用例为准修正实现，不改断言值；residue 优先 |
| SKILL.md 腾不出字节 | 先合并重复的并发条目；仍不够就把 Step 10 的 F1–F13 摘要再压缩（权威在 test/README） |
| 单复数变体匹配的已知误差（News → New） | 记入 terminology.md，本批不处理 |
| termbase 与 verify-mech 各有一份剥离正则，日后漂移 | termbase 里注明来源行号；TA2-3 钉住行为；改其一必须同改另一 |
| 实现中发现计划本身有错 | 不自行改计划：登记 §10 并上报用户 |

**批 B**：

| 风险 | 对策 |
|---|---|
| SKILL.md 腾不出 120B（现 19,972B，离硬门 28B） | 先压 S22 列出的四处可压措辞；仍不够就把 Step 10 的 F 摘要再压缩（权威在 test/README）；不抬高硬门 |
| terminology.md 贴着 6,000B 上限（余 517B，要加约 460B） | 两节只写规则、检查名与局限，译者侧的格式放 translate-prompt.md；先压 §3、§5 的措辞，goal-why 不动 |
| 在真实运行目录里跑 CLI 或 `scanWorkdir` 会写盘（校验记录、事件、`pending.md` 自愈） | 只 import 纯函数或读文件；要跑 CLI 先把目录拷到 `/tmp`；跑前跑后查 refined-stock 的 porcelain（§0.3） |
| 实现者忘了在 `runHandoff` 或终检的重推导传 `contexts`，而既有断言都是 `includes()`、测试全绿 | TB4 的两条真断言（落盘件里有 `# 语境：`；真投影跑终检无 WARN） |
| SKILL.md Step 5 的调用行没有 `--keep-list`，漏传登记表时回传被成批误报"未归并" | CLI 自动读登记表（D18）；TB6 |
| 登记类 FAIL 占"同 chunk 打回 ≤2"的额度，头一回 Step 5 必挂起 | 登记类不写 `reject` 事件（D17）；TB5 |
| 术语表每改一次，全部 chunk 都被打回 verify | 比投影正文而不是术语表 sha（D19）；TB7 |
| 新检查把 fork 对照用例（INHERITED）带红 | `returns` 缺省整段跳过；对照夹具不得触发；对照断言一行不改 |
| 审校单元包撞 40KB（术语表更大的文档） | 已接受的代价（§1.7 #14）：出口是"首审切半送审"；写进 terminology.md |
| 实现中发现计划本身有错 | 不自行改规格：是技术决定且只有一个与既有纪律一致的做法时，主会话裁定、登记 §10；涉及产品口径或范围时停下问用户 |

## 10. 偏离登记

| # | 偏离的是 | 偏离内容 | 理由 | 影响的卡 / 判据 |
|---|---|---|---|---|
| 1 | §7"完整 run.sh 只在 TC-A-00 与 TC-A-10 各跑一次" | TC-A-01 开工前，在基线树状态（6245fcd，工作区只有未提交的执行计划）多跑一次完整 run.sh 留逐文件计数：consistency 10、derive-bilingual 23、final-gate 35、handoff 14、import-draft 10、merge 18、probe 9、segment 11、sizes 4、status 55、verify-mech 40、word-counter 3、merge.regression 7、segment.regression 8，合计 247/247 | TA13-2 要求逐文件对照 TC-A-00 的基线，而 TC-A-00 只记了总数，逐文件数没留底；工作区只在开工前还是基线状态 | TC-A-10 / TA13-2（只多一份留底数，不改任何判定） |
| 2 | §6 基线影响表"consistency.test.mjs:36-44 只改夹具字段名" | consistency.test.mjs 一字未改 | 该夹具由 `parseGlossary("…")` 构造，没有手写字段名；解析器换成 termbase 的之后字段名自然是 `zh` / `en`，用例原样通过（仍是 1 条、term 为 pipeline）。计划这一行是误判 | TC-A-01；断言值未变 |
| 3 | TC-A-01(e)(f) 的字面写法 `export { parseGlossary } from "./termbase.mjs";` | 三处统一写成 `import { x } from "./termbase.mjs"; export { x };` | 裸 `export { x } from` 不产生本地绑定，而 handoff / final-gate / consistency 内部都还在用这些函数，照字面写会 ReferenceError。对外仍是同一条再导出（测试断言三处导出与 termbase 是同一函数对象） | TC-A-01 |
| 4 | S2 无分隔行分支 | **按规格字面实现，未改**；边界上报待用户裁定：首列用未锚定的 `/english\|term\|英文\|术语/i`，无分隔行且第一表格行首列含这些字样的条目（如 `Terminal`、`Determinantal`）会被当成表头丢掉（主会话实跑确认） | 规格只写"匹配"。收紧成整格相等属计划变更，按 §9"不自行改计划"上报。Step 2 术语表都带分隔行，现实风险低 | TC-A-01 / TA1；2026-12-11 用户同意收紧（§1.4 #9），并入 TC-A-11 收尾 |
| 5 | （非偏离，备查）S3 / S4 / S7 没写死处的实现选择 | ① 候选"出现次数"的边界：原样、大小写敏感、整词，字母数字为边界；② 无位置参数 / 缺 `--verb` / 未知动词 → exit 1（同级脚本惯例），有 original 但 `chunks/` 无 chunk 文件 → exit 2；③ 标题行在剥完围栏之后才识别（围栏里的 `# 注释` 不算标题）；④ 候选件末尾带一个换行；⑤ `STOP` 导出，TA2-4 把 S3 初稿全文钉了一份副本 | 规格、评估标准都没覆盖这些细节；记下来供独立评估对账 | TC-A-02 / TA2；②使 exit 1 同时表示"用法错"与"coverage 有 unresolved"，靠输出渠道区分（用法错走 stderr）；⑤意味着 TC-A-04 增删停用表时要同步改测试副本 |
| 6 | （非偏离，规格含糊处的解读）S6 / S7 / S8 | ① scoped 死条目：落位计数走命中链，WARN 独立——候选已由 glossary / ignored 落位时照出；② 登记冲突只看入关候选（count ≥ minFreq），ignored 非候选看任何频次（S6 明文）；③ scoped 键原样查找（大小写敏感，同 checkKeepList），三列表与 ignored 的 term 整串比较、不 trim；④ 多源一译按字面，单复数两条同译也报；⑤ 新增导出 `judgeCoverage`（读盘后的输入 → 判定 + 候选件不一致提示）；⑥ S8"不读 `termbase/candidates`"读作"读来比对、不拿来下结论"；⑦ CLI 人话行与 S8 的终检 message 只有前半段相同，后半段不同（TC-A-05 按 S8 逐字另写）；⑧ glossary / keep-list 缺失按空表、候选件不存在不出提示、`--min-freq` 非法为用法错 | 规格没写死。S7 / S8 都要"从原文重推导 + 候选件比对"，两层之间需要一个编排函数，计划没给名字 | TC-A-03 / TA3、TA4；⑤⑥⑦ 影响 TC-A-05 |
| 7 | TC-A-04 评估标准"噪声占比 ≤30%"、D11 | **未过门**：调两轮后仍是 59.3%（5 运行，67/113）/ 54.5%（加夹具，67/123）。按 D11 停下，TC-A-05 不进 | 噪声是结构性的：67 条里 53 条是多词专名的碎片（`Code` ← Claude Code），"左邻是大写词就跳"这类规则会让未登记的名字整条消失，模拟下来也只到 41%–47%。要过门需计划变更——多词候选，或落位匹配放宽到词级包含（三种做法与影响见 `calibration-TC-A.md` §10.2）。**待用户裁定** | TC-A-04；TC-A-05 挂起；TC-A-09 的 Step 2 关卡行（"候选零未落位"）在裁定前不能写成硬关卡 |
| 8 | §1.1 裁定 #3"标定后可调，调了要登记 §10"、TC-A-02 的 TA2-4 | 规则终稿相对初稿改了三处，都在"可以改的"范围内：① medial 位置规则由 21 字黑名单改为白名单（左端须为字母 / 数字 / 逗号 / 右括号右引号 / 列表连接符 / 提及符）；② camel / medial 的词尾边界含拉丁扩展字母（`Erdős` 不再截成 `Erd`）；③ 停用表 73 → 256（地名族名 18、罗马数字 17、通用缩写与记号 9、全大写功能词 15、带编号通名 10、句首功能词 114）。随之改动：TA2-4 的 caps 正例由 `US` / `EU` 换成 `GPU` / `NATO`（两者入停用表）；TA2-1 的钉死候选表删 `US` / `EU` 两行、候选数 6 → 4（先手算后改）；新增 TA2-12、TA2-13 | 两轮都只做减法：新增候选 0，消失 59 条逐条是噪声，没有真空档或已登记异形消失。N=3 未动（建议维持） | TC-A-02 / TA2（TA2-4 用例名变了；它不在 247 基线内，TA13-2 不受影响）；TC-A-09 登记判据表时按新名；US / UK / EU 入表于 2026-12-13 经用户裁定追认（§1.6 #10） |
| 9 | TC-A-04 的分类口径与量法（卡片只写"真空档 / 噪声"） | ① 分类加了第三类**已登记异形**（词条是专名、那次运行也登记了，只是形态不同：带版本号、连字符整串、全名的一部分），算非噪声；② 加**存疑**标记，同时报"噪声占比"与"噪声 + 存疑占比"；③ 噪声占比在"5 运行合计"与"加夹具合计"两个口径下都须 ≤30%；④ 夹具按二级 ATX 标题切成 23 段（卡片只说"按标题切"）；⑤ ⑧ 的译文一侧用 `stripMechanical`（比 S11 写的"剥括注对与标题锚行"多剥代码与 URL），原文一侧不数标题 | 已登记异形 54 条（≥3 带 29）在真实使用中都会成为关卡上的 FAIL，评审者得逐条写 ignored——单列出来供裁定。两种口径下的占比、敏感性分析在 `calibration-TC-A.md` §2.5 | TC-A-04；§10 #7 |
| 10 | S11 末段 ⑧ 的接入（TC-A-08 的可选项） | **不接入**：5 运行 213 个对象、44 条被列为混用，真混用 1 条（2.3%），远低于 50% | 按 S11 的判法；TC-A-08 只做 ① 的两件事 | TC-A-08（TA11-4 不适用） |
| 11 | 实现 subagent 的中断与接续（§7"单 subagent 串行"） | TC-A-04 的实现 subagent 两次因 API 用量上限（429）中断：第一次停在第 0 轮分类之后，第二次停在文档装配之前。两次都从磁盘检查点（标签文件、脚本、/tmp 下的模板与草稿）接续，第二次用消息恢复原 subagent 的上下文；最后的收尾（模板入库、装配正式文档、核对、提交）由主会话完成 | 限额是外部约束；检查点落盘使接续不丢工。主会话做收尾是因为剩下的都是机械步骤，再派一个 subagent 重读全部上下文不划算 | 无：第 0 轮与终稿的数字均经主会话独立复算 |
| 12 | S1 的依赖图（"status → termbase、verify-mech"）与 S9（status 调 verify-mech.mjs 导出的 `duplicateAnnotations`） | 依赖图漏了一条既有边：verify-mech.mjs:37 `import { sectionSlices, appendEvents } from "./status.mjs"`，而 status 目前并不 import verify-mech。照 S9 字面做会造出 status ↔ verify-mech 的环。**裁定（主会话，2026-12-09）：不成环**——`englishAnnotationMatches` / `fenceAwareAnnotationMatches` 迁入 termbase 并在 verify-mech 原处再导出，`duplicateAnnotations` 的函数体随之放 termbase、verify-mech 原处再导出；status 只 import termbase。S1 / S9 措辞已同步订正 | 仓库的不变量是不成环（HANDOFF §6、D1、G3 ① 把成环判为 major）；做法与 D2"迁入 termbase、原处再导出"的先例一致。这是有唯一合理解的技术决定，没有停下来等用户，在此登记并在汇报里告知 | TC-A-06；S1、S9 |
| 13 | （观察；2026-12-12 用户裁定豁免——S9 修订、新卡 TC-A-12，见 #18）S9 的豁免范围 | 主会话用纯函数在 5 个已交付运行上只读实跑：跨 chunk 重复 3 个键（ai-first、gpt-5.5、reasoning——与 HANDOFF §2 记的实证对上）；**同 chunk 重复 13 处**（HANDOFF 只记了 2 处）：State-of-AI 3 处（`rsi` ×2、`press.airstreet.com` ×2、`airstreet.com/event` ×2）、AI-Native-SDLC 8 处（全是文件路径括注：`plan.md`、`review.md`、`.claude/settings.json`……各 ×2）、weight-space 2 处（`reasoning` ×3、×2）。S9 只豁免带 scheme 的 URL 与精选表左值，文件路径与裸域名不在内——这类文档重跑时终检会多报一批 annotation-dup | 这是按规格实现的结果，不是缺陷；但"文件路径 / 裸域名的括注同 chunk 出现两次要不要算重复"是产品口径，属计划变更，没有擅自扩豁免 | TC-A-06 / TA6-3；TC-A-09 的 terminology.md 写豁免规则时要与此一致 |
| 14 | （观察；2026-12-12 用户裁定维持算违规，规格不动）S10"原文含该条目"含标题行 | 主会话用 `verify()`（纯函数）在 5 个已交付运行上只读实跑：`keep-list-body` 共 5 条——正文 2 条（State-of-AI c04 `Erdős problems`、claude-code-team c02 `pull request`），条目只出现在原文标题行的 3 条（State-of-AI c04 `Millennium Prize`、c08 `ROI`、c09 `M&A`：译文标题译成了中文，锚行照录）。实现者把后一类标为"疑似假阳性" | 按 S10 照搬 `checkKeepList` 的比法，条目的每一处出现（含标题）都受"原样保留"约束，所以后一类按规格是正文被译出，不是缺陷。若用户认为"标题可例外"，需要改规格（改成"原文非标题部分含该条目"）——没有擅自改 | TC-A-07 / TA9；动机实例（`IDs` 正文写 `ID`）按 D7 是合法形态，本检查不报，与卡片预期一致 |
| 15 | TC-A-07 的细节 | ① 既有对照用例"keep-list 条目被改写 → keep-list FAIL"的夹具条目由 `integrity` 换成 `IDs`（原文加 "and stable IDs"、译文加"且 ID 稳定"）：原条目会同时触发 `keep-list` 与 `keep-list-body`，对照夹具不得触发后者；断言两行未动，演示的形态由"整词译出"变成"单复数改写"；② 清单编号用 4.5（S10 没规定编号）；③ TA9-5 在卡上写的是"全绿、一行未改"，本身不可执行，落成"对照夹具不触发 `keep-list-body` 且与 fork 源一致" | 都是规格没写死处的实现选择 | TC-A-07 / TA9 |
| 16 | TC-A-11 的选型：三个机制（裁定 #7 只说了"多词候选 + 词级包含"） | 变体 A（名字跨度 + 语境内的词级包含）过不了门：5 运行噪声 35.9% / 36.6%（两轮）。变体 B（再加**小写佐证**）过门：4.2% / 3.2%。小写佐证是新增机制——代价：首字母大写的普通词被文档当专名用的一类不再进候选（夹具 ≥3 带的 `Memory`、`Session`、`Tier`；真实运行只有 State-of-AI 频次 2 带的 `System 2`）；5 运行 ≥3 带的真空档一条没少 | 没有它过不了门；这一类靠大写规则本来就抓不准，归批 B 的 T3（定义句观测）。主会话预量后把它写进任务卡，要求两个变体都量、边际效果逐条列出。**用户确认之前不进 TC-A-05**（2026-12-12 用户确认采用，§1.5 的 A） | TC-A-11；TC-A-05 的前置；逐条边际效果在 `calibration-TC-A-11.md` §6 |
| 17 | TC-A-11 的实现细节 | ① `resolveCoverage` 选项新增 `contained`（签名与返回不变）；② 停用表 256 → 258（`United Kingdom`、`European Union`）；③ 既有真空档里，`Wren`（State-of-AI，旧频次 3）因一处并入多词跨度降到频次 2 带——一条真缺口出了关卡；`AGI` 并入已登记的 ARC-AGI-2/3；④ TA2-12 的标题微调；⑤ `calibration.mjs` 为多词候选做了扩展；⑥ 裁定 #9（glossary 表头收紧）随本卡实施；⑦ 收尾两次被 API 用量上限打断，最后一次的验收由主会话直接做完 | 规格修订稿全文（含代码全文）在 `calibration-TC-A-11.md` §8；执行计划 §3 的 S3 / S6 只留摘要与指针，初稿折叠保留 | TC-A-11；TC-A-09 登记判据表时按新用例名（TA2-14 至 TA2-21、TA4-8 至 TA4-13、TA1 表头收紧） |
| 18 | 计划的范围（新增一张卡）；S9 的豁免范围 | 2026-12-12 用户对 §1.5 的 B 裁定"豁免"：括注重复的豁免在 URL 与精选表左值之外加一类——文件路径与裸域名（判据见 S9 修订稿；判据初稿"整串不含大写字母"在真实运行上量出 13 → 6，冻结前改为"小写扩展名 + 主干不混合大小写"，改后 13 → 3）。为此新增卡 TC-A-12（排 TC-A-08 之后、TC-A-09 之前），TC-A-09 的依赖随之加 TC-A-12；§8 的"十一张卡"改为十三张 | 按原规格，真实运行上同 chunk 重复 13 处里 10 处是文件路径与裸域名——它们原样保留、不存在译法漂移，报出来是假 FAIL。这是产品口径，用户裁定之后才开始；本条与 §1.5 的记录先于实施 | TC-A-12 / TA6；TC-A-09（terminology.md 的豁免规则）；判据表 TA6 一行 |
| 19 | TC-A-05 的细节与规格含糊处的解读 | ① keep-list 解析失败时 2.5 段**整段不下判定**（unresolved 与 warns 都不出）——卡上写"只报既有的 params 一条，不重复报 term-coverage"，登记表未知时拿空表判会报出假的未落位；② 候选件不存在 → 不比对、无提示，所以"删除候选件"没有不一致 WARN（主会话的任务书曾要求三种篡改都有提示，是任务书写错，按 S8 实现）；③ "删行改频次"拆成删行、改频次两个变体，加假候选，共四种；④ 多一条 TA5-7（chunk 文件读不到 → 按空串重推、不抛错），卡上没点名；⑤ TA5-2 的基线用真实 CLI 生成候选件而不是手调 `renderCandidates`，顺带钉住"CLI 与终检口径一致"；⑥ chunk 文件集合的两个来源（manifest 与目录列举）病态下不一致，登记为既有问题（§1.5 #13）。**（观察，供用户知悉）半径文案**：term-coverage 是 global，所以摘要与 pending.md 菜单写"全局阶段作废重走"，与 message 里的"不作废翻译成果"读起来不一致；D4 定了 scope 字面值、S8 定了文案，按既有机制未改——要不要给 term-coverage 单独一句摘要，属产品口径 | ①–⑥ 都是规格没写死处的实现选择，记下来供独立评估对账；⑥ 不改任何判定 | TC-A-05 / TA5；TC-A-09（若用户要改半径文案，SKILL.md 与 README 的对应处随之改）。**2026-12-15 结案**：用户裁定加第三档登记类半径（§1.7 #17），TC-B-05 落地 |
| 20 | TC-A-08 的细节与规格含糊处的解读；一条经裁定的副作用 | ① 文件名"同 S7"：按 termbase `readWorkdir` 锚定行首 `^chunk-(\d{2,3})X?-`、不看扩展名；② "正则同 S3"按现行五步的 `candidateView` 读（S11 写的是初稿的三步），没有另抄正则；③ n 与 `checkTerms` 共用同一条整词正则（大小写不敏感、术语先转义），n 的各形态相加不去重——沿用 `surfaceVariants` 的既有性质（以 s 结尾的术语带一个"去 s 形"，Canvas → Canva），单词术语落在更长条目里的出现也计入，与 `rawCount` 同口径；④ m 是主译名与别名各自逐字、不重叠计数之和，互为子串时不去重；⑤ **规格外新增一行**：无 `chunks/` 且 ① 有条目时，表前出"原文对照不可得（读不到 chunks/ 的 chunk 文件）——后两列记 —，不是 0。"不改退出码、termFlags 数与两列取值；⑥ 多一条 TA11-5（术语转义、译名逐字数不拼正则），TA11-4 因 ⑧ 不接入没有用例。**副作用（主会话裁定：接受，不改视图）**：`stripMechanical` 剥所有括号串与形似裸域名的串，glossary 里形似括注对或裸域名的术语（`Pair(s)`、`Node.js`、`spec.md`）若以纯中文译法登记、译文里留了裸英文，① 不再报——旧视图两条都报 | ①–⑥ 是规格没写死处的实现选择；⑤ 的为什么：决策 subagent 只读这一页，`—` 不写明会被读成 0 次。副作用是 D8（与 en-residue 同一个视图）的直接后果——verify-mech 的 en-residue 检查对这类术语同样看不见，是共享视图的既有性质；让 ① 单独只剥英文括注会让两个视图重新分叉（§9 风险表"两份剥离正则日后漂移"），所以不采用 | TC-A-08 / TA11；TC-A-09 把副作用写进 terminology.md 的已知局限 |
| 21 | TC-A-12 的解读与细节 | ① "含一个带扩展名的文件名段，且该段的主干不是大小写混合"取"存在一段"——多段路径里只要有一段主干不混合就豁免（`Node.js/package.json`）；主会话定规格时的量法也是这一种，真实运行上的 13 → 3 对应它；② "不含空白"用 `/\s/`（含全角空格与 NBSP）；"大小写混合"= 主干同时含 ASCII 大写与小写字母；③ `isPathOrDomain` 自己 trim，`isExemptAnnotation` 传给它的是未 trim 的串——两条路径的调用方都已 trim，精选表比对仍用未 trim 的串；④ `Node.js` 重复照报时归一键是 `node.j`（`annoKey` 去词尾 s 的既有性质，没动）——用例改用 `Claude.md` 演示"看原串不看归一键"；⑤ 用例比卡面清单多钉了每道闸的最小对照（`Claude.md`、`CLAUDE.MD`、`lib/node.js` 与 `lib/Node.js`、`python3.12`、`chunks/03.md` 等）；⑥ `final-gate.mjs` 动了两处注释（描述豁免范围），卡上写的是"不动"——注释过时会误导，属订正不是行为变更 | ①–⑤ 是规格没写死处的实现选择；⑥ 的为什么：注释是给 AI 看的规格说明，留着旧范围等于留着错的规格 | TC-A-12 / TA6；TC-A-09 的 terminology.md 按 S9 修订稿的已知局限写 |
| 22 | §0.2 的"派一个实现 subagent"；S13 的"含六项内容"；README 的改动范围 | ① **TC-A-09 由主会话自己实现**：实现 subagent 返回乱码、磁盘零改动（记录里只有两次工具入参校验失败，没有 429 / 1308），没有重派。② terminology.md 写了八项内容（卡面评估标准写"六项"；S13 的那一行在裁定后已加到八项：小写佐证的已知局限、括注豁免、Step 8 两列）——以 S13 现行为准。③ README 除了卡上三件事，在"终检判据契约"的引言补了一句指针（`term-coverage`、`annotation-dup` 登记在 TC-A 判据的 TA5、TA8）。④ SKILL.md 为付清新增压掉七处复述或动机史（清单见提交 4175f63 的 message），规则本体都留在别处。⑤ analysis.md 那一节里举的漏登实例写成"一份报告漏了人名 Zuckerberg"，没有点名 State-of-AI（运行时文档不绑定某份语料） | ① 为什么不重派：磁盘上没有可接续的检查点，重派等于让新 subagent 把主会话上下文里已有的规格（S3–S13、裁定、标定结论）整体重读；这是最后一张实现卡，验收方法不因谁实现而变，且之后有独立评估——但写的人和验收的人是同一个，独立评估要重点抽核这张卡的产物（§11 第 10 条）。② 是计划文字没跟上裁定。③ 的为什么：引言写着"判据清单的权威登记在此"，不补就是留着一句错话。④ 的为什么：字节门 20,000B，新增 363B 而余量只有 101B | ① 是对流程的偏离；②–⑤ 不改任何判定；TC-A-09；§11 第 10 条 |
| 23 | §8 完成的定义第 1 条"十三张卡的状态都是已完成" | TC-A-04 的状态保持"停下待裁定（标定做完，未过门）"，没有改写成"已完成" | 它按 D11 停下是对的，去向是用户裁定 #7——改走 TC-A-11 并过门；改写状态等于把"未过门"从记录里抹掉。完成的定义第 1 条按"都有结论、且有裁定的去向"理解 | 无（只影响措辞，不影响任何判定）；TC-A-10 |
| 24 | S9 的同 chunk 判据（"译文里同一括注出现 ≥2 次"）；§0.2 的"派一个实现 subagent"；§7 的"十三张卡" | ① **S9 修订**：同 chunk 的计数先剥标题双语锚行。独立评估查出 State-of-AI c01 的 `rsi ×2` 有一处在锚行里（英文标题照录，不是译文括注），照原规格重跑会报出假的 `annotation-dup`；新增卡 TC-A-13 实施（用户 2026-12-13 确认修）。`stripHeadingAnchors` 迁入 termbase、verify-mech 原处再导出；调用点、文案、跨 chunk 路径不动。② TC-A-13 由主会话自己实现，没有派实现 subagent。③ 新卡是评估之后追加的，卡数十三 → 十四（§8 完成的定义写于评估之前，没改） | ① 规格缺口：S9 没考虑锚行，而 S10 对 keep-list 正文保留写过同一条理由（"锚行是原文照录，不算译文保留"）；实现照原规格做了，要改的是规格。② 问题是主会话查出来的，规格、代码位置、夹具都在上下文里；同一天三个评估 subagent 并行已被 API 用量上限全部打断，重派等于整体重读。验收不因谁实现而省：红用例先行、完整 run.sh、真实运行只读复算都照做。③ 与 #22 同类偏离（写的人和验收的人是同一个） | ① TC-A-13 / TA6-7、TA6-8、TA8-3；terminology.md §3；README 与 §5 的 TA6 / TA8 行。②③ 只影响措辞 |
| 25 | 计划里没有收官后的清理这一项 | **2026-12-13 ~ 14 按用户要求清理**（"清理过期和无用的文档和内容。保证工程简洁，干净"）。① 删除 12 个跟踪文件：计划初稿 `plan-v0.md`、三角色评审记录 `review-G3.md`、对旧版交接文档的评审 `review-handoff.md`、WIP 补丁 `local-wip-2026-12-08.patch`、TC-A-11 的原型存档 `tca11-scratch-2026-12-11.tgz`、`measure/` 下 7 个一次性取证脚本（`qa-cands.mjs`、`qa-t4fp.mjs`、`rv-probe.mjs`、`rv-probe2.mjs`、`rv-probe3.mjs`、`rv-probe-glossary.mjs`、`verify-review.mjs`）；另删未跟踪的历史工作稿 `execution-plan-TC-A.md`。② 订正五处过期内容：`references/env-playbook.md` 的并发纪律（"≤5 两波制"→ 与 SKILL.md 一致的"2-3 个并行"，SKILL.md 纪律二加一处指针）；`scripts/final-gate.mjs` 的 `--help` 补 6.5 括注重复一行（评估报告 §3.6 第 2 条）；`docs/WORKLOG.md` 的 S3b 条目（原写"待独立评估"，实际 2026-10-17 已评估合格）；`plan-v1.md` 的旧节号指针（§7.1 → 本文 §0.1）与顶部清理注；两份标定报告及其模板里指向已删文件的两处（任务卡、原型存档）。③ 同日另成一笔：`probe/truth/` 的四个未跟踪文件两份提交、两份删除（§1.6 #12） | ① 都是规划阶段与原型期的中间产物，只被本文、plan-v1.md、两份标定报告及其模板引用，或彼此引用，结论已在别处；git 历史里都在（`ab19366` 及之前），工作区只留结论性的报告、可重跑的脚本与数据、批 B 要用的计划。历史工作稿按用户指示一直不入库，各卡派发时的全文只留在仓库外的备份里（§12）。② 每处都是与现状不符的陈述；不修的话下一个读者会照着错的做（并发人数、`--help` 的规则清单）或找不到文件 | 只动文档、帮助文本、`docs/term-consistency/` 与 `probe/truth/` 的跟踪状态；不改任何判定，测试基线不变（346/346）；SKILL.md 19,945 → 19,972B；tag `v0.5.0` 所指的 `ab19366` 不受影响 |
| 26 | plan-TC-B.md §8 五条的编号落点；S14–S22 并入本文 §3 的做法 | ① 裁定记在新增的 §1.7（#13–#17），没有并进 §1.6——那一节是"三项裁定"，#10–#12 被多处引用，编号不动；计划的定稿说明里原写"§1.6 #13–#17"，已改指 §1.7。② 并入时主会话的拼接脚本把 S17 的一行写坏过：`String.prototype.replace` 的替换串里 `` $` `` 被当成特殊模式，本文 §0–§3 被复制了一份插进 S17；当场发现，按结构修回（去掉多出的一份、补回两个字符），修后 S14–S22 与计划 §3 逐字比对相同，全文无重复标题 | ① 少改既有引用。② 记下来是因为评估对账"S14–S22 是否逐字来自评审过的原文"时需要知道有过这一笔；教训是拼接含 `$` 的文本用切片或按行定位，不用替换串 | 不影响任何判定；批 B 各卡 |
| 27 | （非偏离，规格没写死处的实现选择与两条过目事项的裁定）TC-B-01：S14、S17、S18、S19 的 `projectionBody`、`findGlossaryFile` | ① `findGlossaryFile` 返回 `path.join(root, 名字)` 或 null（不是文件名），不排序、不看 isFile——handoff.mjs / final-gate.mjs 现行写法的逐式抽取，TC-B-02 换调用点时行为不变；② `resolveReturns` 的 `why` 取四个值（未归并 / ignored 理由为空 / 与表不一致 / 不在译文里）：S18 字面是未归并的两个值，S19 写"按 why 三选一"且模板里有 `理由为空 ? …`，四值两边都满足——TC-B-03 拼文案时前两个映射到同一条；③ `conflict` 带 `zhMain`（S19 的文案要用），`merged` 带 `where`（glossary / keep-list / ignored，规格没要求）；④ `glossary` 与 `registry` 同时为 null 时，非 stale 的回传落 `unmerged`——没有表就没有终态；⑤ 回传的 `text` 不是字符串就不判 stale（S18 说没有译文的 chunk 不传），空串按字符串判 → stale；⑥ ① 命中多条 glossary 条目时取表序第一条，译法的成员判定是主译名与别名的原样相等；⑦ `returned` 与 ignored 条目的小写原样比对（不 trim、不经 `annoKey`），集合由调用方给小写（`judgeCoverage` 与 CLI 自己换算）；⑧ coverage 动词读 `termbase/` 下文件名合 `^return-chunk-(\d{2,3})\.md$` 的全部文件（chunk 号不在 `chunks/` 里的也读，只用英文），命名不合规的静默不读（归 status 的 returnsStray），坏行不管（归 return-format），读不出来 → exit 2；⑨ `projectionBody` 对不是 handoff 格式的文本原样返回，null → 空串，行首缩进的 `# 源锚：` 也算、行中的不算；⑩ 行中的 `#` 不是注释（S17 只豁免 `#` 起头的行，`C#` 这类术语自带 `#`）；⑪ 第三格含转义竖线时值在那里截断，按 S14 钉为已知局限；⑫ 用例前缀：`projectionBody` → TB6-T1、`findGlossaryFile` → TB6-T2（前缀归 TB6，编号带 T 标明在 termbase.test）。**主会话对实现者提请过目的两条的裁定：都维持**——⑤ 的为什么：回传件是译文的台账，空译文里确实没有那个译法；② 与 S18 的字面一致 | 都是规格没写死处的选择，记下来供独立评估对账（§11 第 11 条）。红跑之后改过两处新用例的期望值（TB3-6、TB3-7），都是期望写错、实现照规格 | TC-B-01 / TB1–TB3；②③ 给 TC-B-03 拼文案用，① 给 TC-B-02 / 04 / 05 换调用点用 |
| 28 | （非偏离，规格没写死处的实现选择）TC-B-02：S15 的 `clip` 与 `renderProjection`、终检重推导 | ① `clip` 折叠的是 JS 的 `\s+`（空格、制表、换行、NBSP、全角空格等）——与 `trim()` 眼里同一类空白，换行也折掉，义项恒在一行；与 measure-b.mjs 的 `trunc` 同口径（它多一步把竖线换成全角斜线，但单元格本就按竖线切、解析出的义项不含竖线，真实表上同值）；② 裁剪后为空的义项不出行（S14 的结果不会给空值，只对任意入参可观察）；③ `contexts` 不是 Map 时按取不到处理、不抛（纯函数入参任意的惯例）；④ 终检重推导处的 `parseGlossary`、义项、sha 锚同出一次读盘，`runHandoff` 由读两次表改成读一次（行为等价）；⑤ handoff.mjs 的头注（冻结格式处）与 `--help` 提了义项行，final-gate.mjs 只改头注一句；⑥ TB4 的编号跨文件连续（handoff.test TB4-1…6，final-gate.test TB4-7），用例名全局唯一 | 都是规格没写死处的选择，记下来供独立评估对账。红跑期间用例自身出过两处笔误（TB4-2 的旧格式字面量、TB4-3 / 4 的取行下标），订正后对 HEAD 的实现复跑确认红；实现者为复跑红用过一次 `git stash`，验收时 stash 列表为空 | TC-B-02 / TB4、TB9；TC-B-06 的 README 档 3 文案按 4,300 / 6,700 同步 |
| 29 | （非偏离，规格没写死处的实现选择；另有一条对流程的偏离）TC-B-03：S19；§0.2 的"派一个实现 subagent"与报告格式 | **① 本卡的实现者报告没有返回**：实现 subagent 把实现与自检都做完后被 API 用量上限打断（429）；用户指示"在检查点停下"，现场留在工作区，回"继续"后主会话从磁盘日志接着验收。下面的实现选择是主会话从 diff 里读出来登记的，不是实现者自述。② 新检查编号 10.5（`return-format`）、10.6（`return-merged`）——S19 只说"列在 R8-c 之后"；③ `return-merged` 的条目顺序是未归并 → 与表不一致 → 不在译文里（S18 三张问题表的次序），各表内文件内行序；④ `registry` 缺省（`undefined`）用 `keepList`，显式传 `null` 就是没有登记表、不回落；`returns` 不是对象、`bad` / `entries` 不是数组都按空处理；⑤ "译文在 `translated-chunks/` 下"按译文路径的上一级目录名判，chunk 号从译文文件名 `chunk-(\d+)\.md$` 取、两位补零后拼回传件名，解析不出 chunk 号就不读回传件；⑥ 自动读三样时任何一步读不出或解析不了（如 keep-list JSON 损坏）→ `❌ 自动读取失败（回传件 / 术语表 / 登记表）`、exit 1——与 `--keep-list` 解析失败同一处置（静默按空表判会把回传成批误判）；⑦ 自动读登记表的文件名规则是 `^keep-list-.*\.json$`、目录序第一个；⑧ 投影头 glossary sha 的正则 `^[ \t]*# 源锚：glossary sha ([0-9a-f]{12}) `（多行模式）；不是 handoff 格式的投影（没有源锚行）`projectionSha` 记 null、也不比 sha——卡面评估标准 (b) 写明"非 handoff 格式的头为 null"；⑨ `projectionSha` 在记录里排在 `translationSha` 之后；⑩ 登记类 FAIL 的判法用记录里去重后的 `failChecks`：不全是通过且每项都在 {return-merged, return-format} 里就不写事件（通过时照写 `verify-pass`）；⑪ `loadKeepList` 仍导出（termbase.test 拿它对照 `loadRegistry` 的四键与失败文案），本模块内不再调用 | ②–⑪ 都是规格没写死处的选择，记下来供独立评估对账。① 是对流程的偏离：报告与"红过"的叙述本应由实现者给出，现在红证据来自它的 `red.log`（主会话核过：57 条里红 8 条、全是断言失败），实现选择由主会话从 diff 读出。之后各卡的任务书照此改：报告先于最终自检落盘 | TC-B-03 / TB5、TB6；TC-B-05（终检按 `check` 拆登记类 FAIL、同参调 `verify()`）、TC-B-04（读记录里的 `projectionSha`） |
| 30 | （非偏离，规格没写死处的实现选择与三条提请裁定事项的裁定）TC-B-04：S20 | ① `st.returns` = `{ unmerged, conflict, stale, merged, bad, returnsStray }`——前四表是 `resolveReturns` 的原样，`bad` 的元素配 chunk 号（`{ nn, line }`），`returnsStray` 是 `[{ file, why }]`（why 取 name / manifest / untranslated，按文件名排序）；② 未归并汇总行里逐 chunk 计数的列法是 `c03 12、c04 8`（chunk 号升序），"没带投影"的列表是 `chunk 01、02`；③ "文件名不合规"取宽口径：`termbase/` 下除 `candidates-*`（候选件，另一合法住户）以外的条目，不是合规回传件就算不合规、出一个 ⚠——命名错了被静默跳过等于自定译法无声丢失；④ 合规比 S17 的正则多一条：NN 须是两位补零的规范形（`return-chunk-001.md` 判为不合规）——verify-mech 与终检按规范形读文件，status 读到了就会与它们判得不一致；⑤ "与表不一致 / 不在译文里"两行渲染成 `chunk NN ` 加 S19 的 message 逐字（保留检查名与本 chunk），没有按 S20 括号里"去掉'本 chunk'前的检查名"的字面做——S19 的"不在译文里"那条没有"本 chunk"，字面套上去两条形态不对称，而 status 是跨 chunk 视图、每行要指得出 chunk；⑥ 投影三条只对记录带 `projectionSha` 键的 chunk 判（含值为 null 的），所以"术语表已变更，投影未重生成"在升级前的旧记录上不出——与 S20 的"一律不判"及卡面"旧记录 → 投影三条零 ⚠"一致；代价是已交付运行改了术语表也不会出这一条；⑦ "投影正文变了"的 ⚠ 不看阶段（adjudicate / verify / residue 的 chunk 照出），只有阶段回退受"已过 verify"约束（review / re-review / done → verify）；⑧ ⚠ 的顺序：回传五类（未归并汇总 → 与表不一致 → 不在译文里 → 坏行 → 不合规文件）→ 投影四条（没带投影 → 投影未重生成 → 正文变了 → 缺落盘投影），S9 的括注重复 ⚠ 在逐 chunk 循环里出、排在前；⑨ 回传摘要的算法：`termbase/` 下全部非 `candidates-*` 条目按文件名排序，每项取"文件名:sha12(文件内容)"，用竖线连接后整体 sha12，一个都没有 → `-`；不合规的回传件也计入；⑩ `termbase/` 不存在 → `returns = {}`、`returnsStray = []`、摘要 `-`；⑪ `inv.glossary.sha = sha12(术语表文件文本)`（与 handoff 写进锚行、verify-mech 比对的同值），文件读不了 → glossary 为 null；⑫ 登记表取目录序第一个 `keep-list-*.json`（与 verify-mech 同规则），选中的路径记在 `inv.registryFile`；⑬ 缺落盘投影的文案 `chunk NN 缺落盘投影——重跑 handoff.mjs`；⑭ `retranslate` 清 `^return-chunk-0*<nn>\.md$`（同 chunk 的补零变体一起清，否则这个动词自己制造一条不合规 ⚠），`restart` 按卡面的 glob 清 `^return-chunk-.*\.md$`；⑮ 没有加 `fingerprintParts` 之类的导出 | 都是规格没写死处的选择，记下来供独立评估对账。**主会话对实现者提请裁定的三条的裁定：都维持**——③（宽口径）是 S20"文件名不合规的"的字面，`termbase/` 的住户只有候选件与回传件，别的文件只是出一个 ⚠、不改阶段；⑤ 的为什么见上，目标（每行指得出 chunk、正文同 S19）达到；⑥ 是 S20"投影三条（记录里没有 `projectionSha` 这个键……一律不判）"的字面，卡面的验收也写着"旧记录 → 投影三条零 ⚠"，实测 5 个运行上这一条 0 处。绿跑第一遍改过测试侧的一行过滤正则（断言没动） | TC-B-04 / TB7；⑥ 给 TC-B-06 的 terminology.md（已知局限：旧记录上不出"投影未重生成"） |
| 31 | （非偏离，规格没写死处的实现选择与一条提请裁定事项的裁定）TC-B-05：S21 | ① 不合规回传件的口径直接用 `scanWorkdir` 分好的 `inv.returnsStray`（TC-B-04 的三类 name / manifest / untranslated），终检不另写一套正则——"合规"只有一处定义，终检与 status 不会判得不一致；WARN 文案（每个文件一条）：`回传件 termbase/<file> 不合规（<原因>）——终检没有按它判，改名或删除`，原因三选一；② 回传件按文件名读（与 Step 5 的 `runCli` 同一拼法），缺失 → 空台账；路径在场却读不出（如被换成目录）另出一条 WARN"回传件 … 读不出来——终检按空台账判，检查文件类型 / 权限"——照"读不到按空台账、不抛"办，但不静默；③ `glossary` = 终检已有的 `glossaryEntries`（没有术语表文件时传 null，与 Step 5 逐式相同），`registry` = 已有的 `keepList`；keep-list 文件的选择规则不动（终检读 `keep-list-<title>.json`，Step 5 读目录序第一个 `keep-list-*.json`——真实运行只有一份）；④ 同一 chunk 内先落合成的 `verify` 行、再逐条落登记类行；登记类行之间是 `verify()` 的产出序（坏行先，再 未归并 → 与表不一致 → 不在译文里）；⑤ 合成的 `verify` 行里的条数改成只数合成的那几条（否则会出现"5 项"而只列 3 条、另 2 条已拆走的错位）；没有回传件时与从前逐字节相同；⑥ **keep-list 解析失败时回传不下判定**（`verify()` 的 `returns` 传 null）：登记表未知，拿空表判会把回传成批报成"未归并"——S21 只写了"registry（即已有的 keepList）"，没写这一处；⑦ 第三档半径三处用同一个常量，各套既有句式（摘要 `终检 FAIL（N 项；半径：…）`、菜单 `①继续（按半径分级重走：… ）`、REPORT `半径分级（C-7）：…`），两档旧文案的字面量不动；⑧ 退出码、`radius` 字段（返回值与事件）、连续 FAIL 计数照旧——`term-coverage` 单独 FAIL 仍是 global / exit 4，回传类仍是 scoped / exit 3；第三档是文案，不是新的半径值，返回值没有新增字段；⑨ REPORT 的 FAIL 清单里登记类行仍写"（半径：chunk NN）"——那一栏是归因，结论行才是处置；⑩ 给 `judgeCoverage` 的 `returns` 只带 `{ nn, entries }`，只收读到文件的 chunk（含空台账）；⑪ 与 Step 5 同参的证明方式：用例里直接调 `verify()`（传 Step 5 CLI 会给的三样），断言终检拆出的登记类 FAIL 的 `[check, message]` 与它逐条相同 | 都是规格没写死处的选择，记下来供独立评估对账。**主会话对实现者提请裁定的一条（⑥）的裁定：维持**——与同文件 2.5 段的既有先例（TA5-6：登记表未知不下判定）和 Step 5 的行为（keep-list 坏 → 报错退出 1、不判）是同一处置，属于只有一个与既有纪律一致做法的技术决定。绿跑中订正过三条用例的期望（期望写错，实现没动） | TC-B-05 / TB8；⑥⑦ 给 TC-B-06 的 README 终检判据契约与 terminology.md |
| 32 | （非偏离，规格没写死处的实现选择与两条提请裁定事项的裁定）TC-B-06：S22；terminology.md 的字节门 | **① 实现者第一轮停下请裁定**：`terminology.md` 的新两节草稿 943B，既有段落全压后余 663B，差 280B；它给了四个去向——抬单件门到 6,300B、把局限挪到 analysis.md 与 README、删减内容、不设两节。**主会话裁定：都不选**，按卡面约束的原话做（"贴着上限，先压 §3、§5 的措辞；两节只写规则、检查名与局限"）：既有段落按三层规则压（只动动机史、复述、措辞），两节写成最短形。为什么：抬门是设计约束、不是技术选择；局限挪位与 S22 的字面不符；删规则越权；不设两节则 `terminology.md` 的适用范围与 SKILL.md 的指针落空。这是与既有纪律一致的技术决定。② 两节里不写的三样（都不在 S21 / S22 的要求里）：三种结果的枚举（README 的 TB5 与 verify-mech `--help` 有）、"status 只出 ⚠"、"（属注释，R8-c 不读）"（字节紧；analysis.md 与 handoff.mjs 头注有）；另有一条是主会话任务书里多加的——升级前的旧记录不出"投影未重生成"，留在 §10 #30 ⑥。③ 两节编号 §6 / §7 追加、不重排（本文 §4.1 与 #24 按节号引用"terminology.md §3"）。④ `analysis.md` 的评审检查放在《术语候选与落位》的"为什么"条之后——那是 analysis.md 里唯一给评审 subagent 派术语类检查的地方。⑤ `translate-prompt.md` 把回传行的译法写成"译文里实际用的译法"：S19 的 stale 检查是子串包含，译者写下的必须是译文里的原样写法。⑥ README 的 TB 表"钉死用例"列写成"文件 + 前缀（编号区间）"，跨文件的同格分列；终检判据契约不新增 F 编号，用一段指向 TB8（TA5 / TA8 的先例）；档 3 的旧预算数在 README 有两处（判据行与 SP1 行），一并同步。⑦ SKILL.md Step 10 的半径分级句补了第三档的最短提法——S22 没列，实现者提请、主会话裁定补（权威文案在 README）；为放进去在同句去掉复述的主语"该 chunk"；带 README 指针的版本会到 19,999B，所以没带。⑧ 主会话自己改一处：`unify.md` 的括注"（术语统一 / 标题译法对齐等统稿替换）"去掉末尾的同义反复（S22 的字面是把"机械替换"换成"统稿替换"） | 都是规格没写死处的选择，记下来供独立评估对账。这张卡由实现 subagent 做、主会话验收（不是同一人），§11 第 17 条的"重点抽核"仍适用——产物是给 AI 读的运行时文档，压缩处共 20 处（SKILL.md 5、terminology.md 15） | TC-B-06；§0.4 的字节门现状随之更新；TC-B-07 汇总 §5 的"用例实际所在" |
| 33 | （裁定带出的修复；规格订正）TC-B-08：S20 的括注"记录里没有 `projectionSha` 这个键——升级前的旧记录——一律不判" | 2026-12-17 用户裁定 #18（§1.8）后改掉：`deriveState` 投影三条的入口去掉"键在场"的条件，缺键按值为 null 处理——出一条"没带投影"的汇总提示，不比投影头与正文（那两条仍只在记录有 sha 时判）；`TB7-9` 的 (a)(c) 两段期望随之翻转。S20 的括注已订正，计划 §3 留作原文 | 实现没有错，是规格层的取舍与项目约定（不做向后兼容）相抵；试改量过波及面——status 70 条里只有 TB7-9 变红 | TC-B-08 / TB7；已交付运行再用 status 看时，每个 chunk 都在这一条汇总里（它们的记录都没有该键；带 --projection 复检一次即消） |
| 34 | （裁定带出的修复；规格订正）TC-B-09：S20 末条"不改队列与动作文案：阶段回 verify 后队列自然给出 verify-mech 的动作"；批 A 评估 §3.4 第 1 条登记的缺口（D5 的回退只在合并前经队列生效） | 2026-12-17 用户裁定 #19（§1.8）后改掉：`buildQueue` 在全局分支的开头先找阶段是 translate / adjudicate / verify 的 chunk 并给它的动作，动作映射抽成 `backStepAction` 供 per-chunk 分支共用；人话段在全局阶段有这种 chunk 时另写一行。S20 末条与 §2 的 D5 行已订正。规格没写死处的实现选择：① 回退的判定取阶段本身，不记"为什么回退"——任何原因退回这三步的 chunk 都先做；② review / re-review 不在此列（冻结窗由补审队列管，统稿替换类以 consistency 重扫代替重审）；③ 回退 chunk 先于冻结窗补审队列（校验先于补审，与修复环的顺序一致）；④ 人话行逐个列 chunk 与阶段，带"已完成 X/N"供自检核对；交付态（delivered）的人话段是另一段，不动；⑤ 两张修复卡由评估会话自己做、自己验收（§1.8 末、§11 第 21 条）；⑥ 绿跑中订正过 TB7-14 的一处期望（人话行的列法），实现没动；⑦ 卡面"已交付运行人读输出与改前逐行相同"的前提对 State-of-AI 与 weight-space 不成立——它们的动作从"（无待派发动作）"变成 `step: adjudicate`（chunk 11 / chunk 02），因为这两个运行在批 A 的括注重复规则下本就有违规方（§0.5） | S20 末条的假设只在合并前成立：合并后全局标签由全局产物决定、不回 per-chunk，`buildQueue` 的全局分支原先不找回退的 chunk——只提示不拦截会拖到终检才暴露，与 #15、D5 的理由相悖。试改量过波及面——既有 70 条全绿 | TC-B-09 / TB7（TB7-13、TB7-14）；README 冻结窗判据的 FR5 |
| 35 | （抽核带出；范围外；**用户 2026-12-18 裁定：另立卡排下一批**，§1.9 #20）TC-B-09 的后续状态：合并后回退的 chunk 改了译文、过了 Step 5，落在 `re-review` | **现象**：全局阶段是 `merged` 时（实测；`consistency` 走同一分支，没有单独实测），阶段在 `re-review` 的 chunk 不进队列——动作仍是全局那一步、补审单元 0 个，人话写"全部 N chunk 过审"。**复现**（抽核会话的探针：HEAD 的 `scripts/` 解到 `/tmp`，在测试文件副本末尾加一段，夹具同 TB7-14；仓库没动；探针留在本机 `/tmp/spot-tc-b/head/scripts/test/unit/spot.test.mjs` 末尾，换机后没有）：合并后括注重复的回退在场 → 动作 `adjudicate`（改前 `9b0a382` 是 `consistency`）→ 按动作改掉违规方（chunk 03 译文只留一处括注，sha 变了）→ 动作 `verify` → Step 5 过了、审校报告没重写 → chunk 03 是 `re-review`（stale 节 s2 × 4 维），动作 `consistency → consistency-testdoc.md`（q=0），人话"全部 3 chunk 过审，当前全局阶段：merged"——**与改前逐项相同**。对照：同一状态在冷读阶段补审队列出 4 个单元，合并前（per-chunk）也出 4 个单元。投影变更的回退不受影响（译文没动，复检后直接回 done——TB7-13 的后半）。**影响**：同 chunk 括注重复的修法就是改译文（S9 ②），TC-B-09 给出的 `adjudicate` 动作做完之后，"往前拦"到 `re-review` 就断了——补审不派，下一步是对着 `merged-draft.md`（按改动前的 chunk 文本生成的）做 consistency，没有一步提示重跑 merge。跨 chunk 的违规方只删台账行、译文不动，回到 done，不受影响 | #34 ② 把 review / re-review 排除在外的理由是"冻结窗由补审队列管"——补审队列只在 `FREEZE_STAGES`（cold-read / pm-review / final-gate）里建；`merged` / `consistency` 阶段里落到 `re-review` 的 chunk 没有任何队列，人话那句"全部过审"只是"没有回退 chunk"时的默认句（#34 ④ 说的是人话怎么列回退 chunk，没有涉及这一段）。这是批 A（TC-A-06）起的既有行为，不是 `cabaca4` 引入的；两张修复卡按裁定 #18 / #19 做对了，抽核结论是通过 | 用户 2026-12-18 回"同意"（按建议）：先打 tag（`yiyue31-xl-translator/v0.6.0`，打在收官那一笔上），另立卡排下一批——卡在 §4.3（暂名 TC-C-01，未开工；范围、约束与开工前要定的三件事写在卡上）。**立卡时量出的一条硬约束**：不覆盖 `delivered`——5 个已交付运行里 AI-Native-SDLC-r2（5 个 chunk）与 commerce（3 个 chunk）的全部 chunk 现在就在 `review` 阶段、全局标签是 `delivered`，算进去它们会被排满补审 |

## 11. 独立评估清单（评估会话用）

1. 拿 plan-v1.md、本文 §2、§10 三份对账：偏离都有登记和理由。
2. 自跑 run.sh，逐文件数用例，与 TC-A-10 的数字对；基线取 TC-A-00 之后的 master。
3. 抽核判据：十三条 TA 里至少抽五条，找到具名用例，确认断言强度（正例与反例都在，不是只断言"不抛错"）。
4. 复核标定：自己用纯函数重算一个运行的候选数与未落位数，与 calibration 文档对。
5. 复核只读纪律：refined-stock 的 `git status --porcelain` 为空。
6. 复核 D4、D5、D8、D13、D14 五条新增决定在代码里确实是这样实现的。

7. 复核 TC-A-11 的标定：自己用纯函数重算一个运行的候选数与未落位数，与 `calibration-TC-A-11.md` 对；抽看 §5（既有真空档的去向）与 §6（小写佐证的边际效果）各若干条。
8. 确认用户对小写佐证的裁定在先、TC-A-05 在后（§1.5 的 A：裁定记录的提交先于 TC-A-05 的提交，git log 可核）。
9. 复核 TC-A-12 的豁免：5 个已交付运行上同 chunk 重复从 13 处降到 3 处，剩下的是真实术语（§10 #13、#18）。
10. TC-A-09 由主会话自己实现、自己验收（§10 #22）：重点抽核它的产物——terminology.md 的每条规则与代码是否一致、SKILL.md 的七处压缩有没有丢规则、README 判据表的用例名是否对得上。
11. 拿 plan-TC-B.md（§3 的原文、§9、§10）、本文 §1.7、§2（D16–D20）、§10 对账：偏离都有登记和理由；本文 §3 的 S14–S22 与计划 §3 逐字相同（§10 #26 记过一次拼接事故）。
12. 自跑 run.sh，逐文件数用例，与 TC-B-07 的数字对；基线取 `5316ad0`，零删除零改名。
13. 抽核判据：TB1–TB8 里至少抽四条，找到具名用例，确认断言强度（正例与反例都在，不是只断言"不抛错"）；TB4 的两条真断言要亲眼看。
14. 用纯函数在 5 个已交付运行上重算义项条数（98 / 189 / 75 / 56 / 0）与带义项的投影体积（均值 2,555B、峰值 4,216B），与 plan-TC-B.md §2.1 对。
15. 复核 D16、D17、D18、D19、D20 在代码里确实是这样实现的。
16. 复核只读纪律：refined-stock 的 `git status --porcelain` 为空；各卡的实跑都在 `/tmp` 的拷贝上，没有在真实目录里跑过 CLI 或 `scanWorkdir`。
17. TC-B-06 若由主会话自己实现、自己验收：重点抽核它的产物——translate-prompt.md 写的路径与行格式、terminology.md 的检查名与文案、README 判据表的用例名、SKILL.md 压缩处没有丢规则。
18. 在 `/tmp` 里搭一个目录走一遍闭环：译者写了回传件 → Step 5 报未归并（不写 `reject`）→ 主 agent 入表 → 重跑 handoff 与 Step 5 → 通过；再改术语表 → status 只把投影正文变了的 chunk 回到 verify；终检在只有登记类 FAIL 时写第三档半径。确认 §1.7 #15、#16、#17 按裁定落地。
19. 确认 T3 没有做机械观测（没有新的 CLI 动词与清单），线索词检查写进了 analysis.md（§1.7 #13）。
20. 确认没有向后兼容分支、没有回填已交付目录、封闭集与 schema 版本不变；SKILL.md ≤20,000B。
21. TC-B-08 / TC-B-09 由评估会话自己实现、自己验收（§1.8 末；§10 #33、#34）：重点抽核它们的产物——`deriveState` 投影三条的入口没有按"键在场"分支；`buildQueue` 在全局阶段先给 translate / adjudicate / verify 的 chunk 的动作、residue 不回队、补审队列让位；人话段在全局阶段有这种 chunk 时不写"全部过审"；`TB7-9`、`TB7-13`、`TB7-14` 的断言强度。2026-12-17 用户定"先抽核"：这一条提前到打 tag 之前、另开会话单独做（做法见 §0.1"下一步"第 3 条），不留给下次完整评估——**2026-12-17 夜至 18 凌晨已做，通过**（证据在 §4.2 两张卡的"抽核"行；带出 §10 #35）。
22. TC-C-01（暂名，§4.3）做完后重点抽核它：§10 #35 的探针改后期望成立（`merged` 阶段落到 re-review 的 chunk 进补审队列、人话不写"全部过审"）；回退 chunk 仍先于补审；`delivered` 不受影响（5 个已交付运行输出不变）；"开工前要定的"三件事的裁定都落在代码与文档里。

## 12. 文档与资产索引

都在 `docs/term-consistency/` 下，除特别说明外都已提交。

| 文件 | 是什么 | 什么时候读 |
|---|---|---|
| `HANDOFF.md` | 本文，唯一的交接文档 | 总是 |
| `evaluation-TC-A.md` | 批 A 的独立评估报告（2026-12-13，新会话）：§11 十条的逐条结论与证据；发现——应修 1 条（括注重复不剥标题双语锚行；已由 TC-A-13 修掉，782d4e7）、范围问题 1 条（`US` / `UK` / `EU` 入停用表；用户已裁定接受现状，§1.6 #10）、登记缺口与观察 10 条 | 接手时先读它的 §1；要立修复卡时读 §3.1 |
| `evaluation-TC-B.md` | 批 B 的独立评估报告（2026-12-17，新会话）：§11 第 11–20 条的逐条结论与证据，**结论是通过**；发现——应修没有、待裁定的两项（§3.2 升级前记录"缺键不判"的兼容分支；§3.3 合并后投影变更的回退不进队列）、观察三条（§3.4）；`/tmp` 闭环实跑的做法与脚本出过的错在 §4 | 接手时先读它的 §1；§3.2、§3.3 的两项已裁定并修掉（TC-B-08、TC-B-09，§1.8） |
| `plan-v1.md` | 经 G3 三角色评审的计划定稿（7 项、两批；验收判据 V1–V8、基线影响） | 要批 B 的背景时 |
| `plan-TC-B.md` | 批 B（义项下发 + 回传落盘）的实施计划，**v1 定稿**（2026-12-15，已提交）：取证数字（§2）、规格 S14–S22 的评审原文（§3，已逐字并入本文 §3，以本文为准）、相对 plan-v1 的改动与 D16–D20（§9）、三角色评审记录与逐条取舍（§10）；§8 的五条已裁定（本文 §1.7） | 要批 B 的取证数字或评审取舍时 |
| `calibration-TC-A.md` | 单词候选规则的标定报告（未过门）：噪声主因、多词专名碎片、三种后续做法 | 要理解为什么要改造候选单元时 |
| `calibration-TC-A-11.md` | 终稿规则的标定报告（过门）：三个机制、各轮数字、既有真空档去向、小写佐证边际效果、S3 / S6 修订稿与代码全文（§8） | TC-A-05、TC-A-09 之前必读 §8 与 §6 |
| `measure/calibration.mjs` | 标定脚本，只读、确定性、可重跑；用法见文件头。`--termbase <file>` 可换一份模块来量 | 复核标定时 |
| `measure/measure-b.mjs` | 批 B 规划的取证脚本（只读、确定性、可重跑）：义项列与投影体积、表外术语的规模、T3 线索的命中；用法见文件头 | 复核 `plan-TC-B.md` §2 的数字时 |
| `measure/calibration-TC-A.labels.json`、`measure/calibration-TC-A-11.labels.json` | 两轮标定的人工分类数据（逐轮清单 + 分类 + 理由） | 复核分类时 |
| `measure/calibration-TC-A.template.md`、`measure/calibration-TC-A-11.template.md` | 两份标定报告的模板（`{{gen:…}}` 占位符由脚本填） | 重新生成报告时 |

**已删除的文件**（2026-12-13 清理，§10 #25）：计划初稿 `plan-v0.md` 与三角色评审记录 `review-G3.md`（取舍已并入 `plan-v1.md`）、对规划阶段旧版交接文档的评审 `review-handoff.md`、WIP 补丁 `local-wip-2026-12-08.patch`、`measure/` 下 7 个一次性取证脚本（`qa-cands.mjs`、`qa-t4fp.mjs`、`rv-probe.mjs`、`rv-probe2.mjs`、`rv-probe3.mjs`、`rv-probe-glossary.mjs`、`verify-review.mjs`）、TC-A-11 的原型存档 `tca11-scratch-2026-12-11.tgz`（复现非终稿轮次时才用得到）。这 12 个都是跟踪文件，在 git 历史里：`git show ab19366:yiyue31-xl-translator/docs/term-consistency/<文件名>`。历史工作稿 `execution-plan-TC-A.md` 从未入库（用户指示不提交）：§1–§11 已并入本文，各卡派发时的全文与 2026-12-08 的可执行性检查记录只留在本机仓库外的备份 `/home/claude/yiyue31-xl-translator-cleanup-backup-2026-12-13.tgz`（13 个文件，相对技能目录的路径；换机后没有）。

运行时改了哪些文件：`scripts/termbase.mjs`（新）、`scripts/handoff.mjs`、`scripts/final-gate.mjs`、`scripts/consistency.mjs`、`scripts/verify-mech.mjs`、`scripts/status.mjs`、`scripts/import-draft.mjs`；文档 `SKILL.md`、`references/terminology.md`（新）、`references/analysis.md`、`references/adjudicate-prompt.md`、`scripts/test/README.md`；测试 `scripts/test/unit/termbase.test.mjs`（新）、`final-gate.test.mjs`、`status.test.mjs`、`verify-mech.test.mjs`、`consistency.test.mjs`、`import-draft.test.mjs`。`docs/WORKLOG.md` 的 TC-A 条目写于 TC-A-10（b78789b）。

## 13. 历史与旧版节号对照

- **规划阶段（2026-12-07/08）**：能力评估 → plan-v0 → G3 三角色评审 → plan-v1 → 交接文档与评审（提交 afe6415、6245fcd）。
- **批 A 执行**：TC-A-00（908803d / 8b43bf5 / eb38632）→ 01–03 → 04 未过门，停下上报 → 用户 2026-12-09 裁定 #7、#8 → 06、07 → 增补 11，2026-12-11 按用户指示停在检查点，12-12 恢复并完成。2026-12-12 新会话冷启动：三项待裁定落定（a8a3f67），TC-A-05、08、12、09 依次完成，TC-A-12 是为落实"括注重复豁免"新增的卡。经过见 §10 与各提交的 message。
- **批 B 规划（2026-12-15）**：`plan-TC-B.md` v0 → 三角色评审（并行、互不知晓）→ v1 → 用户"按建议来"（§1.7）→ 规格与卡并入本文（S14–S22、§4.2）→ 用户同意规划三件入库、批 B 逐卡提交不 push（同日）。执行从 TC-B-01 起，经过见 §10 与各提交的 message。
- **批 B 执行（2026-12-16 至 17）**：新会话读 §0 后逐卡做，同一会话内完成七张——TC-B-01 `109d3e1`、02 `ac1bc24`、03 `cae5666`（实现 subagent 被 API 用量上限打断在返回报告之前；用户先指示"在检查点停下"，回"继续"后主会话从磁盘检查点接着验收）、04 `2597a85`、05 `92e74cd`、06 `83fa26c`（两轮：terminology.md 的字节门放不下两节，主会话裁定压着写）、07（收尾，主会话做）。每卡一笔提交，当时都没有 push（2026-12-17 随收官一并 push）。规格没写死处的实现选择与裁定在 §10 #27–#32。
- **批 B 独立评估（2026-12-17）**：新会话读 §0 后做 §11 第 11–20 条，中途按用户指示停在检查点一次、回"继续"后做完。结论是通过（`evaluation-TC-B.md`）；带出两项待用户裁定的范围问题（§0.1 第 3 条）与观察三条。当时评估的文件留在工作区，没有提交（去向见下面两条）。
- **评估后的修复（2026-12-17）**：用户对评估带出的两项回"同意"（§1.8 #18、#19）→ TC-B-08（缺键按 null）、TC-B-09（合并后退回的 chunk 进队列），由评估会话自己做、自己验收；完整 run.sh exit 0、404/404。
- **批 B 收官（2026-12-17）**：用户回"1-2按你的建议执行"——修复卡 `cabaca4`、评估与登记（`1434162`）、版本号 0.6.0（`1f81a9b`）三笔提交，连同此前未 push 的 8 笔一起 push。
- **打 tag 之前先抽核（2026-12-17）**：用户对"现在就打 / 先抽核再打"回"先抽核"——另开会话抽核两张修复卡，通过后再打 tag `yiyue31-xl-translator/v0.6.0`（§0.1 第 3 条）。
- **抽核已做（2026-12-17 夜至 18 凌晨，另开会话）**：§11 第 21 条五点都成立，结论是通过（§4.2 两张卡的"抽核"行）；带出一条范围外的发现（§10 #35）。
- **批 B 收官（2026-12-18）**：用户对"先打 tag、#35 另立卡排下一批"回"同意"（§1.9 #20）——卡立在 §4.3（暂名 TC-C-01，未开工）；收官那一笔文档提交（本文、`docs/WORKLOG.md`）之后打 tag `yiyue31-xl-translator/v0.6.0` 并 push。用户同日在收官途中插话"非必要不要问我""尽量自动执行"（记在 §0.3）。
- **旧版交接文档的节号**（`review-handoff.md`、`plan-v1.md` 引用的）：旧 §0.1 最新状态 → 本文 §0.1；旧 §1 用户原话与解读 → 本文开头与 §1.4；旧 §3 六项裁定 → 本文 §1.1；旧 §5 改哪里 → 本文 §3、§4；旧 §6 必须知道的坑 → 本文 §0.3、§0.4；旧 §7 换机 → 本文 §0.1"工作区与远端"（旧内容已过时）；旧 §8 决策记录 → 本文 §2；旧 §9 核对声明 → 本文 §0.1 的测试基线；旧 §10 交接文档评审 → `review-handoff.md`（2026-12-13 已删除，在 git 历史的 `ab19366` 里）。
