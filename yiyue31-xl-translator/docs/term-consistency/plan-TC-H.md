# 批 H 计划——批 G 评估带出的收口 + R23 的触发口径

> **v0 草案（2027-01-02；待三角色评审）**。用户 2027-01-02 对"下一批等你说要规划再开始"回"规划，评审"。
> 开工基线：tag `yiyue31-xl-translator/v0.9.0` → `6176385`，run.sh 607 / 607。取证对象：五个已交付运行（只读；refined-stock 自 2026-12-10 起没有新提交，还是这五个）。
> 做法照批 D / E / F / G：先量再定（§1–§2）→ 计划 v0 → 三角色评审 → v1 → 用户裁定 → 立卡。交接、规格与卡最终都进 `HANDOFF.md`。

## 0 结论

- 候选 15 条。**建议做 3 张卡（小批）**：冻结窗的单元身份与硬门出口（TC-H-01）、R23 的触发口径（TC-H-02）、pm-review 解析的收口（TC-H-03）。
- **不做 7 条**（已有处置、设计如此或没有新候选），另有 2 条建议销账（D47、D50）、1 处过时的登记随规划 v0 订正；**要用户定 5 件**（§7 的 D46–D50）。
- 主卡 TC-H-02 有真实运行的事故作依据：wsp 那次精选表被 R23 的子串搜索命中五条 demo 动词条目，每个带按钮的 chunk 都被要求凭空括注，最后删条目、补台账才过（§2 的 [C′]）。候选口径在现行 5 张表上零差别（84 对触发一对不少），在 wsp 补回五条之后去掉 8 对伪命中里的 7 对。
- 核出一处评估登记不实：backlog #51（冻结窗里的探针单元永远算新单元）**走不到**——全局阶段的队列在探针注入之前就返回了（§2 的 [C]）。建议销账，不立卡。
- `SKILL.md` 不动（19,944B，离硬门 56B）。

## 1 候选与去向

| # | 来源 | 候选 | 取证（五个已交付运行，只读） | 去向 |
|---|---|---|---|---|
| 1 | 批 G 整批评估观察 1；backlog #50 | TC-G-01 的单元身份 (nn, dim, sec, sha) 只有 sha 一分被用例钉住 | [A]：评估者留下的三份变异拷贝（去掉 dim / sec / nn）今天重跑 `status.test.mjs`，131 / 131 全绿 | **做：TC-H-01** |
| 2 | 批 G 规划、架构位评审的观察；backlog #46 | 冻结硬门的那个出口不写 `status.md`、不做 mtime 对账与人话自检（内存守卫的出口 TC-G-03 已补） | [B]：`scripts/status.mjs` :1480–1483 `suspendTxn` 之后直接 return；真实运行走过一次（wsp `events.jsonl` :218） | **做：TC-H-01** |
| 3 | 批 G 整批评估观察 2；backlog #51 | 冻结窗里的探针单元永远算新单元（身份的 sha 对不上） | [C]：走不到——冻结窗的队列里没有探针 | **要用户定（D47）**，建议销账 |
| 4 | 批 D 规划补收（来源 wsp）；backlog #14 | 终检 R23 的触发是子串包含（`orig.includes(p.en)`），左值被更长的标签、别的词、围栏里的文字命中也要求兑现 | [D] [C′]：见 §2 | **做：TC-H-02（D49）** |
| 5 | 来源 wsp；backlog #15 | 文献块没有 KEEP 豁免：围栏外的参考文献行进术语投影、残留英文、括注对账 | 文档那一半已写进 `references/analysis.md`（参考文献原文与译文都围栏）；wsp 那次也是这么处置的（REPORT「双侧围栏化根治」） | **要用户定（D50）**，建议销账 |
| 6 | 批 G 整批评估观察 3；backlog #52 | pm-review 里行首缩进、`@` 后带空格、锚没紧贴编号的选样行不被认成选样行——报 G4「选样缺」而不是 R15「缺锚」 | [E]：五份 pm-review 31 条选样行全是顶格、锚两侧没有空格（0 处） | **做：TC-H-03（做法 D48）** |
| 7 | 批 G 整批评估观察 6 | `parsePmReview` 仍返回 `mergedSha`、`PM_MERGED_SHA_LINE_RE` 住在运行时模块里——只给测试备具用 | [F]：读者只有备具与 `final-gate.test.mjs` :97 一句断言；终检的判定都不读它 | **做：并入 TC-H-03** |
| 8 | 批 G 整批评估观察 4 | 测试备具对已补过锚的文件再跑是 exit 1，不是 exit 0 | D42 定的口径（前提不成立就非零退出），TG2-9 钉着 | 不做 |
| 9 | 批 G 整批评估观察 5 | `missingFenceImports` 的天花板三种（别名只在字符串里、具名导入里夹注释、解构 / 动态 import） | `handoff.mjs` 的真实写法碰不到；改前同一级 | 不做 |
| 10 | 批 G 整批评估观察 7–9 | (a) TC-G-04 的 (a) 是样例级；(b) 备具的前提 ② 管不住交付后手改过的译文；(c) 「按时间戳取上一批」的红名单随写法略有出入 | (a) 卡面已补注；(b) 是 D42 的本意（宁可红一次、让人照规程补读）；(c) 不是缺陷 | 不做 |
| 11 | 规划时核出 | 登记没跟上：backlog #44、#45 已由 TC-G-04 做掉（S48 第 2、3 条），行里没记；HANDOFF §0.4 的三个数过时（`SKILL.md` 19,927B → 19,944B，references 16 件 → 17 件，`terminology.md` 5,996B → 5,903B） | 代码在 `a1f67cb`；`wc -c` 与 `ls` | **随规划 v0 那一笔订正** |
| 12 | backlog #16、#17、#22、#23、#25、#26 | 词典形译名、staging 残留、清单 ③ 与围栏、标签豁免的两种形态、重跑改写产物、`--max-annotations` 改名 | 已有处置（不做 / 设计如此 / 纪律；#17、#26 是用户 2027-01-02 定的） | 不动 |
| 13 | backlog #6、#18 | re-keying 之后的两处 | 五个运行 0 次 re-keying（D45、与 #13 一并考虑） | 不动 |
| 14 | backlog #29、#32、#39 | 标题行括注两侧口径、粗体小标题、G4 去前缀的叠写 | 用户 2026-12-31 已定不动（D38） | 不动 |
| 15 | 五份 REPORT 的「异常与升级记录」 | 新的异常 | 批 G 规划时逐行读过、其余都已有卡；没有新的运行 | 没有新候选 |

