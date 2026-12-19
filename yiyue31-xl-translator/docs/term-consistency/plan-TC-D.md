# xl-translator 术语一致性批 D（清积压：keep-list 硬判的缺口、统稿重扫的闭环、零碎小修）— 实施计划 v0（草稿）

> 状态：**v0 草稿，2026-12-19，待用户裁定（§5 五件）**。没有做三角色评审（批 B 的 `plan-TC-B.md` 做过；要不要补见 §5 第 5 条）：这四张卡互相独立，规格留到立卡时写进 HANDOFF §3（批 C 的做法）。取证脚本是 `measure/measure-d.mjs`（只读、确定性、可重跑：`node measure-d.mjs <refined-stock/xl-translator>`）。本稿没有改任何运行时文件，没有重跑测试。
> 问题：批 C（tag v0.6.1）收官之后，术语一致性的"硬判"还有两处没人守。① keep-list 里写了 `scoped`、却不在三列表的键从不被检查——5 个已交付运行 8 个键里 6 个是这种，其中 2 个与已交付的译文相抵触。② 统稿之后重跑 merge，`references/unify.md` 要求先重扫，status 却直接给 `cold-read`（批 C 抽核时在真实运行的拷贝上看到）。另有登记在册的零碎问题若干，逐条量下来，真实运行里多数是零或只在病态状态下出现。

## 0. 结论

- **三张实现卡、一张收尾卡**（卡面草案见 §3；用户定了 §5 再写规格）：
  - **TC-D-01 统稿清单带合并稿锚**：`consistency.mjs` 在清单的"底料锚"里写合并稿的 sha；status 在 `consistency` 阶段发现清单的锚不是现行合并稿时，动作位先给重扫，再给 `cold-read`。补的是 S24 留下的那半句（HANDOFF §10 #39 ④）。
  - **TC-D-02 keep-list 的两处**：scoped 死键在 Step 5 与终检出声（怎么出声见 §5 第 1 条）；"原文含该条目"由子串包含改成整词。两处放一张卡：同一段代码（`checkKeepList` 与 keep-list 正文保留），死键补进三列表之后靠的就是这条比法。
  - **TC-D-03 零碎小修五处**：`--help` 退出码（两个 CLI）、`consistency.mjs` 选表、glossary 次列只有 `/`、glossary 第二张表的表头、`stripHeadingAnchors` 不识别围栏。每处一到十几行、各带正反用例，已交付运行的输出不变。
  - **TC-D-04 文档与登记**（收尾卡）。
- **四条留在 backlog**，不做卡（§4）：真实运行里量下来是零，或只在病态状态下出现。
- **一件是产品取舍，不是缺陷**，等用户定（§5 第 2 条）：串行增强段在并行的批次里缺省——非首 chunk 的 25 个交接件里 15 个（60%）没有这一段，State-of-AI 是 12/12。

## 1. 现状复核（批 C 之后）

- 基线：tag `yiyue31-xl-translator/v0.6.1`（`9a2057f`）；run.sh 431/431（status 98、merge 19）。没有在途运行——refined-stock 里带 merge 事件的 5 个运行都已交付。
- 候选从三处收：HANDOFF §1.2（8 条）、§1.5 的实现期登记（#9–#13）、§10 的 #20 ⑥ / #38 ① / #39 ④，以及两份评估报告的观察（`evaluation-TC-A.md` §3.3–§3.6、`evaluation-TC-B.md` §3.4）。逐条对过现在的代码（行号按 2026-12-19 的树，按名字定位）：

