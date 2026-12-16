# 术语一致性（terminology）

适用于 Step 2 候选与落位、义项下发、译者回传归并、Step 4 括注重复、Step 5 keep-list 正文保留、Step 8 清单 ①。实现在 `scripts/termbase.mjs` 等，判据在 `scripts/test/README.md` 的「TC-A 判据」「TC-B 判据」。

## 1. 候选（Step 2）

`node termbase.mjs <workdir> --verb candidates [--json]` → `termbase/candidates-<title>.md`（列全部候选，不限频次；机器生成，勿手改，重跑覆盖）。

- **候选单元是名字跨度**：camel / caps / medial 三种形状的大写词元，带连字符、版本号，同行相邻的并成一条（`Claude Code`、`GPT-5.5`）。不跨行，小写词不成词元。
- 视图先剥围栏、行内代码、URL、裸域名、HTML 标签；位置规则只对 medial 起头的跨度生效。
- **停用表** 258 条（月份、地名、罗马数字、功能词、带编号通名等，全文见 `termbase.mjs` 的 `STOP`）。多词跨度只在名字词元全部停用或整串在表时丢弃——以停用词开头的真名字不能被静默丢掉。停用词在本文档另作专名时由评审者补登。
- **标题行**不产候选，但已入候选的词在标题里的出现计入频次——正文 2 次、标题 1 次的专名不能溜过关卡。
- **小写佐证**：候选的字母词（全大写除外）若在同一语料里也都以小写整词出现，就不入候选——文档把它当普通词用，大写只是排版。代价：首字母大写的普通词被当专名用的一类（存储后端 `Memory`、自造的 `Tier`）不再进候选，归 Step 2 评审的语义检查（`analysis.md`）。
- 其它局限：小写字母起头的名字（`eBay`）不成词元；只剩全大写词的普通词淘汰不了（`PAGE`）。

## 2. 落位（Step 2 关卡；终检 2.5 段重推）

`node termbase.mjs <workdir> --verb coverage [--min-freq N] [--json]`，只读。退出码 0 全部落位 / 1 有未落位 / 2 目录或登记表异常 / 4 symlink 调用。

频次 ≥3 的候选必须落位，评审 subagent 逐条三选一：
1. glossary 行：`English :: 中文 [| 别名]`；
2. keep-list 三列表（keep / properNouns / abbreviations）；
3. keep-list JSON 的可选键 `ignored`，理由不能为空（空理由 = 绕过关卡）：
   ```json
   "ignored": [ { "term": "July", "reason": "月份" } ]
   ```

- **语境内的词级包含**：候选的每一处出现都在同一条已登记多词条目的一处出现之内，才算落位（`SK` 都在 `SK hynix` 里）。必须"每一处"：`Google` 单独用了 19 次，登记 `Google DeepMind` 接不住。
- 不做无条件的子串包含——会造成假落位，关卡形同虚设。`scoped` 的键不在三列表时落位但出 WARN。
- **终检零信任**：第 2.5 段从 `chunks/` 原文 × 登记表重推导候选与落位（`term-coverage`，global），不拿落盘候选件下结论——防删件、改件灭判；不一致只 WARN。keep-list 解析失败时不下判定（登记表未知，空表判会报假未落位）。处置：补登记后重跑终检，不作废翻译成果。

## 3. 括注重复（Step 4；status；终检 6.5 段）

首现括注全文只保留一处。同一术语会在多个 chunk 各保留一次，所以要跨 chunk 聚合（归属 = 最小 chunk 号，其余违规）；同 chunk 看译文里同一括注的出现次数（台账返回集合，相同行被折叠；先剥标题双语锚行——那是英文标题照录，括号不算译文括注）。违规方回 Step 4 删标记——只提示不拦截会拖到终检才暴露；终检对两种重复都按违规 chunk 报 `annotation-dup`。

豁免三类，两条路径共用：带 scheme 的 URL；精选表左值；文件路径与裸域名（`plan.md`、`.claude/settings.json`、`airstreet.com/event`）——原样保留、没有译法漂移。路径只认"小写扩展名 + 主干不混合大小写"：`Node.js`、`Next.js` 是产品名，`ASP.NET` 扩展名大写，都不豁免——放过真术语括注等于漏掉一次重复检查。局限：主干混合大小写的文件名（`MyComponent.tsx`）不豁免；全小写写出的带点产品名（`node.js`）会被当成文件名。

## 4. keep-list 正文保留（Step 5，`keep-list-body`）

原文出现的 keep-list 条目（含单复数形态）须在译文正文原样保留。只剥标题双语锚行再判——锚行是原文照录，不算译文保留；代码与 URL 里的保留照算。条目只出现在原文标题行、译文标题译成中文，同样违规：标题也是正文。已知误差：`News` 的单数形是 `New`，正文出现独立的 `New` 会让 `News` 被判已保留。

## 5. Step 8 清单 ① 的两列

① 与 en-residue 用同一个散文视图（首现括注对不算裸英文残留），表上加「原文出现次数 / 译名出现次数」：前者在原文视图（正文 + 标题行）按单复数形态整词计数，后者在剥掉锚行的译文里数主译名与别名——否则决策 subagent 分不清残留是漏译还是可接受的保留。读不到 `chunks/` 时两列记 `—`（原文未知，不是 0 次）。局限：形似括注对或裸域名的 glossary 术语（`Pair(s)`、`Node.js`、`spec.md`）在共享视图里被剥，① 与 en-residue 都看不到。

## 6. 义项下发

glossary 第三格 Context（写法见 `analysis.md`）随投影下发：有义项的条目下一行是 `# 语境：…`。局限：投影变大后审校单元包更易撞 40KB，出口是首审切半送审。

## 7. 译者回传

表外术语写进 `termbase/return-chunk-<NN>.md`（格式见 `translate-prompt.md`），Step 5 与终检判 `return-format`、`return-merged`。登记类 FAIL 不动译文、不写 reject：补登记或改台账后重跑；只有登记类 FAIL 时终检不作废译文、不重审。局限：台账是人工件，删了就无可判的——译者回传的条数与文件行数对一下；`ignored` 的键不再比多译。
