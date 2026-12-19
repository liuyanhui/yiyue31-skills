# xl-translator 术语一致性批 D（清积压）— 实施计划 v1

> 状态：**v1 定稿**，2026-12-19。§6.2 的四件用户同日回"同意"——全部按建议（HANDOFF §1.11 #30–#33）；规格 S26–S31 已逐字并入 HANDOFF §3，卡面在它的 §4.6，判据在它的 §5，D21–D28 在它的 §2。v0（同日，`1f99551`）§5 的五件已有答复：第 1–4 件按建议（scoped 死键报登记类 FAIL；串行增强段接受现状并写进文档；小修五处都做；`terminology.md` 那一句不补），第 5 件是做三角色评审。v0.1（同日，送审稿）经三角色评审（架构 / 工程师 / QA，并行、互不知晓；判定"有条件通过 / 不通过 / 不通过"——不通过的两条理由都是文档层面的错，见 §11），本稿按评审修订。修订稿交回三位评审者各自复判必改项：架构、工程师位改判"通过"；QA 位七条全部已解决，复判带出两条判据文字的问题（反例不可满足、一处对照与整词的定义矛盾）与一处笔误，已按它给的写法改掉。补收来源 ④ 带出的四件见 §6.2（已裁定）。规格 S26–S31 在 §3。取证脚本是 `measure/measure-d.mjs`（只读、确定性、可重跑：`node measure-d.mjs <refined-stock/xl-translator>`）；另有一组真实 CLI 的手跑对照（§2.3，/tmp 拷贝）。本稿没有改任何运行时文件，没有重跑测试。
> 问题：批 C（tag v0.6.1）收官之后，术语一致性的"硬判"还有一处没人守、一处靠调用的人记得：① keep-list 里写了 `scoped`、却不在三列表的键从不被检查——5 个已交付运行 8 个键里 6 个是这种，其中 2 个与已交付的译文相抵触。② Step 5 的标准调用不带 `--keep-list`，keep-list 的两项检查在标准调用里从不跑；照 SKILL.md 的调用行在今天重跑已交付译文，会报出 10 条假的"疑似整句漏译"。另有：统稿之后重跑 merge，`references/unify.md` 要求先重扫，status 却直接给 `cold-read`；登记在册的零碎问题若干；以及已交付运行自己在 REPORT 的"异常与升级记录"里记下、从未反馈进技能仓库的 13 条候选（§1.1 来源 ④）。

## 0. 结论

- **六张卡立卡**（规格 §3，卡面 §4；§6.2 的四件 2026-12-19 已裁定，全部按建议）：
  - **TC-D-01 统稿清单带合并稿锚**（S26）：`consistency.mjs` 在清单的"底料锚"里写合并稿的 sha；status 在 `consistency` 阶段发现清单的锚不是现行合并稿（或清单不带锚）时，动作位先给重扫，再给 `cold-read`。
  - **TC-D-02 让 Step 5 真的查 keep-list**（S27）：CLI 把自动读到的登记表也当 `keepList` 传给第 4 / 4.5 项，chunk 号缺省取译文文件名；scoped 死键报登记类 FAIL `keep-list-scoped`（Step 5 与终检）；第 4.5 项两头按整词；文档补 `keep-list` 的写法。第 4 项（继承检查）不动。
  - **TC-D-03 零碎小修五处**（S28）：`--help` 退出码（两个 CLI）、`consistency.mjs` 选表、glossary 次列只有 `/`、glossary 第二张表的表头、`stripHeadingAnchors` 不识别围栏。
  - **TC-D-05 真实运行报上来的三处**（S29）；**TC-D-06 G3 对账豁免机械括注**（S31）。
  - **TC-D-04 文档与登记**（S30，收尾卡）。
- **v0 → v1 改了什么**：
  1. 候选补了来源 ④（§1.1）——已交付运行 REPORT 的"异常与升级记录"节，v0 没收：13 条，逐条对过现在的代码。3 条进新卡 TC-D-05；5 条并入 TC-D-02 与文档或请裁定；1 条已被批 A / B 带掉；4 条留在 backlog（其中僵尸文件那条的"假 FAIL"一半已被 M6 带掉）。
  2. **TC-D-02 的重心换了。** v0 写的是"scoped 死键 + 整词"；量下来更要紧的是 Step 5 的标准调用根本不查 keep-list（§2.3）。卡的重心改成"让 Step 5 真的查"，整词只落在第 4.5 项。
  3. 订正 v0 两处：(a) "第 4 项也改整词"撤回——`checkKeepList` 是继承检查，有用例钉着"与 fork 源同判"（§6.2 ⑧）；(b) v0 写"采用登记类 FAIL 时取消覆盖关卡那条 WARN"不对——Step 2 的 WARN 不动（S6 冻结），两处出声不冲突。
  4. 数字订正：子串盲区 v0 写"35 处 / 26 个条目"；按"条目与它的单复数形态都只以更长单词的一部分出现"重算是 **19 处 / 14 个（运行 × 条目）**，另有 15 处是单复数形态（§2.2）。v0 的整词比法对 `.github/workflows/` 这类头尾不是词字符的条目也要求边界，多数了一处。
  5. **按评审修订（v0.1 → v1）**：S28 第 4 处收窄到表头判据、第 3 处登记为"既有断言只加不改"的明示例外（工程师 M2）；S26 判定先看合并稿在不在、指纹加 `merged:` 段（工程师 m1、QA M4）；S27 的终检两处集合、chunk 号为 null 的口径、与 Step 2 判据不同的说明（工程师 m2–m4）；S29 的算术错、非表格行的漏判、已知局限（工程师 M1、架构 m1 / m5、QA M2）；§8 的对拍口径写成 diff（QA M5）；验收里的"红"按断言说（QA M6）；判据补能分辨错误实现的用例（QA M7）；HANDOFF 的 S10 / S19 两条订正注（架构 M1）。

## 1. 现状复核（批 C 之后）

- 基线：tag `yiyue31-xl-translator/v0.6.1`（`9a2057f`）；run.sh 431/431（status 98、merge 19）。没有在途运行——refined-stock 里带 merge 事件的 5 个运行都已交付。
- 五个已交付运行都在批 A 之前交付（2026-09 至 11：sdlc、com 在 9 月，soai、cct 在 10 月，wsp 在 11 月初）。按现在的代码重跑它们的 Step 5 / 终检会报出一些 FAIL，都是之后才立的检查（§2.3）——这不说明现行代码有问题，但说明"已交付运行上判定不变"这句话要按检查逐项说（§8）。

### 1.1 候选与去向

行号按 2026-12-19 的树（`1f99551`），按名字定位。来源：① HANDOFF §1.2 / §1.5 / §10；② 两份评估报告（`evaluation-TC-A.md`、`evaluation-TC-B.md`）；③ 这次核对新增；④ **已交付运行 REPORT 的"异常与升级记录"节**。④ 的读法：五份 REPORT 的这一节逐行读（sdlc 的 REPORT 没有这一节）——weight-space `REPORT.md` 第 85 行列了六条"gate 缺陷"并写明"登记待反馈 skill 仓库"，同一次运行的 `analysis-notes.md` 另记两条（第 106、149 行）；State-of-AI `REPORT.md` 第 108、110 行一条；cct `REPORT.md` 第 87 行一条（细节在 `analysis-how-the-claude-code-team-does-code-review.md` 第 280 行）；commerce-agents `REPORT.md` 第 64–65 行两条（细节在 `analysis-commerce-agents-anatomy.md` 第 51–53 行）。④ 的每一条在 HANDOFF 里都搜不到——反馈这一步没有发生过。（v0.1 第一次收来源 ④ 时用关键词搜的，只搜到 weight-space 与 State-of-AI 的 9 条——cct、commerce-agents 的三条措辞是"错配""不兼容""撞 gate 正则"，没被搜到；架构评审指出后改为逐行读。）

