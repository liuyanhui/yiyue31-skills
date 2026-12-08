// termbase.mjs — xl-translator 术语一致性的地基模块（术语表 / 裁定台账 / 精选表解析 + 形态归一 + sha 锚 / 原子写）
//
// 依赖纪律（D1 / S1）：import 只允许 node:fs、node:path、node:crypto、node:url、./cli-guard.mjs。
// 为什么：handoff.mjs 已 import status.mjs，本模块若反向 import status / handoff / verify-mech /
// final-gate 即成环——所有 import 方只能指向本模块，方向单一。
//
// 单一事实源（D2）：parseGlossary / enVariants 自 handoff.mjs 迁入，parseLedger / parseSpecialPhrases
// 自 final-gate.mjs 迁入；原处改为再导出，调用方与测试的 import 路径不动。迁入函数对同一输入输出
// 不变；parseGlossary 只在表头识别上变（字面比对 → 结构化识别，S2）。
//
// 确定性：产物无时间戳（sha 锚是内容派生），同输入重跑字节相同（M5 同款纪律）。
// 无 CLI 入口；被 import 时零副作用。

import fs from "node:fs";
import crypto from "node:crypto";

// ---------- 小工具：sha 锚 + 原子写 ----------

// 内容派生的 12 位 sha1 锚（与 handoff / final-gate / status 的 sha12 同算法）——产物靠它锚定源内容，不用时间戳
export function sha12(s) {
  return crypto.createHash("sha1").update(s, "utf-8").digest("hex").slice(0, 12);
}

// 原子写：先写 <file>.tmp 再 rename 覆盖——任一中断时刻目标文件要么旧内容要么新内容，不产生撕裂件。
// 与 status.mjs 的 writeAtomic 同义但各自自带：本模块不得 import status.mjs（D1）。
// 写失败时清掉半截 .tmp 再抛：产物目录里不留易被误认成品的残件。
export function writeAtomic(file, data) {
  const tmp = `${file}.tmp`;
  try {
    fs.writeFileSync(tmp, data, "utf-8");
  } catch (e) {
    try { fs.rmSync(tmp, { force: true }); } catch { /* 清理 best-effort，不遮蔽原始错误 */ }
    throw e;
  }
  fs.renameSync(tmp, file);
}

// ---------- glossary 解析（表格式 `| English | Translation | Context |`；S2） ----------

// 表格行（以 `|` 开头）的首列去空白；非表格行返回 null
function firstCell(line) {
  return line.startsWith("|") ? line.split("|")[1].trim() : null;
}

// 分隔行：首列去空白后只含 `-` 与 `:`（`|---|`、`| :---: |`）
const SEPARATOR_RE = /^[-:]+$/;
// 无分隔行时，第一表格行的首列字面命中即视为表头
const HEADER_WORD_RE = /english|term|英文|术语/i;

// 表头识别走结构而非字面：字面比对会把表头解析成幻影条目 `English :: Translation` 并带进投影。
//   有分隔行：第一条分隔行及其之上的表格行全是表头；
//   无分隔行：仅第一表格行按首列字面判，其余照常。
// 其余现行为保留：[KEEP] 条目跳过（归 keep-list 硬判）；第二列按 `/` 拆主译名与别名；首列或次列为空的行跳过。
export function parseGlossary(text) {
  const lines = String(text ?? "").split(/\r?\n/);
  const rows = lines.flatMap((line, i) => {
    const cell = firstCell(line);
    return cell === null ? [] : [{ i, cell }];
  });
  let headerEnd = -1; // ≤ 此下标的行不入条目（表头之上的非表格行本就不成条目，一并跳过无差别）
  const sep = rows.find((r) => SEPARATOR_RE.test(r.cell));
  if (sep) headerEnd = sep.i;
  else if (rows.length && HEADER_WORD_RE.test(rows[0].cell)) headerEnd = rows[0].i;

  const out = [];
  for (const line of lines.slice(headerEnd + 1)) {
    const m = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/);
    if (!m || m[1].startsWith("-")) continue; // 非表格行 / 数据区内再出现的分隔行（多表并列）
    const en = m[1].trim();
    const zhRaw = m[2].trim();
    if (!en || !zhRaw || /^\[KEEP\]$/i.test(zhRaw)) continue; // [KEEP] 归 keep-list 硬判
    const parts = zhRaw.split("/").map((s) => s.trim()).filter(Boolean);
    out.push({ en, zh: parts[0], aliases: parts.slice(1) });
  }
  return out;
}

// ---------- 形态归一 ----------

// 大小写/单复数归一变体（R8-b）：term / term+s / term+es / 末尾 y→ies（全部小写——供原文扫描的词边界匹配）
export function enVariants(en) {
  const t = en.toLowerCase();
  const vs = new Set([t]);
  if (/y$/.test(t)) vs.add(t.slice(0, -1) + "ies");
  else if (/(?:[sxz]|ch|sh)$/.test(t)) vs.add(t + "es");
  else vs.add(t + "s");
  return [...vs];
}

// 大小写保持的表面形态变体（S10：keep-list 条目在译文正文是否保留）：term 本身、复数形（词尾 y → ies；
// s/x/z/ch/sh 结尾加 es；其余加 s）、单数形（小写 s 结尾且前一字符不是 s/i/u 时去 s）。去重。
// 为什么不归一小写：keep-list 条目（如 `IDs`）与译文比的是原样大小写形态。
export function surfaceVariants(term) {
  const t = String(term ?? "");
  const vs = new Set([t]);
  if (/y$/i.test(t)) vs.add(t.slice(0, -1) + "ies");
  else if (/(?:[sxz]|ch|sh)$/i.test(t)) vs.add(t + "es");
  else vs.add(t + "s");
  // 单数形：长度 ≥ 2 保证去 s 后非空（空串变体会匹配一切）
  if (t.length >= 2 && t.endsWith("s") && !/[siu]/i.test(t[t.length - 2])) vs.add(t.slice(0, -1));
  return [...vs];
}

// 括注归一键（S9 括注重复判定）：小写后，以 s 结尾、前一字符不是 s/i/u、长度 >3 时去词尾 s——
// 让 «agent» 与 «Agents» 同判（D6）。长度门槛挡住 bus / gas 这类本身以 s 结尾的短词。
export function annoKey(s) {
  const t = String(s ?? "").toLowerCase();
  if (t.length > 3 && t.endsWith("s") && !/[siu]/.test(t[t.length - 2])) return t.slice(0, -1);
  return t;
}

// ---------- 结构化解析（M1c 冻结契约；自 final-gate.mjs 迁入，原处再导出） ----------

// 裁定台账行 `- «english» → 保留|删除`（→ 与 -> 均认）；keep / drop 是集合——相同的行被折叠
export function parseLedger(text) {
  const keep = new Set();
  const drop = new Set();
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^-\s*«(.+?)»\s*(?:→|->)\s*(保留|删除)/);
    if (m) (m[2] === "保留" ? keep : drop).add(m[1].trim());
  }
  return { keep, drop };
}

// 精选表 `<英文原句> :: <既定中文>`（# 注释 / 空行忽略——R23 M1b 冻结）
export function parseSpecialPhrases(text) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("::");
    if (i > 0) out.push({ en: t.slice(0, i).trim(), zh: t.slice(i + 2).trim() });
  }
  return out;
}