## 2 取证

怎么量的：`docs/term-consistency/measure/measure-h.mjs`（只读、确定性、可重跑；只 import `termbase.mjs` 的纯函数与正则常量，不调 `scanWorkdir`；refined-stock 跑前跑后 porcelain 都是 0 行）。脚本第一跑因为 import 路径少写了一级 `../` 没跑起来，改了那一行之后才是下面的数字。[A] 是把评估者留下的三份变异拷贝重跑了一遍（`/tmp/tcg-01/eval/mut-g01-x3`、`x6`、`x7`，易失）；[C′] 的每个出现点另用一条只读探针打过上下文（`/tmp/tch-00/r23ctx.txt`，易失）。

**[D] R23 的触发在现行精选表上**（改前口径 = 原文全文的子串搜索；候选口径 = S50 的三条）：

| 项 | sdlc | com | cct | soai | wsp | 合计 |
|---|---|---|---|---|---|---|
| chunk 数 | 5 | 3 | 4 | 13 | 5 | 30 |
| 精选表条目（左值不含空格的） | 8（0） | 16（0） | 14（0） | 13（0） | 23（4） | 74（4） |
| 改前触发对（chunk × 条目） | 7 | 15 | 13 | 12 | 37 | 84 |
| 候选口径下不再触发的 | 0 | 0 | 0 | 0 | 0 | **0** |

**[C′] wsp 补回当时删掉的五条左值**（只借左值，右值不参与触发；REPORT「异常与升级记录」、`analysis-notes.md` :108 / :211 / :217）：

| 左值 | 改前触发于 chunk | 候选口径少掉的（原因） | 仍触发于 |
|---|---|---|---|
| Read | 1、2、3、4、5 | 2、3（落在「Read full reasoning ▸」里面）；4（盖住之后只剩「Reading」里的非整词命中）；5（落在围栏里的文献标题） | 1（独立的「Read」按钮标签） |
| Fix | 1、4 | 4（「Fixing loops」） | 1（独立的「Fix」） |
| Improve | 1 | — | 1（独立的「Improve」） |
| Reasoning | 1、2、3、4、5 | 5（落在围栏里的文献标题） | 1、2、3、4（独立的「Reasoning」标签） |
| Copy | 2、5 | 2（「Copying heads」） | 5（围栏外紧挨着的一个 `}Copy`——原文页面结构残留） |

