# 批 D 整批评估（TC-D）

> 评估 subagent：2026-12-21 23:41 开工，2026-12-22 00:01 定稿；在实现会话里派的 general-purpose subagent（不是 fork；用户 2026-12-20 定的做派，HANDOFF §1.11 #36），没有另开会话。对象：`86fac2d..5a53679`（批 D 立卡之后的 18 个提交）。清单：HANDOFF §11 第 28 条，任务书的 A–G 七项（任务书原文附在文末）。
> 本文的来历：正文（两条说明线之间）是评估 subagent 的报告原样拷贝，主会话一字未改；任务书也是原样。本段、"主会话核出的出入"一节与文末的"处置"一节是主会话 2026-12-22 加的。
> 深度：按任务书 A–G 的做，没有另加核对；没核到的地方写在正文末尾"没查的"。
> 经过：报告定稿一分钟后，它的最终回话被 API 用量上限打断（任务通知显示"失败"，报告已在盘上）；用户 05:01 让"停在检查点"，回"继续"后由主会话照录、提交（HANDOFF §10 #55）。
> 读法：先看正文开头的三行与文末"结论（定稿）"；逐项证据在 A–G；脚本出过的错与只读纪律在正文末尾"自检"。

## 主会话核出的出入（照录时以这里的为准）

- **提交数**：正文 A.1 写"17 个提交""其余 9 个只动 HANDOFF"，但它自己列出的是 10 个。`git log --oneline 86fac2d..5a53679` 是 **18 个**——代码 5 个（`a59b90e`、`1e19493`、`0614b16`、`1feafe6`、`6e8d113`）、只动测试的钉子 2 个（`e24d254`、`92e5c9d`）、文档与运行时文档 1 个（`5a53679`）、动 HANDOFF 的 10 个（其中 `61570e8` 另动 `evaluation-TC-B.md` 2 行）。它逐项列出的哈希都对，只是总数少算了一个。
- **"+1,486 行纯追加"**（正文 G.2 第 2 条）：主会话复算不出来——五个测试文件的 numstat 合计 +1,492 / −17，去掉被改的 17 行是 1,475。逐文件的数（consistency +141 / 0、final-gate +387 / 0、status +446 / −13、termbase +143 / −4、verify-mech +375 / 0）主会话用 git 复核相同；"其余只追加"的结论不受影响。

--------------------------------------------------------------------
（以下为评估 subagent 的报告原样——2026-12-22 00:01 定稿，342 行）
--------------------------------------------------------------------
批 D 整批评估报告（评估 subagent，2026-12-21；对象 86fac2d → 5a53679）
====================================================================
结论：通过（定稿，2026-12-22 凌晨写完；§8 四条成立，没有应修的缺陷；详见文末"结论（定稿）"）
应修的缺陷：无
观察：4 条（① TD5 钉死用例只在 README 一侧；② WORKLOG 一句"逐字节相同"措辞不准；③ projectionFor 不认 ~~~ 围栏——改前就有、文档没点明；④ 任务书 C.1 的"除推导时间外相同"要连产物指纹一起读）

做法约定：仓库只读；refined-stock 只读（开始时 porcelain 为空，已看）；所有 CLI 只对 /tmp 拷贝跑；测试严格串行、一次一个文件。
本报告边做边追加；每小项末尾一行"下一项：…"。

--------------------------------------------------------------------
A. 基线对账
--------------------------------------------------------------------
A.1 范围与提交（命令：git log --oneline 86fac2d..HEAD；git show --stat 每个提交）
  17 个提交。代码提交 5 个（a59b90e / 1e19493 / 0614b16 / 1feafe6 / 6e8d113），只动测试的钉子 2 个（e24d254、92e5c9d），
  文档与运行时文档 1 个（5a53679），其余 9 个只动 HANDOFF（15f7b69、61570e8、71b2434、949b3d1、9a85622、fbec84a、d645d64、5310476、5537d72、166fc6f——共 10 个；其中 61570e8 另动 evaluation-TC-B.md 2 行，提交说明写明"只动文档：两个文件"）。
  与任务书"其余提交只动 HANDOFF"的出入：a59b90e（TC-D-02）另动 docs/term-consistency/measure/measure-d.mjs（+8/−?，取证脚本）与 references/analysis.md（+6）；
  1feafe6（TC-D-05）另动 references/analysis.md（+5）。这些在 HANDOFF 的登记里有没有写到，见 B/G。
  git diff --stat 86fac2d HEAD -- yiyue31-xl-translator：20 个文件，+2048 / −155。

A.2 测试文件的改动（命令：git diff 86fac2d HEAD -- yiyue31-xl-translator/scripts/test/；逐文件 grep '^-[^-]'）
  numstat（86fac2d → HEAD）：consistency +141/0；final-gate +387/0；status +446/−13；termbase +143/−4；verify-mech +375/0。
  逐提交 numstat：a59b90e +275/0、+95/0、+43/0；1e19493 +401/−13、+53/0；0614b16 +100/−4、+88/0、+45/0；1feafe6 +167/0、+94/0；
  e24d254 +7/−1；6e8d113 +120/0；92e5c9d +5/0 —— 与 HANDOFF §0.1 第 95 行写的逐笔相同。
  被删 / 被改的既有行（全部 "-" 行，共 17 行）：
    - consistency / final-gate / verify-mech：0 行。
    - status.test.mjs：13 行，全是 fs.writeFileSync(path.join(dir|dir2, "consistency-testdoc.md"), "# 统稿清单\n", "utf-8")，
      换成 writeChecklist(dir|dir2)（diff 第 10、19、28、37、46、63、72、89、98、107、116、125、134 行）；另加 3 行 writeChecklist(dir)
      在第二次 runMerge(dir) 之后（TC2-2、TC4-3、TC5-4；diff 第 54、80、142 行）。辅助函数 writeChecklist 在文末第 172 行定义
      （函数声明，提升）：标题行 + 底料锚行 "- 底料锚：merged sha <sha12>｜merged 0 字符｜chunk 0 个｜双语锚对 0 个"，合并稿不在时只写标题行。
      这 16 处之外的既有断言一行没动。与 §6 登记的"13 处手写清单换成带合并稿锚的辅助函数、其中三条用例在第二次 runMerge 之后重写清单"对得上。
    - termbase.test.mjs：4 行——(1) 文件头覆盖清单的一句注释；(2) 用例标题（改名，见下）；(3)(4) slash-only 行的期望与它上方的注释。
  用例名集合（node -e 一行：抽 ^test("…") 的名字，两版逐文件比）：
    consistency: old=14 new=20 added=6 old-not-in-new=0
    final-gate:   old=56 new=75 added=19 old-not-in-new=0
    status:       old=98 new=114 added=16 old-not-in-new=0
    termbase:     old=91 new=98 added=8 old-not-in-new=1
       OLD NOT IN NEW: parseGlossary：数据行迁移前后逐条不变——期望值取自迁移前 handoff.mjs 实现（表头用旧实现亦跳过的 English Term，两端可直接对比）
    verify-mech:  old=57 new=79 added=22 old-not-in-new=0
  → 既有用例没有被删除。有一条被**改名**（同一条用例，名字里加进"（次列只有 `/` 的行除外——S28 第 3 处）"，期望里去掉 slash-only 一行）：
    HANDOFF §0.1 第 95 行的 TC-D-03 对账写了"减掉的 4 行恰是 §6 登记的那一处例外（标题、slash-only 的期望与它上方的注释）加文件头覆盖清单的一句注释"——改名是登记过的。
    所以 termbase 的"added=8"实际是 7 条新用例 + 1 条改名；条数对账 91 + 7 = 98 仍成立。
  五个改动文件：old 316 → new 386（+70）。

下一项：A.3 自跑 run.sh（已在后台跑，串行；等它结束后读日志）。

