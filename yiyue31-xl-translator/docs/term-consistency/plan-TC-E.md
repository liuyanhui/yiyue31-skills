# xl-translator 术语一致性批 E（降噪与护栏）— 实施计划 v0

> 2026-12-23。基线：tag `yiyue31-xl-translator/v0.7.0`（`15fa6b4`）；run.sh 501/501（15 个文件）。**v0 = 草稿，§6 的六件等用户裁定**；裁定后规格逐字并入 HANDOFF §3（S32–S39）、卡面并入 HANDOFF §4.7，以 HANDOFF 为准。取证脚本：`measure/measure-e.mjs`（只读、确定性、可重跑；`node measure-e.mjs <refined-stock/xl-translator>`）。

## 0. 结论

- **这一批治"噪声"，外加一处"丢东西"**。取证角度换了：前一批是读已交付运行 REPORT 的"异常与升级记录"；这一批是把 v0.7.0 的四个 CLI（status / consistency / Step 5 / 终检）在 5 份已交付译文的 `/tmp` 拷贝上从头跑一遍，逐类看报出来的东西是译文的问题还是程序误报。结论是**多数信号在真实数据上是噪声**，另有一处会丢东西：
  - 终稿清单 ①"正文仍残留裸英文"：23 个术语 / 39 处，**37 处在专名或标识符里、1 处在元信息行、其余 1 处**（§2 [A]）。决策 subagent 的纪律是"逐条 采纳/不采纳 + 一句理由"——cct 那次真实统稿的 notes 里为 14 条命中逐条写了处置（读到的几条都是"不采纳"）。
  - Step 5"括注数 > 10"告警：30 个 chunk 里 **21 个出声**；按"译者加的括注"算只剩 3 个（§2 [C]）。
  - 括注重复（批 A 的 S9）落在**原文自己就重复的界面标签**上：13 个括注、54 处里 37 处在粗体标签行上（§2 [E]）。
  - status 的"审校派发 > 90（§12 重评线）"：**4 / 5 个已交付运行超过**（68–584），它来自 `docs/improvement-proposal.md` §12 的一次性迁移场景（§2 [D]）。
  - **终检每重跑一次都会把 `REPORT.md` 的人工段冲掉**（拷贝上实测：cct 97 → 56 行、"异常与升级记录"0 处）——SKILL.md"交付后"的术语统一轻命令就是重入终检（§2 [H]）。
- **八张任务单**（规格 §3、卡面 §4）：TC-E-01 终稿清单降噪、TC-E-02 Step 5 括注数告警、TC-E-03 括注重复不判粗体标签行、TC-E-04 status 两条告警、TC-E-05 终检沿用 `REPORT.md` 的人工段、TC-E-06 用例补三处、TC-E-07 零碎小修三处、TC-E-08 文档与登记（收尾）。
- **要用户裁定的六件**（§6）：① 清单 ① 把专名里的命中另列、不计入残留数；② 括注数告警改按"译者加的括注"计；③ 括注重复不判粗体标签行；④ 重评线退役；⑤ 终检重写 `REPORT.md` 时沿用旧件的人工段；⑥ `projectionFor` 认 `~~~` 围栏（backlog #21，上次留给用户定的）。**六件我都建议做**，理由各写在 §6。另问一件：裁定后要不要照批 D 送三角色评审。

## 1. 现状复核（批 D 之后）

- 基线见上。没有在途运行：refined-stock 的 `xl-translator/` 下 7 个目录，5 个是已交付运行（sdlc、com 9 月，cct、soai 10 月，wsp 11 月初），另两个（forward-deployed-engineers、mark-to-swap）只有原文与网页、没有开工。五个运行都交付在批 A 之前——按现在的代码重跑会报出一些 FAIL，多数是之后才立的检查（keep-list 两项、候选覆盖、完备性矩阵），不说明现行代码有问题。
- 四份 REPORT 的"异常与升级记录"节逐行重读过（sdlc 的 REPORT 没有这一节）：批 D 已逐条处置，没有新东西；weight-space 那次"冻结窗补审轮硬门超限：一轮系主 agent 重复 dispatch 误烧"是操作失误、不是技能缺陷，登记不立（§5）。
- **没被证据支持、当场划掉的一条**：status 对 5 个运行 30 / 30 个 chunk 都出"机械校验没带投影——带 --projection 重跑"。查下来是旧记录没有 `projectionSha` 键（TC-B-08 起按 null 处理），不是当时漏带——soai r1 的记录里 failChecks 有 `term-fidelity`，说明投影带过。Step 5 标准调用默认带投影**不立卡**。

### 1.1 候选与去向

行号按 `15fa6b4` 的树，按名字定位。来源：① HANDOFF §1.2 / §10；② 评估报告；③ 这次用 v0.7.0 的 CLI 在 `/tmp` 拷贝上重跑后的逐类判读；④ `docs/improvement-proposal.md`。

