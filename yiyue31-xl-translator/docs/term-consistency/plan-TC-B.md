# xl-translator 术语一致性批 B（义项下发 + 回传落盘）— 实施计划 v1

> 状态：**v1 定稿**，2026-12-15。v0（同日草案）经三角色评审（架构 / 工程师 / QA，并行、互不知晓，判定都是"有条件通过"），本稿按评审修订；评审记录与逐条取舍见 §10。取证脚本是 `measure/measure-b.mjs`（只读、可重跑）。本稿没有改任何运行时文件。
> 下一步：**已定稿**（2026-12-15 用户"按建议来"，§8 五条全部按建议裁定）。规格与卡面已并入 HANDOFF.md——规格 S14–S22 在它的 §3（逐字），七张卡在它的 §4.2，裁定在它的 §1.7，判据在它的 §5，新增决定 D16–D20 在它的 §2；**之后以 HANDOFF.md 为准**，执行从它的 §0.1 接着做。本文件留作取证（§2）与评审记录（§10）的出处，不再修改。
> 问题：术语表里写了"本文义项"却传不到译者和审校者手里（plan-v1 的 G3）；译者自定的新词靠聊天回传、断会话即丢，术语表变更后已翻的 chunk 没有复检提示（G5）；作者显式界定的术语没有识别手段（G6）。

## 0. 结论

- **T2′（义项随投影下发）做。** 义项列在真实术语表里用得很普遍：5 份表 721 条里 418 条写了，其中 404 条进得了投影——现在一条也到不了译者手里。代价是投影体积翻倍（30 件投影均值 1,182B → 2,555B，峰值 2,310B → 4,216B），审校包的附件预算要跟着改（§8 第 2 条）。
- **T5′（回传落盘，瘦身版）做，而且比 plan-v1 设想的更该做。** 现行流程早就要求"译者回传清单 → 主 agent 一条一译入表"（SKILL.md Step 3、translate-prompt.md:49），5 个已交付运行里仍有 88 个留了括注的英文既不在术语表也不在 keep-list（还是下界）——靠聊天消息和主 agent 自觉的链路实际没走通。做法：译者把表外自定术语写成回传台账，机械校验逐条判"有着落、与表一致、与译文一致"；拦的位置比 plan-v1 写的早（§8 第 3 条）。
- **T5′ 顺带就是 G6 那一类的探测器。** 译者在语境里碰到"首字母大写的普通词被当专名用"（批 A 的小写佐证看不到的一类）会自定译法并回传——这正是定义句观测想要而抓不到的信号。
- **T3（定义句观测）建议不做机械观测。** 放宽线索词重新量过：5 篇共 12 句线索句、6 句是真定义，被界定的词里只有 1 个没登记（§2.3）。产出小、一半是噪声，把线索词写进 Step 2 评审的检查项就够（§8 第 1 条）。

## 1. 现状复核（批 A 之后）

行号以 2026-12-15 的 master（`5316ad0`）为准；三角色评审逐条核过。

| 环节 | 现在怎么做 | 位置 |
|---|---|---|
| 义项（glossary 第三列 Context） | `parseGlossary` 只取前两列；`projectionFor` 把条目映射成 `{ en, zh, aliases }`，第三列在解析时就丢了 | scripts/termbase.mjs:65、scripts/handoff.mjs:48 |
| 投影 | `renderProjection` 每条一行 `English :: 中文 [| 别名]`；`parseProjection` 忽略 `#` 行；终检拿落盘投影与重推导做字节比较，不一致只 WARN | handoff.mjs:71、verify-mech.mjs:381、final-gate.mjs:360 |
| 译者回传 | 提示要求译者把表外自裁定术语列在**回传消息**里（`术语 :: 你的译法`），不落盘 | references/translate-prompt.md:49、:60 |
| 机械校验记录 | verify-results.json 每条带 `translationSha`、`originalSha1`，没有投影的锚；status 只比对译文 sha | verify-mech.mjs:762、status.mjs:570 |
| `--projection` 是可选旗标 | SKILL.md Step 5 的调用写法是 `verify-mech.mjs [--projection <…>]`；不带投影时 R8-c 整段跳过，没人提示 | SKILL.md:64、verify-mech.mjs:748–751 |
| 登记表的 `ignored` | `loadRegistry` 读；`resolveCoverage` 判"理由非空"，并对不是候选的 ignored 出 WARN | termbase.mjs:549、:638 |
| verify-mech 的 CLI | 登记表只在传了 `--keep-list` 时读，且用 `loadKeepList`（`ignored` 被丢掉） | verify-mech.mjs:731 |
| 终检怎么报机械校验的 FAIL | `verify()` 的全部 FAIL 合成一条 `push(chunk, "verify", "…（K 项）：[check] message…")`，只列前 3 条；半径只有两档——scoped 写"回退 Step 6/7 + 接缝复查 + pm-review 重生成"，global 写"全局作废重走" | final-gate.mjs:369–371、:669、:679 |
| 机械打回的计数 | CLI 只要 FAIL 就写 `reject` 事件；status 数"自上次 verify-pass 后的 reject 数"，>2 即挂起 | verify-mech.mjs:657、status.mjs:276–281、:608 |
| status 的动词清空名单 | `retranslate` 删译文、裁定台账、报告；`restart` 清 chunks / translated-chunks / adjudications / reviews / staging / handoff——都不动 `termbase/` | status.mjs:1086、:1105 |
| 产物指纹 | 只收 original / manifest / 译文 / 审校 / pending / events，不收术语表 | status.mjs:477–489 |
| 审校包预算 | handoff 投影按写死的 1,400B 估；附件预算 ≤3,800B；包 ≤40,000B（夹具口径 31,785B） | scripts/test/unit/sizes.test.mjs:162 |

