# G3 三角色评审记录 — 术语一致性计划 v0

> 日期 2026-12-08。被评审对象 = plan-v0.md（当时在 /tmp，评审后迁入本目录）。三个评审 subagent 并行、互不知晓，各自拿到同一份草案与同一组材料（skill 源码、5 个已交付真实运行目录、度量脚本），并被要求亲自核对要依赖的断言。
> 三份报告按返回原文收录，未改一字（仅把通知通道里的 `&gt;` / `&lt;` 还原为 `>` / `<`）。取舍见 plan-v1.md §9。
> 评审期间各角色自建的只读探针在 measure/：`rv-probe*.mjs`（工程师位与架构位）、`qa-*.mjs`（QA 位）。

## 角色与提问

| 角色 | 只关心 | 被问到的要点 |
|---|---|---|
| 架构 | 设计是否对、是否够小、是否与 skill 既有架构自洽 | 缺口真伪与遗漏；T1–T7 是否最小；与既有原则的冲突；分批顺序；更简单的整体替代方案 |
| 工程师 | 能否照草案落地、风险在哪 | 落点与 import 环；冻结格式与字节比较；正则与计数边界；status 状态机改动面；字节门与用例 |
| QA | 验收判据是否可证伪、会否放过坏实现、基线会否被破坏 | V1–V10 逐条；证据数字独立复核；基线影响；度量脚本本身可信度；批 A 必补用例 |

---

## 一、架构位

### 1. 判定：有条件通过

方向与既有架构自洽，批 A 对准了全部实证；T4/T5/T2 超出最小机制，T7 落点与豁免有硬伤。

### 2. 发现清单

**M1 major｜T4 严格 FAIL 无实证，且违“机械不判语义”。** 13 条低兑现率逐条看原文：1 条量度假象，12 条全是正确的按语境变译（token 3/1＝公司名/令牌/词元，channel＝公开频道/渠道，loop、control、prompt…），真阳性 0。修法：砍 FAIL 档与 r 标定，并入 T6，全类 WARN 进 Step 8 清单。

**M2 major｜T7 误杀已交付稿。** 五份台账跨 chunk“保留”重复 8 处，5 处是 URL 引用括注；按草案规则 4/5 个运行终检 FAIL。修法：比对键用译文括注全串（防 token 两义），URL 豁免。

**M3 major｜T7 只放终检＝最贵暴露点。** 冻结窗后删一处括注要走 fixer→delta 重审→冷读刷新→pm-review 重生成；有前移先例（verify-mech.mjs:566 B3 注）。修法：status 批后派生“重复保留→非归属 chunk 回 adjudicate”，终检留硬判；parseLedger（final-gate.mjs:91）移入叶子。

**M4 major｜“加两列”非最小。** 义项与既有 Context 列同质——真实表已在这样写（State-of-AI glossary:13，SDLC glossary:28/33/42），只缺不进投影；排除搭配只在计数/吸收时有机械价值。修法：renderProjection 把 Context 渲成 `# 语境：` 行；固定搭配入表为词组条目走既有最长匹配吸收；两列推迟。

**M5 major｜T5 过重。** 台账落盘本身对（translate-prompt.md:49/60 聊天回传断会话即丢），但“逐条确认/偏离＋自报不一致→打回”与 R8-c 重复。修法：只留表外自裁定落盘＋未归并清单＋跨 chunk 多译法清单。G5 表述须改：final-gate.mjs:366 本就按现 glossary 对全部 chunk 重推导 R8-c，缺口是“晚且只查 m=0”，terms-stale 降 WARN 即可。

**m1 minor｜m 计数漏洞。** ①锚行凑数——commerce `IDs` 正文 0 次，仅标题锚行使 checkKeepList 通过（verify-mech.mjs:195 原样子串）。此即 §8 悬案答案：非 waiver、非事后改表（keep-list 提交 a337886 早于译文 6 小时）。②长条目译名含短条目不扣。修法：n、m 均剔锚行与长条目后计；keep 条目勿用复数形。

**m2 minor｜T6⑧ 证据错位。** 6 个混用候选全在频次≥3 带，与 T1 关卡同集，T1 后不再表外；频次 2 带未度量。修法：⑧ 覆盖含 ignored 的全部表外候选，或先量再定。

**m3 minor｜T1 噪声不止月份国名。** 标题 Title-Case（weight-space "Can"×7 全出自 `### Can Astra…`）、月缩写。修法：跳过 ATX 标题行，停用表含月缩写。

**m4 minor｜T3 无实证。** 五原文定义句命中 7 处、零错误。降为候选＋WARN，撤 V6；“摘录须在该 chunk”在 re-keying 后假 FAIL，改查全文。