| # | 候选 | 来源 | 现在的代码 | 去向 |
|---|---|---|---|---|
| 1 | 终稿清单 ① 的命中几乎都在专名 / 标识符里，且不给出处 | ③ | `checkTerms`：术语整词、大小写不敏感地匹配 `stripMechanical(mergedText)`，只出计数（`consistency.mjs`） | TC-E-01（§6 ①） |
| 2 | 元信息块（`> **原文**：…`）进了 ① 的视图 | ③ | `stripMechanical` 不剥引用块；交付物回落时"头以 `> **原文**：` 起才剥"，H1 + 元信息块的新写法不剥 | TC-E-01 |
| 3 | 清单 ③"标题跳级"不对照原文 | ③ | `checkFormat(mergedText)` 只看译文 | TC-E-01 |
| 4 | 清单 ⑥ 接缝、⑦ 首段抽样取到机械块 | ③ | 两处都用 `proseOnly`（只剥 ``` 与行内代码）；⑦ 的跳过表只有标题 / 锚行 / 围栏 / 表格 | TC-E-01 |
| 5 | Step 5"括注数 > 10"告警 21 / 30 个 chunk 出声 | ③ | `countEnglishAnnotations(translatedText)`：整份译文、不看围栏、机械类与原文自带的括号都算（`verify-mech.mjs`） | TC-E-02（§6 ②） |
| 6 | 括注重复落在原文自己就重复的界面标签上 | ③ | 同 chunk：`duplicateAnnotations`；跨 chunk：status 按各 chunk 台账保留集找同键（`findDuplicateKeeps`） | TC-E-03（§6 ③） |
| 7 | "审校派发 > 90（§12 重评线）"4 / 5 个运行超过 | ③④ | `DISPATCH_WARN_MAX = 90`（`status.mjs`）；出处是提案 §12 的一次性迁移场景 | TC-E-04（§6 ④） |
| 8 | 已交付运行出"S2⑤ 对账 WARN：mtime 晚于 events 末事件" | ③ | 比的是文件 mtime 与末事件时间；git 拉取 / 检出会把 mtime 刷新 | TC-E-04 |
| 9 | 终检每重跑一次都冲掉 `REPORT.md` 的人工段 | ③ | `final-gate.mjs` 写 `REPORT.md` 时不看旧件（第 782 行）；人工段是主 agent 事后按 `references/delivery-template.md` §三追加的 | TC-E-05（§6 ⑤） |
| 10 | 用例补缺（S30 的可选项；`evaluation-TC-A.md` §3.5 四处窄处） | ①② | 这次复做四个变异：三处还活着、一处已被后来的用例钉住 | TC-E-06 |
| 11 | glossary 数据区带对齐冒号的分隔行成幻影条目 | ① §1.2 #19 | 跳过分隔行用"首列以 `-` 起头"（`termbase.mjs`） | TC-E-07 |
| 12 | 选样结论带「结论：」前缀时终检 G4 不再报 | ① §1.2 #20 | `PM_SKIPPED_START_RE` 直接判结论串起头 | TC-E-07 |
| 13 | `projectionFor` 只认 ``` 不认 `~~~` | ① §1.2 #21 | `handoff.mjs` 自带一条只剥 ``` 的正则 | TC-E-07（§6 ⑥） |
| 14 | 文献块没有 KEEP 豁免（代码一半）、R23 子串触发 | ① §1.2 #14 #15 | 没变；已交付运行上 Step 5 的 en-residue 现为 0 | §5 |
| 15 | staging 残留、re-keying 两件、6.5 段跳过条件、词典形译名、`stripMechanical` 副作用 | ① §1.2 #6 #12 #13 #16 #17 #18 | 没变；没有新证据 | §5 |
| 16 | 重复 dispatch 误烧一轮冻结窗补审 | ④ wsp REPORT | 操作失误；事件流里两条派发无法机械分辨"误发" | §5 |
| 17 | Step 5「译文独有代码（疑似误改）」的措辞 | ④ wsp notes | 原文被 Jina 拉平、译文补围栏时属预期，却写"疑似误改" | §5 |

## 2. 取证

做法：`cp -a` 五个运行到 `/tmp/tce/runs/<短名>`，用仓库里的 CLI 各跑一遍 status、consistency、Step 5（标准调用、30 个 chunk）、终检，逐类读输出；refined-stock 只读（前后 porcelain 都是 0 行）。能机械复算的数字在 `measure-e.mjs` 里。

### 2.1 [A] 终稿清单 ① 的命中落在什么上下文里

`measure-e.mjs` [A]，视图与 ① 相同（`stripMechanical`）：

| 运行 | 术语 / 处 | 元信息行 | 专名 / 标识符 | 其余 |
|---|---|---|---|---|
| sdlc | 4 / 6 | 1 | 5 | 0 |
| com | 4 / 7 | 0 | 7 | 0 |
| cct | 2 / 4 | 0 | 4 | 0 |
| soai | 13 / 22 | 0 | 21 | 1 |
| wsp | 0 / 0 | 0 | 0 | 0 |
| 合计 | 23 / 39 | 1 | 37 | 1 |