批 A 留下的可直接复用：`termbase/` 目录与 draft 导入边界的"受"类（D9、TA12）、`loadRegistry`、S2 的表头结构化识别、`annoKey`。

## 2. 取证（measure-b.mjs，只读）

5 个已交付运行（State-of-AI 13 chunk、AI-Native-SDLC 5、weight-space 5、code-review 4、commerce-agents 3）+ 夹具 `many-01.md`。只 import 纯函数或读文件，不在运行目录里跑 CLI；跑前跑后 refined-stock 的 `git status --porcelain` 都是空。§2.1、§2.2 的数字三位评审各自用独立写法重算过，逐格一致。

### 2.1 [D] 义项列的使用与投影体积

把非空 Context 渲成条目下的一行 `# 语境：…`（截断上限 L 字符）后的投影体积：

| 运行 | glossary 条目 | 有 Context | 进了投影的有义项条目 | 投影 现均值 / 峰值（B） | L=80 均值 / 峰值（B） | L=120 均值 / 峰值（B） |
|---|---|---|---|---|---|---|
| AI-Native-SDLC-playbook-r2 | 195 | 98 | 95 | 1,905 / 2,310 | 3,242 / 3,824 | 3,242 / 3,824 |
| State-of-AI-Report-2026 | 202 | 189 | 186 | 900 / 1,380 | 2,559 / 4,189 | 2,574 / 4,216 |
| commerce-agents-anatomy | 133 | 75 | 68 | 1,868 / 2,064 | 3,722 / 4,069 | 3,836 / 4,183 |
| how-the-claude-code-team-does-code-review | 77 | 56 | 55 | 1,133 / 1,364 | 2,731 / 3,140 | 2,841 / 3,254 |
| weight-space-programming | 114 | 0 | 0 | 820 / 1,521 | 820 / 1,521 | 820 / 1,521 |

读法：

- 30 件投影合计：现均值 1,182B、峰值 2,310B；带义项后 L=40 均值 2,452B、L=120 均值 2,555B、峰值 4,216B。进投影的条目共 1,199 条次，其中带义项的 774 条次。
- 截断上限管的是极端长条，不是体积：774 条次里超过 40 字符的 108 条、超过 80 的 11 条、超过 120 的 3 条，而 L 从 40 提到 120 均值只多 104B。体积来自条数（平均每件投影 26 条带义项）。
- Context 多数是"给译者的限定"：`token` → "AI 义（token spending 词元消费）；认证义（gateway token）译'令牌'"；`agent` → "AI 义；proxy 义'代理'、人类代表'代理人'另译"。约 19 条（4.5%）是来源与维护备注（"chunk 04 译者自荐，主 agent 裁定收录"）——它们也会原样下发，所以写法指引要明说"不写来源与维护备注"（S22）。
- code-review 术语表 :86 有一行五格（多个条目挤进一行）——既有数据瑕疵；S14 只取第三格，登记为已知局限。

### 2.2 [E] 表外术语的规模

| 运行 | 括注处数 | 不同英文 | 表外 | 表外且原文见于 ≥2 chunk | 粗筛报出 |
|---|---|---|---|---|---|
| AI-Native-SDLC-playbook-r2 | 9 | 9 | 5 | 0 | 0 |
| State-of-AI-Report-2026 | 63 | 62 | 43 | 4 | 3 |
| commerce-agents-anatomy | 13 | 13 | 5 | 0 | 0 |
| how-the-claude-code-team-does-code-review | 5 | 5 | 4 | 0 | 0 |
| weight-space-programming | 60 | 37 | 31 | 12 | 2 |
| 合计 | 150 | 126 | **88** | 16 | 5 |

读法：

- 表外占七成，而且 88 是**下界**：只数了裁定"保留"后留下 `中文（English）` 形态的括注——裁定删掉括注的自定译法、半角括号、括注前不足两个汉字的（整句括注、`Recursive Language Models（RLM）` 这类）都没计。
- 88 个词在 ignored 与 scoped 里的各 0 个，数字没有因漏算登记而虚高。
- 粗筛报出的 5 条逐条看过，都不是术语不一致：3 条是量法噪声（`actor`、`gigafactory`、`pass`——中文取到了括注前的短语片段），2 条是随语境的写法（`AI control` 在 c01 是"AI 控制权之战"，`Read` 在 c05 是留在英文表格里的 read & write）。**但这不能用来论证"多译不多"**：已交付稿是 Step 8 统稿与 Step 9 冷读修过之后的产物，量不出修之前的多译率。所以 v0 里"一词多译清单价值低"的那条建议撤回，改成机械判定（S18）。

