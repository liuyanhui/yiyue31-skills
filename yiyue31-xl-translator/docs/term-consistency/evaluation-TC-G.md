# 批 G 整批评估（TC-G）

> 评估 subagent：2027-01-02 07:58 派出，09:39 被用量上限打断（429；A–J 十项已写完，只剩汇总，另有两条自加变异的结果在盘上没写进报告），13:15 续做（同一个 agent，上下文还在；额度 12:41 重置，用户说“继续”之后），13:2x 报告定稿（实际工作约 1 小时 55 分）。在实现会话里派的 general-purpose subagent（不是 fork；HANDOFF §1.11 #36 的做派），没有另开会话。对象：`a2a1142..8547927`（批 F 收官之后的 9 个提交：批 G 的规划 v0、计划 v1、立卡、四张卡、四张卡做完的状态与判据登记、评估前的一处订正）。清单：HANDOFF §11 第 31 条，任务书的 A–J 十项（任务书原文附在文末）。
> 本文的来历：正文（两条说明线之间）是评估 subagent 的报告原样拷贝，主会话一字未改；任务书也是原样。本段、“主会话核出的出入”一节与“处置”一节是主会话 2027-01-02 加的。
> 深度：按任务书 A–J 的做，没有另加核对。这一批四张卡都是主会话实现、没有逐卡评估——这次是唯一的一双外部眼睛。
> 经过：报告定稿后，主会话核它的总数（对着它的原始输出、git 与自己的命令），照录、登记（HANDOFF §10 #80）。评估之后代码与测试都没有再动。
> 读法：先看正文第一行与文末“汇总”；逐项证据在 A–J；评估 subagent 自己出过的错写在正文各处的括注里（夹具造得不对、变异写错之类，都标了是它自己的错）。

## 主会话核出的出入（照录时以这里的为准）

- **总数没有出入**（2027-01-02，对着它的原始输出——本机 `/tmp/tcg-01/eval/`，易失——git 与主会话自己的命令逐项核过）：
  - A：`a1-run-new.txt` 里 15 个文件的 `ℹ tests` 求和 607、fail 0，与主会话自己那一遍（`/tmp/tcg-01/full-1.txt`）的 `ℹ` 行逐行相同。`names-old/` 591 个名字、`names-new/` 607 个；只在旧里 3 个（旧 R15、TB8-6 与 TE7-10 的旧名）、只在新里 19 个（TB8-6 与 TE7-10 的新名 + TG1-1 至 TG1-6、TG2-1 至 TG2-9、TG3-1、TG3-2）。
  - B：`b-red03-status.tap` 125 条里红 1（TG3-1）；`b-red04-handoff.tap` 23 / 23（TC-G-04 的“改前红”是样例级的）；`b-red01-status.tap` 131 条里红 6（GR3 纯函数、TG1-1 / 2 / 3 / 4 / 6）；`b-red02-fg.tap` 104 条里红 79。
  - C：23 份变异的 TAP，红数——TC-G-01：M1 2、M2 3、M3 3，自加 X1 1、X2 2、X3 0、X4 2、X5 1、X6 0、X7 0；TC-G-02：N1 3、N2 至 N5 各 2，自加 Y1 1、Y2 3、Y6 1；TC-G-03：M1 1，自加 3；TC-G-04：M1、M2 与自加各 1。与正文逐条相同；存活的只有 X3 / X6 / X7。
  - D：五个运行的终检 stdout（原样 28,131 / 14,329 / 1,152 / 8,338 / 897B）、stderr、REPORT.md（归一后）新旧都相同；备具补锚 5 / 3 / 4 / 13 / 6 条。`SKILL.md` 19,944B、`pm-review.md` 2,775B、`references/` 17 件。`e-wsp-check.txt`：夹具 27 条、与真实事件流逐项不符 0 条。
  - I：九个提交各自动了哪些文件、增删多少行（`git show --numstat`）与它记的逐笔相同。
- **正文里要补一句的**：【C】的小结写“卡面点名的 12 条 + 我自加的 14 条”，按盘上的 TAP 数是 11 + 12 = 23 份（TC-G-01 10、TC-G-02 8、TC-G-03 2、TC-G-04 3）；它那两个数各比盘上多一条，差在哪没有查明（不影响结论）。红名单本身逐条对得上。

## 处置（主会话，2027-01-02；订正都没有第二双眼睛）

1. **应修：0 条**——不改代码与测试。评估之后整套仍是 `8547927` 的内容：607 / 607（主会话与评估者各实跑一遍）。
2. **订正建议 1 至 5：都已改，随本笔**（只动 HANDOFF）：① 立卡那一笔（`fb3e34e`）其实动了两个文件——本文与 `plan-TC-G.md` 的抬头一行，§0.1 那一行、§12 的改动清单、§0.2 的对表原先写“只动本文”；② §12 里 TC-G-02 那一笔列了 8 项却写“共 7 个”；③ `8547927`（评估前对 §6 一句话的订正）在本文里没有登记，上一笔留下的“本文这一笔”在它上面读会指错——三处换成 `9c0efbe`，并给 `8547927` 加一行；④ §8 第 2 点与 §11 第 31 条的“没有被删的”补半句（旧 R15 那一整条按 §6 换成了 TG2-6）；⑤ §6 第三行点的夹具行号有两处没被批 G 改过，换成真正改动的位置，并补列 G4 漏抽那条的正则与 TD4 / TE7-3 / TE7-9 里改写 chunk 03 那一行的字面。第 6 处（`3cab7ba` 提交说明里的 +55）是已知的，不再动。
3. **观察（不要求修）的去向**：三条登记 backlog（§1.2 #50 至 #52，由用户定）——单元身份四元组只有 sha 一分被用例钉住（评估者给了补法：TG1-2 / TG1-3 各补一句“同一 sha、换一个 dim（或 sec、nn）的单元算新单元”；建议并入下一批，S45 没变、不挡发版）；冻结窗里的探针单元永远算新单元；pm-review 里缩进、锚没紧贴编号等写法整行不被认成选样行。TC-G-04 卡面的 (a) 补一句“样例级”。其余六条只记在 HANDOFF §10 #80。

====================================================================
（以下正文是评估 subagent 的报告原样，主会话一字未改）
====================================================================

通过——四张卡的评估标准每一项都有我自己实跑的证据且全部成立（整套 607 / 607、591 → 607 对账、红名单与卡面逐条相同、卡面点名的 12 条变异全部恰红在卡面说的那条断言、五个已交付运行新旧对拍逐字节相同、没有兼容分支、登记的数字属实）；没有与卡面 / 规格 / 登记不符的实质问题，应修 0 条，只有登记上的 5 处小错（订正建议）和一组用例空档（观察第 1 条：TC-G-01 身份的 nn / dim / sec 分量没有被用例钉住）。
批 G 整批评估——报告（评估者：独立 subagent，非 fork；2027-01-02 07:58 开工）
（边做边写：每一项做完就追加；末行"下一项"在全部做完后改为"（无）"。）

【零】前提确认
- 仓库 /home/claude/skills/yiyue31-skills：`git rev-parse HEAD` = 8547927338a2994d10c706a24b2a15945195ae3b = 任务书说的评估对象；`git status --porcelain` 0 行。
- tag yiyue31-xl-translator/v0.8.1 → a2a1142（开工基线，确认）。
- refined-stock 跑前 `git status --porcelain`：0 行（07:58）。
- 树拷贝（全部用 pathspec 写法，两个技能一起拷）：new←8547927（165 文件）、old←a2a1142（162）、b03←fb3e34e、b04←3cab7ba、b01←a1f67cb、b02←d1f15bf（各 163）。
  批 G 新增的 3 个文件 = plan-TC-G.md、references/pm-review.md、scripts/test/pm-review-anchor.mjs（165 − 162 = 3，与 HANDOFF 说的"两个新建 + 计划"相符，A2 再核）。

下一项：A1 在 new/ 上自跑 run.sh

【A】整套与基线对账
A1 成立。命令：`cd /tmp/tcg-01/eval/new/yiyue31-xl-translator && bash scripts/test/run.sh > /tmp/tcg-01/eval/a1-run-new.txt 2>&1`（Node v25.5.0，spec reporter，严格串行）。
  退出码 0；15 个文件；总条数 607（逐文件 "ℹ tests" 行求和 = 607，15 个文件全是 fail 0 / skipped 0）。
  逐文件：consistency 41、derive-bilingual 23、final-gate 104、handoff 23、import-draft 11、merge 19、merge.regression 7、probe 9、segment 11、segment.regression 8、sizes 4、status 131、termbase 121、verify-mech 92、word-counter 3。
  与登记（9c0efbe 提交说明 / HANDOFF 第 44 条）逐个比对：15 个数字全部相同。
  原始输出：/tmp/tcg-01/eval/a1-run-new.txt（767 行）。

下一项：A2 基线对账 591 → 607（新旧两棵树逐文件 TAP 取名，按名字集合比）
A2 成立。做法：old/ 与 new/ 各逐文件 `node --test --test-reporter=tap <文件>`（串行，30 个进程依次），取顶层 `ok N - <名>` 行的名字，sort 后 comm 比较。原始 TAP 在 /tmp/tcg-01/eval/names-old/、names-new/（*.tap 与抽出的 *.names）。
  总数：old 591（41+23+96+23+11+7+19+9+8+11+4+123+121+92+3）→ new 607。差 +16 = status 123→131（+8）、final-gate 96→104（+8）；其余 13 个文件条数不变。
  按名字集合比：
  - 13 个文件名字集合完全相同（consistency、derive-bilingual、import-draft、merge、merge.regression、probe、segment、segment.regression、sizes、termbase、verify-mech、word-counter）。
  - status.test.mjs：消失 0、新增 8：TG1-1…TG1-6、TG3-1、TG3-2。
  - final-gate.test.mjs：消失 1、新增 10（净 +8）：
      消失：`R15：pm-review 头部 merged-sha 过期 → global FAIL（不豁免）`（→ 被换成 TG2-6，HANDOFF 登记为"旧 R15 那条换成 TG2-6"）。
      改名（消失 + 新增，名字只差一个词）：TB8-6 —— 名字里的「pm-review 重生成」→「pm-review 增量补读」（跟 S46 第 5 点的文案跟改）。
      新增：TG2-1…TG2-9。
  - handoff.test.mjs：条数不变 23；改名 1：TE7-10 —— 名字里加「，混用也算」（S48 第 2 点"用例名加'混用也算'"）。改名之外的 22 条同名。
  - 新树里没有重名用例（15 个文件 uniq -d 都是 0）。
  结论：591 → 607 对账成立；消失的只有旧 R15 那一条（登记过），改名两条都在登记里（TB8-6 跟文案、TE7-10 加词）。

下一项：A3 既有断言改动是否都在 §6"批 G"登记的位置里；夹具改了什么
A3 成立（有两处登记措辞上的小瑕疵，见"订正建议"）。diff 存档：/tmp/tcg-01/eval/a3-diff-test.patch（969 行）及按文件拆的 a3-diff-{status-test,fg-test,handoff-test,readme,runsh}.patch。
  改动面（`git diff --stat a2a1142 8547927`，scripts/test/ 下 6 个文件，+658 / −47）：README.md 24 行、pm-review-anchor.mjs 新建 142、run.sh +2、final-gate.test.mjs 285、handoff.test.mjs 37、status.test.mjs 215。
  status.test.mjs：**0 行删除**（grep '^-' 为空）——既有断言一行没动；GR3 那条里只加了一句第 4 参的断言；其余全是新增（TG1-1…6、TG3-1…2）。与 §6 第一、二行"预期不变 / 只加一条"相符。
  handoff.test.mjs：只动 TE7-10（名字加「，混用也算」；正文 9 行换成 missingFenceImports 纯函数 + 七个样例），其余 22 条一字未动。
  final-gate.test.mjs：被删 / 被改的**断言行**（assert.*）逐条：
    ① parsePmReview 单测：`assert.ok(pm.samples[3].includes("术语"))` 一行换成加强版（多两句对 anchors / samples 的断言）；`assert.equal(pm.mergedSha, …)` 没动 → §6 第三行登记"parsePmReview 单测（断言 mergedSha）"。
    ② 旧 R15 那条整条删除（test 名 + 6 行体，old :1184）→ §6 登记"merged-sha 过期用例（:1184）"，换成 TG2-6。
    ③ TB8-6：3 行 assert 的期望字串「pm-review 重生成」→「增量补读」（summary 两处、REPORT 一处）；TD2-F3：1 行同理 → 合计 4 处 = 执行记录说的"半径文案四处"；§6 登记"钉半径文案的用例"。判定（exitCode / radius / scopedChunks）一行没动。
    其余被改的**非断言行**：文件头覆盖说明 1 行、注释 2 行、夹具 greenDirWith 的 pm-review 段（去掉 `merged-sha:` 与其后空行两行、选样行加 `@${sha12(trans[n])}`）、S2① 流程用例（改为只刷 chunk 01 那一行的锚：+5 / −2）、G4 漏抽那条里用来删行的正则（`/- chunk 03: .*。\n/` → `/- chunk 03@[0-9a-f]{12}: .*。\n/`，断言不变）、TD4_C3_LINE 常量与 TE7-3 / TE7-9 里引用它的字面（加锚，期望的 message 字串一字未改）。
  夹具核对：greenDirWith 的 hunk 只有 pm-review 那一段（−2 行 merged-sha/空行，1 行 map 改写），冷读台账、verify-results、glossary、registry 等别的夹具文件与行都没动——"夹具只动了 final-gate.test.mjs 的 pm-review 那一份"属实。scripts/test/regression/fixtures/ 没有出现在 diff 里（§6 第五行"不动"属实）。
  登记 vs 实际的两处小出入（不影响结论）：(i) §6 第三行点的夹具行号":268 / :283 / :300"——:268 是 `const mergedSha = mr.mergedSha;`、:300 是 `return { …, mergedSha, … }`，这两行在批 G 里**没有改**（新树里仍在），真正改的是 :283（删）与 :287（选样行加锚，没被点名）；(ii) G4 那条的正则、TD4 / TE7-3 / TE7-9 的字面改动在执行记录里写了，但 §6 第三行没列——它们是输入侧的字面，不是断言期望，按 §6 的口径（"既有断言只有登记的被改写"）不算越界，但登记宜补一句。