- 专名 / 标识符的样子：产品名或专名的一部分——`Claude Agent SDK`、`Claude Design`、`Code Review 服务`、`OpenThoughts Agent`、`Agent Laboratory`、`Token Security`、`Frontier Security`、`Meta Compute`、`General Reasoning`、`Frozen Lake`；连字符标识符——`SWE-agent`、`Meta-Harness`、`memory-personalization`、`inventory-operations`、`pricing-promotions`。
- 元信息行那 1 处：sdlc 交付物开头 `> **原文**：The AI-Native SDLC playbook` 里的 `playbook`。
- "其余"那 1 处：soai 的图表标签 `Linear attention`（大小写混排），按现规则留给决策者。
- **没有一处是真的漏译**。真实成本：cct 那次统稿的 notes 有一节"术语残留 14 条（区分机械保留区合法英文与散文区真残留）"，读到的几条（#01 review、#02 agent、#11 gate）都是"不采纳"；`references/unify.md` 的三段式第 2 步要求决策 subagent "逐条 采纳/不采纳 + 一句理由"。

### 2.2 [B] 清单 ③⑥⑦ 取到机械块

- ③ 标题跳级（按清单同一算法量）：sdlc 原文 6 处、译文 6 处（逐项相同：2→4 ×4、1→4 ×2）；wsp 原文 2、译文 2（1→3 ×2）；cct 0 / 0。清单列出来的跳级**全是原文如此**。
- ⑥ 接缝 25 条里 2 条的"上文末"是 SVG 源码（cct：chunk 01、03 以 `<svg>` 图结尾，`proseOnly` 不剥 SVG）。
- ⑦ 首段抽样 30 个里 5 个是机械块：元信息引用块 2（sdlc c1、com c1：`> **原文**：…` / `> **来源**：…`）、HTML 注释 2（soai c1 `<!-- 由 …pdf 转换而来 -->`、c13 `<!-- p238 -->`）、YAML 头 1（cct c1：`--- title: …`——正是 TC-D-04 文档里不让写的那种头部）。

### 2.3 [C] Step 5 的括注数告警

`measure-e.mjs` [C]（每 chunk 三个数：现行计数 / 去机械类 / 原文散文里含英文的括号组）：

- 现行：30 个 chunk 里 **14 个超 10、7 个"偏高"**，合计 21 个出声。
- 机械类括注共 90 个（wsp c5 现行计数 53，去机械类后是 **0**——日志 chunk 里全是 URL）；去机械类后共 258 个；原文自带的括号共 191 个。
- 只计非机械类：超 10 的 8 个 chunk。**再扣掉原文自带的括号：2 个**（wsp c1 13、c2 11——实验对话里逐句补的英文原话，正是这条告警想抓的"过注"）；"偏高"的 1 个（com c1 9）。

### 2.4 [D] status 的"审校派发 > 90"

| 运行 | dispatch 事件 | chunk | 每 chunk | 超过 90 |
|---|---|---|---|---|
| com | 68 | 3 | 22.7 | 否 |
| sdlc | 133 | 5 | 26.6 | 是 |
| wsp | 163 | 5 | 32.6 | 是 |
| soai | 584 | 13 | 44.9 | 是 |
| cct | 316 | 4 | 79.0 | 是 |

出处：`docs/improvement-proposal.md` §12 第 2 条——"迁移+重审>重头 → 升级用户拍板。当前继承 ≈75-80 vs 重头 ≈115-120；**触发线=P1 审校派发 >90 即停重评**"。那是当时把在途的 State-of-AI 运行迁到新流程时的一次性观测点；现在每个新运行的派发量天然过线（派发数 ≈ 节数 × 4 维 × 轮数，主要由文档大小决定），WARN 里指的"§12"在运行时文档里也没有对应条款。`scripts/test/README.md` 的 P3 与 `status.test.mjs` 钉着 91 出声 / 90 不出声。

### 2.5 [E] 括注重复落在什么上

`measure-e.mjs` [E] [E2]：13 个括注、33 行（chunk × 括注）——soai 2、com 1、wsp 10。

- wsp 的 10 个都是实验界面上的文字（按钮标签与提问原话）：`setup`、`answer`、`truth`、`reasoning`、`show the full prompt ▸`、`read full reasoning ▸`、`hide the prompt and astra's answer`……译文括注的次数与**原文里同一个英文串出现的次数基本相同**（`read full reasoning ▸`：四个 chunk 译文 1 / 3 / 1 / 2，原文 1 / 3 / 1 / 2）。
- soai：`Codex（GPT-5.5）`、`十次中三次（GPT-5.5）`、`ai-first`——图表标签里的限定语。com：一句图注英文原话在两个 chunk 里各出现 2 次（原文也是 2 次）。
- 所在行的形态（54 处）：**粗体标签行 37**（整行是 `**中文（English）**`），行内括注 17。
- 这 5 个运行交付在批 A 之前，S9 是之后立的；按现在的代码，status 会把 soai 的 chunk 11、13 与 wsp 的 02–04 退回裁定（"须回 Step 4 删除该标记"），终检报 7 条 `annotation-dup`。

