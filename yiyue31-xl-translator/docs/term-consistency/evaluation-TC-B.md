# 批 B 独立评估（TC-B）

> 评估会话：2026-12-17，新会话冷启动，与实现会话无关。对象：`5316ad0..9b0a382`（批 B 规划 `2cd235f` 与 TC-B-01 至 07 的七笔提交）。清单：HANDOFF §11 第 11–20 条。
> 深度：按清单规定的做（判据 TB1–TB8 八条全读、取证重算、`/tmp` 闭环实跑），没有另加核对；没核到的地方写在 §4.3。
> 经过：中途按用户指示停在检查点一次，用户回"继续"后从检查点接着做完。
> 后续（2026-12-17）：§3.2、§3.3 两项经用户裁定都改，已由 TC-B-08、TC-B-09 修掉（HANDOFF §1.8 #18、#19 与 §4.2）；修复卡 `cabaca4`、本文与登记文件（HANDOFF、WORKLOG、test/README）于同日经用户同意后提交并 push（版本号 0.6.0；tag 待打）。本文其余内容是修复前的评估记录，没有回改；修完后的数字见 HANDOFF §0.1（status 72、合计 404）。
> 读法：先看 §1 结论与 §3 发现；逐条证据在 §2；过程、脚本出过的错与只读纪律在 §4。

## 1. 结论

**通过。** §11 第 11–20 条逐条成立：测试与基线、规格与计划的逐字比对、五条新增决定的落码、真实运行上的重算、文档产物、只读纪律，都能由原始数据重算出来；偏离都有登记和理由。`/tmp` 的闭环用真实 CLI 走通：译者回传 → Step 5 报未归并且不写 `reject` → 入表 → 通过；终检在只有登记类 FAIL 时写第三档半径。没有应修的实现缺陷。

评估带出的问题都不改变现有判定，分三类：

| 类 | 条目 | 建议处置 |
|---|---|---|
| 应修（实现偏离规格或造成错误判定） | 没有 | — |
| 范围问题（待用户裁定） | `status.mjs` 对没有 `projectionSha` 键的旧记录"一律不判"——按项目约定是为旧结构保留的兼容分支（§3.2） | 另立一张小卡改成"缺键按 null"；或接受现状并登记为裁定 |
| 规格缺口（待用户裁定） | 合并之后，投影变更把 chunk 回到 `verify` 只剩 ⚠，不进队列——S20 末条的假设只在合并前成立（§3.3） | 另立一张小卡让队列在全局阶段也先给回退 chunk 的动作（批 A 留下的同一缺口一并补上）；或至少订正 S20 那句话并写进已知局限 |
| 观察 | 三条（§3.4），都不改变判定 | 补登记；是否动由用户定 |

## 2. 逐条结果