下一项：B 四张卡 (a) 红名单——新测试文件放进各自改前的树
【B】四张卡的 (a) 红名单
做法：各卡"改前的树"（b03 = fb3e34e、b04 = 3cab7ba、b01 = a1f67cb、b02 = d1f15bf）各拷一份到 red0N/，把新测试文件放进去逐文件跑 TAP。先核过：status.test.mjs 在 3cab7ba = a1f67cb（只含 TG3）、d1f15bf = 8547927（TG1 + TG3）；final-gate.test.mjs 20bdd4b = 8547927；handoff.test.mjs a1f67cb = 8547927。
B-TC-G-03 成立。status.test.mjs@3cab7ba 放到 b03（fb3e34e）：125 条，124 绿、恰红 1 = TG3-1，红在断言「--json 的 warnings 含对账 WARN」（actual false；改前 warnings 只有投影提示与内存告警两条）；TG3-2 绿。与执行记录 ② 逐字相同。输出：/tmp/tcg-01/eval/b-red03-status.tap。
B-TC-G-04 成立（但要说明口径）。handoff.test.mjs@a1f67cb 放到 b04（3cab7ba）：**23 / 23 全绿**——TE7-10 名字是【钉子】不是【改前红】，它钉的是 handoff.mjs 的真实源码（一条具名 import 导两条），改前改后都过。卡面 (a)"混用写法在新判法下不缺、改前红"说的是**样例级**：我把改前判法（旧 TE7-10 的 9 行）与改后纯函数 missingFenceImports（新文件逐字）各搬进 /tmp/tcg-01/eval/b-tc04-samples.mjs，七个样例各判一遍（b-tc04-samples.txt）：
    只具名 / 只命名空间并使用 → 两边都过；混用 / 两个具名 import 分写 → 改前误红「两条围栏常量都导入（次序不限）： FENCE_BACKTICK_RE」、改后不缺；有命名空间但没用上 / 没有 import / 只导入一条 → 两边都缺。与执行记录 ④ 一致。
    判断：这一卡没有"改前必须红"的测试用例可列，卡面 (a) 的成立靠样例级的复现；执行记录没有把这点说成测试文件红，登记诚实。
B-TC-G-01 成立。status.test.mjs@8547927 放到 b01（a1f67cb）：裸跑 → 整文件加载失败（`does not provide an export named 'lastFreezeBatch'`，# tests 1 / fail 1；b-red01-status-raw.tap）。
    桩的做法与我的判断：在 red01 的 status.mjs 末尾加 `export const lastFreezeBatch = () => null; export const newFreezeUnits = (_e, current) => current;`——"没有上一批、每次派发全是新单元"正是旧代码的语义（冻结窗里每次 dispatch 都记一轮）。桩体**碰不到**旧 run() 的判定：旧 run() 从不调这两个函数，走 CLI 的 TG1-1 / TG1-4 / TG1-5 与 GR3（旧 dispatchEventsBatch 忽略第 4 参）与桩体无关；只有直接调纯函数的 TG1-2 / TG1-3 / TG1-6 的红法取决于桩，而"恒为新"是忠实的旧语义。所以这个做法站得住。
    加桩后：131 条，125 绿、恰红 6 = GR3（「冻结窗里同一轮重派（countRound=false，S45）：只有 dispatch，没有 freeze-round 收尾」）、TG1-1（「同一轮重派不记轮：freeze-round 仍恰 1 条（改前 2 条）」2 !== 1）、TG1-2（「顺序变了集合没变 → 不记」）、TG1-3（「12 个里只有一处修了 → 那一处是新单元，记一轮」）、TG1-4（「2/2 时原样重派放行（改前 exit 3）」3 !== 0）、TG1-6（「喂到第一条 freeze-round，再派第二批（与第一批逐条相同）→ 不记」）；TG1-5 绿。六条的红法与执行记录 ③ 逐字相同。输出：/tmp/tcg-01/eval/b-red01-status.tap。
B-TC-G-02 成立。final-gate.test.mjs@8547927（连同新文件 scripts/test/pm-review-anchor.mjs）放到 b02（d1f15bf）：裸跑 → 整文件加载失败（`does not provide an export named 'PM_ANCHOR_RE'`，b-red02-fg-raw.tap）。
    桩：把新树的三条正则常量逐字追加为 red02 的 final-gate.mjs 的导出。它们是纯数据；旧 parsePmReview / 旧 R15 用的是自己的内联正则，grep 该文件里这三个名字只有我加的 3 行——桩改不了旧判定。站得住。
    加桩后：104 条，25 绿、79 红（与执行记录 ⑥ 的数字相同）。79 红的构成：TG2-1 至 TG2-8 各 1（8 条）+ 71 条既有用例——全是夹具驱动（新夹具没有 merged-sha 头、选样行带 `@sha`，旧解析器的 /^-\s*chunk\s+(\d+)\s*[:：]/ 碰到 `@` 不认 → 每份都报「pm-review 头部缺 merged-sha 锚（R15）」+「选样缺 chunk 03」两条）。点得到名的：TG2-1 红在「没锚：恰一条 R15、全局」（旧终检对旧写法放行，fails = []）；TG2-6 红（旧终检对过期头部报 global r15，另因锚写法不认再报 g4）；TG2-8 红在它的前置「旧写法在新终检下红「缺锚」」（0 !== 4）；TG2-9 绿（只验备具）。25 条绿的全是不经 pm-review 夹具或只测纯函数 / 人工段沿用 / 报告头的用例（名单见 b-red02-fg.tap 的 ok 行）。与执行记录 ⑥ 逐字相同。输出：/tmp/tcg-01/eval/b-red02-fg.tap。

下一项：C 变异——按四张卡卡面 (c) 逐条构造
【C】(c) 变异（每条在 new/ 的一份新拷贝上做一处精确替换——muttools/edit.mjs 先断言旧文本恰好出现 1 次；TAP 存 /tmp/tcg-01/eval/c-mut-*.tap，红名单与断言用 muttools/summarize.sh 抽）
C-TC-G-01 成立。status.test.mjs（131 条）：
  M1 恢复成每次都记（run() 里 `const countRound = true`）→ 恰红 TG1-1（「同一轮重派不记轮：freeze-round 仍恰 1 条（改前 2 条）」）、TG1-4（「不再记轮」）。= 执行记录 ⑤ M1。
  M2 身份去掉 sha（unitKey 不带 sha）→ 恰红 TG1-3（「12 个里只有一处修了 → 那一处是新单元，记一轮」）、TG1-4 / TG1-5（都在前置「两轮都记了」）。= ⑤ M2。
  M3 按时间戳取上一批（取与 freeze-round 前一条同 t 的紧邻 dispatch）→ 恰红 TG1-6（「喂到第一条 freeze-round，再派第二批（与第一批逐条相同）→ 不记」）、TG1-2（「顺序变了集合没变 → 不记」）、TG1-3（「紧邻的 dispatch 不足 units 条 → 没有上一批」）。= ⑤ M3（三条全同）。
  我自己加的：
  X1 硬门不看 newUnits（= 改前行为）→ 恰红 TG1-4（「2/2 时原样重派放行（改前 exit 3）」）。
  X2 硬门永不拒（`>= MAX` → `>= MAX + 1`）→ 恰红 TG1-5（「有新单元且已 2 轮 → 硬门拒绝」）+ 既有的「S2③ 冻结窗补审轮 >2 硬门：第 3 轮 dispatch」。
  X4 freezeRedispatch.round 多 1 → 恰红 TG1-1（「--json：同一轮重派的事实」）、TG1-4（「--json：第 2 轮的重派」）。
  X5 lastFreezeBatch 不校验上一批全是 dispatch → 恰红 TG1-3（「freeze-round 之前紧邻的不全是那 12 条 dispatch → 没有上一批」）。
  **X3 身份去掉 dim → 131 / 131 全绿（存活）；X6 去掉 sec → 全绿（存活）；X7 去掉 nn → 全绿（存活）。** 即：S45 写的身份 (nn, dim, sec, sha) 四元组里，只有 sha 这一分量被用例钉住；nn / dim / sec 三个分量哪一个被丢了整套都察觉不到。代码本身对（我逐行读过 unitKey），这是用例的空档——见"观察"第 1 条（建议 TG1-2 / TG1-3 补一句：同一 sha、换一个 dim / sec / nn 的单元算新单元）。

下一项：C 的 TC-G-02 五条变异（N1–N5）+ 自加的
C-TC-G-02 成立。final-gate.test.mjs（104 条）：
  N1 锚不比（去掉 stale 那一支）→ 恰红 TG2-2 / TG2-3 / TG2-4（都是"恰那一条 r15"的断言拿到 []）。= 执行记录 ⑧ N1。
  N2 缺锚不报（`if (a == null) continue;`）→ 恰红 TG2-1（「没锚：恰一条 R15、全局」）、TG2-8（前置「旧写法在新终检下红「缺锚」」）。= N2。
  N3 只比必抽行（R15 循环里 `if (!requiredSamples(...).has(nn)) continue;`）→ 恰红 TG2-4、TG2-5（chunk 09 不在必抽集）。= N3。（第一回我用 `.includes` 写错——requiredSamples 返回 Set，整文件炸出 "includes is not a function"，那是我的变异写坏，不计；改 .has 后结果如上。）
  N4 多行只留最后一行（`anchors[nn] = [...]`）→ 恰红 parsePmReview 单测（「逐行的锚（小写归一；缺锚与格式错都记 null）」）、TG2-3。= N4。
  N5 漏抽判定被锚顶替（G4 的"选样缺"不再报、指望 R15 兜）→ 恰红既有的「G4：冷读覆盖缺 chunk → global；pm-review 选样缺 → global」与 TG2-7。= N5。
  我自己加的：Y1 "指向不存在的 chunk"改成 scoped → 恰红 TG2-5；Y2 锚过期改成 global → 恰红 TG2-2 / TG2-3 / TG2-4；Y6 把头部 merged-sha 的比对加回去（兼容残留）→ 恰红 TG2-6。三条都被抓住。
C-TC-G-03 成立。早退分支改回直接 `renderStatus(...)`（不调 finishTail）→ 131 条里恰红 TG3-1，红在同一条断言「--json 的 warnings 含对账 WARN」，其余 130 绿。= 执行记录 ④。
C-TC-G-04 成立。handoff.test.mjs（23 条）：M1 有具名导入时不再看命名空间 → 恰红 TE7-10，红在「判法样例「混用」」；M2 去掉具名导入那一支 → 恰红 TE7-10，红在「判法样例「只具名」」；两次都是其余 22 条绿。= 执行记录 ⑥。
小结：卡面 (c) 点名的 12 条变异（3 + 5 + 1 + 2 + 卡面文字）全部被恰好的用例抓住、红在卡面说的那一条；我自加的 10 条里 9 条被抓住，3 条存活（都是 TC-G-01 身份的 nn / dim / sec 分量，见 C-TC-G-01 末尾与"观察"）。

下一项：D 五个已交付运行的新旧对拍（status、终检 + 备具、verify-mech）
【D】五个已交付运行的新旧对拍（拷贝：/tmp/tcg-01/eval/runs-old/<短名>/（给旧树跑）与 runs-new/<短名>/（给新树跑），各 cp -a 自 refined-stock；原始 pm-review 另存 runs-orig/）
D-1 status 成立。五个运行各跑 `status.mjs <拷贝>`（人话）与 `--json`，旧树在 runs-old、新树在 runs-new。
  归一办法：人话去掉带"推导时间"的那一行；--json / stderr 里按 /tmp 路径与 ISO 时间戳做替换——实际核查：--json（顶层键 exitCode,state,queue）与 stderr 里**没有**路径也没有时间戳，人话里只有"推导时间"一行带时间戳，所以归一只动了那一行。
  结果：五个运行 人话 SAME、--json SAME、stderr SAME（都是 0 字节）、退出码 0 / 0（人话 / --json）。字节数（归一后）：sdlc 629 / 10851、com 610 / 5993、cct 672 / 5464、soai 1003 / 47012、wsp 626 / 6304。新树 --json 里 freezeRounds：sdlc 0、com 0、cct 0、soai 1、wsp 2（= 各自事件流里 freeze-round 的条数，读法不变）；没有 freezeRedispatch 键（这五个只跑视图）。原始输出：/tmp/tcg-01/eval/d-status/。
D-2 终检成立。旧树直接 `final-gate.mjs runs-old/<s>`；新树先 `scripts/test/pm-review-anchor.mjs runs-new/<s>`（干跑）→ `--apply` → `final-gate.mjs runs-new/<s>`。
  备具干跑 / --apply 的输出（d-gate/<s>-anchor-dry.txt / -apply.txt）：sdlc 5 条（01–05）、com 3 条、cct 4 条、soai 13 条、wsp 6 条（01、01、01、03、04、05）——两个前提五个都成立（exit 0），与执行记录 ⑨ 的 5 / 3 / 4 / 13 / 6 相同。再跑一次 --apply → exit 1「前提不成立：头部没有 merged-sha 行（不是旧写法，或已经补过锚）」，文件不再变（TG2-9 钉的就是这个）。
  pm-review 的 diff（runs-orig 对 runs-new）：只有两类行——头部 `merged-sha:` 行（及其后一个空行，两侧都空时）删除；每条选样行 `- chunk NN:` → `- chunk NN@<sha>:`；别的行一个字没动。
  终检比较：退出码五个都是 old 4 / new 4；stdout、stderr **不经归一就逐字节相同**（sdlc 28,131B、com 14,329B、cct 1,152B、soai 8,338B、wsp 897B；stderr 都 0B）；跑完后的 REPORT.md 全段：sdlc 原样相同，com / cct / soai / wsp 各只差一行里的 ISO 时间戳（「⚠ 以下人工段沿用自旧件（重入于 2027-01-02T00:13:…Z）」），把 ISO 时间戳归一后全段逐字节相同（34,586 / 20,829 / 5,691 / 14,252 / 5,454B）。新树 stdout 里 r15 一条都没有（旧 R15 本来就过、新 R15 补锚后也过）。原始输出：/tmp/tcg-01/eval/d-gate/。