| 候选 | 来源 | 现在的代码 | 去向 |
|---|---|---|---|
| keep-list 的 scoped 键不在三列表时是死条目 | §1.2 #1 | `checkKeepList` 与 keep-list 正文保留都只遍历三列表，`scoped` 只是过滤器（`verify-mech.mjs` 的 `checkKeepList`、第 4.5 项） | TC-D-02 |
| keep-list 的"原文含该条目"是子串包含 | §1.5 #11 | `original.includes(t) && !translated.includes(t)`（`checkKeepList`） | TC-D-02 |
| 统稿清单不带合并稿锚 | §10 #39 ④ | 清单的"底料锚"只写散文的字符数（`consistency.mjs` 的 `buildChecklist`）；status 只看清单文件在不在（`scanWorkdir` 的 `globals.consistency`） | TC-D-01 |
| `status.mjs --help` 退出码是 1 | §1.5 #9 | status.mjs 的 CLI 入口少了 `&& !opts.help`；`consistency.mjs` 同病（这次核对才发现） | TC-D-03 |
| `consistency.mjs` 选表不走 `findGlossaryFile` | 这次核对新增（§1.5 #13 的同类） | 取目录序第一个 `glossary-*`；批 B 已把 handoff / 终检 / verify-mech 换成同一条选表规则，这里漏了 | TC-D-03 |
| glossary 第二列只有 `/` 时主译名 undefined | §1.2 #7 | `parseGlossary` 按 `/` 拆出空数组，`parts[0]` 为 undefined | TC-D-03 |
| glossary 第二张表的表头成幻影条目 | §1.2 #8 | `glossaryRows` 只把第一条分隔行之上当表头 | TC-D-03 |
| `stripHeadingAnchors` 不识别围栏 | §1.5 #10 | `termbase.mjs` 的 `stripHeadingAnchors` | TC-D-03 |
| 串行增强段在同批并行时缺省 | §1.2 #5 | 前邻没过审就缺省（`handoff.mjs` 的 `renderContext`） | §5 第 2 条 |
| `stripMechanical` 的副作用；清单 ① 与 en-residue 实参不同 | §10 #20 ⑥；`evaluation-TC-A.md` §3.4 ③ | 没变 | §4 |
| scoped 按 chunk 号定位，re-keying 后失配 | §1.2 #6 | 没变 | §4 |
| 终检 6.5 段的跳过条件；终检 chunk 集与 CLI 的目录列举 | §1.5 #12、#13 | 没变 | §4 |
| 升级前的 merge 事件不带 `chunkShas` | §10 #38 ① | S24 规定不判（已接受） | — |
| 零碎登记四处 | `evaluation-TC-B.md` §3.4 ①②；`evaluation-TC-A.md` §3.3 ②、§3.4 ② | 没变 | TC-D-04 |

## 2. 取证（`measure/measure-d.mjs`，只读）

运行简称：cct = how-the-claude-code-team-does-code-review，soai = State-of-AI-Report-2026，wsp = weight-space-programming，sdlc = AI-Native-SDLC-playbook-r2，com = commerce-agents-anatomy。

### 2.1 [A] keep-list 的 scoped 键

5 个运行里 2 个用了 `scoped`（soai 6 个键、sdlc 2 个），其余 3 个没有。8 个键里 2 个在三列表里（活的，当过滤器用），**6 个不在——从没被检查过**。"若当作条目"按现行比法（子串）算，整词比法在这 6 个键上结论相同：

| 运行 | 键 | 限定的 chunk | 原文里有 | 已交付译文保留英文 | 若当作条目 |
|---|---|---|---|---|---|
| soai | Figure | 8 | — | — | 在三列表里（活） |
| soai | RL | 1、2、4、6、7、12、13 | 7 个 chunk 都有 | 都保留 | 不报 |
| soai | Penn | 4 | 有 | 保留 | 不报 |
| soai | NO | 13 | 有 | 保留 | 不报 |
| soai | Universal | 10 | 有（公司名） | **没有**（译作"环球音乐"） | **报违规** |
| soai | UN | 13 | 有（整词 2 处） | **没有**（译作"联合国"） | **报违规** |
| sdlc | Teams | 5 | — | — | 在三列表里（活） |
| sdlc | diff | 1、2 | 有 | 保留 | 不报 |

- 4 个死键，译文照着"只在这些 chunk 保留英文"做了；2 个没有。`scoped` 在真实运行里有两种用法混着：当三列表条目的过滤器（代码注释写的那种），和直接当"只在某些 chunk 保留"的条目。
- 覆盖关卡对死键有一条 WARN（"scoped 死条目……补进三列表或删除该键"，`termbase.mjs` 的 `judgeCoverage`），但只对进关的候选出声、不拦——6 个死键都活到了交付。
- 量法的局限：只有已交付运行（现在没有在途的）；写表的人当时怎么想的，从数据看不出来。

### 2.2 [B] "原文含该条目"是子串包含

- 原文里条目只以更长单词的一部分出现（不是整词）的 chunk × 条目：35 处、26 个条目（soai 21 / wsp 6 / cct 5 / sdlc 3 / com 0）。实测的例子：sdlc 的 `diff` 在 chunk 1 的原文里整词 3 处、子串 7 处；soai 的 `RL` 在 chunk 1 里整词 1 处、子串 3 处。这些地方检查是"睁眼瞎"——译文里只要有包含它的更长单词就放行。
- 改成整词不改变任何已交付运行的判定：现行比法下的违规 0；改成整词后多出的违规 0（原文有整词、译文里只剩"更长单词的一部分"的 0 处）。