合计：改前 52 对（现行表 37 + 补回五条带来的 15）；候选口径少掉 7 对。补回五条带来的 15 对里 7 对是独立的按钮标签（该兑现），8 对是伪命中；候选口径去掉其中 7 对，剩 `}Copy` 那 1 对。

其余几样事实：

- **[A] backlog #50**：三份变异拷贝分别把 `unitKey` 的 dim、sec、nn 去掉，`status.test.mjs` 都是 131 / 131 全绿——身份的另外三分没有用例钉住（代码是对的）。
- **[B] backlog #46**：硬门出口在 `scripts/status.mjs` :1480–1483——`suspendTxn` 之后直接 `return { exitCode: 3, errors }`，不写 `status.md`、不写冷启动卡、不做 mtime 对账与人话自检；内存守卫的出口（:1489–1500）自 TC-G-03 起调 `finishTail`。真实运行走过一次：wsp `events.jsonl` :218（2026-11-05T15:55:05，`suspend`，原因「冻结窗补审轮超限（已 2 轮，硬门 ≤2，S2③）」）。
- **[C] backlog #51**：`buildQueue`（:905–988）在全局阶段的四个出口 :914、:926、:943、:968 都在探针注入（:974–986）之前；冻结窗补审队列（:931–943）只装 `kind: "real"` 的 delta 单元。评估者写的走得到的条件是"冻结窗 + 没有变化节（fq 空）+ 带 `--probe-truth`"——没有变化节时队列是空的，`run()` 的派发段（:1471 的 `queue.q.length`）根本不进。全文件只有 :985 一处把探针放进队列，在 per-chunk 阶段。
- **[E] backlog #52**：五份 pm-review 以「- chunk」起头的行 5 / 3 / 4 / 13 / 6（共 31），行首缩进 0、锚两侧带空格 0。识别选样行的 `PM_SAMPLE_LINE_RE`（`final-gate.mjs` :162）行首不认空白、`@` 必须紧贴编号、锚里不许有空格；已经宽容的写法：`-chunk 03@…`、`- chunk 3@…`、全角冒号、`@sha : 结论`、锚与冒号之间 tab。
- **[F] 评估观察 6**：`parsePmReview` 返回值里的 `mergedSha` 与 `PM_MERGED_SHA_LINE_RE`，读者只有测试备具 `scripts/test/pm-review-anchor.mjs`（:42–44、:60）与 `final-gate.test.mjs` :97 的一句断言。
- **字节**：`references/analysis.md` 5,271B、`references/pm-review.md` 2,775B（单件门 6,000B）；`SKILL.md` 19,944B。

## 3 规格

### S49 冻结窗的单元身份与硬门出口（TC-H-01；`scripts/status.mjs`、`scripts/test/unit/status.test.mjs`）

1. **用例钉住身份的另外三分**（backlog #50）：TG1-3 加三句——同一 sha、换一个 dim（或 sec、nn）的单元算新单元。代码不动：`unitKey` 的四元组本就对，是用例的空档。
2. **硬门出口走收尾尾巴**（backlog #46）：`suspendTxn` 之后重扫一遍（`scanWorkdir` → `deriveState` → `buildQueue`——pending.md 与 suspend 事件都已落盘），再走 `finishTail`（mtime 对账 → 人话自检 → 渲染），写 `status.md` 与 `handoff/cold-start.md`。
   - 退出码仍 3、stderr 那句不变、stdout 仍不打印人话；`--json` 多出 `state`（挂起态的 warnings 同源可见）。
   - 事件面不变：只多 `suspendTxn` 落的那一条 suspend——不追加 dispatch、freeze-round、session-end；不物化 staging。
   - 为什么：这个出口落盘的是"挂起、等用户裁决"，盘上的 `status.md` 却还是挂起之前的样子（写着可以派发的动作指令）。wsp 那次真走到过这里；主 agent 或下一个会话读到的 `status.md` 与 `pending.md` 说的不是一件事，要再跑一次视图才对得上。TC-G-03 之后 `finishTail` 是两条路共用的助手，这里调它是同一个道理。
   - 不设"重扫有 errors"的分支：第一次扫描有 errors 时上面已经 exit 2；两次扫描之间只多了 suspend 事件与 pending.md。
   - 与内存守卫出口的差别（照旧）：守卫出口追加 session-end、不重扫（它的状态没变，只多一条告警）；硬门出口不追加 session-end（挂起不是会话边界——用户裁决后在同一会话里继续）、重扫（状态变了）。