D-3 备具本身 成立。写出的锚 = `status.mjs --json` 的 chunks[].translationSha：sdlc 5 / 5、com 3 / 3、cct 4 / 4、soai 13 / 13、wsp 6 / 6，不符 0；头部残留 0。
  前提不成立 → 不写、非零（在 com 的拷贝上自己造，d-anchor/）：① 头部 sha 改成 000000000000 → exit 1「前提不成立：头部 merged-sha 000000000000 ≠ 当前合并稿 26c9dbb08574」、文件未变；② 给 translated-chunk-01 追加一行（合并稿 ≠ 拼接）→ exit 1「合并稿的文本 ≠ 当前译文按序拼接」、文件未变；③ 头部那一行挪到第 16 行（前面插 15 个空行）→ exit 1「头部没有 merged-sha 行」、文件未变（与 parsePmReview 只认前 15 行同口径，不写）。
  /tmp 之外：给真实技能目录 /home/claude/skills/yiyue31-skills/yiyue31-xl-translator → exit 2「只对 /tmp 下的拷贝跑…真实的运行目录不迁」；/tmp 下的符号链接指向外面 → realpath 解开后同样 exit 2（防 symlink 绕过）；不存在的路径 → exit 2「不是目录」；多余参数 → exit 2 用法。没有碰 refined-stock。
  已有合法锚的行原样留着：在补过锚的 com 拷贝上把 chunk 01 那行的锚改成 aaaaaaaaaaaa（合法但不对）、再把头部行插回去重跑 → 备具去掉头部、给 0 条补锚，aaaaaaaaaaaa 那行原样不动（换锚不补读不是备具该做的事——与 TG2-9 的口径一致）。
  CRLF：把 com 的 pm-review 整份转成 CRLF 再 --apply → 31 行 CRLF 全保留、3 条选样行补锚、头部去掉；新终检在它上面 r15 = 0 条。
D-4 verify-mech（TC-G-04）成立。wsp 拷贝上五个 chunk 各跑 `verify-mech.mjs <原文> <translated-chunk-0N> --json`，新旧各一遍：退出码全 1 / 1；FAIL 条数 210 / 238 / 263 / 244 / 111，逐条（check / scope / message）相同；WARN 只有 chunk 04 的 3 条，新旧只差那两句文案（「疑似误改，请人工确认」→「原文没有对应的块——译者补的围栏，或原文被拉平时丢了；请人工确认」及行内那条）；把这两句归一后整份 JSON 逐字节相同（60,267 / 73,708 / 72,360 / 75,138 / 36,191B）。与执行记录 ⑦ 的数字相同。原始输出：/tmp/tcg-01/eval/d-vm/。
  （verify-mech 在 translated-chunks/ 下跑会往拷贝的 verify-results.json 追加——都是在 /tmp 的拷贝上；refined-stock 此时 porcelain 仍 0 行。）

下一项：E S45 的纯函数拿 wsp 真实事件流复核 + WSP_EXCERPT 忠实性
【E】S45 的纯函数拿真实数据复核 成立。脚本 /tmp/tcg-01/eval/e-wsp-check.mjs（只读 refined-stock 的 wsp/events.jsonl，共 222 条非空行；输出 e-wsp-check.txt）。
  夹具忠实性：第 188–214 行共 27 条（1 条 merge + 12 dispatch + 1 freeze-round + 12 dispatch + 1 freeze-round），与 status.test.mjs 的 WSP_EXCERPT 27 条按 t / ev / nn / dim / sec / detail.sha 逐项比，不符 0 条。真实 dispatch 事件的 detail 还有 file / lines / range / secs 四个键，夹具只取 sha——与夹具注释"判法不读 detail 的其余字段"一致（lastFreezeBatch / newFreezeUnits 确实只读 ev / units / nn / dim / sec / detail.sha）。前一行 187 是 verify-pass、后一行 215 是 final-gate，节选边界干净。
  纯函数（直接拿真实事件对象喂新树的导出）：lastFreezeBatch(整段) = 12 条，首条 .347 / 末条 .348（第二批）；lastFreezeBatch(喂到第一条 freeze-round) = 12 条，首条 .095 / 末条 .096（第一批）；newFreezeUnits(只到第一批之前, 第一批) = 12 条（照记）；newFreezeUnits(喂到第一条 freeze-round, 第二批) = []（不记）；newFreezeUnits(整段, 第一批) = []（与上一批 = 第二批逐条相同）。全部与卡面 (c) 相同。
  按时间戳取"同批"会怎样：第一批只拿到 11 条（.096 那 11 条，漏 .095 首条）、第二批也只拿到 11 条（漏 .347 首条）；于是再派第二批时 {nn 1, accuracy, s1, 8cf2833475eb} 会被判成"新单元"→ 白记一轮。这就是 M3 变异红在 TG1-6 / TG1-2 的原因，与 S45 的"按位置取，不看时间戳"的理由吻合。

下一项：F S46——parsePmReview / R15 逐句对代码、SKILL.md 的行、pm-review.md 逐句、--help 与半径文案、残留旧写法、test/README 四行与 TC-G 判据
【F】S46：格式、判法与文档逐句对代码
F-1 parsePmReview 与 R15 成立。直接调纯函数的边界探针 /tmp/tcg-01/eval/f-parse-check.mjs（输出 f-parse-check.txt）：
  认得的写法：标准 `- chunk 03@<12hex>: 结论`、CRLF（`\r?\n` 切行）、锚大写（`/i` 且toLowerCase 归一）、`@sha : 结论`（冒号前有空格）、`- chunk 3@…`（不补零 → nn 3）、`-chunk 03@…`（短横后无空格）、全角冒号、锚与冒号之间 tab。samples[nn] = 结论（锚已剥），形状与旧版相同（{mergedSha, samples, lines} 多一个 anchors）。
  格式错 → anchors 记 null（13 位 / 11 位 / 非十六进制 / 空锚 `@:` / 缺锚），samples 仍取结论——所以 G4 的"无实质结论"判定不受锚影响：`- chunk 03@sha: 跳过：时间不足` → samples[3] = "跳过：时间不足"（锚没进去）；`结论：` 前缀那条同理。
  同一 chunk 三行 → anchors[3] = [sha, "000000000000", null]（按行序），samples[3] = 最后一行的结论。
  头部：第 15 行内认得（含第 15 行）、第 16 行不认——与旧版同口径；大写 / 全角冒号都归一。
  R15 逐条（在 com 的 /tmp 拷贝上追加行后跑新终检，f-gate/）：缺锚且指向不存在的 chunk → 只报「缺锚或锚格式错」一条（代码里 a == null 先 continue）；有锚但指向不存在的 chunk 99 → 「指向不存在的 chunk 99」global；锚过期 → 每行一条 scoped r15、点名「行上 ffffffffffff ≠ 当前 9e91b1821564」，同一 chunk 三行都过期 → 三条。scope / 退出码（global→4、scoped→3）由 TG2-1 至 TG2-7 钉住（A1 绿）且变异 N1–N5 / Y1 / Y2 / Y6 都恰红，这里不再重跑。
  不认得的写法（既非回退也不是新问题）：行首有空格 / tab 的缩进选样行、`@` 后带空格、锚里带空格、`-  chunk  03 @sha:`（锚没紧贴编号）——整行不算选样行，终检走 G4「选样缺 chunk 03」而不是 R15「缺锚」（旧版对同样写法也不认，行为一致）。步骤合规表里以"- chunk"起头的行照样被当选样行（旧版同）——见"观察"。
F-2 SKILL.md 成立。`git diff a2a1142 8547927 -- yiyue31-xl-translator/SKILL.md`（f-diff-skill.patch）：恰 4 行——① 封闭集那一行 references/（16）→（17）、加 pm-review.md；② Step 9（:90）整行换成「选样行 `- chunk <NN>@<12hex>: <实质结论>`——逐 chunk 锚，细则见 references/pm-review.md」，头部的 merged-sha 不再写；③ Step 10 :96「merged-sha 内容锚」→「逐 chunk 内容锚」；④ :97「pm-review 重生成」→「增量补读」。与 S46 第 4 点一字不差。封闭集 17 件 = references/ 目录实际 17 个文件，名字逐个对得上。字节：SKILL.md 19,944B（≤ 20,000B；执行记录说 19,944 ✓）、pm-review.md 2,775B（≤ 6,000B ✓）；sizes.test.mjs 4 / 4（A1）。
F-3 references/pm-review.md 逐句成立。① "锚 = 该 chunk 当前译文的 sha12，照抄 status.mjs --json 的 translationSha（与冷读台账同一个 sha、同一个来源）"：status.mjs :665 `s.translationSha = t.sha`；终检 G4 冷读台账比的是 `inv.translated[nn].sha`，R15 比的也是 `inv.translated[nn].sha`——三处同一个来源（scanWorkdir 的 t.sha）；D-3 已验五个运行上备具写的锚 = --json 的 translationSha。② "一个 chunk 可以多行、每行都带锚" ✓（anchors 数组）。③ 必备选样集 / "不足 10 字或以跳过起头不算" ✓（requiredSamples、G4 的 length < 10 与 PM_SKIPPED_START_RE）。④ 那张表四行与 R15 代码逐条对得上（缺锚 / 格式错 global、不存在 global、过期 scoped 点名 X ≠ Y、漏抽照旧 G4）。⑤ 增量补读六步与 R15 的 message「补读这个 chunk 与它的接缝后更新这一行」一致。⑥ "重入又没改动时红一次缺锚…不要只把 sha 换上去" 与 D42 一致。⑦ 两条局限如实。没有发现与代码不符或夸大的句子。
F-4 跟改的文案成立。final-gate.mjs --help 判据清单：「R15 pm-review 逐 chunk 内容锚不豁免（选样行 - chunk <NN>@<12hex>: <结论>，逐行比：缺锚 / 指向不存在的 chunk = global，锚过期 = scoped）」；半径文案两处（:842 摘要用的半径句、:909 REPORT 结论行）都是「回退 Step 6/7 + 接缝复查 + pm-review 增量补读」（grep 'pm-review 增量补读' 恰 2 处）。残留：`merged-sha` 只剩 pm-review-anchor.mjs（备具本身）、final-gate.mjs 的 4 处注释 / 常量名（都是"旧写法""不再比它"的说明）与 pm-review.md 的"头部不再写"；`pm-review 重生成` 只剩 final-gate.mjs :51 一句历史注释（"此前只有两档，登记类会被写成…"）。没有把旧写法当现行规则写的地方。
F-5 scripts/test/README.md 成立。F10 / FR2 / GR3 / TF5 四行与代码逐条对得上（F10 的四种情形与 scope、FR2 的"同一轮原样重派不记、人话写明（state.freezeRedispatch）、已 2/2 时也放行"、GR3 的"countRound = true 缺省、false 时只落 dispatch"、TF5 的"混用与分两条 import 也算"）；目录树第 11 行 pm-review-anchor.mjs 那一行属实（"不是 CLI，不在运行时封闭集里"——SKILL.md 的 scripts 封闭集 13 件没有它）；"布局要求"那一句属实（G 里真试）。`## TC-G 判据` 的 TG1–TG4 四行与 HANDOFF §5（:1819–1822）cmp 逐字节相同；"用例实际所在（2027-01-02）"那句与实际一致（TG1-1…6 在 status.test.mjs、TG2-1…9 在 final-gate.test.mjs、TG3-1 / TG3-2 在 status.test.mjs、TE7-10 改写在 handoff.test.mjs）。README 的 diff 里除这四行、目录树一行、布局一段、新加的 TC-G 段之外没有别的改动行——`## TC-F 判据` 与别的判据表没动。

下一项：G S47 守卫早退出口实跑 + S48 三处（含"只拷一个技能目录"真试）
【G】S47 与 S48
G-1 S47 成立。自己造工作目录（g-s47/mk.mjs：1 个 chunk 已过机械校验、待审 → 队列有 4 个审校单元；verify-results.json 的 mtime 设到将来 5 分钟），八份拷贝 old/new × guard/main × 人话/--json，`GUARD_RAM_MB=1 node <树>/scripts/status.mjs <目录> --verb dispatch`（main 用 GUARD_RAM_MB=99999）：
  守卫出口：退出码 old 4 / new 4；stderr 逐字节相同（130B，"❌ RAM 可用 1MB < 500MB——S3① 守卫拒绝派发…"）；--json 的 warnings：old 2 条（投影提示、内存告警），new 3 条（多出「S2⑤ 对账 WARN（§9 断档兜底）：verify-results.json mtime（…）晚于 events 末事件（…）」）；写出的 status.md：old ⚠ 行 2 条、new 3 条（第 11 行就是那条对账 WARN）；handoff/cold-start.md：new 也带上那一条；两边都不物化（staging 空）。顺序与 S47 一致（内存告警在前、对账 WARN 在后）。stderr 里没有"人话自检失配"。
  主路径（不触发守卫）：人话 stdout、--json、status.md、cold-start.md、stderr 在 old / new 两棵树上归一（去"推导时间"行、ISO 时间戳；路径不在输出里）后逐字节相同（2094 / 1796 / 2093 / 991B），staging 物化的 4 个文件同名。这一卡没改主路径的行为——与 D-1 五个运行的全同互相印证。
  （第一回造的目录 chunk 还在"待翻译"阶段，队列对 dispatch 是空的、守卫走不到——退出 0、无告警，两边一样；那是我的夹具问题，不是代码的。）
G-2 S48 成立，三处：
  ① 文案：`git diff` 里 verify-mech.mjs 只动两条 warns.push 的字串（+2 行注释），循环条件（blockDiff.extra / inlineDiff.extra）与 push 本身没动；新文案以「译文独有代码块（」「译文独有行内代码（」起头、都含「请人工确认」；D-4 已验 wsp 五个 chunk 的判定逐条相同。verify-mech.test.mjs 92 / 92（A1）。
  ② 纯函数 missingFenceImports 拿我自己的 16 个样例试（g-s48-imports.mjs / .txt）：别名导入（as）、无空格紧写、尾逗号、单引号无分号、两条 import 里一条路径写坏 → 判得对（写坏的那条算缺、其余不缺）；命名空间真用到 / 只在注释里 → 对。**判法的天花板（与改前同一级，不是回退）**：(a) 命名空间别名只出现在**字符串**里（`const s = "tb.FENCE_BACKTICK_RE tb.FENCE_TILDE_RE"`）→ 判"不缺"（正则 `\btb\.FENCE_*\b` 在字符串里也中；旧判法同样）；(b) 具名 import 的大括号里有行内注释（`{ FENCE_BACKTICK_RE /* 围栏 */, … }` 或行内 `// …`）→ 误红（`[^}]*` 把注释带进名字里；旧判法同样）；(c) 解构 `const { FENCE_… } = tb` 与动态 import → 判缺（两种判法都不认）。handoff.mjs 的真实写法是一条干净的具名 import，这些情形碰不到——记进"观察"，不要求修。
  ③ 布局那一句属实：只拷 yiyue31-xl-translator/ 一个目录（g-s48/solo/）跑 `node --test scripts/test/unit/verify-mech.test.mjs` → 整文件加载失败「Cannot find module '../../../../yiyue31-translator/scripts/verify-mechanical.js'」（# tests 1 / fail 1）；run.sh 头部与 README"怎么跑"的那句与实况一致。跨技能引用只有这一个测试文件有。

