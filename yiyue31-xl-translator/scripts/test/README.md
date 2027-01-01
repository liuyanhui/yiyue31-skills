# 测试套件（scripts/test/）

xl-translator 脚本层的统一测试目录，与源码分离（源码在 `scripts/<模块>.mjs` 与 `scripts/segment/`），随 git 管理。

## 目录结构

```
scripts/test/
├── run.sh                          # 统一入口：逐文件严格串行跑全部测试
├── README.md                       # 本文件
├── pm-review-anchor.mjs            # 测试备具（D42-A）：给旧写法的 pm-review 补锚，只对 /tmp 拷贝跑——不是 CLI，不在运行时封闭集里
├── unit/                           # 单元层：程序化合成夹具（确定性，不落盘），钉死算法行为
│   ├── segment.test.mjs            #   分段算法：fence 感知/拼接 sha/落带/R11-B/产物/CLI
│   ├── status.test.mjs             #   状态机（M1b+S2③④⑤+S3③④+S3①②⑤守卫+S3b riders）：推导/双段契约/统一物化/stale/动词/计数器/预算/CLI/冻结窗硬门/fixer 闭环/双计数器/events 原子写/撕裂容错/suspend 同事务/mtime 对账/冷启动卡/人话同源/RAM·水位·symlink 守卫/合并追加·目录 fsync·session-end 生产者/A2 守卫 env 解析/E2 free locale/A3 守卫注行/A4 resume 消解/E3+Q3 fsync 容错无泄漏
│   ├── import-draft.test.mjs       #   draft 导入（S2⑥+S3b）：版本戳拒旧格式/§7 边界执行/events 归档新建禁补记/幂等/探针小文档全流程/ARCH-A 重入收敛（①③④+②机械枚举 k=1..N）/ENG-3 失败码传播
│   ├── verify-mech.test.mjs        #   机械校验：原五+新四硬判、fork 源对照、CLI 冒烟
│   ├── merge.test.mjs              #   合并（M1c）：M1-M7 纯函数与病态输入、CLI 冒烟
│   ├── derive-bilingual.test.mjs   #   双语派生（Phase 1）：B1-B8 纯函数与病态输入、CLI 冒烟
│   ├── probe.test.mjs              #   探针生成（M1c+S2⑦）：四维覆盖/虚拟 NN/确定性/truth 落盘与防覆盖/--run 新轮命名/伪报告命中正反
│   ├── final-gate.test.mjs         #   交付门（M1c+前置①③）：重执行/完备性/G3/R23/标题锚/G4/R15/探针/元信息头/R8-c
│   ├── handoff.test.mjs            #   交接包机器件（M3 前置④+S3b）：glossary 解析/单复数归一/词边界投影/语境段/幂等/风格卡投影 BOM（SP3/E4）
│   ├── termbase.test.mjs            #   术语地基（术语一致性批 A）：glossary 表头/候选提取与候选件/落位判定与覆盖关卡/括注重复/停用表（运行时脚本 termbase.mjs 不在本树）
│   ├── consistency.test.mjs        #   统稿清单（M3 前置②）：fork 三项继承 + 标题锚对/间距/接缝/文风拼料
│   ├── word-counter.test.mjs       #   字数统计（M3 前置②）：bytes 判据/中英分项/CLI --json
│   └── sizes.test.mjs              #   三档尺寸断言（S2+S3b 守卫 env 钉死）：SKILL.md ≤20KB 硬上限 / references ≤6KB/件 / fixer·审校单元包 ≤40KB（夹具实测口径）
└── regression/                     # 回归层：git 管理的真实文档夹具，钉死真实世界回归
    ├── segment.regression.test.mjs
    ├── merge.regression.test.mjs   #   M1c：真实译文快照 × 合成场景装置（M1-M7）
    └── fixtures/
        ├── single/  single-NN.md   # 无需切割（总长 ≤ max，单 chunk 是正确形态）
        ├── few/     few-NN.md      # 切成 2-10 个 chunk
        ├── many/    many-NN.md     # 切成 ≥11 个 chunk
        └── merge/                 # 行为场景型（M1c）：happy/partial/residue/broken/case-NN 工作目录快照
```

## 怎么跑

```bash
bash scripts/test/run.sh                    # 全部（推荐，逐文件串行）
node --test scripts/test/unit/segment.test.mjs          # 单跑一个文件
node --test scripts/test/regression/segment.regression.test.mjs
```

**串行纪律**：不用 `node --test <目录>`（多文件并行起进程，1.87GB 内存机器 OOM 风险）；单文件内部 node:test 默认串行，一次一个文件即全程串行。

**布局要求**：整套要在 monorepo 根的布局下跑——`yiyue31-xl-translator/` 的上一级得有兄弟技能 `yiyue31-translator/`（`verify-mech.test.mjs` 在模块顶层引它，单拷一个目录时那个文件整个加载失败，不是用例本身的问题）。

## 两层分工

| | unit/ | regression/ |
|---|---|---|
| 夹具 | 程序化合成，跑时生成进临时目录 | **真实文档，git 版本化**（换真料不换标准） |
| 钉什么 | 算法行为（边界条件、病态输入、关卡退出码） | 真实世界回归（真实标题结构/围栏/表格） |
| 为什么 | 合成样例可精确构造病灶 | 旧 doc_segmenter 的事故（64KB→56 碎片、围栏内 `#` 误判标题）只发生在真实文档上 |

## 回归夹具契约（可替换 / 可增补，评估标准不变）

- **命名**：`<类>-<NN>.md`，NN 两位连续编号；测试按目录自动发现，**新增文档零改码**。
- **替换**：同名覆盖即替换（文件名固定，方便后续换新料）；替换后必须仍满足所在类的角色判据，否则测试 FAIL 提示放错类。
- **增补**：往对应类别目录加 `<类>-<NN>.md` 即被自动纳入。
- **来源**：全部为真实单篇文档（不拼接、不改写内容），当前取样：

| 夹具 | 来源 | 大小 | 角色 |
|---|---|---|---|
| single-01.md | 6-months-to-live-for-open-models | 10.7KB | 单 chunk |
| single-02.md | compaction-in-pi | 7.3KB | 单 chunk |
| few-01.md | **AI-Native-SDLC-playbook（53 碎片事故原文，Yiyue 指定反例）** | 64KB | 5 chunk（旧方案同文 56 碎片） |
| few-02.md | abc-legal-builder-agents | 16.1KB | 2 chunk（刚过 max 的边界例） |
| many-01.md | harness-v2 | 233.5KB | 23 chunk（含 1 个结构性不可合并尾块） |

## 固定评估标准（S1-S8，结构性判据，与具体文档无关）

回归层对每篇夹具套用同一套标准——**换文档、加文档，标准不变**：

| # | 判据 | 防什么 |
|---|---|---|
| S1 | 关卡退出码 = 0（含拼接 sha === 原文 sha 硬关卡） | 任何路径静默失败 |
| S2 | 测试独立复读全部 chunk 按 NN 序拼接，字节级 === 归一化原文 | 偷删/改写分母（只信 run 内部关卡 = 既当运动员又当裁判） |
| S3 | 命名全部匹配 `chunk-<NN>[X]-<slug>.md`，NN 从 01 连续无跳号 | 命名漂移破坏 status/final-gate 的 glob 分辨规则 |
| S4 | 磁盘 chunk 数 === manifest 表登记；manifest 落盘存在；progress.json 不再写出（status.md 吸收，2026-08-31） | 产物间不一致 |
| S5 | 非原子 chunk ≤ max（15KB）；原子 X 免（超限即其形态，R11-B） | 散文超限（审校半块甜点区被破坏） |
| S6 | 非原子 chunk ≥ min（8KB）；唯一豁免 = 末 chunk 且并入前包超 max（结构性不可合并） | **碎片病**（旧方案 66 字节 chunk 的直接死因） |
| S7 | 数量角色：single = 1；few ∈ [2,10]；many ≥ 11 | 类别判据 + 粗粒度总量回归 |
| S8 | chunk 数 ≤ ⌈总字节 / min⌉ | 整体碎片化回归（数量上界兜底） |

S6/S8 的豁免与上界都是**结构性**的（由贪心装包 + 尾块回收的算法性质决定），不是对某篇文档调出来的魔法数——所以标准可以固定不变。

## 行为场景类回归契约（merge 型，M1c 落地）

**契约先行登记（2026-08-31 Yiyue 裁决），测试本体随 `merge.mjs` 交付落地——不为不存在的脚本写死代码。**

与切割层两点适配：

1. **类别按输入形态（行为场景），不按尺寸**——合并的正确性取决于输入集合的形态，不是文档大小；
2. **夹具 = 真实译文 + 合成脚手架**——译文文本用真实中文（refined-stock 既有译文，含真实围栏/表格/术语形态）；场景装置（verify-results.json 等筛选依据）天然只能合成——它就是被测对象。

```
regression/fixtures/merge/
├── happy/case-NN/      ← 全 passed 快照 → 正常合并
├── partial/case-NN/    ← 部分 stale/未过审 → 只收 passed
├── residue/case-NN/    ← «» 残留 → 必须拒绝
└── broken/case-NN/     ← 缺 chunk/乱序/sha 不符 → 非零退出报错
```

每个 case 是一个微型工作目录快照（`translated-chunks/` + `manifest.md` + `verify-results.json` 等），目录自动发现，加 case 零改码——与切割夹具同契约。

**固定评估标准 M1-M7**（结构性判据，换 case 不变）：

| # | 判据 | 防什么 |
|---|---|---|
| M1 | merged 字节 === passed chunk 按 NN **数值序**拼接（禁字典序，R29） | 顺序错乱 |
| M2 | 收录集合恰好 = 最新 verify passed（多一少一都 FAIL） | 带病混入 / 漏收 |
| M3 | «» 残留 = 0，且清标动作有记录 | 临时标记漏进交付物 |
| M4 | 产物名不命中 deliverable 模式 | R12 半泄漏 |
| M5 | 同输入重跑字节相同（无时间戳 / 无随机） | 不可复现 |
| M6 | 输入损坏（缺 chunk/乱序号/sha 不符）→ 非零退出 + 可操作报错，绝不静默拼残稿 | 静默残稿（最恶） |
| M7 | 合并零改写：无 BOM / 无 EOL 改写 / 无 `"\n\n"` 插入（旧 doc_segmenter 同款拼接病） | 组装即篡改 |

## 派生视图判据（derive-bilingual 型，Phase 1 落地）

**契约先行登记（HANDOFF §3），测试本体随 `derive-bilingual.mjs` 交付。**

被测对象 = PASS 后的只读派生视图（交付物 × 原文机械交错），非管线产物、非交付物——判据围绕
“只读、精确、宁降级不误导、幂等”四性。固定判据 **B1-B8**（结构性判据，换 workdir 不变）：

| # | 判据 | 防什么 |
|---|---|---|
| B1 | 只读纪律：唯一产物 `translated-<title>-bilingual.md`，绝不写交付物/原文/chunks/译文 | 派生反噬管线 |
| B2 | chunk 配对精确：manifest NN 连续 + manifest sha × chunks/ 实文件 + translated 存在性；配对失败非零退出 | 静默错配交错（比不交错更害读者） |
| B3 | 交付物 sha ≠ REPORT 锚（疑手改）→ 照跑 + WARN 一行（派生只读不覆盖交付物） | 派生路径误触手修询问 |
| B4 | fence 感知节切分：锚开优先锚行配对（`*English*` 剥星号逐字 === 原文标题，一对一）；锚关或任一锚行缺失 → 整 chunk 回退标题顺序配对；标题数不等 → 整 chunk 降级对照 | 围栏内 `#` 误判；错序交错 |
| B5 | 节内块按序配对（protectedRanges 整块 + 空行分段）；块级指纹 = 代码块逐字相等 + isCode 一致；节级指纹 = URL 集合相等；不符 → 该节降级节级对照 | 按序错配的交错（宁降级不误导） |
| B6 | 交错格式：元信息头仅文件头一次（交付物头部照抄至首个 `---` + 引用块内追加双语版行）；锚行原样保留（锚关时插英文标题行——英文标题信息恰好一次）；只交错不改动任何块内容 | 交错即篡改 |
| B7 | 幂等：同输入重跑字节相同（无时间戳无随机；头部源交付物 sha 是确定性字段） | 不可复现 |
| B8 | 降级清单随输出可见：文件尾注释 + stdout + 对齐覆盖率 | 静默降级 |

## 终检判据契约（final-gate 重执行清单——S2① 自 SKILL.md Step 10 迁入）

