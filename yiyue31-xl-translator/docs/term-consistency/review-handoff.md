# 交接文档评审记录 — HANDOFF.md 初版（fb123f0）

> 日期 2026-12-08。被评审对象 = HANDOFF.md 初版。两个评审 subagent 并行、互不知晓，各自模拟一件事：**冷启动**（零上下文的新会话只凭交接文档能否续跑）与**换机**（文档说的与实际是否一致、换机后还缺什么）。
> 为了像"另一台机器"，主 agent 先把交接分支克隆到了不同路径（`/tmp/xl-handoff-review/clone`），两份评审都在这份干净检出上做。
> 两份报告按返回原文收录，未改一字（仅把通知通道里的 `&gt;` 还原为 `>`）。处置见文末。

---

## 一、冷启动模拟

### 1. 冷启动模拟（续跑方案）

**状态**：clone 在 fb123f0 = master e4bfe37 + `docs/term-consistency/` 13 文件，运行时零改动；SKILL.md 19,894B（余量 106B）；基线 247 只是 WORKLOG 记载。

**动作顺序**：
① 不动代码，把 §3 五项裁定摆给用户，等答。
② 等待期只读预检：`wc -c SKILL.md`、`git config core.autocrlf`（未设）、确认 run.sh 基线；读 plan-v1 §3 批 A、§5 V1–V8、§6。
③ 裁定到手：追记 plan-v1 §8；若 `git apply` 补丁，先单跑 verify-mech.test.mjs 建基线。
④ 开工批 A：单 Generator 串行；先压 SKILL.md 腾位；termbase.mjs 只依赖 node 内建。
⑤ run.sh 全绿 → test/README 新判据表 → WORKLOG 条目 → 版本号。

**判定：勉强能冷启动**——状态与第一动作清楚，但到 ③④ 会撞到下面 1–3。

### 2. 发现清单

1. **major｜缺第六项裁定**。§3 说"先把这五项摆出来"（HANDOFF:40），但 §4.1"定本机未提交改动的归宿"（:53）也是用户决定——595 行未评审代码，§8:140 自己写"是否提交由用户定"。照 §3 走的会话拿到五个答案后要么卡住、要么替用户定。修：§3 加第 6 行（原机提交 / 换机 apply / 弃）。
2. **major｜"失败半径 = 参数类"在运行时不存在**。HANDOFF:67 与 plan-v1:49/:102 要把 scope 钉成"参数类"，但 final-gate.mjs:313 只有 `scope: "global" | nn`，:712 把非 global 一律渲染成 `chunk NN`——字面照钉会渲出"chunk 参数类"；是否计入 SKILL.md:97"≥3 次 FAIL 转 PENDING-USER"也没定。修：plan-v1 T1 写死 scope 值、check 名、动作文案、是否计数。
3. **major｜§三.4 指针能找到，但内容过期**。HANDOFF:72 指向 review-G3 §三.4"8 条必补"：标签是 v0 编号（[V2 匹配][V3 反][V9][V7 预埋]）对不上 v1 的 V1–V8；第 5 条"scope=global"与 v1 相反（QA 自己 :123 也说 global 不对）；第 8 条提"批 C"已取消；第 2 条"频次 2 进 ⑧"v1 改成"先量噪声"。修：§5 加一行映射并声明以 v1 为准。
4. **minor｜8 处 vs 脚本输出 10 行**。实跑 verify-review.mjs：AI-Native-SDLC 另有 2 处同 chunk 重复（`frontmatter[c3,c3]`）。HANDOFF:35 的 8 只算跨 chunk，脚本不过滤 `[cN,cN]`，plan-v1 T7 没说同 chunk 双保留怎么判。修：§2 补一句；T7 明示豁免或 WARN。
5. **minor｜apply 补丁有未说明的副作用**。补丁改 fork 源 `yiyue31-translator/scripts/verify-mechanical.js`（新增 check `terminal-punct`），verify-mech.test.mjs:63-67 拿 `passed` 与未过滤的 fork check 集对照——补丁可能让对照测试变红，与批 A 无关。修：§7.1 加"apply 前后各单跑 verify-mech.test.mjs"。
6. **minor｜plan-v1 两处数字是原机脏工作区口径**。§4 门槛"先把 SKILL.md 压回门内"、§7"现 20,335B"——clone 是 19,894B。HANDOFF:114 解释了，但 §4.2 把人直接送去 plan-v1，两边打架。修：plan-v1 加注"原机口径，已被 HANDOFF §7.1 取代"。
7. **minor｜基线计数法没给**。HANDOFF:77"要运行时计数"无命令；"272"全仓库无处可查。修：给 run.sh 输出各文件 tests 求和的命令；272 给来源或删。
8. **nit｜loadKeepList 陷阱**。verify-mech.mjs:162-181 只保留 4 键，新 `ignored` 会被丢，termbase 须自读原文。§6 坑表可加一条。
9. **nit｜版本号**。§4.4"递增"无目标；历史上 0.4.0 跨 S2①–S3 至少 8 个 commit 没动过。
10. **nit｜过载**。§7.1 第 2–5 行四条都是"没带/无关"，可并一行；§7.3 五目录体积与 plan-v1 §2 重复。真实目录下有 7 个子目录（另有 forward-deployed-engineers、mark-to-swap 未交付），"5 个"宜写"5 个已交付"。