A.3 自跑 run.sh（命令：cd 技能目录 && bash scripts/test/run.sh > /tmp/tcd-all/eval/run-sh.log 2>&1；严格串行，后台跑完）
  EXIT=0；"✅ 全部测试通过"；ℹ tests 501 / pass 501 / fail 0；没有 ✖ 行、没有 "failing tests" 段。
  逐文件（ℹ tests N 行）：
    consistency 20 | derive-bilingual 23 | final-gate 75 | handoff 20 | import-draft 11 | merge 19 | probe 9 | segment 11 | sizes 4 |
    status 114 | termbase 98 | verify-mech 79 | word-counter 3 | merge.regression 7 | segment.regression 8  → 合计 501
  与 §0.1 基线表（第 81–93 行）逐格相同（15 格全对）。431 → 501：批 D 五张实现卡 +70（verify-mech +22、final-gate +19、status +16、termbase +7、consistency +6），
  = 22 + 19 + 16 + 7 + 6 = 70 ✓（termbase 的 91 → 98 是 +7 新用例 + 1 条改名）。
  跑完 git status --porcelain：只有开跑前就有的 " M yiyue31-xl-translator/docs/term-consistency/HANDOFF.md"（主会话的"评估在跑"注），没有多出我的东西。

A 项结论：成立。既有断言被改的只有登记的那一处（termbase slash-only 行的期望；同一条用例的标题也随之改名，HANDOFF §0.1 第 95 行登记为"标题"）；
  status.test.mjs 的夹具改动恰是登记的 13 处 + 3 处重写；既有用例零删除；run.sh exit 0、501/501，逐文件与基线表相同。

下一项：B 文档与登记同步（读 S10 / S19 / S27、§5 vs test/README、卡面与裁定、字节门）。

--------------------------------------------------------------------
B. 文档与登记同步
--------------------------------------------------------------------
B.1 S10 / S19 两条订正注（命令：sed -n '514,529p' / '605,620p' HANDOFF；对照 S27 第 735–768 行）
  S10（第 516 行）"> **2026-12-19 订正（S27，批 D 立卡时加）**：第 4.5 项两头按整词——原文 = 条目或其 `surfaceVariants` 任一整词出现；译文（剥锚行后）同样按整词（规则见 S27）。
    下面"原文含该条目"的子串判法自 S27 起不再是规则；"既有 `checkKeepList` 与 `keep-list` 检查一字不改"仍成立。"
    —— 与 S27"第 4.5 项（`keep-list-body`）两头按整词：原文 = 条目或它的 `surfaceVariants` 任一整词出现；译文（剥锚行后）= 同样按整词。check 名与文案不变"一致。
  S19（第 607 行）"> **2026-12-19 订正（S27，批 D 立卡时加）**：自动读到的登记表也当 `keepList` 传给第 4 / 4.5 项与散文视图（`--keep-list` 只是优先），chunk 号缺省取译文文件名——
    下文"既有 keep-list 检查的输入不变（仍只在给了 --keep-list 时才有）"自 S27 起不再是规则。为什么改见 `plan-TC-D.md` §2.3（Step 5 的标准调用与终检口径不同）。"
    —— 与 S27 runCli 的两条（"自动读到的登记表，同时当 keepList 传给 verify()…给了 --keep-list 就用给的"；"chunkNn：没给 --chunk-nn 时取译文文件名里的 NN"）一致；plan-TC-D.md 第 94 行确有 §2.3"Step 5 的调用：keep-list 查不查"。
  两条都在、带日期、与 S27 一致。S30 第 794 行对两条订正注的描述也对得上。

B.2 HANDOFF §5 的 TD1–TD6 vs scripts/test/README.md 的 `## TC-D 判据`（脚本 /tmp/tcd-all/eval/b/cmp-td.mjs + node -e 一行，按 | 拆格、处理 \|）
  判据格：TD1 591 字符、TD2 973、TD3 379、TD4 299、TD5 115、TD6 66 —— 六行逐字相同。
  防什么格：核心句六行逐字相同（TD1 45、TD2 67、TD3 43、TD4 41、TD5 8、TD6 18 字符）。
  格式差别：HANDOFF 的 TD 表是三栏（# | 判据 | 防什么），各卡完成后把"**钉死用例（日期，TC-D-0x 完成）**：…"接写在防什么格内；README 是四栏，钉死用例另立一栏。
  钉死用例正文（去掉 HANDOFF 的粗体标签后）TD1 / TD2 / TD3 / TD4 / TD6 与 README 第四栏逐字相同（148 / 218 / 224 / 284 / 323 字符）。
  TD5：HANDOFF §5 没有钉死用例（防什么格只有"字节门；登记缺项"），README 第四栏写了"`sizes.test.mjs` 档 1 / 档 2（字节门）；登记项是人工核对（TC-D-04 的执行记录，HANDOFF §4.6）"——README 比 HANDOFF 多这一格。
  → 任务书要的"判据、防什么两格逐字一致"成立。观察 ①：TD5 的钉死用例只在 README 有、HANDOFF §5 没有（不对称，不影响判据）。

B.3 卡面、裁定、D21 起、执行记录与评估行（§8 第 1 条）
  §4.6（第 1049–1189 行）六张卡都有：任务ID / 描述 / 约束 / 任务产出 / 评估标准 / 评估方法 / 依赖 / 最大轮次 / 状态；五张实现卡各有"执行记录"与"评估"行（TC-D-01、02 的评估是"另开会话"，03 / 05 / 06 是评估 subagent）；TC-D-04 有执行记录、状态行写"整批评估还没做（§11 第 28 条）"。
  各卡评估标准 (a)"改前必须红"的清单与对拍结果：TC-D-01 评估行① + 执行记录 (a)(b)(c)(e)；TC-D-02 ①③ + (a)(b)；TC-D-03 ③④ + (a)(b)；TC-D-05 B / D + (a)(b)；TC-D-06 B / D + (a)(b)——都登记在案。
  §1.11 批 D 的裁定：第 320 行起，#25–#36 共 12 条（表格行逐条在）。§2 的 D21–D28 共 8 条在（第 365–372 行附近，相对 plan-v1 的新增决定）。
  → 成立（这些"说法"本身的实跑核验在 C / E / G）。