| # | 候选 | 来源 | 现在的代码 | 去向 |
|---|---|---|---|---|
| 1 | keep-list 的 scoped 键不在三列表时是死条目 | ① §1.2 #1 | `checkKeepList` 与 keep-list 正文保留都只遍历三列表，`scoped` 只是过滤器（`verify-mech.mjs` 第 4 / 4.5 项） | TC-D-02 |
| 2 | keep-list 的"原文含该条目"是子串包含 | ① §1.5 #11 | 第 4 项与第 4.5 项都是 `original.includes(t)` | TC-D-02（只落第 4.5 项） |
| 3 | 统稿清单不带合并稿锚 | ① §10 #39 ④ | 清单的"底料锚"只写散文的字符数（`consistency.mjs` 的 `buildChecklist`）；status 只看清单文件在不在（`scanWorkdir` 的 `globals.consistency`） | TC-D-01 |
| 4 | `status.mjs --help` 退出码是 1 | ① §1.5 #9 | CLI 入口少了 `&& !opts.help`；`consistency.mjs` 同病（来源 ③） | TC-D-03 |
| 5 | `consistency.mjs` 选表不走 `findGlossaryFile` | ③ | 取目录序第一个 `glossary-*`，与 `findGlossaryFile` 逐式同值、只是各写一份 | TC-D-03 |
| 6 | glossary 第二列只有 `/` 时主译名 undefined | ① §1.2 #7 | `parseGlossary` 按 `/` 拆出空数组，`parts[0]` 为 undefined | TC-D-03 |
| 7 | glossary 第二张表的表头成幻影条目 | ① §1.2 #8 | `glossaryRows` 只把第一条分隔行之上当表头 | TC-D-03 |
| 8 | `stripHeadingAnchors` 不识别围栏 | ① §1.5 #10 | `termbase.mjs` 的 `stripHeadingAnchors` | TC-D-03 |
| 9 | 串行增强段在同批并行时缺省 | ① §1.2 #5 | 前邻没过审就缺省（`handoff.mjs` 的 `renderContext`） | **已裁定**：写进文档（TC-D-04） |
| 10 | `stripMechanical` 的副作用；清单 ① 与 en-residue 实参不同 | ① §10 #20 ⑥；② TC-A §3.4 ③ | 没变 | §5 |
| 11 | scoped 按 chunk 号定位，re-keying 后失配 | ① §1.2 #6 | 没变 | §5 |
| 12 | 终检 6.5 段的跳过条件；终检 chunk 集与 CLI 的目录列举 | ① §1.5 #12、#13 | 没变 | §5 |
| 13 | 升级前的 merge 事件不带 `chunkShas` | ① §10 #38 ① | S24 规定不判（已接受） | — |
| 14 | 零碎登记四处（其一："同名异义的 `REGISTRY_CLASS_CHECKS`"） | ② TC-B §3.4 ①②；TC-A §3.3 ②、§3.4 ② | 没变 | TC-D-04；同名常量随 TC-D-02 改名 |
| 15 | `terminology.md` 补一句 | ② TC-B §3.4 ② | 没变 | **已裁定**：不补 |
| 16 | **Step 5 的标准调用不查 keep-list** | ③ | CLI 只在给了 `--keep-list` 时才有 `keepList`（`runCli` 的 `const keepList = opts.keepListPath ? registry : null`）；自动读到的登记表只供回传检查；`chunkNn` 只来自 `--chunk-nn`；SKILL.md Step 5 的调用行两个旗标都没有 | TC-D-02 |
| 17 | keep-list 的复数形被第 4 项报"被改写" | ④ weight-space（`logits`、`rollouts`、`LLMs`、`embed` 四次从表里删掉） | 第 4 项译文侧逐字比，第 4.5 项认 `surfaceVariants` | §6.2 ⑧ + 文档 |
| 18 | 精选表左值含 ASCII 括号 → R23 与 G3 永远冲突 | ④ weight-space | 括注捕获类 `[^()（）]` 不含括号（`englishAnnotationMatches`）；`parseSpecialPhrases` 不拦；运行时文档没写左值不能带括号 | TC-D-05 |
| 19 | R23 子串伪命中（`Read` 命中 "Read full reasoning ▸"） | ④ weight-space | `final-gate.mjs` 的 R23 仍是 `orig.includes(p.en)`；现行 5 张表 74 条里只以更长单词的一部分出现的 0 处 | §5 |
| 20 | 文献块没有 KEEP 豁免（投影、残留英文、结构比、G3 四处） | ④ weight-space | 只有围栏内才豁免；运行时文档没有一处讲参考文献 / BibTeX 怎么处理 | §6.2 ⑨ |
| 21 | G3 对账要求 URL / 文件路径 / 裸域名的括注也进台账 | ④ weight-space（chunk 01 补记 27 行） | G3 对账（`final-gate.mjs` 第 6 段）没有豁免；S9 的豁免只管括注重复 | §6.2 ⑦ |
| 22 | keep-list 文件名契约 | ④ weight-space | 批 A / B 已改成目录自读 `keep-list-<title>.json`（S7、S19）；那次运行在先 | — |
| 23 | 数字保真不认英文量级（500M、1.5 million） | ④ weight-space（3 处补数字括注） | `NUM_RE` 只取数字，等价集只有万 / 亿换算（`numberVariants`） | TC-D-05 |
| 24 | glossary 译名写成词典形（带括注）与"括注全文唯一"冲突 | ④ weight-space（`no-op`、`benchmark` 改裸式） | 格式约定是裸式（`English :: 中文 [| 别名]`），没有检查 | §5 |
| 25 | 终检 G4 把合规表里的"SKIPPED"字样当"标 SKIPPED" | ④ State-of-AI（合规表写了「无 SKIPPED」） | `final-gate.mjs` 第 631 行按子串判；第 626 行的选样结论同一种判法 | TC-D-05 |
| 26 | dispatch 的 staging 残留上一批同名单元文件 | ④ cct（统稿复欠批次；审校者按 sha 自纠） | `materialize` 先删后建（`status.mjs`），单元文件名是 `review-<维度>-unit-<序号>`，跨批复用——上一批没审完就派下一批，同名文件被覆盖；status 的帮助文本写着"每轮先清后写" | §5 |
| 27 | 剪藏 YAML 头整块英文撞 en-residue（连带 url / number） | ④ commerce-agents（开工后规范化 → 原文 sha 变 → re-keying） | 运行时文档没有一处讲原文件头部怎么落；五个运行的原文件开头五种样子（§6.2 ⑨） | §6.2 ⑨ |
| 28 | re-keying 后旧 chunk 文件没清 → glob 双匹配假 FAIL 73 项 | ④ commerce-agents | 现在的代码：chunk 按 manifest 名读、不按目录列举；多余的译文 merge 报"孤儿产物，先清理"并退出 3（M6）；§1.5 #13 仍在册 | §5 |
| 29 | "G3 括注 ≥2 连续字母定义" | ④ weight-space（REPORT 六条之一） | 定义就是 `englishAnnotationMatches` 的 `/[a-zA-Z]{2,}/`；那次具体撞的是什么 notes 没写，只有 REPORT 这一句——与 #21 是同一次事故的两个说法（补记的 27 行是 URL / R23 形态 / 元数据标题 / 混排括注四类混合） | 并入 §6.2 ⑦ 的证据 |

## 2. 取证

运行简称：cct = how-the-claude-code-team-does-code-review，soai = State-of-AI-Report-2026，wsp = weight-space-programming，sdlc = AI-Native-SDLC-playbook-r2，com = commerce-agents-anatomy。`measure-d.mjs` 的输出：`<run>.<节>`（方括号是脚本里的节名）。

### 2.1 [A] keep-list 的 scoped 键

5 个运行里 2 个用了 `scoped`（soai 6 个键、sdlc 2 个），其余 3 个没有。8 个键里 2 个在三列表里（活的，当过滤器用），**6 个不在——从没被检查过**。"若当作条目"按现行比法（子串）与整词比法结论相同：

| 运行 | 键 | 限定的 chunk | 原文里有 | 已交付译文保留英文 | 若当作条目 |
|---|---|---|---|---|---|
| soai | Figure | 8 | — | — | 在三列表里（活） |
| soai | RL | 1、2、4、6、7、12、13 | 7 个 chunk 都有 | 都保留 | 不报 |
| soai | Penn | 4 | 有 | 保留 | 不报 |
| soai | NO | 13 | 有 | 保留 | 不报 |
| soai | Universal | 10 | 有（公司名） | **没有**（译作"环球音乐"） | **报违规** |
| soai | UN | 13 | 有（整词 2 处） | **没有**（译作"联合国"） | **报违规** |
| sdlc | Teams | 5 | — | — | 在三列表里（活） |
| sdlc | diff | 1、2 | 有 | 保留 | 不报 |

- 4 个死键，译文照着"只在这些 chunk 保留英文"做了；2 个没有。`scoped` 在真实运行里有两种用法混着：当三列表条目的过滤器（代码注释写的那种），和直接当"只在某些 chunk 保留"的条目。
- 覆盖关卡对死键有一条 WARN（`termbase.mjs` 的 `judgeCoverage`："scoped 死条目……补进三列表或删除该键"），但只对进关的候选出声、不拦——6 个死键都活到了交付。
- 量法的局限：只有已交付运行；写表的人当时怎么想的，从数据看不出来。

### 2.2 [B] "原文含该条目"是子串包含

- 原文里条目按子串算在、按整词算不在的 chunk × 条目共 34 处，分两类：
  - **只以更长单词的一部分出现（条目与它的单复数形态都是）：19 处、14 个（运行 × 条目）**——soai 14（`AI`、`Arc`、`Arena`、`B200`、`FT`、`H20`、`H200`、`Jev`、`MLU`、`Qwen`）、cct 3（`diff`、`lint`）、sdlc 1（`status.py`）、wsp 1（`Qwen`）、com 0。
  - **整词在的是单复数形态：15 处**（soai 7、wsp 5、cct 2、sdlc 1）。
- 差得最大的例子（`<run>.substring.topGap`）：soai 的 `AI` 在原文里按子串 387 处、整词 272 处，`H20` 14 处 / 2 处；wsp 的 `actor` 47 处 / 1 处；cct 的 `diff` 14 处 / 6 处。
- 这些地方检查是"睁眼瞎"：译文里只要有包含它的更长单词就放行；反过来，原文里条目只以更长单词的一部分出现、译文把那个词译成了中文，第 4.5 项会报一条文不对题的"正文未保留"。
- 改整词不改变任何已交付运行的判定：现行比法下的违规 0；改成整词后多出的违规 0（`<run>.substring` 的 `artifactViol` / `realViol` / `strictOnly` 三个都是 0）；第 4.5 项 5 → 5（§2.3）。

### 2.3 Step 5 的调用：keep-list 查不查（[H]、[K] 与真实 CLI 的手跑对照）

**脚本量的**（`<run>.keepListFailRecords`、`<run>.step5KeepList`）：

