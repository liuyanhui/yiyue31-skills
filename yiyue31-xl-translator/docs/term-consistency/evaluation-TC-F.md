# 批 F 整批评估（TC-F）

> 评估 subagent：2027-01-01 06:43 派出，06:55 被用量上限打断（429；A–F 六项已写完），11:17 续做（同一个 agent，上下文还在），11:25 报告定稿（实际用时约 40 分钟）。在实现会话里派的 general-purpose subagent（不是 fork；用户 2026-12-20 定的做派，HANDOFF §1.11 #36），没有另开会话。对象：`f6e100b..e43970d`（批 E 收官之后的 7 个提交：批 F 的规划与立卡、五张卡、一笔状态）。清单：HANDOFF §11 第 30 条，任务书的 A–H 八项（任务书原文附在文末）。
> 本文的来历：正文（两条说明线之间）是评估 subagent 的报告原样拷贝，主会话一字未改；任务书也是原样。本段、"主会话核出的出入"一节与"处置"一节是主会话 2027-01-01 加的。
> 深度：按任务书 A–H 的做，没有另加核对；没核到的地方写在正文末尾"时间与没做完的项"。这一批五张卡都是主会话实现、没有逐卡评估——这次是唯一的一双外部眼睛。
> 经过：报告定稿后，主会话先核它唯一不成立的一项（H4：TE7-10 对 ``` 围栏正则的第二份是假绿）——复现属实，复现时又看出卡面 (c) 的 M2 红在导入那条断言上、从来没走到"不留第二份"那条；订正 `835f334`（只动测试，没有第二双眼睛，证据在 HANDOFF 的 TC-F-05 执行记录 ⑥）；然后核报告的总数、照录、登记（HANDOFF §10 #79）。
> 读法：先看正文开头两行与文末"总结论"；逐项证据在 A–H；评估 subagent 自己出过的错写在正文各处的"（这是我搭法的问题…）"里。

## 主会话核出的出入（照录时以这里的为准）

- **总数没有出入**（2027-01-01，对着它的原始输出——本机 `/tmp/tcf-01/eval/`，易失——git 与主会话自己的命令逐项核过）：
  - A：`A1-run-new.log` 里 15 个文件的 `ℹ tests` 求和 591、fail 0、exit 0；`A1-run-old.log` 583、fail 0、exit 0。`A2-names-old.tsv` 583 行、`A2-names-new.tsv` 591 行；只在旧树 1 条（TE7-10 的旧名）、只在新树 9 条（TE7-10 的新名 + TF2-1 / 2、TF3-1 / 2、TF4-1 / 2 / 3、TF5-1）。
  - B：`B-red-status.tap` fail 2（TF2-1、TF2-2）、`B-red-final-gate.tap` fail 2（TF3-1、TF3-2）、`B-red-termbase.tap` fail 2（TF4-1、TF4-2）、`B-red-handoff.tap` fail 0。
  - C：`C-F02-M1` 2、`C-F03-M1` 2、`C-F04-M1` 1、`C-F04-M2` 1、`C-F05-M1` 1、`C-F05-M1-verifymech` 0、`C-F05-M2` 1、`C-F05-M3` 1、`C-F05-M2-nolocal` 12，红的用例与正文逐条相同；四种无害改写新断言各 fail 0、旧断言各 fail 1（都是 TE7-10）。
  - D：五个运行的 status 人话（归一后）/ `--json`、终检 stdout、REPORT.md（归一后）、glossary JSON，新旧 `cmp` 十对十对都相同；porcelain 跑前跑后都是 0 字节；status 退出码都是 0、终检都是 4。
  - G：七个提交各自动了哪些文件、增删多少行（`git show --numstat`）与它记的逐笔相同。
- **评估之后测试变了，正文的数字是 `e43970d` 上的**：订正 `835f334` 只动 TE7-10 的内部（用例名、条数不变）。订正后主会话实跑完整套件 591 / 591（15 个文件，exit 0）；H4 说的那一处假绿在 `835f334` 上不再成立——M4、M5（``` 围栏正则的第二份）各恰红 TE7-10，红在"不留第二份"那条断言上（见"处置"第 1 条）。
- **正文里要补一句的**：C 项写"TC-F-05 M2 … 恰红 TE7-10"——属实，但它红在"两条围栏常量都导入"那条断言上（M2 去掉了导入里的名字），没有走到"不留第二份"那条。所以 TC-F-05 改写后的"不留第二份"当时只被 M3（~~~）考验过，``` 那一半没有任何变异点到——H4 查出的正是这个。HANDOFF 的 TC-F-05 卡面 (c) 与执行记录 ⑥ 已补这一句。

## 处置（主会话，2027-01-01；订正都没有第二双眼睛）

1. **应修 1——TE7-10 对 ``` 围栏正则的第二份假绿：已修，`835f334`**（只动 `scripts/test/unit/handoff.test.mjs`，+26 / −7；用例名、条数不变）。改法取它的建议：字面量的扫描器写成常量，不再排除反引号（不跨 " 与 '，类里的 `[` 写成 `[\]`）；另加两条**扫描器自检**——拿样例钉住"两种围栏的正则字面量都取得到；字符串字面量里的、`{3}` 拼法的、注释里的不算"与"转义起头的、字符类起头的普通字面量也取得到"。为什么加自检：扫描器取不到该取的字面量时，末尾那条断言就是空过——它空过过两次（主会话预演时类里的 `[` 写错；这次排除了反引号）。订正本身也走了三版才对（第一版多写了一个 `]`，第二版把样例当数组传进去），都是靶子不红才发现的——记在 HANDOFF 的 TC-F-05 执行记录 ⑥。验证（主会话实跑，严格串行，/tmp 的拷贝上逐条变异）：真文件 23 / 23；M4、M5 各恰红 TE7-10、红在"不留第二份"那条断言上、报出的字面量就是那份第二份；M3 与"波浪号本地一份字面相同的"同样；评估时的断言对 M4、M5 全绿（假绿复现）；M2 仍恰红 TE7-10（红在导入那条断言上）；只去掉导入里的名字不补 → 仍 12 条红；四种无害改写 23 / 23；把扫描器改回"排除反引号"或"多一个 ]"→ 真文件上恰红 TE7-10、红在自检上。完整套件 591 / 591。卡面 (c) 补了 M4、M5。
2. **应修 2——HANDOFF 三处状态没跟上：已改，随本笔**：§4.8 小节标题（"五张都待开始"→ 五张都做完）；一句话现状的粗体引子、§0.1 的"下一步与阻塞点"引子、第 40 条与新增的第 41 条；§0.2 的"对表"列全批 F 的九笔。另把五张卡的状态行从"留给整批评估复核"改成评估结论。
3. **订正建议**：§6"批 F"那一行的"五种无害改写"改成"四种"（`835f334`）；`scripts/test/README.md` 的 `## TC-F 判据` 标题前补空行（`835f334`）；HANDOFF 里评估原始输出的位置（实际与 `report.txt` 并排，不在 `out/`）、`:1` 标题行、TC-F-01 执行记录的两处措辞（"各节标题里都有步骤号"→ §6、§7 两节标题只有名字；"净增 92B"→ 毛增）——随本笔。`plan-TC-F.md` 里的"五种"是计划 v1 定稿时的记录，不回改（订正记在 HANDOFF §6）。
4. **观察（不要求修）的去向**：TE7-10 对"具名导入函数 + 命名空间导入围栏常量"的混用写法会误红（少见、假红方向）与"整套要在 monorepo 根的布局下跑"（`verify-mech.test.mjs` 引兄弟技能）两条登记进 backlog（§1.2 #44、#45，由用户定）；`{3}` 拼法与字符串构造不算第二份是 S44 自己的规定、同名用例是既有现象——只记在 HANDOFF §10 #79，不登记成卡。

====================================================================
（以下正文是评估 subagent 的报告原样，主会话一字未改）
====================================================================

批 F 整批评估报告（TC-F-01 至 TC-F-05）——独立评估者，2027-01-01
对象：/home/claude/skills/yiyue31-skills 下 yiyue31-xl-translator，提交 e43970d（基线 f6e100b）
已完成（2027-01-01；06:55 被用量上限打断一次，11:17 续做完）。原始输出全部放在 /tmp/tcf-01/eval/ 下，正文里逐项注明路径。

结论：有条件通过——五张卡的 (a)(b)(c) 与 S40 五处在我的实跑上全部成立（591 / 591；红名单、变异逐条恰红；五个运行新旧逐字节相同；文档逐句对得上代码），但 TC-F-05 改写后的 TE7-10 对 "``` 围栏正则的第二份" 全绿（含反引号的正则字面量取不到，旧断言抓得住——一处假绿），另 HANDOFF 有三处状态没跟上的登记。条件：修 TE7-10 并补一条反引号变异进卡面 (c)；评估记录入库时刷新 HANDOFF 的几处状态。详见文末"总结论"与"应修"。

下一项：A1

--------------------------------------------------------------------
A1 整套自跑（e43970d 拷贝）——成立
--------------------------------------------------------------------
命令：cd /tmp/tcf-01/eval/new/yiyue31-xl-translator && bash scripts/test/run.sh
结果：exit 0；总条数 591，pass 591，fail 0；15 个文件。
逐文件（tests/pass）：consistency 41/41、derive-bilingual 23/23、final-gate 96/96、handoff 23/23、
  import-draft 11/11、merge 19/19、probe 9/9、segment 11/11、sizes 4/4、status 123/123、
  termbase 121/121、verify-mech 92/92、word-counter 3/3、merge.regression 7/7、segment.regression 8/8。
基线（f6e100b 拷贝，同法）：exit 0，583/583；逐文件差 final-gate 94→96、status 121→123、termbase 117→121，
  其余 12 个文件条数不变——与 §6"status +2、final-gate +2、termbase +4"一致。
备注（评估环境，不计入结论）：第一次跑时 exit 1、verify-mech 只报 1 条红——原因是我的拷贝只取了
  yiyue31-xl-translator 一个目录，而 scripts/test/unit/verify-mech.test.mjs 第 31 行 require
  ../../../../yiyue31-translator/scripts/verify-mechanical.js（兄弟技能）。补拷 yiyue31-translator
  （e43970d 与 f6e100b 两版逐字节相同；verify-mechanical.js 只依赖 node 内建模块）后重跑得上表。
  仓库里跑不会遇到；只影响"单目录拷贝"的评估方式。
原始输出：/tmp/tcf-01/eval/A1-run-new.log（e43970d）、/tmp/tcf-01/eval/A1-run-old.log（f6e100b）。

下一项：A2

--------------------------------------------------------------------
A2 基线对账 583 → 591——成立
--------------------------------------------------------------------
命令：/tmp/tcf-01/eval/a2-names.sh <树的技能目录> <输出>——逐文件 `node --test --test-reporter=tap <文件>`（严格串行），
  取所有缩进层级的 `ok / not ok N - 名字` 行，去掉编号与尾注，写成 "文件\tok\t名字"。
  旧树得 583 行、新树 591 行；再按"名字"与"（文件,名字）"两种集合各比一次（comm -23 / comm -13），两种比法结论相同。