### 2.3 [C] 统稿清单与合并稿的先后

| 运行 | merge 事件 | 清单晚于第一次 merge | 清单晚于最后一次 merge |
|---|---|---|---|
| cct | 3 | 10 分钟 | 0 分钟 |
| soai | 5 | 18 分钟 | −1,624 分钟（早 27 小时） |
| wsp | 5 | 879 分钟 | −402 分钟 |
| sdlc | 5 | 19 分钟 | −125 分钟 |
| com | 7 | 4 分钟 | −13 分钟 |

- 每个运行的清单都是在第一次 merge 之后扫的。4 个运行后来在冻结窗里又改过译文、重跑了 merge，清单留在原地——冻结窗阶段不再做三段式，这是常态。
- 缺口只在 `consistency` 阶段：S24 之后"重跑 merge"成了这个阶段的常规动作，重跑完 status 直接给 `cold-read`，重扫只靠主 agent 记得 `unify.md` 第 3 步。批 C 抽核在 cct 的拷贝上实走时看到的就是这个（重跑 → `cold-read`）。
- 量法的局限：mtime 靠的是本机保留的原始时间戳；冻结窗之前有没有出现过"清单早于合并稿而阶段还停在 consistency"，从事件流看不出来。

### 2.4 [D] 串行增强段（`handoff/context-chunk-NN.md`）

| 运行 | 交接件 | 首 chunk（缺省正常） | 前邻未过审 → 缺省 | 有增强段 |
|---|---|---|---|---|
| cct | 4 | 1 | 2 | 1 |
| soai | 13 | 1 | 12 | 0 |
| wsp | 5 | 1 | 0 | 4 |
| sdlc | 5 | 1 | 0 | 4 |
| com | 3 | 1 | 1 | 1 |
| 合计 | 30 | 5 | 15 | 10 |

- 非首 chunk 25 个里 15 个（60%）没有增强段。`SKILL.md` 把它写成派发前就有的机器件；它成立的前提是前邻**已过审**，而并行批次里派发 chunk N 时 chunk N−1 通常还没过审。

### 2.5 [E] `--help` 退出码

status 1、consistency 1；其余八个 CLI（merge、verify-mech、final-gate、handoff、derive-bilingual、import-draft、probe、termbase）都是 0。

### 2.6 量过是零的（留档）

- glossary 次列只有 `/`：0 行。第二张表的表头：每个运行只有一条分隔行，幻影条目 0。glossary 文件：每个运行 1 个。
- 形似括注对或裸域名、又登记成纯中文的 glossary 术语：1 个（wsp）；译文里因此留下没人报的裸英文：0 个。
- 既在 glossary（纯中文译名）又在 keep-list 三列表的术语：0 个。
- manifest 的 chunk 集与 `chunks/` 目录：5/5 一致。re-keying 类事件（invalidate / restart / resegment）：0 条。

## 3. 卡片草案

### TC-D-01 统稿清单带合并稿锚，status 先给重扫

- 目标：`consistency` 阶段里清单不是对着现行合并稿扫的 → 动作位先给 `consistency`（重扫），再给 `cold-read`。
- 改动面：`consistency.mjs` 的底料锚加合并稿 sha（`- 底料锚：merged sha <12hex>｜N 字符｜…`）；`status.mjs`——`scanWorkdir` 读清单的锚，`buildQueue` 在回退 chunk → 合并后补审队列 → S24 的 `merge` 之后、全局动作之前加"清单的锚 ≠ 现行合并稿的 sha → `{ step: "consistency", inputs: ["merged-draft.md"], outputs: ["consistency-<title>.md"] }`"，`deriveState` 出一条 ⚠（文案写规格时定），`fingerprint()` 加一段（D16 的先例——锚成了推导输入，不加就看不出 status.md 陈旧）；`references/unify.md` 第 3 步补"status 会先给重扫"。
- 不做兼容：清单不带锚（升级前扫的）按"清单早于合并稿"处理，重扫一次即消；`delivered` 与冻结窗三个阶段不判（§2.3：已交付运行的清单都比最后一次合并早）。
- 不动：merge.mjs、S23–S25 的判法与次序、终检（清单的锚只由 status 看；终检要不要硬判是另一张卡的事）。
- 基线影响：`status.test.mjs` 里 13 处夹具手写清单（`"# 统稿清单\n"`）——`consistency` 阶段断言 `cold-read` 的用例，夹具的清单要带上现行合并稿的锚（断言不动，逐条登记）。`consistency.test.mjs` 没有用例钉底料锚那一行。
- 评估：新用例对改前的实现为红；锚 = 现行 → `cold-read`，≠ → `consistency`，不带锚 → `consistency`；次序（队列 → merge → 重扫 → cold-read）用变异验；5 个已交付运行输出不变。