### 2.6 [F] 留档（backlog #19 #20 #21 的现状）

行首 `~~~` 围栏 0 行；glossary 里首列带对齐冒号的分隔行 0 行；pm-review 里「- chunk NN: 结论：…」形态的选样结论行 0 行。三处都是零发生、修法各一两行加一条用例。

### 2.7 [G] 用例补缺：四个变异复做（`/tmp` 拷贝，一次一个文件）

| 变异 | 改了什么 | 结果 |
|---|---|---|
| M1 | 删掉 `candidateView` 里"剥 URL"那一步 | `termbase.test.mjs` 98 / 98 全绿——**没被钉住** |
| M2 | 删掉 `candidateView` 里"剥 HTML 标签"那一步 | 98 / 98 全绿——**没被钉住** |
| M3 | 停用表比对改成不分大小写 | 94 / 98，恰红 TA2-1 / 4 / 17 / 19——已被后来的用例钉住，不用补 |
| M4 | 终检的 `minFreq: 3` 改成 2（`final-gate.mjs`） | `final-gate.test.mjs` 75 / 75 全绿——**没被钉住** |

### 2.8 [H] 终检重跑会冲掉什么

- 拷贝上重跑后 `REPORT.md` 的行数：cct 97 → 56、soai 121 → 104、wsp 95 → 53——人工段没了（三份里"异常与升级记录"都是 0 处）。`final-gate.mjs` 第 782 行直接覆盖写，旧件看都不看。
- 人工段是主 agent 按 `references/delivery-template.md` §三追加的：四维各一句、章 ↔ chunk 映射对账、消耗对账（预估 vs 实际）、异常与升级记录、遗留问题、audit 使用说明。已交付的五份里四份带着（sdlc 那份只有机器段）；它们排在机器段最后一个标题「audit 使用说明」之后，从「四维各一句（人工结论）」起。
- 重入终检是文档里的正当流程：SKILL.md"交付后"一条的术语统一轻命令（glossary 更新 → 全稿手改 → 受影响 chunk 重跑 Step 5 → final-gate 重入），代码里也有幂等重入的分支。照现在的代码，重入一次这些人工段就没了。
- 顺带量到的一条：已交付的 com 真实目录里 `verify-results.json` 的 mtime 是 2026-12-08（29 条记录都是 9 月的）——git 拉取 / 检出刷的；status 因此出"S2⑤ 对账 WARN … 疑有活动未落流"。在拷贝上重跑 Step 5 则会真的追加记录（com 的拷贝多了 3 条）——这是设计如此（轻命令要它记录），真实目录只读靠纪律（HANDOFF：先 `cp -a` 到 `/tmp`）。

## 3. 规格（草稿——裁定后逐字并入 HANDOFF §3，S32–S39）

### S32 终稿清单降噪（TC-E-01；`consistency.mjs`）

1. **① 的视图另剥两样**：HTML 注释（`<!--[\s\S]*?-->`）与元信息行（以 `> **…**：` 起头的引用行）。只在 ① 这一处剥，`stripMechanical` 本体不动（它是 Step 5 残留英文的视图，改它会连带改判定）。
2. **① 的命中逐处归类**，判定只有一处（新导出的纯函数 `classifyTermHit(token, left, right)`，入参是命中的词串与它左右紧邻的一个字符——判"与连字符标识符相连"要看上下文）：
   - **专名 / 标识符**：词串里每个词都以大写字母起头，或词串与连字符标识符直接相连；
   - **正文裸英文**：其余。
   元信息行里的命中不归入任何一栏（视图里已经没有）。
3. **清单 ① 分两层**：主表只列"正文裸英文"的术语，列不变，加一列**出处**（`translated-chunk-NN.md` 第 M 行，每个术语最多列前 3 处，多出的写"…共 K 处"）；主表下面一段"专名 / 标识符里的命中（不计入残留数，备查）"，每个术语一行：`术语 → 已定译法：N 处（chunk 05 L12「…上下文…」；…）`，同样最多 3 处。两层都没有时写"- 无残留。"
4. CLI 人话行与 `--json` 的 `stats`：`术语残留 N` = 主表的术语数；另出 `stats.termFlagsProper`（专名那一层的条数）。
5. **③ 标题跳级对照原文**：原文（`readOriginalChunks` 的拼接）里也有的跳级不列；只列译文多出来的（按"几 → 几"逐类做多次集相减）；另起一句"另有 N 处与原文相同（原文如此）"。原文不可得（`originalText == null`）时照旧全列，并写明"未对照原文"。
6. **⑥ 接缝取样的视图**：新导出的纯函数 `sampleView(text)`——按顺序剥两种围栏、`<svg>…</svg>`、行内代码、HTML 注释、URL、裸域名（括注留着：接缝是给决策者看术语与译法的）；每项换成空格，不增删换行。
7. **⑥ 的取法**：把 `sampleView` 的结果按空行切成段，"上文末" = 末尾起第一个去掉空白后非空的段（取其末 80 字符），"下文首" = 开头起第一个非空的段（取其首 80 字符）。整份都是机械块时写"（本 chunk 没有散文）"。
8. **⑦ 首段抽样**：在 `sampleView` 上取第一个非空段；另外跳过以 `---` / `***` 起头的段（YAML 头与分隔线）。样本里的 HTML 注释与行内代码已由视图剥掉。
9. 不动的：② 注释密度离群、④ 标题译法一致性、⑤ 间距清点、底料锚行（S26）、`proseOnly` 的其他调用方（只有底料锚的字符数在用）。

