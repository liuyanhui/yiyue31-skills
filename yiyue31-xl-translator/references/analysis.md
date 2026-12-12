# 译前分析细则（analysis）— Step 2 细则

> SKILL.md Step 2 只留产物清单与关卡；生成细则在本件（§6.1 #8 迁出：glossary 打回/投影）。

## 文风基准卡与标题树预译

- 文风基准卡：按 `{skill-dir}/references/style-card.md` 生成 `style-card.md`——原文文风特征转写为中文写作规则，含**文体变化轴**；文体分化的书按部设多锚点。
- 全文标题树预译：正文/目录标题照抄既定译名（预译表是标题双语锚的分母）。

## glossary 一条一译（脚本执行）

- **双选打回**：脚本扫双选条目 → 自动打回重裁定直至零双选（**双选打回 ≤3 轮**，超限转 PENDING-USER）。
- **既定译法投影**：脚本按各 chunk 原文扫描生成（大小写/单复数归一，取该 chunk 将出现的条目子集）——handoff.mjs 物化 `handoff/projection-chunk-<NN>.md`，verify-mech R8-c 消费。
- **>64KB 大表**：改 subagent 分段提取 + 脚本合并去重（主 agent 不整读原文，守 O(1)）。

## 术语候选与落位（关卡）

- glossary 与 keep-list 定稿后、进 Step 3 之前：先跑 `node {skill-dir}/scripts/termbase.mjs <workdir> --verb candidates` 生成候选件，评审 subagent 对频次 ≥3 的候选**逐条落位**（补 glossary 行 / keep-list 条目 / 带理由的 ignored），再跑 `--verb coverage`——**过了才进下一关**。
- 为什么：登记表是从原文归纳出来的，没有以"原文里实际出现的专名"为分母核对过——漏登的专名会各 chunk 各译，拖到审校才暴露（实例：一份报告漏了人名 Zuckerberg）。候选集做分母，就是补这道核对。规则、CLI 与已知局限见 `{skill-dir}/references/terminology.md`。