### 2.3 [F] T3 观测的线索

v0 这里的数字有两处错，已订正：线索词要求前置 be 动词，漏掉了同位式定义句；"整词等于 T1 候选"写成 0，实为 1。现在的量法：线索词 called / known as / termed / referred to as / dubbed / defined as / we call / by X we mean / refers to / the term / so-called / coined / in this report … refers，不要求前置 be 动词；噪声大的 named 与 means / denotes 不算定义句线索（means 另行过滤）。

- **定义句线索句**：5 篇共 12 句（State-of-AI 7、weight-space 3、commerce 1、code-review 1、AI-Native-SDLC 0）。逐条看 6 句是真定义——"a process called distillation"、"This is often called a System 2 / System 1 architecture"、"surface molecules called MHC"、"The tool, called the Jacobian lens"、"We define a commerce agent as …"、"We call this **Weight-Space Programming**"；其余是 "METR called none of the results robust"、"investors called the end of seat-based pricing" 这类普通用法。
- 6 个被界定的词里 5 个已登记（glossary 或 keep-list）；没登记的 `System 2 / System 1` **正是小写佐证看不到的一类**——HANDOFF §0.5 记着它是被淘汰的真空档，术语表里只作为 `planner`、`motor policy` 两行的义项出现。线索对这一类有召回，但 5 篇约 400KB 只抓到 1 个。
- 18 个标定真空档：没有被真定义句界定的（线索句里命中 3 处——GPT-5、SaaS、Python——都不是定义句）；落在引号 / 粗体 / 斜体 / 行内代码里的 1 个（`Python`，粗体）。
- **标记的词**：5 篇 259 个不同写法，整词等于 T1 候选的 1 个（`Python`）；既不是候选也不含登记词的 171 个，样例是 SVG 路径（`M11 34.5 L11 671.5`）、标题碎片（`while its observations and`）、配置项名（`permissions.deny`）、引用的短语（`the first hotel`）。
- 夹具里小写佐证的代价所指的那三个词：`Memory` 原文 5 处，定义句 0、标记 4（都在行内代码里）；`Session` 17 处，线索句 2（都不是定义）、标记 30（多为行内代码）；`Tier` 14 处，定义句 0、标记 0。
- 结论：机械清单的产出是每篇 0–7 句、一半是噪声、5 篇抓到 1 个目标类正例——不值得为它加代码（Step 8 ⑧ 的先例：2.3% 真阳性，不接入）。把线索词写进 Step 2 评审的检查项，评审 subagent grep 一下、读那几句，比机械清单准。

### 2.4 带义项后审校单元包离 40KB 还有多少

按"译文 + 原文 + 风格卡投影 + 投影 + brief 400B"估（用真实译文、原文与风格卡投影；staging 单元比译文略大）：

- 30 件里最大的约 37.8KB（State-of-AI c01：16,229 + 15,208 + 1,780 + 4,216 + 400），带义项前是 35.0KB；超 40,000B 的 0 件，超 36,000B（余量不足 10%）的 6 件。
- 读法：5 个运行都装得下，但处在 8–15KB 带上沿的 chunk 余量已经很薄；术语表更大的文档会撞 40KB，出口是"首审切半送审"。§8 第 2 条的"接受"要带上这个代价。

## 3. 设计

> **定稿说明（2026-12-15）**：用户"按建议来"，§8 五条全部按建议裁定（HANDOFF.md §1.7 #13–#17）。本节的 S14–S22 已逐字并入 HANDOFF.md §3，**以那里为准**；本节是评审过的原文，留作对照，不再修改。§4–§7 的草案已被 HANDOFF 的 §4.2（卡面写全）、§5–§9 取代。

原则不变（plan-v1 §3）：机械给分母、做聚合、判字面；语义判断归 subagent；主上下文 O(1)；只对确定性结论设硬判。规格编号接着 HANDOFF 的 S1–S13 往下排，定稿后并入其 §3。