| §11 | 结论 | 证据 |
|---|---|---|
| 11 对账：plan-TC-B.md × §1.7 × §2 × §10 | 成立 | S14–S22：HANDOFF §3（第 434–528 行）与 `plan-TC-B.md` §3（第 101–195 行）逐字节相同（各 95 行、17,317B、9 个小节，`cmp` 无差异）。七笔提交的文件清单与 §0.1 的提交表逐条对上（`git show --stat`）。§10 #26–#32 都在，各有理由；与规格字面不同的两处（#30 ⑤ status 两行文案保留检查名、#31 ⑥ keep-list 解析失败时终检的回传不下判定）已登记并经主会话裁定。计划 §10 取舍表 22 行里 21 行在 S14–S22 / D16–D20 / HANDOFF §5 里找到对应条文（"QA 的必补用例并入 §5"一行没有逐条对）。HANDOFF §1.7 的 #13–#17 与计划 §8 的建议逐条同义；§2 的 D16–D20 与计划 §9 文字相同 |
| 12 自跑 run.sh 与基线 | 成立 | exit 0，**402/402**，15 个文件，0 失败 0 跳过 0 todo；逐文件数与 TC-B-07 登记的相同（consistency 14、derive-bilingual 23、final-gate 56、handoff 20、import-draft 11、merge 18、probe 9、segment 11、sizes 4、status 70、termbase 91、verify-mech 57、word-counter 3、merge.regression 7、segment.regression 8）。基线 `5316ad0`：15 个测试文件的 **335 条 `test(` 定义行逐字仍在 HEAD，零删除零改名**；新增 56 条（final-gate 11、handoff 6、status 12、termbase 19、verify-mech 8），346 + 56 = 402。335 与 346 的差是两份回归夹具里循环生成的用例 |
| 13 判据抽核 | 成立；八条都是"强" | TB1–TB8 的新增用例共 56 条全部读过（要求至少抽四条）。每条都是 `deepEqual` 钉整结构或逐字输出，反例带正例对照，没有只断言"不抛错"的。**TB4 的两条真断言亲眼核过**：`TB4-6` 用真 `runHandoff` 落盘后整文件逐行 `deepEqual`，并有成对的反例（义项换到第二条上，`# 语境：c` 跟着走）；`TB4-7` 真 `runHandoff` 的投影跑终检无"投影不一致"WARN 且 PASS，去掉义项行变成旧格式后恰一条 WARN、点名 chunk 01。要点：TB5-1 把 `returns` 缺省时的输出钉成改前实取的 JSON 字面量；TB5-5 对 D17 是三向对照（只有登记类 → 事件流为空，混有译文类 → 照写 `reject`，通过 → 照写 `verify-pass`）；TB6-1 对 `--keep-list` 优先的两个方向各一条；TB7-8 在本来是 `done` 的夹具上断言阶段回 `verify`、residue 不被覆盖、未过 verify 的 chunk 不被拉回；TB8-4 的 5 条逐条列出对照 5 条非登记类仍合成一条；TB8-5 / TB8-6 第三档与两档旧文案互为反例 |
| 14 真实运行重算 | 成立 | 用实现后的纯函数在 5 个已交付运行的 30 个 chunk 上重算（只读文件，没有调 `scanWorkdir`）。义项条数 98 / 189 / 75 / 56 / 0；带义项（L=120）的投影逐运行均值 / 峰值 3,242 / 3,824、2,574 / 4,216、3,836 / 4,183、2,841 / 3,254、820 / 1,521，合计均值 2,555B、峰值 4,216B；进投影的条目 1,199 条次、带义项 774 条次——**逐格与 `plan-TC-B.md` §2.1 相同**。不传 `contexts` 的重渲染与 30 件落盘投影逐字节相同；义项的键在 `parseGlossary` 的结果里找不到的 0 个 |
| 15 D16–D20 | 成立 | D16：`status.mjs` 的 `fingerprint()` 末尾多 `glossary:<sha>` 与 `returns:<摘要>`（TB7-11 把两段的字面算法钉在 `inv` 上）。D17：`verify-mech.mjs` 的 `appendResultLog`，未通过、`failChecks` 非空且全在 {`return-merged`, `return-format`} 时不追加事件，记录在它之前已落盘（TB5-5）。D18：`verify-mech.mjs` 的 `runCli`，给了 `--keep-list` 就用它，既有 keep-list 检查的输入也只在给了 `--keep-list` 时才有，否则目录序第一个 `keep-list-*.json`（TB6-1）。D19：`projectionSha = sha12(projectionBody(projectionText))`，不带投影或非 handoff 格式为 null，记录里排在 `translationSha` 之后（TB6-2、TB6-T1）。D20：`retranslate` 清 `^return-chunk-0*<nn>\.md$`、`restart` 清 `^return-chunk-.*\.md$`（TB7-12），`translate-prompt.md` 写明每次翻译都写、覆盖旧件。闭环实跑里 D17、D18、D19 另有 CLI 层的印证（第 18 条） |
| 16 只读纪律 | 成立 | refined-stock 的 `git status --porcelain`：开工前 0 行，第 14 条后 0 行，收尾 0 行。`xl-translator/` 整棵树里没有晚于 2026-12-15 修改的文件：5 个已交付运行的 `events.jsonl` / `verify-results.json` 最新 mtime 都在 12-08 之前，没有 `pending.md`，落盘投影里没有义项行。各卡验收时的实跑没有落在真实目录里，也没有回填已交付目录 |
| 17 TC-B-06 的产物 | 成立 | `translate-prompt.md`：路径、每行格式、"每次翻译都写、覆盖旧件"、"没有就只写一行 `# 无表外术语`"、输出条，与 S17、S19 一致。`terminology.md`：§6、§7 的检查名、路径、"不写 reject"、第三档半径与代码一致；15 处压缩逐处读过，压掉的是动机史与复述，带 why 的规则都在。`SKILL.md`：S22 的四条都在，另补 Step 10 第三档的最短提法（§10 #32 ⑦）；五处腾位逐处读过，规则本体都还在。`unify.md`："机械替换"改成"统稿替换"。test/README：`## TC-B 判据` 十行的"判据""防什么"两列与 HANDOFF §5 逐字相同（10/10，脚本比）；"钉死用例"引用的前缀逐条数是 TB1- 5、TB2- 4、TB3- 8、TB4- 6 + 1、TB5- 5、TB6- 3、TB6-T 2、TB7- 12、TB8- 10，共 56 条，与基线对账的新增 56 条相同，用例名无重名；两条新 WARN 的原因与文案和 `final-gate.mjs` 相同；档 3 与 SP1 行是 4,300 / 6,700，旧预算数零残留。TB9：`sizes.test.mjs` 档 3b 的 `ATTACH_BUDGET = projBytes + 4300 + 400`、`<= 6700`、`total <= 40 * KB` |
| 18 `/tmp` 闭环 | #15 ①、#16、#17 按裁定落地；#15 ② 落地，但合并之后只剩提示（§3.3） | 真实 CLI 在三个全新的全绿夹具目录上走，56 条预期里 55 条成立，1 条是脚本没核到（§4.2）。**阶段 1**：译者写回传件 → Step 5（没给 `--keep-list`）exit 1，FAIL 是 `return-format` + `return-merged`，文案逐字同 S19，`events.jsonl` 的 `reject` 数前后都是 0，记录照写并带 `projectionSha`；status 出未归并汇总与坏行两条 ⚠，文案逐字。入表、重跑 handoff 与 Step 5 → 通过，`verify-pass` 照写，⚠ 清零。入表后另一个 chunk 译得不同 → "与表不一致"FAIL，也不写 `reject`。`ignored` 理由为空 → 仍未归并；带理由 → 归并（status 记 `where: "ignored"`）；回传过的词 coverage 不报"ignored 非候选"，删掉回传件就照报。**阶段 2**：只改术语表的一个义项 → status 恰一条"术语表已变更，投影未重生成"，阶段不动；重跑 handoff 后只有 chunk 01 的投影正文变了，status 把它回到 `verify`、⚠ 恰一条；带 `--projection` 复检后恢复。**阶段 3**：真 `handoff.mjs` 落盘的投影跑终检 PASS（没有投影类 WARN）；写入未归并的回传件后 exit 3，摘要、REPORT 结论、`pending.md` 菜单三处都是"登记类：补登记后重跑终检（回传类先重跑 Step 5）——不作废译文、不重审"，`radius` 字段仍是 `scoped`；入表复检后终检 PASS。对照目录（回传 FAIL 混有缺报告）照旧 scoped 两档文案 |
| 19 T3 没有做机械观测 | 成立 | `termbase.mjs` 仍只有 `candidates` / `coverage` 两个动词（`--help`；未知动词报"未知动词"）；运行时脚本里没有线索词代码；scripts 与 references 的文件清单与 `5316ad0` 相同。`analysis.md` 有评审的线索词检查（called / known as / termed / defined as / we call / refers to 各 grep 一遍） |
| 20 兼容、回填、封闭集、字节 | 成立，除一条待裁定的分支（§3.2） | `SKILL.md` 19,975B ≤ 20,000B；references 16 件、最大 5,996B；Directory 行的封闭集与磁盘逐件对上，与基线相同；运行时 diff 里没有 schema 行，`import-draft.mjs` 未改；没有回填（第 16 条）。整批新增里兼容样式的只有 `status.mjs` 的一个条件（注释与代码各一行），运行时文档里没有 |