3. **不做 backlog #51**（走不到，§2 [C]）：代码不给探针加特判。

### S50 R23 的触发口径（TC-H-02；`scripts/final-gate.mjs`、`scripts/termbase.mjs`、`scripts/verify-mech.mjs`、`references/analysis.md`）

- 现状：`final-gate.mjs` :671 `const r23 = phrases.filter((p) => orig.includes(p.en));`——在原文 chunk 的全文里做子串搜索。左值 `Read` 被 `Read full reasoning ▸`、`Reading`、围栏里的文献标题命中，都要求这个 chunk 的译文出现「阅读（Read）」。
- 改法：换成导出的纯函数 `r23Triggers(orig, phrases)`。条目 p 在这个 chunk 被触发，当且仅当依次满足——
  1. **触发视图**：原文去掉逐字保留的机械块——两种围栏、行内代码、带 scheme 的 URL、裸域名（可带路径）、markdown 链接定义行；每段换成**一个空格**（与其余剥离视图同一个惯例：空串会把围栏两侧拼出伪相邻）。正则取 `termbase.mjs` 的共用常量（`FENCE_BACKTICK_RE`、`FENCE_TILDE_RE`、`INLINE_CODE_RE`、`URL_RE`、`BARE_URL_RE`），不留第二份；链接定义行那一条现在只写在 `verify-mech.mjs` 的 `stripMechanical` 里（:240），上提成 `termbase.mjs` 的 `LINK_DEF_RE`，`stripMechanical` 改取常量（剥离序与输出不变）。
  2. **盖住**：同一张表里另一条 q（q.en ≠ p.en、q.en 包含 p.en、q.en 出现在触发视图里）的每一处出现，先换成等长的空格。
  3. **整词**：剩下的文本里 p.en 至少有一处出现，两侧都不紧挨字母、数字、下划线（`\p{L}`、`\p{N}`、`_`；大小写照旧敏感）。左值按字面匹配（正则元字符转义）。
- 不动的：G3 的应兑现集（:673）、R23 形态硬判（:683–687）、`special-phrases-form`、6.5 的豁免集——它们读的还是 `r23`。终检的 --help 不动。
- 文档：`references/analysis.md`「精选表」加一条（约 330B）——规则一句、为什么一句（wsp 那次）。
- 局限（写进规格与文档）：① 围栏外的文献行、页面结构残留（wsp chunk 05 围栏外紧挨着的 `}Copy`）照旧触发——前者靠 `analysis.md`「原文工作件的头部与不译的块」的双侧围栏规则；② 复数、时态变体（`Setups`、`Reads`）不触发，要兑现就把左值写成那个形态；③ 把全文通用的词（`Reasoning`）写进精选表治不了——那是写表的事，不是触发口径的事。
- 为什么：精选表管的是"金句逐字兑现"。wsp 那次表里五条 demo 动词的左值被子串搜索命中 15 处，其中 8 处是伪命中——每个带按钮的 chunk 都被要求凭空括注，运行里花了三批处置，最后只能删条目、给各 chunk 台账补行（`analysis-notes.md` :108、:217）。触发口径收紧之后，这类条目留在表里也不会逼人改译文。

### S51 pm-review 解析的收口（TC-H-03；`scripts/final-gate.mjs`、`scripts/test/pm-review-anchor.mjs`、`scripts/test/unit/final-gate.test.mjs`、`references/pm-review.md`）

1. **选样行的识别对空白宽容**（backlog #52；做法见 D48）：`PM_SAMPLE_LINE_RE` 的五个捕获组不变，只放宽三处空白——行首、编号与 `@` 之间、`@` 与冒号之间。写成 `^(\s*-\s*chunk\s+(\d+))\s*(@[^:：]*?)?\s*[:：]\s*(.+)$`。
   - 结果：缩进的选样行被认成选样行；`@` 后带空格、锚里带空格 → 锚不是 12 位十六进制，R15「缺锚或锚格式错」点名那个 chunk（以前整行不认，报 G4「选样缺 chunk NN」）；锚没紧贴编号但锚合法 → 通过。判定（R15 / G4）与文案一行不动。
   - 文档：`references/pm-review.md` §1 加一句（约 110B）——空白不影响识别，写的时候仍照格式顶格写。
   - 为什么：这个格式 v0.9.0 才启用，还没有真实运行用过。报错要指对地方——「选样缺」会让人再去补一行，其实那一行就在文件里。