### S33 Step 5 的括注数告警按"译者加的括注"计（TC-E-02；`verify-mech.mjs`）

1. 现行 `annCount = countEnglishAnnotations(translatedText)` 换成三个数：
   - `annTotal`：译文的英文括注总数（`countEnglishAnnotations`，口径不变，只披露）；
   - `annTransl`：译文的**非机械类**括注数——`fenceAwareAnnotationMatches(stripHeadingAnchors(译文))` 去首尾空白后，去掉 `isExemptAnnotation(s, null)` 认定的（与括注重复、终检 G3 同一判据）；
   - `srcParen`：原文散文里含英文的括号组数——`candidateView(原文).body` 里形如 `(…)` / `（…）` 且含 ≥ 2 个 ASCII 字母的括号组。
2. 告警按 `added = max(0, annTransl − srcParen)` 判，阈值不动：`added > maxAnnotations` 出声，`added > maxAnnotations × 0.7` 出"偏高"。文案：`（英文）括注数：译者加的 ${added} 个（译文非机械类 ${annTransl}，原文自带 ${srcParen}）> ${maxAnnotations}：…`（后半句不变）。
3. `--max-annotations` 与 brief 里同名键的语义随之变成"译者加的括注数上限"；"只能收紧不能放宽"的 clamp 不变。
4. 不动的：其它告警、所有 FAIL 项、`--json` 里 `warns` / `fails` 的结构（`stats` 里加这三个数）。

### S34 括注重复不判粗体标签行（TC-E-03；`termbase.mjs`、`status.mjs`）

1. **粗体标签行**：括注所在的行（去首尾空白后）整行是 `**…（…）**`——以 `**` 起头、以 `**` 收尾，中间可以有另一个 `**…**` 片段；行尾允许跟 `：` / `:` / 空白。判定是新导出的纯函数 `isBoldLabelLine(line)`。
2. 同 chunk（`duplicateAnnotations`）与终检 6.5 段：粗体标签行上的括注不进计数。做法——匹配仍用 `fenceAwareAnnotationMatches`，另按行扫一遍译文，把落在粗体标签行上的括注串收成集合，从匹配结果里去掉（不看围栏与锚行的口径不变）。
3. 跨 chunk（status 的 `findDuplicateKeeps`）：某 chunk 台账里的保留键，如果它在这个 chunk 译文里的**每一处**括注都在粗体标签行上，就不进跨 chunk 的重复判定（它不是术语括注，是界面标签的原文）。有一处在行内，照旧判。
4. 文档：讲括注重复的 `references/terminology.md` 离字节门 4B，**不动**；规则与理由写进 `--help` 与代码注释，运行时文档那一半放在 `references/analysis.md`——新开一小节「括注重复与界面标签」，一两句（预算够）。
5. 不动的：机械类豁免（S9）、`annoKey`、锚行不判、阶段回落的规则、跨 chunk 的首现归属。

### S35 status 的两条告警（TC-E-04；`status.mjs`）

1. **重评线退役**：删掉 `DISPATCH_WARN_MAX` 与它那条 WARN（人话行与 `--json` 的 `state.warnings` 同源）；`dispatchTotal` 计数器留着（`REPORT.md` 的消耗对账在用）。`scripts/test/README.md` 的 P3 行与 `status.test.mjs` 那条用例随之删。
2. **已交付不出对账 WARN**：交付物在场（`globals.delivered`）时不出"S2⑤ 对账 WARN … 疑有活动未落流"——已交付的运行没有活动可丢，mtime 晚是 git 拉取 / 检出的常态。

### S36 终检沿用 `REPORT.md` 的人工段（TC-E-05；`final-gate.mjs`）

1. 写 `REPORT.md` 之前，若工作目录里已有 `REPORT.md`：取**人工尾段** = 旧件里机器段最后一节（`## audit 使用说明`——与本次渲染的机器段最后一节同名；取它在旧件里的**第一次**出现，人工段末尾可能再有一个同名标题——交付的 com、cct 就是这样）之后，从第一个二级标题（`## `）起到文件末尾的全部文本；取不到（没有这个标题、或它之后没有二级标题）= 没有人工尾段。
2. 新 `REPORT.md` = 本次渲染的机器段 + 人工尾段（原样，前面的空行一并带着）。没有旧件、或旧件没有人工尾段时，与现在逐字节相同。
3. 沿用时在 stdout 的摘要后出一行 `ℹ REPORT.md 沿用了旧件的人工段（N 行，从「<第一个标题>」起）——重入后请复核`；`--json` 里带 `carriedHumanLines: N`。
4. 不动的：机器段的内容、PASS 时的改名与守卫（R18-⑥）、事件、退出码；`verify-mech.mjs` 不动（追加记录是术语统一轻命令要的）。