### 3. 写对了的

- §3 裁定表（推荐 + 不定后果）与 plan-v1 §8 一一对应，是冷启动的正确第一动作。
- §9 把"亲手核过 / 引自评审 / 没做"分开——我重核 Zuckerberg、IDs、8 处跨 chunk 重复、US 61/0·UK 11/0·EU 11/3、scoped 死键 5+1、表头 1/3/1，全部成立。
- §6 坑表的行号逐条对得上（adjudicate-prompt:18、final-gate:91/366/368/471-496、import-draft:65/122、verify-mech.test:63、sizes.test:162、handoff:38/42/69/92、consistency:32/104/211、verify-mech:187/189/195/395/541）；import 环判断正确。

### 4. 核对声明

**亲核**：clone 干净，HEAD 只含 13 个文档文件，运行时与 e4bfe37 零 diff；SKILL.md 19,894B、translate-prompt.md 5,515B、references 15 / scripts 12；补丁 `git apply --check` 前向可干净应用（+595/−12，7 文件）；refined-stock 五目录与 `scripts/HANDOFF.md` §0 路径表存在；项目 CLAUDE.md 三条规则在 clone 里；无 .gitattributes、autocrlf 未设、Node v25.5.0；WORKLOG:16 记 247、README GR5"11 个 CLI"。

**未核**：分支是否已 push 到 GitHub 远端；基线 247（未跑 run.sh）；measure.mjs 的 231/61、366/13、299/258/2；"净增 70B 以上"；plan-v0.md 正文；Windows 端配置。

---

## 二、换机事实核对

### 1. 判定

**有缺口**（无 blocker）。git 事实、行号、补丁、脚本可移植性全部核实为真；缺口集中在 §7.1 一条不实断言、一处脚本输出与文档数字不符、两处表述丢了限定词、若干用户惯例遗漏。

### 2. 发现清单

**major**

1. §7.1"refined-stock 2 个未提交文件与本工作无关，未动"不实。证据：`git -C refined-stock diff -U0 …/commerce-agents-anatomy/verify-results.json` 新增一条 `"time":"2026-12-07T16:23:12.716Z"`、`translated-chunk-02.md`；events.jsonl 末行 `{"t":"2026-12-07T16:23:12.720Z","ev":"verify-pass","nn":2}`，远端 HEAD 末行是 09-19 derive-bilingual。即评审当天对 c02 跑 verify-mech CLI 的落盘（review-G3 架构位核对声明"IDs 案以 verify() 复跑"），违反 §6"真实运行目录只读"。影响：换机后 rv-probe2.mjs"chunk02 末条／最后事件类型"两行输出不同；其余 7 个脚本不读这两文件。修法：§7.1 改为"评审复跑 verify 的副作用，与本工作有关"，原机 `git checkout --` 两文件还原；§7.3 加"取证只 import 纯函数，不跑 CLI"。