## 3. 发现

### 3.1 应修

没有。实现与 S14–S22 一致，规格没写死处的选择都登记在 §10 #27–#32。

### 3.2 范围问题（待用户裁定）：升级前的记录"缺键不判"

- **位置**：`scripts/status.mjs` 的 `deriveState`，投影三条的入口：`if (v != null && Object.prototype.hasOwnProperty.call(v, "projectionSha")) { … }`。
- **是什么**：校验记录里没有 `projectionSha` 这个键时，投影三条整段跳过——不出"没带投影"，不出"投影未重生成"，也不会把阶段回到 verify。TC-B-03 起写的记录都带这个键（没带投影的值是 null），所以这个条件只为升级前的旧记录存在。
- **出处**：规格 S20 写明（"记录里没有 `projectionSha` 这个键——升级前的旧记录——一律不判"）；三角色评审采纳（`plan-TC-B.md` §10：架构 M4、工程师 M1、QA M1 → "三种态写死"）；实现照做，`TB7-9` 钉住；代价登记在 HANDOFF §10 #30 ⑥。实现没有错，是规格层的取舍。
- **为什么要用户看**：§11 第 20 条要确认"没有向后兼容分支"，而项目约定是"默认不考虑向后兼容……仅当用户明确要求兼容时才写兼容逻辑"。这一条就是为旧结构产物保留的分支，它是随计划整体被"按建议来"带进来的，没有单独要过。同一批里 S15 对另一件旧产物（升级前生成的落盘投影）没有做兼容——终检照报"投影不一致"WARN，重跑 handoff.mjs 即消。
- **实际影响**：只影响跨越升级的在途运行。升级前校验过的 chunk，之后术语表变了（批 B 的常态：后一个 chunk 回传新词、入表、重跑 handoff），不会被回到 verify，也没有任何提示，直到那个 chunk 带 `--projection` 重跑一次 Step 5。终检的 R8-c 重推导仍然兜底，不会带错交付——但那正是 §1.7 #15 要避免的"拖到终检才暴露"。全新开始的运行不受影响。
  `refined-stock/xl-translator/` 下另有 `forward-deployed-engineers`、`mark-to-swap`、`AI-Native-SDLC-playbook` 三个目录，是否在途、记录带不带键，没有看。