下一项：H 没有兼容分支（diff 逐处看）+ I 登记属实（提交表、文件清单、行数、数字）
【H】没有兼容分支 成立
  `git diff a2a1142 8547927 -- scripts/*.mjs SKILL.md`（j-diff-status-mjs.patch 167 行、j-diff-final-gate-mjs.patch 116 行、j-diff-verify-mech-mjs.patch 17 行、f-diff-skill.patch 31 行）的 + 行里 grep 兼容 / 旧版 / backward / legacy / 回放 / 旧格式 / 旧结构：0 处。逐处看：
  status.mjs：`dispatchEventsBatch(…, countRound = true)` 的缺省值是 S45 明文规定的（"缺省 true（= 现行行为）"），不是给旧调用方留的垫片——run() 四参全给，GR3 两条用例三参 / 四参各一；`eventUnitKey` 里 try/catch 把读不出 sha 的 detail 记 null 是健壮性（注释写明"宁多勿漏"），不是读旧格式。
  final-gate.mjs 的 `parsePmReview` 仍返回 mergedSha：我的判断——**不算兼容分支，但有一点点"放错地方"的味道**。它不参与任何判定（R15 不读它；grep scripts/ 里 `.mergedSha` 的读者只有 pm-review-anchor.mjs :42–44 验前提），终检对旧写法的判定是实打实地红「缺锚」（TG2-1、B 的红跑）。保留它的理由是"三条正则常量终检与备具共用、不留第二份"——成立。代价是运行时模块里有一个只给测试备具用的字段与一条只认旧写法的正则（PM_MERGED_SHA_LINE_RE）。可接受的现状；若要更干净，可把 PM_MERGED_SHA_LINE_RE 与 mergedSha 的读取挪进备具（旧写法本来就是备具一个人的事），终检只留 PM_SAMPLE_LINE_RE / PM_ANCHOR_RE——记进"观察"，不要求改。
  PM_SAMPLE_LINE_RE 里锚那一组可缺——是为了能认出"缺锚"的行并报 R15，不是兼容。
  pm-review-anchor.mjs 的定位没被破坏：SKILL.md 的 scripts 封闭集（13 件）没有它、全文不提它；references/ 不提它（grep 0 处）；scripts/*.mjs 里只有 final-gate.mjs 的两行**注释**提到它（不是 import）；`import` 它的只有 final-gate.test.mjs 与它自己；它的 CLI 段有 `process.argv[1] === 本文件` 的自我防护（被 import 时不会执行）。只在 scripts/test/README.md（开发期资产登记）出现——与 SKILL.md "另有 test/（开发期测试资产）"的口径一致。
  SKILL.md 四行改动里没有兼容措辞；verify-mech.mjs 只改字串。

【I】登记属实（逐条对 git 与我自己的实跑数字）
I-1 提交表 §0.1（:128–135）、对表（:213）、第 44 条（:208）、§4.9 四张卡的状态行（都是"做完（2026-01-02；主会话实现；执行记录见本卡末尾）"）——与 git 对：
    969ed4a：HANDOFF +15/−11、plan-TC-G.md 新 +144（"共 2 个" ✓）；03cdb62：HANDOFF +13/−10、plan +90/−59（"只动 plan 与本文" ✓）；
    fb3e34e：HANDOFF +141/−13、**plan-TC-G.md +1/−1**（把计划的状态行从"待用户裁定"改成"v1 定稿…已立卡"）——提交说明写"只动两个文档" ✓，但 HANDOFF §0.1 那一行写"只动本文"、§12 写"共 1 个）：本文"、对表写"只动本文"——**与 git 不符（实际 2 个文件）**，见"订正建议 1"；
    3cab7ba：HANDOFF +12/−10、status.mjs +20/−10、status.test.mjs **+54**/−0（提交说明写 +55——已知的那处，a1f67cb 的说明里已更正；HANDOFF 里没再写错）；
    a1f67cb：HANDOFF、test/README.md +2、run.sh +2、handoff.test.mjs +26/−11、verify-mech.mjs +4/−2 —— 与执行记录"verify-mech.mjs +4 / −2、handoff.test.mjs +26 / −11、run.sh +2、test/README.md +2"逐个相同 ✓；"只动四个文件加 HANDOFF" ✓；
    d1f15bf：HANDOFF、status.mjs +52/−5、test/README.md +2/−2、status.test.mjs +161/−0 —— 与执行记录"status.mjs +52 / −5、status.test.mjs +161、test/README.md +2 / −2"逐个相同 ✓；
    20bdd4b：8 个文件 = 7 + HANDOFF（SKILL.md +4/−4、pm-review.md 新 +41、final-gate.mjs +44/−14、status.mjs +1/−1、test/README.md +3/−2、pm-review-anchor.mjs 新 +142、final-gate.test.mjs +253/−32）——"只动七个文件（两个新建）加 HANDOFF" ✓；但 §12 那一条写"共 7 个"却列了 8 项（含"本文"），与相邻条目（TC-G-04"共 5 个"含本文）的数法不一致，见"订正建议 2"；
    9c0efbe：HANDOFF +11/−10、test/README.md +13/−0（"只动两个文档" ✓；607 / 607 ✓ 我 A1 实跑相同）；8547927：HANDOFF +1/−1（只动 §6 那一句 ✓）。
    **8547927 在 HANDOFF 里一处都没出现**（grep 0 处）：§0.1 的"批 G 四张卡做完 | 本文这一笔"、§12 末条"20bdd4b → 本文这一笔，共 2 个"、对表首项"本文这一笔；只动两个文档"——在 8547927 上读，"本文这一笔"指的就是 8547927，而 8547927 只动了本文一行。按本文自己的惯例（每笔把上一笔的自指换成哈希），这一笔漏了。见"订正建议 3"。
I-2 §6"批 G"（:1913–1925）：五行登记——GR3 两条（✓ 加一句断言、预期不变）、S2③ / TC1-6 / TC5-1 / TE4-4 预期不变（✓ status.test.mjs 0 行删除）、final-gate.test.mjs 明示改写（✓，行号有两处小出入见 A3）、README 四行（✓）、regression fixtures 不动（✓ diff 里没有；fixtures 里含 pm-review / merged-sha 的文件 0 个）。条数 591 → 607、+16 的构成 ✓（A2）。"夹具只动了 final-gate.test.mjs 的 pm-review 那一份" ✓（A3）。
I-3 §1.2 backlog：#17 记"用户 2027-01-02 裁定不做（D44）" ✓；#24 记"用户 2027-01-02 裁定做（D41）——已由 TC-G-04 改掉（S48 第 1 条）" ✓（文案确已改）；#26 记"裁定不做（D45）" ✓；#47 / #48 / #49 三条在册 ✓（分别对应 S4③/S4⑤/E5、S4①、S4④）。
I-4 第 43 / 44 条：数字（591 → 131 / 104 / 125 / 23 / 92 / 4）与我的实跑一致；"整套在 20bdd4b 的内容上实跑 607 / 607"——20bdd4b 之后只动文档，我在 8547927 上实跑 607 / 607 ✓。
I-5 执行记录里的自述数字逐个核：TC-G-03 125 / 125（✓ b03 上 125 条）、TG3-1 红在那条断言（✓）；TC-G-04 23 / 23、92 / 92、FAIL 210 / 238 / 263 / 244 / 111、WARN 3 条在 chunk 04（✓ D-4）；TC-G-01 131 / 131、红 6 条（✓）、三个变异（✓）；TC-G-02 104 / 104、红 79（✓）、五个变异（✓）、SKILL.md 19,944B / pm-review.md 2,775B（✓）、备具补 5 / 3 / 4 / 13 / 6（✓）。
I-6 WORKLOG.md：此时没有批 G 的条目（grep '批 G|TC-G' 0 处；最后一条是批 F）——按流程在评估记录入库时才加，确认，不算缺陷。
I-7 §8"算完的定义"第 2 点写"既有断言只有 §6 登记的被改写，没有被删的"——实际旧 R15 那一整条用例被换成 TG2-6（§6 登记为"明示改写"，A2 算"消失 1"）。登记是诚实的，但 §8 / §11 第 31 条的"没有被删的"宜加半句"（旧 R15 按 §6 换成 TG2-6）"。见"订正建议 4"。

【J】逐行读代码 + 自己想的边界
  status.mjs 的 diff 逐行读过（j-diff-status-mjs.patch）；边界在 j-scratch/（new/ 的拷贝 + zz-extra.test.mjs = status.test.mjs 原文 + 我加的三条，只跑 ZZ 起头的；输出 j-zz.tap，3 / 3 绿）与 f-/g- 的探针里试过：
  J-1 2/2 时一批里既有旧单元又有新单元（ZZ-1，两个 chunk 的夹具）：第 1 轮 chunk 01 ×4 → 记 1；chunk 02 修了 → 第 2 批 = chunk 01 ×4（旧）+ chunk 02 ×4（新），1/2 → 放行、记 2、不是重派；第 3 次整批原样（8 个都在上一批）→ 2/2 放行、不记、--json freezeRedispatch = {units: 8, round: 2}、人话「本轮 8 个单元都是第 2 轮已派过的…（已 2/2）」；chunk 02 再修 → 旧 + 新 → exit 3 + pending.md + 只落一条 suspend、不记轮。与 S45 / D43 一致。
  J-2 判出同一轮重派之后守卫拦下（ZZ-2）：toTwoRounds 后 GUARD_RAM_MB=1 → exit 4，--json 没有 freezeRedispatch、写出的 status.md 没有那句人话、事件不追加。✓（代码里 freezeRedispatch 的赋值在 RAM 守卫与水位两个 return 之后、真派出去之后。）
  J-3 lastFreezeBatch 的坏输入（ZZ-3）：units = 0 / −1 / 2.5 / "abc" / undefined / null / {} / NaN → null；"1"（字符串数字）→ Number 后认；没有 units 键 / 空流 → null；上一批里 detail 读不出 sha → 仍在上一批里、sha 记 null，与这次要派的有 sha 的单元不相等 → 照记（宁多勿漏，与注释一致）；sec 的 undefined 与 null 同身份；sha 大小写不归一（事件里的 sha 由脚本写入恒小写，无实际影响）。
  J-4 "记过一轮后重派子集、再派整批"的长序列：TG1-2 用纯函数钉了（顺序变 / 子集 / 整批 → 都不记），ZZ-1 用 CLI 走了一遍整批；只在更早一轮派过、不在**上一批**里的单元算新单元（只比上一批——S45 的字面口径，宁多勿漏）。
  J-5 队列里某个单元的译文文件不在：`unitText` 返回 null → `?? ""` → sha12("") = da39a3ee5e6b；派发事件 c4.sha 也是 `sha12(body ?? "")`，两处同口径，所以这种单元的重派也能被认出。实际走不到：译文没了 stage 会退回 translate、不进冻结窗队列。
  J-6 探针单元（kind "probe"）在冻结窗里的身份：run() 用 unitText(dir, 虚拟 nn, null) 算 sha → 文件不存在 → da39a3ee5e6b，而事件 c4.sha 是 sha12(探针文本) → 永远对不上 → 探针每次都算新单元。走得到的条件：冻结窗 + 没有变化节（fq 空）+ 带了 --probe-truth。改前每次派发都记轮，S45 没让它更糟、只是探针享受不到"重派不记"。记进"观察"。
  J-7 pm-review 一组（CRLF / 行首空格 / 锚大写 / "@sha : 结论" / 不补零 / 合规表里"- chunk"行 / 缺锚又指向不存在的 chunk）——见 F-1。备具一组（头部在第 15 行之后 / CRLF / 头部行上下不是空行）——见 D-3。TE7-10 的各种 import 写法——见 G-2。
  J-8 finishTail 抽出之后的主路径：顺序（mtime 对账 → 自检 → console.error 逐条 → 进 warnings → 渲染 → 写 status.md → 冷启动卡）与改前相同（diff 只是把那 8 行搬进函数）；五个运行（D-1）与 g-s47 主路径（G-1）的人话 / --json / status.md / cold-start / stderr 逐字节相同；自检失配时 console.error 的条数 = plainIssues 条数，与改前同一段代码。

下一项：汇总——应修 / 观察 / 订正建议 / 用掉的时间

【C 补】（13:15 续：09:05 之后跑完、还没写进报告的两条自加变异——以盘上 c-mut-g03-x1.tap（09:38:59）、c-mut-g04-x1.tap（09:39:06）与 mut-g03-x1/、mut-g04-x1/ 相对 mut-base 的 diff 为准）
  g03-x1（TC-G-03 自加）：早退分支里把 `finishTail(...)` 挪到 push 内存告警**之前**（顺序与 S47 相反）→ 131 条里恰红 GR1（「人话 ⚠ 行（state.warnings 同源双通道）」）、TG3-1（「写出的人话段与 --json 的 state 一致（自检为空）」）、TG3-2（「⚠ 行数 = warnings 条数」）——渲染发生在内存告警入 warnings 之前，写出的人话少一条、与 --json 失配。被抓住。
  g04-x1（TC-G-04 自加）：`matchAll` → `match`（只看第一条具名 import）→ 23 条里恰红 TE7-10，红在「判法样例「两个具名 import 分写」」。被抓住。
  至此卡面 (c) 点名的 12 条 + 我自加的 14 条（X1–X7、Y1 / Y2 / Y6、g03-x1、g04-x1）里，除 X3 / X6 / X7（身份的 nn / dim / sec 分量）外全部被恰好的用例抓住。
【J 补】J-2 的水位守卫变体（j-zz4.tap，ZZ-4 绿）：toTwoRounds 后 `GUARD_CTX_PCT=1 --verb dispatch --json` → exit 0（GR2：水位出口是干净退出点，不是 4）、落 session-end(ctx-watermark:1%)、派发事件仍是 8 条、freezeRounds 仍 2、--json 没有 freezeRedispatch、写出的 status.md 没有那句人话。两个守卫出口都不会留下"不占冻结窗补审轮"的空话。（我前两回把期望写成 exit 4 / warnings 里有水位条 / staging 为空——是我写错：水位出口 exit 0、不 push 告警而是设 opts.guard、上一轮物化的 staging 文件不会清；改对后绿。）

