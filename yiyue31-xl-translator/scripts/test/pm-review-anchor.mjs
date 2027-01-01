// pm-review-anchor.mjs — 测试备具（D42-A；TC-G-02 / S46）：给旧写法的 pm-review 补锚。
//
// 为什么有它：S46 起终检的 R15 要求每条选样行带该 chunk 译文的 sha 锚（`- chunk <NN>@<12hex>: <结论>`），不再比头部的
// merged-sha，也不留兼容。已交付的运行都是旧写法（只有 merged-sha、行上无锚）。真实的运行目录不迁——交付后重入又没有改动时，
// 终检红一次"缺锚"，主 agent 照 references/pm-review.md 的增量规程补锚。要做回归对拍与评估时，把运行拷到 /tmp，用本备具给拷贝补锚。
//
// 不是 CLI、不在运行时封闭集里：只对 /tmp 下的拷贝跑，别的路径直接拒绝。
// 两个前提都成立才写（说明这份 pm-review 的结论确实是对着现在这份译文读出来的）：
//   ① 头部的 merged-sha = 当前合并稿的 sha12（合并稿不在时取交付物去掉元信息头——与终检同口径）；
//   ② 合并稿的文本 = 当前译文按 chunk 序拼接（merge 的 M1 / M7：纯拼接、零改写）。
// 任一不成立 → 不写文件、非零退出。行上已有合法锚的跳过（不改它写的 sha）。解析用 final-gate.mjs 的 parsePmReview 与同几条正则（不留第二份）。
//
// 用法：node scripts/test/pm-review-anchor.mjs <工作目录的 /tmp 拷贝> [--apply]
//   不带 --apply 只报告（干跑）；带 --apply 才写（先写临时文件再改名）。
//   退出码：0 完成（或没有要改的）/ 1 前提不成立 / 2 用法或路径不对

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { scanWorkdir } from "../status.mjs";
import { parsePmReview, stripMetaHeader, PM_SAMPLE_LINE_RE, PM_ANCHOR_RE, PM_MERGED_SHA_LINE_RE } from "../final-gate.mjs";

const sha12 = (s) => crypto.createHash("sha1").update(s, "utf-8").digest("hex").slice(0, 12);
const HEADER_WINDOW = 15; // parsePmReview 认头部行的窗口（前 15 行）

// 纯函数（用例直接调）。text = pm-review 原文；inv = scanWorkdir 的结果；mergedText = 当前合并稿的文本。
// 返回 { ok, why, text, anchored, headerRemoved }：ok=false 时 why 说明是哪个前提不成立、text 为 null；
// ok=true 而 text 为 null = 没有要改的。
export function anchorOldPmReview(text, inv, mergedText) {
  const fail = (why) => ({ ok: false, why, text: null, anchored: [], headerRemoved: false });
  const nns = inv.chunks.map((c) => c.nn).sort((a, b) => a - b);
  // 前提 ②：合并稿的文本 = 当前译文按序拼接
  if (mergedText == null) return fail("前提不成立：合并稿与交付物都不在");
  if (nns.some((n) => inv.translated[n] == null)) return fail("前提不成立：有 chunk 没有译文");
  if (mergedText !== nns.map((n) => inv.translated[n].text).join("")) {
    return fail("前提不成立：合并稿的文本 ≠ 当前译文按序拼接（交付之后译文改过，或合并稿不是纯拼接）");
  }
  // 前提 ①：头部的 merged-sha = 当前合并稿的 sha12
  const pm = parsePmReview(text);
  if (pm.mergedSha == null) return fail("前提不成立：头部没有 merged-sha 行（不是旧写法，或已经补过锚）");
  const mergedSha = sha12(mergedText);
  if (pm.mergedSha !== mergedSha) return fail(`前提不成立：头部 merged-sha ${pm.mergedSha} ≠ 当前合并稿 ${mergedSha}（这份 pm-review 是对着旧的合并稿读的）`);
  // 改写：头部那一行去掉（两侧都空行时连带去掉一个，免得留两个连续空行）；没有合法锚的选样行补上该 chunk 当前的 sha
  const raw = text.split("\n");
  const out = [];
  const anchored = [];
  let headerRemoved = false;
  let skipBlank = false;
  let bad = null;
  raw.forEach((l, i) => {
    if (skipBlank && l.trim() === "") {
      skipBlank = false;
      return;
    }
    skipBlank = false;
    const eol = l.endsWith("\r") ? "\r" : "";
    const body = l.endsWith("\r") ? l.slice(0, -1) : l;
    if (!headerRemoved && i < HEADER_WINDOW && PM_MERGED_SHA_LINE_RE.test(body)) {
      headerRemoved = true;
      if (out.length > 0 && out.at(-1).trim() === "" && i + 1 < raw.length && raw[i + 1].trim() === "") skipBlank = true;
      return;
    }
    const m = body.match(PM_SAMPLE_LINE_RE);
    if (!m) {
      out.push(l);
      return;
    }
    if (m[3] && PM_ANCHOR_RE.test(m[3])) {
      out.push(l); // 已有合法锚：跳过
      return;
    }
    const t = inv.translated[Number(m[2])];
    if (!t) {
      if (!bad) bad = `前提不成立：选样行指向不存在的 chunk ${m[2]}`;
      out.push(l);
      return;
    }
    anchored.push(Number(m[2]));
    out.push(`${m[1]}@${t.sha}${m[4]}${eol}`);
  });
  if (bad) return fail(bad);
  const next = out.join("\n");
  return { ok: true, why: null, text: next === text ? null : next, anchored, headerRemoved };
}