- verify-results.json 里 failChecks 含 keep-list 的记录：sdlc 7/42、soai 2/53、com 2/29、cct 2/24、wsp 7/43——合计 20/191。这些运行里有的调用带了 `--keep-list`（那时第 4.5 项还没有）——所以 §0 说的 10 条是"照今天的调用行重跑会这样"，不是每次运行都撞上过。
- 两项检查在已交付译文上的判定（按现行比法重算）：第 4 项 0 条；第 4.5 项 **5 条**——soai chunk 04 的 `Erdős problems`、`Millennium Prize`，chunk 08 的 `ROI`，chunk 09 的 `M&A`；cct chunk 02 的 `pull request`。两头改整词之后仍是 0 / 5。

**真实 CLI 手跑**（2026-12-19；`cp -a` 到 `/tmp/tcd-measure/`，30 个 chunk 各跑两种调用；三位评审者各自在 /tmp 拷贝上复现，逐格一致；真实运行目录只读，前后 `git status --porcelain` 都是 0 行）：

```
node scripts/verify-mech.mjs <拷贝>/chunks/chunk-NN-*.md <拷贝>/translated-chunks/translated-chunk-NN.md                         # 标准调用（SKILL.md Step 5 的调用行）
node scripts/verify-mech.mjs … --keep-list <拷贝>/keep-list-<title>.json --chunk-nn NN                                                  # 带旗标
```

| 调用 | FAIL 的 chunk | FAIL 的内容 |
|---|---|---|
| 标准调用（不带旗标） | 5 个 | sdlc chunk 05：`inline-code` 1 条（`Intent.md` → `intent.md`，真实运行里靠 `handoff/waivers.md` 过的，与本题无关）。**soai chunk 06、08、13 与 wsp chunk 01：`en-residue` 10 条"疑似整句漏译"**——多数串是多词的 keep-list 条目（公司名、作者名、机构名），少数单词条目（soai 的 Ghostwriter、Autopilot、Wren）是因为邻近条目被剥后连续英文词降到阈值以下才跟着消失的 |
| 带旗标 | 5 个 | `en-residue` 0 条；`keep-list-body` 上面那 5 条；sdlc 的 `inline-code` 照旧。其余检查（number-fidelity、spacing 等）两种调用下一条没变 |

- **为什么**：`stripMechanical(text, keepTerms)` 只有拿到 keep-list 才把条目从散文视图里剥掉；第 4 / 4.5 项也只有拿到 keep-list 才跑。SKILL.md Step 5 的调用行是 `verify-mech.mjs [--projection …]`，没有 `--keep-list`；CLI 自己的帮助文本写着"既有 keep-list 检查仍只在 --keep-list 时才有"，代码注释写着自动读登记表是为了回传检查（批 B，S19）——当时看到了这个缺口，没有动 keep-list 检查。
- 终检不受影响：它一直带着 keep-list 调 `verify()`。在 `/tmp/tcd-fg/` 的拷贝上重跑终检（现行代码）：soai chunk 04 / 08 / 09 与 cct chunk 02 各报 `keep-list-body`，与上表一致。那 5 条按 `terminology.md` 的规则是真违规（"条目只出现在原文标题行、译文标题译成中文，同样违规：标题也是正文"）；都是 TC-A-07 之前交付的运行留下的。终检在拷贝上还报了 `completeness`、`term-coverage`、`annotation-dup`、`probe`——都是这 5 个运行交付之后才立的检查，与本批无关，没有逐条看。
- 结论：缺口在调用层，代价有两种——标准调用报假的"整句漏译"（已交付译文上 10 条 / 4 个 chunk），以及 keep-list 的违规要到终检才露头。让 CLI 把自动读到的登记表也当 `keepList`，两种一起消。

### 2.4 [C] 统稿清单与合并稿的先后

| 运行 | merge 事件 | 清单晚于第一次 merge | 清单晚于最后一次 merge |
|---|---|---|---|
| cct | 3 | 10 分钟 | 0 分钟 |
| soai | 5 | 18 分钟 | −1,624 分钟（早 27 小时） |
| wsp | 5 | 879 分钟 | −402 分钟 |
| sdlc | 5 | 19 分钟 | −125 分钟 |
| com | 7 | 4 分钟 | −13 分钟 |

- 每个运行的清单都是在第一次 merge 之后扫的。4 个运行后来在冻结窗里又改过译文、重跑了 merge，清单留在原地——冻结窗阶段不再做三段式，这是常态。所以 S26 只在 `consistency` 阶段判。
- 缺口只在 `consistency` 阶段：S24 之后"重跑 merge"成了这个阶段的常规动作，重跑完 status 直接给 `cold-read`，重扫只靠主 agent 记得 `unify.md` 第 3 步。批 C 抽核在 cct 的拷贝上实走时看到的就是这个（重跑 → `cold-read`）。
- 量法的局限：mtime 靠的是本机保留的原始时间戳；冻结窗之前有没有出现过"清单早于合并稿而阶段还停在 consistency"，从事件流看不出来。

### 2.5 [D] 串行增强段（`handoff/context-chunk-NN.md`）

| 运行 | 交接件 | 首 chunk（缺省正常） | 前邻未过审 → 缺省 | 有增强段 |
|---|---|---|---|---|
| cct | 4 | 1 | 2 | 1 |
| soai | 13 | 1 | 12 | 0 |
| wsp | 5 | 1 | 0 | 4 |
| sdlc | 5 | 1 | 0 | 4 |
| com | 3 | 1 | 1 | 1 |
| 合计 | 30 | 5 | 15 | 10 |

- 非首 chunk 25 个里 15 个（60%）没有增强段。`SKILL.md` 把它写成派发前就有的机器件；它成立的前提是前邻**已过审**，而并行批次里派发 chunk N 时 chunk N−1 通常还没过审。已裁定：接受现状，写进文档（S30）。

### 2.6 [E] `--help` 退出码

status 1、consistency 1；其余八个 CLI（merge、verify-mech、final-gate、handoff、derive-bilingual、import-draft、probe、termbase）都是 0。

### 2.7 终检的三处（来源 ④）

- **R23 的触发是子串包含**（[G]）：现行 5 张精选表 74 条里，左值只以更长单词的一部分出现在某 chunk 原文的 **0 处**。weight-space 那次的伪命中（`Read` 命中 "Read full reasoning ▸"、`Copy` 黏连 URL、`Reasoning` 命中文献标题）在表里已经删掉了，所以量不到；而且**整词匹配治不了它**——`Read` 在更长的标签里是整词，`Copy` 前面是 `/`。那次是靠删条目过的（`analysis-notes.md` 第 108、217 行）。去向：不改，留在 backlog（§5）。
- **G3 对账的负担**（[I]）：台账保留行 248 行里 **82 行（33%）是 URL / 文件路径 / 裸域名**——sdlc 12/41、soai 2/85、com 19/28、cct 12/18、wsp 37/76；译文括注 326 个里同样是 82 个。括注重复（S9）对这一类豁免，G3 对账不豁免——裁定者要为每个 URL 括注写一行 «…» → 保留。weight-space 那次为 chunk 01 一次补记了 27 行才过（`analysis-notes.md` 第 109 行；那 27 行是 URL、R23 形态、元数据标题、混排括注四类混合，URL 类占多少没拆）。去向：请裁定（§6.2 ⑦）。
- **G4 的"SKIPPED"按字面判**（[L]）：第 631 行对"带维度名的行"做 `/跳过|SKIPPED/i` 的子串判；第 626 行对选样结论做 `/跳过|skip/i`。State-of-AI 的 REPORT 第 110 行写明了那次的原因：合规表里写了「无 SKIPPED」，撞了这条正则，运行把措辞改成「覆盖完备」绕了过去。现在 5 份 pm-review 里有 2 份的节标题写着"无 SKIPPED"（sdlc 第 43 行 `## 质量五维（无 SKIPPED，全部 DONE，含修复轮数）`、wsp 第 21 行 `## 步骤合规表（质量维度无 SKIPPED）`）——节标题不带维度名、不进判定；同样的字样写进维度行就会误报。选样结论里含"跳过 / skip"的现在 0 处。

### 2.8 另外两处（来源 ④）

- **数字保真与英文量级**（[J]）：原文里"数字 + 英文量级"的写法 soai 238 处（`105B`、`3M`、`2 million` 这类）、wsp 41 处，其余 3 个运行 0 处。译文里三类：原样 token 在——soai 183、wsp 25；只有裸数字在（现行判法也过，只是过的是别的写法，如 `105B` → `1050 亿美元`）——soai 54、wsp 14；**两头都不在**（译文换了写法）——soai 1 处（chunk 09 的 `1,040B`）、wsp 2 处（chunk 02 的 `7.2M`、`7.16 million`），QA 位实取三处的译文都是万 / 亿写法（`10400 亿`、`720 万`、`716 万`）。这三处正是认量级换算之后"因为对的理由"过的；wsp 的译文里另有 3 个数字括注（`（500M）` 这类）——notes 记的是 3 处补括注、REPORT 的遗留问题里说"等 4 处"（`analysis-notes.md` 第 105 行："数字保真过、G3 有账"）。
- **围栏外的文献行**（[M]）：形似参考文献条目、又不在围栏里的行 com 3 行、wsp 8 行，其余 3 个运行 0 行。weight-space 那次的 28 条 References / BibTeX 是在原文工作件与译文里**双侧围栏**之后才过的（`analysis-notes.md` 第 213–219 行："四个 gate 均无 KEEP 豁免"）。运行时文档没有一处讲这件事。

### 2.9 量过是零的（留档）