- **两个去向**：
  - **A. 接受现状**，登记为裁定（同 §1.6 #10 的先例）。代价即上面那条：跨越升级的在途运行里，升级前的 chunk 没有早拦。
  - **B. 另立卡改掉**：缺键按 null 处理（去掉那一个条件），`TB7-9` 的期望翻转。旧记录的 chunk 会出一条"没带投影（R8-c 未执行）——带 --projection 重跑"的汇总提示，重跑后提示消失、保护生效。代价：这条提示对升级前确实带过投影的 chunk 理由不准确。
- **建议**：B。项目约定以不做兼容为默认，这个例外没有单独要过；S15 对同类旧产物的处理就是"照报、重跑即消"；改动是一个条件加一条用例的期望；不改的话，§1.7 #15 的早拦在跨越升级的运行上有一个不出声的缺口。若更看重不在旧 chunk 上出一条理由不准的提示，选 A。

### 3.3 规格缺口（待用户裁定）：合并之后，投影变更的回退不进队列

- **现象**（`/tmp` 闭环实跑，真实 CLI，全绿夹具）：只改术语表里一个条目的义项 → 重跑 handoff → `status.mjs <dir> --json`：chunk 01 的阶段是 `verify`、02 / 03 是 `done`，⚠ 恰一条"chunk 01 的投影在它校验之后变了（术语表变更）——复检 verify-mech（带 --projection）"。同一次运行的人话输出却是"全部 3 chunk 过审，当前全局阶段：pm-review……下次对我说：继续翻译"，动作指令是 `step: final-gate`。
- **原因**（三处代码事实，都是批 B 之前就有的）：`status.mjs:703-704`——全局阶段的标签由已有哪些全局产物决定，merged-draft 一存在就不会再回到 `per-chunk`；`buildQueue`（:749 起）——只有 `per-chunk` 分支才找"阶段不是 done 的 chunk"并给出它的动作，其余分支只排冻结窗的补审单元，否则直接给全局动作；:1006——全局阶段不是 `per-chunk` 就写"全部 N chunk 过审"。
- **与规格的关系**：S20 末条写"不改队列与动作文案：阶段回 verify 后队列自然给出 verify-mech 的动作"。这句只在合并前成立：`TB7-8` 的夹具没有全局产物，回退后全局回到 `per-chunk`、队列给 verify。批 A 评估报告的 §3.4 第 1 条已经就括注重复回 `adjudicate` 报过同一个缺口；S20 沿用这个机制时又写了这句话，没有带上限制。实现照规格做了（规格明写不改队列），所以这不是实现的偏离，是规格的假设不成立。
- **影响**：合并之后（统稿、冷读、pm-review 期间）术语表变更，受影响的 chunk 只剩 ⚠ 一行，队列不拦；主 agent 若照动作指令走，要到终检才由 R8-c 的重推导报 `term-fidelity`（scoped 档："回退 Step 6/7 + 接缝复查 + pm-review 重生成"）。合并之前——翻译、裁定、校验、审校期间，也就是批 B 回传入表的主要时段——不受影响。不会带错交付。§1.7 #15 的理由是"只提示不拦截会拖到终检才暴露"，合并后这句话对它自己仍然成立。
- **两个去向**：
  - **A. 接受现状**：订正 S20 末条那句话，把"合并后只出 ⚠、不进队列"写进 `terminology.md` 的已知局限（括注重复的同一条一并写）。
  - **B. 另立卡**：`buildQueue` 在全局阶段也先给"阶段回到 translate / adjudicate / verify 的 chunk"的动作，人话行不再对这种目录写"全部过审"。括注重复（批 A 的 D5）留下的同一缺口一并补上。改动集中在 `buildQueue` 一处，要补 status 的用例。
