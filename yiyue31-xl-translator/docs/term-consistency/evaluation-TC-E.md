# 批 E 整批评估（TC-E）

> 评估 subagent：2026-12-30 22:50 派出，23:13 报告定稿（约 23 分钟，没有被打断）；在实现会话里派的 general-purpose subagent（不是 fork；用户 2026-12-20 定的做派，HANDOFF §1.11 #36），没有另开会话。对象：`15fa6b4..034b0bb`（批 D 收官之后的 32 个提交：批 E 的规划、立卡与九张卡）。清单：HANDOFF §11 第 29 条，任务书的 A–J 十项（任务书原文附在文末）。
> 本文的来历：正文（两条说明线之间）是评估 subagent 的报告原样拷贝，主会话一字未改；任务书也是原样。本段、"主会话核出的出入"一节与文末的"处置"一节是主会话 2026-12-31 加的。
> 深度：按任务书 A–J 的做，没有另加核对；没核到的地方写在正文末尾"没查的"。
> 经过：报告 2026-12-30 定稿后，主会话先核了它唯一不成立的一项（E）、把取证脚本修掉（`b586f76`），再开始照录；2026-12-31 04:36 用户让"停在检查点"（登记留在工作区、没有提交），回"继续"后改措辞小错、核报告的总数、照录、提交（HANDOFF §10 #77 / #78）。
> 读法：先看正文开头两行与文末"结论"；逐项证据在 A–J；评估 subagent 自己出过的错在正文"观察"的最后一条里。

## 主会话核出的出入（照录时以这里的为准）

- **总数没有出入**（2026-12-31，对着它的原始输出（本机 `/tmp/tce-09/eval/`，易失）、git 与主会话自己的命令逐项核过）：
  - A：`A-run.txt` 里 15 个文件的 `ℹ tests` 求和 583、行首 ✖ 0 条、exit 0。
  - B：改前的树 501 / 501；用例名旧的 490 条、新的 572 条，只在旧里的 3 条、只在新里的 85 条；七个测试文件的 numstat（README +19 / −4、consistency +477 / −4、final-gate +501 / −0、handoff +29 / −1、status +214 / −29、termbase +376 / −1、verify-mech +319 / −3）与 `git diff --numstat 15fa6b4 034b0bb` 相同。
  - C：批 E 的用例按前缀 grep 共 83 条（consistency 21、verify-mech 13、termbase 19、status 8、final-gate 19、handoff 3）。
  - G：十二棵树的条数 501 → 515 → 530 → 537 → 552 → 555 → 566 → 567 → 570 → 580 → 583 → 583，十二份输出都是 ✖ 0 条、末行"✅ 全部测试通过"。
  - H：TC-E-04 的红名单——termbase 6 条（TE3-T1 / T2 / T3 / T4 / T6 / T7）+ status 2 条（TE3-S1 / S2）+ final-gate 2 条（TE3-F1 / F2）= 10 条；四条钉子的变异各恰红 1 条（TE5-12：94 条里；TE7-11 / TE7-12：41 条里；TE7-13：117 条里）；H3 第一次那次（改了 0 行、41 / 41）不算证据，与它自己记的一样。
  - I：`git rev-list --count 15fa6b4..034b0bb` 是 32；§0.1 提交表里批 E 的 31 个哈希都在这 32 个里。
  - D（五个运行的新旧输出重数）：status 的 ⚠ 行 sdlc 2 → 1、com 2 → 1、cct 2 → 1、soai 4 → 3、wsp 7 → 1，少的正是它列的那几行；consistency ① 主表行 0 / 0 / 0 / 2 / 0、专名层 5 / 7 / 4 / 19 / 0 处、`stats` 只多 `termFlagsProper` 与 `lineOffset`（五个都是 9）、清单行数 84 → 85、52 → 54、60 → 67、143 → 128、64 → 65；Step 5 的 30 个 chunk：fails 16 → 16、passed 16 → 16、括注数告警 21 → 3、其余告警 3 → 3；终检退出码 4 → 4、`annotation-dup` 行 0 / 0 / 0 / 2 / 5 → 0 / 0 / 0 / 2 / 0（合计 7 → 2）、`REPORT.md` 行数 327 → 327、173 → 212、56 → 95、104 → 151、53 → 89。
- **E 项属实，已修（`b586f76`，2026-12-30）**：主会话读脚本核过——[A] 的 `classifyHit`、[B2] 的 `sampleView` 与 ⑦ 取法确实是规划原型，只有 [E2] 换成了 import。按报告给的第一条路改（脚本自己的注释本来就写着"立卡后换成 import"——不留第二份判法）：[A] 的归类改取 `consistency.mjs` 的 `classifyTermHit`（元信息行那一类仍在脚本里判——脚本量的是规划时 ① 的视图，元信息行还在里面）；[B2] 的「新」「旧」两头都取真函数（`seamEntries` / `styleSamples`），「旧」取新增的第三个参数 <旧 skill-dir>，没给就跳过。只动那一个文件（+34 / −60）。五个运行的 /tmp 拷贝上改前改后对比：[A] 四份输出逐字节相同（23 个术语 / 39 处：元信息行 1、专名 35、其余 3），[E] 3、[E2] 11 处（标签段上 7、其余 4）不变；[B2] 改后脚本 ×（新树 + 基线树）与改前脚本 × 基线树在 [E2] 之前逐行相同（接缝 25 条里 6 条变、首段样本 30 个里 16 个变）。这一步没有第二双眼睛。
- **措辞小错 4 处，已改（2026-12-31，都在 HANDOFF）**：S9 / S11 两条订正注的"下文"→"上文"；§5 的 TE1 行去掉末尾多出的空格子（6 根竖线 → 5 根，与 test/README 的那一行逐字节相同）；"S11 第一条之后"→"S11 小节末尾"（S39 的订正括注、TC-E-09 卡面执行记录、§10 #74 ③、#76 ① 四处）；"第 13 行已删 / 同删"→"第 13 行标签串里的 ⑦ 已去掉"（§8 第 3 条、§6 的一行）。另把"多出的一个空格"改成"空格子"（提交表 TC-E-09 那一行、卡面执行记录、#74、#76）。
- **WORKLOG 批 E 条目的两处，已改**：日期起点 2026-12-24 → 2026-12-23（规划 v0 是 2026-12-23）；commit 栏补上规划两笔（`231e8f1`、`f78d44c`）与 `d115755`，以及之后的 `034b0bb`、`b586f76`。
- **报告没提、主会话照录时另核出的一处**：`scripts/test/README.md` 里有两个判据的编号都是 TE1——`## S3b 判据` 那张表的 TE1（2026-10-17 起，`d84ce85`）与 `## TC-E 判据` 的 TE1（批 E）。两张表各自成节，批 E 的用例名是 `TE1-A1` 这种带二级编号的写法，不会找错；不影响判定。登记 backlog（HANDOFF §1.2 #42），改不改号由用户定。
- **报告里的行号**：指提交 `034b0bb` 那一版的 HANDOFF（它的材料是 `git show` 导出的）；之后本文加了几行，同一个位置现在要往后数 2 到 7 行。

--------------------------------------------------------------------
（以下为评估 subagent 的报告原样——2026-12-30 23:13 定稿，338 行）
--------------------------------------------------------------------
批 E 整批评估报告（独立评估员，2026-12-30）
======================================================================
对象：基线 15fa6b4（tag v0.7.0）→ 终点 034b0bb（HEAD，提交数待 I 项核）
环境：
  - 仓库 /home/claude/skills/yiyue31-skills（技能目录 yiyue31-xl-translator/），只读；工作区只有 HANDOFF.md 有未提交改动（派出的会话写的"评估进行中"登记）
  - HEAD 整份拷贝 /tmp/tce-09/eval/new/yiyue31-xl-translator（cp -a；diff -rq 对工作区的 scripts/references/SKILL.md/probe 逐件相同；工作区对 034b0bb 这四条路径 git diff 为 0 字节）
  - 基线树 /tmp/tce-09/eval/old/yiyue31-xl-translator（git archive 15fa6b4 ./scripts ./references ./SKILL.md ./probe | tar -x）
  - 两棵树旁边都链了 yiyue31-translator -> /home/claude/skills/yiyue31-skills/yiyue31-translator（链前核过目标存在、链接路径空闲）
  - 提交版材料导出：/tmp/tce-09/eval/handoff-034b0bb.md（2078 行、969,006 字节）、plan-TC-E-034b0bb.md（428 行）
  - refined-stock：git -C /home/claude/project/refined-stock status --porcelain 开工前为空
  - node v25.5.0；内存 1868MB 总 / 1220MB 可用（开工时）
  - 备注：拷贝目录不带 .git（仓库根在上一级），所以对拷贝不能用 git diff 核——改用 diff -rq 对工作区，工作区再对提交核，两步等价。

