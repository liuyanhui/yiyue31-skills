// final-gate.mjs — xl-translator Step 10 终检与交付（交付门，流程真正的最后一个动作）
//
// 零信任纪律：**重执行一切确定性检查，不信任何落盘日志**（verify-results.json 是流水缓存、
// 报告头部 sha 是自述——全部重算）。硬判锚 = 内容 sha + 重执行结果；mtime 只作 WARN。
//
// 检查面（DESIGN §2 Step 10；HANDOFF M1c）：
//   1. 分母复核（global）：chunks/ 按 NN 数值序拼接 sha === original 文件 sha；manifest 钉死
//   2. 机械校验全项重跑（scoped/chunk）：verify() 同源重跑每 chunk（keep-list + brief clamp +
//      R8-c 投影同参——投影从 glossary × chunk 原文**重推导**（handoff.mjs 纯函数，含义项行、与 handoff.mjs 同参），
//      不信任落盘 projection-chunk 文件：防"删投影灭判"；落盘件与重推导不一致仅 WARN，以重推导为准；
//      + 译者回传同参（S21，与 Step 5 同参）：术语表 / 登记表（keep-list 按 loadRegistry 读）/ 回传件
//      termbase/return-chunk-<NN>.md（按文件名读，缺失按空台账）——verify() 的登记类 FAIL（return-merged /
//      return-format / keep-list-scoped，S27）逐条拆开落 fails、不截断（合成的一条只列前 3 条，一个 chunk 5 条未归并就要跑三轮才看全，
//      "连续 FAIL ≥3"会被截断耗光）；其余 FAIL 仍合成一条 verify。命名不合规的回传件不判、只 WARN——
//      回传件是译者自定译法的唯一记录，静默跳过 = 自定译法无声丢失）
//  2.5 术语候选覆盖（global）：chunks/ 原文重推术语候选，频次 ≥3 的逐个判落位（glossary 行 / keep-list
//      三列表 / 带理由的 ignored / scoped / 语境内的词级包含）——termbase.mjs judgeCoverage，与 Step 2
//      覆盖关卡同一条判定；零信任：候选与落位都从原文 × 登记表重推导，不拿 termbase/candidates 下结论
//      ——防"删候选件 / 手改候选件灭判"（落盘候选件与重推导不一致仅 WARN）；计入连续 FAIL，不豁免；
//      回传过的英文（termbase/return-chunk-<NN>.md）不报「ignored 非候选」（S18——否则术语表更新后 CLI 的
//      coverage 不报、终检报）
//   3. merged 重导出 diff（global）：assemble(全部译文)（merge.mjs 纯函数）vs merged-draft.md 字节比较
//   4. 完备性矩阵（分母 = 原文钉死；scoped/chunk；S2① 节级锚）：裁定台账 + 4 维 × 逐节
//      报告全存在且 fresh（首审报告逐节 sha 表命中，或 delta 单节报告头 sha 命中——
//      未变节豁免不级联）；**准确性维度缺失 = 无条件 FAIL（不可降级）**
//   5. 报告签名扫描：undersize（阈值缩放公式 M1c 具体化：base 240B × unitKB/4，绝对下限 120B）
//      + 跨报告同内容模板签名
//   6. G3 括注对账（scoped/chunk）：译文括注集合 === 台账"保留" ∪ R23 必兑现集（双向相等，
//      空集对非空台账即 FAIL）；带 scheme 的 URL、文件路径、裸域名两头都不计（判据同 6.5 括注重复；S31）；
//      R23 精选表兑现：chunk 原文含左值 → 译文须以 中文（English）括注形态；
//      精选表左值含括号 → 登记类 FAIL special-phrases-form（global，S29：括注对账只认括号内的整段，带括号的左值永远兑现不了）
//  6.5 括注重复（scoped/chunk，T7）：同一括注在多个 chunk 的台账里各保留一次（归属 = 最小 chunk 号，
//      违规方 = 其余 chunk）或同 chunk 译文里同一括注出现 ≥2 次（不计标题双语锚行与粗体标签段上的括注，S34）
//      → 违规 chunk 报 annotation-dup；URL 括注、文件路径与裸域名括注（原样保留、无译法漂移）、精选表左值、
//      粗体标签段上的括注（界面标签的原文——逐节重复是版式定的，译者删不掉）豁免；跨 chunk 那头要该键在这个 chunk
//      译文里至少有一处、且每一处都在标签段上（零处不算——终检 G3 另报）
//   7. 标题双语锚（global）：分母 = 原文 fence 感知标题扫描（segment.mjs 同款状态机）；
//      逐标题核对中文标题行 + 次行锚 `*English*` 逐字相等 + 级别序列一致；brief 关闭时随披露跳过
//   8. G4 结构化核验（global）：冷读台账覆盖矩阵 = 全稿（逐 chunk sha）；pm-review 选样全覆盖
//      且逐样本有实质结论、五质量维度无 SKIPPED；R15：pm-review 每条选样行带该 chunk 译文的 sha 锚，逐行比、不豁免（S46）
//   9. 探针命中（global；缺 truth = FAIL）：每维度每 run ≥1；探针单元缺报告 = 直接 FAIL；
//      报告须实际命中 expectedHit（比对源侧 truth）
//  10. 新鲜度（WARN only）：产物 mtime 晚于 merged-draft → WARN；豁免 glob 不计（见 EXEMPT）
//
// 判定：PASS → 原子改名 translated-<title>-zh.md + REPORT 定稿（交付物 sha 内容锚——R18-⑥）+
//   交付摘要内联回显原文 sha1 + chunk 数（G1 分母外锚对照端）。FAIL → 故障半径分级（干跑 C-7）：
//   scoped（单 chunk 报告 stale/签名/verify FAIL → 该 chunk 回退 Step 6/7）/ global（拼接 sha/
//   完备性全局缺/探针未命中 → 全局阶段作废重走）；连续 FAIL ≥3 转 PENDING-USER（不无限空转）。
//   第三档（文案档，S21 / §1.7 #17；S27；S29）：fails 里只有登记类检查（term-coverage / return-merged / return-format /
//   keep-list-scoped / special-phrases-form）时，摘要 / pending.md 菜单 / REPORT 结论写「登记类：补登记后重跑终检（回传类先重跑 Step 5）——不作废译文、不重审」
//   ——此前只有两档，登记类会被写成"回退 Step 6/7 + 接缝复查 + pm-review 重生成"，照做等于白走一轮；
//   fails 里含 keep-list-scoped 时句末追加半句（REGISTRY_RADIUS_KEEP_SCOPED_TEXT：改表之后报过的 chunk 重跑一次 Step 5）；
//   退出码、radius 字段与连续 FAIL 计数照旧（term-coverage 仍是 global，回传类仍是 scoped）。
//   已存在不一致交付物时拒绝覆盖（R18-⑥ 手修永不覆盖，转人工裁决）。
//   重入时 REPORT.md 沿用旧件的人工尾段（S36）：机器段最后一节之后、第一个二级标题起到文件末尾，最前面留一行标记（复核后删）；
//   旧件里没有那一节、而有机器段里没有的二级标题时照样沿用（兜底，stdout 出 ⚠）；没有人工尾段时输出与没有旧件时相同。
//
// 结构化解析契约（M1c 冻结，M2 各 prompt 对齐）：
//   裁定台账行  `- «english» → 保留|删除`（→ 与 -> 均认）
//   精选表      `<英文原句> :: <既定中文>`（# 注释/空行忽略——R23 M1b 冻结；左值不带括号——带括号 → special-phrases-form，S29）
//   冷读覆盖行  `- chunk <NN>: sha <12hex>`（发现数人读，机械只对覆盖+sha）
//   pm-review   选样行 `- chunk <NN>@<12hex>: <实质结论>`（锚 = 该 chunk 当前译文的 sha12，R15 逐行比；头部不再有 merged-sha）
//   brief 开关  `标题双语锚: off|false|关|关闭`（缺省开——全有或全无，非译者裁量）
//
// CLI: node final-gate.mjs <workdir> [--probe-truth <file>] [--json]
// 退出码（沿用 verify-mech 非零分类）: 0 PASS / 1 用法 / 2 工作目录异常 /
//   3 FAIL（全部失败项可归因单 chunk 集）/ 4 FAIL（含全局性根因）

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { scanWorkdir, sectionSlices, parseReportHead, appendEvents, suspendTxn, chapterMap, secFresh } from "./status.mjs";
import { fenceAwareHeadings } from "./segment/segment.mjs";
import { verify, loadBrief, fenceAwareAnnotationMatches, duplicateAnnotations } from "./verify-mech.mjs";
import { assemble } from "./merge.mjs";
import { parseGlossary, projectionFor, renderProjection } from "./handoff.mjs";
import { parseLedger, parseSpecialPhrases, findDuplicateKeeps, judgeCoverage, loadRegistry, parseGlossaryContexts, findGlossaryFile, parseReturnLedger, isExemptAnnotation, labelOnlyKeys, annoKey } from "./termbase.mjs";
import { symlinkCliGuard } from "./cli-guard.mjs";