### S37 用例补三处（TC-E-06；`termbase.test.mjs`、`final-gate.test.mjs`）

只加断言，不改判定：① `candidateView` 剥 URL——`https://localhost:8080/AdminPanel`、`http://192.168.1.1/AdminPanel` 里的 `AdminPanel` 不进正文视图；② 剥 HTML 标签——`<img alt="OpenRouter">` 里的 `OpenRouter` 不进正文视图；③ 终检门槛的下沿——频次 2 的未落位候选必须不报（在 `runGate` 上实跑，作"频次 3 必须报"的对照）。

### S38 零碎小修三处（TC-E-07；`termbase.mjs`、`final-gate.mjs`、`handoff.mjs`）

1. #19：glossary 数据区跳过分隔行的判法由"首列以 `-` 起头"换成 `SEPARATOR_RE.test(首列去空白)`——带对齐冒号的分隔行（`| :---: | ---: |`）不再成幻影条目。
2. #20：G4 判"无实质结论"与"标 SKIPPED"之前，先去掉结论串 / 单元格起头的「结论：」「结论:」（大小写不敏感，允许「状态：」在前）。
3. #21（§6 ⑥）：`projectionFor` 剥围栏的那条正则换成与 `candidateView` 同一条（``` 与 `~~~` 两种）——抽成 termbase 的一个常量或小函数，两处共用，不留第二份。

### S39 文档与登记（TC-E-08）

`references/unify.md` 三段式第 1 步补一句（① 分两层、专名里的命中不必逐条判；⑥⑦ 取样已避开机械块），"交付后"那一句补半句（重入终检会沿用 `REPORT.md` 的人工段、要复核）；`references/analysis.md` 补 S34 的理由一句与 #21 的说法订正（若 ⑥ 选"修"）；`SKILL.md` 不动（离门 73B）；`scripts/test/README.md` 新开 `## TC-E 判据`、改 P3 行；WORKLOG 加批 E 条目；HANDOFF 的登记。

## 4. 卡片划分、顺序与依赖

顺序：01 → 02 → 03 → 04 → 05 → 06 → 07 → 08。01–07 互不依赖（03 与 07 都动 `termbase.mjs`，串行做）；08 收尾。每张卡的"评估标准"四条同型：(a) 新用例对改前的树实跑、恰红在该卡新增行为的那条断言上（钉子全绿）；(b) 5 个已交付运行的 `/tmp` 拷贝上按下面的口径对拍；(c) 变异各有用例变红；(d) 完整 run.sh、sizes。下面只写各卡特有的部分。

### TC-E-01 终稿清单降噪（S32）

- **任务产出**：`scripts/consistency.mjs`、`scripts/test/unit/consistency.test.mjs`、`references/unify.md`。
- **(b) 对拍口径**（五份清单 diff）：① 主表 sdlc / com / cct / soai / wsp = 0 / 0 / 0 / 1 / 0 行（soai 留 `linear attention`），专名那一层 = 5 / 7 / 4 / 21 / 0 处，与 `measure-e.mjs` [A] 逐处相同；③ sdlc 6 → 0、wsp 2 → 0（各多一句"另有 N 处与原文相同"）；⑥ cct 两条接缝的"上文末"不再是 SVG；⑦ 5 个机械块样本换成正文段；②④⑤ 与底料锚行逐字不变。
- **(c) 变异**：归类函数改成"只认全大写"→ 恰红（`Agent SDK` 那类落回主表）；③ 不做多次集相减而做整类清零 → 恰红（原文 1 处、译文 3 处的夹具）；`sampleView` 不剥 SVG → 恰红。

### TC-E-02 Step 5 括注数告警（S33）

- **任务产出**：`scripts/verify-mech.mjs`、`scripts/test/unit/verify-mech.test.mjs`。
- **(b)**：30 个 chunk 的 `fails` 逐条不变（16 条）；`warns` 里括注数告警 21 → **3**（wsp c1 13、c2 11 超阈值，com c1 9 偏高），"译文独有代码" 3 条不变。
- **(c) 变异**：不扣原文括号 → 恰红（夹具原文自带 8 个括号、译文 9 个）；不去机械类 → 恰红（夹具译文里 3 个 URL 括注）。

### TC-E-03 括注重复不判粗体标签行（S34）

- **任务产出**：`scripts/termbase.mjs`、`scripts/status.mjs`、`scripts/test/unit/termbase.test.mjs`、`scripts/test/unit/status.test.mjs`、`scripts/test/unit/final-gate.test.mjs`（6.5 段的用例）、`references/analysis.md`。
- **(b)**：status 的括注重复 ⚠ 与终检 `annotation-dup`：落在粗体标签行上的不再报（wsp 的 10 个括注里以 `measure-e.mjs` [E2] 量的形态为准，立卡时先数一遍写进卡面），行内的照报（soai 2 条）；其余输出不变。
- **(c) 变异**：`isBoldLabelLine` 放宽成"含粗体就算" → 恰红（行内带粗体片段的括注仍应判重复）；跨 chunk 那头不查"每一处都在标签行" → 恰红。