SKILL.md Step 10 只保留指针与运行时纪律（半径分级/PENDING-USER/固定顺序）；**判据清单的权威登记在此**——改判据 = 改 `final-gate.mjs` + 本表 + 对应用例，三处同步。术语一致性批 A 新增的两项终检——`term-coverage`（2.5 段：候选覆盖零信任重推导）与 `annotation-dup`（6.5 段：括注重复）——登记在下文 `## TC-A 判据` 的 TA5、TA8。

术语一致性批 B 新增的终检判定登记在下文 `## TC-B 判据` 的 TB8（文案逐字照 `final-gate.mjs`）：① 两项新 FAIL `return-merged` / `return-format`（第 2 段：译者回传台账，与 Step 5 同参——术语表 / 登记表 / `termbase/return-chunk-<NN>.md`，回传件缺失按空台账、不抛；`verify()` 的登记类 FAIL **逐条落 fails、不截断**，其余 FAIL 仍合成一条 `verify`）；② **登记类半径**（第三档，文案档）：fails 里只有登记类检查（`term-coverage` / `return-merged` / `return-format`）时，摘要 / pending.md 菜单 / REPORT 结论写「登记类：补登记后重跑终检（回传类先重跑 Step 5）——不作废译文、不重审」，混有别的 FAIL 时照旧两档（scoped / global）；退出码、`radius` 字段与"连续 FAIL ≥3"计数照旧；③ 两条新 WARN（只 WARN 不 FAIL）：不合规的回传件（原因三选一，逐字：命名不是 return-chunk-<NN>.md 的两位补零规范形 / NN 不在 manifest 里 / 该 chunk 还没有译文）每个一条 `回传件 termbase/<file> 不合规（<原因>）——终检没有按它判，改名或删除`；路径在场却读不出 `回传件 termbase/<file> 读不出来——终检按空台账判，检查文件类型 / 权限`。

| # | 判据 | 防什么 | 钉死用例（unit/final-gate.test.mjs） |
|---|------|--------|--------------------------------------|
| F1 | 机械校验全项重跑（verify 同参；R8-c 投影从 glossary × 原文重推导，不信任落盘投影） | 删投影灭判 / 流水造假 | "重执行：篡改译文数字…"/"R8-c 零信任" |
| F2 | merged 重导出 diff（assemble 纯函数；归因：chunk 可归因→scoped，全净→global） | merge 后偷改 | "重执行：篡改 merged 本体" |
| F3 | 拼接 sha 复核（chunks/ 按 NN 数值序 === 原文；manifest 钉死） | 偷删/改写分母 | "重执行：篡改分母" |
| F4 | 完备性矩阵：4 维 × **逐节** sha（首审报告 `sec:` 表命中 或 delta 单节报告头 sha 命中；**未变节豁免不级联**；准确性缺失 = 无条件 FAIL） | 报告缺/旧不送审就交付 | "完备性"两用例 + S2① 节级豁免用例 |
| F5 | 报告签名扫描：undersize（阈值 = 240B × unitKB/4，下限 120B——按**整 chunk/节/探针**单元缩放）+ 跨报告同内容模板签名 | 批量盖章 | "签名：undersize…模板签名" |
| F6 | G3 括注对账（译文括注集合 === 台账保留 ∪ R23 必兑现，双向相等；空集对非空台账 FAIL） | 未裁定括注/空洞合规 | "G3" 用例 |
| F7 | R23 精选表兑现（右值（左值）紧邻括注形态；无文件 = 无输入不报错） | 金句不兑现 | "R23" 用例 |
| F8 | 标题双语锚硬判（fence 感知分母；中文行 + 次行锚逐字 + 级别序列；brief 关闭随披露跳过） | 锚漂移/删锚 | "标题锚" 两用例 |
| F9 | G4 冷读覆盖矩阵（逐 chunk sha）+ pm-review 选样集重推导（每 5 抽 1 + 升级/接缝必抽；五维无 SKIPPED） | 挑软柿子/冷读缩水 | "G4" 用例 |
| F10 | R15 pm-review 逐 chunk 内容锚不豁免（S46 / TC-G-02，2027-01-02）：每条选样行 `- chunk <NN>@<12hex>: <结论>` 带该 chunk 译文的 sha12，终检逐行比——缺锚 / 锚格式错 / 指向不存在的 chunk = global，锚过期 = scoped 该 chunk 并点名「行上 X ≠ 当前 Y」；头部的 merged-sha 不再参与判定；漏抽照旧按 G4 报 | 旧稿结论携入；一处改动让整份 pm-review 作废、非必抽行带着旧结论溜过 | "TG2-1" 至 "TG2-7"；测试备具 `pm-review-anchor.mjs`（D42-A，给旧写法的拷贝补锚）："TG2-8 / TG2-9" |
| F11 | 探针命中（truth 比对源侧；每维度每 run ≥1；缺报告/未命中 = FAIL） | 审校有效性无证据 | "探针" 用例 |
| F12 | 报告头三行机器解析（`sha:/model:/time:`(+`sec:` 表)——status.mjs `parseReportHead` 同源） | 头部契约漂移 | status 用例（S2② 头三行解析） |
| F13 | C4 抽核（S2②）：dispatch 事件 `detail` 携带的 c4 口径 × 当前报告 sha 表一致（或被更晚同单元派发/invalidate 取代）；随机抽 ≥3、`--seed N` 同 seed 同抽样；结果落 events detail | 口径漂移/偷换单元/报告未 certify 所派发内容 | final-gate 用例（S2② C4 抽核） |

## 尺寸三档判据（sizes，S2 落地；口径 = 十进制 KB=1000B）