====================================
【汇总】
一、应修（与卡面、规格、登记不符的实质问题）：**0 条**。
   四张卡的评估标准逐项有我自己的实跑证据且全部成立：整套 607 / 607（A1）；591 → 607 的对账与登记相同、消失的只有登记过的旧 R15（A2）；既有断言只改了登记的位置（A3）；红名单与卡面 (a) 逐条相同（B）；卡面点名的 12 条变异全部恰红在卡面说的那一条断言（C）；五个已交付运行 status 新旧逐字节相同、终检补锚后全段逐字节相同、verify-mech 只有文案不同（D）；wsp 真实事件流喂纯函数与卡面一致、夹具忠实（E）；S46 的格式 / 判法 / 文档逐句对得上（F）；S47 / S48 属实（G）；没有兼容分支（H）；登记的数字属实（I）；边界情形逐个试过（J）。

二、观察（不要求修；按要紧程度排）
  1. **TC-G-01 身份四元组只有 sha 一分被钉住**（C：X3 去 dim、X6 去 sec、X7 去 nn 都 131 / 131 全绿）。代码对（unitKey 四元组逐行读过），是用例的空档——建议 TG1-2 / TG1-3 各补一句：同一 sha、换一个 dim（或 sec、nn）的单元算新单元（例如 `newFreezeUnits(THROUGH_FIRST, [{ ...WSP_SECOND[1], dim: "readability" }])` 长度为 1）。
  2. 探针单元在冻结窗里永远算新单元（J-6）：run() 给它算身份 sha 用的是 unitText(虚拟 nn) → 文件不存在 → da39a3ee5e6b，事件里 c4.sha 却是 sha12(探针文本)。走得到的条件窄（冻结窗 + 无变化节 + 带 --probe-truth）；改前每次派发都记轮，S45 没让它更糟。
  3. parsePmReview 不认的写法（F-1）：缩进的选样行、`@` 后带空格、锚没紧贴编号（`- chunk 03 @sha:`）→ 整行不算选样行，终检走 G4「选样缺 chunk NN」而不是 R15「缺锚」——报错指向略偏，但旧版同样不认；合规表里以"- chunk"起头的行会被当选样行（旧版同）。若想更友好，PM_SAMPLE_LINE_RE 可放宽行首空白、或让 G4 的"选样缺"文案提一句"选样行须顶格以 - chunk 起头"。
  4. pm-review-anchor.mjs 对已补过锚的文件再跑 → exit 1「前提不成立：头部没有 merged-sha 行（不是旧写法，或已经补过锚）」而不是 exit 0「没有要改的」（D-2；TG2-9 钉的就是 exit 1）。与 D42 的"任一前提不成立不写、非零退出"一致；只是给人重跑时exit 1 看着像出错。可不改。
  5. missingFenceImports 的天花板（G-2 ②）：命名空间别名只出现在字符串里 → 判"不缺"（假阴性）；具名 import 大括号里有行内注释 → 误红；解构 / 动态 import 不认。三种旧判法同样；handoff.mjs 的真实写法碰不到。
  6. final-gate.mjs 的 parsePmReview 仍返回 mergedSha、PM_MERGED_SHA_LINE_RE 住在运行时模块里——只给测试备具验前提用，不参与判定（H）。可接受；若要更干净可把这两样挪进备具。
  7. TC-G-04 卡面 (a)"混用写法在新判法下不缺、改前红"是样例级的，不是测试文件级的（新测试文件放到改前代码上 23 / 23 全绿，B）。执行记录没把它说成测试文件红，诚实；以后立卡时 (a) 宜写明"样例级"。
  8. 备具的前提 ②（合并稿 = 译文按序拼接）意味着交付后手改过译文的运行没法用它补锚——D42 的本意（宁可红一次、让人照规程补读），只是提醒重入这类运行的人。
  9. 我自己加的 14 条变异里，"按时间戳取上一批"（M3）的红名单随具体写法略有出入（我的写法：TG1-2 / TG1-3 / TG1-6，与执行记录相同）；"只比必抽行"（N3）第一回我用 .includes 写坏导致整文件炸——那是我的错，不计。

三、订正建议（措辞、数字、登记上的小错；随评估记录那一笔一起改）
  1. HANDOFF §0.1 第 130 行（fb3e34e）"只动本文"、§12 第 2321 行"批 G 立卡改了哪些文件（… 共 1 个）：本文"、对表（第 213 行）"批 G 立卡（… 只动本文…）"——实际是 2 个文件（plan-TC-G.md 的状态行 +1 / −1；那笔提交说明自己写的"只动两个文档"是对的）。改成"只动两个文档：本文与计划的状态行"。
  2. HANDOFF §12 同一行里"TC-G-02 改了哪些文件（… 共 7 个）"后面列了 8 项（含"本文"）——与相邻条目"TC-G-04 … 共 5 个"（含本文）的数法不一致。改成"共 8 个"。
  3. 8547927 在 HANDOFF 里没登记（grep 0 处）：§0.1"批 G 四张卡做完 | 本文这一笔"、§12 末条"20bdd4b → 本文这一笔，共 2 个"、对表首项"本文这一笔；只动两个文档"在 8547927 上读都指向 HEAD，而 HEAD 只动了本文 §6 一句。评估记录入库时把这三处"本文这一笔"换成 `9c0efbe`，并给 8547927 加一行（"只动本文 §6 的条数与夹具那一句"）。
  4. §8 第 2 点与 §11 第 31 条"既有断言只有登记的被改写，没有被删的"——旧 R15 那一整条用例确实没了（换成 TG2-6，§6 登记为"明示改写"）。加半句"（旧 R15 按 §6 换成 TG2-6）"。
  5. §6 第三行夹具的行号":268 / :283 / :300"：:268（`const mergedSha = mr.mergedSha;`）与 :300（`return { …, mergedSha, … }`）批 G 没改、新树里仍在；真正改的是 :283（删）与 :287（选样行加锚，没被点名）。另把 G4 漏抽那条的正则、TD4 / TE7-3 / TE7-9 的字面改动补进 §6 第三行（执行记录里有、§6 里没有）。
  6. （已知）3cab7ba 提交说明里 status.test.mjs "+55" 实为 +54——a1f67cb 的说明已更正，HANDOFF 里没写错，不必再动。

四、用掉的时间与没做完的项
  07:58:26 开工，09:39 被用量上限打断（最后一份原始输出 c-mut-g04-x1.tap 09:39:06），13:14 续做，13:2x 收尾：实际工作约 1 小时 55 分（含打断前 1 小时 41 分）。
  A–J 十项全部做完，没有未完成的项；打断时只有两条自加变异（g03-x1、g04-x1）的结果在盘上没写进报告，已按盘上的 TAP 与 diff 补写（见【C 补】）。
  refined-stock `git status --porcelain`：跑前 0 行（07:58）、中途 0 行（D 做完时）、跑后 0 行（13:15 续做时再核）。技能仓库 porcelain 0 行（HEAD = 8547927 没动）。没有写 .md 文件；所有实跑与原始输出都在 /tmp/tcg-01/eval/ 下（子目录：new/ old/ b01–b03/ red01–red04/ mut-*/ j-scratch/ runs-old/ runs-new/ runs-orig/ d-status/ d-gate/ d-vm/ d-anchor/ f-gate/ g-s47/ g-s48/ names-old/ names-new/ muttools/；原始输出 a1-run-new.txt、b-*.tap、c-mut-*.tap、d-*、e-wsp-check.txt、f-parse-check.txt、g-s48-imports.txt、j-zz.tap、j-zz4.tap）。

下一项：（无）

====================================================================
（以下是任务书原样）
====================================================================

批 G 整批评估——任务书（2027-01-02）
====================================

你是独立评估者。对象：yiyue31-xl-translator 技能的"术语一致性改进批 G"（四张卡：TC-G-01 至 TC-G-04；小批）。
这一批四张卡都由主会话自己实现、没有逐卡评估——你是唯一的一双外部眼睛。任务书只给材料与清单，不给结论；"附"里执行记录中的数字是主会话的自述，
不是事实——每一项都要有你自己跑出来的证据。你不改仓库、不提交；产出是一份纯文本报告。请用中文写。

一、硬规矩
1. 仓库只读。仓库根：/home/claude/skills/yiyue31-skills（技能在它下面的 yiyue31-xl-translator/，分支 master）。评估对象是提交 8547927（HEAD；先 git log 确认）。
   不要在这个仓库里跑任何会写文件的东西。要跑代码就把树拷出来，全部放在 /tmp/tcg-01/eval/ 下（自己建子目录）。拷贝要用"pathspec"写法，并且两个技能都要拷——
   verify-mech.test.mjs 在模块顶层引用兄弟技能，只拷一个目录时那个文件整个加载失败：
     cd /home/claude/skills/yiyue31-skills && mkdir -p /tmp/tcg-01/eval/new && git archive 8547927 ./yiyue31-xl-translator ./yiyue31-translator | tar -x -C /tmp/tcg-01/eval/new
   （改前的树同理。注意 `git archive <rev>:./路径` 是空档案，不能用。）
2. refined-stock 只读。五个已交付运行在 /home/claude/project/refined-stock/xl-translator/ 下，短名与目录：
     sdlc = AI-Native-SDLC-playbook-r2    com = commerce-agents-anatomy    cct = how-the-claude-code-team-does-code-review
     soai = State-of-AI-Report-2026       wsp = weight-space-programming
   绝不在那个目录里跑任何会写文件的命令（status、final-gate、verify-mech、测试备具都会往运行目录里写东西）。先 cp -a 到 /tmp/tcg-01/eval/ 下再跑；
   跑前、跑后各看一次 git -C /home/claude/project/refined-stock status --porcelain，两次都应当是 0 行——把两次的实际行数写进报告。
3. 测试严格串行：一次只跑一个 `node --test <一个文件>` 或一个 CLI；不要同时开多个 node 进程，也不要并行派 subagent（本机内存很小）。
4. 不写 .md 文件。报告与检查点都是纯文本，放在 /tmp/tcg-01/eval/ 下。
5. 边做边写：每做完一项就把这一项的结论与证据追加进 /tmp/tcg-01/eval/report.txt，并在文件末尾留一行"下一项：…"；全部写完之后把末行改成"下一项：（无）"，
   再做最后的自查。（用量上限随时可能打断你——打断后你上一条回复会丢，只有盘上的东西算数。）
6. 看很长的文件（docs/term-consistency/HANDOFF.md 有很多几千字的行）时按行号取、用 cut 或 fold 限定宽度，别整行整行地打印。
7. 发现与这批卡无关的既有问题，单列在"观察"里，不混进这批的结论。

二、材料
- 交接文档：yiyue31-xl-translator/docs/term-consistency/HANDOFF.md（8547927）。相关位置：§0.1 提交表（批 G 各行）与第 43 / 44 条、§2 的 D41–D45、§3 的 S45–S48、§4.9 的卡面与执行记录、
  §5 的 TG1–TG4、§6"批 G"、§7、§8、§11 第 31 条、§1.2 的 backlog #17 / #24 / #26 / #47–#49。关键几段逐字附在本任务书末尾（"附"），行号是 8547927 上的。
- 计划：yiyue31-xl-translator/docs/term-consistency/plan-TC-G.md（v1；§2 取证、§6 基线影响、§7 的 D41–D45、§8 三角色评审记录）。
- 改前的树（开工基线）：a2a1142（tag yiyue31-xl-translator/v0.8.1 所在的提交，591 条）。批 G 的提交：
    03cdb62 计划 v1 ／ fb3e34e 立卡 ／ 3cab7ba TC-G-03 ／ a1f67cb TC-G-04 ／ d1f15bf TC-G-01 ／ 20bdd4b TC-G-02 ／ 9c0efbe 四张卡做完的状态 ／ 8547927（§6 一句话的订正；= HEAD）
  每张卡"改前的代码"= 它自己那一笔的上一笔：TC-G-03 看 fb3e34e，TC-G-04 看 3cab7ba，TC-G-01 看 a1f67cb，TC-G-02 看 d1f15bf。
- 主会话自己的工作材料在本机 /tmp/tcg-01/（预演拷贝 new/、变异拷贝 mut*/、五个运行的对拍 runs/ 与脚本 r5/、整套的原始输出 full-1.txt 等；易失）。
  你可以拿来看做法，但结论必须来自你自己实跑的输出；不要往 /tmp/tcg-01/eval/ 之外的子目录里写东西。

三、清单（HANDOFF §11 第 31 条的展开；每项都要有你自己跑出来的证据）
A. 整套与基线对账
   A1 在 8547927 的拷贝上自跑 `bash scripts/test/run.sh`（在拷贝出的 yiyue31-xl-translator/ 下；它逐文件串行跑 15 个文件）：退出码、总条数、每个文件的条数。
   A2 基线对账 591 → 实际条数：分别在 a2a1142 与 8547927 的拷贝上取得全部用例名（例如逐文件 `node --test --test-reporter=tap <文件>` 取 ok / not ok 行），
      按名字集合比较：新增哪些、消失哪些（改名的算"消失 + 新增"，逐条列）、其余是否同名。
   A3 既有断言是否只改了登记过的那些：`git diff a2a1142 8547927 -- yiyue31-xl-translator/scripts/test/` 里被修改或删除的既有断言行有哪些，
      是否都在 HANDOFF §6"批 G"登记的位置里；夹具改了什么（final-gate.test.mjs 的 pm-review 夹具是整份换成了新写法——核一下它有没有顺带改别的东西）。
B. 四张卡的 (a)：红名单
   把各卡的新测试文件（8547927 上的版本）放进"那张卡改前的代码"的拷贝里，逐文件跑：恰好红的是哪些用例？与卡面 (a) 逐条对。
   TC-G-01 与 TC-G-02 的新测试文件 import 了改前代码里没有的导出，放到改前的树上会整文件加载失败——执行记录里说主会话给改前的拷贝补了
   "等价于旧行为的桩"之后才得到逐条的红名单。请你判断这个做法是否站得住（桩有没有偷偷改变改前的判定），并自己复现。
C. (c)：变异
   按每张卡卡面 (c) 的文字自己构造变异（在 /tmp/tcg-01/eval/ 下的一份 8547927 拷贝上改），每条变异跑它点名的测试文件，记下红的用例名与红在哪条断言；
   与卡面 (c)、执行记录里说的对。另外每个"改前必须红"的用例，你自己想一条它没覆盖的改法去试（例如 S45 里"有新单元且已 2 轮才拒"的改序）。