落点：纯函数都进 `scripts/termbase.mjs`（依赖纪律同 S1：只用 node 内建与 `./cli-guard.mjs`）；handoff / verify-mech / status / final-gate 只 import。**不加新脚本、不加 CLI 动词、不升 schema 版本、不回填已交付目录。**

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
  - **投影三条**（记录里没有 `projectionSha` 这个键——升级前的旧记录——一律不判）：
    1. `projectionSha` 为 null（这次校验没带投影）→ 一条汇总：`chunk 01、02 的机械校验没带投影（R8-c 未执行）——带 --projection 重跑`。这是把既有的缺口摆到明处，不是新判定。
    2. 落盘投影头的 glossary sha 不等于现行 sha（任一有译文的 chunk）→ 一条：`术语表已变更，投影未重生成——重跑 handoff.mjs`。
    3. 有译文的 chunk，`sha12(projectionBody(落盘投影))` 不等于记录的 `projectionSha` → **阶段回到 `verify`**（只在阶段已过 verify 时；residue 不被覆盖；位置同 status.mjs:585 括注重复的先例）+ 一条：`chunk 03 的投影在它校验之后变了（术语表变更）——复检 verify-mech（带 --projection）`。落盘投影缺失 → 只提示"缺落盘投影——重跑 handoff.mjs"，不回退。
  - 为什么回退阶段（v0 与 plan-v1 写的都是"只提示"）：术语表一改，别的 chunk 的校验记录就不再代表当前判定——这和括注重复（D5：违规方回 `adjudicate`，"只提示不拦截会拖到终检才暴露"）是同一类事。回退的代价只是一次 verify-mech；不回退的代价是带着旧表走完审校、统稿、冷读、pm-review，终检才报 term-fidelity。精确到"投影正文变了的 chunk"是为了不让每次归并回传都把全部 chunk 打回去。
- `fingerprint()` 加 `glossary:${sha}` 与 `returns:${摘要}`（全部回传件按文件名排序后的内容摘要）。D10 的前提是"台账变更总伴随译文变更"，对术语表不成立——不进指纹的话，只改了术语表之后 status.md 的视图已陈旧（阶段回了 verify）而指纹不变。
- 不改队列与动作文案：阶段回 verify 后队列自然给出 verify-mech 的动作。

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

## 4. 卡片划分（草案）

卡面（描述 / 约束 / 产出 / 评估标准 / 评估方法 / 依赖 / 最大轮次）在裁定之后写全，并入 HANDOFF.md §4。一张卡一个实现 subagent，串行；每张完成并通过自身验收后提交一笔（D15）。

| 卡 | 做什么 | 规格 | 判据 | 主要文件 |
|---|---|---|---|---|
| TC-B-01 | termbase 地基：义项读取、回传解析、归并判定、`projectionBody`、`findGlossaryFile`、coverage 的 `returned` | S14、S17、S18 | TB1–TB3 | termbase.mjs、termbase.test.mjs |
| TC-B-02 | 投影带义项；终检重推导同步；审校包预算改实数 | S15、S16 | TB4、TB9 | handoff.mjs、final-gate.mjs、handoff.test.mjs、final-gate.test.mjs、sizes.test.mjs |
| TC-B-03 | 机械校验：回传两项检查、CLI 自动读、记录带 `projectionSha`、投影过期 WARN、登记类不写 reject | S19 | TB5、TB6 | verify-mech.mjs、verify-mech.test.mjs |
| TC-B-04 | status：回传聚合、投影三条、指纹、两个动词清回传件 | S20 | TB7 | status.mjs、status.test.mjs |
| TC-B-05 | 终检：同参重跑、登记类逐条拆开、登记类半径文案 | S21 | TB8 | final-gate.mjs、final-gate.test.mjs |
| TC-B-06 | 文档与登记 | S22 | TB10 | SKILL.md、四份 references、test/README.md |
| TC-B-07 | 收尾：完整 run.sh、基线对账、WORKLOG 条目、HANDOFF 刷新；之后另开会话做独立评估 | — | TB10 | docs |

顺序：01 → 02 → 03 → 04 → 05 → 06 → 07。依赖：02、03、04 只依赖 01；05 依赖 03（`verify()` 的入参）。基线 = `5316ad0` 的 346/346，逐文件数在 HANDOFF §0.1。

每张实现卡的验收都含一步**真实运行只读实跑**（纯函数、不在运行目录里跑 CLI）：含义项的投影体积与 §2.1 的数字对得上；没有回传件的 5 个运行上 `resolveReturns` 为空、不出新 ⚠；旧记录没有 `projectionSha`、不出投影三条的 ⚠。

## 5. 判据（草案；定稿后登记进 scripts/test/README.md）

评审 QA 位逐条给出了"能区分正确实现与错误实现的最小输入"，已并进下表。