2. **旧写法的 merged-sha 只由测试备具认**（批 G 评估观察 6）：`final-gate.mjs` 删 `PM_MERGED_SHA_LINE_RE` 与 `parsePmReview` 返回值里的 `mergedSha`；备具自己带那条正则（同 15 行窗口），导出 `oldMergedSha(text)` 供用例与备具的 CLI 段用。`final-gate.test.mjs` :97 那一句改断备具的函数；`scripts/test/README.md` 的 F10 行跟改。
   - 为什么：S46 起终检的任何判定都不读它，留在运行时模块里的唯一理由是给备具用——与"默认不留兼容"相悖，读代码的人会以为终检还认旧写法。备具认旧写法是它的本职（D42 选 A）。

## 4 卡（任务列表）

**TC-H-01 冻结窗的单元身份与硬门出口**（S49）
- 任务产出：`scripts/status.mjs`（硬门出口：重扫 → `finishTail` → 写 `status.md` 与冷启动卡；返回值带 `state`）；`scripts/test/unit/status.test.mjs`（TG1-3 加三句断言；加 TH1-1、TH1-2）；`scripts/test/README.md`（`## TC-H 判据` 的 TH1 行；FR2 行跟一句）；文档与登记（HANDOFF、WORKLOG）。
- 评估标准：
  - (a) 改前必须红：两轮已记之后再点名修一处 → `--verb dispatch` exit 3；夹具把 `verify-results.json` 的 mtime 设到将来 5 分钟。写出的 `status.md` 含「挂起中（pending-user）。菜单：」与那条 ⚠ mtime 对账；`handoff/cold-start.md` 含「挂起：pending-user」；`--json` 的 `state.warnings` 含那条对账 WARN；stderr 没有「人话自检失配」。
  - (b) 与视图一致：硬门退出之后跑一次视图（不带 verb）写出的 `status.md`，与硬门出口写出的那份只差「推导时间」一处。
  - (c) 不变量：退出码 3、stderr 那句、stdout 为空；`pending.md` 在场；事件只多一条 `suspend`（没有 dispatch、freeze-round、session-end）；staging 不物化；既有硬门用例（S2③ 那条、TG1-5）的断言不动、照绿。
  - (d) 变异：出口不写 `status.md` → 恰红 (a)；不重扫（拿挂起前的 inv / state 渲染）→ 恰红 (a) 的「挂起中」与 (b)；尾巴挪到 `suspendTxn` 之前 → 同上；多追加一条 session-end → 恰红 TG1-5 的「只落 suspend 事件」。
  - (e) 身份：去掉 `unitKey` 的 nn / dim / sec 任一项 → 恰红 TG1-3 补的三句里对应的那一句（改前三份变异 131 / 131 全绿）。
  - (f) 五个已交付运行的 `/tmp` 拷贝上 `status` 的人话、`--json`、`status.md`、退出码新旧逐字节相同（新分支只在冻结窗硬门拒绝时走到）。