**m5 minor｜契约未对账。** `term-candidates-*` 未入 import-draft BOUNDARY（:54-67）→默认隔离；T8 对无台账导入稿判 FAIL/WARN 未定（建议比照 adjudications：逐 chunk 必有文件、可空）；两个 parseGlossary 语义不同（handoff.mjs:38 丢 [KEEP]、拆别名；consistency.mjs:211 留 isKeep）；义项行须复测 sizes 档 3b 附件预算。

**n1 nit｜** keep-list `scoped` 按 chunk 号定位，re-keying 后失配，应写明义项是其内容定位替代；T5“机械替换”无脚本，实为手工。

**分批与替代｜** A 不变；B 缩为 Context 渲染＋T3 观测；修剪后的 T5 不依赖义项列，可与 B 并行；C 取消。“先 WARN 后硬判”对 T3 恰当，T1/T7 确定性强、可落位/可豁免，可直接硬判。仅 Step 8 加语义归并的替代方案事实已存在（冷读＋决策 subagent）且漏了 Zuckerberg——缺的正是机械议程。缺口划分：七条皆真，但 G3/G6 危害无实证，G4 真实形态是锚行凑数。双语视图无术语缺口；并行下串行增强段缺省（handoff.mjs:125）会放大 G5。

### 3. 做对了的

- T1 非重复劳动，是 LLM 抽取的召回分母（231/61 复核相符）；唯一实证的表外不一致（Zuckerberg，c13 同句三名留英一名译中，冷读与 consistency 均未报）正是它能拦的。
- G7 为真且串行下已在发生。
- terms.mjs 作零依赖叶子正确：status.mjs 已 73KB 且不识 glossary。

### 4. 核对声明

亲核：SKILL.md 20,335B（HEAD 19,894B）；handoff.mjs:38/69/92、verify-mech.mjs:187/195/395/541、final-gate.mjs:91/366/471-496、status.mjs:559-565、import-draft BOUNDARY；measure.mjs 五次全量输出（231/61、366/13、299/258 相符）；13 条逐条看原文；IDs 案以 verify() 复跑；台账重复扫描。
未核：r/N 假阳性率、更大文档的候选噪声率、频次 2 带；未跑 run.sh。

---

## 二、工程师位

### 1. 判定：有条件通过

落点与冻结格式的核心判断成立；T4 口径、T1 盲区、T3 零召回、terms.mjs 成环四条须先定稿再开工。

### 2. 发现清单

**① major** terms.mjs 带工作目录 CLI 又被 status import——CLI 若用 `scanWorkdir` 即成环。修：只依赖 node 内建、只导出函数声明，目录扫描自带或 verb 挂 status.mjs。

**② major** T4 的 m 口径未定，真实数据在 PASS/WARN/FAIL 间翻转：子串计数被更长译名灌水（AI-Native-SDLC c03 agent n=9，m 17→排除后 9；commerce c01 tool 36/21），排除后又可归零（c04 stage 7→0，现靠子串才过 R8-c）；zh 子串对 41/34/17。修：m=0 判保持 `includes` 原语义；分级层 n/m 两侧同口径（词边界+enVariants，原文剥围栏/行内/URL，译文先剥锚行）；zh 互为子串的条目自动归语境类。接入位：verify-mech:541-554 R8-c 块内，类别经新 `opts.glossary`（final-gate:374 可传；CLI 加 `--glossary`，缺省只留 m=0 判）。

**③ major** T1“全大写 ≥3 字母”漏两字母词，恰是混用高发区：State-of-AI `US` 原 61/译留 9、UK 11/1、EU 11/4，均未入表。修：两字母全大写频次 ≥N 也入候选。

**④ major** T3 在 5 篇真实语料上 9 个模式有 8 个命中 0，`call(s)` 75 次抽样全噪声（model calls / call for）。修：cue 后须接引号/斜体/行内代码/加粗的标记词，或与 T1 候选交集；V6 只验摘录在场，补“真实语料召回 ≥1”判据。

**⑤ major** T7/V9“指向小编号 chunk”方向反：首现在小号，应打回后续 chunk，否则删的是首现括注。半径 scoped（改后续 chunk 台账+去括注），入 annotation 检查族。

**⑥ major** T5 terms-stale 无锚：`fingerprint()`（status:465）与 verify-results 记录均不含 glossary sha，无法判“已按新表复检”。修：记录加 `glossarySha`，deriveState 比对后 stage 回 verify；改动面 deriveState/plainLines/plainSelfCheck（仿 residue 行）/renderColdStart 各 +1；SCHEMA_VERSION 不升（import-draft:122 严格 `!==`，升版拒收在途目录）。