B.4 字节门（命令：wc -c SKILL.md references/*.md；run-sh.log 的 sizes 段）
  SKILL.md 19,927B（≤ 20,000B 硬上限；sizes 档 1 只出">16,000B 软目标"的 WARN，不阻断）；
  references/*.md 单件最大 terminology.md 5,996B（≤ 6,000B）；analysis.md 4,167B；unify.md 2,980B；adjudicate-prompt.md 4,818B；translate-prompt.md 5,804B。
  sizes.test.mjs：ℹ tests 4 / pass 4（run-sh.log 第 281–283 行）。与 HANDOFF 的数（19,927B；单件最大 5,996B；4,167B；2,980B；4,818B；5,804B）逐个相同。

B 项结论：成立。观察 ①（TD5 钉死用例只在 README 一侧）。

下一项：C 已交付运行拷贝上的整批对拍（先读 plan-TC-D §8 口径，再 cp -a 五个运行）。

--------------------------------------------------------------------
C. 已交付运行拷贝上的整批对拍（旧树 = git archive 86fac2d，新树 = git archive HEAD；真实目录只读，拷贝前后 porcelain 都是 0 行）
--------------------------------------------------------------------
两棵树：/tmp/tcd-all/eval/{old,new}/yiyue31-xl-translator/{scripts,references,SKILL.md,probe}（新树的 scripts / references 与仓库工作副本 diff -rq 零差异）。
拷贝：cp -a /home/claude/project/refined-stock/xl-translator/<运行> → /tmp/tcd-all/eval/runs/<运行>/{old,new}（每棵树一份新鲜拷贝；sdlc 2.6M、com 1.6M、cct 2.1M、soai 13M、wsp 2.9M）；translated-chunks 共 30 个文件。

C.1 status（命令：node <树>/scripts/status.mjs <拷贝> --json > …；两边参数相同，只有树的来源不同）
  --json 的 stdout：5 / 5 逐字节相同（cmp；--json 的键是 exitCode / queue / state，不含指纹）。
  state：5 个运行都是 global=delivered；chunks 5 / 3 / 4 / 13 / 5；warnings 2 / 2 / 2 / 4 / 7——两头相同（整份文件相同，所以 state 逐字段相同）。
  status.md：每个运行只差第 4 行"推导锚"一行，且只有两处不同——产物指纹（例：soai 623465549020 → 714d8d24596e，S26 加的 clist: / merged: 两段，登记过的）
    与推导时间的时间戳；原文 sha1 相同（bdb870455a75）。例（soai）：
    < > 推导锚：原文 sha1 bdb870455a75｜产物指纹 623465549020｜推导时间 2026-12-21T15:48:31.049Z｜…
    > > 推导锚：原文 sha1 bdb870455a75｜产物指纹 714d8d24596e｜推导时间 2026-12-21T15:48:31.251Z｜…
  → 对得上。任务书写的"status.md 除"推导时间"外相同"要读成"除推导时间与产物指纹外相同"（指纹那一处是登记过的，不是差异）。
  stderr 两边都是 0 字节；exit 都是 0。

下一项：C.2 consistency。

C.2 consistency（命令：node <树>/scripts/consistency.mjs <拷贝> > stdout；两边参数相同）
  stdout：只有一行"✅ 清单已写入 <路径>（术语残留 N｜…）"，路径里的 /old/ 与 /new/ 不同；路径归一后 5 / 5 相同。计数：术语残留 4 / 4 / 2 / 13 / 0，接缝 4 / 2 / 3 / 12 / 4（两头相同）。
  写出的清单 consistency-<title>.md（diff 旧拷贝 vs 新拷贝）：5 / 5 只差第 3 行"底料锚"——
    < - 底料锚：merged 23545 字符｜chunk 5 个｜双语锚对 67 个
    > - 底料锚：merged sha 4c4842662fc1｜merged 23545 字符｜chunk 5 个｜双语锚对 67 个
  （sdlc 4c4842662fc1、com 26c9dbb08574、cct d0e76ce7c3fb、soai 09de0dcf24ee、wsp 04cff91e3cba；其余三格相同。）
  5 个运行都没有 merged-draft.md（ls 确认），所以锚是交付物去元信息头的 sha（S26 的回落；cct 的 d0e76ce7c3fb 与 HANDOFF TC-D-01 实走里重建的合并稿 sha 相同）。
  stderr 两边 0 字节；exit 都是 0。
  → 对得上：除底料锚那一行外逐字节相同。

下一项：C.3 Step 5（verify-mech.mjs）30 个 chunk。

C.3 Step 5（verify-mech.mjs；30 个 chunk = sdlc 5 + com 3 + cct 4 + soai 13 + wsp 5）
  做法：shell 循环（/tmp/tcd-all/eval/c/step5.sh，只跑只存）——每个 chunk 旧树跑旧拷贝、新树跑新拷贝，各两种调用：
    标准 = node verify-mech.mjs <chunks/原文> <translated-chunks/translated-chunk-NN.md> --json；
    带旗标 = 同上 + --keep-list <运行目录里 keep-list-*.json（目录序第一个；wsp 是 keep-list-weight-space-programming.json，keep-list.json 不匹配 keep-list-* 不被自动读）> --chunk-nn NN。
    输出原样存 /tmp/tcd-all/eval/c/step5/{old,new}/<运行>.NN.{std,flag}.json，再 jq -c '.fails[] | [.check,.message,.detail]' 取行比。
  **脚本出错一处**：step5.sh 的 pad() 用 printf '%02d' 把 "08" / "09" 当八进制报错，soai 的 chunk 08 / 09 两个被跳过（日志里 "MISSING" 四行）。
    按规矩没有修脚本再跑：这两个 chunk 的 8 次调用改用直接命令补跑（命令同上），结果一并计入。其余 28 个 chunk 的 112 次调用是脚本跑的；stderr 全部 0 字节。
  (1) 新代码标准调用去掉 keep-list-scoped 后的 FAIL 列表 = 旧代码带旗标的（逐条同序，diff 行）：30 / 30 相同。
  (2) 新代码带旗标 = 新代码标准调用：30 / 30 相同。
  (3) 新标准 − 旧标准（逐 chunk 排序后 comm，LC_ALL=C）：
      去掉 10 条 en-residue：soai 06（2）、08（2）、13（3）= 7；wsp 01（3）= 3。
      新增 5 条 keep-list-body：soai 04（Erdős problems、Millennium Prize 两条）、08（ROI）、09（M&A）；cct 02（pull request）。
      新增 10 条 keep-list-scoped：sdlc 01、02（死键 diff）；soai 01 / 02 / 04 / 06 / 07 / 10 / 12 / 13（死键 Penn、Universal、UN、NO、RL）。
      别的 check：inline-code 1 条两边都在（sdlc 05）、一条不动；number-fidelity 两边 0 条（空集对空集）。
      总数：旧 11（10 en-residue + 1 inline-code）→ 新 16（1 inline-code + 5 keep-list-body + 10 keep-list-scoped）。
  → 与 plan-TC-D §8 的口径、HANDOFF §6"已交付运行的 Step 5 / 终检判定"那一行、TC-D-02 / TC-D-05 执行记录 (b) 逐条相同（含 chunk 分布）。

下一项：C.4 终检（final-gate.mjs）两棵树同一组参数；C.5 第 6 项；C.6 stripHeadingAnchors 60 个文件。

C.4 终检（final-gate.mjs；fresh 拷贝 /tmp/tcd-all/eval/runs-fg/<运行>/{old,new}——重新 cp -a，不含 C.1–C.3 留下的追加写）
  命令：node <树>/scripts/final-gate.mjs <拷贝>（不带 --probe-truth；两棵树都带 ./probe）；两边参数相同、只有树的来源不同。
  exit：10 次都是 4（FAIL global）；stderr 10 个文件都是 0 字节。
  stdout：com / cct / wsp 逐字节相同；sdlc 与 soai 只差结论行的计数与多出的 keep-list-scoped 行。
  REPORT.md：com / cct / wsp 逐字节相同（cmp）；FAIL 清单行（"- [" 起头）：
      sdlc 270 → 272：+2 keep-list-scoped（chunk 01、02；死键 diff）；其余 268 completeness、1 probe、1 term-coverage 两边一样
      soai  25 → 33：+8 keep-list-scoped（chunk 01 / 02 / 04 / 06 / 07 / 10 / 12 / 13；死键 Penn、Universal、UN、NO、RL）；其余 19 term-coverage、3 verify、2 annotation-dup、1 probe 两边一样；
            另变的只有覆盖矩阵里这 8 个 chunk 的状态（✅ → ❌ 见 FAIL 清单）与结论行的计数——与 HANDOFF TC-D-02 执行记录 (b) 写的一样
      com 129 = 129（128 completeness、1 probe）；cct 3 = 3（verify、term-coverage、probe）；wsp 9 = 9（5 annotation-dup、3 term-coverage、1 probe）
  FAIL 行 diff（grep '^- \[' 后 diff）：sdlc 与 soai 恰是那 10 行 keep-list-scoped（sdlc 2 + soai 8），其它三个运行为空 diff。
  TC-D-05（G4 以起头判）与 TC-D-06（G3 不计机械类括注）：g4 的 FAIL 两边都是 0，annotation / missing 两边都是 0，annotation-dup 2 / 5 两边一样 → 对得上（在已交付拷贝上不改变任何 FAIL 行）。
  → 与 plan-TC-D §8、HANDOFF §6 那一行、TC-D-02 / 05 / 06 执行记录里的数（272 / 129 / 3 / 33 / 9）逐条相同。

C.5 第 6 项（数字保真 number-fidelity）：C.3 的 120 份 --json 里 "number-fidelity" 出现 0 次（old.std / old.flag / new.std / new.flag 都没有）→ 新 ⊆ 旧成立（空集对空集）。
  （TC-D-05 评估说原文里有 264 处字母量级、15 处量级词，不是空转——我没有复量这个数。）

下一项：C.6 stripHeadingAnchors 60 个文件。

C.6 散文视图 stripHeadingAnchors（TC-D-03 第 5 处）60 个文件（脚本 /tmp/tcd-all/eval/c/sha-cmp.mjs，node --check 过；只读）
  做法：从两棵树的 termbase.mjs 各 import 一次 stripHeadingAnchors；先用围栏内 "# x" + "*y*" 的小样本自检——
    旧版输出 "```md\n# x\n \n```\n"（斜体行被置空）、新版输出 "```md\n# x\n*y*\n```\n"（不动）→ 确是两个版本；
  再对 5 个运行（/tmp/tcd-all/eval/c/flat/<运行>，chunks/ 与 translated-chunks/ 的硬链接副本 + manifest.md）逐文件比：
    文件 60 个（30 原文 + 30 译文）：输出相同 60，不同 0；新版输出 ≠ 原文（确有锚行被剥掉）的 32 个——比较不是空转（至少剥锚那一侧）。
  → 对得上（plan-TC-D §8"60 个文件围栏感知版输出逐一相同"）。围栏那一侧在这 60 个文件上本来就没有可分的输入（TC-D-03 量过 0 处），我没有复量。

C 项结论：成立。六条口径（status / consistency / Step 5 / 终检 / 第 6 项 / 散文视图）逐条与 plan-TC-D §8 相符，数字与 HANDOFF §6、各卡执行记录 (b) 相同。
  我这边的一处脚本出错（step5.sh 的 printf 八进制）已按规矩改直接命令补跑，不影响结果。
  期间 refined-stock 只读（拷贝后、runs-fg 拷贝后各看一次 porcelain，都是 0 行）。

下一项：D TC-D-04 的六个文档文件（提交 5a53679）。

--------------------------------------------------------------------
D. TC-D-04 的六个文档文件（提交 5a53679；主会话做的，没有第二双眼睛）
--------------------------------------------------------------------
D.1 SKILL.md（git show 5a53679 -- SKILL.md 的 +/- 行；两版 wc -c）
  文件指针：86fac2d 里 `{skill-dir}/references/<file>.md` 13 处（第 44、53、59、71、79、84、88、98、106、109、111、123、125 行）→ HEAD 0 处；`references/<file>.md` 的文件名多重集合两版相同（diff 为空），
    指向的 12 个文件都在；第 20 行的 `{skill-dir}` 定义与目录级契约、第 25 行"按 `{skill-dir}/references/` 对应文件的契约"两处不动（两版第 18–26 行 diff 为空）；短形式改前就有 2 处在用。
    → 只改记法、意思不变，没有指错地方。字节：19,975 → 19,927（−48 = −156 的 13×"{skill-dir}/" + 108 的两句，与 HANDOFF"串行增强 60B、括注对账 48B"相符）。
  补的两句：
    "前邻未过审时缺省——并行批次里这是常态" ↔ handoff.mjs renderContext（第 116–119 行）：首 chunk 写"无前邻——串行增强段缺省"，邻 chunk 未过审或 sha 过期写"邻 chunk NN 未过审（或 sha 过期）——串行增强段缺省，退纯预生成模式" → 对得上。
    "URL / 文件路径 / 裸域名的括注不计" ↔ final-gate.mjs 第 6 段 expected / actual 两头 .filter((s) => !isMechanicalAnnotation(s))，isMechanicalAnnotation = isExemptAnnotation(s, null) → 对得上。
D.2 references/adjudicate-prompt.md（两处）、translate-prompt.md（一处）补的半句
  三处补的都是"带 scheme 的 URL、文件路径、裸域名的括注不计"（adjudicate 第二处写成"…的括注不必补记"）。termbase.mjs 第 321–326 行 isExemptAnnotation：
    ① `/^https?:\/\//.test(t)` → true（带 scheme 的 URL）；② isPathOrDomain(t) → true（文件路径与裸域名）；③ 精选表左值集合（G3 不用，传 null）。
    → "带 scheme 的 URL、文件路径、裸域名"恰好等于前两支。
  "产品名如 `Node.js` 不算，照常登记"：isPathOrDomain("Node.js")——BARE_DOMAIN_RE 只认小写（`/^(?:[a-z0-9-]+\.)+[a-z]{2,}…/`）不中；FILE_SEGMENT_RE 命中 "Node.js" 但主干 "Node" 大小写混合 → 不豁免
    （termbase.mjs 注释原话："Node.js、Next.js（主干混合大小写）是产品名，不算"）。final-gate.test.mjs 的 TD6-T4 钉着"（Node.js）没裁定 → 照报"。→ 对。
  两份 prompt 里这三句都是"终检对账"语境下的指令；G3 两头都不计这类括注，所以"不必补记台账行"是对的（台账里已有的 URL 行两头同时去掉，不受影响）。

下一项：D.3 analysis.md 新一节；D.4 test/README 两段；D.5 WORKLOG。

D.3 references/analysis.md 新一节「原文工作件的头部与不译的块」（第 34–37 行；两条）
  说法 ①"YAML 头整块是英文，不在围栏里，原样留在译文里就撞残留英文（en-residue）"——实跑（新树 verify-mech.mjs，/tmp/tcd-all/eval/d/yaml/，
    不在 translated-chunks/ 下的普通路径，--json）：A 组 = 原文与译文都带 YAML 头（title / author / url_source / published 四行）、参考文献不围栏：
      exit 1，4 条 en-residue：「疑似整句漏译（连续 6 个英文词）：title The State of AI Report」「…：author Example Lab url source published」
      「…（连续 8 个英文词）：Vaswani et al Attention Is All You Need」「…：Brown et al Language Models are Few-Shot Learners」——头部两条 + 参考文献两条。
    B 组 = 头换成 H1 + 元信息块（> 来源：URL / > 作者：…）、参考文献围栏：exit 0，fails 0。→ 站得住（与 HANDOFF TC-D-04"报两条 en-residue"一致）。
  说法 ②"落盘之后再改头，chunk 的内容 sha 变了，要 re-keying"——SKILL.md 第 117 行"原文变更 re-keying：chunk 按内容 sha 匹配保留成果；仅内容 sha 变更的 chunk 作废重翻"，
    status.mjs 第 569 / 592 行的 re-keying 检测（原文 sha ≠ manifest 记录 → 重分段 + 内容 sha 匹配）。改头 = 改原文 = 走这一条。→ 站得住。
  说法 ③"围栏内不进术语视图（候选、投影）、残留英文与括注对账"——termbase.mjs candidateView（第 440–441 行）先剥 ``` / ~~~ 围栏；handoff.mjs projectionFor（第 50 行）
    对 chunkText 剥 ``` 围栏再匹配；verify-mech.mjs stripMechanical（第 226 行）剥围栏 → 第 7 项 en-residue 看不到围栏内；termbase.mjs fenceAwareAnnotationMatches
    （第 253–279 行）跳过围栏内 → 终检 G3 / 6.5 的括注对账看不到围栏内。→ 站得住（细节：projectionFor 只剥 ``` 不剥 ~~~，candidateView 两种都剥——analysis.md 没写这一层，不算错）。
  说法 ④"代价：交付物里这些块是围栏块，不是列表"——是设计取舍的陈述，无需核。

D.4 scripts/test/README.md 的 TC-D 一节（第 338 行起）
  "实现分布"：consistency.mjs（buildChecklist 底料锚）/ status.mjs（过期清单 → consistency 动作、次序、指纹——TD1）；verify-mech.mjs（标准调用跑 4 / 4.5、chunk-nn 缺省、
    keep-list-scoped、整词——TD2；scaleVariants——TD4）；final-gate.mjs（special-phrases-form、G4——TD4；isMechanicalAnnotation——TD6）；TD3 的 --help 契约 / 选表 / glossary 解析
    在 status.mjs、consistency.mjs、termbase.mjs——与 5 个代码提交的 diff 逐项对得上（整词的 wholeRe 本体在 termbase.mjs，README 归在 verify-mech 的第 4.5 项下，是按用途写的，不算错）。
    "两格由脚本从 §5 逐字搬来，原表并写在「防什么」一格里的钉死用例在这里单列一栏"——与我 B.2 的量法一致。"评估 subagent 提出而后补的钉子（TD4-V1 / V3、TD6-T1）§10 #51、#53 有记"——与 e24d254 / 92e5c9d 的 diff 一致（见 E）。
  "用例实际所在"（grep -c '^test("TD…' 逐个核）：
    status.test.mjs：TD1-1…TD1-13 共 13、TD3-S1…S3 共 3；consistency.test.mjs：TD1-C1…C3 共 3、TD3-C1…C3 共 3；
    verify-mech.test.mjs：TD2-1…TD2-18 共 18、TD4-V1…V4 共 4；final-gate.test.mjs：TD2-F1…F3 共 3、TD4-F1…F5 共 5、TD6-T1 / T2 / T3 / T4 / T5 / T6a–d / T7a / T7b 共 11；
    termbase.test.mjs：TD2-T1 共 1、TD3-T1…T6 共 6。TD 开头的用例只在这五个文件里。与 README 那一段逐条相同；各文件的 TD 条数 = A.2 量到的净增数（16 / 6 / 22 / 19 / 7）。
    "批 D 的完整套件基线：501 / 501（15 个文件）"= A.3。

D.5 docs/WORKLOG.md 的批 D 条目
  commit 号 16 个（a59b90e、61570e8、1e19493、71b2434、949b3d1、0614b16、9a85622、fbec84a、1feafe6、d645d64、e24d254、5310476、6e8d113、5537d72、92e5c9d、166fc6f）与 git log 逐一相符；
  "431 → 469 → 481 → 490 → 501"与 §0.1 第 95 行的对账相同；各卡"红"的名单（TC-D-01 status 9 + consistency 3；TC-D-02 verify-mech 11 + final-gate 2；TC-D-03 8；TC-D-05 5；TC-D-06 7）与各卡执行记录 (a) 相同；
  analysis.md 2,552 → 4,167B、SKILL.md 19,975 → 19,927B 与 wc -c 相同。
  **措辞不准一处**（观察 ②）："5 个已交付运行拷到 /tmp 新旧对拍——status、consistency、Step 5、终检的输出逐字节相同"——按我 C 项的实跑：status --json 是逐字节相同；
    consistency 除底料锚那一行；Step 5 的新标准调用与旧带旗标逐条相同（与旧标准差 −10 / +5 / +15 条，不是"逐字节相同"）；终检 REPORT 三个运行逐字节相同、soai 与 sdlc 各多出 keep-list-scoped 行。
    HANDOFF 各卡执行记录写的是准确的（"去掉 keep-list-scoped 后 = 旧带旗标"、"diff 恰是那 10 行"），WORKLOG 这一句把它压扁了。不改变判定，记一条观察。

D 项结论：成立（六个文件的改动与代码对得上，analysis.md 新一节的每个说法站得住）；观察 ②（WORKLOG 一句措辞）。

下一项：E 评估之后补的三个钉子（e24d254、92e5c9d）。

--------------------------------------------------------------------
E. 评估之后补的三个钉子（e24d254 两处、92e5c9d 一处）
--------------------------------------------------------------------
E.0 读 diff
  e24d254（verify-mech.test.mjs，+7 / −1）：① TD4-V1 加一行 assert.ok(!sv("an 85%M bump").has("85%"))——"85%M"让量级正则先命中、走到带 % 的守卫；
    ② TD4-V3 的过列表加两条 pass()："A 2K-page manual with 10K rows." → "2000 页的手册，10000 行。"、"The fund is 500M dollars." → "基金为 500 百万美元。"；
    −1 是 TD4-V3 的标题（补"配了量级而译文里只有裸数字的也过…"）。条数 79 不变。
  92e5c9d（final-gate.test.mjs，+5 / 0）：TD6-T1 的"应认"再加两个只靠 scheme 那一支才认的 URL：https://localhost:3000/docs、https://192.168.0.1/admin。
  对应的变异（HANDOFF §10 #51 末、#53 末）：
    M1 第 6 项候选改成 `scale.get(n) ?? numberVariants(n)`（配了量级就只留换算候选——S29 禁止的"收"）；
    M2 删掉 scaleVariants 里 `if (token.endsWith("%")) continue;`；
    M3 删掉 termbase.mjs:323 `if (/^https?:\/\//.test(t)) return true;`。
  **我先按 diff 判的预期**：M1 → verify-mech.test.mjs 恰红 TD4-V3（裸候选 "2000" / "10000" / "500" 被顶掉 → 报 number-fidelity；V2 的正例译文里有换算候选、仍过；没配量级的 token 走 numberVariants、不变）；
    M2 → 恰红 TD4-V1（BigInt("85%") 抛 SyntaxError；别的用例里 % 后面没有紧跟量级字母）；
    M3 → final-gate.test.mjs 恰红 TD6-T1（新增那一行）；termbase.test.mjs 的 TA6 样本是 example.com 形、isPathOrDomain 照认，应仍全绿。
  然后看它写的：#51 末"改成只留换算候选 → 恰红 TD4-V3（红在新增的 2K / 10K 那一行）；删掉守卫 → 恰红 TD4-V1（SyntaxError: Cannot convert 85% to a BigInt）"；#53 末"没加钉子的测试文件对变异 75 / 75 全绿；加了钉子 → 恰红 TD6-T1"。与我的预期一致。
  变异拷贝（/tmp/tcd-all/eval/e/m{1,2,3}/，各由 git archive HEAD 的新树 cp -a 而来；diff -r 确认各只差那一行；node --check 通过）：
    m1: verify-mech.mjs 第 609 行 `const vs = [...numberVariants(n), ...(scale.get(n) ?? [])];` → `const vs = scale.get(n) ?? numberVariants(n);`
    m2: verify-mech.mjs 删第 310 行 `if (token.endsWith("%")) continue;`
    m3: termbase.mjs 删第 323 行 `if (/^https?:\/\//.test(t)) return true;`
  （m3 第一次用 sed 的正则写法报错，改用 grep -nF 取行号 + sed 'Nd' 删——不是测试脚本，是改拷贝的命令。）

下一项：E.1 实跑（每个变异：带钉子的测试文件 + 可能受影响的其它文件；另用加钉子之前的测试文件复跑，证"没加钉子时全绿"）。

E.1 实跑（node --test <一个文件>，严格串行；变异拷贝里另放了一份 ../yiyue31-translator——verify-mech.test.mjs 第 26 行 require fork 源 verify-mechanical.js，没有它整文件加载失败）
    第一次跑 m1 时 verify-mech.test.mjs 报 "Cannot find module '../../../../yiyue31-translator/scripts/verify-mechanical.js'"（tests 1 / fail 1）——是拷贝布局缺了兄弟技能，不是变异的结果；补上 ../yiyue31-translator 后重跑。
  M1（只留换算候选）：verify-mech.test.mjs 79 条 / 78 过 / **恰红 TD4-V3**——"2K / 10K → 2000 / 10000：不该报 number-fidelity——[{"check":"number-fidelity","message":"数字缺失或被改写：2、10"}]"；
     final-gate.test.mjs 75 / 75 绿。加钉子之前的 verify-mech.test.mjs（e24d254^）对 M1：79 / 79 全绿（活变异，钉子前没人捕获）。
  M2（删掉带 % 的守卫）：verify-mech.test.mjs 79 / 78 / **恰红 TD4-V1**——"SyntaxError: Cannot convert 85% to a BigInt"；final-gate.test.mjs 75 / 75 绿。钉子前的测试文件对 M2：79 / 79 全绿。
  M3（删掉 scheme 那一支）：final-gate.test.mjs 75 / 74 / **恰红 TD6-T1**——"应认（只靠 scheme 那一支）：https://localhost:3000/docs"；
     termbase.test.mjs 98 / 98 绿、verify-mech.test.mjs 79 / 79 绿。钉子前的 final-gate.test.mjs（92e5c9d^）对 M3：75 / 75 全绿。
  → 三个钉子都钉得住、都只红该红的那一条；与 §10 #51 末、#53 末写的变异证据逐条相同。E 项结论：成立。

--------------------------------------------------------------------
F. 没有兼容分支（读 86fac2d..HEAD 的 scripts/*.mjs diff：status / consistency / termbase / verify-mech / final-gate 五个文件，逐 hunk 看；另 grep 加进来的行里的 兼容|旧格式|legacy|升级前|回放|backward|fallback|回落）
  status.mjs：scanWorkdir 多两个推导输入（CLIST_ANCHOR_RE 行首锚定，取不到 → null）、fingerprint 加两段、consistencyListStale 判法与 ⚠ / 动作位、--help 退出码。
    "清单不带锚 → no-anchor（按过期处理）"是 S26 第 3 条明文的规则（"升级前扫的清单重扫一次即消，不留兼容分支"）——不是兼容分支，是任务书说的那种"规格明文要求"的处置。
  consistency.mjs：底料锚行加 sha、选表换 findGlossaryFile、--help 退出码。"合并稿不在 → 回落交付物（去元信息头）"是改前就有的路径（裁决 B），本批只给注释补了一句，不是新加的兼容分支。
  termbase.mjs：glossaryRows 第二张表表头、isEntryRow 拆得出主译名、wholeRe（新导出）、stripHeadingAnchors 围栏感知。没有"旧结构也认"的路径。
  verify-mech.mjs：scaleVariants（新）、第 4.5 项整词、第 4.6 项死键、keepList = registry（--keep-list 给的或自动读到的）、chunkNn 缺省取文件名、集合改名 + 加 keep-list-scoped。
    "译文不在 translated-chunks/ 下又没给 --keep-list → 三项照旧不跑"是 S27 明文（对照夹具与直接调 verify() 的调用方不变），不是兼容分支。
  final-gate.mjs：pmLineMarkedSkipped / PM_SKIPPED_START_RE（G4 以起头判）、special-phrases-form、isMechanicalAnnotation 与 G3 两头过滤、两个集合加新检查、radiusText 条件追加半句。没有兼容分支。
  docs/term-consistency/measure/measure-d.mjs（取证脚本）：删掉自己那份 wholeRe，改 import termbase 的。
  grep 加进来的行：命中的只有"回落交付物"四条（都是注释，讲的是改前就有的回落）与"升级前扫的清单"两条（注释，讲的是不留兼容分支）。
  F 项结论：成立——没有为旧版本产物 / 旧结构保留的兼容分支、回放模式或"旧格式也认"的路径。

下一项：G 说法属实（§8 四条；§11 第 26、27 条留给整批的事项；§0.1 基线表与 §6"批 D"表的数字）。

--------------------------------------------------------------------
G. 说法属实
--------------------------------------------------------------------
G.1 §8"批 D 算完，当且仅当"四条
  1. 六张卡的评估标准都成立、执行记录完整、各卡"红"的清单与对拍结果登记在案 —— **成立（就已核的部分）**：卡面 / 执行记录 / 评估行齐全（B.3）；对拍结果我逐条复跑相同（C）；
     三个钉子钉得住（E）；TC-D-04 的评估标准 TD5 成立（B.2、B.4、D）。各卡"红"的清单（对每张卡改前的树逐条实跑）我没有复做——见"没查的"。
  2. run.sh exit 0、≥ 431、既有断言只有 §6 登记的那一条被改 —— **成立**：exit 0、501 / 501（A.3）；被改的既有行只有 termbase slash-only 那一处（同一条用例的标题随之改名，§0.1 / §6 登记过）与
     status 的 13 处夹具（登记过），其余 +1,486 行纯追加（A.2）。
  3. 文档与判据登记同步：S10 / S19 订正注（B.1）、test/README 的 TC-D 判据（B.2）、analysis.md（keep-list 三句 / 精选表两条 / 新一节——D.3）、unify.md 重扫那一句（1e19493 的 diff 核过，
     "重跑 merge 之后清单就是对旧合并稿扫的…先给 consistency"）、SKILL.md 那一句（D.1）；字节门全绿（B.4）—— **成立**。
  4. 另开会话评估给出结论（§11 第 28 条）—— 本报告。

G.2 §11 第 26、27 条留给整批的事项
  #26：没有指明留给整批的事项（三样都已由另开会话的评估核过，§10 #47）。
  #27 ②："60 个文件上 stripHeadingAnchors 的新旧对拍…评估会话要做可以自己做一遍"—— 已做：60 / 60 相同（C.6）。
  #28 括号里请一并核的三样：TC-D-04 的六个文档文件（D：全部对得上）；三个钉子（E：全部钉得住、只红该红的）；
     §10 #51 观察 ①（"不收"没钉住 → e24d254 的 V3 两条，E 实跑钉得住）、③（卡面 (a)"③ 全部" → TC-D-04 已在 TC-D-05 卡面改成"①、② 的正例与 ③ 的反例恰红"并带订正注）；
     §10 #53 观察 ①（运行时文档没讲机械类豁免 → SKILL.md Step 7、adjudicate-prompt 两处、translate-prompt 一处各补半句，D.1 / D.2 核过；terminology.md 第 36 行没动、§6 登记为"贴着字节门"）、
     ③（卡面 (a)"三条恰红" → TC-D-06 卡面已改成"两条正例恰红、反例改前改后都绿"并带订正注）—— 都已处置。
  #27 ⑤ 的"82 / 82"我复量了（脚本 /tmp/tcd-all/eval/c/count82.mjs，只读；取法同 final-gate 第 596–603 行：parseLedger 的 keep ∪ fenceAwareAnnotationMatches(trim)）：
     台账保留 248 / 机械类 82（sdlc 12 / 41、soai 2 / 85、com 19 / 28、cct 12 / 18、wsp 37 / 76）；译文括注按 chunk 去重 326 / 机械类 82（12 / 19 / 12 / 2 / 37）—— 与 S31、TC-D-06 执行记录 (b) 逐个相同。

G.3 §0.1 测试基线表（A.3 逐格相同：501，15 格全对）与 §6"批 D"表的数字
  第 1 行 slash-only：−4 行 = 标题、期望、上方注释、文件头一句 ✓（A.2）。
  第 2 行 13 处夹具的行号（:578、2229、2393、2440、2467、2617、2726、2852、2914、2944、2968、2983、3000）—— 对 diff 的旧文件行号逐一相同（:2983 是 dir2 ✓）；TC2-2 / TC4-3 / TC5-4 各加一行 ✓；consistency 顶部 1 行 import ✓。
  "已交付运行"行：−10 / +5 / +10、终检 diff 恰为 keep-list-scoped 行 ✓（C.3、C.4）；"soai 25 → 33、sdlc 270 → 272" ✓。
  字节数：analysis.md 2,552 → 3,047（a59b90e）→ 3,455（1feafe6）→ 4,167（5a53679）；unify.md 2,798 → 2,980（1e19493）；SKILL.md 19,975 → 19,927；adjudicate-prompt 4,636 → 4,818；translate-prompt 5,741 → 5,804
     （git show <rev>:./… | wc -c 逐个核）—— 与 §6、S30、各卡执行记录 (d) 写的全部相同。
  → G 项结论：登记里的说法属实（除 WORKLOG 那一句措辞，观察 ②）。

====================================================================
结论（定稿）
====================================================================
**通过**。§8 的四条都成立（第 1 条按我核到的范围），没有应修的缺陷；登记（HANDOFF §0.1 / §4.6 / §6 / §10、test/README、WORKLOG 的数字）里的说法属实。

应修的缺陷：无。

观察（4 条，都不改变判定）：
  ① test/README 的 TD5 有"钉死用例"一栏（sizes.test.mjs 档 1 / 档 2；登记项人工核对），HANDOFF §5 的 TD5 行没有——两边不对称；判据与防什么两格逐字一致。
  ② docs/WORKLOG.md 批 D 条目"测试与验收"那一句"5 个已交付运行拷到 /tmp 新旧对拍——status、consistency、Step 5、终检的输出逐字节相同"把四种对拍压扁了：
     实际是 status --json 逐字节相同；consistency 除底料锚行；Step 5 新标准 = 旧带旗标（与旧标准差 −10 / +5 / +15 条）；终检三个运行逐字节相同、soai 与 sdlc 各多 keep-list-scoped 行。
     HANDOFF 各卡执行记录写的是准确的。建议 WORKLOG 这一句改成"对拍结果与 plan-TC-D §8 的口径逐条相符"。
  ③ references/analysis.md 新一节说"围栏内不进术语视图（候选、投影）"——代码里 candidateView 与 stripMechanical 认 ``` 与 ~~~ 两种围栏，handoff.mjs 的 projectionFor 只认 ```；
     用 ~~~ 围栏的块不进候选与散文视图、但会进投影匹配。这是改前就有的不一致（不是批 D 引入的），新一节的建议（参考文献围栏）对 ``` 围栏成立；要不要让 projectionFor 也认 ~~~ 或在文档里点明，由用户定。
  ④ 任务书 C.1 写"status.md 除'推导时间'外相同"——实跑是除推导时间与产物指纹外相同（指纹多两段是 S26 登记过的）；plan-TC-D §8 的写法（"比 state，不比指纹"）是准确的。

自检（补充）：
  - 读过的前几个会话的东西：只有任务书允许的 /tmp/tcd-02/acc/run-step5.mjs（读了全文、没用它，自己敲的循环）；对 /tmp/tcd-02/acc/ 做过一次 ls -la（只看到文件名）。其它 /tmp/tcd-0x/ 一律没碰。
  - 我写的脚本四个，都在 /tmp/tcd-all/eval/ 下、都先 node --check / bash -n：b/cmp-td.mjs（B.2，正常）、c/step5.sh（C.3，跑到 soai 08 时 printf 八进制报错——按规矩没修，08 / 09 改直接命令补跑）、
    c/sha-cmp.mjs（C.6，正常）、c/count82.mjs（G.2，正常）。改拷贝的命令 sed 的一次正则写错（m3），换 grep -nF 取行号 + sed Nd——那是改拷贝不是测试脚本。
  - node 进程：run.sh、Step 5 循环、终检循环各在后台串行跑的时候，前台只用 git / sed / grep / awk 读文件，没有同时起第二个 node；E 项与两个计数脚本是前台一个一个跑的。
  - 没有跑过 probe.mjs；没有在 /home/claude/project/refined-stock 下跑任何 CLI；没有 commit / stash / checkout / reset / restore / clean；没有改仓库里的任何文件。
  - 报告里引用的原始输出都是从日志 / 文件里摘的；"相同"的地方尽量写了比法（cmp / diff / 逐行）与数。

没查的：
  - 各卡"改前必须红"的清单：没有对每张卡改前的树逐条复跑（任务书 A–G 没有列这一项；逐卡评估都做过）。我做的代替是：三个钉子的变异（E）、两棵树整批的对拍（C）、完整套件（A.3）。
  - TC-D-01 的实走（拷贝退回 consistency 阶段 → 改译文重跑 merge → ⚠ + 动作 consistency → 跑 consistency.mjs → cold-read）没有复做；TC-D-01 的两个变异（重扫段挪位）没有复做。
  - TC-D-02 的变异（chunkNn 恒 null、只改原文侧整词）、TC-D-03 的变异（.at(-1)）、TC-D-05 的变异（9 份）没有复做；checkKeepList / assertForkAgrees 四处逐字节相同没有复核（只看了 diff 里它们没有 +/- 行——
    verify-mech.mjs 的 diff 中确实没有这两个函数体的 hunk）。
  - TC-D-05 评估说的"原文里有 264 处字母量级、15 处量级词"与"47 对构造"没有复量。
  - 终检带 --probe-truth 的调用、final-gate --json 模式没做（口径里不带）。
  - evaluation-TC-B.md §3.4 ① 的销账注只看了 diff 的存在，没核内容。
  - refined-stock 只读：开始、拷贝后、runs-fg 拷贝后、结束四次 porcelain 都是 0 行。仓库：结束 porcelain 仍只有主会话那条 HANDOFF 注，没有多出我的东西。
下一项：无（报告定稿）。
--------------------------------------------------------------------
（以上为报告原样）
====================================================================
附：任务书原文（主会话 2026-12-21 写的；评估 subagent 只拿到这一份——不含主会话的任何结论）
====================================================================
你是评估员，做 xl-translator 技能"术语一致性改进批 D"的整批评估（六张任务卡都做完了；HANDOFF §11 第 28 条）。结论只有两种：
  通过   —— §8"批 D 算完"的四条都成立，没有应修的缺陷；登记里的说法属实
  不通过 —— 列出应修的缺陷（文件、位置、怎么触发、应该是什么）
另列"观察"（不算缺陷、但值得记下）与"没查的"。评估的意义在换一双眼睛：派你的会话自己做了最后一张卡（TC-D-04）、也在逐卡评估之后自己补过三个钉子——这几样没有第二双眼睛，你只对自己的实跑结果负责。

====================================================================
对象
====================================================================
- 仓库根 /home/claude/skills/yiyue31-skills；技能目录 = 仓库根下的 yiyue31-xl-translator/。当前 HEAD 5a53679。
- 批 D 的范围：改前的树 86fac2d（立卡提交，只动文档；代码与它之前的 15f7b69 相同）→ HEAD 5a53679。
  代码提交：a59b90e（TC-D-02）、1e19493（TC-D-01）、0614b16（TC-D-03）、1feafe6（TC-D-05）、6e8d113（TC-D-06）；
  评估之后补的钉子（只动测试）：e24d254、92e5c9d；文档与运行时文档：5a53679（TC-D-04）；其余提交只动 docs/term-consistency/HANDOFF.md。
  看范围：git -C /home/claude/skills/yiyue31-skills log --oneline 86fac2d..HEAD
          git -C /home/claude/skills/yiyue31-skills diff --stat 86fac2d HEAD -- yiyue31-xl-translator
- HANDOFF 里各卡的执行记录、"评估"行、§10 #44–#54、§6"批 D"的表、§0.1 的测试基线，都是**待核的说法，不是事实**——自己读、自己实跑之后再下结论。
- 不要读 /tmp/tcd-01/、/tmp/tcd-02/、/tmp/tcd-03/、/tmp/tcd-05/、/tmp/tcd-06/、/tmp/tcd-04/ 下的任何东西（前面几个会话的任务书、报告、日志、对拍输出、备份）——里面的结论会带偏你。你自己的东西全部放 /tmp/tcd-all/eval/（报告也在这里，见末尾）。

====================================================================
材料（HANDOFF 的行很长，用 sed -n 'A,Bp' 取；不要整读）
====================================================================
HANDOFF = /home/claude/skills/yiyue31-skills/yiyue31-xl-translator/docs/term-consistency/HANDOFF.md
- 第 1430–1434 行：§8"批 D 算完，当且仅当"的四条
- 第 1555 行：§11 第 28 条（整批评估的清单；括号里是请一并核的几样）
- 第 1049–1189 行：§4.6 六张卡（卡面、执行记录、"评估"行）
- 第 1190–1268 行：§5 判据表（TD1–TD6）；第 1269–1375 行：§6 基线影响（看"批 D"那张表）
- 第 1513–1523 行：§10 #44–#54
- 第 514 行起：S10；第 605 行起：S19（各有一条"订正（S27）"的带日期订正注）
- 第 78–96 行：§0.1 的测试基线表（A 项要对数）
其它文件：
- docs/term-consistency/plan-TC-D.md 第 340–353 行：§8"已交付运行上的对拍口径"（C 项逐条照它比）
- scripts/test/README.md 的 `## TC-D 判据`；SKILL.md；references/analysis.md、adjudicate-prompt.md、translate-prompt.md、unify.md；docs/WORKLOG.md 的批 D 条目（"批次: TC-D"那一条）

====================================================================
要查的（每一项都写：做法、命令、原始输出摘录、结论）
====================================================================
A. 基线对账。
   - 测试文件的改动：git diff 86fac2d 5a53679 -- yiyue31-xl-translator/scripts/test/unit/ ——既有断言被改的只有登记的那一条
     （termbase.test.mjs「parseGlossary：数据行迁移前后逐条不变」里 slash-only 行的期望；§6"批 D"表第一行）；
     status.test.mjs 的夹具改动（§6 登记：13 处手写清单换成带合并稿锚的辅助函数、其中三条用例在第二次 runMerge 之后重写清单）核一下是不是只有这些；
     既有用例没有被删除或改名（86fac2d 与 HEAD 两个版本的 test 名集合：旧的 ⊆ 新的——逐文件比）。
   - 自跑 run.sh：bash scripts/test/run.sh > /tmp/tcd-all/eval/run-sh.log 2>&1（在技能目录下；严格串行）；exit 几、逐文件条数（Node 25 重定向到文件是 spec 报告器：
     条数看 "ℹ tests N" 行，红的看行首 ✖——末尾 "failing tests:" 会再列一遍，别重复计）；431 → 501 的对账与 §0.1 测试基线表逐文件对。跑完 git status --porcelain 里不应多出你的东西。
B. 文档与登记同步。
   - S10 / S19 两条订正注在不在、与规格 S27 的说法一致不一致（读 S27 与两处订正注）。
   - HANDOFF §5 的 TD1–TD6 与 scripts/test/README.md 的 TC-D 表：判据、防什么两格逐字一致（用脚本比，别用眼看）。
   - 卡面、裁定（§1.11 #25–#36）、D21 起（§2）、各卡的执行记录与"评估"行齐不齐（§8 第 1 条）。
   - 字节门：sizes.test.mjs 的结果；SKILL.md 与 references/*.md 的字节数。
C. 已交付运行拷贝上的整批对拍（真实目录只读；旧树 = 86fac2d，新树 = HEAD；逐条按 plan-TC-D.md §8 的口径）。
   5 个已交付运行在 /home/claude/project/refined-stock/xl-translator/ 下：AI-Native-SDLC-playbook-r2、commerce-agents-anatomy、
   how-the-claude-code-team-does-code-review、State-of-AI-Report-2026、weight-space-programming。
   两棵树的取法（在技能目录下跑——pathspec 相对 cwd）：
     mkdir -p /tmp/tcd-all/eval/old/yiyue31-xl-translator && git -C /home/claude/skills/yiyue31-skills/yiyue31-xl-translator archive 86fac2d ./scripts ./references ./SKILL.md ./probe | tar -x -C /tmp/tcd-all/eval/old/yiyue31-xl-translator
     mkdir -p /tmp/tcd-all/eval/new/yiyue31-xl-translator && git -C /home/claude/skills/yiyue31-skills/yiyue31-xl-translator archive HEAD ./scripts ./references ./SKILL.md ./probe | tar -x -C /tmp/tcd-all/eval/new/yiyue31-xl-translator
     （HEAD 那份也可以直接用仓库工作副本——它跑起来只读。）
   先 cp -a 到 /tmp/tcd-all/eval/runs/<运行>/{old,new}（两棵树各一份新鲜拷贝），只对拷贝跑 CLI，命令里一律写拷贝的路径；每个 CLI 的参数以 --help 为准。
     - status：5 个运行 --json 的 state 逐字段相同（指纹除外——批 D 给指纹多加了两段，是登记过的）；status.md 除"推导时间"外相同。
     - consistency：输出除"底料锚"那一行外逐字节相同。
     - Step 5（verify-mech.mjs）：新代码标准调用的 --json FAIL 列表 = 旧代码带旗标（--keep-list 与 --chunk-nn，按 --help）的 FAIL 列表，30 个 chunk 逐个相同；
       新标准 − 旧标准 = 恰好 −10 条 en-residue、+5 条 keep-list-body、+10 条 keep-list-scoped（soai 8 + sdlc 2），别的 check 一条不动。
       （chunk 清单在运行目录的 manifest.md：chunks/<文件> 对 translated-chunks/translated-chunk-NN.md。可选：有一个只跑只存的驱动 /tmp/tcd-02/acc/run-step5.mjs
        ——它不含任何结论，用法在文件头，先加 --dry 看它要跑什么；自己敲循环也行。）
     - 终检（final-gate.mjs <运行目录>，两棵树同一组参数）：新旧 REPORT.md 的 FAIL 行 diff 恰好是那些 keep-list-scoped 行；拷贝上现存的 completeness / term-coverage /
       annotation-dup / probe 等 FAIL 两边一样。TC-D-05（G4 以起头判）与 TC-D-06（G3 不计机械类括注）在已交付拷贝上不应改变任何 FAIL 行——对得上就写"对得上"。
     - 第 6 项（数字保真 number-fidelity）：新 ⊆ 旧（口径里是空集对空集）。
     - 散文视图：60 个文件（30 原文 + 30 译文）上 stripHeadingAnchors 的新旧输出逐一相同（TC-D-03 第 5 处；函数从两棵树的 termbase.mjs 各取）。
   两边各用了什么参数写清楚；数字与 plan-TC-D §8 / HANDOFF §6 的说法对不上的地方照实写。
D. TC-D-04（主会话做的，没有第二双眼睛）。提交 5a53679 的六个文档文件逐个看 diff：
   - SKILL.md：13 处 `{skill-dir}/references/` 改成 `references/` 是不是只改记法、意思不变（有没有哪一处改完指错地方）；补的两句与代码对不对得上——
     "前邻未过审时缺省"对 handoff.mjs；"URL / 文件路径 / 裸域名的括注不计"对 final-gate.mjs 的括注对账。
   - references/adjudicate-prompt.md（两处）、references/translate-prompt.md（一处）补的半句与 final-gate 的判据对不对得上——"带 scheme 的 URL、文件路径、裸域名"
     是不是恰好等于 isExemptAnnotation 的前两支；"产品名如 Node.js 不算，照常登记"对不对。
   - references/analysis.md 新开的「原文工作件的头部与不译的块」一节：每个说法在代码 / 运行时文档里站不站得住（YAML 头撞残留英文；围栏内不进术语视图、残留英文与括注对账；
     落盘后改头要 re-keying）。能实跑的实跑（在 /tmp 造小文件调 CLI）。
   - scripts/test/README.md 的 TC-D 一节："实现分布""用例实际所在"两段的话逐个 grep 用例名核对。
   - docs/WORKLOG.md 的批 D 条目：commit 号、条数、各卡"红"的名单与 HANDOFF 对不对。
E. 评估之后补的三个钉子（e24d254 两处、92e5c9d 一处；都没有第二双眼睛）。读 diff；把对应的变异在 /tmp 拷贝里各做一遍
   （是什么变异、预期恰红哪几条，HANDOFF §10 #51、#53 的末尾写了——先自己按 diff 判断该红哪几条，再看它写的，然后实跑）。
F. 没有兼容分支。86fac2d..HEAD 的代码改动（scripts/*.mjs）里有没有为旧版本产物 / 旧结构保留的兼容分支、回放模式或"旧格式也认"的路径
   （本项目的规则：默认不考虑向后兼容——不为旧版本产物保留兼容分支、披露规则或回放模式；只有规格明文要求的才算，比如 S26 的"清单不带锚 → 同上（文案不同）"）。读 diff 判，找到就列出来并对照规格。
G. 说法属实。§8"批 D 算完"的四条逐条标"成立 / 不成立（差在哪）"；§11 第 26、27 条里逐卡评估留下的、指明留给整批的事项逐条核；
   §0.1 测试基线表、§6"批 D"表里的数字逐条核。你自己的结果与登记不一样的地方，写两边各自的数与命令。

====================================================================
硬约束
====================================================================
- 仓库只读：不 commit / stash / checkout / reset / restore / clean，不改技能目录与仓库里的任何文件（HANDOFF 的工作副本里可能有一条主会话写的"评估在跑"的注，不要动它）。要改代码（变异）只在 /tmp 的拷贝里。
- /home/claude/project/refined-stock 只读：从不在它下面跑任何 CLI（会往运行目录追加写 verify-results.json / events.jsonl）；先 cp -a 到 /tmp/tcd-all/eval/runs/ 再跑。
  开始与结束各看一次 git -C /home/claude/project/refined-stock status --porcelain，都应是空的。
- 测试严格串行、一次一个文件：node --test <一个文件>；不对目录跑 node --test；不派 subagent；不并行跑任何测试。机器内存紧（约 1GB 可用），一次只跑一个 node 进程。
- 不要无参跑 probe.mjs（会往技能目录的 probe/truth/ 写文件）。
- 一次性脚本：能用直接命令（jq / cmp / diff / comm / shell 循环 / node -e 一行）就不写脚本。要写的先想清它拦什么，落成 /tmp/tcd-all/eval/ 下的小文件、先 node --check；
  **脚本自己出错了就停，不修了再写**，改用直接命令，并在报告里写明。
- 循环里 cd 进别的目录之后，输出文件一律写绝对路径（相对路径会落进别的目录）。
- 不确定的地方照实写"没查"或"存疑"，不要猜。

====================================================================
报告（边做边写，防中途被用量上限打断）
====================================================================
- 从第一步起就把报告写到 /tmp/tcd-all/eval/report.txt（纯文本；用追加的方式，每做完一项就落盘，并在末尾写一行"下一项：…"）。这一趟比较长——**每一小项做完就落盘**。
- 报告的"结论"部分要**先写**（做完 A、B 有了初步判断就先落一行，最后再定稿），自检与补充放在最后——中途被打断时最后那段回复是丢的，磁盘上的才算数。
- 开头三行：结论（通过 / 不通过 / 还没做完）、应修的缺陷（没有写"无"）、观察（几条）。之后按 A–G 每项：做法、命令、原始输出摘录（不要只写"相同"）、结论。最后一节"没查的"。
- 最后的回复里只要：结论、应修的缺陷、观察各几条、报告路径。
====================================================================
处置（主会话，2026-12-22；用户对"记录并提交、改两处小地方、老问题记进待办"回"继续"）
====================================================================
结论是通过，没有应修的缺陷。4 条观察的处置（登记在 HANDOFF §10 #55）：
  ① 已对齐：HANDOFF §5 的 TD5 行补"钉死用例"一句，scripts/test/README.md 的 TD5 那一格改成与它逐字相同。
  ② 已改：docs/WORKLOG.md 批 D 条目"测试与验收"那一句改成"对拍结果与 plan-TC-D §8 的口径逐条相符"，并写明四种对拍各自的结果。
  ③ 登记不改：进 backlog（HANDOFF §1.2 #21）。已交付的 5 个运行里行首 ~~~ 的围栏 0 行，没有实际影响；
     下次动 references/analysis.md 时补一句"代码块请用三个反引号"；要不要让 projectionFor 也认 ~~~ 由用户定。
  ④ 记一笔：只是任务书的措辞，不改任何东西。