**TC-H-02 R23 的触发口径**（S50）
- 任务产出：`scripts/termbase.mjs`（`LINK_DEF_RE`）；`scripts/verify-mech.mjs`（改取常量）；`scripts/final-gate.mjs`（`r23Triggers`；:671 换）；`references/analysis.md` 一条；`docs/term-consistency/measure/measure-h.mjs`（[C] [C′] 的原型换成 import 真函数）；`scripts/test/unit/final-gate.test.mjs`；`scripts/test/README.md`（F7 行跟改、TH2 行）；文档与登记。
- 评估标准：
  - (a) 改前必须红（纯函数 `r23Triggers`，样例逐条）：
    - 盖住：表里同时有 `Read` 与 `Read full reasoning ▸`，原文只有后者 → `Read` 不触发；原文另有一处独立的 `Read` → 触发。
    - 整词：`Copy` 只出现在 `Copying` 里、`Fix` 只出现在 `Fixing` 里 → 不触发；`Read-only`、`Read’s`、`“Read”` → 触发；`Reads`、`xRead`、`Read2`、`_Read`、`read` → 不触发。
    - 机械块：左值只出现在围栏 / 行内代码 / URL / 裸域名 / 链接定义行里 → 不触发；同一 chunk 正文里另有 → 触发。
    - 空格惯例：`Re` + 围栏 + `ad more`（围栏两侧不留空白）→ 不触发。
    - 照旧：带正则元字符的左值（`▸ more`、`Which game was this neural network trained on?`、`C++`）按字面触发。
  - (b) 终检联动（真实 CLI，`greenDir()` 的拷贝上加精选表；具体左值开工预检时按夹具的原文定）：一条左值只以非整词 / 机械块 / 更长左值里面的形态出现在 chunk 原文 → 改前恰红「括注缺失：…（台账保留/R23 必兑现）」与「精选表未兑现：…」、exit 4；改后没有这两条、整检 exit 0。对照：左值整词出现在正文的条目，改前改后都报「精选表未兑现」。
  - (c) 真实数据：`measure-h.mjs` 的 [C] 现行 5 张表 84 对触发逐条不变（换成真函数前后数字相同）；[C′] wsp 补回五条左值 52 → 45，少掉的 7 对与 §2 的表逐条相同。五个已交付运行的 `/tmp` 拷贝上终检（补锚之后）stdout、stderr、REPORT.md 全段逐字节相同。
  - (d) 变异：去掉整词 → 恰红「整词」那几条；去掉盖住 → 恰红「盖住」那条；去掉触发视图 → 恰红「机械块」那条；视图的替换串改成空串 → 恰红「空格惯例」那条；`stripMechanical` 改取常量时剥离序被带动 → 恰红 TA10 的夹具（既有）。

**TC-H-03 pm-review 解析的收口**（S51）
- 任务产出：`scripts/final-gate.mjs`（正则；删 `PM_MERGED_SHA_LINE_RE` 与 `mergedSha`）；`scripts/test/pm-review-anchor.mjs`（自己的头部识别、导出 `oldMergedSha`）；`scripts/test/unit/final-gate.test.mjs`；`references/pm-review.md` 一句；`scripts/test/README.md`（F10 行跟改、TH3 行）；文档与登记。
- 评估标准：
  - (a) 改前必须红（`parsePmReview`）：行首 2 个空格 / 1 个 tab 缩进的选样行 → `samples[nn]` 在、`anchors[nn]` 是那条合法锚；`- chunk 03 @<12hex>: …`（锚没紧贴编号）→ 同；`- chunk 03@ <12hex>: …`、`- chunk 03 @ <12hex>: …`、锚里带空格 → `anchors[nn]` 记 null、`samples[nn]` 仍是结论。
  - (b) 终检（真实 CLI，`greenDir()` 的拷贝）：把一条选样行改成缩进 → 改前 G4「选样缺 chunk NN」、exit 4，改后整检 exit 0。把锚写成 `@ <12hex>` → 改前 G4「选样缺」，改后 R15「缺锚或锚格式错」点名那个 chunk、exit 4。
  - (c) 既有写法照旧：顶格、`-chunk 03@…`、`- chunk 3@…`、全角冒号、`@sha : 结论`、tab、CRLF；`- chunk 03`（没有冒号与结论）仍不是选样行；备具给旧写法补锚的条数在五个运行上仍是 5 / 3 / 4 / 13 / 6，补锚之后终检全段与改前逐字节相同；TG2-1 至 TG2-9 照绿。
  - (d) 变异：行首的 `\s*` 去掉 → 恰红 (a) 的缩进那条与 (b) 的缩进那条；`@[^:：]*?` 换回 `@[^\s:：]*` → 恰红 (a) 的「@ 后带空格」「锚里带空格」两条；编号与 `@` 之间的 `\s*` 去掉 → 恰红「锚没紧贴编号」那条；备具的 `oldMergedSha` 恒返回 null → TG2-8 / TG2-9 红（既有，证明搬对了地方）。

## 5 判据（登记进 `scripts/test/README.md`）