- glossary 次列只有 `/`：0 行。第二张表的表头：每个运行只有一条分隔行，幻影条目 0。glossary 文件：每个运行 1 个。
- 形似括注对或裸域名、又登记成纯中文的 glossary 术语：1 个（wsp）；译文里因此留下没人报的裸英文：0 个。
- 既在 glossary（纯中文译名）又在 keep-list 三列表的术语：0 个。
- manifest 的 chunk 集与 `chunks/` 目录：5/5 一致。re-keying 类事件（invalidate / restart / resegment）：0 条。
- 精选表左值含括号的条目：现行 5 张表里 0 条（weight-space 那条已改短）。
- keep-list 三列表的 994 个条目里，头或尾不是 ASCII 词字符的 64 个——多数是路径（`.claude/skills/`、`api/`）、`@claude`、`/init`，另有 com、cct 把"类别说明：……"这样的说明句写进了数组，以及 soai 的 `Aleksa Gordić`、`π0` 这类带非 ASCII 字母的；没有一个是只以非 ASCII 字母收尾、又可能被"整词"边界误伤的。

## 3. 规格（冻结接口——已逐字并入 HANDOFF §3，S26–S31；两边冲突时以 HANDOFF 为准）

### S26 统稿清单带合并稿锚；status 先给重扫（TC-D-01）

**consistency.mjs**

- `buildChecklist` 的底料锚行改成 `- 底料锚：merged sha <12 位 hex>｜merged <N> 字符｜chunk <N> 个｜双语锚对 <N> 个`。sha = `sha12(mergedText)`，用 termbase 的 `sha12`（与投影源锚行同一个函数）；取的是 `buildChecklist` 实际拿到的那份文本——一般是 merged-draft.md，`runConsistency` 在合并稿不在时回落交付物（去元信息头），此时锚是交付物的 sha（status 那头合并稿不在就不判，不会误报；`--help` 与行内注释写明这一句）。其余三个字段不动。

**status.mjs**

- `scanWorkdir` 多两个推导输入：`inv.consistencyAnchor` = `consistency-<title>.md` 里底料锚行（`^- 底料锚：merged sha ([0-9a-f]{12})｜`）的 12 位 hex；`inv.mergedSha` = `merged-draft.md` 在场时其文本的 `sha12`，不在 → null。清单正文别处出现的 12 位 hex 不算锚；锚行在而不是 12 位 hex → null。
- 判法 `consistencyListStale(inv, global)`——`deriveState` 的 ⚠ 与 `buildQueue` 的动作位共用一处（S24 的做法：提示与动作同出同没，禁再拷贝）。**按这个次序判**：
  1. 不是 `consistency` 阶段 → null。
  2. `inv.mergedSha` 为 null（合并稿不在）→ null：归 S24 与终检管。为什么排在锚之前：`consistency` 阶段可以在合并稿不在时到达（阶段由清单在场推出来），先比"锚 ≠ null"会白给一次重扫。
  3. `inv.consistencyAnchor` 为 null → `"no-anchor"`。为什么按过期处理：不知道清单是对着哪份合并稿扫的，就当不得现行。升级前扫的清单重扫一次即消，不留兼容分支。
  4. 锚 ≠ `mergedSha` → `"mismatch"`。
  5. 否则 null。
  - "清单不在 → 锚为 null"在 `consistency` 阶段是走不到的分支（清单不在时阶段是 `merged`，动作本来就是 `consistency`）；留作纯函数的入参防御，不另写用例。
- `deriveState`：`"no-anchor"` → ⚠ `统稿清单不带合并稿锚——先重扫 consistency（动作位已给）`；`"mismatch"` → ⚠ `统稿清单是对着旧的合并稿扫的（清单锚 <锚> ≠ 现行 <sha>）——先重扫 consistency（动作位已给）`。
- `buildQueue`：全局分支里排在 S24 的 `merge` 之后、`stepMap` 之前——过期 → `{ q, action: { step: "consistency", inputs: ["merged-draft.md"], outputs: ["consistency-<title>.md"] } }`。次序：回退 chunk → 合并后补审队列（S23 / S25）→ 冻结窗补审队列 → `merge`（S24）→ **重扫（S26）** → 全局动作。为什么排在 `merge` 之后：重跑 merge 会换掉合并稿，先重扫等于白扫。
- `fingerprint` 加两段：`clist:${inv.consistencyAnchor ?? "-"}`、`merged:${inv.mergedSha ?? "-"}`（D16 的先例：推导输入进指纹——清单重扫后合并稿与译文都没变，别的段不会动，没有 `clist:` 就看不出 status.md 陈旧；合并稿的内容到这里第一次成了推导输入，S24 只看事件里的 chunkShas 与译文 sha，没有 `merged:` 的话手改一次合并稿、视图变了指纹不变）。
- `delivered` 与冻结窗三个阶段不判（§2.4）。

**references/unify.md**：合并之后那一段补一句——重跑 merge 之后清单就是对旧合并稿扫的，`status.mjs` 的动作位会先给 `consistency`（重扫），扫完再往下走。

**不动**：merge.mjs；S23–S25 的判法与次序；终检（清单锚只由 status 看）。

### S27 Step 5 真的查 keep-list（TC-D-02）

**verify-mech.mjs 的 `runCli`**

- 译文在 `*/translated-chunks/` 下时自动读到的登记表，同时当 `keepList` 传给 `verify()`（第 4 / 4.5 项与散文视图的 `keepTerms` 都靠它）；给了 `--keep-list` 就用给的，规则不变。译文不在该目录下、又没给 `--keep-list` → 两项照旧不跑（对照夹具与直接调 `verify()` 的调用方不变）。为什么：终检一直带着 keep-list 调 `verify()`，Step 5 的标准调用与它口径不同（§2.3）。
- `chunkNn`：没给 `--chunk-nn` 时取译文文件名里的 NN（`runLocation` 已经解析出的 `nn`）；给了以给的为准。为什么：scoped 过滤没有 chunk 号就不生效。

**`verify()`**

- 新检查 `keep-list-scoped`（登记类）：`scoped` 的键不在三列表里（**原样字符串相等**）→ FAIL 一条，列出全部死键。
  - 报在哪些 chunk 上：`chunkNn` 有值 → 只报在死键 scope 列出的 chunk 上（多个死键取并集）；`chunkNn` 为 null → 每个 chunk 都报（与既有 scope 过滤"没有 chunk 号不过滤"同向）；scope 不是非空数组 → 每个 chunk 都报。为什么按 scope 报：表是全局的，但死键只在它限定的 chunk 上有后果。
  - 为什么是原样相等、比 Step 2 覆盖关卡那条 WARN 严一层（那边大小写不敏感）：过滤器自己就是 `scoped?.[t]` 原样查——三列表里写 `teams`、scoped 键是 `Teams` 时过滤器接不住，这一处就该报。实现时不要"对齐"成松的那头。
  - `verify()` 是纯函数，判在它里面，Step 5 与终检同出。
  - message：`keep-list 的 scoped 键不在三列表里，从不被检查：Universal、UN——补进 keep / properNouns / abbreviations，或删掉这个键`；`detail`: 死键数组（原顺序）。
  - 已交付运行上：soai 在 chunk 01、02、04、06、07、10、12、13 各报一条，sdlc 在 chunk 01、02 各报一条。
- 第 4.5 项（`keep-list-body`）两头按整词：原文 = 条目或它的 `surfaceVariants` 任一**整词**出现；译文（剥锚行后）= 同样按整词。check 名与文案不变。
  - 整词（`wholeRe(term)`，放 termbase、纯函数、导出）：条目先转义；条目以字母数字下划线起头的那一头要求边界（串首或非字母数字下划线），收尾的那一头同理；另一头不要求。为什么两头分别判：`.github/workflows/`、`C++` 这类条目头尾不是词字符，无条件要求边界会漏判。
  - 取证脚本的 `wholeRe` 改成 import 这一个（不留第二份）。
- 第 4 项（`checkKeepList`）**一字不改**：它是继承检查，`verify-mech.test.mjs` 用 `assertForkAgrees` 钉着"与 fork 源同判"（裁定 §6.2 ⑧：不动）。
- 落盘：verify-mech 的 `REGISTRY_CLASS_CHECKS` 加 `keep-list-scoped`——只有登记类 FAIL 时记录照写（`passed: false`）、不写 reject 事件（D17 的口径）。Step 5 这边的后果是 status 把 chunk 留在 verify 阶段、不放行——不占"同 chunk 打回 ≤2"的额度。

**final-gate.mjs**

- `verify()` 的 `keep-list-scoped` 逐条按原 check 名 push（不并进合成的 `verify` 行——S21 的理由：合成行只列前 3 条）。**两个集合都要加它**：管"逐条 push 还是并进合成行"的是 `RETURN_CHECKS`，管"第三档半径文案"的是 `REGISTRY_CLASS_CHECKS`。
- 第三档文案（`REGISTRY_RADIUS_TEXT`）加半句：`keep-list-scoped` 类改表之后，报过的 chunk 重跑一次 Step 5（记录的 `passed: false` 要刷新）。
- 两处同名的 `REGISTRY_CLASS_CHECKS` 改名区分（verify-mech 的管"不写 reject 事件"，final-gate 的管"第三档文案"），各自注释回指 S19 / S21 / S27。`evaluation-TC-B.md` §3.4 ① 的登记随之销账。

**文档**

- `verify-mech.mjs --help`：自动读三样那一段与第 4 / 4.5 项两行跟上（"既有 keep-list 检查仍只在 --keep-list 时才有"删掉；第 4.5 项写明整词、chunk 号缺省取译文文件名）。
- `references/analysis.md` 在"术语候选与落位（关卡）"一节之下新开 `## keep-list` 小节（现在这个文件没有 keep-list 的小节，keep-list 只在那一节的两个字条里出现），三句：`scoped` 的键必须在三列表里（它只是过滤器，不在三列表里的键会被 Step 5 与终检报登记类 FAIL）；条目写原形 / 单数形（第 4 项译文侧逐字比，复数条目遇到译文用单数会报"被改写"）；数组里不放说明句（已交付运行里有人把"类别说明：……"写进数组，它会被当成一个条目）。