| # | 判据 | 防什么 | 钉死用例（前缀） |
|---|---|---|---|
| TB1 | 义项读取：有 Context 的行取到；`[KEEP]` 行、表头、无 Context 的行、第三格只有空白的行不取；只取第三格（多出的格丢）；无尾竖线的三列行不取义项；键与 `parseGlossary` 的 `en` 逐字相同；`parseGlossary` 的返回形状与结果不变（TA1 原用例不动） | 给 `parseGlossary` 加字段，涟及二十多条既有断言 | termbase.test "TB1-" |
| TB2 | 回传解析：`English :: 译法` 解析；`#`（含缩进）与空行忽略；取第一个 `::`；`zh` 里的 `|` 不拆别名；缺 `::`、一侧为空进 `bad`（trim 后照录）；同文件重复键照收；null → 空台账 | 坏行被静默吞掉，自定译法无声丢失 | termbase.test "TB2-" |
| TB3 | 归并判定：`stale` / `unmerged` / `conflict` 三种结果各有正反例；单向归并（表里 `Agents` 不归并回传 `agent`）；规则 ① ② ③ 各有"只在这一处"的用例；`zh` 不在译文里优先判 `stale`；null 入参不抛；`returned` 的元素是英文小写（不经 `annoKey`），回传 `Agents` 不让 ignored `agent` 免报；coverage 动词 CLI 也传 returns | 空理由绕过；入表后别的 chunk 译法不同却一字不报；回传走 ignored 被 coverage 反复报 | termbase.test "TB3-" |
| TB4 | 投影义项行：条目下一行 `# 语境：`（位置钉死，不是文件末尾汇总）；不传 `contexts` 时与旧版逐字节相同；折叠空白先于截断、超 120 截断加 `…`；**`runHandoff` 落盘的文件里有义项的条目下一行恰是 `# 语境：c`、没义项的条目后没有**（既有断言全是 `includes()`，钉不住"忘了传 contexts"）；**真 `runHandoff` 生成的投影跑终检 → 无"投影不一致"WARN，换成旧格式投影 → 有**；`parseProjection` 忽略义项行 | 无义项的条目字节变了；实现者忘了在 `runHandoff` 或终检传 `contexts` 而测试全绿 | handoff.test、final-gate.test "TB4-" |
| TB5 | 机械校验的回传检查：`returns` 缺省与空台账都零检查（INHERITED 对照夹具不触发）；三种 `why` 各一条 FAIL，文案与 `detail` 钉死；先 `return-format` 后 `return-merged`；旧形态 keepList（没有 `ignored` / `scoped` 键）与 null glossary 不抛；只有登记类 FAIL 时不写 `reject` 事件（对照：混有译文类 FAIL 照写） | 自定译法没有着落就放行；新检查把 fork 对照用例带红；登记问题白占打回额度 | verify-mech.test "TB5-" |
| TB6 | CLI 与记录：自动读回传件 / 术语表 / 登记表（`--keep-list` 显式优先；没传时回传检查用自动读到的）；记录的 `projectionSha` 等于 `sha12(projectionBody(projection))`，不带投影与非 handoff 格式的头都为 null 且不抛；锚行变、正文不变 → `projectionSha` 不变；投影头 sha 等于 `sha12(术语表文本)` → 无 WARN，术语表改一字 → WARN 而 `passed` 不变 | 漏传 `--keep-list` 时成批假 FAIL；拿重渲染文本算 sha，WARN 永远清不掉；术语表一改全部 chunk 都被当成变了 | verify-mech.test "TB6-" |
| TB7 | status：未归并 → ⚠ 汇总行与 `--json` 的 `returns`（含 `bad` 与不合规文件）；与表不一致、不在译文里、坏行、不合规文件 → 各有 ⚠；`projectionSha` 为 null → 一条"没带投影"⚠；投影未重生成 → ⚠；投影正文变了 → 阶段回 `verify`（在本来是 done 的夹具上断言）而 residue 不被覆盖；旧记录（无该键）与没有术语表的目录 → 没有新增 ⚠；keep-list JSON 损坏不崩；指纹含术语表 sha 与回传摘要；`retranslate` / `restart` 清掉回传件 | 主 agent 到终检才知道有回传没归并；术语表改了阶段不动；`null` 被当成"已变更"常驻 ⚠ | status.test "TB7-" |
| TB8 | 终检：与 Step 5 同参——未归并、坏行按违规 chunk FAIL，`{ scope, check }` 字面是 `return-merged` / `return-format`，4 条以上逐条列出不截断；只有登记类 FAIL 时摘要 / 菜单写"登记类：…不作废译文、不重审"，混有其它 FAIL 时照旧（既有文案用例不动）；2.5 段传 returns（回传词在 ignored 里时不报"ignored 非候选"）；回传件缺失按空台账、不抛 | 台账互相矛盾仍交付；处置者按摘要白走一轮 Step 6/7；`term-coverage` 的摘要与 message 打架（HANDOFF §10 #19） | final-gate.test "TB8-" |
| TB9 | 审校包预算：投影预算常量 4,300、附件预算 ≤6,700、包 ≤40,000（夹具口径，估数） | 预算估数与真实投影脱节（plan-v1 §10 第 3 条） | sizes.test 档 3b |
| TB10 | 基线与字节门：run.sh 串行全绿；346 只增不减；SKILL.md ≤20,000B；references 单件 ≤6,000B；判据登记 | 回归；字节门失守 | sizes.test / 运行时计数 |

## 6. 基线影响（既有断言或夹具被改变，而不是新增）