| # | 判据 | 防什么 | 钉死用例 |
|---|---|---|---|
| TH1 | 冻结窗硬门拒绝时写出的 status.md 与冷启动卡是挂起态（重扫之后走收尾尾巴），与随后的视图只差推导时间；退出码 3、事件只多 suspend、不物化；单元身份的 nn / dim / sec 三分有用例钉住 | 挂起之后盘上的 status.md 还是挂起前的样子；身份的分量被改掉没有用例知道 | `TH1-` 起 + TG1-3 补的三句 |
| TH2 | R23 只在左值整词出现在原文正文时要求兑现——不在机械块里、不落在同一张表更长的左值里面 | 界面按钮与常用词被当子串命中，逼人凭空括注、删条目、补台账 | `TH2-` 起 |
| TH3 | pm-review 选样行的识别对空白宽容，格式错的行报 R15 而不是 G4；旧写法的 merged-sha 只有测试备具认 | 行就在文件里却报「选样缺」；运行时模块留着只给备具用的旧写法解析 | `TH3-` 起 |

## 6 基线影响（既有断言或登记会被改变）

| 位置 | 变化 | 处置 |
|---|---|---|
| `status.test.mjs` 的 TG1-3 | 加三句断言（dim / sec / nn） | 既有用例加断言，原断言不动 |
| `status.test.mjs` 的 S2③ 硬门用例（:630）与 TG1-5 | 硬门出口多写两个文件、返回值多 `state`；它们断的几样（exit 3、pending.md、不物化、不追加派发事件、只落 suspend）不变 | 预期不变 |
| `final-gate.test.mjs` :97（`parsePmReview` 单测里断 `mergedSha` 的一句） | 返回值里不再有这个字段 | 明示改写（改断备具的 `oldMergedSha`） |
| `final-gate.test.mjs` 的 R23 / G3 / TD6-T7a 用例 | 触发口径变了；它们的夹具里左值都是整词出现在正文 | 预期不变（红跑时逐条看） |
| `verify-mech.test.mjs` 的 TA10 五个夹具 | 链接定义行的正则上提成常量，输出不变 | 预期不变 |
| `scripts/test/README.md` 的 F7、F10、FR2 行；新段 `## TC-H 判据` | 描述旧行为的登记 | 跟改措辞 + 新段 |
| `measure-h.mjs` 的 [C] [C′] | 原型换成 import `r23Triggers` | 数字不变 |
| `references/analysis.md`（+约 330B → 约 5,600B）、`references/pm-review.md`（+约 110B） | 各加一句 | 字节门内；sizes |
| `SKILL.md` | 不动 | — |

预估条数：607 + 约 12（TH1 两条、TH2 五条、TH3 五条）= 约 619；立卡时按卡面重算。

## 7 顺序、过程、要用户定的事

顺序：TC-H-01 → 03 → 02（两张小的先做，主卡留后）。依赖：01 等 D46；02 等 D46 与 D49；03 等 D46 与 D48。过程照批 G：主会话先在开发拷贝上预演（红跑、变异、五个运行对拍），再逐卡落进仓库，一卡一笔提交；收尾一张整批评估（新上下文的评估 subagent）。评审：三角色（§8）。发版：这一批改了行为（R23 的触发口径、硬门出口写出的文件、选样行的识别），按语义化版本算 minor（0.9.0 → 0.10.0）——到时候再报。

要用户定的：

- **D46 范围**：做这三张卡（小批）。增删请直说。
- **D47 backlog #51（冻结窗里的探针单元永远算新单元）**：建议销账——评估者写的"走得到"不成立（§2 [C]），代码不动。
- **D48 backlog #52 的做法**（缩进、`@` 后带空格、锚没紧贴编号的选样行）：
  - A.（建议）解析对空白宽容（S51 第 1 条）——这些行被认成选样行，锚不对的报 R15 点名那个 chunk。
  - B. 只在 G4「选样缺」的文案里提一句格式——解析不动，报错仍然指向"缺"。
  - C. 不改——五个运行 0 处；真遇到了照 `pm-review.md` 改一行。
- **D49 R23 的口径**（S50）：
  - A.（建议）三条都做（整词 + 盖住更长的左值 + 触发视图）。
  - B. 只做"整词 + 触发视图"——wsp 的「Read full reasoning ▸」照样命中 `Read`（§2 [C′] 少掉的那 7 对里有 3 对是靠盖住才去掉的）。
  - C. 不做，#14 继续登记——下一次遇到同类文章还是删条目、补台账。
- **D50 backlog #15（文献块的豁免）**：建议销账——文档规则已在（`analysis.md`：参考文献原文与译文都围栏），wsp 那次也是这么处置的；代码不为围栏外的文献行开豁免。

## 8 评审记录（三角色）

（v0 送审之后补。）