### TC-E-04 status 的两条告警（S35）

- **任务产出**：`scripts/status.mjs`、`scripts/test/unit/status.test.mjs`、`scripts/test/README.md`（P3）。
- **(b)**：sdlc / cct / soai / wsp 的人话段少一行"审校派发 N >90"；com 少一行"S2⑤ 对账 WARN"；其余行逐字不变（`--json` 的 `state.warnings` 同步）。

### TC-E-05 终检沿用 `REPORT.md` 的人工段（S36）

- **任务产出**：`scripts/final-gate.mjs`、`scripts/test/unit/final-gate.test.mjs`、`references/unify.md`。
- **(b)**：五份**新鲜**拷贝上跑终检：`REPORT.md` = 现行代码渲染的机器段（与 §2 取证时那份逐字节相同）+ 旧件的人工尾段（与交付件里从「四维各一句（人工结论）」起到末尾逐字节相同；sdlc 没有人工尾段 → 整份与现行输出逐字节相同）；stdout 多一行 ℹ。
- **(c) 变异**：人工尾段的起点改成"旧件里第一个二级标题"→ 恰红（机器段的「覆盖明细」被当成了人工段）。

### TC-E-06 用例补三处（S37）

- 只动两个测试文件。验收 = §2.7 的 M1、M2、M4 各恰红新增的那一条，其余全绿。

### TC-E-07 零碎小修三处（S38）

- **(b)**：已交付运行上 glossary 解析、终检 G4、投影重推导逐字节不变（三处在 5 个运行里都是 0 命中）。
- **(c)**：三处各自的变异就是"不做这个修复"——新用例对改前的树恰红。

### TC-E-08 文档与登记（S39）

主会话做（照 TC-D-04 的做法）：文档四件 + HANDOFF + WORKLOG；每条写进运行时文档的说法先拿真实 CLI 核。

## 5. 留在 backlog（不做卡）

- 没变、没有新证据的：文献块 KEEP 豁免（#15）、R23 子串触发（#14）、staging 残留（#17）、re-keying 两件（#6、#18、§1.5 #13）、6.5 段跳过条件（§1.5 #12）、词典形译名（#16）、`stripMechanical` 的副作用（§10 #20 ⑥）。
- 新登记：
  - 已交付目录里重跑 CLI 会改写可重建的产物（清单、合并稿、投影、`status.md`）并往 `verify-results.json` 追加记录——只读靠纪律；程序这一批只管住"重入终检丢人工段"这一件。
  - Step 5「译文独有代码（疑似误改）」：原文被 Jina 拉平、译文补围栏时属预期（wsp 3 条），措辞可改成"原文没有对应的围栏块——译者补的围栏请人工确认"。
  - 括注重复豁免粗体标签行之后仍会报的行内括注：图表标签的限定语（soai 的 `（GPT-5.5）`）、逐字保留的图注原话（com）。
  - 候选噪声：`PAGE`（cct 站点导航残留）、`Maintain`（sdlc 生命周期列表里的词）——零信任要求显式落位，设计如此；成本是 Step 2 多写两行 keep-list。
  - 重复 dispatch 误烧一轮冻结窗补审（wsp REPORT）：操作失误；两条派发事件机械上分不出"误发"。

## 6. 待裁定（v0；每件：选项用白话、建议、为什么）

| # | 事项 | 选项 | 建议 | 为什么 |
|---|---|---|---|---|
| ① | 清单 ① 把专名 / 标识符里的命中另列、不计入残留数（S32） | 做 / 不做 | **做** | 39 处里 37 处是专名、0 处真漏译；不做的话每个新运行的决策 subagent 都要为十几条假命中逐条写不采纳。代价：行文中大写的概念词（"Agent 数量"这种）会被归到专名那一层——它仍在清单上，只是不计数 |
| ② | Step 5 括注数告警改按"译者加的括注"计（S33） | 做 / 不做 | **做** | 21 / 30 出声的告警没人看；改后 3 / 30，剩下的正是逐句补英文原话的"过注"。阈值与 brief 键不动 |
| ③ | 括注重复不判粗体标签行（S34） | 做 / 降为 WARN / 不做 | **做** | 界面标签的英文是标签的一部分，不是术语括注；原文自己就重复的标签，译文每处都带才是对的（wsp 那次为了迎合同类规则把单元改得不一致）。降为 WARN 治不了"退回裁定"；不做则界面多的文章每个都撞 |
| ④ | "审校派发 > 90"重评线退役（S35） | 退役 / 改按 chunk 数标定 / 不动 | **退役** | 它是提案 §12 为一次性迁移设的观测点，4 / 5 个真实运行过线；派发量由文档大小决定，不是返工成本。要留观测，补审占比才是对的量——那是另一张卡 |
| ⑤ | 终检重写 `REPORT.md` 时沿用旧件的人工段（S36） | 做 / 不做 | **做** | 重入终检是文档里的正当流程（术语统一轻命令），现在重入一次"异常与升级记录 / 遗留问题"就没了（拷贝上实测 97 → 56 行）；没有旧件时输出不变 |
| ⑥ | `projectionFor` 认 `~~~` 围栏（S38；backlog #21） | 这一批顺手修 / 只补文档一句 / 都不做 | **顺手修** | 一行加一条用例，和候选视图用同一条正则；修了文档那句就不用补 |