**minor**

2. verify-review.mjs 对 AI-Native-SDLC 报"跨 chunk 重复保留 2 处：frontmatter[c3,c3]｜数据取自 OpenTelemetry 导出[c3,c3]"——同 chunk 内重复（台账 ：4/:8、:5/:9），脚本总输出 10，文档三处写 8。修法：`v.length>=2` 改 `new Set(v).size>=2`，或 §9 注明 2 处不计。
3. "真实投影均值 1,905B、峰值 2,310B"（plan-v1 §3 T2′、§10.3；HANDOFF §9）只是 AI-Native-SDLC 一个运行（工程师位 ⑩ 原文有限定）。rv-probe.mjs 实测 5 运行 30 件总均值 1,182B，低于 1,400B 常量；仅峰值 2,310／2,064B 超。修法：加"AI-Native-SDLC"限定。
4. §7.1 漏列 `yiyue31-translator/references/terms.md`（14,364B，.gitignore 注 user-specific，mtime 12-07 22:53）——SKILL.md:21 的 Step 0 种子源。5 个运行目录各有已提交拷贝，取证不受影响，但按用户惯例 §0.1"git 外资产都列"应入表。`~/.claude/skills/yiyue31-translator/references/terms.md`（90B 空表头）来历也该说明。
5. 补丁 LF 无 CR；Windows autocrlf=true 时检出 CRLF，`git apply` 上下文行失配会失败。§6 只提字节门影响。修法：§7.1 补丁行加"`--ignore-whitespace` 或先关 autocrlf"。

**nit**

6. §7.3 只给 measure／verify-review 用法；qa-cands、qa-t4fp 也要 `<workdir> <title>`，rv-probe 有可选 `[only]`；读 XL_RUNS_DIR 的是 5 个，非"其余全部"。
7. §2"plan-v1 6 项"：plan-v1 §4 为 4+3=7 项。
8. 用户惯例差距：§7.0 缺"工作成果当轮 push"；Windows 路径不收录、指向另一仓库（`XL_RUNS_DIR` 的 Windows 值应直接写）；无修改历史时间线。

### 3. 核对为真

- 远端 master e4bfe37 未动；handoff fb123f0 父 e4bfe37；13 文件 1838+ 全在；引用的本仓库文件均已提交（termbase.mjs／terminology.md／termbase.test.mjs 为计划新建）；跨仓库引用均在各自远端。
- 行号在 clone 全部成立：handoff 30/38/42/69/92/125；verify-mech 187/189/195/395/541/566；final-gate 91/350-374/366/368/471-496；status 465/559；import-draft 54-67/65/122；verify-mech.test 63；consistency 32/104/211；consistency.test 36-43；sizes.test 162；SKILL.md 21-22；adjudicate-prompt 18。
- SKILL.md 19,894／20,335B；translate-prompt 5,515B。
- 补丁：base、clone `apply --check` exit 0；脏工作区 `-R --check` exit 0；7 文件 +595/−12；与 `git diff` 逐字节同；三块属实；v3.0.6。
- 8 脚本从 /tmp 运行全 exit 0；XL_RUNS_DIR 设错即 ENOENT；与 /tmp 原件 diff 仅路径行。
- 数字复现：231/61、366/13、299/258/2、55/53、幻影 3/5、US 61/0 UK 11/0 EU 11/3、六键五死一键死、IDs 6/1。
- refined-stock：main=origin/main=远端 9d4591a；5 运行目录在树里；未提交仅 2 文件。
- Node v25.5.0；无 .gitattributes；autocrlf 未设；WORKLOG:16 记 247；README:259"11 个 CLI"。

### 4. 没核

- 247 基线与 236/272 两种数法（不跑 run.sh）；补丁内容（v3.0.6 第 7 项）正确性；Windows 端 autocrlf 与 realpath 行为；plan-v0.md 内行号；"13 条真阳性 0"等引自评审的结论；12-07 verify-pass 的产生者（只能证明时间与评审吻合、内容是对 c02 的 verify 记录）。