// 登记类检查（S21 / §1.7 #17；S27 加 keep-list-scoped；S29 加 special-phrases-form）：FAIL 的处置是补登记、改台账或改表、不动译文。
// 两个集合各管一事，keep-list-scoped 两个都要在（S27）：
//   RETURN_CHECKS——管"verify() 的 FAIL 逐条 push 还是并进合成的 verify 行"（合成行只列前 3 条，一个 chunk 5 条未归并就要跑三轮才看全）；
//   REGISTRY_CLASS_RADIUS_CHECKS——管"第三档文案"：fails 里只有这个集合里的检查时，摘要 / pending.md 菜单 / REPORT 结论写登记类那一句。
//     另含 term-coverage（2.5 段的检查，不经 Step 5、不进 verify-mech 不写 reject 的集合，但进第三档）与 special-phrases-form
//     （第 6 段自己的检查，不经 verify()——精选表左值含括号；处置是改表，同样只进第三档）。
// 名字带各自管的事：verify-mech.mjs 另有管"不写 reject 事件"的 REGISTRY_CLASS_NO_REJECT_CHECKS（S19 / D17）——此前三处同名 REGISTRY_CLASS_CHECKS。
// 退出码、radius 字段与"连续 FAIL"计数照旧：第三档是文案，不是新的半径值。
const RETURN_CHECKS = new Set(["return-merged", "return-format", "keep-list-scoped"]);
const REGISTRY_CLASS_RADIUS_CHECKS = new Set(["term-coverage", "return-merged", "return-format", "keep-list-scoped", "special-phrases-form"]);
const REGISTRY_RADIUS_TEXT = "登记类：补登记后重跑终检（回传类先重跑 Step 5）——不作废译文、不重审";
// S27：fails 里含 keep-list-scoped 时第三档文案句末追加的半句——keep-list-scoped 的处置是改表，Step 5 的记录（passed: false）要靠重跑刷新。
// 为什么不无条件并进上面那句：final-gate.test.mjs 的 REG_RADIUS 钉着整句原文，且要求原句后面紧跟「）」（pending.md 菜单）——
// 只有含 keep-list-scoped 时才取"原文 + 半句"（见 runGate 的 radiusText）。
const REGISTRY_RADIUS_KEEP_SCOPED_TEXT = "；keep-list-scoped 类改表之后，报过的 chunk 重跑一次 Step 5（记录的 passed: false 要刷新）";
// 不合规回传件（scanWorkdir 分好的 returnsStray.why）的人话原因
const STRAY_WHY = {
  name: "命名不是 return-chunk-<NN>.md 的两位补零规范形",
  manifest: "NN 不在 manifest 里",
  untranslated: "该 chunk 还没有译文",
};
const emptyLedger = () => ({ entries: [], bad: [] });

const DIMS = ["accuracy", "translationese", "ai-tone", "readability"];
const PM_QUALITY_DIMS = [
  { dim: "accuracy", re: /准确性|accuracy/i, cn: "准确性" },
  { dim: "translationese", re: /翻译腔|translationese/i, cn: "翻译腔" },
  { dim: "ai-tone", re: /AI\s*味|ai-tone/i, cn: "AI 味" },
  { dim: "readability", re: /可读性|readability/i, cn: "可读性" },
  { dim: "cold-read", re: /冷读|cold[- ]read/i, cn: "冷读" },
];
// 签名/undersize 阈值缩放公式（§5.1 C-9 M1c 具体化）：base 240B × unitKB / 4，绝对下限 120B
const SIGNATURE_BASE = 240;
const SIGNATURE_FLOOR = 120;
// 新鲜度豁免 glob（DESIGN §2 Step 10）：整目录/文件不计 mtime，且非终检查账对象
const EXEMPT_GLOBS = [
  /^status\.md$/,
  /^verify-results\.json$/,
  /^staging\//,
  /^pm-review-/,
  /^REPORT\.md$/,
  /^events\.jsonl$/,
  /^pending\.md$/,
];

const sha12 = (s) => crypto.createHash("sha1").update(s, "utf-8").digest("hex").slice(0, 12);
const fileSha = (p) => sha12(fs.readFileSync(p, "utf-8"));
const nn2 = (n) => String(n).padStart(2, "0");

function safeRead(p) {
  try {
    return fs.readFileSync(p, "utf-8");
  } catch {
    return null;
  }
}

// ---------- 结构化解析（M1c 冻结契约，见文件头注） ----------

// 裁定台账 / 精选表的解析已迁入 termbase.mjs（单一事实源）；此处再导出，既有 import 路径不动
export { parseLedger, parseSpecialPhrases };

export function parseColdRead(text) {
  const cov = {};
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^-\s*chunk\s+(\d+)\s*[:：]\s*sha[:：]?\s*([0-9a-f]{12})/i);
    if (m) cov[Number(m[1])] = m[2];
  }
  return cov;
}

// pm-review 的解析（S46 / TC-G-02）：选样行 `- chunk <NN>@<12hex>: <实质结论>`——锚 = 该 chunk 当前译文的 sha12。
//   samples[nn]  = 该 chunk 最后一条选样行的结论（锚已剥掉；形状不变——漏抽与"无实质结论"的判定照旧看它）
//   anchors[nn]  = 该 chunk 每条选样行的锚，按行序（同一 chunk 可以有多行）；缺锚、或不是 12 位十六进制 → 记 null
//   mergedSha    = 头部若还留着 `merged-sha: <12hex>` 行就取其值。R15 不再比它（merged-draft 是收录 chunk 的按序拼接、
//                  零改写，逐 chunk 的锚已经覆盖它）；只有测试备具 scripts/test/pm-review-anchor.mjs 给旧写法补锚时拿它验前提。
// 选样行与头部行的识别（parsePmReview 与测试备具 scripts/test/pm-review-anchor.mjs 共用这一份，不留第二份）：
//   PM_SAMPLE_LINE_RE      第 1 组 = "- chunk <NN>"，第 2 组 = NN，第 3 组 = "@…"（可缺），第 4 组 = ": 结论…"，第 5 组 = 结论
//   PM_ANCHOR_RE           锚本体 = @ 加 12 位十六进制（第 1 组 = hex）
//   PM_MERGED_SHA_LINE_RE  旧写法头部的 `merged-sha: <12hex>` 行（第 1 组 = hex）
export const PM_ANCHOR_RE = /^@([0-9a-f]{12})$/i;
export const PM_SAMPLE_LINE_RE = /^(-\s*chunk\s+(\d+))(@[^\s:：]*)?(\s*[:：]\s*(.+))$/;
export const PM_MERGED_SHA_LINE_RE = /^\s*merged-sha[:：]\s*([0-9a-f]{12})/i;

export function parsePmReview(text) {
  const lines = text.split(/\r?\n/);
  const head = lines.slice(0, 15).find((l) => PM_MERGED_SHA_LINE_RE.test(l));
  const mergedSha = head ? head.match(PM_MERGED_SHA_LINE_RE)[1].toLowerCase() : null;
  const samples = {};
  const anchors = {};
  for (const line of lines) {
    const m = line.match(PM_SAMPLE_LINE_RE);
    if (!m) continue;
    const nn = Number(m[2]);
    const a = m[3]?.match(PM_ANCHOR_RE);
    (anchors[nn] ??= []).push(a ? a[1].toLowerCase() : null);
    samples[nn] = m[5].trim();
  }
  return { mergedSha, samples, anchors, lines };
}