另问：裁定之后要不要照批 D 的做法送三角色评审（架构 / 工程师 / QA）再定稿？**建议送**——这一批动的都是判定面和写盘，值得再看一眼；评审约需三个并行 subagent、20–30 分钟。

## 7. 判据草案（定稿后登记进 `scripts/test/README.md`）

| # | 判据 | 防什么 |
|---|---|---|
| TE1 | ① 主表只列"正文裸英文"并带出处；专名 / 标识符里的命中另列、不计入；元信息行与 HTML 注释不进视图；③ 只列译文多出来的跳级；⑥⑦ 取样不含围栏 / SVG / 行内代码 / HTML 注释 / URL / YAML 头 | 把专名当漏译；原文如此的跳级；给决策者看 SVG 源码 |
| TE2 | 括注数告警按 `max(0, 译文非机械类 − 原文括号组)` 判，阈值不变；FAIL 项一条不变 | 告警常开等于没有 |
| TE3 | 粗体标签行上的括注不进同 chunk / 跨 chunk 重复判定；同一术语有一处在行内照判；机械类豁免不变 | 界面标签被当成重复括注 |
| TE4 | 重评线不再出声、`dispatchTotal` 仍在；已交付的运行不出对账 WARN，未交付的照出 | 过了期的观测点；git 拉取后的假告警 |
| TE5 | 已有 `REPORT.md` 时，重跑后人工尾段逐字节沿用、机器段与没有旧件时相同；取不到人工尾段时输出不变 | 重入终检丢掉交付报告的人工段 |
| TE6 | M1 / M2 / M4 三个变异各恰红一条 | 候选视图的两步剥离与终检门槛下沿没被钉住 |
| TE7 | 带对齐冒号的分隔行不成条目；「结论：跳过」判无实质结论；`~~~` 围栏里的词不进投影 | 三处零发生的边界 |

## 8. 基线影响（既有断言或夹具被改变，而不是新增）

- `status.test.mjs`："S2⑦ 派发计数 >90 WARN"整条删除（④ 选退役时；`scripts/test/README.md` 的 P3 行同删）。
- `verify-mech.test.mjs`：括注数告警的既有用例若夹具原文自带括号，期望值要按新口径改（以实现时的红绿清单为准，登记为明示例外）。
- `consistency.test.mjs`：① 的既有夹具若命中词是大写专名，期望从主表挪到专名那一层；⑥⑦ 的夹具同理。
- 其余只追加。条数变化：501 → 501 + 新增 − 1。

## 9. 约束

- 测试严格串行、一次一个文件；低内存机器，subagent 至多 2–3 个（评审时）。
- 字节门：`SKILL.md` 19,927B（余 73B，这一批不动它）、`references/*.md` 单件 ≤ 6,000B（`terminology.md` 余 4B，不动）。
- 没有向后兼容分支；真实运行只读（先 `cp -a` 到 `/tmp`）。
- 版本号与 tag 等用户开口（D12）。

## 10. 过程

- 2026-12-23：用户对"规划下一批"开口 → 重读四份 REPORT 的"异常与升级记录"（无新货）→ 换角度：v0.7.0 的四个 CLI 在五份 `/tmp` 拷贝上重跑、逐类判读 → `measure-e.mjs` 六节 → 四个变异复做 → v0。
- 取证脚本出过一处窄处：[B] 第一版判 SVG 用的是 `<svg`，接缝取到的片段以 `</svg>` 收尾、没匹配上（量出 0）；YAML 头的段以 `---\ntitle:` 起头、也没匹配上。对照清单原文改了一次判法（各 1 处），复跑与手数相同（接缝 2 / 25、首段 5 / 30）。
- v0 第一稿把第 9 条立成"已交付目录里终检与 Step 5 不落盘"；核对 SKILL.md 时发现它和"交付后"的术语统一轻命令打架（轻命令就是要重入终检、重跑 Step 5）——改成 S36"沿用人工段"。
- 几条内联命令出错（读 Step 5 JSON 时把字符串当对象；两次路径写错；一条 jq 与一条 grep 在多字节文本上报错），按"出错就停"改用 `jq` 与直接命令，没有重写。
- 规划中途用户让"停在检查点"（现场是未提交的计划、取证脚本与 HANDOFF 的检查点注），回"继续"后改完计划里五处小订正（归类函数的入参、S34 第 4 条的措辞、S36 的边界、§0 两处措辞）再入库。