| 档 | 判据 | 防什么 |
|---|---|---|
| 1 | SKILL.md ≤ 20,000B 硬上限（批末交付态口径；16,000B 软目标仅 WARN） | SKILL.md 无界回胖（③v4-3） |
| 2 | references/*.md 单件 ≤ 6,000B（glob 全量，新增件自动纳入） | 懒加载预算失守 |
| 3 | fixer 包（--verb fix 实测物化）与审校单元包（staging 单元 + chunk 原文 + 附件预算 6,700B = 风格卡投影 ≤2,000[S3 已落地] + handoff 投影 4,300[S16：5 个已交付运行的投影带义项后的峰值 4,216B 上浮到整百——实测峰值，不是上界] + brief ~400；夹具实测口径约 34,685B）各 ≤ 40,000B | 单元包超上下文预算（③v4-5；超限出口=首审切半/分维派发） |

## 风格卡投影判据（S3 §3 注落地）

**判据权威登记于此**——改判据 = 改 `handoff.mjs`（`renderStyleProjection` 纯函数 + runHandoff 第三机器件）+ 本表 + 对应用例，三处同步。消费口径：审校单元包附件自此用本投影（≤2KB），**卡全文仅进主上下文**（§5 红线：卡 7,036B 全文进每包属超红线）。

| # | 判据 | 防什么 | 钉死用例 |
|---|------|--------|----------|
| SP1 | 确定性蒸馏 ≤2,000B：全标题逐字保留（原顺序）+ 每节首条内容行（列表前缀原样、>80 字符截断加 …）+ 超预算自最后一个节起逐节弃内容行（标题保留）直至达标 + 尾行截断披露（`源卡 N B → 投影 M B`，未截断也附同款——披露口径统一）+ 源卡 sha 锚；同输入重跑字节相同（幂等，无时间戳）；产物恒 ≤ budget 字节 | 卡全文进审校包超 §5 红线 / 投影不可复现 | unit/handoff.test.mjs "SP1…"（含收紧预算驱动弃内容路径）；unit/sizes.test.mjs 档 3b（>6KB 合成卡 → renderStyleProjection 实测 ≤2,000B、全标题与 sha 在场、ATTACH = 风格卡投影实测 +4,300+400 ≤6,700） |
| SP2 | handoff.mjs 第三机器件：工作目录有 style-card.md → `handoff/style-card-proj.md` 落盘（入 generated 与 --json 结果，附字节数），既有 projection/context 两件不回归；缺卡 → warns 提示且不阻断（exit 0）、投影不落盘 | 缺卡硬失败阻断交接 / 第三件与既有件相互回归 | unit/handoff.test.mjs "SP2…" |

## 冻结窗判据（S2③ 落地）

**判据权威登记于此**——改判据 = 改 `status.mjs`（`FREEZE_STAGES`/`FREEZE_ROUND_MAX` 常量区、冻结窗队列/派发/计数派生）+ 本表 + 对应用例，三处同步。G2 rider 口径：本表是**两批既有用例的判据契约补登记**（非新用例）。

| # | 判据 | 防什么 | 钉死用例（unit/status.test.mjs） |
|---|------|--------|----------------------------------|
| FR1 | 冻结窗开启 = 统稿完成后（`FREEZE_STAGES` 一处可调：cold-read/pm-review/final-gate） | 窗口起点散落各处漂移（统稿前误冻结漏修 / 窗晚开漏计数） | （由「S2③ 冻结窗复欠队列…」前置断言隐式覆盖：统稿完成 → global=cold-read 且人话段披露冻结窗；常量本身无具名用例） |
| FR2 | 补审轮派发批口径：冻结窗内一次补审派发批 = 一轮 freeze-round 事件；计数器事实源 = 事件流派生（freezeRounds）。S45（TC-G-01，2027-01-02）：只有含"上一个已记轮的冻结批之外的单元（身份带正文 sha）"的派发批才记——同一轮原样重派不记、人话写明（`state.freezeRedispatch`）、已 2/2 时也放行 | 轮次凭会话记忆/渲染口径计数（重启丢轮或重复计）；手滑或审校中止后的原样重派烧掉 ≤2 的硬门 | 「S2③ 冻结窗复欠队列…」（批落 1 条 freeze-round）；「GR3 ENG-1 dispatchEventsBatch 纯函数…」「GR3 ENG-1 集成…」（同批原子落流）；「TG1-1」至「TG1-6」（重派不记、判新单元的边界、硬门改序、wsp 事件流节选） |
| FR3 | 项目级 ≤2 硬门：超限 dispatch exit 3 + pending.md 上报 + 不物化 + 不追加派发事件（suspend 事件落流） | 冻结窗补审无限膨胀（点名修复变相重译） | 「S2③ 冻结窗补审轮 >2 硬门：第 3 轮 dispatch → 非零退出 + pending.md 上报 + 不物化」 |
| FR4 | 双计数器不挤占：freezeRounds（项目级）与 reviewRounds（per-chunk 修复环轮）分开派生；修复环每 chunk ≤3 超限停 chunk 登 residue、项目不停 | 两轮互占额度（冻结窗轮耗尽阻断正常修复 / 修复轮虚增冻结窗轮） | 「S2③ 双计数器不挤占：冻结窗轮已耗 2 不影响 per-chunk 阶段派发；fix/freeze-round 分开派生」＋「S2④ 修复环轮每 chunk ≤3…」（residue 停修半段） |
| FR5 | 窗内修复优先级：变化节 × 4 维补审队列优先于全局动作（pm-review 等），复欠清零才回全局；阶段退回到 translate / adjudicate / verify 的 chunk 更先（TC-B-09：`buildQueue` 在所有全局阶段先给它的动作，人话段此时不写"全部过审"） | 点名修复的复欠被全局动作插队（欠账沉到终检才爆） | 「S2③ 冻结窗复欠队列…」（action 空〔S3b Q1 补字面断言 `queue.action === null`〕、队列 = s2×4 维；复欠清零回 pm-review） |

## fixer 闭环判据（S2④ 落地）

**判据权威登记于此**——改判据 = 改 `status.mjs`（`fixDispatch`/`renderFixerPkg`）+ 本表 + 对应用例，三处同步。G2 rider 口径同上：既有用例的判据契约补登记（非新用例）。

| # | 判据 | 防什么 | 钉死用例 |
|---|------|--------|----------|
| FX1 | `--verb fix` 物化 fixer 包 `staging/fixer-chunk-NN.md` = 定位块（sec 表，c4 同构）+ 译文全文 + FAIL 报告全文（主上下文不进报告）；`--dims` 选维；fix 事件计轮 | 主上下文被报告全文撑爆 / 修复无定位无依据 | 「S2④ fixer 包物化：报告全文+译文+定位块进包；--dims 选维；fix 事件计轮；入参校验」（unit/status.test.mjs） |
| FX2 | 全链路 FAIL → fixer → verify 真跑 → 复欠 = 变化节 × 4 维 → done（事件流 fix/verify-pass/dispatch 各环节在场） | 机制各自为绿、链路断点（修了没验、验了没复欠） | 「S2④ 全链路：FAIL→fixer→verify→复欠（事件流各环节在场；verify 事件由 verify-mech CLI 落流）」 |
| FX3 | 修复环轮每 chunk ≤3：超限停该 chunk + 登记 residue-chunk-NN.md + residue 事件、项目不停（无 pending.md；已停修 chunk 拒再派修复） | 无限修复循环 / 单 chunk 拖死整个项目 | 「S2④ 修复环轮每 chunk ≤3：第 4 次物化被拒 → 停该 chunk + residue 登记，项目不停」 |
| FX4 | 包尺寸 ≤40,000B（sizes 档 3a：max 尺寸译文 + 四维报告全文实测物化）；fixer 按真 chunk 派发（`--nn` 须在 manifest——探针虚拟 NN 进不了 fixer）、chunk 原文不占包 | 包超上下文预算 / 探针混入修复流 | 「档 3a：fixer 包 ≤ 40,000B（max 尺寸译文 + 四维报告全文，--verb fix 实测物化）」（unit/sizes.test.mjs）；"探针不进 fixer"由「S2④ fixer 包物化…」入参校验断言覆盖（nn 不在 manifest exit 1；S3b Q4 补真实探针 NN 901 字面断言——原以 nn=99 替身） |

## 事件流事务判据（events/pending 同事务，S2⑤ 落地）

**判据权威登记于此**——改判据 = 改 `status.mjs`（events 收口/对账）或 `final-gate.mjs`（suspend 调用点）+ 本表 + 对应用例，三处同步。防造假红线：事件流**禁补记**——原子写只改写入机制不补历史；对账只检测不回填（无载荷历史 suspend 只 WARN 不重建）。

| # | 判据 | 防什么 | 钉死用例（unit/status.test.mjs） |
|---|------|--------|----------------------------------|
| E1 | events 原子写：追加 = 旧全文+新行 → tmp+fsync+rename 一次性替换；任一中断时刻文件均为完整行集合；遗留 `.tmp` 下次写入覆盖清理 | 中断撕裂行（③v3健3；①7 断档） | "appendEvents 原子写…" |
| E2 | 撕裂尾行容错：读侧不可解析行 WARN+忽略（尾行=撕裂遗留 / 中段=疑似外部改写），完整行照常解析、不阻塞；追加侧遇撕裂尾补换行隔离，不改写历史字节、不吞并新行 | 历史撕裂死锁 / 撕裂行吞并新行（①7） | "撕裂尾行容错…"、"撕裂尾行追加隔离…" |
| E3 | suspend/pending 同事务：suspend 事件（携 pending.md 全文载荷）先原子提交 → pending.md 原子物化；中断半态（事件在、pending 缺）由 `scanWorkdir` 对账自愈重建；**suspend 后 pending.md 必在** | suspend 不落 pending（①6） | "suspendTxn 同事务…"、"同事务自愈…" |
| E4 | 同事务反例：提交点故障注入（rename 恒败）→ 事件与 pending 均不在，不留半套状态；无载荷历史 suspend 只 WARN 不重建 | 半套状态 / 凭空伪造重建 | "同事务反例…"、"历史无载荷 suspend…" |
| E5 | §9 mtime 对账兜底：未交付的运行上，脚本同进程成对产物（merged-draft / verify-results / staging / 双语版）mtime > events 末事件时间戳 → WARN（人话 + `--json` state.warnings 同源）；只 WARN 不阻塞；对齐后不 WARN；已交付的运行（交付物在场）不审计——mtime 分不清 git 检出与真活动，在那里只剩噪声（交付后仍有的活动靠流程自己留痕：Step 5 的 verify 事件、终检的事件） | 有活动未落流的断档（①7；§9 REPORT 声明基准兜底）；已交付目录里 git 拉取刷出的假告警 | "§9 mtime 对账…"、"TE4-2…"、"TE4-3…" |

E5 审计集口径：agent 步调产物（reviews/adjudications/translated-chunks/chunks/manifest——事件配对跨步延迟，中间态晚于末事件属正常）与按设计晚于事件的视图/旗标件（status.md/pending.md/REPORT.md）不入集，防常态误报；末事件时间戳取实读文件尾（本次 run 已追加事件计入，防自误报），1s 容差吸收文件系统时间戳粒度。

## draft-import 判据（S2⑥ 最小实现）

**判据权威登记于此**——改判据 = 改 `import-draft.mjs` + 本表 + 对应用例，三处同步。边界清单权威 = 提案 §7（受/拒/隔离/重建逐产物；缺省 = 未列产物默认隔离 WARN 不导入）；真实目录迁移（P1 实跑）不属 S2⑥——本批只交付机制+用例。防造假红线：events **禁补记**——旧流整体归档不迁移，新流自零新建（首事件 = `import`）。

| # | 判据 | 防什么 | 钉死用例（unit/import-draft.test.mjs） |
|---|------|--------|----------------------------------|
| D1 | 版本戳：status.md 头 `schema:` 行（`SCHEMA_VERSION` 与 renderStatus/parseStatusSchema 同源）；导入源 status.md 无戳（旧格式）或版本不识 → **非零拒收且零副作用** | 旧状态混入（"delivered" 系误报——§7 status.md 行；跨版本迁移属 S4①） | "D1 旧格式 status.md…"、"D1 version 在场…" |
| D2 | §7 边界数据驱动执行（`classifyEntry` 首匹配）：受类原样保留；拒类 sibling 归档 `-r1`（reviews→reviews-r1/、events.jsonl→events-r1.jsonl、verify-results→-r1.json）；隔离类 + 未列缺省入 `quarantine/`（缺省附 WARN）；staging 清空 | 半块锚/混存证据伪装可迁移（§7 拒类理由）；来历不明件静默混入 | "D2-D4 边界执行…" |
| D3 | events 禁补记：旧流归档逐字节保留不迁移；新流自零新建（首事件 = import，携对账明细）；幂等重入（首事件=import → 跳过移动不追加） | 凭空续写历史事件（防造假红线）；重复导入重复归档 | "D2-D4…"、"D3 幂等…" |
| D4 | verify-results 强制重跑：归档 ⇒ 全部 chunk 推回 verify 阶段（status 派发口径强制重跑） | 混存 verify 结果被继承（§7：混存不可信，重跑 S4④ 分档前口径） | "D2-D4 边界执行…"（stage=verify 断言） |
| D5 | 探针小文档全流程：导入 → status 可派发 → verify 重跑 → dispatch（真+探针同构物化）→ 伪审校报告落位 → truth 命中（正反）→ 状态机推进至 **ready-merge**（覆盖深度止于此；merge 后归既有 merge/final-gate 用例域） | 机制各自为绿、链路断点 | "D5 探针小文档全流程…" |

## probe 新 run+truth 判据（S2⑦ 落地）

**判据权威登记于此**——改判据 = 改 `probe.mjs` + 本表 + 对应用例，三处同步。§7 probe truth 行：旧 run 的 truth 拒（新 run+truth，`--run <name>` 命名）。

| # | 判据 | 防什么 | 钉死用例 |
|---|------|--------|----------|
| P1 | `--run <name>` 新审校轮新 run 命名（soai-r2 形态）：truth 落 `<name>.json` 四维齐、虚拟 NN 段不变、同 run 重跑拒绝（防覆盖）、同 run 跨目录生成字节相同（缺省 seed = runId 哈希） | 新轮混用/改写旧 run 的 ground truth | unit/probe.test.mjs "S2⑦ --run soai-r2…" |
| P2 | `--probe-truth` 伪报告命中：报告含 expectedHit → `probeCheck` 零 FAIL；缺报告 = 直接 FAIL；未含 expectedHit → 未命中 FAIL 并披露期望串（注入已知缺陷被 truth 抓到；链路级正反另见 D5） | 审校有效性无证据 / 漏抓伪装通过（R20/F11） | unit/probe.test.mjs "S2⑦ --probe-truth 伪报告命中…" |

## 冷启动卡判据（S3③ 落地）

**判据权威登记于此**——改判据 = 改 `status.mjs`（`renderColdStart` + run() dispatch 收尾再生点）+ 本表 + 对应用例，三处同步。冷启动卡 = `handoff/cold-start.md` 机器生成的交接卡（**物化视图，可删可重建**；重跑覆盖）：`--verb dispatch` 收尾时与 status.md 同源再生（无论本轮是否实际物化），供新会话零记忆冷启动；守卫出口的再生点随守卫批次接入。

| # | 判据 | 防什么 | 钉死用例（unit/status.test.mjs） |
|---|------|--------|----------------------------------|
| CS1 | dispatch 自动再生：`--verb dispatch` 收尾写 `handoff/cold-start.md`（目录缺则 mkdir -p）；头部含机器生成披露、再生时间、产物指纹（`fingerprint(inv)`——与 status.md 同源）、数据源披露；欠账表逐 chunk 行（nn 两位/stageCn 中文/stale 节 id 逗号串或 `-`）**直接派生自 state.chunks**（--json 输出的同一对象，不重扫文件系统）；下次动作行 = 人话下次口令同源（继续翻译 \<title\>） | 冷启动卡与状态机双源漂移（会话记忆依赖回潮；第二事实源） | "CS1 冷启动卡自动再生…" |
| CS2 | 视图新鲜：两次 dispatch 间状态变化（补齐 delta 报告清欠）→ 再生的欠账表反映新状态（整体重写覆盖，非增量追加）；本轮无可物化单元也再生 | 陈旧视图误导续跑（读到已清欠账重复派发） | "CS2 冷启动卡视图新鲜…" |

## 人话同源判据（S3④ 落地）

**判据权威登记于此**——改判据 = 改 `status.mjs`（`plainLines`/`viewStats`/`plainSelfCheck`/`secFresh`/`suspendUnresolved`）或 `final-gate.mjs`（secFresh import 消费）+ 本表 + 对应用例，三处同步。

| # | 判据 | 防什么 | 钉死用例（unit/status.test.mjs） |
|---|------|--------|----------------------------------|
| PL1 | plainLines 单一来源：人话段行构造整体提取为导出函数（统计量收口 `viewStats`），renderStatus 消费同函数——**输出字节不变**（重构非改文案） | 双份人话构造漂移（status.md 与冷启动卡/守卫各说各话） | "PL1 plainLines 与 renderStatus 同源…" |
| PL2 | 自一致性断言：`plainSelfCheck(lines, state)` 从 state（--json 同一对象）重推关键事实（done/total 进度分数、当前 chunk nn 与 stageCn、冻结窗轮次 freezeRounds/FREEZE_ROUND_MAX（行在场时）、residue 行、⚠ 行数 = warnings 条数）对 lines 断言——健康空失配、篡改报失配、失配 push 进 state.warnings（"人话自检失配：…"前缀，人话 + --json 双通道同源可见）且不改退出码；失配非持久（重推导即复原） | 人话与 --json 双通道静默分叉 | "PL2 plainSelfCheck…" |
| PL3 | suspend 史无 pending → PENDING-USER 菜单：`deriveState.suspendUnresolved`（未消解 suspend 判定与 reconcileSuspend cleared 扫描同款）为真而 pending.md 缺失 → 人话段输出与挂起态同款菜单（①继续 ②手修后继续 ③停止），前缀披露"挂起史未消解而 pending.md 缺失（历史事件无载荷不可重建）"；消解后不触发；常规挂起菜单不回归 | 无载荷挂起史静默丢失（状态机无出口卡死） | "PL3 suspend 史无 pending…" |
| PL4 | ARCH-B secFresh 单点收敛：节新鲜度判定（whole sec 表命中 ∨ delta 头 sha 命中）收敛为单一导出函数，deriveState 完备性 / buildQueue 冻结窗队列 / buildQueue review 队列 / final-gate 完备性矩阵四消费点同源；preamble-only（首标题前正文）/ 无标题全文 / 空节（标题后无正文）/ BOM 开头四态两侧同判（BOM 不产生两侧分歧） | 谓词拷贝漂移（status 判 fresh、终检判 stale 的对立裁判） | "PL4 ARCH-B 四态…" |

## 守卫判据（S3①②⑤ + ENG-1/2/4 落地）

**判据权威登记于此**——改判据 = 改 `status.mjs`（守卫信号/事件生产/writeAtomic）或 `cli-guard.mjs` + 本表 + 对应用例，三处同步。S3② 语义：**水位为主信号、budget 为兜底上限**（N 降级为保险丝——只改措辞与文档，budget 判定逻辑不动）。守卫信号 env 注入点：`GUARD_RAM_MB` / `GUARD_CTX_PCT`（测试经 CLI 子进程传 env 钉死正反；S3b〔E1+Q2〕起三测试文件〔status/import-draft/sizes〕顶部**无条件** `GUARD_RAM_MB="99999"` + 剥 `GUARD_CTX_PCT` + 自证行，真实系统读数不进断言路径；env 解析空串/纯空白视同缺省——RA2）。

| # | 判据 | 防什么 | 钉死用例（unit/status.test.mjs） |
|---|------|--------|----------------------------------|
| GR1 | S3① RAM 守卫：`availableRamMb()`（env `GUARD_RAM_MB` 可解析 ≥0 → 直接返回（注入点优先级最高）→ `free -m` Mem: 行 available 列（无则退 buff/cache）→ `os.freemem()` → null fail-open）< `GUARD_RAM_MIN_MB`(500) → dispatch 拒绝：不物化不追加 dispatch，appendEvents `session-end`(ram-guard:NMB) + cold-start.md/status.md 再生收尾，exit 4；env 钉死正反（1 → 拒 / 99999 → 正常物化；默认路径冒烟由 CS 用例覆盖不冲突） | 低内存机器派发打满 OOM 死机（CLAUDE.md 纪律） | "GR1 S3① RAM 守卫…" |
| GR2 | S3② 水位退出：`ctxPctFromEnv()`（env `GUARD_CTX_PCT` 0-100 有限数 → 值，否则 null）< `GUARD_CTX_MIN_PCT`(20) → 不物化但走正常收尾（mtime 对账 / status.md / cold-start.md 含"## 下次动作"），appendEvents `session-end`(ctx-watermark:N%)，exit 0（干净退出点）；缺省（未注入且本轮确要派发）→ WARN 放行（人话 ⚠ + `--json` state.warnings 同源）；≥20 → 正常派发无水位行 | 上下文耗尽硬截断丢交接 | "GR2 S3② 水位退出…" |
| GR3 | ENG-1 合并单次原子追加：`dispatchEventsBatch(q, dispatch, inFreeze, countRound = true)` 导出纯函数（每单元 dispatch（c4 detail 同现行口径）+ 冻结窗末尾一条 freeze-round(units=q.length)；S45：countRound=false 时同一轮重派只落 dispatch、不收尾 freeze-round）——run() 单次 appendEvents 落流，双追加窗关闭（原 dispatch 与 freeze-round 两次追加间崩溃可超 ≤2 门一格，有界于崩溃次数）；集成：冻结窗 dispatch → events 末条 freeze-round、此前恰为本批 dispatch | 崩溃窗内计数器越门一格 | "GR3 ENG-1 dispatchEventsBatch 纯函数…"、"GR3 ENG-1 集成…" |
| GR4 | ENG-2 目录 fsync：writeAtomic rename 后 best-effort fsync 目标所在目录（平台不支持（如 Windows 目录句柄）catch 跳过）——断电下目录项持久（文件内容 fsync 而目录项丢失 → rename 丢失）；行为级断言（monkey-patch fs.openSync/fs.fsyncSync 记录 fsync 路径，patch finally 还原），禁 source grep | rename 后断电目录项未持久 | "GR4 ENG-2 目录 fsync…" |
| GR5 | S3⑤ symlink 调用防呆：`cli-guard.mjs` `symlinkCliGuard(argv1)`（resolve ≠ realpath → 命中 {real, msg}；realpath 失败 → null 不误伤）接入全部 12 个 CLI 脚本（既有 CLI 守卫之前顶层执行，segment 从 `../cli-guard.mjs` import）——经 symlink 调用 → stderr 警示（含真实路径）+ exit 4；真实路径直连不受影响 | symlink 目录（.claude/skills 等）下 CLI 入口守卫静默失配 no-op 假绿（memory 记载事故） | "GR5 S3⑤ symlink 防呆…" |
| GR6 | ENG-4 预算收尾 session-end 生产者：`wantDispatch && overBudget && !pending` 且本轮因此未物化 → 渲染前一次性 appendEvents `session-end`(budget:N)（追加后不重推导 state，人话仍按已渲染口径）；重读 `deriveCounters` → `dispatchedSinceSessionEnd=0`——R14 计数器跨会话复位自此真正工作（RAM 守卫/水位退出同产 session-end，守卫出口也是会话边界） | 预算退出只渲染不落流，窗计数永不归零 | "GR6 ENG-4 预算收尾 session-end…" |

## S3b 判据（ARCH-A 重入收敛 + ENG-3 + riders，S3b 落地）

**判据权威登记于此**——改判据 = 改 `import-draft.mjs`（重入收敛/失败码传播）/ `status.mjs`（parseGuardEnv/LC_ALL/注行/resume 消解集/writeAtomic finally）/ `handoff.mjs`（BOM 剥离）+ 本表 + 对应用例，三处同步。G3 三角色评审收敛语义五点的验收口径 = ② 的两出口成员判定（QA 收紧版）。

| # | 判据 | 防什么 | 钉死用例 |
|---|------|--------|----------|
| BA1 | ARCH-A①③ 已移件识别 + 在途态续完：归档产物（reviews-r1/、events-r1.jsonl、verify-results-r1.json）与 writeAtomic 中断残留（*.tmp）重入时识别为已完成标记跳过（不进缺省隔离/WARN/quarantine）；events 已迁而 import 事件未落 → 以 import 事件为提交点续完（不重做已迁移部分，未移件照常执行） | 边界执行中断重入的**静默再分桶**半态（已移件二次挪进 quarantine + WARN → exit 0 假象收敛） | unit/import-draft.test.mjs "ARCH-A①③ 在途半态重入续完：已移件识别（-r1/tmp 跳过不隔离）+ events 已迁而 import 未落 → exit 0 收敛" |
| BA2 | ARCH-A④ 真冲突保留：源+目标并存（events 两侧/reviews sibling/隔离区同名）→ 重入 exit 1 + 可操作文案，不覆盖既有归档；人工处置后重入恢复收敛（exit 1 是出口不是死路） | 收敛修复把真冲突"修复"掉（静默覆盖/丢弃人工裁决域） | unit/import-draft.test.mjs "ARCH-A④ 真冲突保留：源+目标并存 → 重入 exit 1 不"修复"（归档/隔离区/events 三形态）" |
| BA3 | ARCH-A② 收敛性机械枚举（QA 收紧验收口径）：monkey-patch fs 变异计数器包住 import-draft 执行路径全部变异调用（mkdir/rename/rm/writeFile/writeSync/fsync/写型 open），第 k 次变异**前**抛错模拟中断，k=1..N 全遍历（N 随实现自动演进）；对每个 k 首次部分执行 → 重入 ∈ 两出口之一：**exit 0 且二次重入不动点**（归一化树快照全等 + events 首事件=import + "已导入过"披露 + 终态=参照终态 + quarantine 终集=参照且 partial 已在场件不挪动 + r1/tmp 绝不入 quarantine）或 **exit 1 且 errors 含可操作文案**；被 best-effort 容错吞没的变异点（writeAtomic 目录 fsync catch）如实跳过计数披露 | 重入不收敛的任何形态（新增变异点/新半态逃逸枚举——改实现不改测试即自动纳入） | unit/import-draft.test.mjs "ARCH-A② 收敛性机械枚举：k=1..N 全遍历——重入 ∈ {exit 0 二次重入不动点+零漂移, exit 1 可操作文案}" |
| BE3 | ENG-3 已导入分支失败码传播：幂等重入（首事件=import）时 statusRun 失败 → 返回其非零码与 errors（含 `--json` 通道），仍披露幂等上下文；确定性夹具 = manifest 目录化（预检 existsSync 过、读侧失败） | 幂等分支恒 exit 0 吞码（状态重建失败被"已导入过"掩盖） | unit/import-draft.test.mjs "ENG-3 已导入分支失败码传播：manifest 损毁 → 重入返回 statusRun 非零码 + errors（--json 通道同断言）" |
| RA2 | A2 守卫 env 解析：`parseGuardEnv` 纯函数——空串/纯空白视同缺省（null），可解析有限数（"500"/"12.5"）返回值（**勿用 isInteger 收紧**）；GUARD_RAM_MB="" 不假性 0MB exit 4、GUARD_CTX_PCT="" 走缺省 WARN 放行（子进程集成） | `Number("")`=0 假触发（外层 shell `GUARD_X=` 残留即假 exit 4 / 假水位 0%） | unit/status.test.mjs "A2 parseGuardEnv 纯函数…"、"A2 集成行：子进程 GUARD_CTX_PCT=\"\" 走缺省 WARN 放行…" |
| RE2 | E2 free -m 解析钉 LC_ALL=C：spawn env 恒带 `LC_ALL: "C"`（PATH 注入探针 free 行为级验证——非 C 分支输出本地化列形解析失败，C 分支 available 列可判） | 非 C locale 误判 available 列（本地化表头/逗号小数） | unit/status.test.mjs "E2 availableRamMb free -m 解析钉 LC_ALL=C…" |
| RA3 | A3 守卫/水位出口动作指令段注行：RAM/水位分支 status.md 动作段各带"注：…本轮不派发…"行（镜像 overBudget 注行形态）；yaml 结构不动（头行+空清单系既有形态）；常态无注行 | 守卫出口动作段裸收尾（头行+空清单无解释——PL1 字节等式夹具保持绿的前提下补披露） | unit/status.test.mjs "A3 守卫/水位出口动作指令段镜像注行…" |
| RA4 | A4 suspendUnresolved 消解集含 resume（两处同源常量 `SUSPEND_RESOLVERS`：reconcileSuspend cleared 扫描 + deriveState suspUncleared 扫描）：[suspend,resume]→已消解；[suspend,resume,suspend]→再次未消解（防修过头）；pending-clear/unseal/restart 不回归 | "继续翻译"（verb continue 对无 pending 挂起史落 resume 事件）后仍按未消解挂起卡菜单 | unit/status.test.mjs "A4 suspendUnresolved 消解集含 resume…" |
| RE3 | E3+Q3 目录 fsync 容错与句柄：writeAtomic 目录 fsync 抛错（平台不支持形态，monkey-patch 定向抛）→ appendEvents 仍成功（Q3 catch 分支）且目录 fd 必 closeSync（E3：原 fsync 抛出时 closeSync 被 catch 吞 → fd 泄漏一次/调用；逐调用关闭无累积） | best-effort 容错演变成句柄泄漏 | unit/status.test.mjs "E3+Q3 目录 fsync 抛错（平台不支持形态）…" |
| SE4 | E4 风格卡投影 BOM：renderStyleProjection split 前剥前导 U+FEFF——BOM 开头卡首节不丢（原被"标题前正文"静默丢弃）；只剥前导（节内容行内 BOM 原样保留）；无 BOM 卡输出字节不变（BOM 版=无 BOM 版逐字节） | BOM 卡首节规则静默丢失（无 WARN 无披露） | unit/handoff.test.mjs "SP3（E4, S3b）：BOM 开头卡首节不丢…" |
| TEQ1 | E1+Q2 守卫 env 测试钉死封闭：status / import-draft / sizes 三测试文件顶部**无条件赋值** `GUARD_RAM_MB="99999"`（原 `??=` 条件赋值会被外层残留低值放行）+ 剥 GUARD_CTX_PCT + 自证行（钉不牢即文件级失败，不静默假红/假绿）；sizes 原完全未钉 | 外层 shell 守卫 env 残留致 in-process 用例整体假红（水位<20 不物化）/假 exit 4 | 三文件顶部钉死块 + 自证行（夹具级判据，无具名用例；GR2 的 in-process 信号段与 A2 集成行即消费方） |
| TQ1 | Q1 FR5 "action 空"字面断言：冻结窗复欠队列在场时 `r.queue.action === null`（原仅注释） | 复欠优先级契约无字面钉（回归时 action 悄悄带回全局动作） | unit/status.test.mjs "S2③ 冻结窗复欠队列…"（S3b 补断言） |
| TQ4 | Q4 FX4 真实探针 NN 夹具：`--verb fix --nn 901`（探针虚拟 NN 段）→ exit 1（原以 nn=99 替身隐式覆盖"探针进不了 fixer"） | 探针虚拟段与真实段将来若解耦（manifest 收录 901+）静默混入修复流 | unit/status.test.mjs "S2④ fixer 包物化：报告全文+译文+定位块进包；--dims 选维；fix 事件计轮；入参校验"（S3b 补断言） |

2027-01-01 订正（TC-F-01，HANDOFF S40 第 5 条）：本表原 TE1（E1+Q2 守卫 env）改编号 TEQ1——与 `## TC-E 判据` 的 TE1 撞号；批 E 的 TE1–TE7 在判据表与用例名里通用，不动，本表这条的用例名里没有编号。

## TC-A 判据（术语一致性批 A：候选与落位、终检重推导、括注重复、正文保留、清单两列、导入边界）

规则与为什么登记在 `references/terminology.md`；实现主要在 `scripts/termbase.mjs`。改判据 = 改实现 + 本表 + 对应用例，三处同步。

| # | 判据 | 防什么 | 钉死用例 |
|---|---|---|---|
| TA1 | glossary 表头结构化识别：分隔行及其上的表格行全跳过；`[KEEP]` 跳过、`/` 拆别名不变 | 表头字面变化产出幻影条目（潜在假 FAIL） | unit/termbase.test.mjs "TA1 "（4 条表头夹具 + 1 条表头收紧） |
| TA2 | 候选提取：确定性、视图剥离、三类规则、停用表、标题行计入频次、超限原子块不漏 | 候选件不可复现；代码与标题里的词误入；正文 2 次标题 1 次的专名漏关 | unit/termbase.test.mjs "TA2-"（TA2-1 至 TA2-21） |
| TA3 | 覆盖关卡退出码与只读性 | 有未落位却放行；判定时写盘 | unit/termbase.test.mjs "TA3-"（TA3-1 至 TA3-7） |
| TA4 | 落位匹配：整词、单复数、不做子串包含、ignored 理由非空、四类 WARN | 子串包含造成假落位；空理由绕过关卡 | unit/termbase.test.mjs "TA4-"（TA4-1 至 TA4-13；TA4-8 起是语境内的词级包含） |
| TA5 | 终检零信任重推导：scope=`global`、check=`term-coverage`、文案钉死；删件与篡改不改结论 | 删候选件灭判；失败半径写成不存在的值 | unit/final-gate.test.mjs "TA5-"（TA5-1 至 TA5-7） |
| TA6 | 括注重复：跨 chunk 按台账保留集聚合（归属、违规方、单复数归一、URL 与精选表豁免）；同 chunk 按译文出现次数（不计标题双语锚行）；文件路径与裸域名豁免（两条路径） | 同一术语多处括注；英文标题自带的括号被当成第二处括注（假 FAIL） | unit/termbase.test.mjs "TA6-1"、"TA6-2"、"TA6-5"、"TA6-6"、"TA6-7"；unit/verify-mech.test.mjs "TA6-3"、"TA6-4"、"TA6-8" |
| TA7 | status 派生：违规方阶段回 adjudicate、⚠ 行、`--json` 出 annotationDups；residue 不被覆盖 | 重复拖到终检才暴露 | unit/status.test.mjs "TA7-"（TA7-1 至 TA7-3） |
| TA8 | 终检括注重复硬判：scope 为违规 chunk、文案含"首现 cNN" | 裁定台账互相矛盾仍交付 | unit/final-gate.test.mjs "TA8-"（TA8-1 至 TA8-3） |
| TA9 | keep-list 正文保留：只在锚行出现即 FAIL；单复数变体；代码与 URL 内保留不误报；既有 keep-list 判定不变 | 锚行那次"出现"让检查放行 | unit/verify-mech.test.mjs "TA9-"（TA9-1 至 TA9-5） |
| TA10 | stripHeadingAnchors 抽取的字节等价 | 重构改变散文视图，涟及既有判定 | unit/verify-mech.test.mjs "TA10 " |
| TA11 | Step 8 清单：括注对不计残留、原文与译文次数两列、无 chunks/ 时降级 | 首现括注被当裸英文残留 | unit/consistency.test.mjs "TA11-"（TA11-1、TA11-2、TA11-3、TA11-5；TA11-4 因 ⑧ 不接入不适用） |
| TA12 | draft 导入：`termbase/` 受类保留 | 导入后半成品丢了候选件与回传台账 | unit/import-draft.test.mjs "TA12 " |
| TA13 | 基线与字节门：run.sh 全绿、247 只增不减、SKILL.md 与 references 字节（不要求具名用例） | 回归；字节门失守 | unit/sizes.test.mjs 三档 + run.sh 运行时计数 |

## TC-B 判据（术语一致性批 B：glossary 义项读取与投影下发、译者回传台账与归并、Step 5 / status / 终检接入、审校包预算）

规则登记在 `references/terminology.md`（候选、落位、义项下发、译者回传）与 `references/analysis.md`（义项写法、评审的语义检查）；译者侧的台账格式在 `references/translate-prompt.md`。实现分布：`scripts/termbase.mjs`（地基：`parseGlossaryContexts` / `parseReturnLedger` / `resolveReturns` / `projectionBody` / `findGlossaryFile`）、`handoff.mjs`（投影义项行）、`verify-mech.mjs`（Step 5 的 10.5 / 10.6 两项检查与 CLI 自动读）、`status.mjs`（回传聚合与投影变更提示）、`final-gate.mjs`（终检同参重判、登记类半径）。改判据 = 改实现 + 本表 + 对应用例，三处同步。

| # | 判据 | 防什么 | 钉死用例 |
|---|---|---|---|
| TB1 | 义项读取：有 Context 的行取到；`[KEEP]` 行、表头、无 Context 的行、第三格只有空白的行不取；只取第三格（多出的格丢）；无尾竖线的三列行不取义项；键与 `parseGlossary` 的 `en` 逐字相同；`parseGlossary` 的返回形状与结果不变（TA1 原用例不动） | 给 `parseGlossary` 加字段，涟及二十多条既有断言 | unit/termbase.test.mjs "TB1-"（TB1-1 至 TB1-5） |
| TB2 | 回传解析：`English :: 译法` 解析；`#`（含缩进）与空行忽略；取第一个 `::`；`zh` 里的 `\|` 不拆别名；缺 `::`、一侧为空进 `bad`（trim 后照录）；同文件重复键照收；null → 空台账 | 坏行被静默吞掉，自定译法无声丢失 | unit/termbase.test.mjs "TB2-"（TB2-1 至 TB2-4） |
| TB3 | 归并判定：`stale` / `unmerged` / `conflict` 三种结果各有正反例；单向归并（表里 `Agents` 不归并回传 `agent`）；规则 ① ② ③ 各有"只在这一处"的用例；`zh` 不在译文里优先判 `stale`；null 入参不抛；`returned` 的元素是英文小写（不经 `annoKey`），回传 `Agents` 不让 ignored `agent` 免报；coverage 动词 CLI 也传 returns | 空理由绕过；入表后别的 chunk 译法不同却一字不报；回传走 ignored 被 coverage 反复报 | unit/termbase.test.mjs "TB3-"（TB3-1 至 TB3-8） |
| TB4 | 投影义项行：条目下一行 `# 语境：`（位置钉死，不是文件末尾汇总）；不传 `contexts` 时与旧版逐字节相同；折叠空白先于截断、超 120 截断加 `…`；**真 `runHandoff` 落盘的文件里有义项的条目下一行恰是 `# 语境：c`、没义项的条目后没有**（既有断言全是 `includes()`，钉不住"忘了传 contexts"）；**真 `runHandoff` 生成的投影跑终检 → 无"投影不一致"WARN，换成旧格式投影 → 有**；`parseProjection` 忽略义项行 | 无义项的条目字节变了；实现者忘了在 `runHandoff` 或终检传 `contexts` 而测试全绿 | unit/handoff.test.mjs "TB4-"（TB4-1 至 TB4-6：renderProjection、clip、parseProjection、真 `runHandoff` 落盘）；unit/final-gate.test.mjs "TB4-7"（真 `runHandoff` 的投影跑终检：含义项行无 WARN、旧格式有）——编号跨文件连续，用例名全局唯一 |
| TB5 | 机械校验的回传检查：`returns` 缺省与空台账都零检查（INHERITED 对照夹具不触发）；三种 `why` 各一条 FAIL，文案与 `detail` 钉死；先 `return-format` 后 `return-merged`；旧形态 keepList（没有 `ignored` / `scoped` 键）与 null glossary 不抛；只有登记类 FAIL 时不写 `reject` 事件（对照：混有译文类 FAIL 照写） | 自定译法没有着落就放行；新检查把 fork 对照用例带红；登记问题白占打回额度 | unit/verify-mech.test.mjs "TB5-"（TB5-1 至 TB5-5） |
| TB6 | CLI 与记录：自动读回传件 / 术语表 / 登记表（`--keep-list` 显式优先；没传时回传检查用自动读到的）；记录的 `projectionSha` 等于 `sha12(projectionBody(projection))`，不带投影与非 handoff 格式的头都为 null 且不抛；锚行变、正文不变 → `projectionSha` 不变；投影头 sha 等于 `sha12(术语表文本)` → 无 WARN，术语表改一字 → WARN 而 `passed` 不变 | 漏传 `--keep-list` 时成批假 FAIL；拿重渲染文本算 sha，WARN 永远清不掉；术语表一改全部 chunk 都被当成变了 | unit/verify-mech.test.mjs "TB6-"（TB6-1 至 TB6-3）；另 unit/termbase.test.mjs "TB6-T1"（`projectionBody`）、"TB6-T2"（`findGlossaryFile`）——前缀归 TB6，编号带 T 标明所在文件 |
| TB7 | status：未归并 → ⚠ 汇总行与 `--json` 的 `returns`（含 `bad` 与不合规文件）；与表不一致、不在译文里、坏行、不合规文件 → 各有 ⚠；`projectionSha` 为 null → 一条"没带投影"⚠；投影未重生成 → ⚠；投影正文变了 → 阶段回 `verify`（在本来是 done 的夹具上断言）而 residue 不被覆盖；记录缺 `projectionSha` 键（升级前的记录）按 null 处理 → 一条"没带投影"⚠、不当成已变更；没有术语表的目录 → 投影头没得比；合并后退回到 translate / adjudicate / verify 的 chunk → 队列先给它的动作、人话行不写"全部过审"；keep-list JSON 损坏不崩；指纹含术语表 sha 与回传摘要；`retranslate` / `restart` 清掉回传件 | 主 agent 到终检才知道有回传没归并；术语表改了阶段不动；`null` 被当成"已变更"常驻 ⚠ | unit/status.test.mjs "TB7-"（TB7-1 至 TB7-14；TB7-9 是缺键按 null——TC-B-08，TB7-13 / TB7-14 是合并后退回的 chunk 进队列——TC-B-09） |
| TB8 | 终检：与 Step 5 同参——未归并、坏行按违规 chunk FAIL，`{ scope, check }` 字面是 `return-merged` / `return-format`，4 条以上逐条列出不截断；只有登记类 FAIL 时摘要 / 菜单写"登记类：…不作废译文、不重审"，混有其它 FAIL 时照旧（既有文案用例不动）；2.5 段传 returns（回传词在 ignored 里时不报"ignored 非候选"）；回传件缺失按空台账、不抛 | 台账互相矛盾仍交付；处置者按摘要白走一轮 Step 6/7；`term-coverage` 的摘要与 message 打架（HANDOFF §10 #19） | unit/final-gate.test.mjs "TB8-"（TB8-1 至 TB8-10；TB8-9 不合规回传件只 WARN 不 FAIL、TB8-10 keep-list 解析失败时回传不下判定） |
| TB9 | 审校包预算：投影预算常量 4,300、附件预算 ≤6,700、包 ≤40,000（夹具口径，估数） | 预算估数与真实投影脱节（plan-v1 §10 第 3 条） | unit/sizes.test.mjs 档 3b（不要求具名用例） |
| TB10 | 基线与字节门：run.sh 串行全绿；346 只增不减；SKILL.md ≤20,000B；references 单件 ≤6,000B；判据登记 | 回归；字节门失守 | unit/sizes.test.mjs 三档 + run.sh 运行时计数（不要求具名用例） |

用例实际所在（各卡完成时登记，按卡面核对）：TB1-1 至 TB1-5、TB2-1 至 TB2-4、TB3-1 至 TB3-8 与 TB6-T1 / TB6-T2 在 termbase.test.mjs（TC-B-01）；TB4-1 至 TB4-6 在 handoff.test.mjs、TB4-7 在 final-gate.test.mjs，编号跨文件连续（TC-B-02）；TB5-1 至 TB5-5、TB6-1 至 TB6-3 在 verify-mech.test.mjs（TC-B-03）；TB7-1 至 TB7-12 在 status.test.mjs（TC-B-04；TB7-9 于 2026-12-17 按裁定 HANDOFF §1.8 #18 改写——TC-B-08），TB7-13 至 TB7-14 同文件（TC-B-09）；TB8-1 至 TB8-10 在 final-gate.test.mjs（TC-B-05）；TB9 是 sizes.test.mjs 档 3b（TC-B-02）；TB10 不要求具名用例。批 B 没有新增测试文件（目录结构树不变），没有新增 CLI（GR5 不变）。

## TC-C 判据（暂名：合并后的补审队列、人话行、合并稿过期提示——冻结窗判据与 TC-B-09 的后续）

实现分布：`scripts/status.mjs`（`buildQueue` 在 `merged` / `consistency` 阶段的补审队列、`plainLines` 的人话行、合并稿过期提示与 `merge` 动作）与 `scripts/merge.mjs`（merge 事件的 `chunkShas`）；细则见 `references/unify.md` 三段式第 3 步与 stale 分类表。改判据 = 改实现 + 本表 + 对应用例，三处同步。与冻结窗判据的边界：`FREEZE_STAGES` 里的补审队列、轮次与硬门不变；`merged` / `consistency` 阶段的补审不记 `freeze-round`、不受 ≤2 硬门约束（HANDOFF §1.9 #21 ①）。`consistency` 阶段自 TC-C-03 起也排——机械替换后的节同样要重锚（终检的完备性矩阵没有替换类豁免），不排只是把派发挪给了手工（HANDOFF §1.10 #23、§10 #40）。

| # | 判据 | 防什么 | 钉死用例 |
|---|---|---|---|
| TC1 | `merged` 阶段：review / re-review 的 chunk 进补审队列——逐维看，没有整 chunk 首审报告 → 整 chunk 单元，否则不 fresh 的节各一单元（与合并前同一个判法）；多个 chunk 一起、按号升序；回退 chunk 仍排在它前面；冻结窗照旧；派发不记 `freeze-round`、不受补审轮硬门约束 | 合并后的修复补审断在半路（HANDOFF §10 #35） | unit/status.test.mjs "TC1-"（TC1-5 自 TC-C-03 起按"`consistency` 阶段也排"改写） |
| TC2 | 人话行以队列为準：有队列会处理的 chunk（回退的、队列里有它的真单元的）时不写"全部 N chunk 过审"，列出 chunk 与阶段、带"已完成 X/N"，自检自洽；没有时逐字不变 | 人话与队列说的不是一件事 | unit/status.test.mjs "TC2-"（TC2-2 自 TC-C-03 起按"`consistency` 阶段进队列"改写） |
| TC3 | 合并稿过期：merge 事件带 `chunkShas`（收录的 chunk 当时的译文 sha）；`merged` / `consistency` 阶段里收录的 chunk 译文 sha 变了 → 一条 ⚠（chunk 号升序，做法是重跑 merge.mjs），重跑后消失；没有 merge 事件、或事件不带 `chunkShas` → 不判；`cold-read` 及之后、`delivered` → 不出；译文没动只重验 → 不出 | 改了 chunk 译文却带着旧合并稿往下走，拖到终检才报；提示人手改合并稿（终检第 3 段会判"merged 本体被改动"） | unit/merge.test.mjs "TC3-M"（merge 事件的 `chunkShas`）；unit/status.test.mjs "TC3-"（过期提示）——前缀归 TC3，带 M 标明所在文件 |
| TC4 | 合并稿过期 → 动作位给 `merge`（TC-C-02，HANDOFF §1.10 #22）：`merged` / `consistency` 阶段里，收录的 chunk 译文在合并后改过（`changed`），或合并时被排除的 chunk 现已过审、合并稿里没有它（`missing`——与 merge.mjs 的收录口径相同）→ ⚠ + `merge` 动作，排在回退 chunk 与合并后补审队列之后、全局动作之前；重跑 merge.mjs 后回到全局那一步；不过期、事件不带 `chunkShas`、冻结窗及之后 → 动作不变 | 靠主 agent 读到 ⚠ 才去重跑 merge，漏看要拖到终检才报、且是全局作废（终检第 3 段）；部分合并后被排除的 chunk 修好了没人提醒，对着缺块的合并稿往下做 | unit/status.test.mjs "TC4-" |
| TC5 | `consistency` 阶段也排补审（TC-C-03，HANDOFF §1.10 #23）：阶段是 review / re-review 的 chunk 进合并后补审队列（判法、次序同 `merged` 阶段：回退 chunk 先、队列先于过期的 `merge` 动作）；派发不记 `freeze-round`、不受硬门约束；多个 chunk 按号升序；没有待补审的 chunk 时动作与人话照旧 | 统稿阶段改了译文却没人派补审——终检的完备性矩阵不豁免替换后的节，漏派要拖到终检或占用冻结窗补审轮；`consistency` 阶段的人话写"全部过审"而 chunk 其实在 re-review | unit/status.test.mjs "TC5-"（另：TC1-5、TC2-2 按本条改写） |

用例实际所在（2026-12-18）：TC1-1 至 TC1-6、TC2-1 至 TC2-4、TC3-1 至 TC3-6 在 unit/status.test.mjs（TC3-5 兼 TC3-7；TC2-3 直接给 `plainLines` 一个"回退 chunk 的动作 + 另一个 chunk 的真单元"并存的队列——`buildQueue` 遇回退 chunk 即返回，产不出这种队列）；TC3-M 在 unit/merge.test.mjs；TC4-1 至 TC4-6 同在 unit/status.test.mjs（TC-C-02；TC1-2 / TC1-5 的夹具各多一行 `runMerge`——合并后改过译文时动作位先是 `merge`，这两条钉的是补审队列，所以先刷新合并稿）。基线：run.sh 421/421（批 B 收官时 404 + TC-C-01 的 17：status 72 → 88、merge 18 → 19）；TC-C-02 之后 427/427（status 88 → 94）；TC5-1 至 TC5-4 同在 unit/status.test.mjs（TC-C-03；连同按新规则原位改写的 TC1-5、TC2-2），TC-C-03 之后 431/431（status 94 → 98）。没有新增测试文件，没有新增 CLI。

## TC-D 判据（术语一致性改进批 D：统稿清单带合并稿锚、Step 5 真的查 keep-list、零碎小修五处、真实运行报上来的三处、G3 对账豁免机械括注、文档与登记）

实现分布：`scripts/consistency.mjs`（`buildChecklist` 的底料锚行）与 `scripts/status.mjs`（过期清单 → `consistency` 动作、它与重扫 / 合并稿过期的次序、清单锚进指纹——TD1）；`scripts/verify-mech.mjs`（标准调用也跑第 4 / 4.5 项、`--chunk-nn` 缺省取译文文件名、登记类 FAIL `keep-list-scoped`、第 4.5 项两头按整词——TD2；数字保真认英文量级的 `scaleVariants`——TD4）；`scripts/final-gate.mjs`（登记类 FAIL `special-phrases-form`、G4 的"跳过"以起头判——TD4；G3 对账两头去掉机械类括注的 `isMechanicalAnnotation`——TD6）；十个 CLI 的 `--help` 契约、选表与 glossary 解析的几处小修（`status.mjs`、`consistency.mjs`、`termbase.mjs`）——TD3。细则见 `references/terminology.md`、`references/analysis.md`、`references/unify.md` 与各 CLI 的 `--help`；规格、裁定、各卡执行记录与评估在 `docs/term-consistency/HANDOFF.md`（S26–S31、§1.11、§4.6、§10 #44 起）。改判据 = 改实现 + 本表 + 对应用例，三处同步（HANDOFF §5 的 TD 表是源：本表 TD1–TD6 的「判据」与「防什么」两格由脚本从它逐字搬来，原表并写在「防什么」一格里的钉死用例在这里单列一栏）。评估 subagent 提出而后补的钉子（TD4-V1 / V3、TD6-T1 各加了断言）HANDOFF §10 #51、#53 有记。

| # | 判据 | 防什么 | 钉死用例 |
|---|---|---|---|
| TD1 | ① `buildChecklist` 的底料锚行以 `- 底料锚：merged sha <sha12(mergedText)>｜` 起头，其余字段不变；真实 `consistency.mjs` CLI 跑出的清单带这一行。② `consistency` 阶段、合并稿在场：锚 = 现行 → 动作 `cold-read`、零 ⚠；锚 ≠ 现行 → ⚠ 一条 + 动作 `{ step: "consistency", inputs: ["merged-draft.md"], outputs: ["consistency-<title>.md"] }`；清单不带锚 → 同上（文案不同）；锚行格式坏 → 同"不带锚"；清单正文别处有 12 位 hex → 不被当锚。③ 次序：过期清单 + 合并后补审队列 → 队列在前；过期清单 + 合并稿过期 → `merge` 在前；重扫（真实 CLI）之后 → `cold-read`。④ `merged` / `cold-read` / `pm-review` / `final-gate` / `delivered` 阶段清单不带锚或锚不符 → 零 ⚠、动作不变。⑤ `consistency` 阶段合并稿不在 → 不判（零 ⚠；动作不因 S26 变）。⑥ 清单锚变 → 指纹变；合并稿变、锚不变 → 指纹变；别的输入不变时只有锚变、指纹也变 | 只改文案不改判定；锚写成常量；重扫排在 `merge` 之前；合并稿变了视图变而指纹不变。 | `status.test.mjs` TD1-1 至 TD1-13（② TD1-1 至 7；③ TD1-8 至 10；④ TD1-11；⑤ TD1-12；⑥ TD1-13）、`consistency.test.mjs` TD1-C1 至 C3（①）；改前红的 12 条与实走见 §4.6 的执行记录 |
| TD2 | ① 标准调用（译文在 `translated-chunks/` 下、目录里有 keep-list）：第 4 / 4.5 项照跑，与带 `--keep-list` 同判；散文视图剥掉 keep-list 条目（用最小夹具重现 §2.3 那一类 `en-residue`：带旗标不报、旧标准调用报）。② 译文不在该目录下、没给 `--keep-list` → 两项不跑（对照夹具不变）。③ `--chunk-nn` 缺省取译文文件名——两条都要：scoped 条目的 scope **含**该 chunk → 标准调用照查；scope **不含**该 chunk → 标准调用不报（chunk 号恒为 null 的实现在这一条红）。④ `keep-list-scoped`：死键只在它 scope 的 chunk 上报、一条列全；chunk 号为 null 或 scope 非数组 → 每个 chunk；没有死键 → 不报；Step 5 的记录 FAIL 而无 reject 事件；终检按原 check 名逐条 push、只有登记类 FAIL 时第三档文案。⑤ 第 4.5 项整词：(a) 原文只有更长单词（`linter` 对 `lint`）、译文把那个词译成中文 → 不报；(b) 原文整词在、译文里条目只以更长单词的一部分出现（译文 `linter` 对条目 `lint`）→ **报**（只改原文侧的实现在这一条红）；(c) 译文用单复数形态（`pull requests`）→ 不报；(d) 头尾非词字符的条目：`C++` 对原文 `C++11` → 算出现；`.github/workflows/` 对原文 `x.github/workflows/y` → 算出现；`see AC++` 对条目 `C+` → 不算（左边界不成立——条目以 `+` 收尾、不要求右边界，所以对照只能落在左边界上）；(e) 锚行里的不算。⑥ `checkKeepList` 的输出与 fork 源同判（既有 `assertForkAgrees` 不动、全绿）。⑦ 已交付运行 /tmp 拷贝：soai、sdlc 按 S27 列的 chunk 报 `keep-list-scoped`；`keep-list-body` 仍 5 条；其余三个运行零新增 FAIL | `chunkNn` 恒传 null；只改原文侧整词；死键并进合成的 `verify` 行；第 4 项被顺手改掉（fork 同判变红）。 | `verify-mech.test.mjs` TD2-1 至 TD2-18（① TD2-1 / 2；② TD2-3；③ TD2-4 / 5 / 6；④ TD2-7 至 12；⑤ TD2-13 至 17；⑥ TD2-18）、`final-gate.test.mjs` TD2-F1 至 F3（④ 的终检三条）、`termbase.test.mjs` TD2-T1（`wholeRe`）；改前红的 13 条与对拍结果见 §4.6 的执行记录 |
| TD3 | ① 十个 CLI 的 `--help` 退出 0；consistency 没给目录、没给 `--help` → 1。② 选表：两份 `glossary-*` 并存时 `consistency.mjs` 与 `findGlossaryFile` 选同一个（同义反复，留作钉子）；另加变异：选法改成 `.sort()[0]` 或 `.at(-1)` → 红。③ 次列 `/`：行不成条目、义项同判；次列 `中文 / English` 不受影响。④ 第二张表：分隔行之上是表头词（`English Term`）→ 不成条目；分隔行之上是普通数据行（`two-cells`）→ 照成条目；两张表之间的数据行照成条目；数据区中间像表头的行（如首列为 `term` 的真条目）照成条目。⑤ 围栏内的 `#` 行后跟斜体行 → 不剥；围栏外照剥；TA10 五个夹具字节等价 | 第 4 处把数据行当表头吞掉；`--help` 仍退出 1；选法被改成排序后的第一个。 | `termbase.test.mjs` TD3-T1 至 T6（③ T1 / T2；④ T3 / T4；⑤ T5 / T6；另加改写的那条既有用例——③ 的明示例外）、`consistency.test.mjs` TD3-C1 至 C3（① C1 / C2；② C3）、`status.test.mjs` TD3-S1 至 S3（① S1 / S2 / S3——S3 钉十个 CLI）；改前红的 8 条、② 的变异证据与对拍见 §4.6 的执行记录 |
| TD4 | ① 左值含括号 → 一条 `special-phrases-form`、列全、登记类；不含 → 不报。② 量级正例：`500M` → `5 亿` 过、`500M` → `50000 万` 过、`1.5 million` → `150 万` 过、`3.5B` → `35 亿` 过、`105B` → `1050 亿` 过；反例：`1.5 million` → `15 万` 不过（差一个量级）、`500M` → `50 亿` 不过；`5m`、`100 M` 不认量级（照旧）；只加不收——改前能过的一个不少（反例钉"不加多"）。③ G4 正反例各表（S29 第 3 处）逐条，含两条非表格行；文案不变 | 量级换算算错一个数量级；"只加不收"变成也收；非表格行里的 SKIPPED 漏判。 | `final-gate.test.mjs` TD4-F1 至 F5（① F1 / F2 / F3；③ F4 / F5）、`verify-mech.test.mjs` TD4-V1 至 V4（② V1 / V2 / V3；V4 钉 `extractNumbers` / `numberVariants` 的输出不变）；改前红的 5 条与对拍见 §4.6 的执行记录；评估后补的两处（`e24d254`，§10 #51）：V3 的过列表加"配了量级而译文里只有裸数字也过"两行（钉"不收"——原来的钉子对这个变异全绿）、V1 加 `85%M` 没有键（走到带 % 的守卫） |
| TD5 | 字节门全绿；`SKILL.md` ≤ 20,000B；`references/*.md` 单件 ≤ 6,000B；HANDOFF 与 test/README 的 TD 表、卡面、裁定、D21 起、S10 / S19 两条订正注齐全 | 字节门；登记缺项 | `sizes.test.mjs` 档 1 / 档 2（字节门）；登记项是人工核对（TC-D-04 的执行记录，§4.6） |
| TD6 | 正反例三条（S31）；已交付运行拷贝上终检的 G3 段：去掉的恰是机械类那 82 个，其余 missing / extra 一条不变 | 豁免集合开得过大（把产品名也豁免）。 | `final-gate.test.mjs` TD6-T1（类边界）、T2 / T3（S31 两条正例）、T4（反例——Node.js 照报；另钉"不用精选表左值那一支"）、T5（路径与裸域名）、T6a–d（空洞合规在去掉之后判）、T7a / T7b（R23 条目是机械类时形态硬判照旧）；改前红的 7 条、对拍与变异见 §4.6 的执行记录；评估后补的一处（`92e5c9d`，§10 #53）：T1 的"应认"再加两个只靠"以 http:// 或 https:// 开头"才认的 URL（`https://localhost:3000/docs`、`https://192.168.0.1/admin`）——原来的样本不靠那一支也被认成文件路径 |

用例实际所在（2026-12-21）：TD1-1 至 TD1-13 在 unit/status.test.mjs、TD1-C1 至 C3 在 unit/consistency.test.mjs（TC-D-01）；TD2-1 至 TD2-18 在 unit/verify-mech.test.mjs、TD2-F1 至 F3 在 unit/final-gate.test.mjs、TD2-T1 在 unit/termbase.test.mjs（TC-D-02）；TD3-T1 至 T6 在 unit/termbase.test.mjs、TD3-C1 至 C3 在 unit/consistency.test.mjs、TD3-S1 至 S3 在 unit/status.test.mjs（TC-D-03）；TD4-F1 至 F5 在 unit/final-gate.test.mjs、TD4-V1 至 V4 在 unit/verify-mech.test.mjs（TC-D-05）；TD6-T1 至 T5、T6a–d、T7a / T7b 共 11 条在 unit/final-gate.test.mjs（TC-D-06）；TD5 是字节门与登记项（sizes.test.mjs 档 1 / 档 2；登记项人工核对）。批 D 的完整套件基线：501 / 501（15 个文件）。

## TC-E 判据（术语一致性改进批 E：降噪与护栏——清单 ① 分层与出处、清单 ③⑥⑦ 与剥离正则收成一份、Step 5 的括注数告警按"译者加的括注"计、括注重复不判界面标签、status 的两条告警、终检沿用 REPORT.md 的人工段、用例补三处、零碎小修四处、文档与登记）

实现分布：`scripts/consistency.mjs`（`buildChecklist`——① 分两层并带出处、③ 只列译文多出来的跳级、⑥⑦ 换取样视图；`classifyTermHit`；`stats.termFlagsProper`——TE1；回落交付物且去了元信息头时的披露行与 `stats.lineOffset`——TE7）与 `scripts/termbase.mjs`（九条剥离常量与 `blankKeepNewlines`、`sampleView`——TE1；`labelAnnotationMatches` / `labelOnlyKeys`，`duplicateAnnotations` / `findDuplicateKeeps` 按位置去掉标签段上的括注——TE3；`glossaryRows` 数据区跳分隔行的判法——TE7）；`scripts/verify-mech.mjs`（`stripMechanical` 的 `keepLayout`、`paragraphUnits` / `extractSvg` 改取共用常量——TE1；括注数告警按 `addedAnnotations` 的"译者加的括注"计——TE2）；`scripts/status.mjs`（跨 chunk 判定用 `labelOnlyKeys`——TE3；重评线退役、已交付不出对账 WARN——TE4）；`scripts/final-gate.mjs`（终检 6.5 段同 chunk / 跨 chunk 都不判标签段——TE3；`humanTailOf` 沿用 `REPORT.md` 的人工段——TE5；G4 先去掉起头的「结论：」——TE7）；`scripts/handoff.mjs`（`projectionFor` 取共用的两条围栏常量——TE7）。TE6 只动测试（`candidateView` 的两步剥离与终检门槛的下沿，钉的是 `termbase.mjs` 与 `final-gate.mjs` 的现行判定）。细则见 `references/unify.md`（三段式第 1 步、"交付后"）、`references/analysis.md`（「括注重复与界面标签」「原文工作件的头部与不译的块」）与各 CLI 的 `--help`；规格、裁定、各卡执行记录与评估在 `docs/term-consistency/HANDOFF.md`（S32–S39、§1.12、§4.7、§10 #56 起）。改判据 = 改实现 + 本表 + 对应用例，三处同步（HANDOFF §5 的 TE 表是源：TE1–TE7 的「判据」「防什么」「钉死用例」三格由脚本从它逐字搬来）。评估 subagent 提出而后补的钉子（TE5-12、TE7-11 / 12 / 13）HANDOFF §10 #68、#75 有记。

| # | 判据 | 防什么 | 钉死用例 |
|---|---|---|---|
| TE1 | ① 主表只列"正文裸英文"并带出处（底料第 M 行 + 该行前 40 字）；专名 / 标识符里的命中另列、不计入（三条判法：连字符标识符相连、多词全以大写起头、单个大写词且紧邻另一个大写词）；元信息行与 HTML 注释不进视图；③ 只列译文多出来的跳级；⑥⑦ 的取样视图不含围栏 / SVG / HTML 注释 / 元信息行 / 文件开头的 YAML 头（以分隔线开头的不算），⑦ 的样本不是标题段、锚行、表格 | 把专名当漏译；句首的裸术语被藏进不计数的那一层；原文如此的跳级；给决策者看 SVG 源码、元信息块、标题段 | **钉死用例（TC-E-01，2026-12-24 完成）**：`consistency.test.mjs` TE1-A1（三条判法）、A2（分层）、A3（出处）、A4（元信息行与 HTML 注释）、A5（stats 与人话行）、A6（两层都有）、A7（主表空）、A9（回落交付物的行号），A8 是钉子；`verify-mech.test.mjs` TE1-V1（`keepLayout` 开；V2 / V3 是钉子）；`termbase.test.mjs` TE1-T1（`blankKeepNewlines`）、TE1-T2（两条常量）。**钉死用例（TC-E-02，2026-12-26 完成）**：`consistency.test.mjs` TE1-B1（`extraHeadingSkips`）、B2（③ 的清单文本）、B3（⑥ 末尾是 SVG）、B4（⑥ 行内代码留下）、B5（⑦ 机械块开头）、B6（⑦ 标题 + 锚行 + 正文同段）、B7（⑦ 分隔线段），B8 是钉子（`proseOnly`）；`termbase.test.mjs` TE1-T3（七条常量）、T4（`sampleView`）、T6（剥离正则只留一份），T5 是钉子（`candidateView`）；`verify-mech.test.mjs` TE1-V4 / V5 / V6 都是钉子（`paragraphUnits` 的 `~~~`、`stripMechanical` 的 SVG / 行内代码 / `~~~` / HTML 标签、`extractSvg`） |
| TE2 | 括注数告警按 `max(0, 译文非机械类 − 原文括号组)` 判（clamp 有用例），阈值不变；通过行与 `stats` 报译者加的数；FAIL 项一条不变 | 告警常开等于没有；扣成负数 | **钉死用例（TC-E-03，2026-12-26 完成）**：`verify-mech.test.mjs` TE2-1（原文括号按 added 判；原文的括号组只在散文里数）、TE2-2（机械类括注不算译者的——URL / 文件路径 / 裸域名；产品名照算）、TE2-3（clamp）、TE2-4（两条告警文案逐字、阈值不动、旗标与 brief 同名键）、TE2-5（通过行）、TE2-6（`--help` 那一句），TE2-7 是钉子（`--json` 的结构与落盘的记录不变） |
| TE3 | 标签段上的括注不进同 chunk / 跨 chunk 重复判定（按位置，不按括注串）；跨 chunk 要"至少一处、且每一处"都在标签段上；粗体整句（中文部分带句号 / 分号，或括注后还有字）不算标签；机械类豁免不变 | 界面标签被当成重复括注；台账有、译文无的键被静默放过 | **钉死用例（TC-E-04，2026-12-27 完成）**：`termbase.test.mjs` TE3-T1（标签形态逐行在标签段上、行号）、T2（同 chunk 不进计数）、T3（按位置、不按括注串）、T4（`labelOnlyKeys`——至少一处、且每一处；键按 `annoKey` 归一）、T6（照判的七种形态不在标签段上）、T7（与现行取法逐条相同、多行围栏之后的行号），T5 是钉子（照判形态的重复照报）；`status.test.mjs` TE3-S1（同 chunk；含按位置那一处）、S2（跨 chunk——标签方是违规方 / 归属方），S3（"每一处""至少一处"）与 S4（粗体整句照判）是钉子；`final-gate.test.mjs` TE3-F1（终检同 chunk）、F2（终检跨 chunk），F3（"每一处""至少一处"）与 F4（粗体整句 / 行中加粗 / 表格单元格照判）是钉子 |
| TE4 | 重评线不再出声、`dispatchTotal` 随之删除、其余计数器不变；已交付的运行不出对账 WARN，未交付的照出 | 过了期的观测点；git 拉取后的假告警 | **钉死用例（TC-E-05，2026-12-27 完成）**：`status.test.mjs` TE4-1（91 次派发不出声、counters 没有 `dispatchTotal` 键）与 TE4-2（已交付的运行不出对账 WARN）改前红；TE4-3（未交付的运行照出——合并稿 / verify-results / 双语版 / staging 各报一条并点名文件）与 TE4-4（其余计数器不变）是钉子；既有的"S2⑤ §9 mtime 对账…"那条也是钉子 |
| TE5 | 已有 `REPORT.md` 时，重跑后人工尾段（从标题行起）逐字节沿用、前面多一行标记，机器段与没有旧件时相同；旧件里没有边界标题、而它有机器段没有的二级标题时照样沿用并出 ⚠（有边界标题的纯机器段旧件不沿用，哪怕上一轮状态不同）；只有机器段的旧件 / 没有旧件时输出不变；渲染与取尾段共用同一个边界标题 | 重入终检丢掉交付报告的人工段；沿用的旧段没人知道它没复核 | **钉死用例（TC-E-06，2026-12-28 完成）**：`final-gate.test.mjs` TE5-1（来回：新件 = 本次机器段 + 空行 + 标记行 + 人工段）、TE5-2（四份交付件的结构，com 的 `---` 不带）、TE5-3（兜底取第一个未知标题）、TE5-4（四种旧件都不沿用）、TE5-5（再入后标记行仍只有一行）、TE5-8（常量 = 机器段最后一节的标题）、TE5-9（CLI 的 ℹ 行与 `--json` 的两个键）、TE5-10（兜底走到底、CLI 出 ⚠）、TE5-11（FAIL 的重入同样沿用）改前红；TE5-6（旧件只有机器段时输出逐字节不变）与 TE5-7（边界标题在源码里只写一处）是钉子；TE5-12（三级标题不是边界——评估之后补的钉子，`1008779`） |
| TE6 | M1 / M2 / M4 三个变异各恰红一条 | 候选视图的两步剥离与终检门槛下沿没被钉住 | **钉死用例（TC-E-07，2026-12-29 完成）**：`termbase.test.mjs` TE6-1（candidateView 剥 URL）、TE6-2（剥 HTML 标签）——两条都是改前绿的钉子；`final-gate.test.mjs` TE6-3（门槛的下沿：Wombat 出现 2 次不报、fails = []、exit 0；对照出现 3 次报 `WOMBAT_FAIL`、exit 4）。订正 2026-12-29：M4 恰红一条（TE6-3）；M1 / M2 除新增的那一条外，还红立卡之后加的钉子 TE1-T5（M1 另红 TE2-1）——"各恰红一条"对 M1 / M2 按字面不成立，见卡面 (c) 的订正括注；"三个变异各被新增的那一条钉住"这一层不变 |
| TE7 | 带对齐冒号的分隔行不成条目；`-` 起头的非分隔首列开始成条目；「结论：跳过」判无实质结论；`~~~` 围栏里的词不进投影；回落交付物且去了头时 ① 写明出处行号比交付物文件小 N 行、`stats.lineOffset` 是 N，其余情形没有这一行 | 三处零发生的边界；分隔行判法的第二处变化没人知道；交付后重扫时读者拿清单的行号去交付物里翻、差 9 行（2026-12-26 追加，裁定 #44） | **钉死用例（TC-E-08，2026-12-29 完成）**：`termbase.test.mjs` TE7-1（带对齐冒号的分隔行不成条目）、TE7-2（首列以 - 起头的非分隔行成条目），TE7-7（带空白的分隔行不成条目）是改前绿的钉子；`final-gate.test.mjs` TE7-3（「结论：跳过…」判无实质结论；单元「结论：SKIPPED…」「状态：结论：跳过」「结论：状态：跳过」判标 SKIPPED），TE7-9（带前缀的实质结论不报）是钉子；`handoff.test.mjs` TE7-4（`~~~` 围栏里的词不进投影）与 TE7-10（源码级：取共用的两条围栏常量、不留第二份），TE7-8（`~~~` 围栏外照常收；没闭合的 `~~~` 不剥）是钉子；`consistency.test.mjs` TE7-5（回落且去了头：披露行、`lineOffset` 是 N、出处行号仍按去头之后的文本计）、TE7-6（三种不出行的情形）。订正 2026-12-29：卡面"六条新断言"实为十条——六条之外加三条钉子与一条改前红的源码级钉子；**评估之后补的钉子（2026-12-30，`cc39bc1`）**：`consistency.test.mjs` TE7-11（披露行后面的空行）、TE7-12（CRLF 交付物上 N 照样是 5），`termbase.test.mjs` TE7-13（`SEPARATOR_RE` 只认短横与冒号）——改前绿 |

用例实际所在（2026-12-30）：TE1-A1 至 TE1-A9、TE1-B1 至 TE1-B8 在 unit/consistency.test.mjs，TE1-V1 至 TE1-V6 在 unit/verify-mech.test.mjs，TE1-T1 至 TE1-T6 在 unit/termbase.test.mjs（TC-E-01、TC-E-02）；TE2-1 至 TE2-7 在 unit/verify-mech.test.mjs（TC-E-03）；TE3-T1 至 TE3-T7 在 unit/termbase.test.mjs、TE3-S1 至 TE3-S4 在 unit/status.test.mjs、TE3-F1 至 TE3-F4 在 unit/final-gate.test.mjs（TC-E-04）；TE4-1 至 TE4-4 在 unit/status.test.mjs（TC-E-05）；TE5-1 至 TE5-12 在 unit/final-gate.test.mjs（TC-E-06；TE5-12 是评估之后补的钉子）；TE6-1 / TE6-2 在 unit/termbase.test.mjs、TE6-3 在 unit/final-gate.test.mjs（TC-E-07，只动测试）；TE7-1 / TE7-2 / TE7-7 / TE7-13 在 unit/termbase.test.mjs、TE7-3 / TE7-9 在 unit/final-gate.test.mjs、TE7-4 / TE7-8 / TE7-10 在 unit/handoff.test.mjs、TE7-5 / TE7-6 / TE7-11 / TE7-12 在 unit/consistency.test.mjs（TC-E-08；TE7-11 / TE7-12 / TE7-13 是评估之后补的钉子）。没有新增测试文件，没有新增 CLI。批 E 的完整套件基线：583 / 583（15 个文件）。

## TC-F 判据（术语一致性改进批 F：评估遗留的小修与文档补句——文档补句五处、status 的标题不再拼进正则、终检沿用人工段认 CRLF、glossary 判分隔行的三处统一、用例一补一放宽）

实现分布：`scripts/status.mjs`（`inv.globals.delivered` / `bilingual` 直接判路径、不把标题拼进正则——TF2）；`scripts/final-gate.mjs`（`humanTailOf` 比行之前去掉行尾的 `\r`——TF3）；`scripts/termbase.mjs`（`isSep`，`glossaryRows` 的三处都取它——TF4）；TF5 只动测试——`scripts/test/unit/termbase.test.mjs` 加 TF5-1、`scripts/test/unit/handoff.test.mjs` 的 TE7-10 改写；TF1 是文档卡，没有用例——`references/adjudicate-prompt.md`、`references/delivery-template.md`、`references/terminology.md` 与本文件 S3b 表的 TEQ1，由人工核对与字节门（`sizes.test.mjs` 档 2）把关。改判据 = 改实现 + 本表 + 对应用例，三处同步（HANDOFF §5 的 TF 表是源：TF1–TF5 的「判据」「防什么」「钉死用例」三格由脚本从它逐字搬来；规格 HANDOFF S40–S44，卡面 §4.8）。这一批由主会话实现、没有逐卡评估，由整批评估一次复核（HANDOFF §11 第 30 条）。批 F 的完整套件基线：591 / 591（15 个文件）。

| # | 判据 | 防什么 | 钉死用例 |
|---|---|---|---|
| TF1 | 文档与程序一致：adjudicate-prompt 的"全文唯一"写明界面标签例外（标签留着、台账照常记保留）；B1 的围栏是两种；delivery-template 写明重入只沿用从第一个二级标题起的内容、前面多一行标记；terminology 的 §3 指向标签例外、§5 按 ① 分两层写；test/README 的 S3b 表不再有 TE1 | 提示照字面做会改坏界面标签；模板说重入会整体覆盖（与程序相反）；读者从 terminology.md 看不到标签例外与 ① 的分层 | 文档卡，无用例；字节门 `sizes` 4 / 4 |
| TF2 | status 判"交付物在场"与"双语版在场"直接判路径、不把标题拼进正则：标题带成对的括号 / 方括号照常判在场，带不成对的括号不抛错 | 标题带括号时永远判未交付，或 status 崩 | `TF2-` 起 |
| TF3 | 终检沿用人工段：比行之前去掉行尾的 `\r`——CRLF 旧件照常找到边界、只沿用人工段（逐字节，含 CRLF）；LF 旧件行为不变 | CRLF 旧件把整个旧机器段当人工段沿用 | `TF3-` 起 |
| TF4 | glossary 判分隔行的三处同一条：首列去掉所有空白后只含短横与冒号；去空白只去空白 | 带内部空白的分隔行让表头行成幻影条目 | `TF4-` 起 |
| TF5 | 钉子：`HTML_TAG_RE` 剥大写 / 混合大小写的 HTML 标签；TE7-10 认事实不认字面（导入的次序与引号不限、命名空间导入也算，混用与分两条 import 也算（TC-G-04 / S48）；第二份围栏正则按正则字面量认） | 有人把标签类改成只认小写却没人红；无害改写误红、点号写法的第二份漏网 | `TF5-` 起、TE7-10 |

用例实际所在（2027-01-01）：TF2-1、TF2-2 在 unit/status.test.mjs（TC-F-02）；TF3-1、TF3-2 在 unit/final-gate.test.mjs（TC-F-03）；TF4-1 至 TF4-3 在 unit/termbase.test.mjs（TC-F-04）；TF5-1 在 unit/termbase.test.mjs、TE7-10（改写，不是新增）在 unit/handoff.test.mjs（TC-F-05；同日整批评估之后订正过一次——它认正则字面量的扫描器原先排除反引号，``` 围栏正则的第二份抓不住，是一处假绿：现在不排除，并拿样例自检扫描器取得到两种围栏的字面量，条数不变）；TF1 无用例（文档卡：人工核对 + sizes 档 2）。没有新增测试文件，没有新增 CLI。条数 583 → 591（status +2、final-gate +2、termbase +4、handoff 不变）。


## TC-G 判据（术语一致性改进批 G：真实运行报上来的两处 + 收尾的小项——冻结窗里原样重派不记轮、pm-review 逐 chunk 锚与增量补读、内存守卫的早退出口补两项、三处小项）

实现分布：`scripts/status.mjs`（`lastFreezeBatch` / `newFreezeUnits` 两个纯函数、`dispatchEventsBatch` 的第 4 参 `countRound`、硬门改序、`state.freezeRedispatch` 与人话那一句——TG1；`finishTail` 与守卫早退分支——TG3）；`scripts/final-gate.mjs`（`parsePmReview` 多返回的 `anchors`、R15 逐行判——TG2）；`SKILL.md` 三行与封闭集、`references/pm-review.md`（增量补读的规程与局限——TG2）；测试备具 `scripts/test/pm-review-anchor.mjs`（D42-A：给旧写法的 /tmp 拷贝补锚——TG2）；TG4 只动文案、测试与说明——`scripts/verify-mech.mjs` 的两条"译文独有"告警、`scripts/test/unit/handoff.test.mjs` 的 TE7-10（`missingFenceImports`）、`scripts/test/run.sh` 头部与本文件"怎么跑"的布局要求。

| # | 判据 | 防什么 | 钉死用例 |
|---|------|--------|----------------------------------|
| TG1 | 冻结窗里只有"含上一个已记轮的冻结批之外的单元（身份带正文 sha）"的派发才记一轮补审轮；同一轮重派不记、人话写明、2/2 时放行；硬门对有新单元的派发照旧 | 手滑重派或中止后原样重派烧掉 ≤2 的硬门，逼出用户裁决与手工补做 | `TG1-` 起（含 wsp 事件流节选） |
| TG2 | pm-review 每条选样行带该 chunk 译文的 sha，逐行比；锚过期只红那一个 chunk 并点名；行上没锚、指向不存在的 chunk 是全局 FAIL；头部不再有 merged-sha | 一处改动让整份 pm-review 重写；没变的 chunk 的结论被扔掉；非必抽行带着旧结论溜过 | `TG2-` 起 |
| TG3 | 内存守卫拒绝派发时，mtime 对账与人话自检在渲染之前做，告警进写出的 status.md，人话与 `--json` 同源；退出码仍 4 | 机器吃紧时的那份 status.md 缺"谁比谁新" | `TG3-` 起 |
| TG4 | 混用导入写法不误红，"只导入一条 / 有命名空间没用上"仍红；「译文独有代码」的告警对预期情形不再写"疑似误改"；整套要在 monorepo 根的布局下跑 | 少见写法误红；预期的补围栏被写成疑似误改；单拷一个目录白撞一次 | TE7-10（改写，不是新增）+ 文案人工核对 |

用例实际所在（2027-01-02）：TG1-1 至 TG1-6 在 unit/status.test.mjs（TC-G-01；GR3 纯函数那条另加了一句第 4 参的断言）；TG2-1 至 TG2-9 在 unit/final-gate.test.mjs（TC-G-02；TG2-8 / TG2-9 验的是测试备具 `pm-review-anchor.mjs`）；TG3-1、TG3-2 在 unit/status.test.mjs（TC-G-03）；TG4 不新增用例——TE7-10 是改写（TC-G-04，在 unit/handoff.test.mjs）。整套 `bash scripts/test/run.sh` 2027-01-02 在 `20bdd4b` 的内容上实跑：exit 0、607 / 607（15 个文件，严格串行；开工基线 591）。

## 维护规约

1. 新脚本的测试进对应层：算法行为 → `unit/<模块>.test.mjs`；真实文档回归按被测对象选型——**尺寸角色型**（segment 类）→ `regression/fixtures/<类>/<类>-NN.md` 单文件夹具；**行为场景型**（merge/final-gate 类）→ `regression/fixtures/<模块>/<场景>/case-NN/` 工作目录快照夹具。两者都目录自动发现、固定判据表先登记后编码（首个场景型 = merge，M1-M7，见上节）。
2. 夹具是**数据不是代码**：不改写内容；真实事故原文优先（回归价值最高）。
3. 评估标准修改 = 设计变更，须先改 DESIGN 再动测试（防"改标准凑通过"）。
4. 本目录是开发期资产，不属 SKILL.md §5.2 引用封闭集（该集合只管运行时引用文件）。