### TC-D-02 keep-list：scoped 死键出声 + 整词匹配

- 整词匹配：`checkKeepList` 与 keep-list 正文保留的"原文含该条目"改用整词（边界是非字母数字下划线；条目先转义），与 keep-list 正文保留已有的 `surfaceVariants` 同一口径。
- scoped 死键：三种做法与代价见 §5 第 1 条。
- 不动：`scoped` 作为过滤器的既有语义；keep-list 的四键格式与 `loadRegistry`；覆盖关卡那条 WARN（采用"只出声"时保留；另两种做法下取消——死键不再是死键，或是 FAIL）。
- 基线影响：已交付运行上改整词不改变判定（§2.2）。采用"登记类 FAIL"时 soai（5 个死键）与 sdlc（1 个）重跑 Step 5 / 终检会多出登记类 FAIL——第三档半径，改表后重跑。
- 文档：`references/analysis.md` 补一句 `scoped` 的写法（运行时文档里现在哪儿都没写）。

### TC-D-03 零碎小修（五处）

1. `status.mjs`、`consistency.mjs` 的 `--help` 退出码改 0；加一条 CLI 契约用例（十个 CLI 的 `--help` 都是 0）。
2. `consistency.mjs` 选表换 `findGlossaryFile`。
3. `parseGlossary`：次列只有 `/`（拆不出主译名）的行跳过，`parseGlossaryContexts` 同判——与空列同样处理，这个术语随后由覆盖关卡报"未落位"。
4. `glossaryRows`：第二条及以后的分隔行，其上方紧邻的表格行当第二张表的表头，不成条目。**不**做成"数据区里凡像表头的行都跳过"——那会把 `term` 这种真条目静默吞掉，比多留一行表头危险（`termbase.mjs` 文件头的既有判断）。
5. `stripHeadingAnchors`：围栏内的 `#` 行不当标题。
- 每处带正反用例；5 个已交付运行上 status 与 consistency 的输出不变（第 2–4 处在这 5 个运行上量过是零，§2.6）。

### TC-D-04 文档与登记（收尾卡）

- HANDOFF：规格 S26 起、§4 的卡面与执行记录、§5 的判据（TD1–TD4）、§1.11 的裁定、§10；`scripts/test/README.md` 的 `## TC-D 判据`。
- 零碎登记：HANDOFF §10 注明"单词术语落在更长条目里的出现也计入"是相对 plan-v1 T6 的偏离（`evaluation-TC-A.md` §3.3 ②）。数字词元在"小数 + %"上的 4 条假跨度、`stripMechanical` 的副作用、清单 ① 与 en-residue 实参不同——留在 §10，不进 `terminology.md`（它离单件 6,000B 的门只有 4B，§5 第 4 条）。
- 用例补缺（可选，钉现行行为）：`evaluation-TC-A.md` §3.5 的四处窄处。

## 4. 留在 backlog（不做卡）

- 终检 6.5 段的跳过条件（§1.5 #12）、终检 chunk 集与 CLI 的目录列举（#13）：只在病态状态下出现；5 个运行 5/5 一致。
- scoped 按 chunk 号定位，re-keying 后失配（§1.2 #6）：5 个运行没有 re-keying 事件；要动它与 keep-list 的 schema 一起考虑。
- `stripMechanical` 的副作用（§10 #20 ⑥）、清单 ① 与 en-residue 实参不同（`evaluation-TC-A.md` §3.4 ③）：受影响的术语 1 个、译文里留下裸英文的 0 个、两处都登记的 0 个。
- 同名异义的 `REGISTRY_CLASS_CHECKS`（`evaluation-TC-B.md` §3.4 ①）：TC-D-02 若采用"登记类 FAIL"会动到这两处常量，届时在卡里顺手改名区分；否则维持登记。