**不动**：Step 2 覆盖关卡对死键的 WARN（S6 冻结——两处出声不冲突：那边在进关时提醒，这边在 Step 5 与终检不放行）；R23；`scoped` 作为过滤器的既有语义。

### S28 零碎小修五处（TC-D-03）

1. **`--help` 退出码**：`status.mjs` 的 CLI 入口加 `&& !opts.help`；`consistency.mjs` 的用法分支给 `--help` / `-h` 时退出 0（没有目录参数且没有 `--help` 仍是 1）。新用例钉十个 CLI 的 `--help` 都是 0。
2. **`consistency.mjs` 选表**换 `findGlossaryFile(dir)`（逐式同值，零行为变化——对旧树不可能红，唯一的证据是变异：把选法改成 `.sort()[0]` 或 `.at(-1)` → 红）。
3. **`parseGlossary`**：次列只有 `/`（拆不出主译名）的行跳过，`parseGlossaryContexts` 同判（与空列同样处理）——这个术语随后由覆盖关卡报"未落位"。为什么：`zh: undefined` 的条目进投影后才会炸。**这是一处既有断言的明示例外**：`termbase.test.mjs` 里"parseGlossary：数据行迁移前后逐条不变"那条用例把 `slash-only` 行的期望钉成了 `{ en: "slash-only", zh: undefined, aliases: [] }`（注释："钉住以防未经评估的改动"）——本批是经过评估的改动（HANDOFF §1.2 #7 登记在册），期望改成不成条目，用例标题里的"逐条不变"随之改，登记进 §8。
4. **`glossaryRows`**：第二条及以后的分隔行，其**正上方紧邻的一行**若是表格行且**首列整格命中表头判据**（`HEADER_CELL_RE`——与无分隔行分支同一个判据）→ 不成条目；其余表格行（数据行紧贴第二条分隔行的、两张表之间的、数据区中间像表头的）照成条目。为什么收窄到表头判据：数据行紧贴第二条分隔行是既有夹具钉住的形态（`two-cells`），"凡紧邻的连续表格行都当表头"会把它吞掉；不认表头字面的真条目被静默吞掉，比多留一行表头危险（`termbase.mjs` 文件头的既有判断）。
5. **`stripHeadingAnchors`**：围栏内的 `#` 行不当标题（按 ``` / ~~~ 跟踪围栏开合）。它也进 verify-mech 的散文视图（第 6–9 项）——已交付运行 60 个文件（30 原文 + 30 译文）上围栏感知版的输出逐一相同（QA 位实量）。

### S29 真实运行报上来的三处（TC-D-05）

1. **精选表左值含括号**（`final-gate.mjs`，读表之后）：`en` 含 `(`、`)`、`（`、`）` 的条目 → 每个 run 一条 FAIL `special-phrases-form`（scope `global`），message 列出全部这样的左值：`精选表左值含括号：<左值…>——括注对账只认括号内的整段，左值带括号的那条永远兑现不了；改成不带括号的左值，括号里的释义当正文翻译`。登记类（进 final-gate 的登记类集合 → 第三档文案）。R23 / G3 对这些条目的既有判定照旧算。
   - 为什么不让对账去认嵌套括号：那次运行的处置（左值改短、括号里的释义当正文翻译）读着更好，也更贴合精选表"一句一行"的格式；让对账认嵌套括号要动捕获正则，牵连 S9 与台账解析。
   - `references/analysis.md` 精选表那一句（SKILL.md Step 2 的细则）补：左值不带括号。
2. **数字保真认英文量级**（`verify-mech.mjs` 第 6 项）：原文散文里"数字 + 量级"的每一处（量级 = 紧跟的大写 `K` / `M` / `B` / `T`，或隔一个可选空白的 `thousand` / `million` / `billion` / `trillion`，不分大小写），该数字的候选集 = 现行候选 ∪ 换算值的万 / 亿写法（整除才给、带空格与不带都收、商限同 `numberVariants`）。**只加不收**：裸数字仍在译文里就还是过。
   - `extractNumbers` / `numberVariants` 的签名与输出不变（有用例钉着）；新逻辑做成纯函数 `scaleVariants(prose)` → `Map<数字 token, 额外候选[]>`。
   - 为什么大写才认：`5m`、`100 M` 在原文里也可以是米；量级词少见歧义，所以放开空白与大小写。
   - 已知局限（设计自带，现行第 6 项就是逐 token 判）：同一 chunk 里同一个数字既裸出又带量级时（原文同时有 `5` 与 `5M`），候选是并集，译文丢了裸出的那个不报。另：裸数字仍是译文字串就过是现行判法的既有宽松，不因本项收紧（`500M` → `5000 万` 现在就过、改后还是过——所以它当不了反例）。两句都写进代码注释。
3. **终检 G4 的"跳过"判定**（`final-gate.mjs` 第 626、631 行）：
   - 质量维度行：把行按 `|` 拆成单元；没有 `|` 的行（维度正则本就匹配非表格行）先去掉行首的列表符号与加粗，再按"维度名 + 冒号"切开——等价于把 `：` / `:` 也当单元分隔符。每个单元去空白、去 `**` 与反引号后**以** `跳过` / `SKIPPED` **起头**（`/^(?:状态[:：]?)?(?:跳过|SKIPPED)(?![一-鿿])/i`）即"标 SKIPPED"。
   - 选样结论：`/^(?:跳过|skip)(?![一-鿿])/i.test(concl.trim())`（起头才算）；`concl.length < 10` 不变。
   - 正例（报）：`SKIPPED`、`**SKIPPED**`、`跳过`、`SKIPPED（时间不足）`、`状态：SKIPPED`、非表格行 `- 准确性：SKIPPED（时间不足）`、`**可读性**：跳过`、结论 `跳过：时间不足`。反例（不报）：`DONE`、`无 SKIPPED`、`未跳过`、`跳过率 0%`、节标题 `## 质量五维（无 SKIPPED，全部 DONE，含修复轮数）`、非表格行 `- 准确性维度全部完成，没有跳过任何一节`、结论 `抽查 3 节，无发现。`。
   - 文案不变。

### S30 文档（TC-D-04）

- `SKILL.md` Step 3 的串行增强那一句补"前邻未过审时缺省——并行批次里这是常态"。字节门 20,000B 现余 25B，要在 SKILL.md 别处压出约 60B：只压措辞、不压意图（CLAUDE.md 的三层）。
- `references/analysis.md`：`keep-list` 小节（S27）；精选表左值不带括号（S29）；新开一小节"原文工作件的头部与不译的块"（§6.2 ⑨）——落 `original-<title>.md` 时头部规范化成 H1 + 元信息块（YAML 头整块英文撞 en-residue，中途改头要 re-keying）；参考文献这类逐字保留的块，原文工作件与译文都围栏（围栏内不进术语投影、残留英文与括注对账）。现 2,552B。
- `references/unify.md`：重扫那一句（S26）。现 2,798B。
- HANDOFF：S26–S31 已并进 §3；**S10 与 S19 各加一条带日期的订正注**（立卡时已加——S10："订正（S27）：第 4.5 项两头按整词"；S19："订正（S27）：自动读到的登记表也当 keepList 传给第 4 / 4.5 项；为什么改见 plan-TC-D §2.3"——本项目对冻结规格的做法是原句留作记录 + 日期订正，S20 / S23 / S24 是先例）；§4 的卡面与执行记录；§5 的 TD1–TD6；§1.11 的裁定；§2 的 D21 起；§10 登记（来源 ④ 的 13 条与去向；留在 backlog 的几条的理由；"单词术语落在更长条目里的出现也计入"是相对 plan-v1 T6 的偏离）。`scripts/test/README.md` 的 `## TC-D 判据`。
- 用例补缺（可选，钉现行行为）：`evaluation-TC-A.md` §3.5 的四处窄处。

### S31 G3 对账豁免机械括注（TC-D-06）

- `final-gate.mjs` 第 6 段：`expected`（台账保留 ∪ R23 必兑现）与 `actual`（译文括注）两头都去掉"带 scheme 的 URL、文件路径、裸域名"这一类——判据用 S9 已有的 `isPathOrDomain` 加"以 http:// 或 https:// 开头"，不用精选表左值那一支（R23 的条目本来就在应兑现集里）。空洞合规那条（应兑现集非空而译文括注为空）在去掉之后判。
- 为什么：这一类在译文里原样保留、没有译法漂移，裁定它得不到信息；括注重复（S9）已经豁免了它，G3 对账没跟。台账里已经登记的 URL 行不受影响（两头同时去掉，集合仍相等）。
- 正反例：译文 `（https://example.com/x）`、台账没有这一行 → 不报；台账有「«https://example.com/x» → 保留」」而译文没有 → 不报；`（Node.js）` 没裁定 → 照报（产品名不在豁免类里）。
- 已交付运行：台账保留行 248 行里 82 行、译文括注 326 个里 82 个属这一类（§2.7）。

## 4. 卡片划分、顺序与依赖