**⑦ minor** import-draft:65 `/^terms/` 命不中 `term-candidates-*` → 默认隔离；目录已有种子 terms.md，再添 terms.mjs/terms/ 共四个 term* 名。修：产物入 `terms/`，模块改名 glossary.mjs。

**⑧ minor**“import 方与测试不动”不成立：consistency.mjs:211 自带 parseGlossary（`{english,translation,isKeep}`，[KEEP] 保留非跳过），统一即改其测试；handoff.test:50-51/114-118 strict deepEqual 钉死键集，义项键只能条件添加。另 4/5 真实表头非 `English term`，现解析器产幻影 `English :: Translation`。

**⑨ minor**“SKILL.md 净增 ≤0”不现实：21-22 行封闭集逐件枚举，加两件 +30B，Step 2 指针 +18B，Step 5 `--glossary` +~25B——压缩目标应 ≤19,925B。“细则全进 terminology.md”也不成立：译者只读 translate-prompt.md（5,515B，余 ~480B），回传台账格式与 `# 义项` 说明须写入。

**⑩ minor** sizes 档 3b“投影 ~1,400”是常量（sizes.test:162）；真实投影 AI-Native-SDLC 均 1,905/峰 2,310B 已超而测试无感。修：夹具带义项行实测。

**⑪ nit** `IDs` 译文实为 1 次非 0，≥1 即过，无 waiver，§8 可结。驼峰正则内层 `[A-Za-z0-9]*` 改 `[a-z0-9]*` 免理论回溯，实词匹配不变。

### 3. 做对了的

- 核心数字可复现：231/61、366/13、Zuckerberg 混用逐条核符。
- `# 义项：` 走 `#` 通道成立：parseProjection:399 跳任意位置 `#` 行，3 列夹具字节不变，final-gate:368 字节比较同源。
- “假阳性 >2% 整类降 WARN”的止损条款必要：r=0.5 实测已 3.55%。

### 4. 核对声明

亲自核过：全部行号引用、import 图、SKILL.md +441B（19,894→20,335）、5 目录 glossary 列数/keep-list 键/投影体积、上述全部实测数字。未核：“53 个里约 40 个为月份国名”（只看前 16 个）；未跑 run.sh 与任何现有测试文件；G5"14→8"。

---

## 三、QA 位

### 1. 判定

**有条件通过**：问题与 G2 证据成立，批 A 可机械验收；但 V2/V7/V8/V9 的反例会放过坏实现、T6 零判据、基线影响清单漏三处。

### 2. 发现清单

**major**

- **M1 V9 归属方向反了**。adjudicate-prompt.md:18 定“首现处保留、再现一律删除”，违规方是大号 chunk；按“指向小编号”写断言，修复环会重裁合法的首现块，FAIL 不消解→PENDING-USER。修：scope=大号 chunk，文案注“首现 cNN”。
- **M2 落位匹配语义未定**。measure.mjs:86 `covered()` 双向包含（候选 GPT 被 keep "GPT-5" 覆盖）；State-of-AI 六个 scoped 键五个（Penn/Universal/UN/NO/RL）不在三列表，checkKeepList 只遍历三列表（verify-mech.mjs:189），今为死条目——T1 算不算落位、T4 是否开始强制都未定；`ignored` 空理由也放行。修：整词+大小写不敏感、仅对 glossary.en 取复数、不与 keep 做子串包含；scoped-only 算落位加 WARN；reason 非空。
- **M3 T6 无判据且改输入面**。consistency.mjs 不读原文（:229-263），①加“原文 n”须新读 chunks/；consistency.test.mjs:118-129 夹具无 chunks/ 且断言 exit 0、termFlags===1。
- **M4 V7 的 m 计数视图未定**。§8“未追查”的 IDs 已查明：原 6/译 1，唯一一处在标题锚行（c02:130），正文五处均作 ID——keep 门被非译文产物满足。修：m 剥锚行/围栏/行内代码/URL，n 整词。
- **M5 基线影响漏项**：(a) consistency.mjs:211 另有一套 parseGlossary（{english,translation,isKeep}），“统一入 terms.mjs”会改 consistency.test.mjs:36-43 的语义；(b) verify-mech.test.mjs:63 INHERITED 含 keep-list（fork 对照契约），T4 计数判须挂新 check 名；(c) SKILL.md:21-22 封闭集与 README GR5“11 个 CLI”无测试校验。

**minor**