D. 五个已交付运行的新旧对拍（旧树 a2a1142 跑一份、新树 8547927 跑一份，各一份 /tmp 拷贝）
   - `node <树>/scripts/status.mjs <运行>`：人话输出（去掉带"推导时间"的那一行）、`--json`、退出码、stderr；
   - 终检：旧树直接跑 `node <树>/scripts/final-gate.mjs <运行>`；新树先用测试备具 `node <新树>/scripts/test/pm-review-anchor.mjs <拷贝>`（先干跑看它说要改什么）
     再加 --apply，然后跑终检。比较 stdout、stderr、跑完后的 REPORT.md 全段、退出码。把归一的办法写出来，归一后新旧是否逐字节相同。
   - 备具本身：对五个运行两个前提是否都成立（不成立时它应当不写、非零退出）；在 /tmp 之外的目录上它是否拒绝；行上已有合法锚的行是否原样留着；
     它写出来的锚是不是等于 `status.mjs --json` 里该 chunk 的 translationSha。
   - verify-mech（TC-G-04）：在 wsp 的 /tmp 拷贝上逐 chunk 新旧各跑一遍 `--json`，比较逐条判定（退出码、FAIL 条目、WARN 条目）——是否只有文案行不同。
E. S45 的纯函数拿真实数据复核
   从 wsp 的 events.jsonl（拷贝）里取第 188–214 行（两批各 12 个单元、两条 freeze-round），喂给 status.mjs 导出的 lastFreezeBatch / newFreezeUnits：
   第一批与原样重派是否如卡面所说；同一批跨毫秒（.095 / .096、.347 / .348）时"按时间戳取同批"会怎样。再核 status.test.mjs 里的夹具 WSP_EXCERPT
   是不是这段真实事件流的忠实节选（t / ev / nn / dim / sec / sha 逐项对）。
F. S46：格式、判法与文档逐句对代码
   - `parsePmReview` 与终检 R15：选样行的格式、每一条规则（缺锚 / 格式错 / 指向不存在的 chunk / 锚过期 / 漏抽）的 scope 与退出码，同一 chunk 多行是否逐行比，
     锚是否不参与"实质结论 / SKIPPED"的判定，samples[nn] 的形状是否真的没变。
   - SKILL.md 动了哪几行（`git diff a2a1142 8547927 -- yiyue31-xl-translator/SKILL.md`）：Step 9 那一行、Step 10 的两行、封闭集那一行——与 S46 说的是否一致，
     封闭集的件数与 references/ 目录里的实际件数是否相同；字节门。
   - references/pm-review.md 逐句对代码与对 SKILL.md：锚从哪里抄、终检怎么判（那张表）、增量补读六步、两条局限——有没有哪一句与代码不符或夸大。
   - final-gate.mjs 的 --help 判据清单、半径文案（两处）跟没跟改；仓库里（scripts/、SKILL.md、references/）还有没有地方把旧写法（merged-sha、pm-review 重生成）当现行规则写。
   - scripts/test/README.md：F10 / FR2 / GR3 / TF5 四行与新加的"布局要求"、目录树那一行是否属实；`## TC-G 判据` 的 TG1–TG4 四行是否与 HANDOFF §5 逐字相同；
     "用例实际所在"那句对不对；`## TC-F 判据` 与别的判据表有没有被动。
G. S47 与 S48
   - S47：自己在一份 /tmp 的工作目录上造出"内存守卫拒绝派发 + 审计集里一个文件的 mtime 在将来"，跑 `status.mjs <目录> --verb dispatch`（子进程注入 GUARD_RAM_MB=1），
     看写出的 status.md 与 --json：mtime 对账那一行在不在；主路径（不触发守卫）的输出与改前是否一致。
   - S48 三处：verify-mech 的两条文案（判定有没有被顺带改掉）；TE7-10 的纯函数 missingFenceImports 拿你自己的样例试（别名导入、两个 import 里一个写坏、
     命名空间别名只出现在字符串里……）；run.sh 头部与 README"怎么跑"的那一句是否属实（可以真试：只拷一个技能目录去跑 verify-mech.test.mjs）。
H. 没有兼容分支
   `git diff a2a1142 8547927 -- yiyue31-xl-translator/scripts/*.mjs yiyue31-xl-translator/SKILL.md` 里有没有为旧结构 / 旧版本留的兼容分支、披露规则或回放模式。
   特别看两处并给出你的判断：parsePmReview 仍然返回 mergedSha（执行记录说它只给测试备具验前提用）；pm-review-anchor.mjs 这个"测试备具"的定位（不算 CLI、
   不在运行时封闭集里、只对 /tmp 拷贝跑）有没有被 SKILL.md 或别的运行时文档破坏。
I. 登记属实
   HANDOFF §0.1 提交表（批 G 各行）、第 43 / 44 条、§4.9 的状态行与执行记录、§6"批 G"、§1.2 的 #17 / #24 / #26 / #47–#49、§12 的改动清单，逐条对 git
   （提交哈希、每个提交动了哪些文件、增删行数）与你自己的实跑数字（各测试文件的条数、红跑的红名单、变异、五个运行上备具补了几条、SKILL.md 与 pm-review.md 的字节数）。
   各笔提交说明里的数字与说法也核（已知一处：3cab7ba 的说明把 status.test.mjs 写成 +55，实际 +54——a1f67cb 的说明里已更正；除此之外还有没有）。
   （docs/WORKLOG.md 此时还没有批 G 的条目——按流程它在评估记录入库时才加；确认这一点并写进报告，不算缺陷。）
J. 逐行读代码
   `git diff a2a1142 8547927 -- yiyue31-xl-translator/scripts/` 的每一处改动逐行读，自己想边界情形去试（在 /tmp 的拷贝上）。例如：
   冻结窗——队列里某个单元的译文文件不在时 sha 怎么算；freeze-round 的 units 不是正整数；上一批里混进非 dispatch 事件；"记过一轮后重派子集、再派整批"的长序列；
   2/2 时一批里既有旧单元又有新单元；判出"同一轮重派"之后内存守卫或水位让这一轮没派出去——人话里不该出现那句"不占冻结窗补审轮"；
   pm-review——CRLF 文件、行首有空格的选样行、锚写成大写、"@sha : 结论"中间带空格、`- chunk 3@…` 不补零、步骤合规表里也有以"- chunk"起头的行；
   选样行同时缺锚又指向不存在的 chunk 时报哪一条；备具——头部那一行在第 15 行之后、CRLF 文件、头部行上下不是空行；TE7-10 的纯函数对各种 import 写法；
   finishTail 抽出之后主路径的行为（顺序、console.error 的条数、warnings）是否与改前逐字节相同。

四、报告（/tmp/tcg-01/eval/report.txt，纯文本，中文）
第一行：结论——"通过" / "有条件通过" / "不通过"，一句话理由。
然后 A–J 每项：这一项的结论（成立 / 不成立 / 部分成立）、你跑的命令、关键输出与数字、原始输出存在哪个文件。
再后："应修"（每条：位置、问题、建议改法——只列与卡面、规格、登记不符的实质问题）；"观察"（不要求修）；"订正建议"（措辞、数字、登记上的小错）。
最后：你用掉的时间与有没有没做完的项（没做完的明说）。
最终回复只要三样：结论一行、应修几条、报告路径。其余都在报告里。

====================================
附：HANDOFF（8547927）逐字摘录
====================================

【附 1】§2 的 D41–D45】（HANDOFF 第 505–509 行）
| D41 | （批 G 规划，2027-01-01；用户 2027-01-02 对五件回"按建议执行"）范围：做四张卡（小批）——TC-G-01 冻结窗里原样重派不记轮、TC-G-02 pm-review 逐 chunk 锚与增量补读（原提案 S4②）、TC-G-03 内存守卫早退出口补两项（R1 的 E8）、TC-G-04 三处小项；候选 14 条里另 6 条不做（`plan-TC-G.md` §1） | 用户同意主会话的建议 |
| D42 | 已交付五个运行的 pm-review 都是旧写法（只有 merged-sha、行上无锚），S46 不留兼容 | 选 A：一条一次性的**测试备具**（不算 CLI、只对 /tmp 拷贝跑）给旧写法补锚——头部的 merged-sha 等于当前 merged-draft、且 merged-draft 的文本等于当前译文按序拼接，两个前提都成立才写；真实的已交付运行不迁，重入又没改动时红一次"缺锚"，主 agent 照增量规程给必抽的几行补锚 |
| D43 | 冻结窗补审轮的记法：只有含"上一个已记轮的冻结批之外的单元（身份带正文 sha）"的派发才记一轮；同一轮重派不记、2/2 时放行 | 用户同意；代价写明——2/2 时原样重派会真的再派一批审校者（消耗配额），不再被拦下 |
| D44 | backlog #17（派发时 `materialize` 先清空 staging，在途的单元文件被同名新文件盖掉） | 不做：只出过一起、审校者按报告头的 sha 自纠；真要治是把单元文件改成按身份命名、只清"报告已到"的文件，动的面大，另立卡 |
| D45 | 原提案 S4③（预算公告 ×2.5 档）、S4⑤（配额窗 runbook）、R1 的 E5、backlog #26（`--max-annotations` 改名） | 不做、销账：出处的分析稿已不在仓库，五个运行量不到需求（backlog #47） |

【附 2】§3 的 S45–S48】（HANDOFF 第 1056–1098 行）
### S45 冻结窗补审轮按"新单元"记（TC-G-01；`scripts/status.mjs`、`scripts/test/unit/status.test.mjs`）

- 现状：冻结窗内每次 `dispatch` 都追加一条 `freeze-round` 事件（`dispatchEventsBatch`），轮数 = 事件条数（`deriveCounters`），项目级硬门 ≤2，硬门在物化之前判（:1421）。
- 改法：冻结窗内这次要派的单元里，有"上一个已记轮的冻结批"之外的单元时，才追加 `freeze-round`——同一轮的重派（手滑多点了一次、审校者中止后的原样重派）是同一轮。
  - **单元的身份** = `(nn, dim, sec, sha)`：sha 是单元正文的 sha12（派发事件 `detail` 里 c4 的 sha）。带上 sha，同一处修了再派就算新的一轮。这次要派的单元的 sha 在物化之前用 `unitText` 算——硬门的判定仍在物化之前。
  - **上一个已记轮的冻结批** = 事件流里最后一条 `freeze-round` 之前、紧邻的那 `units` 条 `dispatch` 事件（`freeze-round` 自带 `units`）。**按位置取，不看时间戳**——`appendEvents` 给每条事件各取一次毫秒时间，同一批会跨毫秒（wsp 两批都跨了）。紧邻的 `dispatch` 不足 `units` 条（流被改写、用例里预放的裸事件）→ 当作没有上一批，照记一轮。
  - **硬门改序**：先判这次有没有新单元；只有"有新单元且已 ≥2 轮"才拒（exit 3 + pending，照旧）。同一轮重派在 2/2 时放行。
  - 不记轮时人话与 `--json` 都写明：「本轮 N 个单元都是第 k 轮已派过的——同一轮重派，不占冻结窗补审轮（已 k/2）」。载体是 `state` 上的一个字段（不是 warnings——这不是告警）。
  - `dispatchEventsBatch` 加第 4 个入参（有没有新单元），缺省 true（= 现行行为）。
- 实话：改后原样重派不再被硬门拦，拦的只剩预算（只在传 `--budget` 时有、每会话归零、exit 0）与上下文水位两个软出口。
- 为什么：硬门防的是"冻结窗里同一处一轮又一轮地补审"这种空转，不是防"同一批原样重派"。wsp 那次是手滑重派，却要用户裁决、再手工补做。
- 动的既有判据：README 的 FR2、GR3 ENG-1——见 §6。

### S46 pm-review 逐 chunk 锚与增量补读（TC-G-02；原提案 S4②；`scripts/final-gate.mjs`、`SKILL.md`、新文件 `references/pm-review.md`、`scripts/test/unit/final-gate.test.mjs`）

- 现状：pm-review 头部一行 `merged-sha: <12hex>`，不等于当前 merged-draft 就整份作废（R15「旧稿结论不得携入终检」）；选样行 `- chunk <NN>: <实质结论>` 不带锚；Step 10 写"scoped chunk 回退 Step 6/7 + 接缝复查 + pm-review 重生成"。
- 改法：
  1. 选样行带锚：`- chunk <NN>@<12hex>: <实质结论>`。锚 = 该 chunk 当前译文的 sha12，**照抄 `status.mjs --json` 的 `chunks[].translationSha`**（与冷读台账是同一个 sha、同一个来源），禁手算。
  2. 头部的 `merged-sha` 行取消：merged-draft 是收录的 chunk 按序拼接、零改写（M1 / M7），逐 chunk 的锚已经覆盖它，不留第二份。
  3. R15 改成**逐行**判——每条选样行都查，不限必抽 chunk（只查必抽行的话，非必抽行带着过期的旧结论就溜过去了）：
     - 没有选样行 → 照旧按漏抽 FAIL（G4 的口径不变）。
     - 行上没有锚、或锚不是 12 位十六进制 → FAIL「选样行缺锚 / 锚格式错」，scope 是 global（格式不合规，沿用旧"缺 merged-sha 锚"的半径，exit 4）。
     - 锚不等于该 chunk 当前译文的 sha → FAIL「chunk NN 的 pm-review 结论是旧稿的（行上 X ≠ 当前 Y）——补读这个 chunk 与它的接缝后更新这一行」，scope 是该 chunk（exit 3）。
     - 选样行指向不存在的 chunk → FAIL，scope 是 global。
     - 同一个 chunk 有多行时逐行比（`parsePmReview` 多返回一个 `anchors[nn]` 数组，缺锚记 null；`samples[nn]` 的形状不变）。锚不参与"实质结论 / SKIPPED"的判定（解析时剥掉）。
  4. 增量补读的规程写进新文件 `references/pm-review.md`（≤ 6,000B）：怎么列锚过期的 chunk（照终检 R15 的逐 chunk 点名）、只补读它们与两侧的接缝、结论写进变更 chunk 的那一行、锚照抄 `--json`、合规表不动。`SKILL.md` 只动三行（:90 格式与指针、:96「merged-sha 内容锚」→「逐 chunk 内容锚」、:97「重生成」→「增量补读」）与封闭集那一行加一项。
  5. 跟改的文案：`final-gate.mjs` 的 --help 判据清单（:974）与半径文案（:813「pm-review 重生成」→「增量补读」）；`scripts/test/README.md` 的 F10。