// ---------- CLI（只对 /tmp 下的拷贝） ----------

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [target, flag, ...rest] = process.argv.slice(2);
  if (!target || rest.length > 0 || (flag !== undefined && flag !== "--apply")) {
    console.error("用法：node scripts/test/pm-review-anchor.mjs <工作目录的 /tmp 拷贝> [--apply]");
    process.exit(2);
  }
  let real;
  try {
    real = fs.realpathSync(target);
  } catch {
    console.error(`不是目录：${target}`);
    process.exit(2);
  }
  const tmpRoot = fs.realpathSync(os.tmpdir());
  if (real !== tmpRoot && !real.startsWith(tmpRoot + path.sep)) {
    console.error(`只对 ${tmpRoot} 下的拷贝跑（收到的是 ${real}）——真实的运行目录不迁`);
    process.exit(2);
  }
  const inv = scanWorkdir(real);
  if (inv.errors.length) {
    console.error(`工作目录异常：${inv.errors.join("；")}`);
    process.exit(2);
  }
  const pmPath = path.join(real, `pm-review-${inv.title}.md`);
  if (!fs.existsSync(pmPath)) {
    console.error(`没有 ${path.basename(pmPath)}`);
    process.exit(1);
  }
  // 当前合并稿的文本：merged-draft.md；不在（已交付、改名成交付物）时取交付物去掉元信息头——与终检同口径
  const mergedOnDisk = fs.existsSync(path.join(real, "merged-draft.md")) ? fs.readFileSync(path.join(real, "merged-draft.md"), "utf-8") : null;
  const deliverablePath = path.join(real, `translated-${inv.title}-zh.md`);
  const deliverableRaw = fs.existsSync(deliverablePath) ? fs.readFileSync(deliverablePath, "utf-8") : null;
  const mergedText = mergedOnDisk ?? (deliverableRaw != null ? stripMetaHeader(deliverableRaw) : null);
  const text = fs.readFileSync(pmPath, "utf-8");
  const r = anchorOldPmReview(text, inv, mergedText);
  if (!r.ok) {
    console.error(r.why);
    process.exit(1);
  }
  const summary = `去掉头部 merged-sha 行；给 ${r.anchored.length} 条选样行补锚（${[...new Set(r.anchored)].map((n) => String(n).padStart(2, "0")).join("、") || "无"}）`;
  if (r.text == null) {
    console.log(`没有要改的：${path.basename(pmPath)}`);
    process.exit(0);
  }
  if (flag !== "--apply") {
    console.log(`干跑（带 --apply 才写）：${path.basename(pmPath)}——${summary}`);
    process.exit(0);
  }
  const tmp = `${pmPath}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, r.text, "utf-8");
  fs.renameSync(tmp, pmPath);
  console.log(`已写 ${path.basename(pmPath)}：${summary}`);
}