| 位置 | 变化 | 处置 |
|---|---|---|
| sizes.test.mjs:162–163 | 预算常量 1,400 → 4,300、附件上限 3,800 → 6,700 | 断言值随预算改实数；包上限 40,000 不动 |
| handoff.test.mjs:175 的 `runHandoff` 夹具 | 术语表两条都带 Context（"c"），落盘投影多出 `# 语境：c` | **既有断言不会红**（都是 `includes()` 与幂等比较）——QA 位在副本上模拟"只改 `renderProjection`、`runHandoff` 忘传"仍 14/14 全绿；靠 TB4 的新增断言钉 |
| final-gate.test.mjs:216 的夹具术语表 | 带 Context（`语境`），该夹具没有落盘投影 | 无影响（登记备查） |
| verify-mech.test.mjs:450–459（CLI `--projection` 夹具） | 投影头是 `# 投影`，不是 handoff 格式 | 记录的 `projectionSha` 为 null、不抛（TB6 钉） |
| verify-mech.mjs:731（CLI 读登记表） | `loadKeepList` → `loadRegistry` | 既有检查的输入不变（四键逐式相同） |
| verify-results.json 的记录 | 多一个字段 `projectionSha` | 既有断言逐字段取值，不深比较整条记录 |
| status 的 `fingerprint()` | 多两段（术语表 sha、回传摘要） | status.md 头部的指纹行变长；若有用例钉了字面值，跟随更新（先跑，红了登记） |
| SKILL.md Step 3 / 4 / 6 标题 | 去掉"串行" | 对齐并发纪律（用户 2026-10-28 指令） |
| verify-mech.test.mjs:58–70（INHERITED） | `verify()` 新增两项检查 | 夹具没有回传件 → 不触发；对照断言一行不改 |
| status.test.mjs 的既有夹具 | `scanWorkdir` 多读几类文件 | 夹具没有术语表、回传件，记录没有 `projectionSha` 键 → 无新增 ⚠（QA 位实跑 58/58） |

## 7. 约束

- **SKILL.md**：现 19,972B，离硬门 28B。工程师位按它自己的改写稿量过：§3 S22 的六处改动净增约 +106B（v0 估 +81B 偏乐观）→ 超门约 78B。TC-B-06 要腾出至少 100B，按 120B 备（目标 ≤19,980B）。可压且只动措辞的：Directory 行 terms.md 的括注（105 → 约 60B）、test/ 括注里的"，不计入运行时封闭集"（约 27B）、"（夹具钉死 test/README）"（30B）、"原文 sha 变更 → "（22B）；压缩按三层规则保留 goal-why。
- **translate-prompt.md** 5,515B（余 485B）：三处改动（含"每次都写"）估计 +200B，够用。
- **terminology.md** 5,483B（余 517B）：两节只写规则、检查名与局限（译者侧的格式在 translate-prompt.md），约 400B，加上两句订正约 60B——贴着上限，先压 §3、§5 的措辞。
- **analysis.md** 1,769B：余量充足。
- 封闭集不变：没有新文件进 references 与 scripts。
- 低内存：实现与评估分会话；测试一次一个文件。
- 不做向后兼容，不回填已交付目录；版本号与 tag 在批 B 收官时由用户定（D12）。

## 8. 待裁定（2026-12-15 已裁定：五条全部按建议）

> 用户 2026-12-15 回"按建议来"，下表五条的"建议"一栏就是裁定，记录在 HANDOFF.md §1.7（#13–#17）。表留作当时的议题与理由。

| # | 事项 | 建议 | 为什么 |
|---|---|---|---|
| 1 | T3 观测做不做（plan-v1 把它列在批 B） | **不做机械观测**；把线索词写进 Step 2 评审 subagent 的一条检查（analysis.md 一句：grep called / known as / termed / defined as / we call / refers to，看被界定的词有没有入表） | §2.3：5 篇 12 句线索句、6 句真定义，只有 1 个词没登记——机械清单产出小、一半是噪声。那 1 个（System 2 / System 1）正是小写佐证看不到的一类，评审读那几句就抓得到；T5′ 落地后译者回传也是这一类的信号 |
| 2 | 审校包附件预算 3,800B → 6,700B | **接受** | 投影带义项后峰值 4,216B。40KB 的包上限不动；§2.4 估的 30 件里最大约 37.8KB、6 件余量不足 10%，更大的表会走"首审切半"——这是代价。换来的是译者与审校者看得到义项 |
| 3 | 两处早拦（plan-v1 写的是"终检硬判"与"出 WARN 不回退阶段"） | **都往前拦**：① 回传没着落、与表不一致、不在译文里 → Step 5 机械校验就 FAIL；② 术语表变更后投影正文变了的 chunk → status 把阶段回到 `verify` | 同 D5：只放终检是最贵的暴露点。①的处置只是补登记或改台账，不动译文；早报才能让同批并行的后一个 chunk 用上新表。②不回退的话，chunk 会带着旧表走完审校、统稿、冷读、pm-review，终检才报 term-fidelity；回退的代价只是一次 verify-mech |
| 4 | 回传的终态与"跨 chunk 一词多译"（新） | **`ignored` 仍是回传的终态**（plan-v1 的设计）；**入表之后，别的 chunk 回传的译法与表不一致 → 直接 FAIL**，不另出清单；归 `ignored` 的键不再比多译 | 普通词组（"state-of-the-art"）入表会让 R8-c 过度约束，ignored 是它们的正当去处。v0"只列未归并的多译清单"的建议撤回：入表即清，等于对"两个 chunk 各译各的"一字不报。归 ignored 不比多译，是主 agent 的显式决定，理由写在 ignored 里 |
| 5 | 登记类失败的半径文案（新） | **加第三档**：终检摘要 / pending 菜单 / REPORT 在"只有登记类检查 FAIL"时写"补登记后重跑终检（回传类先重跑 Step 5）——不作废译文、不重审" | 今天只有 scoped / global 两档，登记类会被写成"回退 Step 6/7 + 接缝复查 + pm-review 重生成"，照做等于白走一轮。HANDOFF §10 #19 把它定性为产品口径，一直没定；现在有两个登记类检查，一次定掉 |