## 5. 待裁定

1. **scoped 死键怎么处置**（TC-D-02）。三种做法：
   - **A 当作条目**：不在三列表的 scoped 键，直接当"只在所列 chunk 保留英文"的条目来查。最省事，也贴合一半的真实用法；代价是凭空多出一种文档里从没写过的语义，soai 重跑会多两条 keep-list FAIL（`Universal` →"环球音乐"、`UN` →"联合国"——两处译文本身读着都对），报的还是"条目被改写"，没说清是表写错了。
   - **B 只出声**：Step 5 与终检对死键出一条 WARN，不拦、不改判定。最轻；但 WARN 会被忽略——覆盖关卡早就有这条 WARN，6 个死键照样活到交付。
   - **D 登记类 FAIL**：沿用批 B 给回传件定的那一类——Step 5 的记录 FAIL、不写 reject，终检走第三档半径（"补登记后重跑终检——不作废译文、不重审"）。逼着写表的人把表改对（补进三列表，或删掉这个键），不对译文下判定。
   **建议 D。** 为什么：keep-list 是"硬判"的来源，一个键写没写一个样，比 FAIL 更糟；A 替写表的人决定了 `UN` 该不该译，D 把这个决定交还给写表的人；B 已经被证明不够。代价：soai（5 个）与 sdlc（1 个）重跑 Step 5 / 终检会多出登记类 FAIL，改表即消。
2. **串行增强段在并行批次里缺省**（非首 chunk 的 60%）。三种做法：
   - **A 接受现状，写进文档**：`SKILL.md` 那一句补"前邻未过审时缺省，并行批次里这是常态"。零代价；代价是多数 chunk 没有这一段，而它本来是给译者接续上文用的。
   - **B 改流程**：派发 chunk N 之前先等 chunk N−1 过审、重跑 handoff。增强段都在；并行度下降（"同阶段 2–3 个并行"的纪律基本作废）。
   - **C 放宽条件**：前邻过了 Step 5（不必过审）就给增强段。并行批次里多数能拿到；给出去的是没审过的文字，审校后的改动它看不到。
   **建议 A。** 为什么：没有量到缺这一段造成了什么问题（要量就得比译文接缝的质量，成本大、结论未必可靠）；B、C 都是在没有证据的情况下改流程或改规则。等有证据再议。
3. **零碎小修的范围**：五处都做，还是只做前两处（`--help`、选表——真实运行里碰得到的）？**建议五处都做**：后三处各一到十几行、正反用例好写、已交付运行的输出不变，修掉比留着登记便宜。
4. **`terminology.md` 补不补"升级前的旧记录不出'投影未重生成'"一句**（`evaluation-TC-B.md` §3.4 ② 留给用户定的）：它离单件 6,000B 的门只有 4B，补一句就得先删一句。**建议不补**：5 个运行都已交付，新运行的记录都带 `projectionSha`，这句话的真实影响是零；留在 HANDOFF §10。
5. **开工前要不要对这份计划做三角色评审**（批 B 做过）：**建议不做**——四张卡互相独立；两张有设计的卡（TC-D-01、TC-D-02）在写规格时各请一个独立读者过一遍，之后照批 C 的做法（实现 subagent → 主会话验收 → 另开会话评估）。

## 6. 约束与基线

- 基线取 tag v0.6.1（`9a2057f`）：run.sh 431/431；status 98、merge 19。既有断言只加不改；夹具的改动（TC-D-01 的清单锚）逐条登记。
- 已交付运行的 status 输出不变（TC-D-01、TC-D-03）；TC-D-02 采用"登记类 FAIL"时终检多出登记类 FAIL（§5 第 1 条）。
- 字节门：`SKILL.md` 19,975B（这批不动它）；`references/*.md` 单件 ≤ 6,000B（要动的 `unify.md` 2,798B、`analysis.md` 2,552B）。
- 纪律照旧：真实运行拷到 /tmp 再跑 CLI；测试串行；逐卡提交；实现、验收、评估分会话。

## 7. 过程

- 2026-12-19：另开会话（抽核批 C 的那个）从 HANDOFF §1.2 / §1.5 / §10 与两份评估报告收候选，逐条对现在的代码；写 `measure/measure-d.mjs` 取证（第一次跑停在一处数据形状上——有的 keep-list 只有 `keep` 一个键，补上后重跑）；写成 v0。没有做三角色评审。