A 完整测试与字节门 —— 成立
  做法：cd /tmp/tce-09/eval/new/yiyue31-xl-translator && bash scripts/test/run.sh > /tmp/tce-09/eval/A-run.txt 2>&1
  看到：exit=0；末行 "✅ 全部测试通过"；15 个文件；行首 ✖ 共 0 条
    逐文件 ℹ tests：consistency 41 / derive-bilingual 23 / final-gate 94 / handoff 23 / import-draft 11 / merge 19 /
      probe 9 / segment 11 / sizes 4 / status 121 / termbase 117 / verify-mech 92 / word-counter 3 / merge.regression 7 /
      segment.regression 8 —— awk 求和 = 583；fail 全为 0
    其余九个文件（除 termbase/final-gate/handoff/consistency/status/verify-mech 外）= 23+11+19+9+11+4+3+7+8 = 95
    wc -c SKILL.md → 19927（硬门 20,000B；基线树同值，批 E 没动 SKILL.md）
    wc -c references/*.md | sort -rn → 最大 terminology.md 5996，其次 translate-prompt.md 5804、evaluate-ai-tone.md 5424（硬门 6,000B）
    sizes.test.mjs :48 `assert.ok(b <= 20 * KB …)`、:58 `assert.ok(b <= 6 * KB …)`——两条硬门断言在套件里、绿
  判定：成立。exit 0、583/583、逐文件与登记（termbase 117、final-gate 94、handoff 23、consistency 41、status 121、
    verify-mech 92、其余九个合计 95）逐个相同；19,927B / 5,996B 与登记相同。
  观察（已核清，不构成问题）：ls scripts/*.mjs 是 12 个文件，§0.4 "封闭集"条写"scripts 13 件"——差的那一件是 segment/ 子目录；
    SKILL.md :22 "scripts/（13，运行时封闭集）：segment/、verify-mech.mjs、…、cli-guard.mjs"正是 12 个 .mjs + segment/ = 13，对得上。

下一项：B 基线对账
B 基线对账（§8 第 2 条、§11 第 29 条） —— 成立
 ① test( 定义行与条数
  做法：对两棵树的 unit/*.test.mjs + regression/*.test.mjs 数行首 `test(`（唯一的存在定义写法；其余命中全是 `regex.test(`）；
       名字取第一段字符串，comm 比集合差；另在基线树上实跑 run.sh（/tmp/tce-09/eval/B-run-old.txt）。
  看到：定义行 old=490 / new=572（净 +82）；node:test 实跑条数 old=501 / new=583（净 +82）——登记的 501 → 583 是实跑条数
       （import-draft 等文件有循环里一行定义多条的用例，故实跑数比定义行多 11），两种口径净差都是 82。
       基线树 run.sh：exit 0、501/501、✖ 0；逐文件 consistency 20 / final-gate 75 / handoff 20 / status 114 / termbase 98 /
       verify-mech 79，其余九个文件与 HEAD 相同（95）→ 差 +21 / +19 / +3 / +7 / +19 / +13 = 82。
       名字只在旧树（3 条）：
         status.test.mjs「S2⑦ 派发计数 >90 WARN：91 → WARN 在场…；90 → 不 WARN」—— 整块删（29 行，含节注释与空行），
           由新用例 TE4-1「重评线退役：91 次派发不出声」取代（断言相反：人话与 --json 都没有「>90」）
         termbase.test.mjs「parseGlossary：数据行迁移前后逐条不变（…）」—— 改标题（尾部加"订正 2026-12-29，S38.1 / TC-E-08…"），同一用例
         verify-mech.test.mjs「TB5-1 returns 缺省与空台账都零检查：…」—— 改标题（加带日期的订正注），同一用例
       名字只在新树：85 条 = 83 条真新增（含 TE4-1）+ 2 条改标题；按文件 consistency 21 / final-gate 19 / handoff 3 / status 8 /
       termbase 20 / verify-mech 14。没有新增测试文件。
 ② 既有断言被改的（git diff 15fa6b4 034b0bb -- ./scripts/test，numstat：consistency 477/4、final-gate 501/0、
       handoff 29/1、status 214/29、termbase 376/1、verify-mech 319/3、README 19/4）。带「-」的行逐行归类：
       consistency 4 行 = TA11-1 :204–205（「① 表头五列」「新两列渲染成 —」）、TA11-3 :296（「① 表按五列出」）、TA11-5 :320（pair 行）
         ——awk 用最近的 test( 行核过归属，与 §6 :1655 写的 :204–205 / :296 / :320 相同
       verify-mech 3 行 = TB5-1 标题 + NOKEEP_PINNED / KEEP_PINNED 两串（§6 :1654）
       termbase 1 行 = parseGlossary 标题（期望值加的那一行是「+」，§6 :1656）
       status 29 行 = S2⑦ 整块（§6 :1657）
       handoff 1 行 = 文件头注释（不算）
       README 4 行 = :13 目录注释行、E5 行、「判据权威登记于此…」一句、P3 行（§6 :1657 记"P3 行、第 13 行同删""README 另改了 E5 行
         与 probe 判据表的引言"；细节留 C ②）
       登记之外没有别的「-」行——被改的既有断言恰是 §6 登记的三处 + 一处删除；测试文件里没有"夹具随规则更新"的「-」行
       （§6 的几行"仍绿、零改动"说的是事实：没有改任何夹具）。
 ③ §11 第 29 条"501 只增不减 1——被删的只有 status 那一条；被改的既有断言只有 §6 批 E 里登记的三处"与 §6 :1654–:1657 的四行
       （TB5-1、TA11-1/3/5、parseGlossary、S2⑦）对得上；§8 第 2 条"用例数 ≥ 501；…三处被改、一处被删"同。
  判定：成立。

下一项：C 文档与判据登记同步
C 文档与判据登记同步（§8 第 3 条） —— 成立（三处措辞不准，见下）
 ① S9（:606）与 S11（:633）两条 2026-12-24 订正注都在（git log -S 核：都是 f78d44c 立卡时加的）。实质内容对着 S34 / S32 与代码读，
     准确：S9 注"落在粗体标签段里的括注不计；跨 chunk 要至少有一处、且每一处都在标签段上"——termbase.mjs :442
     labelAnnotationMatches → [{ s, lineNo, onLabel }]，:483 duplicateAnnotations 按位置跳过 onLabel，:465 labelOnlyKeys
     `(only.get(key) ?? true) && onLabel`（零处不减）；status.mjs :601、final-gate.mjs :646 两个调用方。S11 注"① 的视图再剥 HTML
     注释与元信息行、保留换行的掩码视图取行号；命中归两层只有前一层计入；③ 对照原文、⑥⑦ 换取样视图"——consistency.mjs
     :133–135 stripMechanical(text, [], { keepLayout: true }) + HTML_COMMENT_RE / META_LINE_RE 走 blankKeepNewlines，
     :148 classifyTermHit，:342/:423 termFlagsProper，:251 extraHeadingSkips（:104 originalText == null 照旧全列），:306–307 /
     :324 sampleView。
     不准的一处（措辞，不影响意思）：两条注都写"下文……的字面自 S3x 起按此读"，可两条注都在各自规格的末尾（S9 正文 :563–:604、
     S11 正文 :624–:632），被引用的字面在注的上方（S9 的"按台账保留集判"在 :578、"同一括注出现 ≥2 次"在 :583；S11 的"第一条"①
     在 :626）。"下文"应为"上文"。建议：两处各改一个词。
 ② scripts/test/README.md `## TC-E 判据`（:352–:367）
     表：sed 取 README :358–364 与 HANDOFF :1584–1590 逐字节 diff——TE2–TE7 六行完全相同；TE1 行四格逐字相同，差别只在行尾：
     HANDOFF §5 的 TE1 行多一个空格子（结尾 `）| |`，6 个竖线 = 5 格；表头 :1564 是四列 `| # | 判据 | 防什么 | 钉死用例 |`），
     README 的结尾是 `）|`（5 个竖线 = 4 格）。README 对、HANDOFF §5 的 TE1 行带一个多余空格子（自 f78d44c 立卡起就有，952cade
     上也是 6 个竖线）。登记说"只有 README 的 TE1 行末尾少了 §5 那一行多出的一个空格"——不准：多出的是一个空格子（`| `，
     2 字节；两份文件 8035 对 8037 字节），不是一个空格。建议：删 HANDOFF §5 TE1 行末尾多出的 ` |`。
     表头四列、七行齐（:356–:357 表头 + TE1…TE7 七行，每行 5 个竖线）。
     「用例实际所在」一段：按前缀 `test\("TE[0-9]-[A-Z]?[0-9]+` grep 六个测试文件，共 83 条——consistency 21（TE1-A1…A9、
       TE1-B1…B8、TE7-5 / 6 / 11 / 12）、verify-mech 13（TE1-V1…V6、TE2-1…7）、termbase 19（TE1-T1…T6、TE3-T1…T7、TE6-1 / 2、
       TE7-1 / 2 / 7 / 13）、status 8（TE3-S1…S4、TE4-1…4）、final-gate 19（TE3-F1…F4、TE5-1…12、TE6-3、TE7-3 / 9）、handoff 3
       （TE7-4 / 8 / 10）——与段落逐条相同，没有漏、没有多；83 也正是 B 项算出的真新增条数。段末"583 / 583（15 个文件）"与 A 同。
     「实现分布」一段的名字逐个在代码里：buildChecklist（consistency :336 export）、classifyTermHit（consistency :148）、
       sampleView（termbase :350）、blankKeepNewlines（termbase :315）、九条剥离常量（termbase :321–338：FENCE_BACKTICK_RE
       FENCE_TILDE_RE SVG_RE INLINE_CODE_RE URL_RE BARE_URL_RE HTML_TAG_RE HTML_COMMENT_RE META_LINE_RE，恰九条、都 export）、
       labelAnnotationMatches / labelOnlyKeys（:442 / :465）、duplicateAnnotations / findDuplicateKeeps（:483 / :500）、
       addedAnnotations（verify-mech :506，模块内函数、未导出——段落没说它导出）、humanTailOf（final-gate :386）、projectionFor
       （handoff :51）、glossaryRows（termbase :82，模块内函数、未导出——同上）；extraHeadingSkips（consistency :251）、
       stripMechanical 的 keepLayout（verify-mech :229）、PM_CONCLUSION_LABEL_RE（final-gate :174）、status.mjs 里 dispatchTotal 零命中。
     README :13：基线"M1b+S2③④⑤⑦+…"→ HEAD"M1b+S2③④⑤+…"（⑦ 去掉，行还在）；P3 行（基线 :230）已不在。
       §8 第 3 条"P3 行与第 13 行已删"、§6 :1657"P3 行、第 13 行同删"——第 13 行不是删了，是改了标签串（去掉 ⑦）；意思达到，措辞不准。
       README 里剩下的"S2⑦"（:18、:222–229）是 probe 新 run+truth 那一节自己的编号，与 status 的 >90 WARN 无关。
 ③ 运行时文档对代码：unify.md :11（① 分两层带出处、专名层不计入、⑥⑦ 避开围栏 / SVG / HTML 注释 / 元信息行 / YAML 头）
     ↔ consistency :342 / :377–379、termbase :350–358 sampleView（两条围栏 → SVG → HTML 注释 → 元信息行 → YAML 头，YAML 头要
     "键: 值"行）；unify.md :25（重入沿用人工段、最前面多一行标记、复核后删）↔ final-gate :386 humanTailOf、:401 标记行
     "复核后删除本行"；analysis.md :34–39（标签段判法、照判形态、11 处里 7 处、判法只有 labelAnnotationMatches 一处）↔ termbase
     :415–432 onLabelSegment（行首空白或列表符号后 **、段间只许空白、「中文（English）」+ 可选冒号、括号前不含 。；；表格行以 |
     起头故照判）、注释 :407 的"11 处…7 处"；analysis.md :43（``` 与 ~~~ 两种围栏都不进候选、投影）↔ termbase candidateView
     两种围栏都剥、handoff.mjs :33 导入两条围栏常量。都一致。
 ④ docs/improvement-proposal.md：numstat 15fa6b4..034b0bb = +3 / −3，只由 034b0bb 动过；word-diff 显示三行各只插入一个括注
     "（2026-12-30：≥90 重评线的观测点已于批 E 退役，HANDOFF S35）"（:74、:204、:209；全文 "2026-12-30" 恰 3 处），其余正文不变。
  判定：成立。应修的小错（都不影响判定）：(a) HANDOFF S9 / S11 两条订正注的"下文"应为"上文"；(b) HANDOFF §5 TE1 行末尾多一个
     空格子（README 是对的，登记把它说成"一个空格"）；(c) §8 第 3 条 / §6 :1657"第 13 行已删"应为"第 13 行的 ⑦ 已去掉"。

下一项：G TC-E-09 的文档
I 提交与登记对得上 —— 成立
  做法：git rev-list --count 15fa6b4..034b0bb；git log --format='%h %ad %s'；§0.1 表 :80–:112 按 | 分列取反引号里的 7 位哈希，与 git log 的哈希
       集合 comm；每张卡的代码提交 git show --stat 对卡面"任务产出"。
  看到：32 笔（登记 32）；origin/master = 034b0bb（WORKLOG"其余都已 push"属实）。
       §0.1 提交表 :83–:111 列了 231e8f1 … 952cade 共 31 笔，与 git log 逐个相同（表里不在范围内的哈希只有批 D / 基线的 559aa19 86fac2d
       5a53679 c1355a9 15fa6b4）；:112 "TC-E-09 文档 | 本文这一笔"按惯例写自指（哈希由下一笔换成 034b0bb）。
       WORKLOG commit 栏 29 个哈希（f5fdff3 caed2d5 45abf95 6e8ebce / 75f35bc 424c819 3085940 / ed518b7 9e9cbd6 427616e / 9b2d530 0d4c890
       f3e36ca / 674c33f 87f4ac4 0025da0 aa55280 / 9c5003f 87e0fd9 1008779 ac981e5 / e2acff0 5b18fc2 3333d29 / 244a7de 4c2fc4c cc39bc1
       952cade / 034b0bb）全部存在、与 §0.1 表一致；没列的 3 笔是规划两笔（231e8f1、f78d44c）与 d115755（TC-E-06 开工登记的检查点提交）。
       代码提交动的文件（git show --stat）对卡面任务产出：f5fdff3（TC-E-01）consistency / termbase / verify-mech + 三个测试 +
       unify.md；75f35bc（02）同三程序 + 三测试 + unify.md（卡面列了）；ed518b7（03）verify-mech + 它的测试；9b2d530（04）termbase /
       status / final-gate + 三测试 + analysis.md + measure-e.mjs（卡面列了 measure-e）；674c33f（05）status.mjs + status.test +
       README；9c5003f（06）final-gate + 测试 + unify.md；e2acff0（07）只动两个测试；244a7de（08）四程序 + 四测试 + analysis.md；
       cc39bc1（08 订正）两程序的注释 + 两测试；1008779（06 钉子）只动 final-gate.test；0025da0 / aa55280 只动 HANDOFF + README；
       034b0bb 四个文档。没有一笔动了卡面之外的文件。
  判定：成立。
  观察：WORKLOG 日期栏"2026-12-24 ~ 2026-12-30"，而批 E 规划 v0（231e8f1）是 2026-12-23——起点早一天；commit 栏没列规划两笔与
       d115755（都是文档提交，不影响"对得上"）。

J backlog —— 成立
  做法：§1.2 :273–:286 逐行读；#28 / #33 的修法对代码 grep + git log -S；其余十二条按条目点名的位置看 HEAD 的代码 / 文档。
  看到：#28–#41 十四条都在。#28（verify-mech.mjs :222 剥离序注释补「裸域名」）由 ed518b7 引入——与登记相同；#33 两半：
       status.mjs :594"三方以上时归属方会从标签方后移到第一个正文方"由 674c33f 引入，final-gate.mjs :644–645"下面 G3"由 9c5003f
       改入（9b2d530 原写"上面 G3"）——与登记相同。其余十二条都没被顺手改：#29 verify-mech.mjs addedAnnotations 译文侧
       stripHeadingAnchors + fenceAwareAnnotationMatches、原文侧 candidateView(...).body，口径仍不对称；#30 adjudicate-prompt.md :18
       仍只列精选表例外；#31 terminology.md :36 仍"豁免三类"、全文"粗体标签"0 处；#32 是规格边界（无代码可查）；#34 status.mjs
       :461–462 inv.title 仍直接拼进 new RegExp；#35 final-gate.mjs humanTailOf 仍 oldLines.indexOf(AUDIT_HEADING) 整行比；
       #36 delivery-template.md 不提重入；#37 HTML_TAG_RE 仍是 /<\/?[a-zA-Z][^>]*>/g；#38 glossaryRows 数据区去全部空白判
       SEPARATOR_RE、第二张表表头判定只去首尾空白，仍不统一；#39 PM_CONCLUSION_LABEL_RE 仍是 /^(?:状态[:：]\s*)?结论[:：]\s*/（一层、
       不认粗体）；#40 TE7-10 仍读源码；#41 adjudicate-prompt.md :37 仍只提 ```。三个 reference 文件（adjudicate-prompt /
       terminology / delivery-template）在 15fa6b4..034b0bb 没动。
  判定：成立。