结果：
  只在旧树（被删 / 被改名）：恰 1 条——TE7-10 的旧名
    "TE7-10 【改前红】handoff.mjs 取 S32 共用件的两条围栏常量、不留第二份：源码里从 ./termbase.mjs 导入 …"，
    同一编号在新树上的名字改为 "TE7-10 【钉子】…（具名导入的次序与引号不限，命名空间导入也算），代码里的正则字面量都不含围栏"
    ——就是 §6"批 F"登记的那一条改写（用例名随断言一起改了，登记里只写了"断言被改写"，没单说名字也改了；同一编号，属同一条）。
  只在新树（新增）：9 条 = TE7-10 的新名 + 恰 8 条新用例：
    status.test.mjs：TF2-1、TF2-2
    final-gate.test.mjs：TF3-1、TF3-2
    termbase.test.mjs：TF4-1、TF4-2、TF4-3、TF5-1
  583 − 1 + 9 = 591；净增 8，与 §6"status +2、final-gate +2、termbase +4"逐文件相符。没有别的是被删或被改名的。
观察（既有、与本批无关）：derive-bilingual.test.mjs 与 merge.test.mjs 各有一条用例同名"CLI：真实执行（产物落盘 + stdout 结论），非静默空转"，
  新旧两树都如此；只按名字比会把它并成一条，所以我也按（文件,名字）比了，结论不变。
原始输出：/tmp/tcf-01/eval/A2-names-old.tsv、A2-names-new.tsv、A2-n-old.txt、A2-n-new.txt、A2-pairs-old.txt、A2-pairs-new.txt

下一项：A3

--------------------------------------------------------------------
A3 既有断言零改动；夹具不动——成立
--------------------------------------------------------------------
命令：git diff --numstat f6e100b e43970d -- yiyue31-xl-translator/scripts/test/
  README.md +17/−1；final-gate.test.mjs +54/−0；handoff.test.mjs +18/−5；status.test.mjs +40/−0；termbase.test.mjs +46/−0。
  git diff --name-only f6e100b e43970d -- yiyue31-xl-translator/scripts/test/regression/fixtures/ → 0 个文件。
  scripts/ 下被改的非 .mjs 文件只有 scripts/test/README.md。
结果：
  三个纯增文件（final-gate / status / termbase 的 .test.mjs）用 -U0 看 hunk：各只有两块——文件头 +1 行注释、文件末尾（最后一条既有用例之后）
  追加的新块（53 / 38 / 44 行）。既有用例内部没有任何一行被动。
  handoff.test.mjs：−5 / +18——文件头 +1；TE7-10 由 8 行改成 20 行（保留 3 行：const src、const code、`}）；），
  删 5（test( 行、导入断言、注释行、两条 includes 断言），加 17——与执行记录"由 8 行改写成 20 行…+18 / −5"一致。
  这就是 §6"批 F"登记的那一条。除此之外没有既有断言被修改或删除。夹具目录 0 改动。
原始输出：见本报告 G 项里逐提交的 --numstat；diff 全文可复现于 git diff f6e100b e43970d -- yiyue31-xl-translator/scripts/test/

下一项：B

--------------------------------------------------------------------
B 四张代码 / 用例卡的 (a)：红名单——成立
--------------------------------------------------------------------
搭法：/tmp/tcf-01/eval/red/ = f6e100b 的整棵树（含兄弟技能 yiyue31-translator），把 e43970d 的四个测试文件
  （status / final-gate / termbase / handoff .test.mjs）盖上去；程序仍是旧的（status.mjs 还有 new RegExp、termbase.mjs 没有 isSep、
  final-gate.mjs 没有 bare——拷贝前 grep 核过）。逐文件 `node --test --test-reporter=tap`，严格串行。
结果（红 = `not ok` 行）：
  status.test.mjs：123 条，pass 121，fail 2——恰红 TF2-1、TF2-2。
    TF2-1 改前 expected true / actual false（delivered 判 false）；TF2-2 改前 "Invalid regular expression: /^translated-Draft (v2-zh\.md$/: Unterminated group"。
    ——与卡面 (a)"两处为 true（改前 false）""不抛错（改前 new RegExp 抛 SyntaxError）"一致。
  final-gate.test.mjs：96 条，pass 94，fail 2——恰红 TF3-1、TF3-2；TE5 一节全绿（LF 旧件的行为不变——钉子成立）。
    TF3-1 改前 expected 'heading' / actual 'unknown-heading'（找不到边界标题走兜底）；TF3-2 改前新件开头就是旧机器段的行（旧机器段被沿用）。
  termbase.test.mjs：121 条，pass 119，fail 2——恰红 TF4-1、TF4-2；TF4-3、TF5-1 改前绿（钉子成立）。
    TF4-1 改前 actual 多出一条 { en: 'Term (English)', zh: '中文译名' }（幻影条目）；TF4-2 同理（English | 中文 成条目）。
    执行记录说"121 条里（预演的拷贝里 TF5-1 也在）"——与我这里一致（文件里 TF4 ×3 + TF5-1 同时在）。
  handoff.test.mjs：23 / 23 全绿——TC-F-05 (a)"改前必须红：无"成立；改写后的 TE7-10 在旧程序上也绿（handoff.mjs 本批没动）。
原始输出：/tmp/tcf-01/eval/B-red-{status,final-gate,termbase,handoff}.tap

下一项：C

--------------------------------------------------------------------
C (c) 变异——成立（8 条变异逐条恰红；另核了 4 种无害改写与"只去名字"的 12 条）
--------------------------------------------------------------------
搭法：/tmp/tcf-01/eval/mut/ = e43970d 整棵树（含兄弟技能）。每条变异用 /tmp/tcf-01/eval/mutate.mjs 做单处替换
  （要求被替换串在文件里恰出现 1 次，否则拒绝改），跑 /tmp/tcf-01/eval/run-red.sh（node --test --test-reporter=tap 单文件），
  记 not ok，再从 new 树 cp 回原文件。每条之间都已还原（最后 diff 核过 mut 树与 new 树一致）。
  TC-F-02 M1：status.mjs 换成 f6e100b 版（与新版的差异只有那两行加一行注释，diff 得 5 行）→ 123 条，fail 2：恰红 TF2-1、TF2-2。
  TC-F-03 M1：`const bare = (line) => line.replace(/\r$/, "")` → `(line) => line`（恒等，等价于三处都不去 \r）
    → 96 条，fail 2：恰红 TF3-1、TF3-2。
  TC-F-04 M1：`rows.find((r) => isSep(r.cell))` → `SEPARATOR_RE.test(r.cell)`（firstCell 已去首尾空白，即"只去首尾空白"）
    → 121 条，fail 1：恰红 TF4-1。
  TC-F-04 M2：`isSep(below)` → `SEPARATOR_RE.test(below)` → 121 条，fail 1：恰红 TF4-2。
  TC-F-05 M1：HTML_TAG_RE 的 [a-zA-Z] → [a-z] → termbase 121 条，fail 1：恰红 TF5-1；verify-mech 92 / 92 不受影响
    （verify-mech.test.mjs 测的是兄弟技能 yiyue31-translator/scripts/verify-mechanical.js，只 require fs/path/crypto，与 termbase.mjs 无关——"不受影响"天然成立）。
  TC-F-05 M2：导入里去掉 FENCE_TILDE_RE，本地定义一份字面相同的正则 → 23 条，fail 1：恰红 TE7-10。
  TC-F-05 M3：导入不动，另写 `const TILDE_DOT = /~~~.*?~~~/gs;` 并在 projectionFor 里用它替代 FENCE_TILDE_RE → 23 条，fail 1：恰红 TE7-10。
  卡面括号里的说法"只去掉导入里的名字、不补本地定义 → 连带红 TE7-4、TE7-8 等，12 条"：实跑恰 12 条红（projectionFor ×3、runHandoff ×2、SP1、SP2、CLI、TB4-6、TE7-4、TE7-8、TE7-10）——属实。
TC-F-05 (a) 的四种无害改写（/tmp/tcf-01/eval/harmless.mjs，各在一份拷贝上改 handoff.mjs；新 = e43970d 的测试文件，旧 = f6e100b 的）：
  换序（FENCE_TILDE_RE 在前）        新 23 / 23 绿；旧恰红 TE7-10
  单引号 './termbase.mjs'            新 23 / 23 绿；旧恰红 TE7-10
  去分号                              新 23 / 23 绿；旧恰红 TE7-10
  命名空间导入 import * as tb + tb.xxx；再导出行写成 export { … } from "./termbase.mjs"
                                      新 23 / 23 绿；旧恰红 TE7-10
  （我前两次做命名空间改写时把第 40 行 `export { parseGlossary, enVariants };` 改成了 `export { tb.parseGlossary }`——那是非法 ESM，
  新旧都在文件级加载失败；改用 export-from 之后才是真正的"无害改写"。这是我搭法的问题，不是卡面或代码的问题。）
原始输出：/tmp/tcf-01/eval/C-F02-M1.tap、C-F03-M1.tap、C-F04-M1.tap、C-F04-M2.tap、C-F05-M1.tap、C-F05-M1-verifymech.tap、
  C-F05-M2.tap、C-F05-M2-nolocal.tap、C-F05-M3.tap、C-harmless-{swap,single,nosemi,ns}-{new,old}.tap

下一项：D

--------------------------------------------------------------------
D (b) 五个已交付运行的新旧对拍——成立
--------------------------------------------------------------------
refined-stock 只读：跑前 `git -C /home/claude/project/refined-stock status --porcelain` = 0 行，跑后 = 0 行
  （原始输出 /tmp/tcf-01/eval/D-porcelain-before.txt、D-porcelain-after.txt，都是空文件）。全部命令在 /tmp/tcf-01/eval/runs/ 下的
  十个 cp -a 副本上跑（sdlc / com / cct / soai / wsp 各 -old、-new 两份，程序分别取 old 树与 new 树），一次一个 node 进程。
glossary 解析（先做，在任何会写文件的命令之前；/tmp/tcf-01/eval/glossary-dump.mjs 用指定树的 parseGlossary / parseGlossaryContexts）：
  五份词表新旧 JSON 逐字节相同（cmp）。条目 n = 195 / 133 / 77 / 202 / 114（与执行记录一致），带语境 nCtx = 98 / 75 / 56 / 189 / 0。
  注意 parseGlossaryContexts 返回 Map，JSON.stringify(Map) 是空对象——我第一版转储等于没比语境那一半，改成 [...map.entries()] 后重跑得上数。
  顺带核了 S43 的前提：五份词表各恰 1 条分隔行、带内部空白的 0 条（grep）。
status：`node <树>/scripts/status.mjs <副本>` 与 `--json`，十个副本 exit 都是 0、stderr 空。
  归一办法：人话输出去掉含"推导时间"的那一行（只有这一行的 ISO 时间戳不同）；--json 不需要归一——原始就逐字节相同，且里面没有时间戳与工作目录路径（grep 核过）。
  归一后五个运行人话输出逐字节相同（15 / 15 / 15 / 21 / 15 行）；⚠ 行数 sdlc / com / cct / soai / wsp = 1 / 1 / 1 / 3 / 1，新旧相同、与执行记录一致。
终检：`node <树>/scripts/final-gate.mjs <副本>`（不带 --probe-truth），十个副本 exit 都是 4、stderr 空。
  stdout：五个运行原始就逐字节相同。REPORT.md 行数 327 / 212 / 95 / 151 / 89，新旧相同。
  归一办法：把标记行里的 "重入于 <ISO 时间戳>" 换成 "重入于 <TS>"（sed -E 's/重入于 20[0-9]{2}-[0-9]{2}-[0-9]{2}T[0-9:.]+Z/重入于 <TS>/g'）——这是 REPORT.md 里唯一的差异
  （com / cct / soai / wsp 各只差第 175 / 58 / 106 / 50 行；sdlc 没有标记行，原始就相同）。归一后五个运行逐字节相同。
  annotation-dup 行 0 / 0 / 0 / 2 / 0，新旧相同。原件 REPORT.md 都是 LF（tr -cd '\r' 计数都是 0——S42 的前提属实）。
  沿用的人工段：com / cct / soai / wsp 的新件里标记行之后的内容都是原件的逐字节后缀（/tmp/tcf-01/eval/D-tail-check.mjs，38 / 38 / 46 / 40 行）；
  sdlc 原件的边界标题「## audit 使用说明」是最后一节、后面没有人工段，所以新旧都不沿用（stdout 里没有"沿用"的 ℹ 行）。
  S41 的前提：五个 title（取自 original-*.md 文件名）都不含正则元字符——属实。
原始输出：/tmp/tcf-01/eval/D-glossary-{sdlc,com,cct,soai,wsp}-{old,new}.json、D-status-<s>-{old,new}.{txt,json,err,norm}、
  D-status-exits.txt、D-gate-<s>-{old,new}.{txt,err}、D-gate-exits.txt、D-report-<s>-{old,new}.md、D-report-<s>-{old,new}.norm.md

下一项：E

--------------------------------------------------------------------
E TC-F-01 文档卡：S40 五处逐句对代码——成立（两处小的措辞 / 版式问题见"订正建议"）
--------------------------------------------------------------------
(1) adjudicate-prompt.md"全文唯一"新句："界面标签（粗体标签段，例 **推理（Reasoning）**）上的括注不是术语括注……全文唯一不管它，status 与终检也不判它重复；标签照原样留着，台账里照常记「保留」（括注对账两头都算它；判法与例子见 analysis.md「括注重复与界面标签」）。"
  - 标签不进重复判定（同 chunk）：scripts/termbase.mjs duplicateAnnotations（:487-497）`if (onLabel) continue;`——按位置跳过标签段。✓
  - 跨 chunk 也不判：labelOnlyKeys（:469-476）把"至少一处且每一处都在标签段上"的键收成 Set；status.mjs :599-605 与 final-gate.mjs :649-650 组 ledgers 时把这些键从 keep 里减掉再传 findDuplicateKeeps。✓
  - "台账里照常记「保留」（括注对账两头都算它）"：final-gate.mjs 第 6 段 :655-656 expected = ledger.keep ∪ r23、actual = fenceAwareAnnotationMatches(译文)，两头都不减标签段
    （:648 注释原文"下面 G3 括注对账的 expected / actual 不减——标签上的括注照旧两头都算，台账里要有它"；fenceAwareAnnotationMatches :268-273 只剥两种围栏、不滤标签）。
    所以台账里没有它就会被报"未裁定直接括注"——"台账里照常记「保留」"说法正确。✓
  - S40"为什么"里的取证："已交付的 wsp 运行里台账都保留了 «Reasoning»"——只读 grep：adjudications/ 下 «Reasoning» 4 处、译文里 **推理（Reasoning）** 7 处。属实。
  - analysis.md :34 有"## 括注重复与界面标签"小节，内容（行以粗体起头、括注落在开头连着的粗体段里、粗体整句 / 行中加粗 / 表格单元格照判、台账里要有它）与 onLabelSegment 及两处调用一致。✓
(2) B1"围栏（三个反引号 ``` 或三个波浪号 ~~~）"：终检 G3 走 fenceAwareAnnotationMatches，剥 FENCE_BACKTICK_RE 与 FENCE_TILDE_RE 两条（termbase.mjs :325 / :327，:268-273）；兜底扫描 duplicateAnnotations → labelAnnotationMatches 也剥两条（:448-449）。✓
(3) delivery-template.md 两句对 humanTailOf（final-gate.mjs :386-401）与拼装处（:844-847）：
  - "人工段从机器段最后一节之后的第一个二级标题起逐字节沿用"：boundary = AUDIT_HEADING（"## audit 使用说明"，:372），它是机器段最后一个二级标题（:933 最后一个 push）；
    start = boundary 之后第一个 "## " 行；tail = oldLines.slice(start).join("\n") 逐字节。✓
  - "最前面多一行标记，复核后删"：新件 = `${machine}\n${carriedMarker()}${tail}`（:846），标记行 "> ⚠ 以下人工段沿用自旧件（重入于 <ts>，本次终检 PASS|FAIL）——重入后请复核，复核后删除本行"（:404）。✓
  - §三"只沿用从那里到文件末尾的内容，它之前的分隔线等不保留"：slice(start) 从二级标题那一行起，之前的 `---` 不在内。✓（D 项里 com / cct / soai / wsp 四个真实运行沿用的人工段都是原件的逐字节后缀。）