- m1 V1 无内容神谕（空输出也“字节相同”）；measure.mjs:77-80 把 `## What` 行首词计入（AI-Native What 14/How 13 即此）。修：小夹具期望输出逐字节钉死。
- m2 V3 缺“篡改”反例；覆盖 FAIL 的 scope/动作未定——按 C-7 global 半径会“全局作废重走”，实际补落位重跑终检即可。
- m3 V9 未管 agent/agents（final-gate.mjs:95/:482 均精确串）；V8 反例“入表后 PASS”放过落选译法残留（终检只看英文入表）。
- m4 V4“现有字节等式夹具”名实不符：等式夹具是风格卡投影（SP1/SP3），术语投影只有 includes+幂等（handoff.test.mjs:191-204）；义项行使投影变大，sizes 档 3b 仍按固定 1,400B 估（sizes.test.mjs:162，真实已 2,310B）。
- m5 T4 的 2% 校准无标注程序；按现数据 13/366=3.6% 已超阈，中文主语省略是独立于多义的假阳性源（m<n 占 n≥3 行 9–21%）。
- m6 V10 缺判据登记（README F14/F15、GR5）与“零删除零改名”核对法；静态 grep `test(` 得 236≠247，须运行时计数；基线须取 HEAD e4bfe37（工作区 sizes 档 1 红）。
- nit：`terms.mjs` 与工作区 `terms.md` 撞名，import-draft.mjs:65 `/^terms/` 会整体 keep `terms/` 目录；①现有裸英文计数未剥括注（State-of-AI ① agent 14 多为 `智能体（agent）`）。

### 3. 做对了的

- G2 亲手复现：chunk 13 同句 `Altman、Hassabis 与 Musk` vs `扎克伯格`，keep-list 无 Zuckerberg。
- 终检零信任沿用 F1 同款路线，V3 可机械判定。
- G4 十三条如实拆出多义与量度假象，没有当“不一致”证据用。

### 4. 批 A 必补用例

1. [V1 正] terms.test：固定夹具输出逐字节=钉死串；围栏/行内代码/URL 内×3 与 `## What` 行首不入候选。
2. [V2 边界] 频次恰 3 入关卡；频次 2 不入但进 T6⑧ 清单。
3. [V2 反] ignored 空/纯空白理由→exit 1；非候选的 ignored→WARN。
4. [V2 匹配] "Zuckerberg" vs ignored "zuckerberg"→落位；"Agents" vs keep "agent"→不落位；scoped-only 键→落位+WARN；keep∩glossary 同词且 zh≠en（AI-Native SDLC 形态）→WARN。
5. [V3 反] 篡改候选件（删行/改频次/加假候选）→结论同删件；check 名、scope=global、动作文案钉死。
6. [V9] c03/c07 均 «agent» 保留→FAIL scope=c07 且含“首现 c03”；«agent»/«Agents» 同判；精选表条目 PASS。
7. [T6① 基线] 现有 consistency 夹具（无 chunks/）→仍 exit 0、termFlags===1、n 列"—"。
8. [V7 预埋] keep 条目仅出现在标题锚行→m=0→FAIL（批 C 前先钉视图）。

### 5. 核对声明

- **亲核**：measure.mjs 五个运行重跑，231/61、366/13、299/258/2 逐数复现；Zuckerberg 同句；SKILL.md 20,335B（HEAD 19,894B，+441B）、sizes 档 1 红（单文件实跑）；草案引用的 handoff/verify-mech/final-gate/status/adjudicate-prompt 行号全部属实；IDs 现象追到锚行；status/import-draft 运行时计数 55/10。
- **未核**：247 全量（未跑全套）；“自裁定 14→入表 8”全链（仅见 analysis-notes:403 一行）；T3 定义句模式在真实语料的噪声率。
- **度量带偏评估**：候选“61 未入表”实含约 36 个月份/地名、7 个噪声，真空档约 12（草案已自注）；“混用 6”中 5 个是噪声——分类器把首现括注 `中文（English）` 算作“保留英文”。结论未被带偏，但 T6⑧ 沿用同分类器会同样噪。

---

## 主 agent 对评审的复核（2026-12-08）

- T7 重复保留：`measure/verify-review.mjs` 复核 5 个运行——跨 chunk 重复保留 8 处（State-of-AI：AI-first[c1,c13]、GPT-5.5[c4,c11]；weight-space：Reasoning[c1,c2,c3,c4] + URL 引用括注 3 处；code-review、commerce-agents 各 1 处 URL 引用括注），与架构位数字一致。
- 两字母全大写（剥标题锚行后）：State-of-AI `US` 61/0、`UK` 11/0、`EU` 11/3——工程师位的“保留 9 / 1”含锚行；正文只有 EU 是真混用。
- scoped 死键：State-of-AI 六键五死、AI-Native-SDLC 一键死，与 QA 位一致。
- glossary 表头：5 个真实表里 1 个是 `English term`、3 个是 `English`（产幻影条目）、1 个首行非 ASCII；幻影条目未进过落盘投影。
- IDs：已交付稿正文写 `ID`、`IDs` 只在标题锚行——keep-list 同时含 `IDs` 与 `ID` 两条。