下一项：G 的条数链（后台逐提交实跑中）→ F → E → H → D
F 没有兼容分支 —— 成立（一条观察）
  做法：git diff 15fa6b4 034b0bb -- ./scripts/*.mjs（1066 行；numstat consistency 180/18、final-gate 85/10、handoff 4/2、
       status 20/13、termbase 170/22、verify-mech 60/27）；带「+」的行里 grep legacy|旧版|旧产物|旧结构|回放|兼容|backward|compat|
       deprecated|旧格式|缺键|旧件|旧状态；另列全部 16 处 `??`。
  看到：关键词只命中 final-gate.mjs 里 S36"重入时沿用旧件的人工段"那一组的注释与文案（humanTailOf 的 mode = "heading" /
       "unknown-heading" / "none"、标记行、"没找到人工段的边界…照旧沿用"）。16 处 `??` 全是普通缺省：String(x ?? "")、Map 查不到
       `(left.get(c) ?? 0)`、`sourceCount ?? "—"`（原文不可得）、`pool[0] ?? ""`——没有一处按"旧产物长什么样"分支。被删的行里没有
       兼容词。consistency 的"回落交付物"是批 A 就有的 S7 路径，批 E 只在它上面加了 lineOffset 披露。
  判定：成立。
  观察：humanTailOf 的 "unknown-heading" 兜底（旧件没有边界标题时，从旧件里第一个机器段没有的二级标题起沿用）事实上是为批 E 之前
       写的 REPORT.md 服务的（五个已交付运行的 REPORT.md 都没有边界标题——D 项里"重入后人工尾段还在"靠的就是它）。它是规格 S36
       与裁定 #41 明写的产品行为（三角色评审时定下"只在旧件里没有边界标题时才走"），TE5-3 / TE5-10 钉着，不是任务书之外私自留的
       兼容垫片；按项目"默认不考虑向后兼容"的规则，这一条属于"用户明确要求"的例外，记下备查。

下一项：E 取证脚本（等后台的套件跑完再起 node）
G TC-E-09 自己改的文档文件逐个核 —— 成立（两处措辞不准，见 C）
  做法：git diff 952cade 034b0bb --stat（四文件 +49 / −22：WORKLOG +7、improvement-proposal +3/−3、HANDOFF +42/−22、
       README +16）；README 的 hunk 与 ± 行；WORKLOG 条目逐句对 git log / HANDOFF；条数链逐提交实跑（脚本
       /tmp/tce-09/eval/G-steps.sh：git archive 每个节点 → run.sh 严格串行，12 棵树，结果 G-steps.txt）。
  看到：README 只有一个 hunk（@@ -349,6 +349,22 @@），+16 行全是新节 `## TC-E 判据`，新节之外没动别的。
       improvement-proposal.md：见 C ④（三处括注、正文不改）。
       WORKLOG 批 E 条目：
         - 日期"2026-12-24 ~ 2026-12-30"：规划 v0 是 2026-12-23（231e8f1）——起点差一天（观察）。
         - 会话栏"TC-E-07 的用例与 TC-E-09 由主会话做"：与提交说明一致；"用量上限打断过"：§10 #57 #59 #61 #62 都记了；
           "用户 2026-12-28 定了不在卡与卡之间等回复——§1.12 #45"：§1.12 :420 #45 在、日期 2026-12-28 对；
           "停在检查点四次——另规划时一次"：TC-E-01（卡 :1385）、TC-E-06（:1460 / §10 #66）、TC-E-07（:1475 / #69）、
           TC-E-08 评估（#74）四次 + 规划（§0.1 :83）一次，对。
         - commit 栏：29 个哈希全部存在、与 §0.1 表一致（见 I）；没列规划两笔与 d115755（观察）。
         - 条数链：501 →（f5fdff3）515 →（75f35bc）530 →（ed518b7）537 →（9b2d530）552 →（674c33f）555 →（9c5003f）566
           →（1008779）567 →（e2acff0）570 →（244a7de）580 →（cc39bc1）583 =（034b0bb）583——十二棵树逐个实跑，
           exit 全 0、✖ 全 0，每一步与 WORKLOG 相同。
         - "既有断言被改三处…被删一条"：与 B 相同。"评估"栏的钉子四处（1008779 一处、cc39bc1 三处）与注释订正两处
           （cc39bc1）：与两笔提交的 --stat 相同（1008779 只动 final-gate.test +25/−2；cc39bc1 两程序注释 + 两测试）；
           "TC-E-05 的评估带出一处 test/README 标签订正"：aa55280 动了 README 一行 ✓；"§10 #57 #59 #61 #63 #65 #68 #71 #75"
           八条评估记录都在、编号对。"遗留"栏 #28–#41 十四条、#28 #33 已修：见 J。
       HANDOFF 里 TC-E-09 的登记：S39 :982–:985 订正括注在——"两条其实在 2026-12-24 立卡时就加了，f78d44c"：git log -S
       两条注都是 f78d44c 引入 ✓；卡 :1493–:1506 的状态行 / 描述订正 / 执行记录在；§0.1 第 38 条 :179 在；§10 #76 :1920 在。
  判定：成立。两处不准（都是"下文 / 第一条之后"的方向与位置说错，已在 C ① 记）：
       (a) S39 括注与 §10 #76 ①、卡面执行记录 ④ 都写两条注在"S9 小节末尾、S11 第一条之后"——S11 那条实际在 S11 小节末尾
           （⑧ 之后、S12 之前；f78d44c 时就在那里，没挪过），不是"第一条之后"。
       (b) §10 #76 ② 与提交说明写"§5 的 TE1 那一行末尾多一个空格"——实为多一个空格子（见 C ②）。

下一项：E 取证脚本
E 取证脚本 —— 不成立（登记的说法"[A] [B2] [E2] 已换成 import 真函数"只对 [E2] 是真的）
  做法：读 measure-e.mjs 的 import（:32 imp(f) 按 <skill-dir>/scripts/<f> 动态 import；:33–:35 取的名）；对 HEAD 树与基线树各跑一遍
       node measure-e.mjs <refined-copy/xl-translator> <树>/yiyue31-xl-translator（输出 E-new.out / E-old.out）。
  看到：:34 从 termbase.mjs 取 labelAnnotationMatches——[E2] 是真 import；:35 从 consistency.mjs 只取 seamEntries / styleSamples，
       没有 classifyTermHit；:35 从 termbase.mjs 也没取 sampleView。[A] 用的是脚本自己的 `function classifyHit`（:82，注释 :76
       "立卡后换成 import consistency.mjs 的 classifyTermHit；在那之前这里是判法的唯一副本"），[B2] 用的是脚本自己的
       `function sampleView`（:162，注释 :154 同样写着"立卡后换成 import termbase 的 sampleView"）；文件头 :10 也写"判法的原型在这里，
       立卡后换成 import"。两条"立卡后换"的话都没兑现——只有 [E2] 在 TC-E-04（9b2d530）换成了 import（§0.1 :94、卡 :1423 / :1430）。
       数字：对 HEAD 树 exit 0——[A] sdlc 4/6（元信息行 1、专名 5、其余 0）、com 4/7（0/7/0）、cct 2/4（0/4/0）、soai 13/22（0/19/3）、
       wsp 0/0，合计 23 / 39——元信息行 1、专名 35、其余 3，与 plan §2.1 的表相同；[E] 3 个括注、[E2] 11 处——标签段上 7、其余 4，
       与 plan §2.5（:103 / :107）相同；[B2] "接缝 25 条里变了 0 条；首段样本 30 个里变了 0 个"。
       对基线树：exit 1——跑到 [E2] 崩：`TypeError: labelAnnotationMatches is not a function`（基线的 termbase.mjs 没有这个函数——
       反证 [E2] 确实依赖真函数）；崩之前的 [A] 数字与对 HEAD 树完全相同（说明 [A] 不读树里的代码），[B2] "接缝 25 条里变了 6 条；
       首段样本 30 个里变了 16 个"（sdlc 1↔2、2↔3；cct 1↔2、3↔4；soai 3↔4、8↔9；样本 sdlc c1、com c1、cct c1、soai c1–c13），
       与 plan §2.2（:79）相同。
  判定：不成立。(1) 登记不实：§11 第 29 条（:1953）与 §0.1 第 38 条（:179）写"measure-e.mjs 的 [A] [B2] [E2] 已换成 import 真函数、
       数字不变"——[A]、[B2] 没换，仍是规划原型；只有 [E2] 换了。(2) "数字不变"只对 [A]、[E]/[E2] 成立；[B2] 的 6 / 16 是对基线
       代码量的，对 HEAD 树是 0 / 0（"现行"已经是新视图——这反过来证实 TC-E-02 (b) 说的"25 + 30 条与规划原型逐字相同"）。
       影响：不影响运行时代码与用例；影响的是登记的可信度与取证脚本的可维护性——脚本里的 classifyHit 与真函数 classifyTermHit
       已知有两处细节不同（§10 #56 ④，五个运行上数字相同），规格再改时原型会与实现漂移。
       建议（二选一，都不大）：(a) 把 [A] 的 classifyHit 换成 import consistency.mjs 的 classifyTermHit、[B2] 的 sampleView 换成 import
       termbase.mjs 的 sampleView（取法那两行照 consistency.mjs :306–307 / :324），然后对 HEAD 树重跑一次记下数字；或 (b) 改登记——
       §11 #29、§0.1 #38 改成"只有 [E2] 换成 import，[A] / [B2] 仍是原型（数字与真函数相同）"，并把脚本头 :10 与 :76 / :154 的
       "立卡后换成 import"改成如实的话。

下一项：H 各卡登记完整 + 两张卡的红名单复跑
H 各卡登记完整（§8 第 1 条） —— 成立
 第一半（只读）：§4.7 九张卡（:1373 / 1388 / 1403 / 1418 / 1433 / 1448 / 1463 / 1478 / 1493）都有"状态"行与"执行记录"行；
     TC-E-01…08 各有"评估（日期）: 结论是通过"行（:1386 / 1401 / 1416 / 1431 / 1446 / 1461 / 1476 / 1491）；TC-E-09 没有"评估"行——
     卡面评估方法写"主会话做；留给整批评估复核"，与任务书说的一致。各卡 (b) 的对拍结果都登记在执行记录里（TC-E-06 那条标的是
     "**五个运行的对拍**"而不是"(b)"，内容在）；TC-E-09 是文档卡、卡面判据"无"，没有 (b)。
 第二半（实跑，脚本 /tmp/tce-09/eval/H-mut.sh，结果 H-results.txt）：
     (A) 实现 subagent 做的——TC-E-04：改前的树 427616e（git archive）+ 9b2d530 的三个测试文件，逐文件单跑：
         termbase 111 条、红 6 = TE3-T1 / T2 / T3 / T4 / T6 / T7；status 118 条、红 2 = TE3-S1 / S2；final-gate 79 条、红 2 =
         TE3-F1 / F2——合计恰红 10 条，与 §6 :1663 / 卡面执行记录登记的红名单逐条相同；钉子 TE3-T5 / S3 / S4 / F3 / F4 与其余既有
         用例全绿；三个文件的条数与 §0.1 :94（termbase 104 → 111、status 114 → 118、final-gate 75 → 79）相同。
     (B) 主会话做的（评估之后补的钉子，没有第二双眼睛）——每条在一份新的 HEAD 树拷贝里做变异、替换后核文件只差那一行：
         H1 final-gate.mjs :390 isH2 的 startsWith("## ") → startsWith("##")（### 也当边界）→ final-gate 94 条恰红 TE5-12（1008779）；
         H2 consistency.mjs :367 披露行后面的 "" 去掉（没有空行）→ consistency 41 条恰红 TE7-11（cc39bc1）；
         H3 consistency.mjs :467 / :469 / :471 去头那三处的 /\r?\n/ 全改成 /\n/ → consistency 41 条恰红 TE7-12（cc39bc1）；
         H4 termbase.mjs :58 SEPARATOR_RE /^[-:]+$/ → /^[-:=]+$/ → termbase 117 条恰红 TE7-13（cc39bc1）。
         记一笔：H3 第一次由脚本做时被它自己的安全检查拦下（替换目标 `d.split(/\r?\n/)` 在文件里有 4 处、不是 1 处）——文件没改、
         那次 41/41 不算证据；换成直接 sed 只改 :467 / :469 / :471 三行后重跑，结果如上。
  判定：成立。

下一项：D 五个已交付运行的新旧对拍
D 五个已交付运行的新旧对拍（§8 第 4 条、§11 第 29 条）
 做法：脚本 /tmp/tce-09/eval/D-runs.sh——refined-copy（五个运行 cp -a 到 /tmp/tce-09/eval/refined-copy/xl-translator，拷前后
     porcelain 都是 0 行）再各拷两份 runs/old-<短名> 与 runs/new-<短名>，基线树跑 old、HEAD 树跑 new，次序相同：status（人话 + --json）
     → consistency --json → Step 5 标准调用（<chunk> <translated-chunk-NN> --chunk-nn N --json，30 个 chunk：5+3+4+13+5）→ 终检（不带
     --probe-truth）；输出存 runs/out/{old,new}-<短名>/。比法：人话文本去掉"推导时间"行、ISO 时间戳与拷贝路径归一后 diff；--json 逐叶子比。
     记一笔：先写的比对脚本 D-compare.py 自己出了语法错（一处 f-string 少引号），按"脚本出错就停"弃用，改成逐段直接敲命令。
 1) status —— 与 TC-E-04 (b)、TC-E-05 (b) 逐条相符
    exit 新旧都是 0；sdlc / cct / soai / wsp 人话段各恰少一行"⚠ 审校派发 N >90（§12 重评线：…）——观测点 WARN，不阻塞"（N 依次
    133 / 316 / 584 / 163），com 恰少一行"⚠ S2⑤ 对账 WARN（§9 断档兜底）：verify-results.json mtime（…）晚于 events 末事件（…）…"；
    --json 逐叶子只差 state.counters.dispatchTotal（133 / 68 / 316 / 584 / 163 → 无此键）与 state.warnings 里那一行（其余 warnings 只是
    下标前移）。wsp 另少 5 行"⚠ 括注重复：「reasoning」…"（跨 chunk 3 条 + 同 chunk 2 条：chunk 02 出现 3 次、chunk 04 出现 2 次），
    动作指令段从 chunk 02 的 adjudicate（```yaml step: adjudicate …```）变成"（无待派发动作）"；--json 另差 state.annotationDups
    （{cross:[{reasoning, owner 1, violators [2,3,4]}], within:[{nn 2, count 3},{nn 4, count 2}]} → 空）与 state.chunks[1..3].stage
    adjudicate → done——与 TC-E-04 (b) 登记的逐项相同。soai 的括注重复 2 行（ai-first、gpt-5.5）新旧都在。
 2) consistency —— 与 TC-E-01 (b)、TC-E-02 (b)、TC-E-08 (b) 逐条相符
    exit 新旧都是 0；顶层键同（checklist / exitCode / outPath / stats，outPath 只差拷贝路径）；stats 只多 termFlagsProper 与
    lineOffset（五个都是 9），不少键；其余键（outliers / headingFlags / spacingCount / seams）逐项相同。
    ① 主表 sdlc / com / cct / soai / wsp = 0 / 0 / 0 / 2 / 0 行——soai 留 agent 2 处（第 987 行品类名"…到 Agent、再到 Co-work…"、
    第 993 行单独一行 "> AGENT"）与 linear attention 1 处（第 280 行图表标签）；专名层 5 / 7 / 4 / 19 / 0 处（sdlc agent 2、review 2、
    design 1；com agent 1、memory 2、inventory 2、pricing 2；cct code review 2、review 2；soai agent 4、harness 4、distillation 2、
    token / frontier / reasoning / frozen / on-policy / compute / superintelligence / refusal / evaluator 各 1）；改前主表 4 / 6、4 / 7、
    2 / 4、13 / 22、0 / 0（23 术语 / 39 处，少掉的 1 处是 sdlc 元信息行里的 playbook）。termFlags 每项键 term / declared /
    aliases / rawCount / sourceCount / zhCount / sites（比 S32.4 列的多一个 aliases——改前就有，不是批 E 加的）。
    清单文本：②④⑤ 三节与底料锚行（第 3 行）五个运行逐字节相同；① 那一节四份变了（改前五列表 → 披露行 + 空行 + "- 正文无残留。"
    或主表 + 专名层一段），wsp 没有命中、① 逐字节不变、不出披露行；落盘件 sdlc 84 → 85、com 52 → 54、cct 60 → 67、soai 143 → 128、
    wsp 64 → 65 行。披露行"出处行号按去掉元信息头之后的文本计——比交付物文件小 9 行。"在 sdlc / com / cct / soai 的 ① 最前面、
    后面跟一个空行。
    ③ 标题跳级：sdlc"2 → 4、2 → 4、2 → 4、1 → 4、2 → 4、1 → 4"→"无" + "另有 6 处与原文相同（原文如此）。"；wsp"1 → 3、1 → 3"
    →"无" + "另有 2 处…"；com / cct / soai 本来就是"无"、不变。
    ⑥ 接缝 25 条里变 6 条：sdlc 1↔2、2↔3（行内代码回来了），cct 1↔2、3↔4（"上文末"从 SVG 源码变成它前面的正文），soai 3↔4、
    8↔9（页码注释去掉）；⑦ 首段样本 30 个里变 16 个：sdlc c1、com c1、cct c1、soai c1–c13；其余 19 + 14 条逐字不变。
 3) Step 5（verify-mech 逐 chunk，标准调用，30 个 chunk）—— 与 TC-E-01 / 02 / 03 (b) 逐条相符
    每侧 30 份 --json：fails 逐 chunk 逐条相同（合计 16 条）、passed 相同（16 过）、thresholds 相同、顶层键同（fails / passed /
    stats / thresholds / warns）、退出码新旧同集（0 与 1）；既有十三个 stats 键逐 chunk 相同，只多 annotationAdded / annotationTransl /
    sourceParens 三个键；非括注数的告警 3 条不变；括注数告警 21 → 3——wsp c1「译者加的 13 个（原文自带的 3 个已扣除）> 10」、
    c2「译者加的 11 个（原文自带的 20 个已扣除）> 10」、com c1「译者加的 9/10（原文自带的 2 个已扣除），接近阈值」——与 TC-E-03 (b)
    登记的三条逐字相同。
 4) 终检（final-gate，不带 --probe-truth）—— 与 TC-E-04 (b)、TC-E-06 (b) 逐条相符
    退出码五个运行新旧都是 4；stderr 新旧都是 0 字节；REPORT.md 里"final-gate 执行 K 次（含本次）"新旧相同（7 / 4 / 5 / 5 / 3）。
    stdout（时间戳、拷贝路径归一后 diff）：sdlc 280 行逐字相同；com 133 → 134、cct 8 → 9、soai 51 → 52 各恰多一行
    "ℹ REPORT.md 沿用了旧件的人工段（37 / 37 / 45 行，从「四维各一句（人工结论）」起）——重入后请复核"；wsp 10 → 6——少 5 行
    "• [annotation-dup] 括注重复：「reasoning」…"（跨 chunk 3 + 同 chunk 2）、首行"FAIL（9 项）"→"FAIL（4 项）"、多一行 ℹ（39 行）。
    终检 annotation-dup：soai 2 条不变（ai-first 首现 c01、gpt-5.5 首现 c04）、wsp 5 → 0，合计 7 → 2。
    REPORT.md（ISO 时间戳归一后）：sdlc 原件 42 行、没有人工段——新旧输出都是 327 行、逐字节相同；com 173 → 212、cct 56 → 95、
    soai 104 → 151、wsp 53 → 89 行。结构逐字节核过：新件 = 旧代码的机器段 + 一个空行 + 标记行 "> ⚠ 以下人工段沿用自旧件（重入于
    <T>，本次终检 FAIL）——重入后请复核，复核后删除本行" + 人工段；人工段与原件从「## 四维各一句（人工结论）」标题行起到文件末尾
    逐字节相同（37 / 37 / 45 / 39 行；com 原件机器段与人工段之间那条 --- 不带）；标记行恰一行。基线树（15fa6b4）重跑终检后四个
    运行的 REPORT.md 都不含人工段——"旧代码会冲掉人工段"属实。
    比法说明（量到的数与登记不同的一处，排查后是比法不同）：wsp 旧侧我的 REPORT.md 是 53 行、登记是 48 行——登记的"旧"是
    TC-E-06 时的改前树 aa55280（已含 TC-E-04 的标签豁免），我的"旧"是整批基线 15fa6b4，多出的 5 行正是那 5 条 annotation-dup；
    53 − 5 + 2 + 39 = 89 与登记的 48 + 2 + 39 = 89 一致。
  判定：成立。清单 ① 0 / 0 / 0 / 2 / 0、③ sdlc 6 → 0 / wsp 2 → 0、⑥ 6 / ⑦ 16、底料锚不变、--json 多 termFlagsProper 与
    lineOffset（9）、披露行四个运行出 wsp 不出；Step 5 fails 16 条不变、括注数告警 21 → 3；status 少">90"四行与 com 的对账 WARN、
    括注重复 wsp 5 → 0 / soai 2 不变；终检 exit 4 / 4、annotation-dup 7 → 2、人工段逐字节在、最前面多一行标记、基线树会冲掉——
    与 plan-TC-E.md §4 各卡 (b)（:221 / :228 / :236 / :243 / :251 / :257 / :272）与 HANDOFF §4.7 各卡执行记录逐条相符。
    全程 refined-stock 的 git status --porcelain 前后都是 0 行。

======================================================================
结论：有问题——§8 批 E 的五条逐条成立，没有实现缺陷；应修 1 处登记不实，另有 4 处措辞小错。
======================================================================
对照 HANDOFF §8 :1805–:1811：
 1. 九张卡的评估标准都成立、执行记录完整、红 / 绿清单与对拍结果登记在案 —— 成立（H；TC-E-04 的红名单在改前的树上复现，
    主会话补的四条钉子各被自己的变异恰红；九张卡都有状态行与执行记录，八张有评估行，TC-E-09 按卡面留给本评估）。
 2. run.sh exit 0、583 ≥ 501；既有断言只有登记的三处被改、一处被删 —— 成立（A、B；"-"行逐行归类，登记之外没有）。
 3. 文档与判据登记同步；字节门全绿 —— 成立，带措辞小错（C：S9 / S11 订正注在、README TE 表四格逐字相同、运行时文档与
    improvement-proposal 三处括注都在且对得上代码；字节门 19,927B / 5,996B）。
 4. 五个运行拷贝上 status / consistency / Step 5 / 终检的对拍与各卡 (b) 逐条相符 —— 成立（D）。
 5. 评估 subagent 给出整批结论 —— 本报告。
§11 第 29 条的清单里有一项不成立：measure-e.mjs 的 [A] [B2] [E2]"已换成 import 真函数"只对 [E2] 是真的（E 项）。

应修（一处）：
 (1) docs/term-consistency/measure/measure-e.mjs 的 [A] 仍用自带原型 classifyHit（:82）、[B2] 仍用自带原型 sampleView（:162），只有
     [E2] 在 9b2d530 换成了 import；HANDOFF §11 #29（:1953）与 §0.1 第 38 条（:179）写"[A] [B2] [E2] 已换成 import 真函数"不实。
     改法二选一：把两处原型换成 import（classifyTermHit ← consistency.mjs、sampleView ← termbase.mjs）并对 HEAD 树重跑记数；
     或改登记与脚本头（:10、:76、:154 的"立卡后换成 import"）为如实的话。不改运行时代码与用例。

措辞小错（不影响判定，建议顺手改）：
 (2) HANDOFF S9（:606）与 S11（:633）两条订正注写"下文……"——两条注都在各自小节的末尾，引用的字面在上方，应为"上文"
     （S11 那条说"下文第一条"，① 在 :626、注在 :633）。立卡 f78d44c 起就如此。
 (3) HANDOFF §5 TE1 行（:1584）末尾多一个空格子（6 个竖线、5 格，表头是四列）——README 的 TE 表没带它是对的；§10 #76 与
     提交说明把它说成"多出的一个空格"，实为一个空格子（2 字节）。建议删 §5 TE1 行末尾多出的 " |"。
 (4) S39 订正括注（:984）、§10 #76 ①（:1920）、TC-E-09 卡面执行记录 ④（:1505）写 S11 那条注在"第一条之后"——实际在 S11
     小节末尾（⑧ 之后），与 S9 一样。
 (5) §8 第 3 条（:1808）"P3 行与第 13 行已删"、§6 :1657"第 13 行同删"——README 第 13 行还在，是标签串里的 ⑦ 去掉了。

观察（不改变判定的）：
 - WORKLOG 批 E 条目日期"2026-12-24 ~ 2026-12-30"：规划 v0（231e8f1）是 2026-12-23，起点差一天；commit 栏没列规划两笔与
   d115755（TC-E-06 开工登记的检查点提交），都是文档提交。
 - stats.termFlags 每项多一个 aliases 键（S32.4 列的是 term / declared / rawCount / sourceCount / zhCount / sites）——改前就有。
 - final-gate.mjs humanTailOf 的 "unknown-heading" 兜底事实上是为批 E 之前的 REPORT.md 服务的（五个已交付运行都靠它）；它是 S36
   与裁定 #41 明写、TE5-3 / TE5-10 钉住的行为，属于"用户明确要求"的例外，不是私自留的兼容分支（F）。
 - README 里剩下的"S2⑦"（:18、:222–:229）是 probe 新 run+truth 那一节自己的编号，与 status 的 >90 WARN 无关。
 - measure-e.mjs 对 HEAD 树的 [B2] 是 0 / 0、对基线树是 6 / 16——两个数都对，看"现行"指哪棵树；对 HEAD 的 0 / 0 反过来证实
   TC-E-02 (b)"25 + 30 条与规划原型逐字相同"。
 - 本评估自己出的错三处，都已改用直接命令重做：git diff 对不带 .git 的拷贝不能用（改 diff -rq）；一条多余的 for 写坏了 bash
   语法；D 的比对脚本 D-compare.py 一处 f-string 少引号——按"脚本出错就停"弃用；H3 的变异第一次被脚本的安全检查拦下
   （目标串在文件里有 4 处），换直接 sed 只改三行。G-steps.sh、D-runs.sh、H-mut.sh 三个串行脚本正常跑完。

没查的：
 - 八张卡的逐卡评估没有重做（任务书说不必）；各卡 (c) 的变异只做了 TC-E-07 无关的四条钉子（TE5-12、TE7-11 / 12 / 13）与
   TC-E-04 的红名单，其余卡的红名单与变异以登记为准、未复跑。
 - measure-e.mjs 的 [B] [C] [D] [F] 四段只看了输出存在、没对 plan §2 的数（任务书只要求 [A] [B2] [E2]）。
 - 终检的 --json 输出没有比（TC-E-06 (b) 登记过 carriedHumanLines / carriedHumanMode 两个键）；终检的 --probe-truth 路径没跑。
 - HANDOFF §0.1 测试基线那一行（:114）与 §7 :1737 的"实际"末段没有逐字核（数字已由 A / G 的实跑覆盖）。
 - scripts/test/README.md :304–:350 批 B / C / D 的判据表只当作格式先例看了一眼，没有对 HANDOFF 的 TD / TC / TB 表逐字比。
 - refined-stock 里另外两个目录（forward-deployed-engineers、mark-to-swap）不在五个已交付运行之列，没碰。

下一项：无（报告定稿）
--------------------------------------------------------------------
（以上为报告原样）
====================================================================
附：任务书原文（主会话 2026-12-30 写的；评估 subagent 只拿到这一份——不含主会话的任何结论）
====================================================================
批 E 整批评估任务书（2026-12-30）——独立评估术语一致性改进批 E（TC-E-01 至 TC-E-09，"降噪与护栏"）

======================================================================
0. 你是谁、查什么
======================================================================
独立评估 xl-translator 的批 E 整批：HANDOFF §8 里"批 E（TC-E-01 至 TC-E-09）算完，当且仅当"的五条（:1805–:1811）与 §11 第 29 条的清单（:1953）。
派你的会话就是实现、验收、登记这一批的会话——它写进交接文档的执行记录、评估行、提交说明、WORKLOG 与 README 里的说法都是「待核的说法」，不是事实：
自己读、自己实跑，再回头核那些说法对不对。评估的独立性来自「新上下文 + 只给材料与清单」。逐卡的评估 2026-12-26 至 30 已由八个评估 subagent 做过（都通过），
你不必把八张卡的评估重做一遍——这张任务书要的是整批层面才看得出的事：基线对不对得上账、文档与判据是不是同步、五个运行上新旧对拍的结果是不是与各卡
登记的口径逐条相符、主会话自己做的文档卡（TC-E-09，没有第二双眼睛）说的对不对。

<skill> = /home/claude/skills/yiyue31-skills/yiyue31-xl-translator
（仓库根是上一级目录 yiyue31-skills，git 里的路径带 yiyue31-xl-translator/ 前缀；当前 HEAD = 034b0bb；工作区里只有
 docs/term-consistency/HANDOFF.md 有未提交的改动——那是派你的会话写的「整批评估进行中」登记，行号与下面写的相同；材料以提交 034b0bb
 的内容为准，要看提交时的版本在技能目录下 git show 034b0bb:./docs/term-consistency/HANDOFF.md 的对应行。）

======================================================================
1. 对象
======================================================================
- 基线：15fa6b4（tag yiyue31-xl-translator/v0.7.0，批 D 收官那一笔；run.sh 501/501）
- 终点：034b0bb（HEAD）。之间共 32 笔提交（含批 E 规划的两笔 231e8f1、f78d44c）：git -C <skill> log --oneline 15fa6b4..HEAD
- 整批的改动：git -C <skill> diff 15fa6b4 034b0bb --stat

======================================================================
2. 材料（只读这些行；别整读 HANDOFF.md——五十一万字符。行号按 034b0bb。）
======================================================================
HANDOFF.md（<skill>/docs/term-consistency/HANDOFF.md）：
  :80–:112 附近  §0.1 提交表里批 E 的各行（按行首的名字找：批 E 规划 / 立卡、TC-E-01 … TC-E-09 文档、各卡的"评估（…）"）
  :179        §0.1「下一步」第 38 条（登记的说法）；:180 第 37 条
  :193–:217   §0.3 环境与纪律、§0.4 必须知道的不变量与坑（跑 CLI 之前读）
  :247–:405   §1.2 backlog（#28–#41 在 :273–:286）；:406–:421 §1.12 批 E 的裁定
  :606 / :633 S9 与 S11 的两条带日期的订正注（2026-12-24，批 E 立卡时加）
  :904–:985   §3 规格 S32–S39
  :1369–:1506 §4.7 批 E 的九张卡（TC-E-01 :1373、02 :1388、03 :1403、04 :1418、05 :1433、06 :1448、07 :1463、08 :1478、09 :1493——
              每张卡的状态行、执行记录、评估行；TC-E-09 的执行记录是主会话写的、没有第二双眼睛）
  :1584–:1590 §5 判据表的 TE1–TE7 七行
  :1593–:1674 §6「基线影响」的「批 E」各行（:1630、:1654–:1669 是登记"既有断言被改 / 被删 / 夹具随规则更新 / 实跑的红名单"的行）
  :1737       §7 的「实际」末段（批 E）
  :1805–:1811 §8「批 E 算完，当且仅当」五条
  :1900–:1920 §10 #56–#76（批 E 的实现选择、逐卡评估的观察与处置、检查点、TC-E-09 的执行记录）
  :1953       §11 第 29 条
plan-TC-E.md（同目录）：:51–:130 §2 取证（手跑的做法与量到的数）；:212–:278 §4 卡片划分——各卡的 (b) 对拍口径在 :221、:228、:236、:243、:251、:257、:272；
              :319–:329 §8 基线影响
scripts/test/README.md：<skill>/scripts/test/README.md 的 :352–:367（新节 `## TC-E 判据`；表在 :356–:364），:13（目录注释里的标签串），:304–:350（批 B / C / D 的判据表，格式先例）
docs/WORKLOG.md：:15–:20（批 E 条目，TC-E-09 写的）
docs/improvement-proposal.md：:74、:204、:209（TC-E-09 加的三处带日期的括注）
docs/term-consistency/measure/measure-e.mjs：文件头 :1–:30（用法在 :19）
运行时文档：<skill>/references/unify.md（:11 三段式第 1 步、:25「交付后」）、<skill>/references/analysis.md（:34–:39 小节「括注重复与界面标签」、:43）

======================================================================
3. 要查的（每项给证据：命令 + 关键输出。成立的写「成立」；不成立的写现象 / 怎么复现 / 影响 / 建议）
======================================================================
A 完整测试与字节门：在 HEAD 的 /tmp 拷贝里跑 bash scripts/test/run.sh（严格串行；约 40 秒）——exit 0 吗、合计多少（登记 583）、逐文件多少
  （登记：termbase 117、final-gate 94、handoff 23、consistency 41、status 121、verify-mech 92、其余九个文件合计 95）；SKILL.md 的字节数（硬门 20,000B；
  登记 19,927B）与 references/ 单件最大字节数（硬门 6,000B；登记 terminology.md 5,996B）。
B 基线对账（§8 第 2 条、§11 第 29 条）：基线 15fa6b4 对 HEAD——
  ① test( 定义行：基线多少、HEAD 多少（登记 501 → 583）；被删的是不是只有 status.test.mjs 的"S2⑦ 派发计数 >90 WARN"一条（"只增不减 1"）；有没有改名
    （同一条用例换了名字会表现为一删一增）；新增多少（登记 82）。
  ② 既有断言被改的：git diff 15fa6b4 034b0bb -- ./scripts/test 里带「-」的行逐行归类——登记的说法是"被改的既有断言只有 §6 批 E 登记的三处"
    （verify-mech 的 TB5-1、consistency 的 TA11-1 / 3 / 5、termbase 的「parseGlossary：数据行迁移前后逐条不变」——§6 :1654–:1656、:1630），
    另有"夹具随规则更新、输出不变"的几行（§6 :1650–:1662 一带）；文件头注释的改动不算。登记之外还有被改的既有断言吗？
  ③ §11 第 29 条里"被改的既有断言只有三处"与 §6 现在登记的行对不对得上。
C 文档与判据登记同步（§8 第 3 条）：
  ① S9（:606）与 S11（:633）两条订正注在不在；对着 S34 / S32 与代码读，说得准不准。
  ② scripts/test/README.md 的 `## TC-E 判据`：表与 HANDOFF §5 的 TE1–TE7 七行逐字比（登记：三格逐字相同，只有 README 的 TE1 行末尾少了
    §5 那一行多出的一个空格）；表头是不是四列、七行齐不齐；「用例实际所在」一段对着测试文件按前缀 grep 核（每一条在哪个文件、有没有漏、有没有多）；
    「实现分布」一段里的导出名逐个对着代码核（`buildChecklist`、`classifyTermHit`、`sampleView`、`blankKeepNewlines`、九条剥离常量、
    `labelAnnotationMatches` / `labelOnlyKeys`、`duplicateAnnotations` / `findDuplicateKeeps`、`addedAnnotations`、`humanTailOf`、`projectionFor`、`glossaryRows`）；
    这一段自己说"批 E 的完整套件基线：583 / 583（15 个文件）"。README :13 的标签串与 P3 行（TC-E-05 删的那一条）——§8 第 3 条括号里写"P3 行与第 13 行已删"，
    核现在的样子。
  ③ references/unify.md :11、:25 与 references/analysis.md :34–:39、:43 的句子与现行代码一致吗（TC-E-01 / 02 / 04 / 06 / 08 写进去的）。
  ④ docs/improvement-proposal.md :74 / :204 / :209 三处括注在不在；除这三处之外正文与 15fa6b4 相同吗（登记："正文不改"）。
D 五个已交付运行的新旧对拍（§8 第 4 条、§11 第 29 条）——基线树 15fa6b4 对 HEAD 树，做法见 §5。登记的说法（逐条核，对不上就写明）：
    清单 ① 主表 sdlc 0 / com 0 / cct 0 / soai 2 / wsp 0 行（专名 / 标识符那一层另列、不计入）；③ 标题跳级 sdlc 6 → 0、wsp 2 → 0（多一句"另有 N 处与原文相同"）；
    ⑥⑦ 换取样视图（接缝 25 条里 6 条变、样本 30 个里 16 个变）；底料锚行不变；清单 `--json` 多 `termFlagsProper` 与 `lineOffset`（回落交付物且去了头时是 9），
    ① 的最前面多一行披露（两层里任一层有命中时；wsp 不出）；
    Step 5（verify-mech 逐 chunk）：30 个 chunk 的 `fails` 逐条不变（16 条）；括注数告警出声的 chunk 21 → 3；
    status：人话段少"审校派发 N >90"那一行（sdlc / cct / soai / wsp）与 com 的"S2⑤ 对账 WARN"那一行；括注重复的 ⚠——wsp 5 行 → 0、soai 2 行不变；
    终检：退出码都是 4；annotation-dup 7 → 2（wsp 的 5 条消掉）；重入后 REPORT.md 的人工尾段逐字节还在（com / cct / soai / wsp；sdlc 没有人工段）、
    最前面多一行标记；基线树上重跑终检会冲掉人工段（这一批要修的毛病）。
  各卡 (b) 的口径在 plan-TC-E.md :221 / :228 / :236 / :243 / :251 / :257 / :272 与 HANDOFF §4.7 各卡执行记录的 (b)——逐条相符吗。量到的数与登记的不同时，
  先排查是不是比法不同（§5 的坑），再下结论。这一项最重，放在最后做。
E 取证脚本：读 docs/term-consistency/measure/measure-e.mjs 的 import——[A] [B2] [E2] 是不是 import 真函数（不是自带的原型）；
  `node <仓库>/docs/term-consistency/measure/measure-e.mjs <refined-stock/xl-translator 的 /tmp 拷贝> <HEAD 树的技能目录>` 跑出来的数字与 plan-TC-E.md §2
  记的数字对（登记的说法："已换成 import 真函数、数字不变"）；把第二个参数换成基线树的技能目录会怎样，也看一眼、照实写。
F 没有兼容分支：git diff 15fa6b4 034b0bb -- ./scripts/*.mjs 里有没有为旧产物 / 旧结构保留的分支（legacy / 旧版 / 回放 / 缺键按…/ 兼容 之类的词与写法）。
G TC-E-09 自己改的文档文件逐个核（§11 第 29 条末项；这一步没有第二双眼睛）：git diff 952cade 034b0bb --stat ——
  docs/improvement-proposal.md（C ④）；scripts/test/README.md（C ②；新节之外这一笔没动别的）；docs/WORKLOG.md 的批 E 条目（:15–:20）每一句话对着
  git log 与 HANDOFF 核——提交哈希、条数（501 → 583 的每一步）、日期、会话那一栏、"评估"与"遗留"两栏的说法；HANDOFF 里 TC-E-09 的登记
  （S39 :982–:985 的订正括注——"S9、S11 的两条订正注立卡时已加"，用 git log -S 核；卡 :1493–:1506；§0.1 第 38 条 :179；§10 #76 :1920）。
H 各卡登记完整（§8 第 1 条）：§4.7 九张卡都有状态行、执行记录、评估行吗（TC-E-09 没有"评估"行——卡面写的是留给整批评估复核）；
  抽两张卡把执行记录里的"红"清单在改前的树上复跑一遍（自己选，建议一张实现 subagent 做的、一张主会话做的——TC-E-07 或 TC-E-09 相关的；
  树与测试文件按那张卡的执行记录取）；各卡 (b) 的对拍结果都登记在案吗。
I 提交与登记对得上：15fa6b4..HEAD 共几笔（登记 32 笔）；HANDOFF §0.1 提交表里批 E 各行的哈希与 git log 逐个对；WORKLOG 的 commit 一栏对；
  每张卡的代码提交只动它该动的文件吗（对着卡面的任务产出看 git show --stat）。
J backlog：§1.2 #28–#41 十四条都在；#28、#33 标的是"已随后修掉"——git log 核；其余十二条没有在代码里被顺手改掉（对着条目点名的位置看）。
结论：通过 / 有问题——对照 §8 批 E 的五条逐条给结论。另列「观察（不改变判定的）」与「没查的」。

======================================================================
4. 硬约束
======================================================================
- 只读仓库：不改工作区里的任何文件；不 commit / add / stash / checkout / reset / restore。要跑的东西都在 /tmp/tce-09/eval/ 下。
- /home/claude/project/refined-stock 是已交付的真实运行，只读：不进去跑任何 CLI、不改不删（status 会往里写 pending.md、Step 5 与终检会追加记录、
  改写 REPORT.md）；要跑先 cp -a 到 /tmp/tce-09/eval/ 下。跑前跑后 git -C /home/claude/project/refined-stock status --porcelain 都应为空。
- 测试串行：一次只跑一个文件、一个 node 进程；不对目录跑 node --test；不并行。本机内存约 1.9GB。完整 run.sh 自己就是逐文件串行的，直接跑它。
- 一次性脚本：每个目的最多写一个；脚本自己出错就停（不改了再写），换成直接敲命令，并在报告里记一笔。
- 报告边做边写：/tmp/tce-09/eval/report.txt（纯文本），每查完一项就落盘——本机 API 有 5 小时用量上限，被打断时最终回复会丢，
  磁盘上的报告是唯一凭据。报告末行写「下一项：…」当检查点。D 项每个运行做完就落盘一次。
- 不讨好：有问题就写问题，没问题就写通过；不替任何人修饰，也不替派你的会话下结论。
- 不需要别人确认：发现规格、卡面、登记有错，照实写进报告即可。
- 以下现成的东西是别人的材料、属于待核的说法，不要拿来当证据：/tmp/tce-01 … /tmp/tce-09 里除 eval/ 以外的输出与拷贝（各卡的预演、验收、
  逐卡评估的输出）；逐卡评估的报告可以读（/tmp/tce-0N/eval/report.txt，N = 1…8），但整批的结论要你自己实跑。自己取树、自己拷运行、自己比。

======================================================================
5. 怎么取树、怎么跑
======================================================================
- HEAD 的整份拷贝：mkdir -p /tmp/tce-09/eval/new && cp -a <skill> /tmp/tce-09/eval/new/yiyue31-xl-translator，再在它旁边链上兄弟技能目录：
  ln -s /home/claude/skills/yiyue31-skills/yiyue31-translator /tmp/tce-09/eval/new/yiyue31-translator（链接在拷贝出来的目录的外面、与它并列；
  链接之前先看目标路径在不在——已存在就别再建）。拷完后核：git -C <skill> diff 034b0bb -- ./scripts ./references ./SKILL.md ./probe 应为空。
- 基线树（在技能目录下跑；pathspec 相对当前目录，必须写成 ./scripts 这种形式）：
  mkdir -p /tmp/tce-09/eval/old/yiyue31-xl-translator
  git -C <skill> archive 15fa6b4 ./scripts ./references ./SKILL.md ./probe | tar -x -C /tmp/tce-09/eval/old/yiyue31-xl-translator
  ln -s /home/claude/skills/yiyue31-skills/yiyue31-translator /tmp/tce-09/eval/old/yiyue31-translator
- 兄弟技能目录的链接要有：verify-mech.test.mjs 按相对路径找它，没有这个链接它整文件加载失败（一条红的、合计条数变少）——那是链接的问题，不是用例的问题。
- 脚本一律按真实路径调用（node /真实路径/scripts/xxx.mjs）：经 symlink 调用会被守卫拒绝（exit 4）。
- Node 25 的 node --test 重定向到文件时是 spec 报告器：数条数看「ℹ tests N」行，找红的看行首「✖」（同一文件里一条红的用例会出现两次，别重复计）。
- (D) 的做法：源在 /home/claude/project/refined-stock/xl-translator/ 下，短名 ↔ 真实目录：sdlc = AI-Native-SDLC-playbook-r2、
  com = commerce-agents-anatomy、cct = how-the-claude-code-team-does-code-review、soai = State-of-AI-Report-2026、wsp = weight-space-programming。
  每个运行拷两份（cp -a <源>/<真实目录> 到 /tmp/tce-09/eval/runs/old-<短名>/ 与 …/new-<短名>/ 下），一份只用基线树跑、一份只用 HEAD 树跑；
  两份按同一次序各跑一遍，每一步的输出存文件再比：
    1) node <树>/scripts/status.mjs <拷贝>（人话）与 … --json；
    2) node <树>/scripts/consistency.mjs <拷贝> --json（stdout 是 JSON，并写 consistency-<title>.md）；
    3) Step 5：node <树>/scripts/verify-mech.mjs <original.md> <translated.md> … --chunk-nn N --json——参数怎么取（原文 / 译文 chunk 的路径、keep-list、
       brief、投影）照 plan-TC-E.md §2 开头记的"手跑的做法"与运行目录里的文件（先 node verify-mech.mjs --help 看用法）；
    4) node <树>/scripts/final-gate.mjs <拷贝>（不带 --probe-truth）——记 exit、stdout、stderr；REPORT.md 比之前把 ISO 时间戳归一。
  输出里的拷贝路径各自不同是正常的——比的时候把目录名归一；终检的 REPORT.md 里「消耗对账」有一行"final-gate 执行 K 次（含本次）"，每跑一次加一，
  新旧两份各跑一次时应当相同，多跑过就归一再比。

======================================================================
6. 报告（纯文本，/tmp/tce-09/eval/report.txt；边做边写）
======================================================================
第 1 行起：对象（基线、终点、提交数）、环境（在哪棵树、哪个目录跑的）。
A–J 各一节：做了什么（命令）、看到什么（关键输出原样贴一两行）、判定（成立 / 不成立 + 现象、怎么复现、影响、建议）。次序：A → B → C → G → F → E → I → J → H → D
（D 最重、放最后；被打断时前面的结论已经在盘上）。
结论：通过 / 有问题——对照 HANDOFF §8 批 E 的五条逐条。
观察（不改变判定的）。
没查的。
末行：下一项：无（报告定稿）。
最终回复只要三五行：结论、报告在哪、有没有应修的问题（有的话一行一个）。
====================================================================
处置（主会话，2026-12-31；用户回"继续"之后做）
====================================================================
结论：§8 批 E 的五条逐条成立，没有实现缺陷。应修 1 处、措辞小错 4 处、观察 6 条的处置（登记在 HANDOFF §10 #78）：
  ① 应修——已修：取证脚本 measure-e.mjs 的 [A] / [B2] 换成 import 真函数（b586f76，2026-12-30；五个运行上数字不变）。
     HANDOFF §11 第 29 条里"已换成 import 真函数"那一句从这一笔起属实（加了带日期的订正括注）。
  ② 措辞小错 4 处——已改（HANDOFF：S9 / S11 两条订正注、§5 的 TE1 行、三处"S11 第一条之后"、两处"第 13 行已删 / 同删"）。
  ③ WORKLOG 批 E 条目——已改：日期起点改成 2026-12-23，commit 栏补规划两笔与 d115755（及之后的 034b0bb、b586f76），评估栏写整批结论。
  ④ 观察 6 条——(a) 即 ③；其余五条不改：stats.termFlags 每项多一个 aliases 键（改前就有；S32.4 列的键里没有它——不影响）；
     终检 humanTailOf 的 unknown-heading 兜底是 S36 与裁定 #41 明写的行为，不是兼容分支；README 里剩下的"S2⑦"是 probe 那一节
     自己的编号；measure-e.mjs 的 [B2] 改完之后不再自带原型——要同时给新旧两棵树才出数（6 / 16），不给就跳过；
     评估员自己出过的三处错已由它用直接命令重做。
  ⑤ 主会话另核出的一处——登记 backlog（HANDOFF §1.2 #42）：test/README 里 S3b 表的 TE1 与批 E 的 TE1 撞号，由用户定（建议不改）。
  ⑥ 没查的六项照录、不补做。
  报告的总数主会话对着它的原始输出、git 与自己的命令核过，没有出入（细目在文件开头）。
  这一笔只动文档：新文件本文件、HANDOFF、WORKLOG；没有改代码、测试与运行时文档，没有重跑整套
  （完整套件最近一次实跑：评估 subagent 在 034b0bb 的树上 exit 0、583 / 583；之后只动过取证脚本与文档）。
  版本号与 tag 等用户定（HANDOFF D12；建议 0.8.0，附注 tag 打在收官那一笔文档提交上）。