- **建议**：B。裁定 #15 要的是往前拦，合并后只剩提示与它的理由相悖；批 A 留下的同一缺口可以一次补齐。若不想在收官前再动 `status.mjs`，选 A，至少把 S20 那句改掉。

### 3.4 观察（三条，都不改变判定）

1. **同名异义的两个常量**：`REGISTRY_CLASS_CHECKS` 在 `verify-mech.mjs` 里是两项（`return-merged`、`return-format`），在 `final-gate.mjs` 里是三项（多一个 `term-coverage`）。两处都照规格——`term-coverage` 是终检 2.5 段的检查，不经 Step 5，所以不进 D17 的集合；它又进第三档半径。日后改其一，容易看错另一处。——**2026-12-20 已销账（TC-D-02，`a59b90e`；HANDOFF S27）**：两处改名 `REGISTRY_CLASS_NO_REJECT_CHECKS`（verify-mech，管"不写 reject 事件"）与 `REGISTRY_CLASS_RADIUS_CHECKS`（final-gate，管"第三档文案"），注释互相点名，另加 `keep-list-scoped`。
2. **一条局限没有写进运行时文档**：`terminology.md` §7 没有写"升级前的旧记录不出'投影未重生成'"（HANDOFF §10 #30 ⑥ 记了代价，§10 #32 ② 说留在 §10）。与 §3.2 是同一件事；裁定后若维持现状，要不要补这一句由用户定。
3. **一处行为变化（已登记 §10 #29 ⑥）**：译文在 `translated-chunks/` 下时，`verify-mech` 会自动读根目录的登记表，读不出来或 JSON 损坏就报"自动读取失败"、exit 1。以前不带 `--keep-list` 时，坏的 keep-list 文件不影响 Step 5。与 `--keep-list` 解析失败的既有处置一致。