(4) terminology.md：
  - §3 新句"粗体标签段上的括注不进重复判定，判法与例子见 analysis.md"——指向的小节存在且正确（见 (1)）。✓
  - §5 对 consistency.mjs：scanTermHits（:180-205）在 termMask（:132-137，stripMechanical keepLayout + HTML 注释 + 元信息行）上逐处归类成 { prose, proper }；
    buildChecklist（:336-）主表列 prose 项并带"出处"列（renderSites），专名层另列并标"不计入残留数，备查"，stats.termFlags 只含主表；
    "首现括注对不算残留"——掩码走 stripMechanical（它剥括注对；:338-339 注释说明为何不用 proseOnly）；"两列"由 withTermContext（:103-119）补：前者 candidateView(原文) 正文 + 标题行、按 surfaceVariants 整词计，
    后者 stripHeadingAnchors(译文) 里数 declared + aliases；originalText 为 null 时两列 null → 渲染 "—" 并写明"不是 0"。与 §5 新文字逐句相符。✓
  - 压字对照（git diff --word-diff=porcelain）：删掉的只有——开头"适用于 Step 2 候选与落位、义项下发、译者回传归并、Step 4 括注重复、Step 5 keep-list 正文保留、Step 8 清单 ①。"（适用范围一句）；
    §1 第 5 条的例子"——正文 2 次、标题 1 次的专名不能溜过关卡"；§2 的"，关卡形同虚设"；§3 的"——放过真术语括注等于漏掉一次重复检查"；指针"「TC-A 判据」「TC-B 判据」"→"各批判据表"。
    §5 里"与 en-residue 用同一个散文视图"换成"在掩码视图上分两层判"（旧说法自 TC-E-01 起不准，是改对不是删规则）；"局限：形似括注对或裸域名的 glossary 术语…都看不到"一句逐字保留。
    没有规则或"局限"被删。✓  标题只有 §5 改了（"的两列"→"的分层与两列"），其余标题不动。
    （小不符：执行记录说适用范围那句"各节标题里都有步骤号"——§6"义项下发"、§7"译者回传"两个标题没有步骤号，只有名字；适用范围仍可从标题看出，不影响结论。）
(5) scripts/test/README.md：S3b 表 TE1 → TEQ1（:280），表下 :284 带日期说明"2027-01-01 订正（TC-F-01，HANDOFF S40 第 5 条）…"；新节 `## TC-F 判据` 的 TF1–TF5 五行与 HANDOFF §5 对应五行 cmp 逐字节相同
  （/tmp/tcf-01/eval/E-tf-handoff.txt vs E-tf-readme.txt）；`## TC-E 判据` 节内 TE1–TE7 七行新旧 cmp 逐字节相同（E-te-old.txt vs E-te-new.txt）。✓
  （版式：新节标题紧接在 TC-E 的"用例实际所在（2026-12-30）…"那一行后面、没有空行——README 里 26 个二级标题中唯一一个前面没有空行的。见"订正建议"。）