| 卡 | 规格 | 改动面 | 依赖 |
|---|---|---|---|
| TC-D-01 统稿清单带合并稿锚 | S26 | consistency.mjs、status.mjs、unify.md；status.test（夹具 13 处 + 新用例）、consistency.test | 无 |
| TC-D-02 Step 5 真的查 keep-list | S27 | verify-mech.mjs、final-gate.mjs、termbase.mjs（`wholeRe`）、analysis.md、取证脚本；verify-mech.test、termbase.test、final-gate.test | 无 |
| TC-D-03 零碎小修五处 | S28 | status.mjs、consistency.mjs、termbase.mjs；各 test | 无 |
| TC-D-05 真实运行报上来的三处 | S29 | final-gate.mjs、verify-mech.mjs、analysis.md；各 test | 无 |
| TC-D-06 G3 对账豁免机械括注 | S31 | final-gate.mjs；final-gate.test | 无 |
| TC-D-04 文档与登记 | S30 | SKILL.md、HANDOFF、test/README、WORKLOG | 前面各卡 |

- 四张立卡互相独立。顺序 TC-D-02 → TC-D-01 → TC-D-03 → TC-D-05 → TC-D-06 → TC-D-04：TC-D-02 的证据最硬、面最大，先做。
- 每张卡照批 C 的做法：规格 → 一个实现 subagent → 主会话验收 → 另开会话评估。实现、验收、评估分会话。
- **验收怎么说"红"**（按断言说，不按用例说）：
  - 新用例里**改前必须红**的断言：TD1 ② 的"锚 ≠ 现行 → ⚠ + 动作 consistency"、③、"no-anchor"、⑥ 的"合并稿变、锚不变 → 指纹变"；TD2 ①（散文视图剥条目）、③ 的"scope 不含该 chunk → 不报"、④、⑤ 全部；TD3 ① ③ ④ ⑤；TD4 ① ② 的正例、③ 全部；TD6 全部。
  - 按设计**改前就是绿**的断言（留作钉子，不计入"红"）：TD1 ② 的"锚 = 现行 → cold-read、零 ⚠"（旧树不看锚，动作相同）、④、⑥ 的前半；TD2 ② ⑥；TD3 ②（改完是同一个函数）；TD4 ② 的"只加不收"。
  - 零行为变化的那一处（S28 第 2 处）只认变异证据。
  - TC-D-01 的新行为在 5 个已交付运行上看不到（都是 `delivered` 阶段，S26 不判）——验收加一条实走：拷贝上删掉冷读 / pm-review / REPORT 等后期产物回到 `consistency` 阶段 → 改一个 chunk 的译文并重跑 merge → 期望 ⚠ + 动作 `consistency` → 跑 `consistency.mjs` → 期望 `cold-read`（批 C 抽核走的就是这条路）。
- 逐卡提交；收官时版本号与 tag 由用户定。

## 5. 留在 backlog（不做卡）

- **R23 的触发是子串包含**（#19）：现行表里量到 0 处；整词匹配治不了 weight-space 那次的事故（§2.7）。真要治，治的是"逐字保留的块不进 R23 的触发搜索"——与文献块那一件同源。
- **文献块没有 KEEP 豁免**（#20）：文档那一半已裁定写进 analysis.md（§6.2 ⑨）；代码这一半留在这里（四个 gate 对围栏外的文献行怎么豁免，没有量到足够的证据）。
- **staging 残留**（#26）：现在的代码先清后写，残留只在"上一批没审完就派下一批"时发生，同名文件被覆盖——已交付运行撞过 1 次，审校者按派发消息的 sha 自纠。要不要出声（派发时上一批的派发事件还没有对应的报告），没有量到足够的证据。
- **终检 chunk 集与 CLI 的目录列举**（§1.5 #13；#28 的另一半）：旧代码上 re-keying 后的僵尸文件造成过 73 项假 FAIL；现在的代码按 manifest 名读 chunk、merge 对多余译文报"孤儿产物"，`chunks/` 里的旧文件没有任何检查出声。只在 re-keying 之后出现；5 个运行没有 re-keying 事件。出声的成本很低，要不要做等下一次 re-keying 的证据。
- **glossary 译名写成词典形**（#24）：那次改成裸式即消；格式约定本来就是裸式；没有检查、1 次事故，不够立卡。可在 terminology.md 下次改动时顺带一句。
- 终检 6.5 段的跳过条件（§1.5 #12）：只在病态状态下出现；5 个运行 5/5 一致。
- scoped 按 chunk 号定位，re-keying 后失配（§1.2 #6）：5 个运行没有 re-keying 事件；要动它与 keep-list 的 schema 一起考虑。
- `stripMechanical` 的副作用（§10 #20 ⑥）、清单 ① 与 en-residue 实参不同（`evaluation-TC-A.md` §3.4 ③）：受影响的术语 1 个、译文里留下裸英文的 0 个。

## 6. 裁定

### 6.1 已裁定（2026-12-19，v0 §5 的五件；用户："另外我同意你的建议"）

| v0 §5 | 事项 | 裁定 | 落在 |
|---|---|---|---|
| 1 | scoped 死键怎么处置 | **登记类 FAIL**（D） | S27 |
| 2 | 串行增强段在并行批次里缺省 | **接受现状，写进文档**（A） | S30 |
| 3 | 零碎小修的范围 | **五处都做** | S28 |
| 4 | `terminology.md` 那一句 | **不补** | HANDOFF §10 |
| 5 | 开工前的三角色评审 | **做** | §11 |

### 6.2 新增四件（v0.1 带出，都是补收来源 ④ 带出来的；**2026-12-19 已裁定：四件全部按建议**——用户回"同意"，HANDOFF §1.11 #30–#33）

6. **TC-D-05 做不做**（S29 的三处：精选表左值含括号、数字保真不认英文量级、终检 G4 的"SKIPPED"按字面判）。都是真实运行撞过、自己绕过去的；各 5–30 行、正反用例好写、已交付运行的判定不变或只变松（数字那一处只加不收）。
   **建议做**，单独成卡——与已裁定的五处小修分开，不要的话整张拿掉。
7. **G3 括注对账要不要豁免 URL / 文件路径 / 裸域名**（§2.7：台账保留行的 33% 是这一类；#21、#29）。
   - **A 豁免**（S31）：代价：译者加的 `（plan.md）` 这类括注不再需要裁定——与括注重复那里已经接受的代价是同一种。
   - **B 不豁免**：维持"译文里每个括注都要裁定"。
   **建议 A。** 为什么：这一类在译文里原样保留、没有译法漂移，裁定它得不到信息；不豁免的代价已经量到（82 行，weight-space 一次补记 27 行）。
8. **第 4 项（`checkKeepList`，继承检查）动不动。** 现状：原文侧与译文侧都按子串、逐字；条目写成复数而译文用单数会报"被改写"（weight-space 四次删条目）；第 4.5 项已经认形态，两项口径不一。
   - **A 不动**：保持"继承五项与 fork 源同判"的既有契约；文档写明"条目写原形 / 单数形"（S27）。代价：写表的人不看文档就会撞一次假 FAIL。
   - **B 动**：第 4 项也认 `surfaceVariants`（原文侧仍按子串）。代价：`verify-mech.test.mjs` 里钉"keep-list 按原样报"的断言要改写 4 处左右并登记进基线影响；xl 与 fork 源在这项上从此不同判。
   **建议 A。** 为什么：一条文档句子的代价小于改既有契约；B 的收益（少一种假 FAIL）用 A 也能拿到大半。
9. **原文工作件里"不译的块"怎么处置，写不写进运行时文档。** 两类，都是已交付运行各自即兴处理过的，运行时文档现在哪儿都没写：
   - (a) 头部：剪藏工具带的 YAML 头 / Jina 头。五个运行的原文件开头是五种样子——sdlc、com 是"H1 + 元信息块"（sdlc 一开始就这么做，com 是 Step 5 首跑撞了 en-residue 之后才规范化，原文 sha 变了、re-keying）；cct 保留 YAML 头、只把 title / description 的值译成中文；wsp 保留 Jina 的 `Title:` / `URL Source:` / `Published Time:` 行；soai 是一段说明 PDF 转换过程的 HTML 注释。
   - (b) 参考文献 / BibTeX / 引用行：weight-space 是双侧围栏之后四个 gate 才都过的（§2.8）。
   - **A 写**（`references/analysis.md` 新开一小节"原文工作件的头部与不译的块"）：落 `original-<title>.md` 时头部规范化成 H1 + 元信息块（YAML 头整块英文撞 en-residue，中途改头要 re-keying）；参考文献这类逐字保留的块，原文工作件与译文都围栏（围栏内不进术语投影、残留英文与括注对账）。代价：交付物里这些块是围栏块，不是列表（weight-space 那次就是这样交付的）；头部一律是元信息块（cct 那种保留 YAML 的做法不再出现）。
   - **B 不写**：每个运行自己撞、自己想。
   **建议 A。** 为什么：零代码、一小节；不写的代价已经量到——头部 5 个运行 5 种做法、其中 1 个中途 re-keying；文献块 1 个运行"连环误报 → 中途方案 → 复位"的一整轮。

## 7. 判据草案（定稿后登记进 scripts/test/README.md）

