# 译前分析细则（analysis）— Step 2 细则

> SKILL.md Step 2 只留产物清单与关卡；生成细则在本件（§6.1 #8 迁出：glossary 打回/投影）。

## 文风基准卡与标题树预译

- 文风基准卡：按 `{skill-dir}/references/style-card.md` 生成 `style-card.md`——原文文风特征转写为中文写作规则，含**文体变化轴**；文体分化的书按部设多锚点。
- 全文标题树预译：正文/目录标题照抄既定译名（预译表是标题双语锚的分母）。

## glossary 一条一译（脚本执行）

- **双选打回**：脚本扫双选条目 → 自动打回重裁定直至零双选（**双选打回 ≤3 轮**，超限转 PENDING-USER）。
- **既定译法投影**：脚本按各 chunk 原文扫描生成（大小写/单复数归一，取该 chunk 将出现的条目子集）——handoff.mjs 物化 `handoff/projection-chunk-<NN>.md`，verify-mech R8-c 消费。
- **义项（Context 列）**：多义词入表，第三格 Context 写本文取的义项与不适用的搭配；固定搭配另立词组条目（走既有的最长匹配吸收）。义项随投影下发给译者与审校者（条目下的 `# 语境：` 行），超过 120 字符截断——所以写成给译者看的一句限定，**不写来源与维护备注**。
- **>64KB 大表**：改 subagent 分段提取 + 脚本合并去重（主 agent 不整读原文，守 O(1)）。

## 术语候选与落位（关卡）

- glossary 与 keep-list 定稿后、进 Step 3 之前：先跑 `node {skill-dir}/scripts/termbase.mjs <workdir> --verb candidates` 生成候选件，评审 subagent 对频次 ≥3 的候选**逐条落位**（补 glossary 行 / keep-list 条目 / 带理由的 ignored），再跑 `--verb coverage`——**过了才进下一关**。
- 为什么：登记表是从原文归纳出来的，没有以"原文里实际出现的专名"为分母核对过——漏登的专名会各 chunk 各译，拖到审校才暴露（实例：一份报告漏了人名 Zuckerberg）。候选集做分母，就是补这道核对。规则、CLI 与已知局限见 `{skill-dir}/references/terminology.md`。
- **评审的语义检查**：候选规则的小写佐证看不到"被文档当专名用的普通词"这一类（存储后端 `Memory`、自造的 `Tier`）。对线索词 called / known as / termed / defined as / we call / refers to 各 grep 一遍原文，读那几句，看被界定的词有没有入表（glossary 行或 keep-list 条目）——没有就补。这一类没有机器兜底，只靠评审读。

## keep-list

- `scoped` 的键必须在三列表（keep / properNouns / abbreviations）里：它只是过滤器，不在三列表里的键会被 Step 5 与终检报登记类 FAIL（`keep-list-scoped`；键与条目按原样、大小写敏感比）。
- 条目写原形 / 单数形：第 4 项译文侧逐字比，复数条目遇到译文用单数会报"被改写"。
- 数组里不放说明句：已交付运行里有人把"类别说明：……"写进数组，它会被当成一个条目。

## 精选表（special-phrases）

- 格式：一条一行 `<英文原句> :: <既定中文>`（`#` 注释行与空行忽略）——终检 R23 的解析契约。
- 左值不带括号：带括号时终检报登记类 FAIL `special-phrases-form`——改表后重跑终检；括号里的释义当正文翻译。为什么：括注对账只认括号内的整段，左值带括号的那条永远兑现不了。

## 括注重复与界面标签

- 括注重复（status 的 ⚠、终检 `annotation-dup`）不判**粗体标签段**上的括注：括注所在行以粗体起头（前面只允许空白或列表符号），括注落在这行开头连着的某个粗体段里，该段是「中文（English）」加可选冒号，括号前那段不含「。」与「；」。例：`**推理（Reasoning）**`、`**回答（Answer）** 游戏：…`——同一个标签在多个 chunk 各出现一次、在同一 chunk 出现多次，都不算重复。
- 照判：粗体整句（`**……（AI-first）公司。**`）、行中加粗片段、表格单元格、不带粗体的标签行；台账保留而译文里一处都没有的括注照旧进跨 chunk 判定。标签上的括注照旧进括注对账——台账里要有它。
- 为什么：界面标签逐节重复是版式定的，译者删不掉——已交付译文里 11 处重复括注有 7 处是它，照报等于让人去改一个改不掉的东西。判法只有一处：`scripts/termbase.mjs` 的 `labelAnnotationMatches`。

## 原文工作件的头部与不译的块

- 头部：落 `original-<title>.md` 时就把剪藏工具带的 YAML 头、`Title:` / `URL Source:` 这类行换成 **H1 + 元信息块**（`来源:` / `作者:` 等可选行）。为什么：YAML 头整块是英文，不在围栏里，原样留在译文里就撞残留英文（en-residue）；落盘之后再改头，chunk 的内容 sha 变了，要 re-keying。
- 参考文献这类逐字保留的块（References / BibTeX / 引用行）：原文工作件与译文**都围栏**。为什么：围栏内不进术语视图（候选、投影）、残留英文与括注对账——不围栏就连环误报。代价：交付物里这些块是围栏块，不是列表。