(6) 字节门：terminology.md 5,903B（旧 5,996）、adjudicate-prompt.md 5,229B（旧 4,818）、delivery-template.md 3,410B（旧 3,105）；references/*.md 没有超过 6,000B 的；
  SKILL.md 19,927B，git diff --stat f6e100b e43970d -- SKILL.md 为空（没动）；sizes 单跑 4 / 4。✓ 与执行记录数字一致。
原始输出：/tmp/tcf-01/eval/E-tf-handoff.txt、E-tf-readme.txt、E-te-old.txt、E-te-new.txt

下一项：F

--------------------------------------------------------------------
F 没有兼容分支——成立
--------------------------------------------------------------------
命令：git diff --name-only f6e100b e43970d -- yiyue31-xl-translator/scripts/ ——程序文件只有 final-gate.mjs、status.mjs、termbase.mjs 三个（另四个是测试）。
  git diff -U0 … -- scripts/*.mjs 取全部加进行（共 22 行，已逐行读过，见上），再按 兼容|legacy|旧版|旧结构|backward|回放|replay|披露|disclos|deprecated|版本|version|process.env|argv|命令行选项 扫：0 命中。
逐处看：status.mjs 两处直接换掉正则，没有保留旧路径；termbase.mjs 三处统一到 isSep，没有"旧写法兜底"；final-gate.mjs 的 bare 只用于比较、
  没有按行尾形态分支的开关（mode 的 "unknown-heading" / "heading" 之分是既有的、逻辑未变，只是比较前去了 \r）。没有为旧结构 / 旧版本留的兼容分支、披露规则或回放模式。

[检查点] 06:55 被用量上限打断，11:17 续做。续做前核过：mut 树与 new 树 diff -rq 为空；HEAD 仍是 e43970d、工作区干净；refined-stock porcelain 0 行。
A–F 的材料都在盘上（A1-run-*.log、A2-*、B-red-*、C-*、D-*、E-*）。不重做 A–F。

下一项：G

--------------------------------------------------------------------
G 登记属实——代码、测试、数字全部属实；HANDOFF 里有四处"状态没跟上"的登记不符（见下，都是文档登记，不涉及代码）
--------------------------------------------------------------------
对 git（/tmp/tcf-01/eval/G-commits.txt）：
  提交链 f6e100b → d662e1e（规划与立卡）→ f8308d8（TC-F-02）→ 5f67a2e（TC-F-03）→ 5abc3fe（TC-F-04）→ 18b8b2d（TC-F-05）→ d625f73（TC-F-01）→ e43970d（状态）
  ——与 §0.1 提交表 :117–:123、§7 的顺序一致。各提交动的文件（--numstat，只看技能目录）：
    d662e1e  HANDOFF +133/−22、plan-TC-F.md +197（新文件）——"没有改代码、测试与运行时文档" ✓
    f8308d8  HANDOFF +5/−3、status.mjs +3/−2、status.test.mjs +40/−0——"只动两个文件" ✓
    5f67a2e  HANDOFF +5/−3、final-gate.mjs +8/−5、final-gate.test.mjs +54/−0——"+8 / −5" ✓
    5abc3fe  HANDOFF +7/−5、termbase.mjs +10/−6、termbase.test.mjs +35/−0——"+10 / −6""+35" ✓
    18b8b2d  HANDOFF +5/−3、handoff.test.mjs +18/−5、termbase.test.mjs +11/−0——"+18 / −5""+11" ✓
    d625f73  HANDOFF +7/−5、adjudicate-prompt 2/2、delivery-template 2/2、terminology 6/6、test/README 17/1——"只动四份文档加 HANDOFF 的登记" ✓
    e43970d  HANDOFF +3/−2——"只动 HANDOFF" ✓
对我自己的实跑：
  §0.1 各行与 §4.8 执行记录里的数字逐条对：TC-F-02 123 / 123、恰红 TF2-1 / TF2-2、⚠ 行 1 / 1 / 1 / 3 / 1（A1、B、D）✓；TC-F-03 96 / 96、恰红 TF3-1 / TF3-2、
  REPORT 327 / 212 / 95 / 151 / 89 行、退出码都是 4、annotation-dup 0 / 0 / 0 / 2 / 0（B、D）✓；TC-F-04 "落进仓库时这一笔是 120 条"——我在 5abc3fe 的树上实跑 termbase 120 / 120
  （另 status 123、final-gate 96）✓；TC-F-05 termbase 121、handoff 23——18b8b2d 的树上实跑 ✓；TC-F-01 的字节 5,903 / 5,229 / 3,410 / 19,927、sizes 4 / 4、591 / 591（A1、E）✓。
  TC-F-01 执行记录里压字的账：四处净省 157B（60 + 57 + 21 + 19，我自己量得 60 / 57 / 21 / 19——指针那一处记的是 37 → 18，我连"的"字量是 40 → 21，省的都是 19）✓；
  "§3 那句与标题净增 92B" = 加的那句 83B + 标题 9B（毛增；动机 57B 已算在 157 里）；§5 正文净增 117B（我连标题量 +126，减标题 9 = 117）✓；适用范围那句 145B ✓；
  总账 −157 + 92 + 117 − 145 = −93 = 5,996 − 5,903 ✓。
  §5 TF1–TF5 与 README 逐字相同（E）；§6"583 → 591（status +2、final-gate +2、termbase +4）"与 A1 / A2 一致 ✓；§7 顺序 ✓；§8 第 1–4 条由 A–E 逐条成立 ✓。
  顺带核的订正：TF2 行与 TC-F-02 卡面"任务产出"已是"直接判路径"（计划 v0 的"转义元字符"说法已换掉）✓。
  docs/WORKLOG.md 没有批 F 条目（grep 为 0）——按流程在评估记录入库时才加，不算缺陷 ✓。§13 历史里批 F 只有"规划与立卡"一条、没有五张卡执行的条目——
  批 E 的各卡条目也是在评估记录 / 收官那一笔才补的（75f35bc、ed518b7、9b2d530 三笔都没加 §13），同理不算缺陷，入库时一并补。
登记不符（HANDOFF e43970d；都是"状态没跟上"，不是数字错）：
  (1) §4.8 小节标题 :1550 "### 4.8 批 F 的卡（TC-F-01 至 TC-F-05，2027-01-01 立卡；五张都待开始）"——五张卡的状态行都是"做完…留给整批评估复核"。立卡时的标题没改。
  (2) 一句话现状 :152 的粗体引子"**批 F 已立卡、接着做**"与 :150"第 40 条是当前状态——批 F 已立卡、接着做"、第 40 条 :192 的标题"批 F 已立卡（2027-01-01），接着做……**接着做**：逐卡落进仓库…"——
      而 :152 正文已写"五张卡都已落进仓库（…）；完整套件 591 / 591；**整批评估进行中**"。e43970d 的提交说明说"一句话现状写明评估进行中"——正文写了，引子、:150 与第 40 条没跟上。
  (3) "对表" :197 "`git log --oneline` 从新到旧应是——批 F 规划与立卡（2027-01-01，本文这一笔；…）、批 E 收官…"——停在 d662e1e 那一笔，之后六笔（f8308d8 … e43970d）不在表里。
  (4) §6 :1784 "五种无害改写会红"——S44（:1027）、卡面 (a)（:1603）、执行记录（:1607）、§0.1 :121、第 40 条 :192 与 plan-TC-F.md 的卡面（:129）都是实测的"四种"
      （换序、单引号、去分号、命名空间导入）。"五种"是 backlog #40（:298，TC-E-08 评估）的原话，第五种"行尾注释提到三反引号"在计划 v1 的卡面里已明确"改前就是绿的，不算进来"；
      §6 自称"立卡时的预估"，但这个数与同文的规格 / 卡面不一致。plan-TC-F.md :27 与 :152 同样写"五种"。
  小处：:1 标题行"批 F（…）2027-01-01 已立卡"——属实但没反映五张已落库；:123 写评估的原始输出在 `out/`——实际我与 report.txt 并排放在 /tmp/tcf-01/eval/ 下。

下一项：H

--------------------------------------------------------------------
H 逐行读代码——三处程序改动都对；TC-F-05 改写后的 TE7-10 有一处规格之外的漏网（含反引号的正则字面量取不到——"``` 围栏正则的第二份"抓不住）→ 应修
--------------------------------------------------------------------
材料：/tmp/tcf-01/eval/h2-variants.mjs、h3-tail.mjs、h4-more.mjs、h5-sep-oldnew.mjs；原始输出 C-H-backtick-second-{new,old}.tap、C-H2-*.tap。mut 树试完已还原（diff -rq mut new 为空）。

H1 status.mjs（S41）
  改动只有两行 + 一行注释。边界：fs.existsSync 对含 NUL 的路径返回 false 不抛（实跑）、对含 "/" 的名字片段返回 false 不抛；同名的是目录时返回 true——旧写法（readdir 列表 .some）对目录也是 true，语义同。
  title 来自 original-*.md 的文件名，到不了 "/" 或 NUL。全仓库再 grep "把 inv.title 拼进正则"：0 处（status.mjs :467 / :489 只是把 title 拼进 path.join，正则作用于文件内容）——"两处是全部"属实。
  与旧写法的差别只在：标题含元字符（修的洞）、同名符号链接损坏时（旧 true 新 false，新更合理）。

H2 final-gate.mjs 的 humanTailOf（S42）
  bare 只去行尾一个 \r，三处比较与 from 都走 bare，tail 仍取原行。实跑八种旧件（h3-tail.mjs，新旧对照）：
    全 LF：新旧相同；全 CRLF：新 heading、tail === CRLF(TAIL)，旧 unknown-heading 且把旧机器段当人工段（修的洞）；
    只有边界标题那一行带 \r：新正确，旧走兜底；只有人工段二级标题带 \r：新旧都 heading，但旧的 from 带 \r、新的不带；
    机器段 LF + 人工段 CRLF、机器段 CRLF + 人工段 LF：新都正确；CRLF 且无边界标题：新走兜底、from 不带 \r（兜底语义既有，未变）；
    边界标题带尾随空格（LF）：新旧都走兜底（既有行为，不是本批的事）。
  CRLF 二次重入幂等（h4-more.mjs (a)）：第一次重入后的新件（机器段 LF + 标记行 + CRLF 人工段）再 humanTailOf → mode heading、tail 与第一次逐字节相同、标记行仍只有一行。
  TE5-7 的前提："audit 使用说明" 在 final-gate.mjs 里新旧都恰 1 次（新加的注释没写出它）。

H3 termbase.mjs 的 isSep（S43）
  边界格实跑（h4/h5，新旧对照）：首列全空白（""）→ 不是分隔行（新旧同）；只含冒号 ":::" → 是；只含等号 "===" → 不是（新旧同）；" :  :  " → 是（新；旧不是）；
  "-\u00A0-"（NBSP，JS 的 \s 含它）→ 是（新；旧不是）；"| - - - |" → 是（新；旧不是——S43 的目标形态）。"首列全空白、次列短横"→ 只看首列，不是分隔行（新旧同）。
  变化只在"该认的分隔行形态"方向，与 S43 一致；去空白只去空白（=、x 不会因此变分隔行）。

H4 handoff.test.mjs 的 TE7-10（S44 第 2 条）——发现一处漏网
  认正则字面量的那条正则 `/\/(?:\\.|\[(?:\\.|[^\]])*\]|[^\/\\\n"'`[])+\/[gimsuy]*/g`，字符类把反引号排除了（意图是"不跨引号 / 模板串"）。后果：任何含反引号的正则字面量都取不到——
  而 ``` 围栏正则一定含反引号。实跑（C-H-backtick-second-*.tap）：在 handoff.mjs 里加 `const BACKTICK_LOCAL = /```[^\n`]*\n?[\s\S]*?```/g;` 并在 projectionFor 里用它替代 FENCE_BACKTICK_RE——
  新断言 23 / 23 全绿（漏网），旧断言（code.includes("```[")）恰红 TE7-10。点号写法 /```.*?```/gs、`{3}` 写法同样取不到。
  卡面 (c) 的 M2 / M3 用的都是 ~~~ 围栏（波浪号不在排除类里，所以恰红），这条盲区没被任何变异点到。
  按 S44 / TF5 的说法"第二份围栏正则按正则字面量认"、"不留第二份"，对反引号那一半不成立；按 backlog #40 的方向（"易碎的方向是假红、不是假绿"），这是改写带进来的假绿。
  其它写法实跑（C-H2-*.tap）：多行具名导入 绿 ✓；别名导入（as BB / TT）绿 ✓；导入行尾注释 绿 ✓；行尾注释里写 "/~~~/，" 或 "/```[\s\S]*?```/" 绿 ✓（注释的 // 先把 / 配走）；
  正则字面量含 ["'] 或 `{3}` 但无连续围栏 绿 ✓。
  "具名导入函数 + 命名空间导入围栏常量"的混用写法（import {…} from "./termbase.mjs"; import * as tb from "./termbase.mjs"; 用 tb.FENCE_*）：误红——named 先命中、其中没有两条围栏名。
  少见的写法、假红方向，S44 没覆盖；见"观察"。
  按字面不算的两种（S44 自己的规定）：new RegExp("~~~…") 字符串构造 → 绿；`{3}` 拼法 → 绿。见"观察"。
  另外：只去掉导入里的名字不补本地定义 → 12 条红（与卡面括号里的说法一致，C 项已记）。

下一项：总结论与"应修 / 观察 / 订正建议 / 时间"

====================================================================
总结论：有条件通过——五张卡的 (a)(b)(c) 与 S40 五处在我自己的实跑上全部成立（591 / 591、红名单与变异逐条恰红、五个运行新旧逐字节相同、文档逐句对得上代码）；
        但 TC-F-05 改写后的 TE7-10 对"``` 围栏正则的第二份"全绿（含反引号的正则字面量取不到；旧断言抓得住）——与 S44 / TF5 的说法不符，是一处假绿；另 HANDOFF 有三处状态没跟上的登记。
        条件：修 TE7-10 的字面量匹配并补一条反引号变异进卡面 (c)；评估记录入库时一并刷新 HANDOFF 的几处状态。
====================================================================

应修（与卡面 / 规格 / 登记不符的实质问题）
1. 位置：yiyue31-xl-translator/scripts/test/unit/handoff.test.mjs 的 TE7-10（e43970d 约 :504–:522），"不留第二份"那一条认正则字面量的正则
       /\/(?:\\.|\[(?:\\.|[^\]])*\]|[^\/\\\n"'`[])+\/[gimsuy]*/g
   问题：字符类把反引号排除了，任何含反引号的正则字面量都取不到——``` 围栏正则一定含反引号，所以"``` 围栏正则的第二份"永远不会被判红。
       实跑：handoff.mjs 加 `const BACKTICK_LOCAL = /```[^\n`]*\n?[\s\S]*?```/g;` 并用它替代 FENCE_BACKTICK_RE → 新断言 23 / 23 绿；旧断言恰红 TE7-10
       （C-H-backtick-second-{new,old}.tap）。S44 第 2 条"字面量里出现三个反引号或三个波浪号才算第二份"、TF5"第二份围栏正则按正则字面量认"对反引号那一半不成立。
       卡面 (c) 的 M2 / M3 都是 ~~~ 围栏，所以没暴露。
   建议改法：把反引号从排除类里拿掉（`[^\/\\\n"'[]]`——排除 " 与 ' 已足以不跨字符串字面量；handoff.mjs 里没有含 "/…/" 的模板串，改后四种无害改写仍应全绿，跑一遍确认）；
       或另加一条不依赖那条正则的直接检查（注释行与 `"```"` 字符串字面量之外的 ``` 都算第二份）。无论哪种，给卡面 (c) 补 M4"本地定义一份字面相同的 ``` 围栏正则并用它 → 恰红 TE7-10"，
       在 HANDOFF 的 TC-F-05 卡面、执行记录、§0.1 :121、§11 第 30 条登记；条数不变（handoff 仍 23）。
2. 位置：docs/term-consistency/HANDOFF.md（e43970d）——三处"状态没跟上"的登记，与同一文档里的状态行 / 正文 / git 不符：
       :1550 小节标题"五张都待开始"（五张卡的状态行都是"做完"）；:152 一句话现状的粗体引子"批 F 已立卡、接着做"与 :150、第 40 条 :192 的标题 / "接着做：逐卡落进仓库…"（:152 正文已是"五张卡都已落进仓库…整批评估进行中"）；
       :197"对表"停在"批 F 规划与立卡（本文这一笔）"，之后六笔不在表里。
   建议改法：评估记录入库那一笔一并改——标题改"五张都做完（2026-01-01）"；引子 / :150 / 第 40 条改成与正文一致；对表列出 d662e1e … e43970d 七笔。

观察（不要求修）
- TE7-10 对"具名导入函数 + 命名空间导入围栏常量"的混用写法会误红（named 先命中、其中没有围栏名）。少见、假红方向。
- 按字面不算第二份的两种写法实测都绿：new RegExp("~~~…") 字符串构造；`{3}` 拼法（/`{3}[\s\S]*?`{3}/）。S44 自己的规定，记下备查。
- 既有、与本批无关：derive-bilingual.test.mjs 与 merge.test.mjs 各有一条同名用例"CLI：真实执行（产物落盘 + stdout 结论），非静默空转"（A2）。
- 既有、与本批无关：scripts/test/unit/verify-mech.test.mjs :31 require ../../../../yiyue31-translator/scripts/verify-mechanical.js——单拷 yiyue31-xl-translator 一个目录跑不了它自己的整套（文件级失败）。
  仓库里没事；写进 run.sh 的注释或 README 一句"整套要在 monorepo 根的布局下跑"会省下一个人的十分钟。
- 既有：fs.existsSync 对同名目录返回 true（旧的 readdir 写法同样 true）；humanTailOf 对边界标题带尾随空格的旧件走兜底（新旧同）。
- sdlc 运行重入不沿用人工段：原件的边界标题是最后一节、后面没有人工段——新旧同，合理。

订正建议（措辞、数字、登记上的小错）
- HANDOFF :1784（§6"批 F"）"五种无害改写会红"→"四种"；plan-TC-F.md :27、:152 同样（第五种"行尾注释"在计划 v1 卡面里已排除）。
- HANDOFF :123 写评估的原始输出在 `out/`——实际与 report.txt 并排放在 /tmp/tcf-01/eval/ 下。
- HANDOFF :1 标题行"批 F（…）2027-01-01 已立卡"——属实，但可补"五张已落库"。
- HANDOFF TC-F-01 执行记录"各节标题里都有步骤号"——§6"义项下发"、§7"译者回传"两个标题没有步骤号。
- HANDOFF TC-F-01 执行记录"§3 那句与标题净增 92B"是毛增（83 + 9；动机 57B 已算在 157 里）——数字对，"净"字不准。
- scripts/test/README.md：`## TC-F 判据` 标题前缺一个空行（TC-E 的"用例实际所在"那一行后直接接标题）——全文 26 个二级标题里唯一一个。

时间与没做完的项
- 06:43 开始，06:55 被用量上限打断（A–F 已写完），11:17 续做 G、H 与收尾，11:3x 写完；实际用时约 30 分钟。A–H 八项都做完，没有未完成的项。
- 没做 / 不必做的：plan-TC-F.md 的 §2 取证与 §8 评审记录只在对"五种"时翻过，没有逐条核；TC-F-01 执行记录 ⑦（主会话的 README 拼装脚本出错）是易失材料，无法核；
  主会话在 /tmp/tcf-01/ 的工作材料没有参考（结论全部来自我自己的实跑）。
- refined-stock 全程只读：跑前 / 跑后 porcelain 都是 0 行；仓库没有 commit / checkout / 改文件（HEAD 仍是 e43970d，工作区干净）。

（报告完）

====================================================================
（以上是报告；以下是任务书原样）
====================================================================

批 F 整批评估——任务书（2027-01-01）
====================================

你是独立评估者。对象：yiyue31-xl-translator 技能的"术语一致性改进批 F"（五张卡：TC-F-01 至 TC-F-05）。
这一批五张卡都由主会话自己实现、没有逐卡评估——你是唯一的一双外部眼睛。任务书只给材料与清单，不给结论；下面"附"里执行记录中的数字是主会话的自述，正是要你核的对象。
你不改仓库、不提交；产出是一份纯文本报告。请用中文写。

一、硬规矩
1. 仓库只读。仓库根：/home/claude/skills/yiyue31-skills（技能在它下面的 yiyue31-xl-translator/，分支 master）。评估对象是提交 e43970d（HEAD；先 git log 确认）。不要在这个仓库里 git commit / checkout / stash / reset / 改文件。
   要跑代码就把树拷出来，全部放在 /tmp/tcf-01/eval/ 下（自己建子目录）：
     cd /home/claude/skills/yiyue31-skills && mkdir -p /tmp/tcf-01/eval/new && git archive e43970d ./yiyue31-xl-translator | tar -x -C /tmp/tcf-01/eval/new
     （改前的树同理：git archive f6e100b ./yiyue31-xl-translator | tar -x -C /tmp/tcf-01/eval/old——注意必须用这种"pathspec"写法，`git archive <rev>:./路径` 是空的。）
2. refined-stock 只读。五个已交付运行在 /home/claude/project/refined-stock/xl-translator/ 下，短名与目录：
     sdlc = AI-Native-SDLC-playbook-r2    com = commerce-agents-anatomy    cct = how-the-claude-code-team-does-code-review
     soai = State-of-AI-Report-2026       wsp = weight-space-programming
   绝不在那个目录里跑任何会写文件的命令（status、final-gate 等会往运行目录里写东西）。先 cp -a 到 /tmp/tcf-01/eval/runs/ 下再跑；跑前、跑后各看一次
     git -C /home/claude/project/refined-stock status --porcelain
   两次都应当是 0 行——把两次的实际行数写进报告。
3. 测试严格串行：一次只跑一个 `node --test <一个文件>` 或一个 CLI；不要同时开多个 node 进程，也不要并行派 subagent（本机内存很小）。
4. 不写 .md 文件。报告与检查点都是纯文本，放在 /tmp/tcf-01/eval/ 下。
5. 边做边写：每做完一项就把这一项的结论与证据追加进 /tmp/tcf-01/eval/report.txt，并在文件末尾留一行"下一项：…"；报告写完了再做最后的自查。
   （用量上限随时可能打断你——打断后你上一条回复会丢，只有盘上的东西算数。）
6. 看很长的文件（docs/term-consistency/HANDOFF.md 有很多几千字的行）时按行号取、用 cut 限定宽度，别整行整行地打印。
7. 发现与这批卡无关的既有问题，单列在"观察"里，不混进这批的结论。

二、材料
- 交接文档：yiyue31-xl-translator/docs/term-consistency/HANDOFF.md（e43970d）。相关位置：§0.1 提交表（批 F 各行）、§2 的 D38–D40、§3 的 S40–S44、§4.8 的卡面与执行记录、§5 的 TF 表、§6 的"批 F"、§7 的顺序、§8 的批 F 那一块、§11 第 30 条。
  关键几段逐字附在本任务书末尾（"附"），行号是 e43970d 上的。
- 计划：yiyue31-xl-translator/docs/term-consistency/plan-TC-F.md（§2 取证、§8 评审记录）。
- 改前的树：f6e100b（tag yiyue31-xl-translator/v0.8.0 所在的提交，583 条）。批 F 的提交：d662e1e（计划 v1 与立卡）、f8308d8（TC-F-02）、5f67a2e（TC-F-03）、5abc3fe（TC-F-04）、18b8b2d（TC-F-05）、d625f73（TC-F-01）、e43970d（状态）。
- 主会话自己的工作材料在本机 /tmp/tcf-01/（mut.mjs、runs/、compare.mjs 等；易失）。你可以拿来参考做法，但结论必须来自你自己实跑的输出。

三、清单（HANDOFF §11 第 30 条的展开；每项都要有你自己跑出来的证据）
A. 整套与基线对账
   A1 在 e43970d 的拷贝上自跑 `bash scripts/test/run.sh`（它会串行跑 15 个文件）：退出码、总条数、每个文件的条数。
   A2 基线对账 583 → 591：分别在 f6e100b 与 e43970d 的拷贝上取得全部用例名（例如逐文件 `node --test --test-reporter=tap <文件>` 取 `ok` / `not ok` 行的名字），按名字集合比较：旧名是否都还在（唯一允许的差异：§6"批 F"里登记被改写的那一条 TE7-10）；新增的是否恰为 8 条、是哪些；有没有被删或被改名的。
   A3 既有断言是否零改动：`git diff f6e100b e43970d -- yiyue31-xl-translator/scripts/test/` 里，被修改或删除的既有断言行有哪些（除了登记的那一条）；夹具有没有被改。
B. 四张代码 / 用例卡的 (a)：红名单
   把各卡的新测试文件（e43970d 上的版本）放进 f6e100b 的拷贝，逐文件跑：恰好红的是哪些用例？与卡面 (a) 逐条对。
C. (c)：变异
   按每张卡卡面 (c) 的文字自己构造变异（在 /tmp/tcf-01/eval/ 下的一份 e43970d 拷贝上改），每条变异跑它点名的测试文件，记下红的用例名；与卡面 (c) 与执行记录里的说法逐条比（"恰红"就是只有那几条红）。改完一条、还原，再做下一条。
D. (b)：五个已交付运行的新旧对拍
   每个运行两份 /tmp 拷贝（旧树 f6e100b 跑一份、新树 e43970d 跑一份），比较：
     - `node <树>/scripts/status.mjs <运行>`：人话输出（去掉带"推导时间"的那一行）、`--json`、退出码；
     - `node <树>/scripts/final-gate.mjs <运行>`（不带 --probe-truth）：stdout、跑完后的 REPORT.md、退出码；
     - glossary 解析：`parseGlossary` 与 `parseGlossaryContexts`（scripts/termbase.mjs 导出）对运行目录里 glossary-*.md 的输出（JSON）。
   归一时间戳与路径后新旧是否逐字节相同（把归一的办法写出来）。
E. TC-F-01 文档卡：S40 五处逐句对代码
   - adjudicate-prompt.md"全文唯一"新加的那句，对 scripts/termbase.mjs 的 labelAnnotationMatches / duplicateAnnotations / labelOnlyKeys 与 scripts/final-gate.mjs 第 6 段（expected / actual）核：说的每一件事代码都做了吗（标签不进重复判定；标签上的括注两头都算、台账里要有）？
   - B1 那句的"两种围栏"对不对。
   - delivery-template.md 新写的两句对 final-gate.mjs 的 humanTailOf（从哪里起沿用、沿用什么、标记行长什么样）。
   - terminology.md §5 对 consistency.mjs 的 buildChecklist / scanTermHits / termMask；§3 新句指向的小节在不在、说的对不对。
   - scripts/test/README.md：S3b 表里 TE1 是否已改成 TEQ1 且带日期的说明在；新节 `## TC-F 判据` 的 TF1–TF5 五行是否与 HANDOFF §5 逐字相同；`## TC-E 判据` 七行有没有被动。
   - 字节门：sizes 4 / 4；`references/*.md` 单件 ≤ 6,000B；`SKILL.md` 没动（git diff f6e100b e43970d --stat）。
   - terminology.md 被压掉的句子（对照 f6e100b 版）：压掉的是不是只有例子、解释与复述——有没有规则或"局限"被删；加进来的话是否属实。
F. 没有兼容分支：`git diff f6e100b e43970d -- yiyue31-xl-translator/scripts/*.mjs` 里有没有为旧结构 / 旧版本留的兼容分支、披露规则或回放模式。
G. 登记属实：HANDOFF §0.1 提交表（批 F 各行）、§4.8 的状态行与执行记录、§6"批 F"里的说法，逐条对 git（提交哈希、每个提交动了哪些文件、增删行数）与你自己的实跑（条数、红名单、变异结果、字节数）核对，列出每一处不符。
   （docs/WORKLOG.md 此时还没有批 F 的条目——按流程它在评估记录入库时才加；确认这一点并写进报告，不算缺陷。）
H. 逐行读代码
   `git diff f6e100b e43970d -- yiyue31-xl-translator/scripts/` 的每一处改动，逐行读，自己想边界情形去试（在 /tmp 的拷贝上）。例如：标题里有路径分隔符或空字节时 fs.existsSync 那两处；旧 REPORT.md 里行尾混用（只有一些行带 \r）、只有边界标题那一行带 \r 时 humanTailOf；首列是全空白、或只有冒号 / 等号的表格行过 isSep；TE7-10 的新断言——再想两三种卡面没列的写法（无害的与真有第二份的各一些），看它会不会误红或漏网。卡面之外想到的也算。

四、报告（/tmp/tcf-01/eval/report.txt，纯文本，中文）
第一行：结论——"通过" / "有条件通过" / "不通过"，一句话理由。
然后 A–H 每项：这一项的结论（成立 / 不成立 / 部分成立）、你跑的命令、关键输出与数字、原始输出存在哪个文件。
再后："应修"（每条：位置、问题、建议改法——只列与卡面、规格、登记不符的实质问题）；"观察"（不要求修）；"订正建议"（措辞、数字、登记上的小错）。
最后：你用掉的时间与有没有没做完的项（没做完的明说）。
最终回复只要三样：结论一行、应修几条、报告路径。其余都在报告里。

====================================
附：HANDOFF（e43970d）逐字摘录
====================================

【附 1】§2 的 D38–D40（:480–482）
| D38 | （批 F 规划，2026-12-31；用户对"小批：十条做、三条不动"回"同意"）要定口径的三条不动：backlog #29（标题行括注两侧口径不对称——5 个 chunk 各差 1、告警集合不变）、#32（粗体小标题被当界面标签豁免）、#39（审校结论前缀的边角写法） | 用户同意主会话的建议；真实运行里报出来再议 |
| D39 | （批 F 规划）`terminology.md` 离字节门 4B：不抬门，压着写——只压解释历史的半句与复述（S40 第 4 条点名四处），规则与局限一条不删（照批 B 的 TC-B-06，§10） | 门是设计约束，不是技术选择 |
| D40 | （批 F 规划）过程四处从简（`plan-TC-F.md` §7）：主会话实现、一位评审者、不逐卡派评估、每卡一笔提交——用户 2026-12-31 要自己执行、不逐步请示、尽快做完；红跑、变异、新旧对拍与整批评估照做 | 用户的明确要求优先于先例；独立性由整批评估的那一位补 |

【附 2】§3 的 S40–S44（:1004–1028）
### S40 文档补句五处（TC-F-01；`references/adjudicate-prompt.md`、`references/delivery-template.md`、`references/terminology.md`、`scripts/test/README.md`；不改程序）

1. `adjudicate-prompt.md`"全文唯一"一条加例外：界面标签（粗体标签段，例 `**推理（Reasoning）**`）上的括注不是术语括注——全文唯一不管它，status 与终检也不判它重复；标签照原样留着，台账里照常记「保留」（括注对账两头都算它，`analysis.md`「括注重复与界面标签」）。为什么：程序自 S34 起不判它重复，提示却还写"再现时一律删除标记"——照字面做会把后几节的标签改成 `**推理**`（已交付的 wsp 运行里台账都保留了 «Reasoning»，没有照提示删）。
2. `adjudicate-prompt.md` 的 B1：围栏写成两种（三个反引号或三个波浪号）。为什么：S32 之后两种围栏都剥。
3. `delivery-template.md`：(a) 开头"追加语义"那一句里"终检重入时会被机器渲染整体覆盖重生成，属预期——判据只在机器段"改成现行行为——重入时机器段重新生成，人工段从第一个二级标题起逐字节沿用、最前面多一行标记（复核后删）；(b) §三 补一句：人工段从机器段最后一节（边界标题那一节）之后的第一个二级标题（`## `）写起，重入终检时只沿用从那里到文件末尾的内容，它之前的分隔线等不保留。为什么：写人工段的人看的正是这份模板；S36 之后旧说法与程序相反。
4. `terminology.md`：(a) §3 补一句——粗体标签段上的括注不进重复判定，判法与例子见 `analysis.md`；(b) §5 按 S32 改写——① 分两层（主表只列正文裸英文、带出处；专名 / 标识符里的命中另列、不计入残留数），两列的数法与局限不变；(c) 开头"判据在……「TC-A 判据」「TC-B 判据」"改成"各批的判据表"。文件离单件 6,000B 的门只有 4B：加字的同时压措辞——只压解释历史的半句与复述，规则与局限一条不删（D39）——点名压这四处：§1 第 5 条末尾的例子（"正文 2 次、标题 1 次的专名不能溜过关卡"，60B）、§3 的动机半句（"放过真术语括注等于漏掉一次重复检查"，57B）、§2 的"，关卡形同虚设"（21B）、开头只指向两批判据的指针（约 25B）；要加的约 125B；改完仍 ≤ 6,000B。
5. `scripts/test/README.md`：`## S3b 判据` 表里的 TE1 改编号 TEQ1（E1+Q2 那条用例钉），表下加一句带日期的说明。为什么：与 `## TC-E 判据` 的 TE1 撞号；批 E 的 TE1–TE7 在判据表与 83 条用例名里通用，不动。

### S41 status 的标题不再拼进正则（TC-F-02；`scripts/status.mjs`、`scripts/test/unit/status.test.mjs`）

`inv.globals.delivered` / `bilingual` 两处不再经正则，直接判文件在不在（`fs.existsSync(path.join(dir, ``translated-${inv.title}-zh.md``))`，bilingual 同构）——没有正则，就没有要转义的东西。为什么：原先把标题直接拼进 `new RegExp`，标题含成对的括号时括号被当成分组、文件名对不上，永远判"未交付"；含不成对的括号时 `new RegExp` 直接抛错——`scanWorkdir` 还被 final-gate / handoff / merge / derive-bilingual 直接调用，不只 status 崩。五个已交付运行的标题都不含元字符，判定不变。（v0 写的是"把元字符转义"；评审核过两处是全部、转义可行。v1 改成直接判路径——更简单，同一个洞一起堵上。）

### S42 终检沿用人工段认 CRLF（TC-F-03；`scripts/final-gate.mjs`、`scripts/test/unit/final-gate.test.mjs`）

`humanTailOf` 比行之前先去掉行尾的 `\r`——边界标题那一行、二级标题的判定、机器段的二级标题集合，三处都比去了 `\r` 的行；沿用的人工段本身逐字节不动（旧件里的 `\r\n` 留着），`from`（ℹ 行里的标题名）取去了 `\r` 的那一行。为什么：CRLF 的旧 `REPORT.md` 现在找不到边界标题、旧机器段的行又都不在机器段集合里——整个旧机器段连同人工段被当成人工段沿用。final-gate 自己写出的文件是 LF，五个已交付运行也都是 LF，判定不变。

### S43 glossary 分隔行判法统一（TC-F-04；`scripts/termbase.mjs`、`scripts/test/unit/termbase.test.mjs`）

`glossaryRows` 判"首列是不是分隔行"的三处——表头判定（第一条分隔行）、数据区跳行、第二张表的表头判定——同一条：首列去掉所有空白后命中 `SEPARATOR_RE`。为什么：S38.1 只换了数据区那一处，另两处只去首尾空白——带内部空白的分隔行（短横之间夹空格）作第一条或第二张表的分隔行时，表头行会成幻影条目。五个已交付词表各只有一条不带空白的分隔行，解析不变。

### S44 用例一补一放宽（TC-F-05；只动测试——`scripts/test/unit/termbase.test.mjs`、`scripts/test/unit/handoff.test.mjs`）

1. 钉子：`candidateView` 也剥大写 / 混合大小写的 HTML 标签（`<IMG ALT="X">`、`<Br>`）——属性里的文字不进正文视图。钉的是现行 `HTML_TAG_RE`；不改它。
2. TE7-10 放宽（既有断言被改写，§6"批 F"登记）：导入那一条认任一次序与两种引号，命名空间导入也算（要求代码里用了两条围栏常量）；"不留第二份"那一条改成只认代码里的正则字面量——注释行不算，字面量里出现三个反引号或三个波浪号才算第二份；字符串字面量里的围栏不算（`handoff.mjs` 渲染投影时用的 `"```"` 不是正则）。为什么：原断言钉的是字面形式而不是事实——单引号、换序、去分号、命名空间导入这四种无害改写会红，而点号写法的第二份围栏正则又抓不住。

【附 3】§4.8 批 F 的卡（:1550–1608）
### 4.8 批 F 的卡（TC-F-01 至 TC-F-05，2027-01-01 立卡；五张都待开始）

批名与卡号以 `plan-TC-F.md` v1 为准。规格 S40–S44 在 §3，判据 TF1–TF5 在 §5，基线影响在 §6（"批 F"），顺序在 §7，完成定义在 §8，评估清单第 30 条在 §11。**这一批的过程从简（D40，`plan-TC-F.md` §7）：五张卡都由主会话实现（不派实现 subagent），不逐卡派评估——一位评估 subagent 在整批评估里查完每张卡的 (a)–(c)；每张卡一笔提交（代码、测试与登记同笔）。**红跑、变异、五个运行的新旧对拍照做。每张卡的"任务产出"与评估标准的 (a)–(c) 逐字取自计划的 §3；"改前必须红"按断言逐条说，以红绿清单为准，计划或卡面有错就在 §10 订正。

**TC-F-01 文档补句五处**
- 状态: 做完（2027-01-01；主会话实现，没有第二双眼睛）——留给整批评估复核
- 规格: S40
- 任务产出: `references/adjudicate-prompt.md` 两句、`references/delivery-template.md` 两处、`references/terminology.md` 三处（压字后 ≤ 6,000B）、`scripts/test/README.md` 的 TEQ1 与新节 `## TC-F 判据`（TF1–TF5，照 `## TC-E 判据` 的体例；这张卡排在最后，条数那时已定）。
- 评估标准:
  - (a)：每一句对着代码核——标签例外对 `labelAnnotationMatches` 与终检第 6 段 expected / actual 不减的说法；两种围栏；`humanTailOf` 的取法（从边界标题之后的第一个二级标题起）；① 的两层与出处列（S32）。
  - (b)：字节门——三份 references 单件 ≤ 6,000B、`SKILL.md` 不动；`sizes` 4 / 4。
  - (c)：无（文档卡没有变异）；`## TC-E 判据` 那张表的七行不动（改的是 S3b 表的一行）。
- 评估方法: 主会话做（照 TC-E-09 的做法）；留给整批评估复核。
- 执行记录（2027-01-01，主会话）: ① 改动：五处照 S40。(1) `adjudicate-prompt.md`"全文唯一"一条末尾加界面标签例外（粗体标签段上的括注不是术语括注——标签逐节重复是版式定的，删不掉；全文唯一不管它，status 与终检也不判它重复；标签照原样留着，台账里照常记「保留」，括注对账两头都算它；判法与例子指向 `analysis.md`「括注重复与界面标签」）；(2) B1 的围栏写成"三个反引号或三个波浪号"；(3) `delivery-template.md` 开头"追加语义"那一句改成"重入时机器段重新生成；人工段从机器段最后一节之后的第一个二级标题起逐字节沿用，最前面多一行标记，复核后删"，§三 补一句人工段从机器段最后一节（边界标题那一节）之后的第一个二级标题写起、重入只沿用从那里到末尾的内容；(4) `terminology.md` §3 末尾加一句指向标签例外，§5 改写成分两层（主表只列正文裸英文、带出处；专名 / 标识符里的命中另列、不计入残留数；判定在掩码视图上做），开头的判据指针改成"各批判据表"；压字不止点名的四处——点名的四处（§1 的例子、§3 的动机半句、§2 的"，关卡形同虚设"、判据指针）净省 157B，不够：§3 那句与标题净增 92B、§5 净增 117B，所以另压一处复述——开头那句分步的适用范围（145B，各节标题里都有步骤号），规则与局限一条没删，5,996B → 5,903B；(5) `scripts/test/README.md` 的 S3b 表 TE1 → TEQ1、表下加带日期的说明，新节 `## TC-F 判据`（实现分布、TF1–TF5 五行由 grep / awk 从 HANDOFF §5 逐字取出、用例实际所在）。② (a) 逐句对代码核过：标签例外对 `labelAnnotationMatches`（`duplicateAnnotations` 与 `labelOnlyKeys` 按位置去掉标签段）与终检第 6 段"expected / actual 不减"（`final-gate.mjs` 的注释与代码）；两种围栏（`FENCE_BACKTICK_RE` / `FENCE_TILDE_RE`）；`humanTailOf` 从边界标题之后的第一个二级标题起、标记行是"> ⚠ 以下人工段沿用自旧件……"那一行；① 的两层与出处列（`buildChecklist`）。③ (b) 字节：terminology.md 5,903B、adjudicate-prompt.md 5,229B、delivery-template.md 3,410B，`SKILL.md` 19,927B 没动；sizes 4 / 4。④ (c) `## TC-E 判据` 的七行没动（只动 S3b 表的一行）。⑤ 完整套件 591 / 591（15 个文件，exit 0；主会话实跑，严格串行）。⑥ 顺带的订正：HANDOFF 的 TF2 行与 TC-F-02 卡面的"任务产出"还写着计划 v0 的"转义元字符 / 一个小函数"——改成 S41 现行做法（直接判路径）。⑦ 主会话写过一个拼 README 新节的脚本，第一次跑就在取表头处出错（TF 行与 TE 行在 HANDOFF 里是同一张表、没有自己的表头）；按规矩没有再改它，改用直接命令（sed / grep / awk / heredoc）。只动四份文档加 HANDOFF 的登记。

**TC-F-02 status 的标题不再拼进正则**
- 状态: 做完（2027-01-01；主会话实现，没有第二双眼睛）——留给整批评估复核
- 规格: S41
- 任务产出: `scripts/status.mjs`（两处改成直接判路径 `fs.existsSync(path.join(dir, …))`）；`scripts/test/unit/status.test.mjs` 加两条（TF2-1、TF2-2）。
- 评估标准:
  - (a)：改前必须红（改前的树 `f6e100b` + 新测试文件）——TF2-1：标题含成对的括号与方括号（`Report (2026) [final]`），两份交付物在场 → `globals.delivered` / `bilingual` 为 true（改前 false）；TF2-2：标题含不成对的括号（`Draft (v2`）→ status 不抛错（改前 `new RegExp` 抛 SyntaxError）。改前就是绿的钉子：无。
  - (b)：五个已交付运行的 `/tmp` 拷贝上 status（人话去掉"推导时间"行；`--json`）新旧逐字节相同。
  - (c)：M1——两处改回直接拼标题 → 恰红 TF2-1、TF2-2。
- 评估方法: 整批评估查。
- 执行记录（2027-01-01，主会话）: ① 改动：`scripts/status.mjs` 的 `inv.globals.delivered` / `bilingual` 两行改成 `fs.existsSync(path.join(dir, `translated-${inv.title}-zh.md`))`（bilingual 同构）——不再经正则，上面加一行注释说明为什么；`scripts/test/unit/status.test.mjs` 加搭夹具的 `workdirWithTitle`（标题带正则元字符的已分段目录，交付物与双语版都在场）与 TF2-1、TF2-2，文件头的覆盖说明补一行。② 红跑（改前的树 `f6e100b` + 新测试文件）：123 条里恰红 TF2-1、TF2-2。③ 绿：123 / 123。④ 变异 M1（两处改回拼正则）：恰红 TF2-1、TF2-2。⑤ (b)：五个已交付运行的 /tmp 拷贝（`cp -a`，refined-stock 跑前跑后 porcelain 都是 0 行）上 status 的人话（去掉"推导时间"行）、`--json`、退出码归一时间戳与拷贝路径后新旧逐字节相同；⚠ 行数 sdlc / com / cct / soai / wsp = 1 / 1 / 1 / 3 / 1 不变。⑥ 既有断言零改动、夹具不动；`scanWorkdir` 的其它调用方（final-gate / handoff / merge / derive-bilingual）一并不再因标题崩。只动两个文件。

**TC-F-03 终检沿用人工段认 CRLF**
- 状态: 做完（2027-01-01；主会话实现，没有第二双眼睛）——留给整批评估复核
- 规格: S42
- 任务产出: `scripts/final-gate.mjs` 的 `humanTailOf`；`scripts/test/unit/final-gate.test.mjs` 加两条（TF3-1、TF3-2）。注释里不写出边界标题那五个字（TE5-7 数它在 `final-gate.mjs` 里恰 1 次）。
- 评估标准:
  - (a)：改前必须红——TF3-1：直接调 `humanTailOf`，CRLF 旧件、有边界标题 → `mode` 是 "heading"，`tail` 从「## 四维各一句（人工结论）」那一行起到末尾、逐字节含 `\r\n`，`from` 不带 `\r`；TF3-2：端到端，夹具里的旧 `REPORT.md` 是 CRLF → 重跑终检后新文件 = 机器段 + 空行 + 标记行 + 人工段，人工段与旧件从那一行起逐字节相同、旧机器段不被沿用，ℹ 行写"从「四维各一句（人工结论）」起"。改前就是绿的钉子：既有 TE5 一节（LF 旧件的行为不变）。
  - (b)：五个已交付运行的 `/tmp` 拷贝上终检（不带 `--probe-truth`）的 stdout 与 `REPORT.md`（时间戳归一后）新旧逐字节相同；退出码相同。
  - (c)：M1——三处比较改回不去 `\r` → 恰红 TF3-1、TF3-2。
- 评估方法: 整批评估查。
- 执行记录（2027-01-01，主会话）: ① 改动：`scripts/final-gate.mjs` 的 `humanTailOf`——加 `bare`（去掉行尾的 `\r`），边界标题那一行、二级标题的判定、机器段的二级标题集合三处都比去了 `\r` 的行，`from` 取去了 `\r` 的那一行；`tail` 仍由原行拼成（旧件里的 `\r\n` 留着）。加两行注释（没有写出边界标题那五个字——TE5-7 数它恰 1 次）。`scripts/test/unit/final-gate.test.mjs` 加 TF3-1（直接调 `humanTailOf`：CRLF 旧件 → mode "heading"、tail 从「四维各一句（人工结论）」起逐字节含 `\r\n`、from 不带 `\r`）与 TF3-2（端到端：夹具里的旧 `REPORT.md` 整份 CRLF → 新件 = 机器段 + 空行 + 标记行 + 人工段，人工段与旧件逐字节相同），文件头的覆盖说明补一行。② 红跑：96 条里恰红 TF3-1、TF3-2（TE5 一节全绿——LF 旧件的行为不变就是钉子）。③ 绿：96 / 96。④ 变异 M1（`bare` 改成恒等，等于三处比较都不去 `\r`）：恰红 TF3-1、TF3-2。⑤ (b)：五个已交付运行的 /tmp 拷贝上终检（不带 `--probe-truth`）的 stdout、`REPORT.md`（327 / 212 / 95 / 151 / 89 行）、退出码（都是 4）归一时间戳与路径后新旧逐字节相同；annotation-dup 行 0 / 0 / 0 / 2 / 0 不变。⑥ 既有断言零改动。只动两个文件。

**TC-F-04 glossary 分隔行判法统一**
- 状态: 做完（2027-01-01；主会话实现，没有第二双眼睛）——留给整批评估复核
- 规格: S43
- 任务产出: `scripts/termbase.mjs` 的 `glossaryRows`（三处取同一个小函数），注释按 S43 改准；`scripts/test/unit/termbase.test.mjs` 加三条（TF4-1 至 TF4-3）。
- 评估标准:
  - (a)：改前必须红——TF4-1：首条分隔行带内部空格、首行不是表头词（`Term (English)`）→ 首行不成条目；TF4-2：第二张表的表头、它下面的分隔行带内部空格 → 表头行不成条目。改前就是绿的钉子：TF4-3——去空白只去空白：首列 `- x -` 去空白后是 `-x-`，不是分隔行，照成条目；`= = =` 也不是。
  - (b)：五个已交付运行的 `/tmp` 拷贝上 `parseGlossary` 与 `parseGlossaryContexts` 的输出（JSON）新旧逐字节相同；整套里既有用例全绿。
  - (c)：M1——表头判定改回只去首尾空白 → 恰红 TF4-1；M2——第二张表的表头判定改回 → 恰红 TF4-2。
- 评估方法: 整批评估查。
- 执行记录（2027-01-01，主会话）: ① 改动：`scripts/termbase.mjs` 在 `SEPARATOR_RE` 下面加 `isSep`（去掉所有空白后命中 `SEPARATOR_RE`，带三行注释：为什么去所有空白、去空白只去空白），`glossaryRows` 的三处都取它，数据区那两行注释改准（原先写着"那两处只去首尾空白"）。`scripts/test/unit/termbase.test.mjs` 加 TF4-1（首条分隔行带内部空格、首行不是表头词 → 首行不成条目）、TF4-2（第二张表的表头、它下面的分隔行带内部空格 → 表头行不成条目）、TF4-3（改前绿的钉子：`= = =`、`- x -` 去空白后不是分隔行，照成条目），文件头的覆盖说明补一行。② 红跑：121 条里（预演的拷贝里 TF5-1 也在）恰红 TF4-1、TF4-2；落进仓库时这一笔是 120 条。③ 绿：120 / 120。④ 变异：M1（第一条分隔行那一处改回不去内部空白）恰红 TF4-1；M2（第二张表的表头判定那一处改回去）恰红 TF4-2。⑤ (b)：五份已交付词表在新旧两棵树上的 `parseGlossary` / `parseGlossaryContexts` 输出（JSON）逐字节相同（条目 195 / 133 / 77 / 202 / 114）。⑥ 既有用例全绿（TE7-1 / 2 / 7 / 13、TC-D-03 的第二张表用例）。⑦ 主会话预演时漏改过表头判定那一处（TF4-1 在新树上还红才发现），当场补上。只动两个文件。

**TC-F-05 用例一补一放宽（只动测试）**
- 状态: 做完（2027-01-01；主会话实现，没有第二双眼睛）——留给整批评估复核
- 规格: S44
- 任务产出: `scripts/test/unit/termbase.test.mjs` 加一条（TF5-1）；`scripts/test/unit/handoff.test.mjs` 的 TE7-10 改写；两个文件头的覆盖说明各补一句。
- 评估标准:
  - (a)：改前必须红：无（只动测试）。改前就是绿的钉子：TF5-1；TE7-10 改写后在四种无害改写（换序、单引号、去分号、命名空间导入）下都绿——改前的断言在这四种下逐种都红（各在一份拷贝上试）；普通的行尾注释改前就是绿的（只有写到 "```[" 才红），不算进来。
  - (b)：不适用（不改程序）。
  - (c)：M1——`HTML_TAG_RE` 的 `[a-zA-Z]` 改成 `[a-z]` → 恰红 TF5-1；M2——`handoff.mjs` 的导入里去掉 `FENCE_TILDE_RE`、改在本地定义一份字面相同的正则 → 恰红 TE7-10；M3——导入不动，另写一份点号写法的 `~~~` 围栏正则并用它 → 恰红 TE7-10。（只去掉导入里的名字、不补本地定义的话，`projectionFor` 里的引用成了未绑定标识符，会连带红 TE7-4、TE7-8 等——评审实跑 12 条红；所以 M2 要带本地定义。）
- 评估方法: 整批评估查。
- 执行记录（2027-01-01，主会话）: ① 改动：`scripts/test/unit/termbase.test.mjs` 加 TF5-1（改前绿的钉子：`candidateView` 也剥 `<IMG ALT="X">`、`<Br>`——属性里的文字与标签名不进正文视图）；`scripts/test/unit/handoff.test.mjs` 的 TE7-10 由 8 行改写成 20 行——导入那一条认任一次序与两种引号（具名导入两条都在；命名空间导入要求代码里用了两条围栏常量），"不留第二份"那一条只认代码里的正则字面量（粗取一个 / 到同一行下一个未转义的 /，不跨引号；`handoff.mjs` 渲染投影用的 `"```"` 字符串不算）。两个文件头的覆盖说明各补一行。② (a)：TF5-1 改前就是绿的；四种无害改写（换序、单引号、去分号、命名空间导入——各在一份拷贝上改 `handoff.mjs`）下新断言 23 / 23 全绿，改前的断言逐种恰红 TE7-10。③ (c)：M1（`HTML_TAG_RE` 的 `[a-zA-Z]` 改成 `[a-z]`）恰红 TF5-1（verify-mech 92 / 92 不受影响）；M2（导入里去掉 `FENCE_TILDE_RE`、本地定义一份字面相同的正则）恰红 TE7-10；M3（导入不动，另写一份点号写法的 `~~~` 围栏正则并用它）恰红 TE7-10——改前的断言对 M3 全绿。④ 既有断言只有 TE7-10 一条被改写（§6"批 F"）；夹具不动。⑤ 主会话预演时 TE7-10 里认正则字面量的那条正则第一版字符类写错（`[` 之后紧跟 `]` 把类提前关掉了——M3 抓不住），改对后 M3 才恰红。只动两个测试文件。

【附 4】§5 的 TF 表（与 TE 表同一张表，这里只摘 TF 五行）
1693 1694 1695 1696 1697 
| TF1 | 文档与程序一致：adjudicate-prompt 的"全文唯一"写明界面标签例外（标签留着、台账照常记保留）；B1 的围栏是两种；delivery-template 写明重入只沿用从第一个二级标题起的内容、前面多一行标记；terminology 的 §3 指向标签例外、§5 按 ① 分两层写；test/README 的 S3b 表不再有 TE1 | 提示照字面做会改坏界面标签；模板说重入会整体覆盖（与程序相反）；读者从 terminology.md 看不到标签例外与 ① 的分层 | 文档卡，无用例；字节门 `sizes` 4 / 4 |
| TF2 | status 判"交付物在场"与"双语版在场"直接判路径、不把标题拼进正则：标题带成对的括号 / 方括号照常判在场，带不成对的括号不抛错 | 标题带括号时永远判未交付，或 status 崩 | `TF2-` 起 |
| TF3 | 终检沿用人工段：比行之前去掉行尾的 `\r`——CRLF 旧件照常找到边界、只沿用人工段（逐字节，含 CRLF）；LF 旧件行为不变 | CRLF 旧件把整个旧机器段当人工段沿用 | `TF3-` 起 |
| TF4 | glossary 判分隔行的三处同一条：首列去掉所有空白后只含短横与冒号；去空白只去空白 | 带内部空白的分隔行让表头行成幻影条目 | `TF4-` 起 |
| TF5 | 钉子：`HTML_TAG_RE` 剥大写 / 混合大小写的 HTML 标签；TE7-10 认事实不认字面（导入的次序与引号不限、命名空间导入也算；第二份围栏正则按正则字面量认） | 有人把标签类改成只认小写却没人红；无害改写误红、点号写法的第二份漏网 | `TF5-` 起、TE7-10 |
【附 5】§6 的批 F（:1780–1786）
**批 F**（基线 tag v0.8.0，583/583；2027-01-01 立卡时的预估）：

| 位置 | 变化 | 处置 |
|---|---|---|
| `handoff.test.mjs` 的 TE7-10 | 既有断言被改写：导入那一条与"不留第二份"那一条（S44 第 2 条） | 明示例外：它钉的是字面形式而不是事实，五种无害改写会红；改写后 M2（导入里去掉 `FENCE_TILDE_RE`）与 M3（点号写法的第二份围栏正则）仍恰红它 |

没有别的既有断言被改，没有被删的，夹具不动。预估条数：583 → 591（status +2、final-gate +2、termbase +4）。

【附 6】§7 的顺序（:1842）
**批 F 的顺序**（2027-01-01 立卡）：TC-F-02 → TC-F-03 → TC-F-04 → TC-F-05 → TC-F-01（文档卡收尾：S40 的五处与 `## TC-F 判据`，条数那时已定）。五张互不依赖。测试一次一个文件；完整 run.sh 在 TC-F-01 之后跑一次。版本号与 tag 做完后报用户定（D12）。

【附 7】§8 批 F 算完的条件（:1934–1940）
**批 F（TC-F-01 至 TC-F-05）算完，当且仅当**：

1. 五张卡的评估标准都成立，执行记录完整（§4.8）。
2. `bash scripts/test/run.sh` exit 0，用例数 591；既有断言只有 §6"批 F"里登记的一条被改写，没有被删的。
3. 文档与判据登记同步：S40 的五处、`scripts/test/README.md` 的 `## TC-F 判据`；字节门全绿。
4. 5 个已交付运行的 `/tmp` 拷贝上 status、终检、glossary 解析的新旧输出与各卡 (b) 的口径逐条相符。
5. 评估 subagent 给出整批结论（§11 第 30 条）。

【附 8】§11 第 30 条（:2085）
30. 批 F 整批（TC-F-01 之后）：自跑 run.sh、基线对账（583 → 591；既有断言只有 §6"批 F"里登记的一条被改写，没有被删的）；S40 的五处文档对着代码逐句核；5 个已交付运行 `/tmp` 拷贝上 status、终检、glossary 解析新旧逐字节相同；五张卡的 (a) 红名单在改前的树 `f6e100b` 上复现、(c) 的变异逐条恰红；字节门；没有兼容分支；这一批五张卡都是主会话实现、没有第二双眼睛——逐句、逐行对代码；登记（§0.1 / §4.8 / §6 / §10、WORKLOG）里的说法属实。