- 字节（SKILL.md 现 19,927B，硬门 20,000B）：:90 由 108B 换成 107B、:96 −2B、:97 +3B、封闭集 +15B，净 +15B → 19,942B；以 sizes 实测为准，超了先砍 :90 括号里的「——逐 chunk 锚」。
- 为什么：sdlc 一个词级修复、soai 六个单元的 delta 补审，都让整份 pm-review 重写。没变的 chunk 的结论本来就有效。
- 局限（写进 `pm-review.md`）："换锚不补读"机械上防不住——sha 只是字串；接缝结论只锚在写它的那一行上，相邻 chunk 变了而这一行没重写时查不出。这与旧的 merged-sha、冷读台账是同一信任级，不是退步。
- 不留兼容：旧写法在新终检下红"缺锚"。五个已交付运行的 pm-review 都是旧写法——怎么办见 D42。

### S47 内存守卫的早退出口补两项（TC-G-03；`scripts/status.mjs`、`scripts/test/unit/status.test.mjs`）

- 把主路径的尾巴（mtime 对账 → 人话自检 → 失配上 stderr 与 warnings → 渲染）收成一个助手，早退分支与主路径都调它。早退分支里它在**渲染之前**调——放在 push 内存告警之后、写冷启动卡之前；否则告警只进 `--json`，写出的 `status.md` 与冷启动卡里没有，与"人话同源可见"矛盾。
- 退出码仍是 4；自检失配不改退出码（与主路径一致）。
- 为什么：那个出口写出来的 `status.md` 现在缺这两段——守卫恰恰在机器吃紧时触发，这时更该看到"哪些文件比它的上游新"。

### S48 三处小项（TC-G-04；只动文案、测试与说明）

1. `scripts/verify-mech.mjs` :543–544 两条告警改成中性措辞：「译文独有代码块（原文没有对应的块——译者补的围栏，或原文被拉平时丢了；请人工确认）」，行内代码同理。新文案仍以「译文独有代码块（」起头、仍含「请人工确认」。不改判定，不加用例钉字面。
2. TE7-10 的导入判法抽成测试里的纯函数（输入源码文本，返回缺哪几条）：**逐条**围栏常量判——在任一条具名导入里（`matchAll` 收全，两条分写在两个 import 里也算），或以 `<命名空间别名>.FENCE_*` 的形式在代码里用到。拿样例钉住：只具名 / 只命名空间并使用 / 混用 / 两个具名 import 分写 → 不缺；有命名空间但没用上 / 没有 import / 只导入一条 → 缺。用例名加"混用也算"。
3. `run.sh` 头部注释与 `scripts/test/README.md` 的"怎么跑"各加一句：整套要在 monorepo 根的布局下跑（`yiyue31-xl-translator/` 的上一级得有兄弟技能 `yiyue31-translator/`——`verify-mech.test.mjs` 在模块顶层引它，单拷一个目录时整个文件加载失败）。

【附 3】§4.9 批 G 的卡（含执行记录——其中的数字是主会话的自述）】（HANDOFF 第 1680–1729 行）
### 4.9 批 G 的卡（TC-G-01 至 TC-G-04，2027-01-02 立卡；四张都做完：TC-G-03、TC-G-04、TC-G-01、TC-G-02）

规格 S45–S48 在 §3，判据 TG1–TG4 在 §5，基线影响在 §6，裁定 D41–D45 在 §2；计划与三角色评审记录在 `plan-TC-G.md`。这一批由主会话实现（照批 F 的做法：先在开发拷贝上预演、逐条变异，再逐卡落进仓库，一卡一笔提交），收尾一张整批评估（§11 第 31 条）。

**TC-G-01 冻结窗里原样重派不记轮**
- 状态: 做完（2027-01-02；主会话实现；执行记录见本卡末尾）
- 规格: S45；记轮口径见 D43
- 任务产出: `scripts/status.mjs`（取上一个冻结批与判新单元的纯函数；`dispatchEventsBatch` 第 4 参；硬门改序；`state` 上的字段与人话那一句）；`scripts/test/unit/status.test.mjs` 加十条左右（含一段 wsp 真实事件流的节选做夹具）。
- 评估标准:
  - (a) 改前必须红：同一批在冻结窗里连派两次，事件流里 `freeze-round` 恰 1 条（改前 2 条），人话那句在场。
  - (b) 边界：顺序变了集合没变 → 不记；记过一轮后重派子集、再派整批 → 都不记；第一批冻结派发之前事件流里已有非冻结的派发 → 照记；同一处修了（sha 变）再派 → 记；预放的裸 `freeze-round` 前面没有 `dispatch` → 当没有上一批，照记；硬门 2/2 时原样重派放行（不 exit 3）、有新单元仍 exit 3。
  - (c) 真实数据：wsp 的 `events.jsonl` 节选喂纯函数——第一批与其后的重派 → 不记；只喂到第一批之前再加第一批 → 记。
  - (d) 变异：恢复成每次都记 → 恰红 (a)；身份去掉 sha → 恰红"修了再派"；按时间戳取上一批 → 恰红 (c)。
  - (e) 五个已交付运行的 `/tmp` 拷贝上 `status` 的人话与 `--json` 新旧逐字节相同（新分支只在 `--verb dispatch` 的冻结窗里走到，这五个运行只跑视图）。
- 评估方法: 主会话在开发拷贝上预演（红跑、变异、五个运行的对拍）再落进仓库；留给整批评估复核（§11 第 31 条）。
- 执行记录（2027-01-02，主会话）: ① 改动（`scripts/status.mjs`）：`dispatchEventsBatch` 加第 4 个入参 `countRound`（缺省 true = 原行为；false 时同一轮重派只落 dispatch、不收尾 freeze-round）；加两个导出的纯函数——`lastFreezeBatch(events)`（最后一条 freeze-round 之前紧邻的那 units 条 dispatch，按位置取、不看时间戳；凑不齐或夹了别的事件 → null）与 `newFreezeUnits(events, current)`（这次要派的单元里，上一个已记轮的冻结批之外的；身份 = nn、dim、sec、正文 sha12；没有上一批 → 全算新单元）；`run()` 里冻结窗的硬门改序——先用 `unitText` 在物化之前算出这次每个单元的 sha、判有没有新单元，只有“有新单元且已 ≥2 轮”才拒（exit 3 + pending，文案没动）；重派真的派出去之后在 `state` 上记 `freezeRedispatch = { units, round }`（只在发生时才有这个键——`--json` 平时不多出键），人话段加一句「本轮 N 个单元都是第 k 轮已派过的——同一轮重派，不占冻结窗补审轮（已 k/2）」（不是告警，不进 warnings；内存守卫或水位让这一轮没派出去时也不写）；计数器的说明注释改准。detail 里读不出 sha 的事件记 null——与这次要派的单元不相等，照记一轮（宁多勿漏）。② 用例（`scripts/test/unit/status.test.mjs`，加 6 条；立卡时估“十条左右”——边界并进两条里、断言逐条带话）：TG1-1（改前红：同一批连派两次，freeze-round 恰 1 条；重派照样物化、照落 4 条 dispatch 事件；人话那句在场、`--json` 的 `freezeRedispatch` 同出、不进 warnings、人话自检无失配）、TG1-2（不记的边界：顺序变了集合没变、重派子集、记过之后再派整批；第一批之前已有非冻结窗的派发 → 第一批照记）、TG1-3（记的边界：12 个里一处修了 → 记；预放的裸 freeze-round、凑不齐的上一批 → 当没有上一批，照记）、TG1-4（2/2 时原样重派放行、人话写「已 2/2」；上一轮里同一处修了再派算第 2 轮）、TG1-5（2/2 时有新单元仍 exit 3 + pending + 不物化 + 不追加事件）、TG1-6（真实数据：wsp `events.jsonl` 第 188–214 行的节选喂纯函数——第一批记、其后的原样重派不记；上一批按位置取到 12 条，夹具自检这一批确实跨毫秒）；GR3 纯函数那条加一句第 4 参的断言（既有断言没动）；文件头的覆盖说明补一行。③ 红跑：新测试文件放到这一卡改前的代码上（a1f67cb）——文件因缺两个导出加载失败（整文件红）；给那份改前的拷贝补上两个等价于旧行为的桩之后，131 条里恰红 6 条：GR3 纯函数（第 4 参那句）、TG1-1（红在“freeze-round 仍恰 1 条（改前 2 条）”）、TG1-2、TG1-3、TG1-4（红在“2/2 时原样重派放行（改前 exit 3）”）、TG1-6（红在“再派第二批 → 不记”）；TG1-5 绿（硬门对有新单元的派发改前就拒）。④ 绿：`status.test.mjs` 131 / 131（125 + 6；预演拷贝与仓库各跑一遍）；sizes 4 / 4。⑤ 变异：M1——恢复成每次都记 → 恰红 TG1-1（同上那一句）与 TG1-4（“不再记轮”）；M2——身份去掉 sha → 恰红 TG1-3（“12 个里只有一处修了 → 记一轮”）与 TG1-4 / TG1-5（前置“两轮都记了”）；M3——按时间戳取上一批 → 恰红 TG1-6（“再派第二批 → 不记”）与同样拿 wsp 节选当夹具的 TG1-2 / TG1-3；三个变异都是其余条全绿。⑥ (e)：五个已交付运行的 `/tmp` 拷贝上 `status` 的人话、`--json`、退出码、stderr 在新旧两棵树上归一后逐字节相同（wsp 事件流里有 2 条 freeze-round，读法不变——轮数仍 = 事件条数）。⑦ 文档：`scripts/test/README.md` 的 FR2、GR3 两行跟改（§6 列的两处）；SKILL.md 没动（它只写硬门，没写“一次派发 = 一轮”）。只动三个文件。

**TC-G-02 pm-review 逐 chunk 锚与增量补读**
- 状态: 做完（2027-01-02；主会话实现；执行记录见本卡末尾）
- 规格: S46；已交付运行的旧写法怎么办见 D42（测试备具）
- 任务产出: `scripts/final-gate.mjs`（`parsePmReview`、R15、--help 与半径文案）；`SKILL.md` 三行与封闭集；新文件 `references/pm-review.md`；测试备具一份（D42 选 A 时：`scripts/test/` 下的脚本，给 pm-review 的旧写法补锚，不是 CLI）；`scripts/test/unit/final-gate.test.mjs` 改既有用例、加六条。
- 评估标准:
  - (a) 改前必须红：行上没锚红（global、exit 4）；锚过期只红那一个 chunk（scoped、exit 3）并点名 X ≠ Y；没变的 chunk 不带任何告警；同一 chunk 三行里一行过期 → 红且点名；非必抽行的锚过期 → 红；指向不存在的 chunk → 红。
  - (b) 字节门：`SKILL.md` ≤ 20,000B、`pm-review.md` ≤ 6,000B、sizes 4 / 4；五个已交付运行的 `/tmp` 拷贝用测试备具补锚之后跑终检，输出**全段**与改前逐字节相同（R15 段也是——旧 R15 本来就过）。
  - (c) 变异：锚不比 → 恰红锚过期那条；缺锚不报 → 恰红缺锚那条；只比必抽行 → 恰红"非必抽行"那条；多行只留最后一行 → 恰红"三行里一行过期"；漏抽判定被锚顶替 → 恰红漏抽那条。
  - (d) 测试备具：两个前提都验（头部的 `merged-sha` = 当前 merged-draft 的 sha12；merged-draft 的文本 = 当前译文按序拼接），任一不成立不写文件、非零退出；行上已有锚的跳过；用 `parsePmReview` 同一解析（不用 sed）。