版本号与 tag 不在这里问：批 B 收官时按 D12 另问。

## 9. 相对 plan-v1 的改动与新增决定

| plan-v1 怎么写 | 本稿 | 性质 |
|---|---|---|
| T3 观测（线索词 + 标记的词，只出清单 + WARN） | 不做，改评审的一条检查 | 范围变更，待裁定（§8 第 1 条） |
| 未归并"终检硬判清零"；术语表变更"出 WARN，不回退阶段" | 两处都往前拦 | 待裁定（§8 第 3 条） |
| 投影体积与审校包预算"按实数夹具重测" | 4,300 / 6,700，包上限不动 | 待裁定（§8 第 2 条） |
| 脚本聚合两张清单：未归并、跨 chunk 一词多译 | 第二张清单取消，改为与表不一致的 FAIL | 待裁定（§8 第 4 条） |
| verify-results 记录加 `glossarySha` | 改为 `projectionSha`（投影正文的摘要） | **D19**（见下） |
| （没写） | `ignored` 的词来自回传时，coverage 不报"ignored 非候选" | 新增 |
| （没写） | 登记类半径文案 | 待裁定（§8 第 5 条） |
| （没写） | Step 3 / 4 / 6 标题去"串行"；轻命令与 unify.md 如实写没有替换脚本 | 订正过期表述 |
| 不再逐条确认投影条目（与 R8-c 重复） | 现行提示里没有这条要求，无需改动 | 无 |

批 B 相对 HANDOFF §2 的新增决定（2026-12-15 已并入 HANDOFF §2）：

| # | 决定 | 理由 |
|---|---|---|
| D16 | `fingerprint()` 加术语表 sha 与回传件摘要——D10 的例外 | D10 的前提"台账变更总伴随译文变更"对术语表不成立；不进指纹，只改术语表后 status.md 的视图已陈旧而指纹不变 |
| D17 | 登记类 FAIL（只有 `return-merged` / `return-format`）不写 `reject` 事件 | `reject` 数的是译文被打回的次数；回传在归并前必 FAIL 一次，占额度没有意义 |
| D18 | 回传检查用的登记表自动读（给了 `--keep-list` 则优先）；既有 keep-list 检查的输入不变 | SKILL.md Step 5 的调用行没有 `--keep-list`；不自动读，keep-list 与 ignored 里已登记的回传会被成批误报 |
| D19 | 记录新增 `projectionSha` = 投影正文（去掉锚行）的摘要，不是 `glossarySha` | status 要判的是"这个 chunk 的投影在校验之后变没变"；术语表的 sha 一改全部 chunk 的投影文件都变，分不出谁真受影响 |
| D20 | 回传件每次翻译都写（覆盖）；`retranslate` / `restart` 清掉它 | 不写的话重翻后旧台账滞留，对已不存在的译法报 FAIL |

## 10. 评审记录（2026-12-15，三角色并行、互不知晓）

被评审对象是 v0。三个评审 subagent 各自拿到同一份草案与同一组材料（skill 源码、5 个已交付运行、取证脚本），互不通信；skill 目录与 refined-stock 全程只读。三份报告全文在 `/tmp/tcb-review/`（易失）；进实现的发现都已落到 §3–§7，这里只留取舍。

| 角色 | 只关心 | 判定 | 主要发现 |
|---|---|---|---|
| 架构 | 设计是否对、是否够小、是否与既有架构自洽 | 有条件通过 | 归并只看英文不看译法，"跨 chunk 多译"会被静默吞掉；终检经 `verify()` 复判时 check 名、截断、半径文案三处与草案不符；术语表变更只提示不回退与 D5 自相矛盾；`null` 的处置没写 |
| 工程师 | 能否照草案落地、风险在哪 | 有条件通过 | §1 的代码事实全部属实、新函数不成环；`glossarySha: null` 会常驻 ⚠；另十几处规格含糊（WARN 的落点、选文件规则、登记表不自动读、回传件不随重翻清掉、字节估算偏乐观） |
| QA | 判据可否证伪、会否放过坏实现、基线与证据 | 有条件通过 | 数字独立重算逐格一致、没有写反方向的判据；S19 / S20 三处规格缺口；TB4 对 `runHandoff` 的钉法是假安全感（既有断言全是 `includes()`）；必补用例 25 条 |