| 编号 | 判据 |
|---|---|
| TD1（S26） | ① `buildChecklist` 的底料锚行以 `- 底料锚：merged sha <sha12(mergedText)>｜` 起头，其余字段不变；真实 `consistency.mjs` CLI 跑出的清单带这一行。② `consistency` 阶段、合并稿在场：锚 = 现行 → 动作 `cold-read`、零 ⚠；锚 ≠ 现行 → ⚠ 一条 + 动作 `{ step: "consistency", inputs: ["merged-draft.md"], outputs: ["consistency-<title>.md"] }`；清单不带锚 → 同上（文案不同）；锚行格式坏 → 同"不带锚"；清单正文别处有 12 位 hex → 不被当锚。③ 次序：过期清单 + 合并后补审队列 → 队列在前；过期清单 + 合并稿过期 → `merge` 在前；重扫（真实 CLI）之后 → `cold-read`。④ `merged` / `cold-read` / `pm-review` / `final-gate` / `delivered` 阶段清单不带锚或锚不符 → 零 ⚠、动作不变。⑤ `consistency` 阶段合并稿不在 → 不判（零 ⚠；动作不因 S26 变）。⑥ 清单锚变 → 指纹变；合并稿变、锚不变 → 指纹变；别的输入不变时只有锚变、指纹也变 |
| TD2（S27） | ① 标准调用（译文在 `translated-chunks/` 下、目录里有 keep-list）：第 4 / 4.5 项照跑，与带 `--keep-list` 同判；散文视图剥掉 keep-list 条目（用最小夹具重现 §2.3 那一类 `en-residue`：带旗标不报、旧标准调用报）。② 译文不在该目录下、没给 `--keep-list` → 两项不跑（对照夹具不变）。③ `--chunk-nn` 缺省取译文文件名——两条都要：scoped 条目的 scope **含**该 chunk → 标准调用照查；scope **不含**该 chunk → 标准调用不报（chunk 号恒为 null 的实现在这一条红）。④ `keep-list-scoped`：死键只在它 scope 的 chunk 上报、一条列全；chunk 号为 null 或 scope 非数组 → 每个 chunk；没有死键 → 不报；Step 5 的记录 FAIL 而无 reject 事件；终检按原 check 名逐条 push、只有登记类 FAIL 时第三档文案。⑤ 第 4.5 项整词：(a) 原文只有更长单词（`linter` 对 `lint`）、译文把那个词译成中文 → 不报；(b) 原文整词在、译文里条目只以更长单词的一部分出现（译文 `linter` 对条目 `lint`）→ **报**（只改原文侧的实现在这一条红）；(c) 译文用单复数形态（`pull requests`）→ 不报；(d) 头尾非词字符的条目：`C++` 对原文 `C++11` → 算出现；`.github/workflows/` 对原文 `x.github/workflows/y` → 算出现；`see AC++` 对条目 `C+` → 不算（左边界不成立——条目以 `+` 收尾、不要求右边界，所以对照只能落在左边界上）；(e) 锚行里的不算。⑥ `checkKeepList` 的输出与 fork 源同判（既有 `assertForkAgrees` 不动、全绿）。⑦ 已交付运行 /tmp 拷贝：soai、sdlc 按 S27 列的 chunk 报 `keep-list-scoped`；`keep-list-body` 仍 5 条；其余三个运行零新增 FAIL |
| TD3（S28） | ① 十个 CLI 的 `--help` 退出 0；consistency 没给目录、没给 `--help` → 1。② 选表：两份 `glossary-*` 并存时 `consistency.mjs` 与 `findGlossaryFile` 选同一个（同义反复，留作钉子）；另加变异：选法改成 `.sort()[0]` 或 `.at(-1)` → 红。③ 次列 `/`：行不成条目、义项同判；次列 `中文 / English` 不受影响。④ 第二张表：分隔行之上是表头词（`English Term`）→ 不成条目；分隔行之上是普通数据行（`two-cells`）→ 照成条目；两张表之间的数据行照成条目；数据区中间像表头的行（如首列为 `term` 的真条目）照成条目。⑤ 围栏内的 `#` 行后跟斜体行 → 不剥；围栏外照剥；TA10 五个夹具字节等价 |
| TD4（S29） | ① 左值含括号 → 一条 `special-phrases-form`、列全、登记类；不含 → 不报。② 量级正例：`500M` → `5 亿` 过、`500M` → `50000 万` 过、`1.5 million` → `150 万` 过、`3.5B` → `35 亿` 过、`105B` → `1050 亿` 过；反例：`1.5 million` → `15 万` 不过（差一个量级）、`500M` → `50 亿` 不过；`5m`、`100 M` 不认量级（照旧）；只加不收——改前能过的一个不少（反例钉"不加多"）。③ G4 正反例各表（S29 第 3 处）逐条，含两条非表格行；文案不变 |
| TD5（S30） | 字节门全绿；`SKILL.md` ≤ 20,000B；`references/*.md` 单件 ≤ 6,000B；HANDOFF 与 test/README 的 TD 表、卡面、裁定、D21 起、S10 / S19 两条订正注齐全 |
| TD6（S31） | 正反例三条（S31）；已交付运行拷贝上终检的 G3 段：去掉的恰是机械类那 82 个，其余 missing / extra 一条不变 |

## 8. 基线影响（既有断言或夹具被改变，而不是新增）

- **既有断言被改的一条（明示例外）**：`termbase.test.mjs`"parseGlossary：数据行迁移前后逐条不变"里 `slash-only` 行的期望随 S28 第 3 处改写。其余既有断言只加不改。
- `status.test.mjs`：13 处夹具手写清单（`"# 统稿清单\n"`）→ 换成带现行合并稿锚的辅助函数（逐条登记）。其中 TC2-2（:2487–2489）、TC4-3（:2736–2739）、:3019–3022 三条用例在第二次 `runMerge` 之后断言动作 `cold-read`——合并稿变了，清单要在第二次 merge 之后重写一次，否则动作是 `consistency`（重扫）。
- 指纹多两段：5 个已交付运行的 status.md 指纹会变（视图显示"陈旧"、重跑 status 即消）；对拍时比 state（阶段 / 队列 / 动作 / ⚠），不比指纹。status.test 里没有写死的指纹字面量（都是现算），加段不会红。
- `verify-mech.test.mjs` 的 CLI 夹具：带 `translated-chunks/` 的用例里只有 `TB6-1` 在 root 放了 keep-list（三份），三份的三列表全空（工程师位核过）——S27 之后第 4 / 4.5 项在它里面是空循环，第 996–997 行按目录序断言 checks 的两行不动。`assertForkAgrees`（继承五项与 fork 源同判）不动。
- **已交付运行上的对拍口径**（/tmp 拷贝，比的是完整的 FAIL 列表，不是挑几条看）：
  - consistency（TC-D-01）：输出除底料锚那一行外逐字节相同。
  - status（TC-D-01、TC-D-03）：5 个运行都是 `delivered` 阶段，state 逐字段相同（指纹除外）；TC-D-01 的新行为另走 §4 的实走验收。
  - Step 5（TC-D-02）：新代码标准调用的 `--json` FAIL 列表 = 旧代码带旗标的 FAIL 列表（30 个 chunk 逐个相同）；新标准 − 旧标准 = 恰好 −10 条 `en-residue`、+5 条 `keep-list-body`、+10 条 `keep-list-scoped`（soai 8 + sdlc 2），别的 check 一条不动。
  - 终检（TC-D-02）：新旧 REPORT 的 FAIL 行 diff 恰好是那些 `keep-list-scoped` 行；拷贝上现存的 `completeness` / `term-coverage` / `annotation-dup` / `probe` 等 FAIL 两边一样。
  - 第 6 项（TC-D-05 的数字）：FAIL 集合新 ⊆ 旧——已交付译文上第 6 项现在全过（30 个 chunk），所以是空集对空集。
  - 散文视图（TC-D-03 第 5 处）：60 个文件围栏感知版输出逐一相同。

## 9. 约束

- 基线取 tag v0.6.1（`9a2057f`）：run.sh 431/431；status 98、merge 19。既有断言只加不改——例外只有 §8 第一条。
- 字节门：`SKILL.md` 19,975B / 20,000B（S30 要压出约 60B）；`references/*.md` 单件 ≤ 6,000B（要动的 `unify.md` 2,798B、`analysis.md` 2,552B）。
- 纪律照旧：真实运行拷到 /tmp 再跑 CLI；测试串行；逐卡提交；实现、验收、评估分会话；不为升级前的产物留兼容分支。

## 10. 过程

- 2026-12-19（另开会话）：从 HANDOFF §1.2 / §1.5 / §10 与两份评估报告收候选，写 `measure/measure-d.mjs` 取证，写成 v0（`1f99551`）。
- 2026-12-19（同一会话）：用户对 v0 §5 回"对角色评审。另外我同意你的建议"。送审前为写规格重读代码，发现：Step 5 的标准调用不查 keep-list（`runCli` 的注释里批 B 已经看到这个缺口）；`checkKeepList` 有 fork 源同判的用例钉着；已交付运行 REPORT 的"异常与升级记录"里有从未反馈的 gate 缺陷（v0 的候选没收这个来源）。取证脚本补了 [G]–[M] 八节、[B] 与 [K] 的比法订正（单复数形态、头尾非词字符的条目），在 /tmp 拷贝上用手跑的真实 CLI 对拍（§2.3）。写成 v0.1，送三角色评审（§11）。
- 2026-12-19：评审第一次被 API 用量上限全部打断（三个评审者刚读完计划），上限重置后从断点续做。按三份报告修订成 v1。
- 2026-12-19：用户对 §6.2 四件回"同意"——全部按建议（HANDOFF §1.11 #30–#33）。规格 S26–S31 逐字并入 HANDOFF §3，卡面进它的 §4.6，判据进它的 §5，D21–D28 进它的 §2；v1 定稿。

## 11. 评审记录（2026-12-19，三角色并行、互不知晓）

被评审对象是 v0.1。三个评审 subagent 各自拿到同一份草稿与同一组材料（skill 源码、5 个已交付运行、取证脚本），互不通信；skill 目录与 refined-stock 全程只读。三份报告全文在 `/tmp/tcd-review/{arch,eng,qa}.txt`（易失）；进本文的发现都已落到 §1–§9，这里只留取舍。