- 评估方法: 主会话在开发拷贝上预演（红跑、变异、五个运行的对拍）再落进仓库；留给整批评估复核（§11 第 31 条）。
- 执行记录（2027-01-02，主会话）: ① 终检（`scripts/final-gate.mjs`）：`parsePmReview` 改认选样行 `- chunk <NN>@<12hex>: <结论>`——`samples[nn]` 仍是该 chunk 最后一条选样行的结论（锚已剥掉，形状不变），多返回 `anchors[nn]`（每条选样行的锚，按行序；缺锚或不是 12 位十六进制记 null）；头部的 `merged-sha` 还在时照取（R15 不再比它，只给测试备具验前提用）。R15 改成逐行判、每条选样行都查：缺锚或锚格式错 → global（exit 4），指向不存在的 chunk → global，锚不等于该 chunk 当前译文的 sha → scoped 该 chunk（exit 3）、点名「行上 X ≠ 当前 Y」；没有选样行不在这里报，漏抽照旧由 G4 报。半径文案两处（摘要用的半径句、REPORT 结论那一行）与 --help 的判据清单跟改（「pm-review 重生成」→「增量补读」）；选样行、锚、头部行的识别抽成三条导出的正则常量，终检与测试备具共用。`scripts/status.mjs` 只改一行注释（修复一次要走的那串动作里的「pm-review 重生成」→「增量补读」）。② SKILL.md 三行与封闭集：Step 9 的那一行换成选样行的新格式并指向 `references/pm-review.md`，Step 10 的「merged-sha 内容锚」→「逐 chunk 内容锚」、「pm-review 重生成」→「增量补读」，封闭集加 `pm-review.md`（16 → 17 件）；实测 19,944B（≤ 20,000B；立卡时估 19,942B）。③ 新文件 `references/pm-review.md`（2,775B）：文件格式（锚照抄 `status.mjs --json` 的 `translationSha`、禁手算、一个 chunk 可多行）、终检怎么判、增量补读六步（照终检逐 chunk 点名 → 只补读这些 chunk 与两侧接缝 → 结论写进变更 chunk 的那一行 → 合规表不动）、已交付项目重入时红一次「缺锚」怎么办、两条局限（换锚不补读防不住；接缝结论只锚在写它的那一行上）。④ 测试备具 `scripts/test/pm-review-anchor.mjs`（D42-A；不算 CLI、不在运行时封闭集里）：只对 `/tmp` 下的拷贝跑（别的路径直接拒绝、exit 2）；两个前提都成立才写——头部的 merged-sha = 当前合并稿的 sha12（合并稿不在时取交付物去掉元信息头，与终检同口径）、合并稿的文本 = 当前译文按序拼接；给没有合法锚的选样行补该 chunk 当前的 sha、去掉头部那一行，已有合法锚的行跳过；缺省干跑、`--apply` 才写；前提不成立不写、exit 1。⑤ 用例（`scripts/test/unit/final-gate.test.mjs`）：改既有——`parsePmReview` 单测、夹具（选样行带锚、头部去掉）、S2① 验收那条流程用例（pm-review 里给 chunk 01 写一行，改 chunk 之后只刷这一行的锚）、G4 漏抽那条的正则、TD4 / TE7-3 / TE7-9 里改写 chunk 03 那一行的字面（锚照带）、半径文案四处、文件头的覆盖说明；旧 R15 那条（头部过期 → global）换成 TG2-6（头部不再参与判定）。加九条：TG2-1（改前红：旧写法——头部是对的、行上没锚或锚格式错 → 恰一条 R15、global、exit 4）、TG2-2（锚过期只红那一个 chunk、scoped、exit 3、点名 X ≠ Y；没变的 chunk 01 / 02 的行不带任何告警）、TG2-3（同一 chunk 三行里第一行过期 → 恰红那一条）、TG2-4（非必抽行的锚过期照红）、TG2-5（指向不存在的 chunk → global）、TG2-6（留着一行过期的头部、行上的锚都对 → PASS）、TG2-7（漏抽照旧：恰一条 g4、没有 r15）、TG2-8（备具正例与三个前提不成立的反例：不写、非零）、TG2-9（已有锚的行跳过、再跑不重复补、不存在的 chunk 不写、/tmp 之外的目录拒绝）。⑥ 红跑：新测试文件放到这一卡改前的代码上（d1f15bf）——文件因缺三个导出加载失败（整文件红）；给那份改前拷贝补上同三条正则常量之后，104 条里红 79 条：夹具是新写法（头部没有 merged-sha），旧终检对每一份都报「头部缺 merged-sha 锚」；点得到名的——TG2-1 红在“没锚：恰一条 R15、全局”（旧终检对旧写法放行）、TG2-6 红（旧终检对过期的头部报 global）、TG2-8 红在它的前置“旧写法在新终检下红「缺锚」”；TG2-9 绿（只验备具，与终检无关）。⑦ 绿：`final-gate.test.mjs` 104 / 104（96 − 1 + 9；预演拷贝与仓库各跑一遍，仓库里多走得到“/tmp 之外的目录拒绝”那一支）、sizes 4 / 4。⑧ 变异：N1 锚不比 → 恰红 TG2-2 / TG2-3 / TG2-4（都是“恰那一条 r15”的断言拿到空数组）；N2 缺锚不报 → 恰红 TG2-1（“没锚：恰一条 R15、全局”）与 TG2-8（前置）；N3 只比必抽行 → 恰红 TG2-4 与 TG2-5（chunk 09 不在必抽集）；N4 多行只留最后一行 → 恰红 `parsePmReview` 单测与 TG2-3；N5 漏抽判定被锚顶替（有锚的行才算选样在）→ 恰红既有的 G4 那条与 TG2-7；五个变异都是其余条全绿。⑨ (b)：五个已交付运行的 `/tmp` 拷贝上——备具给 sdlc / com / cct / soai / wsp 各补 5 / 3 / 4 / 13 / 6 条选样行、去掉头部那一行（两个前提五个都成立），之后跑终检：stdout、stderr、退出码、`REPORT.md` 全段在新旧两棵树上归一后逐字节相同（归一的是拷贝路径与 ISO 时间戳；五个的退出码都是 4——它们是在更早的判据下交付的，重跑终检会报后来加的检查，新旧一样）。refined-stock 跑前跑后 porcelain 都是 0 行。⑩ 文档：`scripts/test/README.md` 的 F10（改成逐 chunk 锚的口径与用例去向）、TF5（TE7-10 的“混用也算”是 TC-G-04 带进来的，一并记上）、目录树加备具一行。只动七个文件（两个新建）。

**TC-G-03 内存守卫的早退出口补两项**
- 状态: 做完（2027-01-02；主会话实现；执行记录见本卡末尾）
- 规格: S47
- 任务产出: `scripts/status.mjs`（共用助手 + 早退分支调它）；`scripts/test/unit/status.test.mjs` 加两条。
- 评估标准:
  - (a) 改前必须红：守卫拒绝时写出的 `status.md` 含 ⚠ mtime 行、`--json` 的 warnings 含它——夹具把审计集里一个文件的 mtime 设到将来（守卫先追加 session-end，末事件的时间是现在）；对写出的 `status.md` 跑人话自检为空、stderr 没有失配。
  - (b) 主路径不变：既有守卫用例逐条仍绿；退出码 4 与 errors 不变。
  - (c) 变异：早退分支不调助手 → mtime 告警缺席恰红 (a)。
- 评估方法: 主会话在开发拷贝上预演（红跑、变异、五个运行的对拍）再落进仓库；留给整批评估复核（§11 第 31 条）。
- 执行记录（2027-01-02，主会话）: ① 改动：`scripts/status.mjs` 加模块内的 `finishTail`（mtime 对账 → 人话自检，失配上 stderr 并进 warnings → 渲染；四行注释说为什么两个出口共用），主路径的尾巴换成调它（顺序不变：对账、自检、渲染、写 `status.md`、冷启动卡），守卫的早退分支在 push 内存告警之后、写冷启动卡之前调它（先拿到渲染结果，再照原顺序写冷启动卡与 `status.md`）；退出码仍是 4，errors 的文案没动。`scripts/test/unit/status.test.mjs` 加 TG3-1（改前红：审计集里的 `verify-results.json` 的 mtime 设到将来 5 分钟——守卫先追加 session-end、末事件的时间是现在；`--verb dispatch --json` 在 `GUARD_RAM_MB=1` 下退出码 4，`--json` 的 warnings 含对账 WARN 与内存告警，写出的 `status.md` 有 ⚠ 对账行，冷启动卡也有；对写出的人话段跑 `plainSelfCheck` 为空、stderr 没有失配）、TG3-2（反例与不变量：审计集对齐时没有对账 WARN——warnings 只有夹具自带的投影提示与内存告警，⚠ 行数 = warnings 条数，退出码 4、stderr 的守卫文、不物化都不变），文件头的覆盖说明补一行。② 红跑：新用例放到改前的代码上——TG3-1 恰红在“`--json` 的 warnings 含对账 WARN”这一条（改前那个出口的 warnings 只有投影提示与内存告警两条），TG3-2 绿（不变量改前就成立）。③ 绿：`status.test.mjs` 125 / 125（123 + 2；预演拷贝与仓库各跑一遍）。④ 变异：早退分支改回直接调 `renderStatus`（不调助手）→ 恰红 TG3-1，红在同一条断言，其余 124 条绿。⑤ 五个运行的对拍：五个已交付运行的 `/tmp` 拷贝（`old-` / `new-` 各一份）上 `status` 的人话、`--json`、退出码、stderr 在新旧两棵树上归一后逐字节相同（归一的是拷贝路径、ISO 时间戳与人话里的“推导时间”行）——这一卡只动守卫出口，五个运行都不经过它，主路径逐字节不变是这一条的预期。⑥ 预演时出过两回小错，都在第一次跑时就露了出来：往测试文件里插用例时多带了两个闭合括号（语法错），反例里把 warnings 的条数写成 1（夹具自带一条投影提示）。只动两个文件。

**TC-G-04 三处小项**
- 状态: 做完（2027-01-02；主会话实现；执行记录见本卡末尾）
- 规格: S48
- 任务产出: `scripts/verify-mech.mjs` 两条文案；`scripts/test/unit/handoff.test.mjs` 的 TE7-10；`scripts/test/run.sh` 与 `scripts/test/README.md` 各一句；文档与登记（README 的 F10 / FR2 / GR3 / TF5 跟改、`## TC-G 判据`、HANDOFF、WORKLOG）。
- 评估标准:
  - (a) 混用写法在新判法下不缺、改前红；只导入一条、有命名空间但没用上 → 仍缺。
  - (b) 文案改后 verify-mech 92 / 92；wsp 的 `/tmp` 拷贝上逐条判定结果相同、只有文案行不同。没有兼容分支。
  - (c) 变异：去掉"命名空间并使用"那一支 → 样例"混用"红；去掉具名那一支 → 样例"只具名"红。
- 评估方法: 主会话在开发拷贝上预演（红跑、变异、五个运行的对拍）再落进仓库；留给整批评估复核（§11 第 31 条）。
- 执行记录（2027-01-02，主会话）: ① 文案：`scripts/verify-mech.mjs` 的两条告警改成中性措辞——「译文独有代码块（原文没有对应的块——译者补的围栏，或原文被拉平时丢了；请人工确认）」，行内那条同理（「原文没有对应的那一处——译者补的反引号，或原文被拉平时丢了」）；上面加两行注释说为什么（译文独有 ≠ 误改：预期情形与别的事都只 WARN、留给人工确认，文案不预设是哪一种）。判定没动，没有兼容分支，没有加用例钉字面。② 导入判法：TE7-10 里的导入判断抽成测试里的纯函数 `missingFenceImports`（输入去掉注释的源码，返回还缺哪几条）——逐条常量判：在任一条具名导入里（`matchAll` 收全），或以 `<命名空间别名>.FENCE_*` 的形式在代码里用到；拿七个样例钉住（只具名 / 只命名空间并使用 / 混用 / 两个具名 import 分写 → 不缺；有命名空间但没用上 / 没有 import / 只导入一条 → 缺），用例名加“混用也算”，文件头的覆盖说明补一行。③ 说明：`scripts/test/run.sh` 头部与 `scripts/test/README.md` 的“怎么跑”各加一句布局要求（整套要在 monorepo 根的布局下跑，兄弟技能 `yiyue31-translator/` 得在场——`verify-mech.test.mjs` 在模块顶层引它，单拷一个目录时那个文件整个加载失败）。④ (a) 改前红：七种写法在改前的判法（只看第一条具名导入、有具名导入就不再看命名空间）与改后的纯函数下各判一遍——“混用”与“两个具名 import 分写”改前误红（「两条没都导入」）、改后不缺；“只导入一条”“有命名空间但没用上”“没有 import”两边都判缺。⑤ 绿：`handoff.test.mjs` 23 / 23（条数不变——TE7-10 是改写）、`verify-mech.test.mjs` 92 / 92（预演拷贝与仓库各跑一遍）。⑥ 变异：M1——有具名导入时不再看命名空间（改前的毛病）→ 恰红 TE7-10，红在“判法样例「混用」”；M2——去掉具名导入那一支 → 恰红 TE7-10，红在“判法样例「只具名」”；两次都是其余 22 条绿。⑦ (b)：wsp 的 `/tmp` 拷贝上五个 chunk 各跑一遍 `verify-mech`（带 `--brief`），新旧两棵树上逐 chunk 的退出码与 FAIL 条目相同（FAIL 210 / 238 / 263 / 244 / 111——不带投影等参数的直接调用，只用来看新旧是否一致），WARN 共 3 条、都在 chunk 04，新旧只有那三条的文案不同。只动四个文件。

【附 4】§5 的 TG1–TG4】（HANDOFF 第 1819–1822 行）
| TG1 | 冻结窗里只有"含上一个已记轮的冻结批之外的单元（身份带正文 sha）"的派发才记一轮补审轮；同一轮重派不记、人话写明、2/2 时放行；硬门对有新单元的派发照旧 | 手滑重派或中止后原样重派烧掉 ≤2 的硬门，逼出用户裁决与手工补做 | `TG1-` 起（含 wsp 事件流节选） |
| TG2 | pm-review 每条选样行带该 chunk 译文的 sha，逐行比；锚过期只红那一个 chunk 并点名；行上没锚、指向不存在的 chunk 是全局 FAIL；头部不再有 merged-sha | 一处改动让整份 pm-review 重写；没变的 chunk 的结论被扔掉；非必抽行带着旧结论溜过 | `TG2-` 起 |
| TG3 | 内存守卫拒绝派发时，mtime 对账与人话自检在渲染之前做，告警进写出的 status.md，人话与 `--json` 同源；退出码仍 4 | 机器吃紧时的那份 status.md 缺"谁比谁新" | `TG3-` 起 |
| TG4 | 混用导入写法不误红，"只导入一条 / 有命名空间没用上"仍红；「译文独有代码」的告警对预期情形不再写"疑似误改"；整套要在 monorepo 根的布局下跑 | 少见写法误红；预期的补围栏被写成疑似误改；单拷一个目录白撞一次 | TE7-10（改写，不是新增）+ 文案人工核对 |

【附 5】§6 基线影响——批 G】（HANDOFF 第 1913–1912 行）


【附 6】§7 批 G 的顺序（第 1981 行）
**批 G 的顺序**（2027-01-02 立卡）：TC-G-03 → 04 → 01 → 02（小的先做，两条主卡留后；D42 / D43 已裁定）。过程照批 F：主会话先在开发拷贝上预演，再逐卡落进仓库，一卡一笔提交；收尾一张整批评估。

【附 7】§8 批 G 算完的定义（第 2083–2088 行）
**批 G（TC-G-01 至 TC-G-04）算完，当且仅当**：

1. 四张卡的评估标准都成立，执行记录完整（§4.9）。
2. `bash scripts/test/run.sh` exit 0，用例数按实际登记（预估约 610）；既有断言只有 §6"批 G"里登记的被改写，没有被删的。
3. 字节门全绿（`SKILL.md` ≤ 20,000B、`references/pm-review.md` ≤ 6,000B、sizes 4 / 4）；没有兼容分支。
4. 5 个已交付运行的 `/tmp` 拷贝上：status（人话与 `--json`）新旧逐字节相同；终检在用测试备具补锚之后全段逐字节相同；wsp 真实事件流的节选喂纯函数，结果与卡面一致。

【附 8】§11 第 31 条（第 2236 行）
31. 批 G 整批（TC-G-02 之后）：自跑 run.sh、基线对账（591 → 实际条数；既有断言只有 §6"批 G"里登记的被改写，没有被删的）；S45 的纯函数拿 wsp 的真实事件流节选复核（原样重派不记、第一批照记、按时间戳取会失效）；S46 的选样行格式与 R15 的 scope / 退出码逐条对代码，同一 chunk 多行逐行比；S47 早退出口写出的 status.md 含 mtime 行；S48 的三处；字节门；没有兼容分支；5 个已交付运行 `/tmp` 拷贝上的新旧对拍（终检是补锚之后全段逐字节相同）；这一批由主会话实现、没有第二双眼睛——逐句、逐行对代码；登记（§0.1 / §4.9 / §6 / §10、WORKLOG）里的说法属实。