三位独立复核的共同结论：§2.1、§2.2 的数字逐格一致；§1 的行号与行为属实；取证脚本的只读纪律守住。

**主会话的复核**（对三份报告里进实现的事实）：final-gate.mjs:369–371（合成一条、只列前 3）、:669 / :679（两档半径文案）、:411（merged 归因只认 `verify` / `completeness`）、status.mjs:276–281（reject 计数）、:1086 / :1105（动词清空名单）逐处读过，属实。[F] 的线索词按 QA 位与工程师位的意见放宽后重新量过（§2.3 已改写）；审校包最坏情况架构位没核到（它的探针写错了括号），主会话补量在 §2.4。

**逐条取舍**（编号为各角色报告里的编号；未列的 minor 一并采纳）：

| 发现 | 取舍 |
|---|---|
| 架构 M1（归并不比译法、variants 只看未归并、ignored 是终态） | 部分采纳：新增 `conflict`（与表不一致 → FAIL）与 `stale`（不在译文里 → FAIL），取消 variants 清单，§8 第 4 条重写。**不采纳**"ignored 对回传不算归并"——普通词组入表会让 R8-c 过度约束，ignored 是它们的正当去处；改为在 §8 明确请用户裁定 |
| 架构 M2、QA m4（终检的 check 名、截断、半径文案） | 采纳：终检把登记类逐条拆开按原 check 名 push；半径加第三档，进 §8 第 5 条 |
| 架构 M3（术语表变更不回退与 D5 矛盾） | 采纳，并做成精确版：投影正文变了的 chunk 才回 `verify`（D19） |
| 架构 M4、工程师 M1、QA M1（`null` 的语义） | 采纳：记录改用 `projectionSha`，三种态写死（缺键不判 / null 提示没带投影 / 比正文） |
| 架构 m2、工程师 m14、QA m11（指纹） | 采纳：加术语表 sha 与回传摘要（D16），理由改写 |
| 架构 m7、工程师 m3（登记类 FAIL 占打回计数） | 采纳：不写 `reject` 事件（D17） |
| 架构 m3、工程师 m4（回传件的生命周期） | 采纳：每次都写、两个动词清空（D20）、不在译文里判 FAIL |
| QA M2、工程师 m1（过期 WARN 的 sha 来源与落点） | 采纳：放 CLI 层，sha 同 handoff.mjs:182；头解析不到就不比 |
| QA M3、架构 m11（登记表不自动读） | 采纳（D18） |
| QA M4（TB4 假安全感） | 采纳：两条真断言写进 TB4；§6 那一行改写 |
| QA m2、工程师 m10（线索词太窄）与 m9 / QA m1（"0 个"实为 1） | 采纳：取证脚本的线索词与过滤改掉重跑，§2.3 改写；T3 的结论不变，理由换成重量的数字 |
| QA m3（88 是下界）、架构位"既有链路没走通"与"T5′ 是 G6 那一类的探测器" | 采纳：写进 §0、§2.2、§8 第 1 条 |
| 架构 m6、工程师 m12、QA m8（4,300 是峰值不是上界；TB9 钉常量） | 采纳措辞与代价披露（§2.4、S16）；TB9 仍钉常量——夹具没有术语表，实算没有意义 |
| 工程师 m11（字节估算偏乐观） | 采纳：按 120B 备；可压处照列。"（用户 2026-10-28 指令）"这处出处标注不动 |
| 工程师 m5、QA m5、架构 m5（S14 的边界与 `\|`） | 采纳：边界钉进 S14；`|` 换 `／` 的规则删掉（第三格里到不了 `\|`） |
| 工程师 m6、QA m7（回传件命名与 NN 来源） | 采纳：文件名合规校验、NN 取自译文名 |
| 工程师 m2（选术语表文件的规则） | 采纳：新调用点共用 `findGlossaryFile`；termbase CLI 的 `<title>` 取法是既有出入（HANDOFF §1.2 #13），不在本批动 |
| 工程师 m7、架构 m10、QA（coverage 的 CLI 路径） | 采纳：`coverage` 动词也读回传件 |
| 架构 m1（FAIL 文案对"已登记、译法不同"给错选项） | 采纳：三种 `why` 各自的文案 |
| 架构 m8（两条信号重复） | 采纳说明、不改设计：过期 WARN 留在 CLI 层作早提示，status 负责拦 |
| 架构 m4、工程师 m14（漏列的同步点：terminology.md、README 档 3、unify.md） | 采纳：S22 补齐 |
| QA 的必补用例 | 并入 §5 |