// pm-review 的一行是否"标 SKIPPED"（G4 质量维度判定；S29）：以单元起头判，不再按"含字样"判。
// 为什么从"含字样"改成"起头"：State-of-AI 的 pm-review 里写着「无 SKIPPED」，旧判法（/跳过|SKIPPED/i，含字样即中）把它判成有维度
// 被跳过，那次只能把措辞改成「覆盖完备」绕过去。单元怎么切：有 `|` 的表格行按 `|` 拆；没有 `|` 的行（维度正则本就匹配非表格行）
// 先去掉行首的列表符号与加粗，再按冒号切开——等价于把 `：` / `:` 也当单元分隔符。每个单元去空白、去 `**` 与反引号后，以 跳过 /
// SKIPPED 起头才算（可带「状态：」前缀；后面不能紧跟汉字——「跳过率 0%」不算）；「无 SKIPPED」「未跳过」不以它起头，不算。
const PM_SKIPPED_CELL_RE = /^(?:状态[:：]?)?(?:跳过|SKIPPED)(?![一-鿿])/i;
const PM_SKIPPED_START_RE = /^(?:跳过|skip)(?![一-鿿])/i;
// 结论串 / 单元格起头的「结论：」「结论:」先去掉再判（S38.2；TC-E-08）：选样结论写成「结论：跳过，时间不足」时，上面两条"以起头判"的
// 正则被前缀挡住——改前漏报。允许「状态：」在前（「状态：结论：跳过」）。「结论：状态：跳过」只在单元那一支兜得住——PM_SKIPPED_CELL_RE 自带可选的
// 「状态：」；选样结论那一支的 PM_SKIPPED_START_RE 没有，这种写法不报（S38.2 只说"允许在前"，没让扩）。判定用去前缀的串，message 里引原文。
const PM_CONCLUSION_LABEL_RE = /^(?:状态[:：]\s*)?结论[:：]\s*/;
function pmLineMarkedSkipped(line) {
  const cells = line.includes("|")
    ? line.split("|")
    : line.replace(/^\s*[-*+]\s+/, "").replace(/^\*\*/, "").split(/[:：]/);
  // 单元格里起头的「结论：」先去掉再判（S38.2；TC-E-08）——表格单元不按冒号切，前缀会把 跳过 / SKIPPED 挡在后面
  return cells.some((c) => PM_SKIPPED_CELL_RE.test(c.replace(/\*\*/g, "").replace(/`/g, "").trim().replace(PM_CONCLUSION_LABEL_RE, "")));
}

// brief 关闭标题双语锚（缺省开——2026-08-31 裁决：全有或全无）
export function anchorOff(briefText) {
  if (!briefText) return false;
  return /^标题双语锚\s*[:：]\s*(off|false|关|关闭)\s*$/im.test(briefText);
}

// G3 括注对账不计的"机械类"括注（S31；TC-D-06）——三类：带 scheme 的 URL（http:// / https:// 起头）、文件路径、裸域名。
// 为什么去掉：这一类在译文里原样保留、没有译法漂移，裁定它得不到信息——可裁定者得为每个 URL 括注写一行 «…» → 保留
// （已交付的 5 个运行里，台账保留行 248 行中 82 行是它）。6.5 括注重复（S9）早已豁免它，对账没跟；这里让它跟上。
// expected 与 actual 两头同时去掉，集合仍相等——台账里已经登记的 URL 行不受影响。
// 判据只有一处来源：termbase 的 isExemptAnnotation（6.5 段同一个函数）——S9 以后调整这一类时 G3 自动跟，不会两处漂移。
// 为什么第三支（精选表左值）传 null、按空集 = 不用：R23 条目本来就在应兑现集里，两头都留着对账才有信息——传了 exempt，
// "左值不在本 chunk 原文却出现在译文括注"的那条会漏报（final-gate.test.mjs 的 TD6-T4(c) 钉着这个：精选表左值在 chunk 03
// 译文括注里、不在本 chunk 原文、台账没有 → 须报未裁定）。纯函数，入参任意。
export function isMechanicalAnnotation(s) {
  return isExemptAnnotation(s, null);
}

// ---------- 交付物元信息头（§7-0 裁决 B：PASS 改名时前置；字段 = delivery-template.md 第二节） ----------
// 块置于全文最前（frontmatter 位），其后 `---` 分隔——不插 H1（标题 H1 由 chunk 01 译文自带，
// 前插块不得插在 H1 与其锚行之间，否则标题双语锚硬判破坏）。merged-draft 本体仍纯拼接（M5 确定性不变）。

export function renderMetaHeader({ originalText, briefText, mergedText }) {
  const origTitle = originalText?.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? "";
  const grab = (re) => briefText?.match(re)?.[1]?.trim() ?? "";
  const style = grab(/^风格\s*[:：]\s*(意译|直译)\s*$/m) || "意译";
  const author = grab(/^作者\s*[:：]\s*(.+)$/m);
  const source = grab(/^来源\s*[:：]\s*(.+)$/m);
  const date = new Date().toISOString().slice(0, 10);
  const cjk = (mergedText?.match(/[一-鿿]/g) ?? []).length;
  return [
    `> **原文**：${origTitle}`,
    `> **作者**：${author}`,
    `> **来源**：${source}`,
    `> **翻译日期**：${date}`,
    `> **风格**：${style}`,
    `> **字数**：${cjk}（汉字）`,
    "",
    "---",
    "",
    "",
  ].join("\n");
}

// 交付物去头（幂等重入比对用）：块以 `> **原文**：` 起、首个 `---` 行止，其后为纯拼接正文
export function stripMetaHeader(text) {
  if (!text?.startsWith("> **原文**：")) return text;
  const idx = text.split(/\r?\n/).findIndex((l) => /^---\s*$/.test(l));
  return idx === -1 ? text : text.split(/\r?\n/).slice(idx + 1).join("\n").replace(/^\n/, "");
}

// pm-review 必备选样集（Step 9"脚本化分层选样 ≥20%"的同规则重推导——零信任：
// 不信任何落盘清单，终检自己算）：每 5 个 chunk 必抽 + 升级 chunk 及其 N+1 接缝必抽；
// 空则兜底抽末 chunk（小文档 ≥1 样本）
let waiversCache = null; // B5 豁免登记缓存（读取一次）

export function requiredSamples(totalN, events) {
  const req = new Set();
  for (let nn = 5; nn <= totalN; nn += 5) req.add(nn);
  for (const e of events) {
    if (e.ev === "escalate" && e.nn) {
      req.add(e.nn);
      if (e.nn + 1 <= totalN) req.add(e.nn + 1);
    }
  }
  if (!req.size && totalN > 0) req.add(totalN);
  return req;
}

// ---------- 标题双语锚（segment.mjs 同款 fence 感知状态机做分母） ----------

export function headingAnchorCheck(originalText, translatedText) {
  const fails = [];
  const origH = fenceAwareHeadings(originalText.split("\n"));
  const transLines = translatedText.split("\n");
  const transH = fenceAwareHeadings(transLines);
  if (origH.length !== transH.length) {
    fails.push(`标题数不一致：原文 ${origH.length} vs 译文 ${transH.length}（锚行本身即标题奇偶校验）`);
    return fails;
  }
  const n = Math.min(origH.length, transH.length);
  for (let i = 0; i < n; i++) {
    if (origH[i].level !== transH[i].level) {
      fails.push(`第 ${i + 1} 个标题级别不一致：原文 H${origH[i].level} vs 译文 H${transH[i].level}`);
      continue;
    }
    const zh = transH[i].title;
    // 文件名标题豁免（2026-09-11 M3 实证）：keep-list 文件名作标题（如 `### CLAUDE.md`，源 "The CLAUDE.md"）
    // 合法无 CJK——"非中文标题"判的意图是抓未翻译标题，文件名标题本就无译。形 = 含点扩展名的 ASCII 串。
    const filenameHeading = !/[一-鿿]/.test(zh) && /^[\w .\/:@-]+\.[A-Za-z]{2,4}$/.test(zh.trim());
    if (!filenameHeading && (zh === origH[i].title || !/[一-鿿]/.test(zh))) {
      fails.push(`第 ${i + 1} 个标题非中文标题行：${zh}`);
      continue;
    }
    const next = transLines[transH[i].lineIdx + 1] ?? "";
    if (next !== `*${origH[i].title}*`) {
      fails.push(`第 ${i + 1} 个标题次行锚不逐字相等：期望 *${origH[i].title}*，实得 ${next === "" ? "（无次行）" : next}`);
    }
  }
  return fails;
}

// ---------- 探针命中（R20：每维度每 run ≥1；缺报告 = 直接 FAIL；比对源侧 truth） ----------

export function probeCheck(dir, truth) {
  const fails = [];
  const dimsCovered = new Set(truth.map((t) => t.dim));
  for (const dim of DIMS) {
    if (!dimsCovered.has(dim)) fails.push(`维度 ${dim} 无探针（每维度每 run ≥1——R20）`);
  }
  for (const t of truth) {
    const report = safeRead(path.join(dir, "reviews", `review-${t.dim}-chunk-${nn2(t.virtualNn)}.md`));
    if (!report) {
      fails.push(`探针单元缺报告（${t.dim} #${t.virtualNn}）= 终检直接 FAIL`);
      continue;
    }
    if (!report.includes(t.expectedHit)) {
      fails.push(`探针未命中：${t.dim} #${t.virtualNn} 报告未抓到植入缺陷（期望含「${t.expectedHit}」，缺陷：${t.defectType}）`);
    }
  }
  return fails;
}

// ---------- C4 抽核（S2②：grep 核对归 agent 自觉，脚本随机抽核 ≥3 份兜底） ----------
// 抽样对象 = events.jsonl 中带 c4 detail 的 dispatch 事件（C4 块）；--seed N 可复现
// （同 seed 必同抽样——mulberry32 确定性洗牌，池按事件序稳定）。核对 = 该单元当前报告的
// sha 表与派发时记录的口径一致（报告 certify 的恰是派发出去的内容——防口径漂移/偷换）；
// 已被更晚的同单元派发或 invalidate 取代 → 豁免（superseded）。

function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededOrder(n, seed) {
  const rnd = mulberry32(seed >>> 0);
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function c4SpotCheck(dir, events, seed = 0) {
  const pool = [];
  events.forEach((e, i) => {
    if (e.ev !== "dispatch" || typeof e.detail !== "string") return;
    try {
      const c4 = JSON.parse(e.detail);
      if (c4 && Array.isArray(c4.secs) && c4.secs.length) pool.push({ i, e, c4 });
    } catch { /* 非 c4 detail（旧事件等）忽略 */ }
  });
  const k = Math.min(3, pool.length);
  const picked = seededOrder(pool.length, seed).slice(0, k);
  const fails = [];
  const sampled = [];
  for (const j of picked) {
    const { i, e, c4 } = pool[j];
    sampled.push(`${e.dim}#${e.nn}${e.sec ? `-${e.sec}` : ""}`);
    const fname = `review-${e.dim}-chunk-${nn2(e.nn)}${e.sec ? `-${e.sec}` : ""}.md`;
    const head = parseReportHead(safeRead(path.join(dir, "reviews", fname)) ?? "");
    const superseded = events.some((e2, i2) => i2 > i && (
      (e2.ev === "dispatch" && e2.dim === e.dim && e2.nn === e.nn && (e2.sec ?? null) === (e.sec ?? null))
      || (e2.ev === "invalidate" && e2.nn === e.nn)
    ));
    const ok = e.sec != null || e.nn >= 901
      ? head.sha === c4.secs[0].sha // delta 单节 / 探针：报告头 sha 即单元 sha
      : head.sha === c4.sha && c4.secs.every((s) => head.secs[s.id] === s.sha) && head.secOrder.length === c4.secs.length; // 整 chunk：头三行 + 逐节表全等
    if (!ok && !superseded) {
      fails.push({
        scope: e.nn >= 901 ? "global" : e.nn,
        check: "c4",
        message: `C4 抽核失配（样本 ${j + 1}/${pool.length}，seed ${seed}）：dispatch ${e.dim} chunk ${nn2(e.nn)}${e.sec ? ` 节 ${e.sec}` : ""} 的派发口径与报告 sha 表不一致——报告未 certify 所派发单元（口径漂移或偷换）`,
      });
    }
  }
  return { sampled, fails, poolSize: pool.length, seed };
}

// ---------- REPORT 的人工尾段（S36；TC-E-06） ----------

// 机器段最后一节的标题。渲染机器段与取人工尾段共用这一个常量：两处各写一份字面的话，改了其中一处，另一处就找不到边界——
// 重入终检会把人工段静默冲掉。
export const AUDIT_HEADING = "## audit 使用说明";

// 取旧 REPORT.md 里的人工尾段：交付后按 delivery-template §三 追加的各节（四维各一句、章 ↔ chunk 映射对账、异常与升级记录、
// 遗留问题……）。为什么重入终检要沿用：交付后的术语统一轻命令要重入终检（SKILL.md"交付后"一条），重入会重写 REPORT.md——
// 机器段每次重算，人工写的结论只存在于旧件里，不沿用就没了。
// oldText = 工作目录里已有的 REPORT.md（没有就传 null）；machineText = 本次渲染的机器段。返回 { tail, from, mode }：
//   tail   = 人工尾段（从标题行起到旧件末尾，逐字节；没有就是空串）
//   from   = 尾段起始那一行标题的文字（不带 "## "）
//   mode   = "heading"          常规：旧件里第一个边界标题之后，从第一个二级标题那一行起到末尾
//            "unknown-heading"  兜底：旧件里没有边界标题时，从旧件里第一个机器段没有的二级标题起到末尾
//            "none"             不沿用：没有旧件；有边界标题、但之后没有二级标题（旧件只有机器段）；兜底也没找到
// 为什么兜底只认"旧件里没有边界标题"：机器段的二级标题随状态变（「FAIL 清单与打回指令」「遗留 WARN」「章 ↔ chunk 映射对账（R5）」
// 都是条件出）——按"旧件里有机器段没有的标题"去判的话，一份只有机器段、上一轮状态不同的旧件会把旧的「遗留 WARN」整节当成
// 人工段沿用。
export function humanTailOf(oldText, machineText) {
  const none = { tail: "", from: "", mode: "none" };
  if (oldText == null) return none;
  const oldLines = String(oldText).split("\n");
  // 比行之前先去掉行尾的 \r（S42；TC-F-03）：CRLF 的旧 REPORT.md 里每一行都多一个 \r——不去掉的话边界标题找不到、旧机器段的行
  // 又都不在机器段集合里，整个旧机器段连同人工段会被当成人工段沿用。只拿来比：沿用的人工段仍取原行（旧件里的 \r\n 留着）。
  const bare = (line) => line.replace(/\r$/, "");
  const isH2 = (line) => bare(line).startsWith("## ");
  const machineH2 = new Set(String(machineText ?? "").split("\n").filter(isH2).map(bare));
  // 起点：有边界标题 → 它之后的第一个二级标题；没有 → 旧件里第一个机器段没有的二级标题
  const boundary = oldLines.findIndex((line) => bare(line) === AUDIT_HEADING);
  const start = oldLines.findIndex((line, i) => i > boundary && isH2(line) && (boundary !== -1 || !machineH2.has(bare(line))));
  if (start === -1) return none;
  return { tail: oldLines.slice(start).join("\n"), from: bare(oldLines[start]).slice(3), mode: boundary === -1 ? "unknown-heading" : "heading" };
}

// 沿用的人工段最前面的那一行（带换行）——重入后由人复核、复核后删掉
function carriedMarker(finalPassed) {
  return `> ⚠ 以下人工段沿用自旧件（重入于 ${new Date().toISOString()}，本次终检 ${finalPassed ? "PASS" : "FAIL"}）——重入后请复核，复核后删除本行\n`;
}

// ---------- 主检 ----------

export function runGate(dir, opts = {}) {
  const inv = scanWorkdir(dir);
  if (inv.errors.length) return { exitCode: 2, errors: inv.errors };
  const title = inv.title;
  const total = inv.chunks.length;
  const fails = []; // { scope: "global" | nn, check, message }
  const warns = [];
  const push = (scope, check, message) => fails.push({ scope, check, message });
  const scopedSet = () => new Set(fails.filter((f) => f.scope !== "global").map((f) => f.scope));

  // ---- 1. 分母复核（global） ----
  if (inv.manifestOriginalSha != null && inv.manifestOriginalSha !== inv.originalSha) {
    push("global", "denominator", `原文 sha ${inv.originalSha} ≠ manifest 钉死 ${inv.manifestOriginalSha}——分母已变更（re-keying：重分段 + 内容 sha 对账保成果）`);
  }
  const chunkJoin = [...inv.chunks].sort((a, b) => a.nn - b.nn).map((c) => safeRead(path.join(dir, "chunks", c.name)) ?? "").join("");
  if (!inv.chunks.every((c) => safeRead(path.join(dir, "chunks", c.name)) != null)) {
    push("global", "denominator", "chunks/ 有缺失文件——无法复核分母，全局作废重走");
  } else if (sha12(chunkJoin) !== inv.originalSha) {
    push("global", "denominator", `chunks/ 拼接 sha ${sha12(chunkJoin)} ≠ 原文 ${inv.originalSha}——分母被改动（偷删/改写），全局作废重走`);
  }

  // ---- 参数源（被防对象可写范围——G2：verify 同参含 clamp；解析失败即 FAIL） ----
  // keep-list 按登记表读（loadRegistry）：verify() 用的四键之外多一个 ignored，第 2.5 段的落位判定要看它。
  // 无 keep-list 文件 → keepList 仍为 null（verify 与落位判定都按空表处理）。
  let keepList = null;
  let keepListBroken = false; // 解析失败 → 登记表未知：第 2.5 段不下判定（见那里）
  const keepPath = path.join(dir, `keep-list-${title}.json`);
  if (fs.existsSync(keepPath)) {
    try {
      keepList = loadRegistry(keepPath);
    } catch (e) {
      keepListBroken = true;
      push("global", "params", `keep-list 解析失败：${e.message}`);
    }
  }
  let briefTh = {};
  const briefPath = path.join(dir, "brief.md");
  const briefText = safeRead(briefPath);
  if (briefText != null) {
    try {
      briefTh = loadBrief(briefPath);
    } catch (e) {
      push("global", "params", `brief 解析失败：${e.message}`);
    }
  }

  // ---- 2. 机械校验全项重跑（不信 verify-results.json；scoped/chunk；R8-c 投影同参——重推导） ----
  // R8-c 零信任口径：投影从 glossary × chunk 原文重推导（handoff.mjs 纯函数），不信任落盘
  // projection-chunk 文件（防"删投影灭判"）；落盘件与重推导不一致仅 WARN，判以重推导为准。
  // 选表与 handoff.mjs 同一条规则、重推导同参（含 contexts 义项，S15）——重推导不含义项行，
  // 落盘件在每个含义项条目的 chunk 上都"不一致"，全是假 WARN。
  const glossaryPath = findGlossaryFile(dir);
  const glossaryText = glossaryPath != null ? safeRead(glossaryPath) : null;
  if (glossaryText == null) push("global", "completeness", "缺 glossary-<title>.md——Step 2 产物破口（R8-c 投影无源）");
  const glossaryEntries = glossaryText != null ? parseGlossary(glossaryText) : [];
  const contexts = glossaryText != null ? parseGlossaryContexts(glossaryText) : null; // 与 parseGlossary / sha 锚同出一次读盘
  const glossarySha = glossaryText != null ? sha12(glossaryText) : "-";
  // 译者回传同参（S21，与 Step 5 同参——verify-mech.mjs runCli 的自动读三样）：术语表 = 上面那一份（没有文件传 null，同 Step 5）、
  // 登记表 = keepList（loadRegistry 读，多一个 ignored）、回传件按文件名 termbase/return-chunk-<NN>.md（缺失按空台账、不抛）。
  // 不合规的回传件（命名 / NN 不在 manifest / chunk 无译文——scanWorkdir 已分好类）不判、只 WARN：回传件是译者自定译法的
  // 唯一记录，静默跳过 = 自定译法无声丢失。keep-list 解析失败时回传不下判定：登记表未知，拿空表判会报出一批假的未归并
  //（同 2.5 段；params 那条已作废全局）。
  for (const x of inv.returnsStray) {
    warns.push(`回传件 termbase/${x.file} 不合规（${STRAY_WHY[x.why] ?? x.why}）——终检没有按它判，改名或删除`);
  }
  const returnLedgers = []; // 2.5 段 judgeCoverage 的 returns：只带 nn 与 entries（coverage 只用英文，S18）
  for (const c of inv.chunks) {
    const orig = safeRead(path.join(dir, "chunks", c.name));
    const t = inv.translated[c.nn];
    if (!t) {
      push(c.nn, "completeness", `chunk ${nn2(c.nn)} 缺译文——完备性破口`);
      continue;
    }
    if (orig == null) continue; // 分母缺已在 global 记
    const projectionText = renderProjection(projectionFor(glossaryEntries, orig), { glossarySha, chunkSha: sha12(orig), nn: c.nn, contexts });
    const onDiskProj = safeRead(path.join(dir, "handoff", `projection-chunk-${nn2(c.nn)}.md`));
    if (onDiskProj != null && onDiskProj !== projectionText) {
      warns.push(`投影文件与重推导不一致（chunk ${nn2(c.nn)}）——判以重推导为准，建议重跑 handoff.mjs`);
    }
    // B5 豁免持久登记（M4 缺陷#6，2026-09-17）：waivers.md（格式同 parseWaivers："原文串 → 译文字串"，# 注释行忽略）
    // ——CLI --waiver 旗标是瞬态的，终检重执行须有落盘登记才不误杀合规规范化（M4 chunk 05 Intent.md→intent.md 首证）
    const waiversText = waiversCache ??= safeRead(path.join(dir, "handoff", "waivers.md"));
    const returnFile = `return-chunk-${nn2(c.nn)}.md`;
    const returnText = safeRead(path.join(dir, "termbase", returnFile));
    if (returnText == null && fs.existsSync(path.join(dir, "termbase", returnFile))) {
      warns.push(`回传件 termbase/${returnFile} 读不出来——终检按空台账判，检查文件类型 / 权限`); // 在场却读不出 ≠ 缺失：出声，不静默跳过
    }
    const ledger = returnText == null ? emptyLedger() : parseReturnLedger(returnText); // 缺失 → 空台账（零检查、不抛）
    if (returnText != null) returnLedgers.push({ nn: c.nn, entries: ledger.entries });
    // returns 传 null = 整段不判（keep-list 解析失败：登记表未知）；空台账 = 读到了没内容
    const result = verify(orig, t.text, { keepList, glossary: glossaryText != null ? glossaryEntries : null, registry: keepList, returns: keepListBroken ? null : ledger, projectionText, chunkNn: c.nn, waivers: waiversText, ...briefTh }); // chunkNn：B4 scope 同享（M4 缺陷#4 家族——终检内部重跑漏传则 scoped 词条误杀）
    if (!result.passed) {
      // 登记类 FAIL 逐条拆开（return-merged / return-format / keep-list-scoped 按原 check 名 push，S21 / S27）：合成的那条只列前 3 条，
      // 一个 chunk 有 5 条未归并就要跑三轮才看全，"连续 FAIL ≥3 → PENDING-USER"会被截断耗光；其余仍合成今天那一条 verify（条数只数合成的那些）。
      // verify 行在前、登记类逐条在后。
      const rest = result.fails.filter((f) => !RETURN_CHECKS.has(f.check));
      if (rest.length) {
        push(c.nn, "verify", `chunk ${nn2(c.nn)} 机械校验重跑未过（${rest.length} 项）：${rest.slice(0, 3).map((f) => `[${f.check}] ${f.message}`).join("；")}${rest.length > 3 ? " …" : ""}`);
      }
      for (const f of result.fails) if (RETURN_CHECKS.has(f.check)) push(c.nn, f.check, f.message);
    }
  }

  // ---- 2.5 术语候选覆盖（global；零信任：候选与落位均从原文 × 登记表重推导，不读 termbase/candidates）----
  // 与 Step 2 覆盖关卡（termbase.mjs --verb coverage）走同一条判定（judgeCoverage），门槛固定频次 ≥3：候选一律
  // 从 chunks/ 原文重推、落位逐个对照登记表——候选件被删行、改频次、塞假候选都改不了判定；落盘候选件只拿来与
  // 重推导比对，不一致出 WARN（判以重推导为准）。读盘在这里：手里是 scanWorkdir 的 inv（分母 = manifest 钉死的 chunk 集）。
  // keep-list 解析失败时不下判定：登记表未知，拿空表判会报出一批假的未落位；params 那条已作废全局。
  // returns（S18）：上面逐 chunk 读到的回传台账——回传过的英文落在 ignored 时不报「ignored 非候选」，否则术语表更新后 CLI 的
  // coverage 不报、终检报。
  if (!keepListBroken) {
    const cov = judgeCoverage(
      inv.chunks.map((c) => ({ nn: c.nn, text: safeRead(path.join(dir, "chunks", c.name)) ?? "" })), // 读不到取空串：分母缺失第 1 段已报，这里不抛
      glossaryEntries,
      keepList, // 无 keep-list 文件 → null → 按空表判
      { minFreq: 3, candidatesOnDisk: safeRead(path.join(dir, "termbase", `candidates-${title}.md`)), originalSha: inv.originalSha, chunkCount: inv.chunks.length, returns: returnLedgers }
    );
    for (const u of cov.unresolved) {
      push(
        "global",
        "term-coverage",
        `候选「${u.term}」（频次 ${u.count}，首现 chunk ${nn2(u.firstNn)}，${u.kind}）未落位${u.why === "ignored 理由为空" ? "（ignored 理由为空）" : ""}——补 glossary 行 / keep-list 条目 / ignored 带理由后重跑终检（不作废翻译成果）`
      );
    }
    warns.push(...cov.warns);
  }

  // ---- 3. merged 重导出 diff（复用 merge.mjs 纯函数；归因规则见下） ----
  // 幂等重入：PASS 改名后 merged-draft.md 不在，交付物去元信息头后即 merged 内容（裁决 B——头是改名时前置的）
  const deliverable = `translated-${title}-zh.md`;
  const deliverablePath = path.join(dir, deliverable);
  const mergedOnDisk = safeRead(path.join(dir, "merged-draft.md"));
  const deliverableRaw = safeRead(deliverablePath);
  const mergedText = mergedOnDisk ?? (deliverableRaw != null ? stripMetaHeader(deliverableRaw) : null);
  const mergedIsDeliverable = mergedOnDisk == null && mergedText != null;
  const mergedLabel = mergedIsDeliverable ? `交付物 ${deliverable}` : "merged-draft.md";
  const reassembled = assemble(inv.chunks.map((c) => ({ nn: c.nn, text: inv.translated[c.nn]?.text ?? "" })));
  if (mergedText == null) {
    push("global", "merged", "缺 merged-draft.md 且无交付物——Step 8 未跑或产物被删，全局阶段重走");
  } else if (mergedText !== reassembled.merged) {
    // 归因（C-7）：有 chunk 重验/完备性 FAIL → 差异可归因该 chunk 集（译文 post-merge 变更或缺译文），scoped；
    // 全部 chunk 干净 → merged 本体被改，global
    const vs = [...new Set(fails.filter((f) => f.scope !== "global" && (f.check === "verify" || f.check === "completeness")).map((f) => f.scope))];
    if (vs.length) {
      for (const nn of vs) push(nn, "merged", `chunk ${nn2(nn)} 译文在 merge 后已变更（merged 未重导）——重跑 merge 与下游`);
    } else if (reassembled.residues.length) {
      push("global", "merged", `${mergedLabel} 与重导出不一致且译文含非空 «» 残留：${reassembled.residues.slice(0, 5).map((r) => `chunk ${nn2(r.nn)} ${r.mark}`).join("；")}`);
    } else {
      push("global", "merged", `${mergedLabel} ≠ 从 translated-chunks 重导出的组装（译文全过重验）——${mergedIsDeliverable ? "交付物被改动（疑手改，R18-⑥）" : "merged 本体被改动"}，全局作废重走`);
    }
  }

  // ---- 4. 完备性矩阵（scoped/chunk；S2① 节级锚：逐节 fresh，未变节豁免；准确性缺失无条件 FAIL） ----
  const matrix = inv.chunks.map((c) => ({ nn: c.nn, adjudication: false, reviews: 0, fresh: 0, expect: 0, missingDims: new Set() }));
  for (const row of matrix) {
    const c = inv.chunks.find((x) => x.nn === row.nn);
    row.adjudication = inv.adjudicated.has(c.nn);
    if (!row.adjudication) push(c.nn, "completeness", `chunk ${nn2(c.nn)} 缺裁定台账（adjudications/）`);
    const t = inv.translated[c.nn];
    if (!t) continue;
    const secs = sectionSlices(t.text);
    row.expect = DIMS.length * secs.length;
    for (const dim of DIMS) {
      const slot = inv.reviews[c.nn]?.[dim];
      const whole = slot?.whole ?? null;
      for (const sec of secs) {
        const secRep = slot?.secs?.[sec.id] ?? null;
        row.reviews++;
        const fresh = secFresh(slot, sec); // ARCH-B 单点谓词（S3④）——与 status.mjs 三消费点同源
        if (whole == null && secRep == null) {
          row.missingDims.add(dim);
          push(c.nn, "completeness", `chunk ${nn2(c.nn)} 缺 ${dim} 节 ${sec.id}（${sec.title}）报告${dim === "accuracy" ? "（准确性维度缺失 = 无条件 FAIL，不可降级）" : ""}`);
        } else if (!fresh) {
          row.missingDims.add(dim);
          push(c.nn, "completeness", `chunk ${nn2(c.nn)} ${dim} 节 ${sec.id}（${sec.title}）报告 sha 失配（stale——重审）`);
        } else {
          row.fresh++;
        }
      }
    }
  }

  // ---- 5. 报告签名扫描（undersize 阈值随送审单元缩放 + 模板签名） ----
  // 单元字节（S2① 节级锚）：整 chunk 首审 = 全文；delta 单节 = 该节文本；探针 = 样本文本
  const unitBytes = (nn, secId) => {
    if (nn >= 901) {
      const probeTruthEarly = opts.probeTruth ? JSON.parse(safeRead(opts.probeTruth) ?? "[]") : [];
      return Buffer.byteLength((probeTruthEarly.find((t) => t.virtualNn === nn)?.text) ?? "", "utf-8");
    }
    const t = inv.translated[nn];
    if (!t) return 0;
    if (secId == null) return Buffer.byteLength(t.text, "utf-8");
    return Buffer.byteLength(sectionSlices(t.text).find((x) => x.id === secId)?.text ?? "", "utf-8");
  };
  const rdir = path.join(dir, "reviews");
  const reviewFiles = fs.existsSync(rdir) ? fs.readdirSync(rdir).filter((f) => /^review-[\w-]+-chunk-\d+(?:-s\d+)?\.md$/.test(f)) : [];
  const byContent = new Map();
  const probeTruth = opts.probeTruth ? JSON.parse(safeRead(opts.probeTruth) ?? "[]") : null;
  for (const f of reviewFiles) {
    const m = f.match(/^review-([\w-]+)-chunk-(\d+)(?:-s(\d+))?\.md$/);
    const [, dim, nnS, sK] = m;
    const nn = Number(nnS);
    const content = safeRead(path.join(rdir, f)) ?? "";
    const bytes = unitBytes(nn, sK == null ? null : `s${sK}`);
    const minBytes = Math.max(SIGNATURE_FLOOR, Math.round((SIGNATURE_BASE * (bytes / 1024)) / 4));
    if (Buffer.byteLength(content, "utf-8") < minBytes) {
      push(nn >= 901 ? "global" : nn, "signature", `${f} 疑似 undersize（${Buffer.byteLength(content, "utf-8")}B < 缩放阈值 ${minBytes}B）——签名不足`);
    }
    const key = content.trim();
    if (byContent.has(key)) byContent.get(key).push(f);
    else byContent.set(key, [f]);
  }
  for (const [key, files] of byContent) {
    if (files.length > 1) {
      push("global", "signature", `报告模板签名：${files.length} 份报告内容完全相同（${files.slice(0, 3).join("、")}${files.length > 3 ? " …" : ""}）——批量盖章`);
    }
  }

  // ---- 6. G3 括注对账 + R23 精选表兑现（scoped/chunk） ----
  const spPath = path.join(dir, `special-phrases-${title}.md`);
  const phrases = fs.existsSync(spPath) ? parseSpecialPhrases(safeRead(spPath) ?? "") : [];
  // 精选表左值含括号（global，登记类；S29）：括注对账只认括号内的整段（fenceAwareAnnotationMatches），左值自己带括号的那条永远兑现不了——
  // R23 形态硬判会一直报「未兑现」。处置是改表：左值改短、括号里的释义当正文翻译（那次运行的处置读着更好，也更贴合精选表"一句一行"；
  // 不让对账去认嵌套括号——要动捕获正则，牵连 S9 与台账解析）。R23 / G3 对这些条目的既有判定照旧算，这里只另报一条、列全。
  const parenLefts = phrases.filter((p) => /[()（）]/.test(p.en)).map((p) => p.en);
  if (parenLefts.length) {
    push("global", "special-phrases-form", `精选表左值含括号：${parenLefts.join("、")}——括注对账只认括号内的整段，左值带括号的那条永远兑现不了；改成不带括号的左值，括号里的释义当正文翻译`);
  }
  const exempt = new Set(phrases.map((p) => p.en)); // 6.5 括注重复的豁免集（精选表左值）
  const ledgerRows = []; // 6.5 跨 chunk 聚合的输入：[{ nn, keep }]（保留集）
  const annotationDups = []; // 6.5 同 chunk 重复：[{ nn, dups: [{ key, count }] }]
  for (const c of inv.chunks) {
    const t = inv.translated[c.nn];
    const orig = safeRead(path.join(dir, "chunks", c.name));
    if (!t || orig == null) continue;
    const ledger = parseLedger(safeRead(path.join(dir, "adjudications", `adjudication-chunk-${nn2(c.nn)}.md`)) ?? "");
    // 6.5 跨 chunk 的输入：减键（S34；TC-E-04）——粗体标签段上的括注（界面标签的原文，**推理（Reasoning）**）逐节重复是版式定的，
    // 译者删不掉，不进跨 chunk 判定。该 chunk 的某个保留键在译文里至少有一处、且每一处都在标签段上（labelOnlyKeys），就从 keep 里
    // 减掉再传；零处不减（台账有、译文无是下面 G3 的事，不能在这里被静默放过）；有一处在正文不减（它也是这个 chunk 的术语括注）。
    // 下面 G3 括注对账的 expected / actual 不减——标签上的括注照旧两头都算，台账里要有它。findDuplicateKeeps 本身不动。
    const only = labelOnlyKeys(t.text);
    ledgerRows.push({ nn: c.nn, keep: new Set([...ledger.keep].filter((k) => !only.has(annoKey(k)))) });
    annotationDups.push({ nn: c.nn, dups: duplicateAnnotations(t.text, { exempt }) });
    // R23 必兑现集：左值出现于该 chunk 原文的条目
    const r23 = phrases.filter((p) => orig.includes(p.en));
    // 两头都去掉机械类括注（isMechanicalAnnotation，S31）：下面的缺失 / 未裁定 / 空洞合规三条判定与文案不变——空洞合规自然在去掉之后判
    const expected = new Set([...ledger.keep, ...r23.map((p) => p.en)].filter((s) => !isMechanicalAnnotation(s)));
    const actual = new Set(fenceAwareAnnotationMatches(t.text).map((s) => s.trim()).filter((s) => !isMechanicalAnnotation(s)));
    const missing = [...expected].filter((e) => !actual.has(e));
    const extra = [...actual].filter((a) => !expected.has(a));
    if (expected.size && !actual.size) {
      push(c.nn, "annotation", `chunk ${nn2(c.nn)} 译文括注为空但应兑现集合非空（${expected.size} 条）——空洞合规（G3：空集对非空台账即 FAIL）`);
    }
    for (const m of missing) push(c.nn, "annotation", `chunk ${nn2(c.nn)} 括注缺失：${m}（台账保留/R23 必兑现）`);
    for (const e of extra) push(c.nn, "annotation", `chunk ${nn2(c.nn)} 未裁定直接括注：${e}（阶段A 硬禁止——须走 «» 裁定或 R23 精选表）`);
    // R23 形态硬判：右值（左值）紧邻括注
    for (const p of r23) {
      const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`${esc(p.zh)}\\s*[（(]${esc(p.en)}[)）]`);
      if (!re.test(t.text)) push(c.nn, "r23", `chunk ${nn2(c.nn)} 精选表未兑现：${p.en} 须以「${p.zh}（${p.en}）」括注形态呈现`);
    }
  }

  // ---- 6.5 括注重复（T7；scoped/chunk）----
  // 全文只保留首现那一处（adjudicate-prompt.md）：同一括注在多个 chunk 的台账里各保留一次 = 裁定互相矛盾；
  // 同 chunk 译文里同一括注出现 ≥2 次同理（台账解析返回集合、相同的行被折叠，故以译文出现次数为准，D14；
  // 不计标题双语锚行——锚行是英文标题照录，其中自带的括号不是译文括注，TC-A-13）。
  // 也不计粗体标签段上的括注（S34；TC-E-04）：界面标签（**推理（Reasoning）**）逐节重复是版式定的，译者删不掉——同 chunk 由
  // duplicateAnnotations 按位置去掉；跨 chunk 在上面第 6 段组 ledgerRows 时减键（该键在本 chunk 译文里至少有一处、且每一处都在
  // 标签段上才减，labelOnlyKeys；零处不减——那是 G3 的事；有一处在正文不减）。粗体整句、行中加粗片段、表格单元格照判。
  // 同一括注 = annoKey 归一后同键（«agent» 与 «Agents» 同判）。归属 = 最小 chunk 号，违规方 = 其余 chunk——
  // scope 落在违规 chunk（回 Step 4 删标记）。URL 括注、文件路径与裸域名括注、精选表左值豁免——URL 与路径 /
  // 域名在译文里原样保留，不存在译法漂移；路径 / 域名只认"小写扩展名 + 主干不混合大小写"，免得放过真术语括注。
  // 判定在 termbase 的 isExemptAnnotation，两条路径共用。计入"连续 FAIL ≥3"，不豁免。
  for (const x of findDuplicateKeeps(ledgerRows, { exempt }).cross) {
    for (const v of x.violators) push(v, "annotation-dup", `括注重复：「${x.key}」全文已在 chunk ${nn2(x.owner)} 保留，本 chunk 再现应删除标记（首现 c${nn2(x.owner)}）`);
  }
  for (const { nn, dups } of annotationDups) {
    for (const d of dups) push(nn, "annotation-dup", `括注重复：「${d.key}」在本 chunk 译文出现 ${d.count} 次——只保留首处`);
  }

  // ---- 7. 标题双语锚（global；brief 关闭时披露跳过） ----
  const anchorSkipped = anchorOff(briefText);
  const anchorFails = [];
  if (!anchorSkipped && mergedText != null) {
    anchorFails.push(...headingAnchorCheck(safeRead(inv.originalFile) ?? "", mergedText));
    for (const f of anchorFails) push("global", "heading-anchor", f);
  }

  // ---- 8. G4 冷读/pm-review 结构化核验 + R15 锚（global） ----
  const coldPath = path.join(dir, `cold-read-${title}.md`);
  const coldText = safeRead(coldPath);
  if (coldText == null) {
    push("global", "g4", "缺冷读台账（cold-read-<title>.md）——Step 9 未完成");
  } else {
    const cov = parseColdRead(coldText);
    for (const c of inv.chunks) {
      const t = inv.translated[c.nn];
      const want = t?.sha;
      const got = cov[c.nn];
      if (got == null) push("global", "g4", `冷读覆盖矩阵缺 chunk ${nn2(c.nn)}（逐段覆盖 = 全稿，"无发现"自述不算数）`);
      else if (want != null && got !== want) push(c.nn, "g4", `冷读覆盖 chunk ${nn2(c.nn)} sha ${got} ≠ 当前译文 ${want}——台账过期（该 chunk 复核后刷新台账）`);
    }
  }
  const pmPath = path.join(dir, `pm-review-${title}.md`);
  const pmText = safeRead(pmPath);
  if (pmText == null) {
    push("global", "g4", "缺 pm-review（pm-review-<title>.md）——Step 9 未完成");
  } else {
    const pm = parsePmReview(pmText);
    // R15（S46 / TC-G-02）：逐行判——每条选样行都查，不限必抽 chunk（只查必抽行的话，非必抽行带着过期的旧结论就溜过去了）。
    // 锚 = 该 chunk 当前译文的 sha12。为什么逐 chunk 而不是头部的 merged-sha：merged-draft 是收录的 chunk 按序拼接、零改写（M1 / M7），
    // 逐 chunk 的锚已经覆盖它；一处改动不再让整份 pm-review 作废——没变的 chunk 的结论本来就有效。
    // 没有选样行 → 不在这里报，照旧由下面的漏抽判定报（G4 的口径不变）。
    for (const [nnKey, list] of Object.entries(pm.anchors)) {
      const nn = Number(nnKey);
      for (const a of list) {
        if (a == null) {
          push("global", "r15", `pm-review 选样行缺锚或锚格式错（R15）：chunk ${nn2(nn)}——写成 \`- chunk <NN>@<12hex>: <结论>\`，锚 = 该 chunk 当前译文的 sha12（照抄 status.mjs --json 的 chunks[].translationSha）`);
          continue;
        }
        const cur = inv.translated[nn]?.sha;
        if (cur == null) push("global", "r15", `pm-review 选样行指向不存在的 chunk ${nn2(nn)}（R15）`);
        else if (a !== cur) push(nn, "r15", `chunk ${nn2(nn)} 的 pm-review 结论是旧稿的（行上 ${a} ≠ 当前 ${cur}）——补读这个 chunk 与它的接缝后更新这一行（references/pm-review.md）`);
      }
    }
    const req = requiredSamples(total, inv.events);
    for (const nn of req) {
      const concl = pm.samples[nn];
      // 判定用去掉起头「结论：」之后的串（S38.2；TC-E-08——带前缀的写法以前漏报）；message 里引的仍是原文
      const conclBody = concl == null ? "" : concl.trim().replace(PM_CONCLUSION_LABEL_RE, "");
      if (concl == null) push("global", "g4", `pm-review 选样缺 chunk ${nn2(nn)}（脚本必备选样集：每 5 抽 1 + 升级/接缝必抽）`);
      // 以「跳过 / skip」起头才算（S29）：「抽查 3 节，没有跳过。」是实质结论，不是跳过
      else if (PM_SKIPPED_START_RE.test(conclBody) || conclBody.length < 10) push("global", "g4", `pm-review 选样 chunk ${nn2(nn)} 无实质结论：${concl}`);
    }
    for (const d of PM_QUALITY_DIMS) {
      const lines = pm.lines.filter((l) => d.re.test(l));
      if (!lines.length) push("global", "g4", `pm-review 步骤合规表缺质量维度「${d.cn}」${d.dim === "accuracy" ? "（准确性维度缺失 = 无条件 FAIL）" : ""}`);
      else if (lines.some(pmLineMarkedSkipped)) push("global", "g4", `pm-review 质量维度「${d.cn}」标 SKIPPED（质量维度不存在 SKIPPED 合法标记——FR-7）`);
    }
  }

  // ---- 9. 探针命中（global；缺 truth = FAIL——每维度每 run ≥1 是硬判） ----
  if (!opts.probeTruth) {
    push("global", "probe", "未提供 --probe-truth：探针核对无 ground truth（每维度每 run ≥1 是硬判，不可豁免）");
  } else if (!fs.existsSync(opts.probeTruth)) {
    push("global", "probe", `probe truth 文件不存在：${opts.probeTruth}`);
  } else if (!Array.isArray(probeTruth) || !probeTruth.length) {
    push("global", "probe", "probe truth 为空——本轮 run 无探针即无审校有效性证据");
  } else {
    for (const f of probeCheck(dir, probeTruth)) push("global", "probe", f);
  }

  // ---- 9.5 C4 抽核（S2②：随机抽 ≥3 份 dispatch 事件核对口径；--seed 可复现；结果落 events detail） ----
  const c4spot = c4SpotCheck(dir, inv.events, opts.seed ?? 0);
  for (const f of c4spot.fails) push(f.scope, f.check, f.message);

  // ---- 10. 新鲜度（WARN only；豁免 glob 精确到文件/目录） ----
  const mergedStat = fs.existsSync(path.join(dir, "merged-draft.md")) ? fs.statSync(path.join(dir, "merged-draft.md")).mtimeMs : null;
  if (mergedStat != null) {
    const walk = [];
    for (const root of ["translated-chunks", "chunks", "adjudications", "reviews"]) {
      const p = path.join(dir, root);
      if (fs.existsSync(p)) for (const f of fs.readdirSync(p)) walk.push(path.join(root, f));
    }
    for (const f of ["manifest.md", ...fs.readdirSync(dir).filter((x) => /^cold-read-/.test(x))]) walk.push(f);
    for (const rel of walk) {
      const relPosix = rel.replace(/\\/g, "/");
      if (EXEMPT_GLOBS.some((g) => g.test(relPosix))) continue;
      const st = fs.statSync(path.join(dir, rel));
      if (st.mtimeMs > mergedStat) warns.push(`新鲜度（仅提示，硬判为内容 sha + 重执行）：${relPosix} 晚于 merged-draft.md——疑 merge 后改动`);
    }
    const pmStat = fs.existsSync(pmPath) ? fs.statSync(pmPath).mtimeMs : null;
    if (pmStat != null && pmStat < mergedStat) warns.push("新鲜度：pm-review 早于 merged-draft（固定顺序应为 pm-review 最后写）");
  }

  // ---- 判定与交付 ----
  const passed = fails.length === 0;
  let delivered = false;

  if (passed) {
    const existing = safeRead(deliverablePath);
    if (existing != null && stripMetaHeader(existing) !== mergedText) {
      // R18-⑥：已存在不一致交付物 = 用户手改 → 拒绝覆盖，转人工裁决（手修永不覆盖）
      fails.push({ scope: "global", check: "deliverable-guard", message: `已存在交付物 ${deliverable} 与本次产物 sha 不一致（疑用户手改）——保留手修或删除后重跑，终检不自动覆盖（R18-⑥）` });
    } else if (mergedIsDeliverable) {
      delivered = true; // 幂等重入：交付物在位且去头后 = 重导出组装，无需动作
    } else {
      // 落盘（裁决 B）：元信息头 + merged 内容。写临时件再原子改名——交付物要么完整出现要么不出现；
      // merged-draft 删除在交付物就位之后。merged-draft 本体保持纯拼接（M5 确定性不变）。
      const header = renderMetaHeader({ originalText: safeRead(inv.originalFile), briefText, mergedText });
      const tmp = deliverablePath + ".tmp";
      fs.writeFileSync(tmp, header + mergedText, "utf-8");
      fs.renameSync(tmp, deliverablePath);
      fs.rmSync(path.join(dir, "merged-draft.md"));
      delivered = true;
    }
    // PASS 消解挂起旗标（M4 观测 #1，2026-09-15）：终检连续 FAIL ≥3 写入的 pending.md，
    // 在续跑（菜单①）并 PASS 后必须清除——否则 status 永判"挂起中"且不再给动作指令
    // （M3 实证：交付后 status 仍报挂起）。sealed 是用户显式封存，不由此路径解（解封走 continue 动词）。
    const pendingPath = path.join(dir, "pending.md");
    if (fs.existsSync(pendingPath) && !/^type:\s*sealed\b/m.test(fs.readFileSync(pendingPath, "utf-8"))) {
      fs.rmSync(pendingPath, { force: true });
      appendEvents(dir, { ev: "pending-clear", detail: "终检 PASS——挂起旗标随终态消解" });
    }
  }

  // 半径在交付守卫之后计算（守卫失败属全局半径）
  const hasGlobal = fails.some((f) => f.scope === "global");
  const scoped = scopedSet();
  // 第三档（文案）：fails 里只有登记类检查。判在 hasGlobal 之后——term-coverage 的 scope 是 global（D4），单看 scope 会把它写进全局档。
  // 含 keep-list-scoped 时登记类那句句末追加半句（S27）；摘要、pending.md 菜单的登记类分支、REPORT 结论都用这里算出的 radiusText。
  const registryOnly = fails.length > 0 && fails.every((f) => REGISTRY_CLASS_RADIUS_CHECKS.has(f.check));
  const radiusText = registryOnly
    ? fails.some((f) => f.check === "keep-list-scoped") ? REGISTRY_RADIUS_TEXT + REGISTRY_RADIUS_KEEP_SCOPED_TEXT : REGISTRY_RADIUS_TEXT
    : hasGlobal ? "全局作废重走" : `scoped chunk ${[...scoped].map(nn2).join(", ")} 回退 Step 6/7 + 接缝复查 + pm-review 增量补读`;

  const finalPassed = fails.length === 0;
  const eventsNote = { ev: "final-gate", passed: finalPassed, radius: finalPassed ? null : hasGlobal ? "global" : "scoped", failCount: fails.length };
  if (finalPassed) eventsNote.deliverableSha = fileSha(deliverablePath);
  // S2②：C4 抽核结果落 events detail（seed/池/样本/结论——对账凭证，禁补记故随本次执行落）
  eventsNote.detail = JSON.stringify({ c4spot: { seed: c4spot.seed, pool: c4spot.poolSize, sampled: c4spot.sampled, ok: c4spot.fails.length === 0 } });
  appendEvents(dir, eventsNote);

  // 连续 FAIL ≥3 → PENDING-USER（不无限空转）。计数 = 事件流末尾连续 fail 的 final-gate 段
  //（inv.events 是本次追加前读的快照，故 +1 计入本次）
  let consecutiveFails = 0;
  for (let i = inv.events.length - 1; i >= 0; i--) {
    const e = inv.events[i];
    if (e.ev !== "final-gate") continue;
    if (e.passed === false) consecutiveFails++;
    else break;
  }
  if (!finalPassed && consecutiveFails + 1 >= 3) {
    if (!fs.existsSync(path.join(dir, "pending.md"))) {
      // S2⑤：suspend/pending 同事务助手（事件先行提交 + pending 原子物化，中断自愈）
      suspendTxn(dir, `type: pending-user\n原因：终检连续 FAIL ≥3——不无限空转（C-7）\n菜单：①继续（按半径分级重走：${registryOnly ? radiusText : hasGlobal ? "全局阶段作废重走" : `scoped chunk ${[...scoped].map(nn2).join(",")} 回退 Step 6/7` }）②手修后"继续翻译"（按新 sha 重审）③停止翻译\n`, { detail: "final-gate 连续 FAIL ≥3" });
    }
  }

  // ---- REPORT 定稿（PASS/FAIL 均落盘；终检报告自身在新鲜度豁免 glob 内） ----
  const machine = renderReport({ title, inv, total, fails, warns, finalPassed, delivered, deliverable, deliverablePath, briefTh, anchorSkipped, matrix, probeTruth, dir, c4spot, registryOnly, radiusText });
  // 重入时沿用旧件的人工尾段（S36）：机器段每次重算，人工写的各节只存在于旧件里。旧件在写之前读。
  // 新件 = 机器段 + 空行 + 标记行 + 人工尾段；没有人工尾段时与没有旧件时逐字节相同。
  // 标记行写在尾段之前，而上一次重入留下的旧标记行在尾段标题之前——取尾段时带不进来，再入后文件里的标记行仍只有一行。
  // FAIL 的重入同样沿用：人工段不该因为机器段这一轮没过就丢，标记行里写着本次是 PASS 还是 FAIL。
  const carried = humanTailOf(safeRead(path.join(dir, "REPORT.md")), machine);
  const carriedLines = carried.tail === "" ? 0 : carried.tail.split("\n").length - (carried.tail.endsWith("\n") ? 1 : 0);
  const report = carried.tail === "" ? machine : `${machine}\n${carriedMarker(finalPassed)}${carried.tail}`;
  fs.writeFileSync(path.join(dir, "REPORT.md"), report, "utf-8");

  const summary = finalPassed
    ? `终检 PASS：${total} chunk 全部判据通过，已原子改名为 ${deliverable}（sha1 ${fileSha(deliverablePath)}——R18-⑥ 内容锚）。原文 sha1 ${inv.originalSha}（对照 Step 0 预算公告，G1）。本会话退出时将自动发布，请现在抽查，不满意可"重翻第 N 章"（R17）。`
    : `终检 FAIL（${fails.length} 项；半径：${radiusText}）——见 REPORT.md`;

  return {
    exitCode: finalPassed ? 0 : hasGlobal ? 4 : 3,
    passed: finalPassed,
    delivered,
    deliverablePath: finalPassed ? deliverablePath : null,
    fails,
    warns,
    summary,
    report,
    radius: finalPassed ? null : hasGlobal ? "global" : "scoped",
    scopedChunks: finalPassed ? [] : [...scoped],
    carriedHumanLines: carriedLines, // 沿用的人工尾段行数（标记行不计）；没沿用 = 0
    carriedHumanMode: carried.mode, // "heading" / "unknown-heading" / "none"
    carriedHumanFrom: carried.from, // 尾段起始标题的文字——只给 CLI 的人话行用，--json 不输出
  };
}

// ---------- REPORT 渲染 ----------

function renderReport({ title, inv, total, fails, warns, finalPassed, delivered, deliverable, deliverablePath, briefTh, anchorSkipped, matrix, probeTruth, dir, c4spot, registryOnly, radiusText }) {
  const L = [];
  const scopedNn = [...new Set(fails.filter((f) => f.scope !== "global").map((f) => f.scope))].sort((a, b) => a - b);
  L.push(`# REPORT — ${title} 交付体检报告`);
  L.push("");
  // 登记类分支用 runGate 算出的 radiusText（含 keep-list-scoped 时带半句，S27）；其余两档的措辞是 REPORT 自己的（与摘要 / 菜单不同），不动
  L.push(finalPassed
    ? `> **结论：可发布。** ${total} chunk 全部判据通过；交付物 ${deliverable}${delivered ? `（sha1 前 12：${fileSha(deliverablePath)}，内容锚——R18-⑥）` : ""}。`
    : `> **结论：不可发布（FAIL，${fails.length} 项）。** 半径分级（C-7）：${registryOnly ? radiusText : fails.some((f) => f.scope === "global") ? "全局性根因——全局阶段作废重走" : `根因限单 chunk 集（${scopedNn.map((n) => String(n).padStart(2, "0")).join(", ")}）——scoped 重做：该 chunk 回退 Step 6/7 + 接缝复查 + pm-review 增量补读`}`);
  L.push("");
  L.push(`- 原文 sha1（前 12）：${inv.originalSha}｜chunk 数：${total}（G1：与 Step 0 预算公告对照）`);
  if (delivered) L.push(`- 交付物：${deliverable}（sha1 前 12：${fileSha(deliverablePath)}）——再入不符 = 用户手改，询问保留或重交（R18-⑥）`);
  const nonDefault = Object.entries(briefTh).filter(([, v]) => v != null);
  L.push(`- 阈值披露（R22）：${nonDefault.length ? nonDefault.map(([k, v]) => `${k}=${v}（安全域 clamp 生效）`).join("；") : "brief 全默认"}`);
  L.push(`- 标题双语锚：${anchorSkipped ? "**跳过**（brief 关闭——随 brief 披露，2026-08-31 裁定）" : "开启（逐标题：中文行 + 次行锚逐字 + 级别序列）"}`);
  L.push("");
  L.push("## 覆盖明细（完备性矩阵，分母 = 原文钉死）");
  L.push("");
  L.push("| chunk | 裁定 | 报告（fresh/应） | 状态 |");
  L.push("|-------|------|------------------|------|");
  for (const row of matrix) {
    const bad = fails.some((f) => f.scope === row.nn);
    L.push(`| ${String(row.nn).padStart(2, "0")} | ${row.adjudication ? "✅" : "❌"} | ${row.fresh}/${row.expect} | ${bad ? "❌ 见 FAIL 清单" : "✅"} |`);
  }
  L.push("");
  const dimFresh = DIMS.map((d) => `${d} ${matrix.filter((r) => !r.missingDims.has(d)).length}/${total}`).join("；");
  L.push(`- 四维各一句：${dimFresh}${DIMS.includes("accuracy") && matrix.some((r) => r.missingDims.has("accuracy")) ? "——**准确性维度缺失 = 无条件 FAIL**" : ""}`);
  L.push("");
  if (probeTruth) {
    const hit = probeTruth.filter((t) => (safeRead(path.join(dir, "reviews", `review-${t.dim}-chunk-${String(t.virtualNn).padStart(2, "0")}.md`)) ?? "").includes(t.expectedHit)).length;
    L.push(`- 探针：${probeTruth.length} 发命中 ${hit}/${probeTruth.length}（探针 = 故意埋错看审校能否全抓到——R20 人话括注）`);
  } else {
    L.push("- 探针：**无 truth（FAIL 项）**");
  }
  L.push(`- C4 抽核（S2②）：seed ${c4spot.seed}，样本 ${c4spot.sampled.length}/${c4spot.poolSize}${c4spot.sampled.length ? `（${c4spot.sampled.join("、")}）` : ""}——${c4spot.fails.length ? "**失配，见 FAIL 清单**" : "口径一致"}`);
  L.push("");
  const map = chapterMap(inv);
  if (map.length) {
    L.push("## 章 ↔ chunk 映射对账（R5）");
    L.push("");
    for (const c of map) L.push(`- 第 ${c.chapter} 章 ${c.title} = chunk ${c.chunks.map((n) => String(n).padStart(2, "0")).join(", ")}`);
    L.push("");
  }
  const dispatched = inv.events.filter((e) => e.ev === "dispatch").length;
  const escalations = inv.events.filter((e) => e.ev === "escalate").length;
  L.push(`## 消耗对账（events.jsonl 推导）`);
  L.push("");
  L.push(`- 单元派发 ${dispatched} 次｜升级 ${escalations} 次｜final-gate 执行 ${inv.events.filter((e) => e.ev === "final-gate").length + 1} 次（含本次）`);
  L.push("");
  if (fails.length) {
    L.push("## FAIL 清单与打回指令");
    L.push("");
    for (const f of fails) L.push(`- [${f.check}]（半径：${f.scope === "global" ? "全局" : `chunk ${String(f.scope).padStart(2, "0")}`}）${f.message}`);
    L.push("");
  }
  if (warns.length) {
    L.push("## 遗留 WARN");
    L.push("");
    for (const w of warns) L.push(`- ${w}`);
    L.push("");
  }
  L.push(AUDIT_HEADING);
  L.push("");
  L.push("- 用户可随时运行 audit（指向源仓只读脚本，M5 落地）：输出人话 PASS/FAIL，不阻塞交付。");
  L.push("");
  return L.join("\n");
}

// ---------- CLI ----------

function parseArgs(argv) {
  const pos = [];
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--probe-truth") opts.probeTruth = argv[++i];
    else if (a === "--seed") opts.seed = Number(argv[++i]);
    else if (a === "--json") opts.json = true;
    else if (a === "-h" || a === "--help") opts.help = true;
    else pos.push(a);
  }
  return { pos, opts };
}

const __help = `final-gate.mjs — xl-translator Step 10 终检与交付（交付门，M1c）

用法:
  node final-gate.mjs <workdir> [--probe-truth <truth.json>] [--seed N] [--json]

规则（重执行一切，不信任何落盘日志）:
  - 机械校验全项重跑（verify-mech 同源）+ 拼接 sha 复核 + merged 重导出 diff（merge 纯函数）；译者回传与 Step 5 同参
    （术语表 / 登记表 / termbase/return-chunk-<NN>.md，缺失按空台账）——verify() 的登记类 FAIL（return-merged / return-format /
    keep-list-scoped）逐条落 FAIL、不截断；命名不合规的回传件不判、只 WARN
  - 术语候选覆盖（global）：chunks/ 原文重推候选，频次 ≥3 的须落位（glossary 行 / keep-list 条目 / 带理由的
    ignored）；候选与落位都重推导、不拿 termbase/candidates 下结论——防删件 / 改件灭判（不一致仅 WARN）；
    回传过的英文不报「ignored 非候选」
  - 括注重复（scoped）：同一括注在多个 chunk 的台账里各保留一次，或同 chunk 译文里出现 ≥2 次（不计标题双语
    锚行）→ 违规 chunk 报 annotation-dup；豁免 URL、精选表左值、文件路径、裸域名与粗体标签段上的括注
  - 完备性矩阵（裁定 + 4 维 × 逐节 fresh——节级锚，未变节豁免）；准确性维度缺失 = 无条件 FAIL
  - G3 括注对账双向相等（台账保留 ∪ R23 必兑现；带 scheme 的 URL、文件路径、裸域名两头都不计，判据同括注重复——S31）；
    R23 精选表兑现硬判；精选表左值含括号 → 登记类 FAIL special-phrases-form（改表后重跑）
  - 标题双语锚（fence 感知分母；brief 关闭时披露跳过）；G4 冷读覆盖矩阵 + pm-review 选样；
    R15 pm-review 逐 chunk 内容锚不豁免（选样行 - chunk <NN>@<12hex>: <结论>，逐行比：缺锚 / 指向不存在的 chunk = global，锚过期 = scoped）；
    探针命中比对（每维度每 run ≥1）；
    C4 抽核：随机抽 ≥3 份 dispatch 事件核对派发口径 × 报告 sha 表（--seed N 可复现，结果落 events detail）
  - 新鲜度 mtime 仅 WARN（豁免 glob：status.md / verify-results.json / staging/ / pm-review /
    REPORT.md / events.jsonl / pending.md）
  - PASS → 原子改名 translated-<title>-zh.md + REPORT 定稿（交付物 sha 内容锚）；
    手改交付物不被覆盖（R18-⑥）；FAIL → 半径分级（scoped/global），连续 ≥3 转 PENDING-USER；
    FAIL 里只有登记类检查（term-coverage / return-merged / return-format / keep-list-scoped / special-phrases-form）时摘要 / 菜单 / REPORT 结论另写一档
    「登记类：补登记后重跑终检（回传类先重跑 Step 5）——不作废译文、不重审」（退出码照旧）；含 keep-list-scoped 时句末追加
    「；keep-list-scoped 类改表之后，报过的 chunk 重跑一次 Step 5（记录的 passed: false 要刷新）」
  - 重入时 REPORT.md 沿用旧件的人工尾段（机器段最后一节之后、第一个二级标题起到文件末尾），尾段最前面留一行标记——复核后删除；
    旧件里没有那一节、而有机器段里没有的二级标题时照样沿用并出 ⚠（没找到边界不静默覆盖）

退出码: 0 PASS / 1 用法 / 2 工作目录异常 / 3 FAIL(scoped) / 4 FAIL(global)
补充: 经 symlink 调用 → S3⑤ 防呆守卫前置 exit 4（stderr 警示——与 4 FAIL(global) 共用码，以 stderr 区分）`;

// CLI 守卫用 fileURLToPath（Windows 下 new URL().pathname 形态不匹配，见 merge.mjs 同注）
// S3⑤ symlink 调用防呆：经 symlink 调用（argv[1] ≠ realpath）时 CLI 守卫将静默失配——前置拦截
{ const g = symlinkCliGuard(process.argv[1]); if (g) { console.error(g.msg); process.exit(4); } }
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const { pos, opts } = parseArgs(process.argv.slice(2));
  if (opts.help || pos.length < 1) {
    console.log(__help);
    process.exit(pos.length < 1 && !opts.help ? 1 : 0);
  }
  const r = runGate(pos[0], opts);
  if (r.errors?.length) console.error(`❌ ${r.errors.join("；")}`);
  console.log(r.passed ? `✅ ${r.summary}` : `❌ ${r.summary}`);
  for (const f of r.fails ?? []) console.log(`  • [${f.check}] ${f.message}`);
  for (const w of r.warns ?? []) console.log(`  ⚠ ${w}`);
  // 沿用了人工段就在 stdout 说一声（S36）。兜底那一路是 ⚠：没找到边界，是照旧沿用、不是确认过边界
  if (r.carriedHumanLines > 0) {
    console.log(
      r.carriedHumanMode === "unknown-heading"
        ? `⚠ REPORT.md：没找到人工段的边界，但旧件里有本次机器段没有的二级标题——从「${r.carriedHumanFrom}」起照旧沿用，请复核`
        : `ℹ REPORT.md 沿用了旧件的人工段（${r.carriedHumanLines} 行，从「${r.carriedHumanFrom}」起）——重入后请复核`
    );
  }
  if (opts.json) {
    const { report, carriedHumanFrom, ...rest } = r;
    console.log(JSON.stringify({ ...rest, errors: rest.errors ?? [] }, null, 2));
  }
  process.exit(r.exitCode);
}