---

## 三、主 agent 的处置（2026-12-08）

| 发现 | 处置 | 依据 |
|---|---|---|
| 冷启动 1（缺第六项裁定） | 采纳 | §3 加"本机未提交改动的归宿" |
| 冷启动 2（"参数类"不存在） | 采纳 | 亲核 final-gate.mjs:313（scope 只有 `global` / nn）、:712（渲染）、:336（keep-list 解析失败写法）、:621-633（连续 FAIL 计数）。plan-v1 T1 与 V4 改写 |
| 冷启动 3（§三.4 标签过期） | 采纳 | plan-v1 §5 末加对照表，声明以 v1 为准；补收 keep∩glossary 冲突一例 |
| 冷启动 4（8 对 10） | 采纳 | verify-review.mjs 改成跨 chunk 与同 chunk 分开报（实跑：8 + 2）；T7 写明同 chunk 重复一并判 |
| 冷启动 5（补丁会让 fork 对照测试变红） | **不采纳** | 实测：e4bfe37 + 补丁跑完整 run.sh = 246/247，唯一红的是 sizes 档 1；本机工作区单跑 verify-mech.test.mjs 40/40 |
| 冷启动 6（plan-v1 两处是原机口径） | 采纳 | plan-v1 §4、§7 改写 |
| 冷启动 7（基线计数法、"272"） | 采纳 | 换成实测数与命令；"272"是主 agent 自己 grep `test(` 的行数，无意义，删 |
| 冷启动 8（loadKeepList 只留 4 键） | 采纳 | HANDOFF §6 加一条 |
| 冷启动 9（版本号） | 采纳 | 改为"是否递增由用户定" |
| 冷启动 10（过载、"5 个"） | 采纳 | §7.1 合并行；写"5 个已交付" |
| 换机 1（refined-stock 两个文件"与本工作无关"不实） | 采纳，并已还原 | 亲核 diff：仅新增一条 chunk 02 的 verify 记录（12-07T16:23:12Z）与一行 verify-pass 事件，文件修改时间 12-08 00:23:12，正是第一轮三角色评审进行时——某个评审 subagent 在真实运行目录里跑了 verify-mech 命令行，违反只读约束。差异存档后 `git restore` 两文件，refined-stock 工作区现与远端一致。HANDOFF §6 加"取证不得在真实运行目录里跑 CLI" |
| 换机 2（同冷启动 4） | 采纳 | 同上 |
| 换机 3（投影体积缺限定词） | 采纳 | 亲测 5 个运行：均值 899 / 1,904 / 820 / 1,133 / 1,867B，合计均值 1,182B；峰值 2,310B、2,064B。plan-v1 T2′、§10.3 改写 |
| 换机 4（漏列 terms.md） | 采纳 | §7.1 补 gitignore 内的 translator 术语种子；`~/.claude/skills/yiyue31-translator/` 是真实目录而非 symlink、来历未查，如实列出 |
| 换机 5（CRLF 下补丁失配） | 采纳 | §7.1 加 `--ignore-whitespace` |
| 换机 6（脚本用法不全） | 采纳 | §7.3 改写 |
| 换机 7（"6 项"应为 7 项） | 采纳 | 改为 7 项 |
| 换机 8（与用户惯例的差距） | 部分采纳 | 补"工作成果当轮 push"与修改历史；Windows 路径仍不写进本仓库——已跟踪文件里从不收录它，改为说明 `XL_RUNS_DIR` 的 Windows 取值怎么来 |

### 评审之外，主 agent 自己补的两项实测

- **基线**：交接提交 fb123f0 的干净检出跑完整 `run.sh` = 247/247，0 失败、0 跳过，sizes 档 1 在那里是绿的。
- **应用补丁后的状态**：e4bfe37 + 补丁 = 246/247，唯一红的是 sizes 档 1（SKILL.md 20,335B）；补丁在干净的 e4bfe37 上可干净应用。