| 角色 | 只关心 | 判定 | 主要发现 |
|---|---|---|---|
| 架构 | 设计是否对、是否够小、是否与既有架构自洽 | 有条件通过 | S27 推翻了 S10 / S19 两句冻结规格的字面而没列订正注；来源 ④ 只收了 5 份 REPORT 里 2 份的；S29 的"跳过"判定对非表格行会漏判、比现行退一步；另 3 条措辞与已知局限 |
| 工程师 | 能否照草案落地、风险在哪 | 不通过（两条必改都是小改） | TD4 ② 的算术错（500M 是 50000 万不是 5000 万）；S28 第 3、4 处会弄红 `termbase.test.mjs:208–225` 这条钉住的断言、第 4 处没有停止规则；另 8 条：S26 的判定次序、chunk 号为 null 的口径、终检逐条 push 的开关是 `RETURN_CHECKS`、第二次 merge 后要重写清单的三条用例、analysis.md 没有 keep-list 小节…… |
| QA | 判据可否证伪、会否放过坏实现、基线与证据 | 不通过（两处数字对不上） | §2.2 `AI` 整词 36 实为 272；§2.8 "55 处裸数字在译文里"实为 54 + 1；来源 ④ 漏一条且条数前后不一；S26 指纹缺 `merged:`；§8 的对拍口径自相矛盾；"对改前为红"要按断言说；TD2 缺三条能分辨错误实现的用例 |

三位独立复核的共同结论：§1 的代码事实逐条属实（行号精确到 `final-gate.mjs:626 / 631`）；取证脚本重跑后 §2 脚本量的数字逐格复现；§2.3 的真实 CLI 对照各自在 /tmp 拷贝上复现（30 个 chunk × 两种调用，10 条 `en-residue` / 5 条 `keep-list-body`）；import 方向与纯函数边界成立；取证脚本的只读纪律守住。

**主会话的复核**（对三份报告里进文档的事实）：

- 架构 M2：cct `REPORT.md` 第 85–88 行与 `analysis-how-the-claude-code-team-does-code-review.md` 第 280 行、commerce-agents `REPORT.md` 第 61–66 行与 `analysis-commerce-agents-anatomy.md` 第 51–53 行、`pm-review-…md` 第 25–27 行逐行读过；五个运行的原文件开头各看过；`materialize`（status.mjs:907–909，先删后建）、`restart` 分支（:1318）、merge.mjs 的 M6（:107–114）读过。
- State-of-AI `REPORT.md` 第 110 行自己写明了 G4 那次的触发原因（合规表写了「无 SKIPPED」）——v0.1 写"原因是从代码推的"不对，§2.7 已改。
- 工程师 M2：`termbase.test.mjs:208–225` 读过——`slash-only` 的期望确被钉住，`two-cells` 紧贴第二条分隔行且断言是条目。
- 工程师 m5：`status.test.mjs:2487–2489`、`:2736–2739`、`:3019–3022` 三处都是第二次 `runMerge` 之后断言 `cold-read`。
- 工程师 m1、QA M5 的前提：`deriveState` 的全局阶段是 `g.consistency ? "consistency" : g.merged ? "merged" : …`——清单在、合并稿不在时阶段确实是 `consistency`。
- QA M1：`AI` 子串 387 / 整词 272、[J] 的 183 / 54 / 1 与 25 / 14 / 2 重算一致。v0.1 那两个数是我一行脚本算错的（整词正则没带 `g`；55 里有一处两头都不在）。两个数已进取证脚本（`substring.topGap`、`shortScale`），以后可复现。

**逐条取舍**（编号为各角色报告里的编号；未列的 minor 一并采纳）：

| 发现 | 取舍 |
|---|---|
| 架构 M1（S10 / S19 两句冻结规格被 S27 推翻） | 采纳：S30 加两条带日期的订正注，TD5 把它们算进"齐全" |
| 架构 M2（来源 ④ 只收了 2 份 REPORT）、QA M3（漏"G3 括注 ≥2 连续字母定义"、条数不一） | 采纳：五份 REPORT 的这一节逐行重读，§1.1 加 #26–#28 四行（staging 残留、YAML 头、僵尸文件各给"现在的代码 / 去向"）；#29 与 #21 是同一次事故的两个说法，并入 ⑦ 的证据；条数统一为 13 |
| 架构 m1、工程师 m8（G4 的"跳过"对非表格行漏判、措辞） | 采纳：非表格行先去列表符号 / 加粗、再按冒号切；"以……起头"统一措辞；正例表加两条非表格行 |
| 架构 m2、工程师 m7（锚的名字与回落交付物） | 采纳：S26 写明 sha 取 `buildChecklist` 拿到的 `mergedText`，`--help` 与注释跟上 |
| 架构 m3、工程师 m3、QA m8（死键判据原样相等，Step 2 的 WARN 大小写不敏感） | 采纳：S27 写明两处不同与理由 |
| 架构 m4（"硬拦"措辞、第三档文案） | 采纳：改成"不放行"；`REGISTRY_RADIUS_TEXT` 加半句 |
| 架构 m5（量级候选按 token 并集的已知局限） | 采纳：写进 S29 与代码注释 |
| 工程师 M1、QA M2（TD4 ② 算术错） | 采纳：`5000 万` → `50000 万`；加两条"量级错 → FAIL"的反例 |
| 工程师 M2（S28 第 3、4 处弄红钉住的断言、第 4 处没有停止规则） | 采纳：第 4 处收窄到"正上方一行 + 首列命中表头判据"；第 3 处登记为"只加不改"的明示例外（§8、§9）；TD3 ④ 加"分隔行之上是普通数据行 → 照成条目" |
| 工程师 m1（S26 判定次序） | 采纳：合并稿不在先判 |
| 工程师 m2（chunk 号为 null 时死键报在哪） | 采纳：每个 chunk 都报，写进 S27 |
| 工程师 m4、QA m4（终检的 `RETURN_CHECKS`） | 采纳：两个集合都写上 |
| 工程师 m5（第二次 merge 后要重写清单的三条用例） | 采纳：§8 点名 |
| 工程师 m6（analysis.md 没有 keep-list 小节） | 采纳：写明落点，新开小节 |
| QA M1（两个数字） | 采纳：订正，并进取证脚本 |
| QA M4（指纹缺 `merged:`） | 采纳：加段；TD1 ⑥ 加"合并稿变、锚不变 → 指纹变" |
| QA M5（对拍口径） | 采纳：§8 重写成 diff 的说法，补第 6 项与散文视图两项 |
| QA M6（"红"按断言说、变异、实走验收） | 采纳：§4 逐条列"改前必须红"与"改前就是绿"的断言；S28 第 2 处只认变异；TC-D-01 加实走验收 |
| QA M7（TD2 缺分辨性用例） | 采纳：③ 加"scope 不含该 chunk → 不报"；⑤ 加 (b) (c) (d) 三条 |
| QA m1、m2、m9（三处措辞偏满） | 采纳：§0、§2.3、§2.7 改写 |
| QA m3（取证脚本文件头的节号写错） | 采纳：已改 |
| QA m5（TD1 的小用例与死分支） | 采纳：TD1 ② 加两条；S26 写明死分支 |
| QA m6（TD3 ② 是同义反复） | 采纳：留作钉子，注明不靠它分辨 |
| QA m7（[J] 的三类拆分） | 采纳：§2.8 改写，取证脚本加三类计数 |
| QA m10（TB6-1 的两行断言要重写） | **不采纳结论**：工程师位核过那三份登记表的三列表全空，第 4 / 4.5 项是空循环，断言不动；§8 照此写，实现时复核 |
| QA m11、工程师关于指纹与夹具的核实 | 采纳进 §8 |

**复判**（修订稿交回三位评审者，只问各自的必改项）：

| 角色 | 必改项 | 复判后的判定 | 复判带出的 |
|---|---|---|---|
| 架构 | M1、M2 已解决 | **通过**（原"有条件通过"） | 无新问题 |
| 工程师 | M1、M2 已解决；收窄后的 S28 第 4 处与既有用例不打架（唯一的双表夹具 `termbase.test.mjs:210–214` 里第二条分隔行正上方是 `two-cells`，照成条目） | **通过**（原"不通过"） | 那条用例的标题"逐条不变"在例外之后不再逐字成立——改期望时顺手改标题（已写进 S28 第 3 处） |
| QA | M1–M7 已解决（两个数字用取证脚本重跑逐一相同；m10 撤回——工程师位对） | 七条全部已解决 | 两条判据文字的问题，已按它给的写法改掉：TD4 ② 的反例 `500M` → `5000 万` 在"只加不收"下不可满足（裸数字 `500` 是 `5000 万` 的字串，现行就过）→ 换成 `1.5 million` → `15 万`；TD2 ⑤ (d) 的对照 `see C++` 对条目 `C+` 与 `wholeRe` 矛盾（`C+` 以非词字符收尾、不要求右边界，按定义算得"出现"）→ 换成 `see AC++`。另一处笔误（§4 的"⑤"应为"⑥"）已改。这三处改完没有再请 QA 位看 |

复判带出的四处（上表）之外没有新的改动。

**没核到的**（三位评审者合计，如实留档）：HANDOFF §10 各子条与两份评估报告的逐条内容（只看了条目头，§1.1 第 10、12、14 行"现在的代码：没变"是采信计划）；§2.3 的终检重跑只有主会话做过（QA、工程师没有重跑 final-gate）；批 C 抽核在 cct 拷贝上的实走没有复走；测试套件现状没有实跑（纪律不允许）；"两头都不在"的三处译文的写法只有 QA 位实取，主会话没有逐处打开核对。