## 4. 过程与纪律

### 4.1 分工

评估由主会话独自做：读相对 `5316ad0` 的 diff（没有整读大文件）、读新增用例、跑一次性脚本、在 `/tmp` 用真实 CLI 走闭环。没有派 subagent——规格全文已在上下文里，重派等于整体重读；批 A 评估时三个并行的评估 subagent 被 API 用量上限全部打断过。

闭环用的目录来自 `final-gate.test.mjs` 的全绿夹具：把该文件拷到 `/tmp` 的副本里，`test` 换成空函数、相对导入改成绝对路径、追加导出，再用 `greenDir()` 生成三个 chunk 的完整工作目录。技能目录没有被写入；临时目录跑完已删。

### 4.2 命令与脚本出过的错（都不影响上面的结论）

- 基线提取第一次取到 0 个文件：`git archive 5316ad0:./scripts/test` 输出空归档、exit 0。看到"extracted 0 files"与脚本的 ENOENT 后换成 pathspec 形式 `git archive 5316ad0 ./scripts/test`，同一段脚本没有改、重跑得到第 12 条的结果。
- README 比对脚本 exit 1：脚本假设每个用例前缀只出现在一个文件里，而 TB4 按设计跨 handoff.test 与 final-gate.test、TB6 另有 termbase.test 的 `TB6-T1` / `TB6-T2`，于是三行被标"不符"。各文件的实际条数与应有的条数逐个相同（第 17 条），没有修脚本重跑。
- 第 14 条的脚本有一行无意义的输出（"逐运行均值的均值：现 0"），不是结果。
- 闭环脚本自身出过两次错，都在场景开始前或第一步崩溃：生成副本的内联脚本有一处笔误；拼路径的函数少收一个参数。改掉后一次跑完。另一条预期没有核到——脚本到 `status --json` 里找产物指纹，那里没有这个字段（null → null）；D16 的依据仍是读码与 `TB7-11`（本次自跑的套件里通过）。

### 4.3 没有核到的

- 闭环实跑用的全绿夹具在合并之后。"合并之前，回到 verify 的 chunk 进队列、动作是 verify"这一段没有用 CLI 实跑，依据是代码（`buildQueue` 的 `per-chunk` 分支）与 `TB7-8`。
- `plan-TC-B.md` §10"QA 的必补用例并入 §5"一行。
- 三份评审报告全文（`/tmp/tcb-review/`）与各实现 subagent 的报告（`/tmp/tc-b-0N/`）没有读（易失；交接文档写明换机后没有）。
- `refined-stock/xl-translator/` 下另外三个运行目录是否在途、校验记录带不带 `projectionSha` 键（§3.2 的实际影响范围）。
- D16 在 CLI 层的表现（见 §4.2 末条）。

### 4.4 只读与环境

refined-stock 的 porcelain 在会话开始、第 14 条后、收尾均为空。第 14 条只 `readFileSync` / `readdirSync` 与 import 纯函数（`handoff.mjs`、`termbase.mjs` 都有 main 守卫，被 import 时零副作用）；没有在真实目录里跑 CLI，没有调 `scanWorkdir`。完整 run.sh 与闭环的 CLI 都在技能目录或 `/tmp` 里跑。没有改代码、测试与运行时文档；评估的报告、HANDOFF 的刷新与 WORKLOG 的评估栏留在工作区，没有提交。
