// status.test.mjs — status.mjs 单元测试（node --test，文件内默认串行，低内存纪律）
//
// 覆盖（HANDOFF §6 完成判据逐项）：
//   - 物化视图非事实源：删掉 status.md 仍推导重建全部状态
//   - 双段契约（R13）：人话 + 动作指令两段；探针与真单元在派发清单中同构不可分辨（R25）
//   - stale 半块级分类：译文 sha 变化 → 半块全 4 维 stale；a 修复不级联 b；N+1 handoff 失效；re-keying 全局作废（R1）
//   - 动词响应：继续/进度/停止（封存+解封）/重翻（章↔chunk 披露 R5）/样张（R16）/重新翻译（R18-③）
//   - PENDING-USER 菜单（R2）+ 菜单②手修路径文案（G7：自动补空格、永不自动重翻）
//   - 计数器三条款（G6）+ 机械打回 ≤2 / 累计升级 ≥2 转挂起（R4）
//   - 会话预算干净退出点（R14）；progress.json 不再写出（status.md 吸收）
//   - S3①②⑤ 守卫批：RAM 守卫正反 / 水位退出（含缺省 WARN）/ dispatchEventsBatch 合并原子追加
//     / writeAtomic 目录 fsync / symlink 调用防呆 / 预算收尾 session-end（GR1-GR6）
//   - TC-B-04（S20）回传聚合与投影变更提示（TB7-）：scanWorkdir 多读回传件 / 术语表 / 登记表 / 落盘投影；
//     五类回传 ⚠ 与投影三条（含阶段回 verify、residue 优先）；指纹含术语表 sha 与回传摘要（D16）；retranslate / restart 清回传件（D20）
//   - TC-E-04（S34）括注重复不判界面标签（TE3-S）：同 chunk / 跨 chunk 两条路径上标签段上的括注不进判定；"每一处""至少一处"
//     与粗体整句照判的钉子（TE3-S3 / S4）
//   - TC-E-05（S35）重评线退役、已交付不出对账 WARN（TE4-）：91 次派发不出声、counters 不再有 dispatchTotal；交付物在场时
//     mtime 晚于末事件也不出对账 WARN；未交付照出与其余计数器的钉子（TE4-3 / 4）
//     TC-F-02（S41，2026-12-31）：交付物与双语版在场直接判路径，标题含正则元字符时照常判（TF2-1 / TF2-2，改前红）
//     TC-G-03（S47，2027-01-02）：守卫的早退出口也走收尾尾巴——mtime 对账 WARN 与人话自检在渲染之前（TG3-1 改前红 / TG3-2 反例与不变量）
//     TC-G-01（S45，2027-01-02）：冻结窗补审轮按"新单元"记——同一轮原样重派不记轮、人话写明、2/2 时放行（TG1-1 至 TG1-6，含 wsp 事件流节选）
//
// 夹具程序化生成：segment.run 真跑出 chunks+manifest（min/max 调小造多 chunk 小文档），
// 再手工补 translated/adjudication/reviews/verify-results/events 模拟各阶段。
//
// 运行：node --test scripts/test/unit/status.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { run as segRun } from "../../segment/segment.mjs";
import {
  run,
  verb,
  scanWorkdir,
  deriveState,
  buildQueue,
  sectionSlices,
  parseReportHead,
  nnKey,
  chapterMap,
  deriveCounters,
  appendEvents,
  readEvents,
  suspendTxn,
  plainLines,
  plainSelfCheck,
  fingerprint,
  dispatchEventsBatch,
  lastFreezeBatch,
  newFreezeUnits,
  availableRamMb,
  ctxPctFromEnv,
  parseGuardEnv,
} from "../../status.mjs";
import { symlinkCliGuard } from "../../cli-guard.mjs";
import { runMerge } from "../../merge.mjs";
import { runGate } from "../../final-gate.mjs";
import { renderProjection } from "../../handoff.mjs";
import { projectionBody } from "../../termbase.mjs";

// S3① 测试环境钉死（availableRamMb 注入点，优先级最高）：真实系统读数随机器波动（本机
// 1.87GB 低内存机），不进断言路径——in-process dispatch 用例（CS/S2③/GR3 等）守卫须恒放行。
// 子进程用例显式传 env 覆盖（GR1 正反例）。
// E1+Q2（S3b）：无条件赋值（原 ??= 会被外层 shell 残留的低值放行→in-process 用例假红/
// 假绿）+ 顶部剥 GUARD_CTX_PCT（外层残留 <20 会让一切 in-process dispatch 整体假红）+
// 自证行（钉不牢即文件级失败，不静默通过）。
process.env.GUARD_RAM_MB = "99999";
delete process.env.GUARD_CTX_PCT;
assert.equal(process.env.GUARD_RAM_MB, "99999", "守卫 env 钉死自证：GUARD_RAM_MB");
assert.equal(process.env.GUARD_CTX_PCT, undefined, "守卫 env 钉死自证：GUARD_CTX_PCT 已剥");

const DIMS = ["accuracy", "translationese", "ai-tone", "readability"];
const SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "status.mjs");

// ---------- 夹具 ----------

function doc(nParas) {
  const paras = [];
  for (let i = 0; i < nParas; i++) paras.push(`## Sec ${i}\n\nPara ${i} lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor.`);
  return paras.join("\n\n") + "\n";
}

// 造一个已分段的工作目录（3 chunk，带 H2 章结构）
function makeWorkdir(nChunks = 3) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "st-"));
  const nParas = nChunks * 6;
  const orig = path.join(dir, "original-testdoc.md");
  fs.writeFileSync(orig, doc(nParas), "utf-8");
  const r = segRun(orig, dir, { minKB: 0.5, maxKB: 1, quiet: true });
  assert.equal(r.exitCode, 0, "夹具分段失败");
  return dir;
}

const nn2 = (n) => String(n).padStart(2, "0");

// 把 chunk nn 推进到审校前（译文 + 裁定 + 机械校验通过）。译文带 3 个 H2 节（S2① 节级夹具）
function pushThroughVerify(dir, n, textOverride) {
  const tdir = path.join(dir, "translated-chunks");
  fs.mkdirSync(tdir, { recursive: true });
  const text = textOverride ?? `## 一\n\n第 ${n} 块段一：术语 alpha 保留。\n\n## 二\n\n段二：数字 42 与单位 3km 保持。\n\n## 三\n\n段三：结尾。`;
  const tp = path.join(tdir, `translated-chunk-${nn2(n)}.md`);
  fs.writeFileSync(tp, text, "utf-8");
  fs.mkdirSync(path.join(dir, "adjudications"), { recursive: true });
  // 台账行按 chunk 区分（S9 夹具随规则更新，TC-A-06）：同一括注在多个 chunk 各保留一次 = 跨 chunk 重复保留，
  // 违规方会被派生回 adjudicate——夹具的本意只是"已裁定"，不该撞上这条规则
  fs.writeFileSync(path.join(dir, "adjudications", `adjudication-chunk-${nn2(n)}.md`), `# 台账 ${n}\n- «alpha-${n}» → 保留\n`, "utf-8");
  const vr = path.join(dir, "verify-results.json");
  let cur;
  try {
    cur = JSON.parse(fs.readFileSync(vr, "utf-8"));
  } catch {
    cur = { results: [] };
  }
  cur.results = (cur.results ?? []).filter((x) => x.nn !== n);
  cur.results.push({ nn: n, passed: true, translationSha: sha12Of(tp) });
  fs.writeFileSync(vr, JSON.stringify(cur), "utf-8");
}

function sha12Of(p) {
  return crypto.createHash("sha1").update(fs.readFileSync(p, "utf-8"), "utf-8").digest("hex").slice(0, 12);
}

// 为 chunk nn 写齐 4 维整 chunk 首审报告（头三行 + 逐节 sha 表，fresh）或指定失配节
function writeReviews(dir, n, breakSections = []) {
  const rdir = path.join(dir, "reviews");
  fs.mkdirSync(rdir, { recursive: true });
  const secs = sectionSlices(fs.readFileSync(path.join(dir, "translated-chunks", `translated-chunk-${nn2(n)}.md`), "utf-8"));
  for (const dim of DIMS) {
    const L = [`sha: ${sha12Of(path.join(dir, "translated-chunks", `translated-chunk-${nn2(n)}.md`))}`, "model: test", "time: 2026-10-16T00:00:00Z"];
    for (const s of secs) L.push(`sec: ${s.id} ${breakSections.includes(s.id) ? "000000000000" : s.sha} ${s.title}`);
    L.push(`结论：${dim} 审校通过。观察 ${n}-${dim}。`);
    fs.writeFileSync(path.join(rdir, `review-${dim}-chunk-${nn2(n)}.md`), L.join("\n") + "\n", "utf-8");
  }
}

// ---------- 基础 ----------

test("sectionSlices（S2①）：切片拼接恒等原文；preamble/无标题单节；fence 内标题不切节", () => {
  const text = "# 标题一\n\n正文一。\n\n## 标题二\n\n正文二。\n\n### 标题三\n\n正文三。\n";
  const secs = sectionSlices(text);
  assert.equal(secs.map((s) => s.text).join(""), text, "切片拼接恒等原文");
  assert.deepEqual(secs.map((s) => s.title), ["标题一", "标题二", "标题三"]);
  assert.deepEqual(secs.map((s, i) => s.id).slice(-1), [`s${secs.length}`]);
  // preamble：首标题前内容自成一级
  const pre = sectionSlices("前言段。\n\n## 甲\n\n正文。\n");
  assert.equal(pre[0].title, "preamble");
  assert.equal(pre.length, 2);
  // 无标题全文 = 单节（root）
  assert.equal(sectionSlices("只有一段。\n\n再一段。\n").length, 1);
  // fence 感知：围栏内 # 行不是标题（segment 同款状态机）
  const fenced = sectionSlices("## 甲\n\n```text\n## 围栏内假标题\n```\n\n正文。\n");
  assert.equal(fenced.length, 1, "围栏内标题不得切节");
});

test("parseReportHead（S2② 头三行机械校验）：sha/model/time + sec 表解析与缺行检出", () => {
  const ok = parseReportHead("sha: abc123def456\nmodel: test-model\ntime: 2026-10-16T01:02:03Z\nsec: s1 aaaaaaaaaaaa 引言\nsec: s2 bbbbbbbbbbbb 安装\n结论……\n");
  assert.equal(ok.sha, "abc123def456");
  assert.equal(ok.model, "test-model");
  assert.equal(ok.time, "2026-10-16T01:02:03Z");
  assert.deepEqual(ok.secs, { s1: "aaaaaaaaaaaa", s2: "bbbbbbbbbbbb" });
  assert.deepEqual(ok.malformed, []);
  // delta 单节报告：只写头三行（sha 即该节 sha）
  const delta = parseReportHead("sha: cccccc\ntime: x\n");
  assert.equal(delta.sha, null, "sha 须 12 位 hex");
  assert.deepEqual(delta.malformed.sort(), ["缺 model: 行", "缺 sha: 行"], "缺行逐项检出");
});

test("nnKey：数值排序禁字典序（R29）", () => {
  assert.ok(nnKey("chunk-02-x.md") < nnKey("chunk-10-y.md"));
});

test("冷启动：双段契约 + 首个动作 = 翻译；progress.json 不再写出", () => {
  const dir = makeWorkdir();
  try {
    const r = run(dir, {});
    assert.equal(r.exitCode, 0);
    const md = fs.readFileSync(path.join(dir, "status.md"), "utf-8");
    assert.ok(md.includes("## 人话"), "缺人话段");
    assert.ok(md.includes("## 动作指令"), "缺动作指令段");
    assert.ok(/step: translate/.test(md), "首个动作应为翻译");
    assert.ok(md.includes("继续翻译 testdoc"), "缺下次口令");
    assert.ok(!fs.existsSync(path.join(dir, "progress.json")), "progress.json 必须不存在");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- 物化视图非事实源（HANDOFF §6 第 1 判据） ----------

test("删掉 status.md 仍推导重建全部状态（物化视图证明）", () => {
  const dir = makeWorkdir();
  try {
    run(dir, {});
    pushThroughVerify(dir, 1);
    writeReviews(dir, 1, ["s2"]); // 节 s2 报告表失配 → 未完成
    fs.rmSync(path.join(dir, "status.md"), { force: true });
    const r = run(dir, {});
    assert.equal(r.exitCode, 0);
    const md = fs.readFileSync(path.join(dir, "status.md"), "utf-8");
    assert.ok(/重审中|审校中/.test(md), "状态应重建为审校/重审阶段");
    assert.equal(r.state.chunks[0].reviewDone, DIMS.length * 2, "4 维 × 未变 2 节 fresh（s2 失配）");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- R25：统一物化 + 探针不可分辨 ----------

test("审校队列统一物化：探针与真单元同构混排，工作区无真假映射", () => {
  const dir = makeWorkdir();
  const truthFile = path.join(dir, "..", `truth-${Date.now()}.json`);
  try {
    pushThroughVerify(dir, 1);
    fs.writeFileSync(truthFile, JSON.stringify([
      { dim: "accuracy", text: "探针样本内容（含植入缺陷）" },
      { dim: "readability", text: "探针样本内容二" },
    ]), "utf-8");
    const r = run(dir, { probeTruth: truthFile, verb: "dispatch" }); // C3：物化需 dispatch 动词
    // 真单元 4（整 chunk × 4 维首审，S2①）+ 探针 2
    assert.equal(r.queue.q.length, 4 + 2, "4 整 chunk 首审单元 + 2 探针");
    const staging = fs.readdirSync(path.join(dir, "staging"));
    assert.equal(staging.length, 6, "staging 全量物化");
    for (const f of staging) assert.match(f, /^review-[\w-]+-unit-\d{3}\.md$/, "同构命名");
    // M1c 延伸：探针真实样本文本须落 staging（占位符退场——审校者读到的是真缺陷样本）
    const stagedAll = staging.map((f) => fs.readFileSync(path.join(dir, "staging", f), "utf-8"));
    assert.ok(stagedAll.some((s) => s === "探针样本内容（含植入缺陷）"), "探针文本一已物化");
    assert.ok(stagedAll.some((s) => s === "探针样本内容二"), "探针文本二已物化");
    assert.ok(!stagedAll.some((s) => s.includes("__PROBE_BODY__")), "占位符不得再出现");
    const md = fs.readFileSync(path.join(dir, "status.md"), "utf-8");
    assert.ok(!/probe/.test(md), "status.md 不得出现 probe 字样（不可分辨）");
    assert.ok(!fs.existsSync(path.join(dir, "probes")), "工作区无 probes/ 目录");
    assert.ok(!staging.some((f) => f.includes("probe")), "暂存名不含 probe 标记");
    // 派发清单输出名 = 新命名（整 chunk 无半块后缀）
    assert.ok(r.queue.dispatch.every((d) => /reviews\/review-[\w-]+-chunk-\d+(-s\d+)?\.md$/.test(d.output)));
  } finally {
    fs.rmSync(truthFile, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- stale 半块级分类（R1） ----------

test("译文变更 → 仅变化节（s2）4 维 stale、未变节豁免不级联、N+1 handoff 失效（S2①）", () => {
  const dir = makeWorkdir();
  try {
    pushThroughVerify(dir, 1);
    pushThroughVerify(dir, 2);
    writeReviews(dir, 1);
    writeReviews(dir, 2);
    // 只改第 2 节内容（节内段落追加），随后机械校验已按新 sha 重过（模拟修复后重验）
    const tp = path.join(dir, "translated-chunks", "translated-chunk-01.md");
    const old = fs.readFileSync(tp, "utf-8");
    const neu = old.replace("段二：数字 42", "段二：数字 42（修复补充说明）");
    assert.notEqual(neu, old, "夹具应实际改动节 2");
    fs.writeFileSync(tp, neu, "utf-8");
    const vr = JSON.parse(fs.readFileSync(path.join(dir, "verify-results.json"), "utf-8"));
    vr.results.find((x) => x.nn === 1).translationSha = sha12Of(tp);
    fs.writeFileSync(path.join(dir, "verify-results.json"), JSON.stringify(vr), "utf-8");

    const r = run(dir, {});
    const c1 = r.state.chunks[0];
    assert.equal(c1.stage, "re-review", "译文 sha 变化应进重审");
    // S2①：stale 精确到节——s2 四维全 stale；s1/s3 未变不级联
    assert.deepEqual(Object.keys(c1.staleSections), ["s2"], "仅节 s2 stale");
    assert.deepEqual(c1.staleSections.s2.sort(), [...DIMS].sort(), "s2 节 4 维全 stale");
    assert.equal(c1.reviewDone, DIMS.length * 2, "未变节 s1/s3 各维仍 fresh（4 维 × 2 节）");
    assert.ok(r.state.handoffStale.includes(2), "N+1（chunk 2）handoff 失效标记");
    // 队列（S2②）：4 维 × 变化节 s2 = delta 单节单元（变化节 × 4 维差集）
    assert.equal(r.queue.q.length, 4);
    assert.ok(r.queue.q.every((u) => u.sec === "s2" && u.kind === "real" && u.nn === 1), "delta 单元 = 变化节 s2");
    // 节 sha 可从 state 直接取（供派发指令随附）
    assert.equal(c1.sections.length, 3);
    for (const s of c1.sections) assert.match(s.sha, /^[0-9a-f]{12}$/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2② delta 全链路：队列=变化节×4 维；staging 物化节文本；dispatch 事件携 c4 detail；delta 报告落位 → fresh → done", () => {
  const dir = makeWorkdir();
  try {
    pushThroughVerify(dir, 1);
    pushThroughVerify(dir, 2);
    writeReviews(dir, 1);
    writeReviews(dir, 2);
    // 改节 2 + 机械校验重过
    const tp = path.join(dir, "translated-chunks", "translated-chunk-01.md");
    const neu = fs.readFileSync(tp, "utf-8").replace("段二：数字 42", "段二：数字 42（修复表述）");
    fs.writeFileSync(tp, neu, "utf-8");
    const vr = JSON.parse(fs.readFileSync(path.join(dir, "verify-results.json"), "utf-8"));
    vr.results.find((x) => x.nn === 1).translationSha = sha12Of(tp);
    fs.writeFileSync(path.join(dir, "verify-results.json"), JSON.stringify(vr), "utf-8");

    // 派发（C3 dispatch 动词）→ delta 单元物化
    const r = run(dir, { verb: "dispatch" });
    assert.equal(r.queue.q.length, 4, "变化节 s2 × 4 维");
    const staging = fs.readdirSync(path.join(dir, "staging"));
    assert.equal(staging.length, 4);
    const secs = sectionSlices(neu);
    const s2 = secs.find((s) => s.id === "s2");
    const bodies = staging.map((f) => fs.readFileSync(path.join(dir, "staging", f), "utf-8"));
    assert.ok(bodies.every((b) => b === s2.text), "staging 物化 = 节 s2 文本（被审单元恰为该节）");
    // 派发清单 c4 行（机械可验三件 + grep 提示）
    for (const d of r.queue.dispatch) {
      assert.equal(d.c4.lines, s2.text.split("\n").length, "c4 行数自内容派生");
      assert.equal(d.c4.secs.length, 1);
      assert.equal(d.c4.secs[0].sha, s2.sha, "c4 节 sha = 当前节 sha");
      assert.match(d.output, /reviews\/review-[\w-]+-chunk-01-s2\.md$/, "输出名 = delta 单节报告位");
    }
    const md = fs.readFileSync(path.join(dir, "status.md"), "utf-8");
    assert.ok(md.includes("c4: 共") && md.includes('grep -n "^#"'), "status.md 派发清单渲染 c4 行");
    // dispatch 事件携带 c4 detail（final-gate 抽核对象）
    const dispatches = scanWorkdir(dir).events.filter((e) => e.ev === "dispatch");
    assert.equal(dispatches.length, 4);
    for (const e of dispatches) {
      assert.equal(e.sec, "s2");
      const c4 = JSON.parse(e.detail);
      assert.equal(c4.sha, s2.sha, "事件 detail 与物化内容同源");
      assert.deepEqual(c4.range, [s2.title, s2.title]);
    }
    // 审校者按 delta 契约回报告（头三行，sha=节 sha）→ 该节 fresh → chunk done
    for (const dim of DIMS) {
      fs.writeFileSync(
        path.join(dir, "reviews", `review-${dim}-chunk-01-s2.md`),
        `sha: ${s2.sha}\nmodel: test\ntime: 2026-10-16T00:00:00Z\n结论：${dim} delta 补审通过（01-s2-${dim} 专属观察行）。\n`,
        "utf-8"
      );
    }
    const r2 = run(dir, {});
    assert.equal(r2.state.chunks[0].stage, "done", "delta 报告落位 → s2 fresh（whole 报告仍证 s1/s3）→ done");
    assert.equal(r2.state.chunks[0].reviewDone, DIMS.length * secs.length);
    assert.equal(r2.queue.q.length, 0, "无残余队列");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("re-keying：原文变更 → 重分段动作 + 全局作废语义", () => {
  const dir = makeWorkdir();
  try {
    fs.appendFileSync(path.join(dir, "original-testdoc.md"), "\n## New Sec\n\n新增内容触发原文 sha 变化。\n");
    const r = run(dir, {});
    assert.ok(r.state.needsResegment, "应检出原文变更");
    assert.equal(r.queue.action.step, "resegment");
    assert.ok(r.statusText.includes("重分段"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- 动词（HANDOFF §6 判据） ----------

test("停止=封存（两出口文案）；继续=解封续跑（R18-③）", () => {
  const dir = makeWorkdir();
  try {
    let r = verb(dir, "stop");
    assert.equal(r.exitCode, 0);
    assert.ok(fs.readFileSync(path.join(dir, "pending.md"), "utf-8").includes("type: sealed"));
    r = run(dir, {});
    assert.ok(r.statusText.includes("重新翻译"), "封存态须写明两出口");
    assert.equal(r.queue.q.length, 0, "封存不派发");
    r = verb(dir, "continue");
    assert.ok(!fs.existsSync(path.join(dir, "pending.md"), ), "解封应删旗标");
    r = run(dir, {});
    assert.ok(/step: translate/.test(r.statusText), "解封后续跑");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("重翻第 N 章：章↔chunk 披露 + 作废该章成果（R5）", () => {
  const dir = makeWorkdir();
  try {
    pushThroughVerify(dir, 1);
    pushThroughVerify(dir, 2);
    const r = verb(dir, "retranslate", { chapter: 1 });
    assert.equal(r.exitCode, 0);
    assert.ok(r.disclosure.includes("chunk"), "须披露章↔chunk 映射");
    assert.ok(!fs.existsSync(path.join(dir, "translated-chunks", "translated-chunk-01.md")), "第 1 章成果作废");
    assert.ok(fs.existsSync(path.join(dir, "translated-chunks", "translated-chunk-02.md")), "他章保留");
    const inv = scanWorkdir(dir);
    assert.ok(inv.events.some((e) => e.ev === "invalidate" && e.nn === 1));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("样张（R16）：披露首 chunk + 等确认文案；重新翻译（R18-③）：清产物保原文", () => {
  const dir = makeWorkdir();
  try {
    let r = verb(dir, "sample", { chapter: 1 });
    assert.equal(r.exitCode, 0);
    assert.ok(r.disclosure.includes("样张") && r.disclosure.includes("确认"));
    r = verb(dir, "restart");
    assert.equal(r.exitCode, 0);
    assert.ok(fs.existsSync(path.join(dir, "original-testdoc.md")), "原文保留");
    assert.ok(!fs.existsSync(path.join(dir, "manifest.md")), "分段作废");
    assert.ok(!fs.existsSync(path.join(dir, "chunks")), "chunks 清空");
    assert.ok(fs.existsSync(path.join(dir, "events.jsonl")), "事件流水保留（restart 记录）");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- PENDING-USER 菜单（R2）+ 菜单②（G7） ----------

test("PENDING-USER：三选项菜单 + 菜单②文案（自动补空格、永不自动重翻）", () => {
  const dir = makeWorkdir();
  try {
    fs.writeFileSync(path.join(dir, "pending.md"), "type: pending-user\n原因：限流挂起\n", "utf-8");
    const r = run(dir, {});
    assert.ok(r.statusText.includes("①") && r.statusText.includes("②") && r.statusText.includes("③"), "三选项");
    assert.ok(r.statusText.includes("自动补空格"), "G7 间距条款");
    assert.ok(r.statusText.includes("永不自动重翻"), "G7 手修保护");
    assert.equal(r.queue.q.length, 0, "挂起不派发");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- 计数器（G6/R4）与自动转挂起 ----------

test("deriveCounters：升级后清零语义（verify-pass 重置打回）、session-end 重置预算窗", () => {
  const ev = [
    { ev: "reject", nn: 1 }, { ev: "reject", nn: 1 },
    { ev: "escalate", nn: 1 },
    { ev: "verify-pass", nn: 1 },          // 打回清零（升级后该 chunk 计数器清零——G6 条款 1）
    { ev: "reject", nn: 1 },               // 1 次，未超限
    { ev: "dispatch", nn: 2 }, { ev: "dispatch", nn: 2 },
    { ev: "session-end" },                 // 预算窗重置
    { ev: "dispatch", nn: 3 },
  ];
  const c = deriveCounters(ev);
  assert.equal(c.mechanicalRejects[1], 1);
  assert.equal(c.escalations[1], 1, "累计升级跨轮不重置");
  assert.equal(c.dispatchedSinceSessionEnd, 1);
});

test("机械打回 >2 / 累计升级 ≥2 → 自动转挂起（G6/R4）", () => {
  const dir = makeWorkdir();
  try {
    appendEvents(dir, [{ ev: "reject", nn: 1 }, { ev: "reject", nn: 1 }, { ev: "reject", nn: 1 }]);
    let r = run(dir, {});
    assert.ok(fs.existsSync(path.join(dir, "pending.md")), "第 3 次打回应自动挂起");
    assert.ok(fs.readFileSync(path.join(dir, "pending.md"), "utf-8").includes("pending-user"));
    assert.ok(scanWorkdir(dir).events.some((e) => e.ev === "suspend"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  const dir2 = makeWorkdir();
  try {
    appendEvents(dir2, [{ ev: "escalate", nn: 2 }, { ev: "verify-pass", nn: 2 }, { ev: "escalate", nn: 2 }]);
    run(dir2, {});
    assert.ok(fs.existsSync(path.join(dir2, "pending.md")), "累计升级 ≥2 应自动挂起（不随清零重置）");
  } finally {
    fs.rmSync(dir2, { recursive: true, force: true });
  }
});

// ---------- 会话预算（R14） ----------

test("预算到点 = 干净退出点：不物化不派发 + 下次口令", () => {
  const dir = makeWorkdir();
  try {
    pushThroughVerify(dir, 1);
    appendEvents(dir, [{ ev: "dispatch", nn: 9 }, { ev: "dispatch", nn: 9 }]);
    const r = run(dir, { budget: 2 });
    assert.equal(r.queue.dispatch.length, 0, "预算到点不得派发");
    assert.ok(!fs.existsSync(path.join(dir, "staging")) || fs.readdirSync(path.join(dir, "staging")).length === 0, "无暂存");
    assert.ok(r.statusText.includes("干净退出点"), "首屏提示");
    assert.ok(r.statusText.includes("继续翻译"), "下次口令");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- 章映射与全局阶段 ----------

test("chapterMap：H2 章结构解析；全局阶段推进", () => {
  const dir = makeWorkdir();
  try {
    const map = chapterMap(scanWorkdir(dir));
    assert.ok(map.length >= 3, "每 H2 一章");
    assert.ok(map[0].chunks.length >= 1);
    // 全部 done → ready-merge
    for (const c of scanWorkdir(dir).chunks) {
      pushThroughVerify(dir, c.nn);
      writeReviews(dir, c.nn);
    }
    const r = run(dir, {});
    assert.equal(r.state.global, "ready-merge");
    assert.equal(r.queue.action.step, "merge");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- 双语派生视图三态（C3，Phase 1） ----------

test("双语版三态：未生成 / 已生成（基于当前交付物）/ 已过期（重说动词再生成）", () => {
  const dir = makeWorkdir(1);
  try {
    const dv = path.join(dir, "translated-testdoc-zh.md");
    fs.writeFileSync(dv, "> **原文**：T\n\n---\n\n正文。\n", "utf-8");
    let r = run(dir, {});
    assert.equal(r.state.global, "delivered");
    assert.ok(r.statusText.includes("双语版：未生成"), "未生成态提示动词");
    // 生成后：头部源交付物 sha === 当前交付物 → fresh
    fs.writeFileSync(
      path.join(dir, "translated-testdoc-bilingual.md"),
      `> **双语版**：只读派生视图——源交付物 sha1（前 12）：${sha12Of(dv)}；重说可再生成\n\n---\n\n正文。\n`,
      "utf-8"
    );
    r = run(dir, {});
    assert.ok(r.statusText.includes("双语版：已生成"), r.statusText);
    // 交付物更新 → 头部锚过期（restart / 术语统一再 PASS / re-keying 三路径的静默滞留即此态）
    fs.writeFileSync(dv, "> **原文**：T\n\n---\n\n正文（更新）。\n", "utf-8");
    r = run(dir, {});
    assert.ok(r.statusText.includes("双语版：已过期"), r.statusText);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- CLI 冒烟（守卫真实性：Windows pathname 坑曾使 M1b CLI 静默空转、退出码 0） ----------

test("CLI：真实执行（status.md 落盘 + stdout 输出），非静默空转", () => {
  const dir = makeWorkdir();
  try {
    const r = spawnSync(process.execPath, [SCRIPT, dir], { encoding: "utf-8" });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.ok(r.stdout.includes("status —"), "CLI 应输出 status.md 内容");
    assert.ok(fs.existsSync(path.join(dir, "status.md")), "status.md 由 CLI 落盘");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- S2① 机械验收：3 节文档改节 2 → --json 仅节 2 stale ----------

test("S2① 验收：3 节文档改节 2 → status.mjs --json 仅节 s2 stale（未变节豁免）", () => {
  const dir = makeWorkdir(1);
  try {
    pushThroughVerify(dir, 1); // 默认译文 = 3 个 H2 节
    writeReviews(dir, 1); // 4 维首审报告全 fresh
    let r = run(dir, {});
    assert.equal(r.state.chunks[0].stage, "done", "前置：全 fresh 应 done");
    // 改节 2（节内追加），机械校验按新 sha 重过（模拟修复后重验）
    const tp = path.join(dir, "translated-chunks", "translated-chunk-01.md");
    const neu = fs.readFileSync(tp, "utf-8").replace("段二：数字 42", "段二：数字 42 修复后表述");
    fs.writeFileSync(tp, neu, "utf-8");
    const vr = JSON.parse(fs.readFileSync(path.join(dir, "verify-results.json"), "utf-8"));
    vr.results.find((x) => x.nn === 1).translationSha = sha12Of(tp);
    fs.writeFileSync(path.join(dir, "verify-results.json"), JSON.stringify(vr), "utf-8");
    // 验收口径：CLI --json 原始输出（非进程内调用）
    const cli = spawnSync(process.execPath, [SCRIPT, dir, "--json"], { encoding: "utf-8" });
    assert.equal(cli.status, 0, cli.stdout + cli.stderr);
    const j = JSON.parse(cli.stdout);
    const c = j.state.chunks[0];
    assert.equal(c.stage, "re-review");
    assert.deepEqual(Object.keys(c.staleSections), ["s2"], "仅节 s2 stale");
    assert.deepEqual(c.staleSections.s2.sort(), [...DIMS].sort(), "s2 × 4 维");
    assert.equal(j.queue, 4, "重审派发 4 维（① 整 chunk 单元）");
    // 未变节 sha 不变（豁免的机械基础：节表与报告 sec 表仍逐节相等）
    const fresh2 = run(dir, {});
    assert.equal(fresh2.state.chunks[0].reviewDone, 8, "s1/s3 × 4 维仍 fresh");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- S2③ 内容冻结窗 + 双计数器 ----------

// 冻结窗夹具：全 chunk done + 统稿完成（consistency 落盘）+ 冷读产物在 → global=cold-read（窗开启）
function pushToFreeze(dir) {
  for (const c of scanWorkdir(dir).chunks) {
    pushThroughVerify(dir, c.nn);
    writeReviews(dir, c.nn);
  }
  fs.writeFileSync(path.join(dir, "merged-draft.md"), "# merged\n", "utf-8");
  writeChecklist(dir);
  fs.writeFileSync(path.join(dir, "cold-read-testdoc.md"), "# 冷读台账\n", "utf-8");
}

// 冻结窗内"用户点名修复"：改节 2 + 机械校验按新 sha 重过（同 stale 夹具手法）
function freezeFix(dir) {
  const tp = path.join(dir, "translated-chunks", "translated-chunk-01.md");
  fs.writeFileSync(tp, fs.readFileSync(tp, "utf-8").replace("段二：数字 42", "段二：数字 42（点名修复）"), "utf-8");
  const vr = JSON.parse(fs.readFileSync(path.join(dir, "verify-results.json"), "utf-8"));
  vr.results.find((x) => x.nn === 1).translationSha = sha12Of(tp);
  fs.writeFileSync(path.join(dir, "verify-results.json"), JSON.stringify(vr), "utf-8");
}

test("S2③ 冻结窗复欠队列：窗内修复 → 变化节 × 4 维补审优先于全局动作；派发批记 freeze-round 轮", () => {
  const dir = makeWorkdir(1);
  try {
    pushToFreeze(dir);
    freezeFix(dir);
    let r = run(dir, {});
    assert.equal(r.state.global, "cold-read", "前置：统稿完成进入冻结窗（冷读阶段）");
    assert.ok(r.statusText.includes("内容冻结窗"), "人话段披露冻结窗与轮次");
    // 补审派发（第 1 轮，硬门内）→ 队列 = 变化节 s2 × 4 维，action 空（优先于 pm-review 动作）
    r = run(dir, { verb: "dispatch" });
    assert.equal(r.exitCode, 0);
    assert.equal(r.queue.q.length, 4, "s2 × 4 维补审单元");
    assert.ok(r.queue.q.every((u) => u.sec === "s2" && u.nn === 1));
    assert.equal(r.queue.action, null, "Q1（S3b）FR5 字面断言：复欠队列在场时 action === null（优先于全局动作——原仅注释无断言）");
    const evs = scanWorkdir(dir).events;
    assert.equal(evs.filter((e) => e.ev === "freeze-round").length, 1, "派发批落 freeze-round 事件（计数器事实源）");
    assert.equal(evs.filter((e) => e.ev === "dispatch").length, 4);
    // delta 报告落位 → 复欠清零 → 队列回到全局动作（pm-review）
    const s2 = sectionSlices(fs.readFileSync(path.join(dir, "translated-chunks", "translated-chunk-01.md"), "utf-8")).find((s) => s.id === "s2");
    for (const dim of DIMS) {
      fs.writeFileSync(path.join(dir, "reviews", `review-${dim}-chunk-01-s2.md`), `sha: ${s2.sha}\nmodel: test\ntime: 2026-10-16T00:00:00Z\n结论：${dim} 冻结窗补审通过。\n`, "utf-8");
    }
    r = run(dir, {});
    assert.equal(r.queue.q.length, 0, "复欠清零");
    assert.equal(r.queue.action.step, "pm-review", "回到全局阶段动作");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2③ 冻结窗补审轮 >2 硬门：第 3 轮 dispatch → 非零退出 + pending.md 上报 + 不物化", () => {
  const dir = makeWorkdir(1);
  try {
    pushToFreeze(dir);
    freezeFix(dir);
    appendEvents(dir, [{ ev: "freeze-round", units: 4 }, { ev: "freeze-round", units: 4 }]); // 已耗 2 轮（事件流事实）
    const r = run(dir, { verb: "dispatch" });
    assert.equal(r.exitCode, 3, "冻结窗补审轮超限须非零退出（S2③ 硬门）");
    const pend = fs.readFileSync(path.join(dir, "pending.md"), "utf-8");
    assert.ok(pend.includes("pending-user") && pend.includes("冻结窗"), "pending.md 上报在场");
    assert.ok(!fs.existsSync(path.join(dir, "staging")) || fs.readdirSync(path.join(dir, "staging")).length === 0, "超限不得物化");
    assert.ok(!scanWorkdir(dir).events.some((e) => e.ev === "dispatch"), "不得追加派发事件");
    assert.ok(scanWorkdir(dir).events.some((e) => e.ev === "suspend" && String(e.detail).includes("freeze")), "suspend 事件落流");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2③ 双计数器不挤占：冻结窗轮已耗 2 不影响 per-chunk 阶段派发；fix/freeze-round 分开派生", () => {
  const c = deriveCounters([
    { ev: "freeze-round", units: 4 }, { ev: "freeze-round", units: 4 },
    { ev: "fix", nn: 3 }, { ev: "fix", nn: 3 },
  ]);
  assert.equal(c.freezeRounds, 2, "项目级冻结窗轮");
  assert.equal(c.reviewRounds[3], 2, "每 chunk 修复环轮——互不挤占");
  const dir = makeWorkdir(2);
  try {
    pushThroughVerify(dir, 1);
    appendEvents(dir, [{ ev: "freeze-round", units: 4 }, { ev: "freeze-round", units: 4 }]);
    const r = run(dir, { verb: "dispatch" }); // per-chunk 首审派发——不受冻结窗轮牵连
    assert.equal(r.exitCode, 0, "per-chunk 阶段派发不受冻结窗硬门影响");
    assert.equal(r.queue.q.length, 4, "整 chunk 首审 4 单元照常物化");
    assert.equal(scanWorkdir(dir).events.filter((e) => e.ev === "freeze-round").length, 2, "per-chunk 派发不记冻结窗轮");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2③ grep 验收：SKILL.md Step 8 节含冻结语义、≤2 硬门与统稿先于终轮", () => {
  const md = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "SKILL.md"), "utf-8");
  const sec = md.slice(md.indexOf("### Step 8"), md.indexOf("### Step 9"));
  assert.ok(sec.length > 0, "Step 8 节在场");
  assert.ok(sec.includes("冻结"), "冻结语义命中 Step 8");
  assert.ok(sec.includes("只登记不修") && sec.includes("用户点名才修"), "pm-review 类发现只登记不修");
  assert.ok(sec.includes("≤2"), "冻结窗补审轮 ≤2 硬门");
  assert.ok(sec.includes("统稿先于终轮"), "统稿先于终轮次序（源①④4）");
  assert.ok(sec.includes("unify.md"), "统稿细则迁出引用");
});

// ---------- S2④ fixer 闭环 ----------

const VM_SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "verify-mech.mjs");

// 六节可校验译文：数字 0-5 全数在场、无英文长串、中文间距合规（verify-mech 真跑可过）
function verifiableTranslation() {
  const L = [];
  for (let i = 0; i < 6; i++) L.push(`## 第 ${i} 部分标题\n\n段 ${i} 的译文内容：数字 ${i} 保持一致，术语落实。`);
  return L.join("\n\n") + "\n";
}

test("S2④ fixer 包物化：报告全文+译文+定位块进包；--dims 选维；fix 事件计轮；入参校验", () => {
  const dir = makeWorkdir(1);
  try {
    pushThroughVerify(dir, 1);
    writeReviews(dir, 1);
    fs.appendFileSync(path.join(dir, "reviews", "review-accuracy-chunk-01.md"), "\n| 1 | \"数字 42\" | 数字漂移：42 → 四十二 | 改回 42 |\n");
    // 入参校验
    assert.equal(run(dir, { verb: "fix" }).exitCode, 1, "缺 --nn 须用法错");
    assert.equal(run(dir, { verb: "fix", nn: 1, dims: "nope" }).exitCode, 1, "未知维度须用法错");
    assert.equal(run(dir, { verb: "fix", nn: 99 }).exitCode, 1, "不在 manifest 须用法错");
    assert.equal(run(dir, { verb: "fix", nn: 901 }).exitCode, 1, "Q4（S3b）FX4 真实探针 NN 夹具：探针虚拟 NN 段（901-999）不在 manifest——进不了 fixer（原以 nn=99 替身隐式覆盖）");
    // 物化（单维）
    const r = run(dir, { verb: "fix", nn: 1, dims: "accuracy" });
    assert.equal(r.exitCode, 0, r.errors?.join(";"));
    assert.ok(r.disclosure.includes("fixer 包已物化"), "披露包路径与轮次");
    const pkgPath = path.join(dir, "staging", "fixer-chunk-01.md");
    const pkg = fs.readFileSync(pkgPath, "utf-8");
    assert.match(pkg, /^unit-sha: [0-9a-f]{12}$/m);
    assert.match(pkg, /^fix-round: 1\/3$/m);
    assert.match(pkg, /^sec: s1 [0-9a-f]{12} /m, "逐节定位表（c4 同构）");
    assert.ok(pkg.includes("## 译文（修复对象，全文）"), "译文全文进包");
    assert.ok(pkg.includes("数字漂移：42 → 四十二"), "FAIL 报告全文进包（主上下文不进）");
    assert.ok(!pkg.includes("## 报告全文：translationese"), "--dims 选维：未选维度不进包");
    assert.ok(!pkg.includes("__chunk_original__") && !pkg.includes("chunks/chunk-"), "chunk 原文不占包（fixer 包外自取）");
    const evs = scanWorkdir(dir).events;
    const fix = evs.find((e) => e.ev === "fix");
    assert.ok(fix && fix.nn === 1 && fix.dims === "accuracy" && fix.freeze === false, "fix 事件落流（轮次事实源）");
    assert.equal(deriveCounters(evs).reviewRounds[1], 1, "修复环轮=1");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2④ 全链路：FAIL→fixer→verify→复欠（事件流各环节在场；verify 事件由 verify-mech CLI 落流）", () => {
  const dir = makeWorkdir(1);
  try {
    pushThroughVerify(dir, 1, verifiableTranslation());
    writeReviews(dir, 1); // 4 维 fresh 首审
    fs.appendFileSync(path.join(dir, "reviews", "review-readability-chunk-01.md"), "\n| 1 | \"段 2\" | 句式冗长 | 拆句 |\n");
    const tp = path.join(dir, "translated-chunks", "translated-chunk-01.md");
    const origChunk = path.join(dir, "chunks", fs.readdirSync(path.join(dir, "chunks"))[0]);

    // ① fixer 包物化（FAIL 发现驱动）
    let r = run(dir, { verb: "fix", nn: 1, dims: "readability" });
    assert.equal(r.exitCode, 0, r.errors?.join(";"));
    // ② fixer 修复：改节 2（s2 = "第 1 部分"——sha 变化），数字/结构保持
    const before = fs.readFileSync(tp, "utf-8");
    fs.writeFileSync(tp, before.replace("段 1 的译文内容：数字 1 保持一致，术语落实。", "段 1 的译文内容：数字 1 保持一致，术语已落实（fixer 修复）。"), "utf-8");
    // ③ verify-mech 真跑（CLI）：verify-pass 事件 + verify-results 新记录
    const v = spawnSync(process.execPath, [VM_SCRIPT, origChunk, tp], { encoding: "utf-8" });
    assert.equal(v.status, 0, "修复后机械校验应通过：\n" + v.stdout + v.stderr);
    const evs = scanWorkdir(dir).events;
    assert.ok(evs.some((e) => e.ev === "verify-pass" && e.nn === 1), "verify 环节进事件流");
    // ④ 复欠：dispatch → 变化节 s2 × 4 维 delta 队列自动回队列
    r = run(dir, { verb: "dispatch" });
    assert.equal(r.exitCode, 0);
    assert.equal(r.queue.q.length, 4, "复欠 = 变化节 × 4 维");
    assert.ok(r.queue.q.every((u) => u.sec === "s2" && u.nn === 1));
    const evs2 = scanWorkdir(dir).events;
    assert.ok(evs2.some((e) => e.ev === "fix" && e.nn === 1), "fixer 环节在场");
    assert.equal(evs2.filter((e) => e.ev === "dispatch").length, 4, "复欠派发在场");
    // ⑤ delta 报告落位 → 欠账清（chunk done）
    const s2 = sectionSlices(fs.readFileSync(tp, "utf-8")).find((s) => s.id === "s2");
    for (const dim of DIMS) {
      fs.writeFileSync(path.join(dir, "reviews", `review-${dim}-chunk-01-s2.md`), `sha: ${s2.sha}\nmodel: test\ntime: 2026-10-16T00:00:00Z\n结论：${dim} 复欠补审通过。\n`, "utf-8");
    }
    r = run(dir, {});
    assert.equal(r.state.chunks[0].stage, "done", "复欠清零 → done");
    assert.equal(r.state.global, "ready-merge");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2④ 修复环轮每 chunk ≤3：第 4 次物化被拒 → 停该 chunk + residue 登记，项目不停", () => {
  const dir = makeWorkdir(2);
  try {
    pushThroughVerify(dir, 1);
    writeReviews(dir, 1);
    // 三轮合法物化（fix 事件 = 轮次事实源）
    for (let i = 1; i <= 3; i++) assert.equal(run(dir, { verb: "fix", nn: 1 }).exitCode, 0, `第 ${i} 轮应允许`);
    assert.equal(deriveCounters(scanWorkdir(dir).events).reviewRounds[1], 3);
    // 第 4 次拒绝：exit 3 + residue 文件 + residue 事件
    const r = run(dir, { verb: "fix", nn: 1 });
    assert.equal(r.exitCode, 3, "修复环轮超限须非零退出");
    const rs = fs.readFileSync(path.join(dir, "residue-chunk-01.md"), "utf-8");
    assert.ok(rs.includes("rounds: 3/3") && rs.includes("unit-sha:"), "residue 登记在场");
    assert.ok(scanWorkdir(dir).events.some((e) => e.ev === "residue" && e.nn === 1), "residue 事件落流");
    // 项目不停：chunk 1 让位，队列推进 chunk 2；无 pending.md（区别于冻结窗上报与打回挂起）
    const r2 = run(dir, {});
    assert.equal(r2.exitCode, 0);
    assert.equal(r2.state.chunks[0].stage, "residue", "停修 chunk 标记 residue");
    assert.equal(r2.queue.action.step, "translate", "动作位让给 chunk 2（项目不受损）");
    assert.ok(!fs.existsSync(path.join(dir, "pending.md")), "不停项目——不写 pending.md");
    assert.ok(r2.statusText.includes("停修登记"), "人话段披露停修");
    // 停修后不再受理该 chunk 修复
    assert.equal(run(dir, { verb: "fix", nn: 1 }).exitCode, 1, "已停修 chunk 拒绝再派修复");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- S2⑤ suspend/pending 同事务 + events 原子写 + 撕裂容错 + §9 mtime 对账 ----------

test("S2⑤ appendEvents 原子写：追加后全文逐行可解析、末行换行恒在；遗留 .tmp 被覆盖清理", () => {
  const dir = makeWorkdir(1);
  try {
    // 遗留 .tmp = 上次中断残影（rename 前被杀）——本次写入应覆盖清理，不入流不被扫
    fs.writeFileSync(path.join(dir, "events.jsonl.tmp"), "垃圾半行 {\"ev\":", "utf-8");
    appendEvents(dir, { ev: "resume" });
    appendEvents(dir, [{ ev: "dispatch", nn: 1 }, { ev: "dispatch", nn: 2 }]); // 数组形态逐事件分行
    const raw = fs.readFileSync(path.join(dir, "events.jsonl"), "utf-8");
    assert.ok(raw.endsWith("\n"), "末行换行恒在（原子替换不产撕裂）");
    for (const l of raw.split("\n").filter((x) => x.trim())) {
      assert.doesNotThrow(() => JSON.parse(l), "中断夹具后 events.jsonl 逐行可解析");
    }
    assert.ok(!fs.existsSync(path.join(dir, "events.jsonl.tmp")), "遗留 .tmp 已被覆盖清理");
    assert.equal(readEvents(dir).length, 3);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2⑤ 撕裂尾行容错：完整行照常解析、尾行 WARN 忽略（CLI stderr 在场，不阻塞）", () => {
  const dir = makeWorkdir(1);
  try {
    // 手工构造撕裂尾行（模拟旧机制写一半被杀）：两行完整 + 半行无换行
    fs.writeFileSync(
      path.join(dir, "events.jsonl"),
      `{"t":"2026-10-16T00:00:00.000Z","ev":"resume"}\n{"t":"2026-10-16T00:00:01.000Z","ev":"dispatch","nn":1}\n{"t":"2026-10-16T00:00:0`,
      "utf-8"
    );
    const evs = readEvents(dir);
    assert.equal(evs.length, 2, "完整行照常解析、撕裂行忽略");
    assert.equal(deriveCounters(evs).dispatchedSinceSessionEnd, 1, "计数器只吃完整行");
    const v = spawnSync(process.execPath, [SCRIPT, dir, "--json"], { encoding: "utf-8" });
    assert.equal(v.status, 0, "撕裂尾行不阻塞（exit 0）");
    assert.match(v.stderr, /WARN S2⑤: .*撕裂尾行/, "读侧 WARN 在 stderr 在场");
    assert.doesNotThrow(() => JSON.parse(v.stdout), "--json 输出照常可解析");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2⑤ 撕裂尾行追加隔离：不吞并新行、不改写历史字节", () => {
  const dir = makeWorkdir(1);
  try {
    const torn = `{"t":"2026-10-16T00:00:00.000Z","ev":"resume"}\n{"ev":"dispatch","t":"20`;
    fs.writeFileSync(path.join(dir, "events.jsonl"), torn, "utf-8");
    appendEvents(dir, { ev: "fix", nn: 3 });
    const raw = fs.readFileSync(path.join(dir, "events.jsonl"), "utf-8");
    assert.ok(raw.startsWith(torn + "\n"), "历史字节原样保留（撕裂行不吞并新行、不回改）");
    assert.ok(raw.endsWith("\n"), "追加后文件回到完整形态");
    const evs = readEvents(dir);
    assert.equal(evs.length, 2, "旧完整行 + 新行，撕裂行忽略");
    assert.ok(evs.some((e) => e.ev === "fix" && e.nn === 3), "新行完整解析");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2⑤ suspendTxn 同事务：suspend 事件（携 pending 载荷）+ pending.md 双双在场", () => {
  const dir = makeWorkdir(1);
  try {
    const text = `type: pending-user\n原因：计数器超限（chunk 1——机械打回 >2，G6/R4）\n`;
    suspendTxn(dir, text, { detail: "over-limit:1" });
    assert.ok(fs.existsSync(path.join(dir, "pending.md")), "suspend 后 pending.md 必在（验收钉死）");
    assert.equal(fs.readFileSync(path.join(dir, "pending.md"), "utf-8"), text, "pending 内容逐字一致");
    const e = readEvents(dir).find((x) => x.ev === "suspend");
    assert.ok(e, "suspend 事件落流");
    assert.equal(e.type, "pending-user");
    assert.equal(e.pending, text, "载荷携 pending.md 全文（自愈重建依据）");
    assert.equal(e.detail, "over-limit:1", "调用点 detail 保留");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2⑤ 同事务自愈：事件已提交而 pending 缺失（中断半态）→ scanWorkdir 重建；已消解不复活", () => {
  const dir = makeWorkdir(1);
  try {
    const text = `type: pending-user\n原因：终检连续 FAIL ≥3\n`;
    appendEvents(dir, { ev: "suspend", type: "pending-user", pending: text, detail: "final-gate 连续 FAIL ≥3" }); // 模拟提交后、物化前被杀
    assert.ok(!fs.existsSync(path.join(dir, "pending.md")), "前置：半态（事件在、pending 缺）");
    const inv = scanWorkdir(dir);
    assert.ok(fs.existsSync(path.join(dir, "pending.md")), "对账自愈——pending.md 按事件载荷重建（不留半套）");
    assert.equal(fs.readFileSync(path.join(dir, "pending.md"), "utf-8"), text, "重建逐字一致");
    assert.equal(inv.pending, "pending-user", "自愈后挂起态生效");
    // 消解（pending-clear 在后）→ 不再重建
    fs.rmSync(path.join(dir, "pending.md"), { force: true });
    appendEvents(dir, { ev: "pending-clear", detail: "终检 PASS——挂起旗标随终态消解" });
    scanWorkdir(dir);
    assert.ok(!fs.existsSync(path.join(dir, "pending.md")), "已消解的 suspend 不复活");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2⑤ 同事务反例（故障注入）：事件提交失败 → 事件与 pending 均不在（不留半套状态）", () => {
  const dir = makeWorkdir(1);
  try {
    fs.mkdirSync(path.join(dir, "events.jsonl")); // rename 落到目录恒败（EISDIR，root 亦然）= 提交点故障注入
    assert.throws(() => suspendTxn(dir, "type: pending-user\n原因：x\n", { detail: "over-limit:1" }), "提交点故障须抛出");
    assert.ok(!fs.existsSync(path.join(dir, "pending.md")), "提交失败 ⇒ pending 不写——要么都在要么都不在");
    assert.equal(readEvents(dir).length, 0, "事件流无 suspend（提交点未过）");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2⑤ 历史无载荷 suspend：只 WARN 不重建（禁补记——不凭空造 pending 内容）", () => {
  const dir = makeWorkdir(1);
  try {
    appendEvents(dir, { ev: "suspend", detail: "legacy-run" }); // 旧格式事件（无 pending 载荷）
    scanWorkdir(dir);
    assert.ok(!fs.existsSync(path.join(dir, "pending.md")), "无载荷历史 suspend 不重建 pending");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("S2⑤ §9 mtime 对账：脚本成对产物晚于末事件 → WARN 人话+--json 同源在场；对齐后不 WARN", () => {
  const dir = makeWorkdir(1);
  try {
    appendEvents(dir, { ev: "resume" });
    const lastT = readEvents(dir).at(-1).t;
    const m = path.join(dir, "merged-draft.md");
    fs.writeFileSync(m, "# merged\n", "utf-8");
    fs.utimesSync(m, new Date(), new Date(Date.parse(lastT) + 60000)); // 正例：mtime 晚于末事件 60s
    let r = run(dir, {});
    assert.equal(r.exitCode, 0, "只 WARN 不阻塞");
    assert.ok(r.statusText.includes("S2⑤ 对账 WARN"), "人话段 WARN 在场");
    assert.ok(r.state.warnings.some((w) => w.includes("对账 WARN") && w.includes("merged-draft.md")), "--json 通道（state.warnings）同源在场");
    // 反例：对齐（mtime 早于末事件）后不 WARN
    fs.utimesSync(m, new Date(), new Date(Date.parse(lastT) - 10000));
    r = run(dir, {});
    assert.ok(!r.state.warnings.some((w) => w.includes("对账 WARN")), "对齐后不 WARN");
    assert.ok(!r.statusText.includes("S2⑤ 对账 WARN"), "人话段同步干净");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- S3③ 冷启动卡（cold-start.md 自动再生） ----------

const STAGE_CN = { translate: "待翻译", adjudicate: "待裁定", verify: "待机械校验", review: "审校中", "re-review": "重审中（节 stale）", residue: "停修（residue 登记）", done: "完成" };

test("CS1 冷启动卡自动再生：dispatch 收尾写 handoff/cold-start.md；欠账表与 state.chunks（--json 同一对象）逐行一致", () => {
  const dir = makeWorkdir(3);
  try {
    pushThroughVerify(dir, 1);
    writeReviews(dir, 1, ["s2"]); // 节 s2 失配 → chunk 1 欠账（重审）在场
    const r = run(dir, { verb: "dispatch" });
    assert.equal(r.exitCode, 0);
    const csPath = path.join(dir, "handoff", "cold-start.md");
    assert.ok(fs.existsSync(csPath), "dispatch 收尾须写冷启动卡（handoff/ 目录缺则建）");
    const cs = fs.readFileSync(csPath, "utf-8");
    assert.ok(cs.includes("机器生成（status.mjs）——勿手改；重跑覆盖"), "机器生成披露行");
    assert.ok(cs.includes(`产物指纹：${fingerprint(r.inv)}`), "产物指纹与 status.md 同源（fingerprint(inv)）");
    assert.ok(cs.includes("数据源 = status 推导（与 --json 同源）"), "数据源披露行");
    assert.ok(cs.includes("## 下次动作") && cs.includes("继续翻译 testdoc"), "下次动作行 = 人话下次口令同源");
    assert.ok(cs.includes("零会话记忆依赖"), "冷启动纪律句");
    // 欠账表逐行与 run() 返回的 state.chunks（即 --json 输出的同一对象）一致
    const tableSec = cs.slice(cs.indexOf("## 欠账表"), cs.indexOf("- 全局阶段"));
    const rows = tableSec.split("\n").filter((l) => /^\| \d+ /.test(l));
    assert.equal(rows.length, r.state.chunks.length, "每 chunk 一行");
    r.state.chunks.forEach((c, i) => {
      const staleIds = Object.keys(c.staleSections);
      assert.equal(rows[i], `| ${nn2(c.nn)} | ${STAGE_CN[c.stage]} | ${staleIds.length ? staleIds.join(",") : "-"} |`, `chunk ${c.nn} 行同源`);
    });
    assert.ok(rows[0].includes("重审中（节 stale）") && rows[0].includes("s2"), "chunk 01 欠账（stale 节）在场");
    // --json 通道同源复核：CLI 再推导一次，欠账事实一致（卡片 = 物化视图非第二事实源）
    const cli = spawnSync(process.execPath, [SCRIPT, dir, "--json"], { encoding: "utf-8" });
    assert.equal(cli.status, 0, cli.stdout + cli.stderr);
    const j = JSON.parse(cli.stdout);
    j.state.chunks.forEach((c, i) => {
      assert.equal(rows[i], `| ${nn2(c.nn)} | ${STAGE_CN[c.stage]} | ${Object.keys(c.staleSections).join(",") || "-"} |`, "与 --json 重推导一致");
    });
    // 头部行（全局阶段/挂起/residue）
    assert.ok(cs.includes(`- 全局阶段：${r.state.global}`));
    assert.ok(cs.includes("- 挂起：无"));
    assert.ok(cs.includes("- 停修（residue）：无"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("CS2 冷启动卡视图新鲜：两次 dispatch 间补齐 delta 报告 → 再生欠账表反映新态（本轮无物化也再生）", () => {
  const dir = makeWorkdir(3);
  try {
    pushThroughVerify(dir, 1);
    writeReviews(dir, 1, ["s2"]);
    run(dir, { verb: "dispatch" });
    const before = fs.readFileSync(path.join(dir, "handoff", "cold-start.md"), "utf-8");
    const rowBefore = before.split("\n").find((l) => l.startsWith("| 01 "));
    assert.ok(rowBefore.includes("重审中（节 stale）") && rowBefore.includes("s2"), `前置：chunk 01 欠账在场（${rowBefore}）`);
    // 状态变化：补齐 s2 × 4 维 delta 报告 → chunk 01 清欠
    const s2 = sectionSlices(fs.readFileSync(path.join(dir, "translated-chunks", "translated-chunk-01.md"), "utf-8")).find((s) => s.id === "s2");
    for (const dim of DIMS) {
      fs.writeFileSync(path.join(dir, "reviews", `review-${dim}-chunk-01-s2.md`), `sha: ${s2.sha}\nmodel: test\ntime: 2026-10-17T00:00:00Z\n结论：${dim} delta 补审通过（CS2）。\n`, "utf-8");
    }
    const r2 = run(dir, { verb: "dispatch" });
    assert.equal(r2.exitCode, 0);
    assert.equal(r2.queue.q.length, 0, "本轮无审止单元（动作位让给 chunk 2 翻译）——仍须再生冷启动卡");
    const after = fs.readFileSync(path.join(dir, "handoff", "cold-start.md"), "utf-8");
    assert.notEqual(after, before, "卡片整体重写（重跑覆盖非增量追加）");
    assert.equal(after.split("\n").find((l) => l.startsWith("| 01 ")), "| 01 | 完成 | - |", "欠账表反映新状态（视图新鲜）");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- S3④ 人话行同源 ----------

test("PL1 plainLines 与 renderStatus 同源：人话段正文 = plainLines(...).join（重构不改字节）", () => {
  const grab = (r, md) => md.slice(md.indexOf("## 人话\n\n") + "## 人话\n\n".length, md.indexOf("\n\n## 动作指令"));
  // 场景 1：per-chunk 审校中（cur 行 + ⚠ 空集）
  const dir = makeWorkdir(3);
  try {
    pushThroughVerify(dir, 1);
    writeReviews(dir, 1, ["s2"]);
    const r = run(dir, {});
    const md = fs.readFileSync(path.join(dir, "status.md"), "utf-8");
    assert.equal(grab(r, md), plainLines(dir, r.inv, r.state, r.queue, {}).join("\n"), "段 1 正文须逐字节等于 plainLines 输出");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  // 场景 2：冻结窗全局阶段（全局行 + 冻结窗轮次行）
  const dir2 = makeWorkdir(1);
  try {
    pushToFreeze(dir2);
    const r2 = run(dir2, {});
    const md2 = fs.readFileSync(path.join(dir2, "status.md"), "utf-8");
    assert.ok(md2.includes("内容冻结窗"), "前置：冻结窗行在场");
    assert.equal(grab(r2, md2), plainLines(dir2, r2.inv, r2.state, r2.queue, {}).join("\n"), "冻结窗场景同源");
  } finally {
    fs.rmSync(dir2, { recursive: true, force: true });
  }
});

test("PL2 plainSelfCheck：健康空失配；篡改 lines 报失配；失配经 run() 通道进 state.warnings（人话+--json 双通道）", () => {
  const dir = makeWorkdir(3);
  try {
    pushThroughVerify(dir, 1);
    writeReviews(dir, 1, ["s2"]);
    // 健康：零失配；run() 正常路径不注入
    const r = run(dir, {});
    const healthy = plainLines(dir, r.inv, r.state, r.queue, {});
    assert.deepEqual(plainSelfCheck(healthy, r.state), [], "健康夹具：零失配");
    assert.ok(!r.state.warnings.some((w) => w.includes("人话自检失配")), "健康 run() 不注入失配");
    assert.ok(!r.statusText.includes("人话自检失配"), "健康人话段干净");
    // 篡改 1：进度分子（已完成 X/Y → X+2/Y）
    const t1 = healthy.map((l) => l.replace(/已完成 (\d+)\/(\d+)/, (_, a, b) => `已完成 ${Number(a) + 2}/${b}`));
    const issues1 = plainSelfCheck(t1, r.state);
    assert.ok(issues1.length > 0 && issues1.some((x) => x.includes("进度分子失配") && x.includes("done 0")), "篡改进度数字须报失配");
    // 篡改 2：当前 chunk 行阶段名
    const t2 = healthy.map((l) => (l.includes("重审中（节 stale）") ? l.replace("重审中（节 stale）", "审校中") : l));
    assert.ok(plainSelfCheck(t2, r.state).some((x) => x.includes("当前阶段失配")), "篡改阶段名须报失配");
    // 篡改 3：⚠ 行数（追加一条假 ⚠ 行 → 与 warnings 条数失配）
    const t3 = [...healthy, "⚠ 假警告"];
    assert.ok(plainSelfCheck(t3, r.state).some((x) => x.includes("⚠ 行数失配")), "⚠ 行数失配须报");
    // run() 注入通道（渲染前三步注入模拟——同源设计下健康态不可能自然失配，tripwire 防未来漂移）：
    // tamper → plainSelfCheck → push "人话自检失配：…" 进 state.warnings（run() 同款前缀，--json 通道）；
    // 失配非持久（state 是推导物化——重推导即复原）
    const issues = plainSelfCheck(t1, r.state);
    for (const x of issues) r.state.warnings.push(`人话自检失配：${x}`);
    assert.ok(r.state.warnings.some((w) => w.startsWith("人话自检失配：")), "失配进 state.warnings（--json 通道）");
    const again = run(dir, {});
    assert.ok(!again.state.warnings.some((w) => w.includes("人话自检失配")), "重推导即复原（物化视图非持久态）");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("PL3 suspend 史无 pending → PENDING-USER 菜单（①②③）；消解后不触发；常规挂起菜单不回归", () => {
  const dir = makeWorkdir(1);
  try {
    appendEvents(dir, { ev: "suspend", detail: "legacy-run" }); // 无载荷历史事件（未消解）
    let r = run(dir, {});
    assert.equal(r.state.suspendUnresolved, true, "deriveState 须标记挂起史未消解");
    assert.ok(!fs.existsSync(path.join(dir, "pending.md")), "前置：pending.md 缺失（无载荷禁重建）");
    const body = r.statusText.slice(r.statusText.indexOf("## 人话"), r.statusText.indexOf("## 动作指令"));
    assert.ok(body.includes("挂起史未消解而 pending.md 缺失"), "前缀披露在场");
    assert.ok(body.includes("①") && body.includes("②") && body.includes("③"), "同款三选项菜单");
    assert.ok(body.includes("永不自动重翻") && body.includes("自动补空格"), "菜单②文案与常规挂起一致（G7）");
    // 消解（pending-clear 在后）→ 不再触发菜单
    appendEvents(dir, { ev: "pending-clear", detail: "人工核对完毕" });
    r = run(dir, {});
    assert.equal(r.state.suspendUnresolved, false, "已消解不复现");
    assert.ok(!r.statusText.includes("挂起史未消解"), "消解后人话段干净");
    // 常规挂起（pending.md 在场）菜单不回归
    fs.writeFileSync(path.join(dir, "pending.md"), "type: pending-user\n原因：限流挂起\n", "utf-8");
    r = run(dir, {});
    assert.ok(r.statusText.includes("挂起中（pending-user）"), "常规挂起菜单不回归");
    assert.ok(!r.statusText.includes("挂起史未消解"), "常规挂起走 pending 分支");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("PL4 ARCH-B 四态：secFresh 单点收敛——deriveState 与 final-gate 完备性两侧同判（BOM 不产生分歧）", () => {
  const forms = {
    "preamble-only": "前言正文段：数字 1 与术语 alpha。\n\n## 甲\n\n正文段落二。",
    "无标题全文": "只有一段正文：数字 2 在场。\n\n再一段正文。",
    "空节": "## 甲\n\n## 乙\n\n正文段落：数字 3。",
    "BOM 开头": "﻿## 甲\n\n正文段落：数字 4。",
  };
  const secFailsOf = (g) => [...new Set(g.fails.filter((f) => f.check === "completeness" && /节 (s\d+)/.test(f.message)).map((f) => f.message.match(/节 (s\d+)/)[1]))].sort();
  for (const [name, text] of Object.entries(forms)) {
    const dir = makeWorkdir(1);
    try {
      pushThroughVerify(dir, 1, text);
      writeReviews(dir, 1); // sec 表按 sectionSlices 派生 → fresh
      const a1 = run(dir, {});
      const staleA = Object.keys(a1.state.chunks[0].staleSections).sort();
      const b1 = runGate(dir, {});
      assert.deepEqual(staleA, [], `${name}：fresh 侧 status 无 stale（实得 ${staleA}）`);
      assert.deepEqual(secFailsOf(b1), [], `${name}：fresh 侧 final-gate 完备性无节级 FAIL`);
      // 篡改：s1 报告 sha 清零 → 两侧同判 stale
      writeReviews(dir, 1, ["s1"]);
      const a2 = run(dir, {});
      const staleA2 = Object.keys(a2.state.chunks[0].staleSections).sort();
      const b2 = runGate(dir, {});
      assert.deepEqual(staleA2, ["s1"], `${name}：篡改侧 status 判 s1 stale`);
      assert.deepEqual(secFailsOf(b2), ["s1"], `${name}：篡改侧 final-gate 同判 s1（两侧一致）`);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

// ---------- TA7：括注重复的状态推导（S9；TC-A-06；D5） ----------

// 3 chunk 工作目录（makeWorkdir(4) = 24 段 → chunk 01 / 02 / 03）
function makeWorkdir3() {
  const dir = makeWorkdir(4);
  assert.deepEqual(scanWorkdir(dir).chunks.map((c) => c.nn), [1, 2, 3], "前置：夹具应为 3 chunk");
  return dir;
}
// 默认 3 节译文，第 2 节末尾依次嵌入括注（anns 为空 = 无括注）
const annText = (n, ...anns) =>
  `## 一\n\n第 ${n} 块段一：术语 alpha 保留。\n\n## 二\n\n段二：数字 42 与单位 3km 保持${anns.map((a) => `，智能体（${a}）`).join("")}。\n\n## 三\n\n段三：结尾。`;
const transPath = (dir, n) => path.join(dir, "translated-chunks", `translated-chunk-${nn2(n)}.md`);
// 整文件覆盖台账
const writeLedger = (dir, n, ...lines) =>
  fs.writeFileSync(path.join(dir, "adjudications", `adjudication-chunk-${nn2(n)}.md`), `# 台账 ${n}\n${lines.join("\n")}${lines.length ? "\n" : ""}`, "utf-8");
// 译文改动后：机械校验流水按新 sha 重过 + 4 维首审报告重写（节表按当前译文，全 fresh）
const reVerify = (dir, n) => {
  const vr = JSON.parse(fs.readFileSync(path.join(dir, "verify-results.json"), "utf-8"));
  vr.results.find((x) => x.nn === n).translationSha = sha12Of(transPath(dir, n));
  fs.writeFileSync(path.join(dir, "verify-results.json"), JSON.stringify(vr), "utf-8");
  writeReviews(dir, n);
};
// TA7 共用前置：chunk 01 归属方（保留 «agent»，译文一处）；chunk 02 跨 chunk 违规方（台账写 «Agents»，译文一处）；
// chunk 03 同 chunk 重复（保留 «beta»，译文两处）。三 chunk 的报告全 fresh——没有重复时都该是 done。
const CROSS_W = "括注重复：「agent」全文已在 chunk 01 首现保留，chunk 02 须回 Step 4 删除该标记";
const WITHIN_W = "括注重复：chunk 03 译文里「beta」出现 2 次——回 Step 4 只留首处";
const DUPS_FULL = { cross: [{ key: "agent", owner: 1, violators: [2] }], within: [{ nn: 3, key: "beta", count: 2 }] };
function seedAnnotationDups(dir) {
  pushThroughVerify(dir, 1, annText(1, "agent"));
  pushThroughVerify(dir, 2, annText(2, "Agents"));
  pushThroughVerify(dir, 3, annText(3, "beta", "beta"));
  writeLedger(dir, 1, "- «agent» → 保留");
  writeLedger(dir, 2, "- «Agents» → 保留");
  writeLedger(dir, 3, "- «beta» → 保留");
  for (const n of [1, 2, 3]) writeReviews(dir, n);
}

test("TA7-1 status 推导：跨 chunk 重复的违规方阶段回 adjudicate、归属方阶段不变；同 chunk 重复同样回 adjudicate；state.warnings 含 S9 文案；人话行带 ⚠；--json 出 annotationDups", () => {
  const dir = makeWorkdir3();
  try {
    seedAnnotationDups(dir);
    const r = run(dir, {});
    assert.equal(r.exitCode, 0, r.errors?.join(";"));
    assert.deepEqual(r.state.annotationDups, DUPS_FULL);
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "adjudicate", "adjudicate"], "归属方不变；违规方与同 chunk 重复回 adjudicate");
    assert.equal(r.state.global, "per-chunk", "全局阶段不带着重复括注推进（回落发生在全局阶段推导之前）");
    // S9 文案逐字（state.warnings = --json 通道），恰两条
    assert.deepEqual(r.state.warnings.filter((w) => w.startsWith("括注重复")), [CROSS_W, WITHIN_W], r.state.warnings.join("\n"));
    // 人话行带 ⚠（plainLines 渲染 state.warnings；⚠ 行数与 warnings 条数自洽）
    assert.ok(r.statusText.includes(`⚠ ${CROSS_W}`), "人话段缺跨 chunk ⚠ 行");
    assert.ok(r.statusText.includes(`⚠ ${WITHIN_W}`), "人话段缺同 chunk ⚠ 行");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), [], "⚠ 行数断言自洽");
    // 动作位回到违规方的 Step 4（裁定）
    assert.equal(r.queue.action.step, "adjudicate");
    assert.deepEqual(r.queue.action.outputs, ["adjudications/adjudication-chunk-02.md"]);
    // --json 通道同源
    const cli = spawnSync(process.execPath, [SCRIPT, dir, "--json"], { encoding: "utf-8" });
    assert.equal(cli.status, 0, cli.stdout + cli.stderr);
    const j = JSON.parse(cli.stdout);
    assert.deepEqual(j.state.annotationDups, DUPS_FULL);
    assert.deepEqual(j.state.chunks.map((c) => c.stage), ["done", "adjudicate", "adjudicate"]);
    assert.ok(j.state.warnings.includes(CROSS_W) && j.state.warnings.includes(WITHIN_W), "--json 的 state.warnings 含两条文案");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA7-2 删掉违规方的台账行与译文里的该括注后：阶段恢复、提示消失、全局阶段照常推进；只删其一仍判重复（跨 chunk 看台账、同 chunk 看译文）", () => {
  const dir = makeWorkdir3();
  try {
    seedAnnotationDups(dir);
    assert.deepEqual(run(dir, {}).state.annotationDups, DUPS_FULL, "前置：重复在场");
    // a. 只删台账行（译文里的括注还在）→ 跨 chunk 重复消失，chunk 02 回 done；同 chunk 重复不动
    writeLedger(dir, 2);
    let r = run(dir, {});
    assert.deepEqual(r.state.annotationDups, { cross: [], within: DUPS_FULL.within });
    assert.equal(r.state.chunks[1].stage, "done", "跨 chunk 重复按台账保留集判：台账行一删即恢复");
    // b. 只删译文里的括注（台账行写回）→ 仍判重复
    writeLedger(dir, 2, "- «Agents» → 保留");
    fs.writeFileSync(transPath(dir, 2), annText(2), "utf-8");
    reVerify(dir, 2);
    r = run(dir, {});
    assert.deepEqual(r.state.annotationDups.cross, DUPS_FULL.cross);
    assert.equal(r.state.chunks[1].stage, "adjudicate", "台账行还在 = 仍重复保留");
    // c. 台账行与译文括注都删 → 阶段恢复、提示消失
    writeLedger(dir, 2);
    r = run(dir, {});
    assert.deepEqual(r.state.annotationDups, { cross: [], within: DUPS_FULL.within });
    assert.equal(r.state.chunks[1].stage, "done");
    assert.ok(!r.state.warnings.some((w) => w.includes("chunk 02")), "跨 chunk 提示消失");
    assert.equal(r.state.chunks[2].stage, "adjudicate", "同 chunk 重复还在：chunk 03 不动");
    assert.equal(r.state.global, "per-chunk");
    assert.equal(r.queue.action.step, "adjudicate", "动作位让给 chunk 03");
    assert.deepEqual(r.queue.action.outputs, ["adjudications/adjudication-chunk-03.md"]);
    // d. 同 chunk：译文只留首处 → 恢复（台账里写两行相同 «beta» 也不算重复，D14）
    fs.writeFileSync(transPath(dir, 3), annText(3, "beta"), "utf-8");
    writeLedger(dir, 3, "- «beta» → 保留", "- «beta» → 保留");
    reVerify(dir, 3);
    r = run(dir, {});
    assert.deepEqual(r.state.annotationDups, { cross: [], within: [] });
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"]);
    assert.ok(!r.state.warnings.some((w) => w.startsWith("括注重复")), "提示全部消失");
    assert.ok(!r.statusText.includes("⚠ 括注重复"), "人话段无括注重复 ⚠ 行");
    assert.equal(r.state.global, "ready-merge", "全局阶段恢复推进");
    assert.equal(r.queue.action.step, "merge");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TA7-3 已登 residue 的 chunk 不被改阶段：违规方 / 同 chunk 重复命中 residue chunk 时阶段仍是 residue，提示照出，其余违规方照常回 adjudicate", () => {
  const dir = makeWorkdir3();
  try {
    seedAnnotationDups(dir);
    assert.deepEqual(run(dir, {}).state.annotationDups, DUPS_FULL, "前置：重复在场");
    // residue 登记落在违规方 chunk 02 上（事件流事实源）：阶段仍是 residue，不被覆盖回 adjudicate
    appendEvents(dir, { ev: "residue", nn: 2, detail: "fix-loop 3/3 超限——停修登记" });
    let r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "residue", "adjudicate"], "residue 不被覆盖；chunk 03 照常回 adjudicate");
    assert.deepEqual(r.state.residue, [2]);
    assert.deepEqual(r.state.annotationDups, DUPS_FULL, "推导事实照记（终检硬判照报）");
    assert.deepEqual(r.state.warnings.filter((w) => w.startsWith("括注重复")), [CROSS_W, WITHIN_W], "提示照出");
    assert.equal(r.queue.action.step, "adjudicate", "动作位让给 chunk 03（residue chunk 不回队）");
    // 同 chunk 重复的 chunk 03 也登 residue：同样不改阶段；residue 不阻塞推进（S2④）——重复括注留给终检硬判
    appendEvents(dir, { ev: "residue", nn: 3, detail: "fix-loop 3/3 超限——停修登记" });
    r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "residue", "residue"]);
    assert.deepEqual(r.state.annotationDups, DUPS_FULL);
    assert.equal(r.state.global, "ready-merge", "residue chunk 不阻塞全局推进");
    assert.ok(r.statusText.includes("停修登记：chunk 2,3"), "人话段停修登记行在场");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- S3①②⑤ 守卫批 + ENG-1/2/4（GR1-GR6） ----------

const HANDOFF_SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "handoff.mjs");

// CLI 子进程助手：默认剥掉 GUARD_CTX_PCT（缺省场景可控），覆盖项后到优先（仿 L509 子进程模式）
function cli(dir, args, envOverrides = {}) {
  const env = { ...process.env };
  delete env.GUARD_CTX_PCT;
  Object.assign(env, envOverrides);
  return spawnSync(process.execPath, [SCRIPT, dir, ...args], { encoding: "utf-8", env });
}

test("GR1 S3① RAM 守卫：GUARD_RAM_MB=1 → exit 4 + session-end(ram-guard) + 不物化 + 冷启动卡/人话守卫行；99999 → 正常物化", () => {
  const dir = makeWorkdir(1);
  try {
    pushThroughVerify(dir, 1);
    // 正例：RAM 1MB < 500MB → 守卫拒绝派发（子进程注入 env——CLI 真实通道）
    const r = cli(dir, ["--verb", "dispatch"], { GUARD_RAM_MB: "1" });
    assert.equal(r.status, 4, "守卫命中须 exit 4\n" + r.stdout + r.stderr);
    assert.ok(r.stderr.includes("守卫拒绝派发"), "stderr 含守卫文");
    assert.ok(!fs.existsSync(path.join(dir, "staging")) || fs.readdirSync(path.join(dir, "staging")).length === 0, "不得物化");
    const evs = readEvents(dir);
    assert.ok(!evs.some((e) => e.ev === "dispatch"), "无 dispatch 事件");
    const se = evs.filter((e) => e.ev === "session-end");
    assert.equal(se.length, 1, "session-end 恰一条（ENG-4 生产者）");
    assert.ok(String(se[0].detail).includes("ram-guard:1MB"), "detail 含 ram-guard");
    const cs = fs.readFileSync(path.join(dir, "handoff", "cold-start.md"), "utf-8");
    assert.ok(cs.includes("## 下次动作") && cs.includes("继续翻译 testdoc"), "冷启动卡在场且含下次动作（收尾再生）");
    const md = fs.readFileSync(path.join(dir, "status.md"), "utf-8");
    assert.ok(md.includes("RAM 可用 1MB < 500MB"), "status 人话含守卫行（plainLines guard 分支）");
    assert.ok(md.includes("⚠ RAM 可用 1MB"), "人话 ⚠ 行（state.warnings 同源双通道）");
    // 反例：RAM 充足 → 正常物化（默认路径冒烟另由 CS 用例覆盖——env 钉死确认不冲突）
    const r2 = cli(dir, ["--verb", "dispatch"], { GUARD_RAM_MB: "99999" });
    assert.equal(r2.status, 0, r2.stdout + r2.stderr);
    assert.equal(fs.readdirSync(path.join(dir, "staging")).length, 4, "整 chunk 首审 4 单元照常物化");
    assert.ok(readEvents(dir).some((e) => e.ev === "dispatch"), "dispatch 事件照常落流");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// TC-G-03（S47 / TG3）：守卫的早退出口也要走收尾尾巴（mtime 对账 + 人话自检）——守卫恰恰在机器
// 吃紧时触发，这时写出的 status.md 更该带上"哪些文件比它的上游新"。夹具把审计集里的
// verify-results.json 的 mtime 设到将来：守卫先追加 session-end（末事件的时间是现在），对账比的是
// "文件 mtime 晚于末事件 + 1s"，设到将来才稳。
const plainSectionOf = (md) => md.split("\n## 人话\n\n")[1].split("\n## ")[0].replace(/\n+$/, "").split("\n");
const GUARD_ERR = "❌ RAM 可用 1MB < 500MB——S3① 守卫拒绝派发（不派新单元收尾退出；释放内存后重跑 dispatch 续派）";

test("TG3-1 【改前红】内存守卫早退出口：mtime 对账 WARN 进写出的 status.md（⚠ 行）与 --json 的 warnings；对写出的人话段跑自检为空、stderr 无失配", () => {
  const dir = makeWorkdir(1);
  try {
    pushThroughVerify(dir, 1);
    const vr = path.join(dir, "verify-results.json");
    assert.ok(fs.existsSync(vr), "夹具前提：审计集里的 verify-results.json 在场");
    fs.utimesSync(vr, new Date(), new Date(Date.now() + 5 * 60 * 1000)); // 将来 5 分钟
    const r = cli(dir, ["--verb", "dispatch", "--json"], { GUARD_RAM_MB: "1" });
    assert.equal(r.status, 4, "退出码仍是 4\n" + r.stdout + r.stderr);
    const out = JSON.parse(r.stdout);
    const isMtime = (w) => w.includes("S2⑤ 对账 WARN") && w.includes("verify-results.json");
    assert.ok(out.state.warnings.some(isMtime), "--json 的 warnings 含对账 WARN：" + JSON.stringify(out.state.warnings));
    assert.ok(out.state.warnings.some((w) => w.includes("RAM 可用 1MB")), "--json 的 warnings 仍含内存告警");
    const md = fs.readFileSync(path.join(dir, "status.md"), "utf-8");
    assert.ok(md.split("\n").some((l) => l.startsWith("⚠ S2⑤ 对账 WARN") && l.includes("verify-results.json")), "写出的 status.md 含 ⚠ 对账行");
    assert.deepEqual(plainSelfCheck(plainSectionOf(md), out.state), [], "写出的人话段与 --json 的 state 一致（自检为空）");
    assert.ok(!r.stderr.includes("人话自检失配"), "stderr 没有失配\n" + r.stderr);
    assert.ok(fs.readFileSync(path.join(dir, "handoff", "cold-start.md"), "utf-8").includes("- ⚠ S2⑤ 对账 WARN"), "冷启动卡（尾巴之后再生）也带上对账行");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TG3-2 内存守卫早退出口（反例与不变量）：审计集对齐时不出对账 WARN——warnings 只有夹具自带的投影提示与内存告警；退出码 4、stderr 守卫文、不物化不变", () => {
  const dir = makeWorkdir(1);
  try {
    pushThroughVerify(dir, 1);
    const r = cli(dir, ["--verb", "dispatch", "--json"], { GUARD_RAM_MB: "1" });
    assert.equal(r.status, 4, "退出码仍是 4\n" + r.stdout + r.stderr);
    assert.ok(r.stderr.includes(GUARD_ERR), "errors（stderr）不变\n" + r.stderr);
    const out = JSON.parse(r.stdout);
    // 夹具自带一条投影提示（verify-results 没带 projectionSha）——与守卫无关，改前就在
    const others = out.state.warnings.filter((w) => !w.includes("机械校验没带投影") && !w.includes("RAM 可用 1MB"));
    assert.deepEqual(others, [], "审计集对齐 → 没有对账 WARN，也没有别的告警：" + JSON.stringify(out.state.warnings));
    assert.ok(out.state.warnings.some((w) => w.includes("RAM 可用 1MB")), "内存告警仍在");
    const md = fs.readFileSync(path.join(dir, "status.md"), "utf-8");
    assert.ok(!md.includes("对账 WARN"), "写出的 status.md 无对账行");
    assert.equal(md.split("\n").filter((l) => l.startsWith("⚠")).length, out.state.warnings.length, "⚠ 行数 = warnings 条数");
    assert.deepEqual(plainSelfCheck(plainSectionOf(md), out.state), [], "写出的人话段与 --json 的 state 一致");
    assert.ok(!r.stderr.includes("人话自检失配"), "stderr 没有失配\n" + r.stderr);
    assert.ok(!readEvents(dir).some((e) => e.ev === "dispatch"), "不物化：无 dispatch 事件（不变）");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("GR2 S3② 水位退出：GUARD_CTX_PCT=5 → exit 0 不物化 + session-end(ctx-watermark:5%) + 冷启动卡/人话水位行；缺省 WARN 放行；50 正常", () => {
  // 信号函数口径：ctxPctFromEnv 注入/域外/缺省；availableRamMb env 注入点优先级最高
  process.env.GUARD_CTX_PCT = "5";
  assert.equal(ctxPctFromEnv(), 5, "注入 5 → 5");
  process.env.GUARD_CTX_PCT = "150";
  assert.equal(ctxPctFromEnv(), null, "超 0-100 域 → null");
  delete process.env.GUARD_CTX_PCT;
  assert.equal(ctxPctFromEnv(), null, "缺省 → null");
  assert.equal(availableRamMb(), 99999, "GUARD_RAM_MB 注入点优先级最高（测试钉死值）");
  const dir = makeWorkdir(1);
  try {
    pushThroughVerify(dir, 1);
    // 水位命中：5% < 20% → 干净退出（exit 0，跳过物化走正常收尾）
    const r = cli(dir, ["--verb", "dispatch"], { GUARD_CTX_PCT: "5" });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.ok(!fs.existsSync(path.join(dir, "staging")) || fs.readdirSync(path.join(dir, "staging")).length === 0, "水位退出不物化");
    const evs = readEvents(dir);
    assert.ok(!evs.some((e) => e.ev === "dispatch"), "无 dispatch 事件");
    const se = evs.filter((e) => e.ev === "session-end");
    assert.equal(se.length, 1);
    assert.equal(se[0].detail, "ctx-watermark:5%");
    const cs = fs.readFileSync(path.join(dir, "handoff", "cold-start.md"), "utf-8");
    assert.ok(cs.includes("## 下次动作") && cs.includes("继续翻译 testdoc"), "交接卡再生含下次动作（验收点）");
    const md = fs.readFileSync(path.join(dir, "status.md"), "utf-8");
    assert.ok(md.includes("剩余上下文水位 5% < 20%"), "人话水位行在场（plainLines guard 分支）");
    // 缺省：GUARD_CTX_PCT 未注入 → 正常派发 + WARN 放行（--json state.warnings 同源）
    const r2 = cli(dir, ["--verb", "dispatch", "--json"]);
    assert.equal(r2.status, 0, r2.stdout + r2.stderr);
    assert.equal(fs.readdirSync(path.join(dir, "staging")).length, 4, "缺省放行照常物化");
    const j = JSON.parse(r2.stdout);
    assert.ok(j.state.warnings.some((w) => w.includes("水位信号缺省")), "--json warnings 含缺省 WARN");
    // 50% ≥ 20% → 正常派发，无水位行无缺省 WARN
    const dir2 = makeWorkdir(1);
    try {
      pushThroughVerify(dir2, 1);
      const r3 = cli(dir2, ["--verb", "dispatch", "--json"], { GUARD_CTX_PCT: "50" });
      assert.equal(r3.status, 0, r3.stdout + r3.stderr);
      assert.equal(fs.readdirSync(path.join(dir2, "staging")).length, 4, "50% 照常物化");
      assert.ok(!fs.readFileSync(path.join(dir2, "status.md"), "utf-8").includes("剩余上下文水位"), "无水位行");
      assert.ok(!JSON.parse(r3.stdout).state.warnings.some((w) => w.includes("水位信号缺省")), "无缺省 WARN");
    } finally {
      fs.rmSync(dir2, { recursive: true, force: true });
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("GR3 ENG-1 dispatchEventsBatch 纯函数：冻结 = dispatch×N + freeze-round 收尾；非冻结 = 无 freeze-round", () => {
  const q = [
    { dim: "accuracy", nn: 1, sec: null, kind: "real" },
    { dim: "translationese", nn: 1, sec: "s2", kind: "real" },
  ];
  const dispatch = [
    { input: "staging/review-accuracy-unit-001.md", output: "reviews/x.md", c4: { sha: "aaaaaaaaaaaa", lines: 3 } },
    { input: "staging/review-translationese-unit-002.md", output: "reviews/y.md", c4: { sha: "bbbbbbbbbbbb", lines: 5 } },
  ];
  const frozen = dispatchEventsBatch(q, dispatch, true);
  assert.equal(frozen.length, 3, "冻结 = 2 dispatch + 1 freeze-round");
  assert.deepEqual(frozen.map((e) => e.ev), ["dispatch", "dispatch", "freeze-round"], "freeze-round 批内收尾");
  assert.equal(frozen[0].nn, 1);
  assert.equal(frozen[0].sec, null);
  assert.equal(frozen[0].detail, JSON.stringify(dispatch[0].c4), "c4 detail 与现行口径同构");
  assert.equal(frozen[1].sec, "s2");
  assert.equal(frozen[2].units, 2, "units = 队列长度");
  const plain = dispatchEventsBatch(q, dispatch, false);
  assert.equal(plain.length, 2);
  assert.ok(plain.every((e) => e.ev === "dispatch"), "非冻结无 freeze-round");
  const reDispatch = dispatchEventsBatch(q, dispatch, true, false);
  assert.ok(reDispatch.length === 2 && reDispatch.every((e) => e.ev === "dispatch"), "冻结窗里同一轮重派（countRound=false，S45）：只有 dispatch，没有 freeze-round 收尾");
});

test("GR3 ENG-1 集成：冻结窗 dispatch → events 末条 freeze-round、此前恰为本批 dispatch（同批原子落流）", () => {
  const dir = makeWorkdir(1);
  try {
    pushToFreeze(dir);
    freezeFix(dir);
    const r = run(dir, { verb: "dispatch" });
    assert.equal(r.exitCode, 0);
    assert.equal(r.queue.q.length, 4, "s2 × 4 维补审");
    assert.equal(fs.readdirSync(path.join(dir, "staging")).length, 4, "物化在场");
    const evs = readEvents(dir);
    assert.equal(evs.at(-1).ev, "freeze-round", "末条 = freeze-round（批内收尾）");
    assert.equal(evs.at(-1).units, 4);
    assert.deepEqual(evs.slice(-5, -1).map((e) => e.ev), ["dispatch", "dispatch", "dispatch", "dispatch"], "freeze-round 之前恰为本批 4 条 dispatch（单次 appendEvents）");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- TC-G-01（S45）：冻结窗补审轮按"新单元"记 ----------
// 为什么：硬门（≤2 轮）防的是"冻结窗里同一处一轮又一轮地补审"的空转，不是手滑或审校中止后的原样重派——
// wsp 那次重派 6 秒内烧掉硬门，逼出用户裁决与手工补做。

// wsp 的 events.jsonl 节选（第 188–214 行，1 起）：原样取 t / ev / nn / dim / sec 与 detail 里的 sha（判法不读 detail 的其余字段），
// freeze-round 取 units。两批 12 个单元逐条相同；第一批首条 .095、其余 .096，第二批首条 .347、其余 .348——同一批跨毫秒，
// 按时间戳取"同批"每批会漏 1 个。
const WSP_EXCERPT = [
  ["2026-11-05T15:39:05.078Z", "merge"],
  ["2026-11-05T15:41:19.095Z", "dispatch", 1, "accuracy", "s1", "8cf2833475eb"],
  ["2026-11-05T15:41:19.096Z", "dispatch", 1, "translationese", "s1", "8cf2833475eb"],
  ["2026-11-05T15:41:19.096Z", "dispatch", 1, "ai-tone", "s1", "8cf2833475eb"],
  ["2026-11-05T15:41:19.096Z", "dispatch", 1, "readability", "s1", "8cf2833475eb"],
  ["2026-11-05T15:41:19.096Z", "dispatch", 3, "accuracy", "s1", "5155f583bbf0"],
  ["2026-11-05T15:41:19.096Z", "dispatch", 3, "translationese", "s1", "5155f583bbf0"],
  ["2026-11-05T15:41:19.096Z", "dispatch", 3, "ai-tone", "s1", "5155f583bbf0"],
  ["2026-11-05T15:41:19.096Z", "dispatch", 3, "readability", "s1", "5155f583bbf0"],
  ["2026-11-05T15:41:19.096Z", "dispatch", 4, "accuracy", "s5", "2808f1b1fccb"],
  ["2026-11-05T15:41:19.096Z", "dispatch", 4, "translationese", "s5", "2808f1b1fccb"],
  ["2026-11-05T15:41:19.096Z", "dispatch", 4, "ai-tone", "s5", "2808f1b1fccb"],
  ["2026-11-05T15:41:19.096Z", "dispatch", 4, "readability", "s5", "2808f1b1fccb"],
  ["2026-11-05T15:41:19.096Z", "freeze-round", 12],
  ["2026-11-05T15:41:25.347Z", "dispatch", 1, "accuracy", "s1", "8cf2833475eb"],
  ["2026-11-05T15:41:25.348Z", "dispatch", 1, "translationese", "s1", "8cf2833475eb"],
  ["2026-11-05T15:41:25.348Z", "dispatch", 1, "ai-tone", "s1", "8cf2833475eb"],
  ["2026-11-05T15:41:25.348Z", "dispatch", 1, "readability", "s1", "8cf2833475eb"],
  ["2026-11-05T15:41:25.348Z", "dispatch", 3, "accuracy", "s1", "5155f583bbf0"],
  ["2026-11-05T15:41:25.348Z", "dispatch", 3, "translationese", "s1", "5155f583bbf0"],
  ["2026-11-05T15:41:25.348Z", "dispatch", 3, "ai-tone", "s1", "5155f583bbf0"],
  ["2026-11-05T15:41:25.348Z", "dispatch", 3, "readability", "s1", "5155f583bbf0"],
  ["2026-11-05T15:41:25.348Z", "dispatch", 4, "accuracy", "s5", "2808f1b1fccb"],
  ["2026-11-05T15:41:25.348Z", "dispatch", 4, "translationese", "s5", "2808f1b1fccb"],
  ["2026-11-05T15:41:25.348Z", "dispatch", 4, "ai-tone", "s5", "2808f1b1fccb"],
  ["2026-11-05T15:41:25.348Z", "dispatch", 4, "readability", "s5", "2808f1b1fccb"],
  ["2026-11-05T15:41:25.348Z", "freeze-round", 12],
];
const wspEvents = WSP_EXCERPT.map(([t, ev, a, b, c, sha]) =>
  ev === "dispatch" ? { t, ev, nn: a, dim: b, sec: c, detail: JSON.stringify({ sha }) } : ev === "freeze-round" ? { t, ev, units: a } : { t, ev },
);
const idsOf = (evs) => evs.filter((e) => e.ev === "dispatch").map((e) => ({ nn: e.nn, dim: e.dim, sec: e.sec, sha: JSON.parse(e.detail).sha }));
const WSP_FIRST = idsOf(wspEvents.slice(1, 13)); // 第一批（其前是第 188 行的 merge 事件）
const WSP_SECOND = idsOf(wspEvents.slice(14, 26)); // 第二批：与第一批逐条相同的重派
const THROUGH_FIRST = wspEvents.slice(0, 14); // 喂到第一条 freeze-round（含）
const freezeRoundsOf = (dir) => readEvents(dir).filter((e) => e.ev === "freeze-round").length;
// 冻结窗里再点名修一次（与 freezeFix 的改法不同，sha 再变）
function freezeFixAgain(dir, mark) {
  const tp = path.join(dir, "translated-chunks", "translated-chunk-01.md");
  fs.writeFileSync(tp, fs.readFileSync(tp, "utf-8").replace("段二：数字 42", `段二：数字 42（点名修复${mark}）`), "utf-8");
  const vr = JSON.parse(fs.readFileSync(path.join(dir, "verify-results.json"), "utf-8"));
  vr.results.find((x) => x.nn === 1).translationSha = sha12Of(tp);
  fs.writeFileSync(path.join(dir, "verify-results.json"), JSON.stringify(vr), "utf-8");
}
// 推到"两轮已记、上一批是 mark 那一版"的状态：第 1 轮派 s2 × 4 维 → 同一处再修 → 第 2 轮（sha 变了，算新的一轮）
function toTwoRounds(dir) {
  pushToFreeze(dir);
  freezeFix(dir);
  assert.equal(run(dir, { verb: "dispatch" }).exitCode, 0, "前置：第 1 轮派发");
  freezeFixAgain(dir, "·二");
  assert.equal(run(dir, { verb: "dispatch" }).exitCode, 0, "前置：第 2 轮派发");
  assert.equal(freezeRoundsOf(dir), 2, "前置：两轮都记了");
}

test("TG1-1 【改前红】冻结窗里同一批原样重派不记轮：连派两次，freeze-round 恰 1 条（改前 2 条）；重派照样物化与落 dispatch 事件；人话那句在场，--json 的 state.freezeRedispatch 同出", () => {
  const dir = makeWorkdir(1);
  try {
    pushToFreeze(dir);
    freezeFix(dir);
    let r = run(dir, { verb: "dispatch" });
    assert.equal(r.exitCode, 0);
    assert.equal(r.queue.q.length, 4, "s2 × 4 维补审单元");
    assert.equal(freezeRoundsOf(dir), 1, "第一批照记一轮");
    assert.equal(r.state.freezeRedispatch, undefined, "第一批不是重派——没有这个字段（--json 不多出键）");
    assert.ok(!r.statusText.includes("同一轮重派"), "第一批的人话没有那句");
    r = run(dir, { verb: "dispatch" });
    assert.equal(r.exitCode, 0, "重派照常");
    assert.equal(fs.readdirSync(path.join(dir, "staging")).length, 4, "重派照样物化 4 个单元");
    assert.equal(freezeRoundsOf(dir), 1, "同一轮重派不记轮：freeze-round 仍恰 1 条（改前 2 条）");
    assert.equal(readEvents(dir).filter((e) => e.ev === "dispatch").length, 8, "重派的 4 条 dispatch 事件照落");
    assert.equal(r.state.counters.freezeRounds, 1, "--json：计数器不涨");
    assert.deepEqual(r.state.freezeRedispatch, { units: 4, round: 1 }, "--json：同一轮重派的事实");
    assert.ok(r.statusText.includes("本轮 4 个单元都是第 1 轮已派过的——同一轮重派，不占冻结窗补审轮（已 1/2）"), "人话那句在场：\n" + r.statusText.split("\n").filter((l) => l.includes("冻结窗") || l.includes("补审轮")).join("\n"));
    assert.ok(!r.state.warnings.some((w) => w.includes("人话自检失配")), "人话自检没有失配：" + JSON.stringify(r.state.warnings));
    assert.ok(!r.state.warnings.some((w) => w.includes("同一轮重派")), "这不是告警——不进 warnings");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TG1-2 判新单元（不记的边界）：顺序变了集合没变、重派子集、记过之后再派整批 → 都不算新单元；第一批之前事件流里已有非冻结窗的派发 → 第一批照记", () => {
  assert.deepEqual(newFreezeUnits(THROUGH_FIRST, [...WSP_SECOND].reverse()), [], "顺序变了集合没变 → 不记");
  assert.deepEqual(newFreezeUnits(THROUGH_FIRST, WSP_SECOND.slice(0, 4)), [], "重派子集 → 不记");
  assert.deepEqual(newFreezeUnits(wspEvents, WSP_FIRST), [], "记过两轮之后再派整批（与上一批相同）→ 不记");
  const nonFreeze = DIMS.map((dim, i) => ({ t: "2026-11-05T15:00:00.000Z", ev: "dispatch", nn: 1, dim, sec: null, detail: JSON.stringify({ sha: "whole" + i }) }));
  assert.equal(lastFreezeBatch(nonFreeze), null, "没有 freeze-round → 没有上一批");
  assert.deepEqual(newFreezeUnits(nonFreeze, WSP_FIRST), WSP_FIRST, "第一批冻结派发之前已有非冻结窗的派发 → 照记（12 个都是新单元）");
});

test("TG1-3 判新单元（记的边界）：同一处修了（sha 变）再派 → 记；预放的裸 freeze-round、凑不齐的上一批 → 当没有上一批，照记", () => {
  const fixed = WSP_SECOND.map((u, i) => (i === 0 ? { ...u, sha: "ffffffffffff" } : u));
  assert.deepEqual(newFreezeUnits(THROUGH_FIRST, fixed), [fixed[0]], "12 个里只有一处修了 → 那一处是新单元，记一轮");
  const bare = [{ ev: "freeze-round", units: 4 }, { ev: "freeze-round", units: 4 }];
  assert.equal(lastFreezeBatch(bare), null, "裸 freeze-round 前面没有 dispatch → 没有上一批");
  assert.deepEqual(newFreezeUnits(bare, WSP_SECOND), WSP_SECOND, "→ 全是新单元，照记");
  const short = [{ ev: "dispatch", nn: 1, dim: "accuracy", sec: "s1", detail: JSON.stringify({ sha: "aaaaaaaaaaaa" }) }, { ev: "freeze-round", units: 4 }];
  assert.equal(lastFreezeBatch(short), null, "紧邻的 dispatch 不足 units 条 → 没有上一批");
  assert.deepEqual(newFreezeUnits(short, WSP_SECOND), WSP_SECOND, "→ 照记");
  const gapped = [...wspEvents.slice(1, 13), { ev: "resume" }, { ev: "freeze-round", units: 12 }];
  assert.equal(lastFreezeBatch(gapped), null, "freeze-round 之前紧邻的不全是那 12 条 dispatch → 没有上一批");
  assert.deepEqual(newFreezeUnits(gapped, WSP_SECOND), WSP_SECOND, "→ 照记");
});

test("TG1-4 硬门改序：2/2 时原样重派放行（不 exit 3、不再记轮，人话写「已 2/2」）；上一轮里同一处修了再派 → sha 变了，算第 2 轮", () => {
  const dir = makeWorkdir(1);
  try {
    toTwoRounds(dir);
    const r = run(dir, { verb: "dispatch" });
    assert.equal(r.exitCode, 0, "2/2 时原样重派放行（改前 exit 3）：" + JSON.stringify(r.errors));
    assert.equal(fs.readdirSync(path.join(dir, "staging")).length, 4, "照常物化");
    assert.equal(freezeRoundsOf(dir), 2, "不再记轮");
    assert.ok(!fs.existsSync(path.join(dir, "pending.md")), "没有 pending.md");
    assert.deepEqual(r.state.freezeRedispatch, { units: 4, round: 2 }, "--json：第 2 轮的重派");
    assert.ok(r.statusText.includes("本轮 4 个单元都是第 2 轮已派过的——同一轮重派，不占冻结窗补审轮（已 2/2）"), "人话那句带「已 2/2」");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TG1-5 硬门照旧：2/2 时有新单元（同一处又修了一次）→ exit 3 + pending.md + 不物化 + 不追加事件", () => {
  const dir = makeWorkdir(1);
  try {
    toTwoRounds(dir);
    freezeFixAgain(dir, "·三");
    const before = readEvents(dir).length;
    const r = run(dir, { verb: "dispatch" });
    assert.equal(r.exitCode, 3, "有新单元且已 2 轮 → 硬门拒绝");
    assert.ok(fs.readFileSync(path.join(dir, "pending.md"), "utf-8").includes("冻结窗补审轮超限"), "pending.md 上报");
    assert.equal(readEvents(dir).filter((e) => e.ev === "dispatch").length, 8, "不追加派发事件");
    assert.equal(freezeRoundsOf(dir), 2, "不记轮");
    assert.ok(readEvents(dir).length > before && readEvents(dir).some((e) => e.ev === "suspend"), "只落 suspend 事件");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TG1-6 真实数据：wsp 事件流的节选喂纯函数——第一批记；其后的原样重派不记（按位置取上一批，不按时间戳）", () => {
  assert.deepEqual(newFreezeUnits(wspEvents.slice(0, 1), WSP_FIRST), WSP_FIRST, "只喂到第一批之前，再派第一批 → 12 个都是新单元，记");
  assert.deepEqual(newFreezeUnits(THROUGH_FIRST, WSP_SECOND), [], "喂到第一条 freeze-round，再派第二批（与第一批逐条相同）→ 不记");
  const prev = lastFreezeBatch(THROUGH_FIRST);
  assert.equal(prev?.length, 12, "上一批 = 第一批的 12 条");
  assert.equal(prev[0].t, "2026-11-05T15:41:19.095Z", "按位置取：跨毫秒的首条也在上一批里");
  assert.notEqual(prev[0].t, prev.at(-1).t, "夹具自检：这一批确实跨毫秒（按时间戳取会漏掉首条）");
  const last = lastFreezeBatch(wspEvents);
  assert.equal(last?.length, 12, "整段喂完 → 上一批是第二批");
  assert.equal(last[0].t, "2026-11-05T15:41:25.347Z", "第二批同样跨毫秒（首条 .347，其余 .348）");
});

test("GR4 ENG-2 目录 fsync：appendEvents 后对 events.jsonl 所在目录有 fsync 调用（行为级断言）", () => {
  const dir = makeWorkdir(1);
  try {
    const fsyncedPaths = [];
    const fdPaths = new Map();
    const origOpen = fs.openSync;
    const origFsync = fs.fsyncSync;
    fs.openSync = function (p, ...rest) {
      const fd = origOpen.call(fs, p, ...rest);
      fdPaths.set(fd, String(p));
      return fd;
    };
    fs.fsyncSync = function (fd, ...rest) {
      if (fdPaths.has(fd)) fsyncedPaths.push(fdPaths.get(fd));
      return origFsync.call(fs, fd, ...rest);
    };
    try {
      appendEvents(dir, { ev: "resume" });
    } finally {
      fs.openSync = origOpen; // patch 还原（finally）
      fs.fsyncSync = origFsync;
    }
    const dirPath = path.dirname(path.join(dir, "events.jsonl"));
    assert.ok(fsyncedPaths.includes(dirPath), `rename 后须 fsync events.jsonl 所在目录（实 fsync 路径：${fsyncedPaths.join(", ")}）`);
    assert.ok(fsyncedPaths.includes(path.join(dir, "events.jsonl.tmp")), "tmp 内容 fsync 仍在（写入语义不回退）");
    assert.equal(readEvents(dir).length, 1, "追加本身不受影响");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("GR5 S3⑤ symlink 防呆：经 symlink 调用 status/handoff → exit 4 + stderr 警示；直连不受影响", () => {
  // 纯函数口径：真实路径 → null；缺文件（realpath 失败）→ null 不误伤
  assert.equal(symlinkCliGuard(SCRIPT), null, "真实路径直连不命中");
  assert.equal(symlinkCliGuard(path.join(os.tmpdir(), "gr5-no-such-file.mjs")), null, "realpath 失败不误伤");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gr5-"));
  try {
    const fake = path.join(tmp, "fake-status.mjs");
    fs.symlinkSync(SCRIPT, fake);
    const g = symlinkCliGuard(fake);
    assert.ok(g && g.real === SCRIPT, "命中并披露真实路径");
    assert.ok(g.msg.includes("symlink 防呆") && g.msg.includes(SCRIPT), "msg 含警示与真实路径");
    const r = spawnSync(process.execPath, [fake, "--help"], { encoding: "utf-8" });
    assert.equal(r.status, 4, "经 symlink 调用须 exit 4（防 no-op 假绿）");
    assert.ok(r.stderr.includes("symlink 防呆"), "stderr 警示在场");
    assert.ok(!r.stdout.includes("status.mjs —"), "--help 未被放行（守卫先于 CLI 入口）");
    // handoff.mjs 同法一遍（第二脚本抽查——其余 9 个接同一守卫模块）
    const fakeH = path.join(tmp, "fake-handoff.mjs");
    fs.symlinkSync(HANDOFF_SCRIPT, fakeH);
    const r2 = spawnSync(process.execPath, [fakeH, "--help"], { encoding: "utf-8" });
    assert.equal(r2.status, 4);
    assert.ok(r2.stderr.includes("symlink 防呆"));
    // 真实路径直接调用不受影响：既有 227 用例（CLI 冒烟走真实 SCRIPT）即证，不重复
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("GR6 ENG-4 预算收尾 session-end：--budget 1 dispatch → exit 0 不物化 + session-end(budget:1)；重读计数器归零", () => {
  const dir = makeWorkdir(1);
  try {
    pushThroughVerify(dir, 1);
    appendEvents(dir, { ev: "dispatch", nn: 1, dim: "accuracy", sec: null }); // 夹具先派 1 单元（本会话窗）
    assert.equal(deriveCounters(readEvents(dir)).dispatchedSinceSessionEnd, 1, "前置：窗内已 1 单元");
    const r = run(dir, { verb: "dispatch", budget: 1 });
    assert.equal(r.exitCode, 0, "预算到点 = 干净退出点（exit 0）");
    assert.equal(r.queue.dispatch.length, 0, "不物化");
    assert.ok(!fs.existsSync(path.join(dir, "staging")) || fs.readdirSync(path.join(dir, "staging")).length === 0, "无暂存");
    const evs = readEvents(dir);
    const se = evs.filter((e) => e.ev === "session-end");
    assert.equal(se.length, 1, "session-end 恰一条（一次性）");
    assert.equal(se[0].detail, "budget:1");
    // R14 跨会话复位自此真正工作：重读事件流推导 → 窗计数归零
    assert.equal(deriveCounters(readEvents(dir)).dispatchedSinceSessionEnd, 0, "跨会话复位生效");
    assert.ok(r.statusText.includes("干净退出点"), "人话仍按已渲染口径（预算退出点文案不重推导）");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- S3b riders：A2 守卫 env 解析 / E2 free locale / A3 守卫注行 / A4 resume 消解 / E3+Q3 目录 fsync ----------

test("A2 parseGuardEnv 纯函数：空串/纯空白视同缺省（null）；\"500\"/\"12.5\" 合法——勿用 isInteger 收紧", () => {
  // 纯函数正反例（修复形态限定：空/空白=缺省；可解析有限数=值）
  assert.equal(parseGuardEnv(""), null, "空串 = 缺省（原 Number(\"\")=0 → RAM 假 exit 4 / 水位假 0%）");
  assert.equal(parseGuardEnv("   "), null, "纯空白 = 缺省");
  assert.equal(parseGuardEnv("\t \n"), null, "混空白 = 缺省");
  assert.equal(parseGuardEnv(undefined), null, "未设置 = 缺省");
  assert.equal(parseGuardEnv("500"), 500, "整数合法");
  assert.equal(parseGuardEnv("12.5"), 12.5, "小数合法（isInteger 收紧会误拒——禁止）");
  assert.equal(parseGuardEnv(" 20 "), 20, "带空白包裹的合法数可解析");
  assert.equal(parseGuardEnv("abc"), null, "不可解析 = 缺省");
  // 信号函数消费（原缺陷路径：Number(\"\")=0 → 0<500 假拒绝 / 0<20 假水位）
  const savedRam = process.env.GUARD_RAM_MB;
  const savedCtx = process.env.GUARD_CTX_PCT;
  try {
    process.env.GUARD_RAM_MB = "";
    process.env.GUARD_CTX_PCT = "";
    assert.notEqual(availableRamMb(), 0, "GUARD_RAM_MB=\"\" 视同缺省——不返回假性 0（走 free/os.freemem 真值）");
    assert.equal(ctxPctFromEnv(), null, "GUARD_CTX_PCT=\"\" 视同缺省 → null（不假性 0%）");
    process.env.GUARD_RAM_MB = "   ";
    process.env.GUARD_CTX_PCT = "   ";
    assert.notEqual(availableRamMb(), 0, "纯空白同缺省");
    assert.equal(ctxPctFromEnv(), null, "纯空白同缺省");
  } finally {
    if (savedRam === undefined) delete process.env.GUARD_RAM_MB; else process.env.GUARD_RAM_MB = savedRam;
    if (savedCtx === undefined) delete process.env.GUARD_CTX_PCT; else process.env.GUARD_CTX_PCT = savedCtx;
  }
});

test("A2 集成行：子进程 GUARD_CTX_PCT=\"\" 走缺省 WARN 放行（与未注入同款；GUARD_RAM_MB=\"\" 不假 exit 4）", () => {
  const dir = makeWorkdir(1);
  try {
    pushThroughVerify(dir, 1);
    // GUARD_CTX_PCT 空串 = 缺省 WARN 放行（原假性 0% → 假水位退出不物化）
    const r = cli(dir, ["--verb", "dispatch", "--json"], { GUARD_CTX_PCT: "" });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(fs.readdirSync(path.join(dir, "staging")).length, 4, "空串水位不拦物化");
    const j = JSON.parse(r.stdout);
    assert.ok(j.state.warnings.some((w) => w.includes("水位信号缺省")), "--json warnings 含缺省 WARN（与未注入同款）");
    // GUARD_RAM_MB 空串 = 缺省放行（原假性 0MB → 假 exit 4）
    const dir2 = makeWorkdir(1);
    try {
      pushThroughVerify(dir2, 1);
      const r2 = cli(dir2, ["--verb", "dispatch"], { GUARD_RAM_MB: "" });
      assert.equal(r2.status, 0, "GUARD_RAM_MB=\"\" 不假 exit 4（走真实读数）\n" + r2.stdout + r2.stderr);
      assert.equal(fs.readdirSync(path.join(dir2, "staging")).length, 4, "照常物化");
    } finally {
      fs.rmSync(dir2, { recursive: true, force: true });
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("E2 availableRamMb free -m 解析钉 LC_ALL=C：PATH 注入探针 free——非 C 环境输出本地化列形则不可判，C 形态可判", () => {
  const bin = fs.mkdtempSync(path.join(os.tmpdir(), "e2free-"));
  try {
    // 探针 free：LC_ALL=C 时输出标准 C 列形（available=777）；否则输出本地化形态（表头译化
    // + 逗号小数）——模拟非 C locale 下 free 的真实风险（E2 缺陷场景）。修复后 spawn 恒带
    // LC_ALL=C → 探针恒走 C 分支 → 解析出 777；未带则走本地化分支 → 解析失败退 os.freemem。
    fs.writeFileSync(path.join(bin, "free"), [
      "#!/usr/bin/env bash",
      'if [ "$LC_ALL" = "C" ]; then',
      '  printf "               total        used        free      shared  buff/cache   available\n"',
      '  printf "Mem:           1000         200         100           0          100         777\n"',
      "else",
      '  printf "              总计         已用         空闲      共享    缓冲/缓存    可用\n"',
      '  printf "Mem:           1.000         200         100           0          100       777,5\n"',
      "fi",
      "",
    ].join("\n"), "utf-8");
    fs.chmodSync(path.join(bin, "free"), 0o755);
    const savedPath = process.env.PATH;
    const savedRam = process.env.GUARD_RAM_MB;
    try {
      process.env.PATH = `${bin}:${process.env.PATH}`;
      delete process.env.GUARD_RAM_MB;
      const v = availableRamMb();
      assert.equal(v, 777, `free 输出须以 LC_ALL=C 解析（available 列 777；实得 ${v} = 非 C 分支解析失败退 os.freemem——E2 缺陷形态）`);
    } finally {
      process.env.PATH = savedPath;
      if (savedRam === undefined) delete process.env.GUARD_RAM_MB; else process.env.GUARD_RAM_MB = savedRam;
    }
  } finally {
    fs.rmSync(bin, { recursive: true, force: true });
  }
});

test("A3 守卫/水位出口动作指令段镜像注行：RAM/ctx 分支各带\"注：…本轮不派发\"行；yaml 结构不动（头行+空清单形态保持）；常态无注行", () => {
  const dir = makeWorkdir(1);
  try {
    pushThroughVerify(dir, 1);
    // RAM 守卫出口：动作段 yaml（step: review 头行 + 空清单）保持 + 注行在场
    const r = cli(dir, ["--verb", "dispatch"], { GUARD_RAM_MB: "1" });
    assert.equal(r.status, 4);
    const md = fs.readFileSync(path.join(dir, "status.md"), "utf-8");
    const actionSec = md.slice(md.indexOf("## 动作指令"));
    assert.ok(actionSec.includes("```yaml") && actionSec.includes("step: review"), "yaml 结构不动（S3 前默认预览既有形态：头行+空清单）");
    assert.equal(actionSec.split("\n").filter((l) => /^- in: /.test(l)).length, 0, "守卫出口空清单（不物化）");
    assert.ok(actionSec.includes("注：RAM 守卫拒绝派发（S3①），本轮不派发"), "RAM 注行镜像 overBudget 注行形态");
    // 水位出口：同款注行
    const dir2 = makeWorkdir(1);
    try {
      pushThroughVerify(dir2, 1);
      const r2 = cli(dir2, ["--verb", "dispatch"], { GUARD_CTX_PCT: "5" });
      assert.equal(r2.status, 0);
      const md2 = fs.readFileSync(path.join(dir2, "status.md"), "utf-8");
      assert.ok(md2.slice(md2.indexOf("## 动作指令")).includes("注：上下文水位退出（S3②），本轮不派发"), "水位注行在场");
    } finally {
      fs.rmSync(dir2, { recursive: true, force: true });
    }
    // 常态（正常派发/只读渲染）：无守卫注行（不误挂）
    const dir3 = makeWorkdir(1);
    try {
      pushThroughVerify(dir3, 1);
      run(dir3, { verb: "dispatch" });
      assert.ok(!fs.readFileSync(path.join(dir3, "status.md"), "utf-8").includes("本轮不派发"), "常态无注行");
    } finally {
      fs.rmSync(dir3, { recursive: true, force: true });
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("A4 suspendUnresolved 消解集含 resume：[suspend,resume]→已消解；[suspend,resume,suspend]→再次未消解；reconcileSuspend 同判", () => {
  const dir = makeWorkdir(1);
  try {
    // 正例：suspend（无载荷历史形态）→ resume（verb continue 对无 pending 挂起史落的事件）→ 已消解
    appendEvents(dir, [{ ev: "suspend", detail: "legacy-run" }, { ev: "resume" }]);
    let r = run(dir, {});
    assert.equal(r.state.suspendUnresolved, false, "[suspend,resume] → 已消解（原消解集缺 resume：\"继续翻译\"后仍按挂起卡菜单）");
    assert.ok(!r.statusText.includes("挂起史未消解"), "人话段不出挂起史菜单");
    assert.ok(!fs.existsSync(path.join(dir, "pending.md")), "reconcileSuspend 不重建（已消解）");
    // 防修过头（反例）：再次 suspend → 重新未消解
    appendEvents(dir, { ev: "suspend", detail: "second-run" });
    r = run(dir, {});
    assert.equal(r.state.suspendUnresolved, true, "[suspend,resume,suspend] → 再次未消解（resume 不前向豁免后续 suspend）");
    assert.ok(r.statusText.includes("挂起史未消解"), "菜单兜底恢复");
    // 既有消解事件不回归：pending-clear / unseal / restart 照旧消解
    for (const ev of ["pending-clear", "unseal", "restart"]) {
      appendEvents(dir, { ev: "resume" }); // 先制造未消解？——直接追 suspend 后接消解事件
      appendEvents(dir, { ev: "suspend", detail: `pre-${ev}` });
      appendEvents(dir, { ev });
      r = run(dir, {});
      assert.equal(r.state.suspendUnresolved, false, `既有消解事件 ${ev} 不回归`);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("E3+Q3 目录 fsync 抛错（平台不支持形态）：appendEvents 仍成功（Q3 catch 分支）且目录 fd 必 closeSync（E3 无泄漏）", () => {
  const dir = makeWorkdir(1);
  try {
    const fdPaths = new Map();
    const closedPaths = [];
    const dirPath = path.dirname(path.join(dir, "events.jsonl"));
    const origOpen = fs.openSync;
    const origFsync = fs.fsyncSync;
    const origClose = fs.closeSync;
    fs.openSync = function (p, ...rest) {
      const fd = origOpen.call(fs, p, ...rest);
      fdPaths.set(fd, String(p));
      return fd;
    };
    fs.fsyncSync = function (fd, ...rest) {
      if (fdPaths.get(fd) === dirPath) throw new Error("EISDIR-fsync-unsupported（探针：目录 fsync 平台不支持）");
      return origFsync.call(fs, fd, ...rest);
    };
    fs.closeSync = function (fd, ...rest) {
      if (fdPaths.has(fd)) closedPaths.push(fdPaths.get(fd));
      return origClose.call(fs, fd, ...rest);
    };
    try {
      appendEvents(dir, { ev: "resume" }); // Q3：目录 fsync 抛错 → best-effort catch → 追加仍成功
      assert.equal(readEvents(dir).length, 1, "appendEvents 成功（目录 fsync 抛错被容错，事件照常落流）");
      assert.ok(closedPaths.includes(dirPath), "E3：目录 fd 已 closeSync（原 fsync 抛出时 closeSync 被 catch 吞 → fd 泄漏一次/调用）");
      assert.ok(closedPaths.includes(path.join(dir, "events.jsonl.tmp")), "内容 fd close 不回归");
      // 连发两次：每次调用的目录 fd 都关闭（无累积泄漏）
      appendEvents(dir, { ev: "resume" });
      assert.equal(closedPaths.filter((p) => p === dirPath).length, 2, "逐调用关闭（无累积）");
      assert.equal(readEvents(dir).length, 2, "两次追加均成功");
    } finally {
      fs.openSync = origOpen;
      fs.fsyncSync = origFsync;
      fs.closeSync = origClose;
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- TC-B-04（S20）回传聚合与投影变更提示（TB7）----------
//
// 夹具：3 chunk 全部 done（ready-merge）+ 术语表 glossary-testdoc.md + 落盘投影（handoff.mjs renderProjection 真格式）
// + 校验记录带 projectionSha（TC-B-03 起 verify-mech 写；这里直接对齐到落盘正文的 sha）。译文里带上各条回传的译法——
// S18 先判 stale（译法不在译文里），译法不进译文就轮不到 unmerged / conflict。

const GLOSSARY_V1 = "| English | Translation | Context |\n|---|---|---|---|\n| gigafactory | 超级工厂 | |\n| alpha | 阿尔法 | |\n";
const PROJ_ENTRIES = [["gigafactory", "超级工厂"], ["alpha", "阿尔法"]];
const RET_TEXT = (n) =>
  `## 一\n\n第 ${n} 块段一：术语 alpha 保留。工厂是超级工厂还是千兆工厂，零件是小部件、部件、小玩意。\n\n## 二\n\n段二：数字 42 与单位 3km 保持。\n\n## 三\n\n段三：结尾。`;
const sha12Text = (s) => crypto.createHash("sha1").update(s, "utf-8").digest("hex").slice(0, 12);
const glossaryPath = (dir) => path.join(dir, "glossary-testdoc.md");
const projPath = (dir, n) => path.join(dir, "handoff", `projection-chunk-${nn2(n)}.md`);

// 写 chunk n 的落盘投影（真格式；锚行带术语表 sha，正文 = 机器生成行 + 条目行）
function writeProjection(dir, n, { glossarySha = sha12Text(GLOSSARY_V1), entries = PROJ_ENTRIES } = {}) {
  const proj = renderProjection(entries.map(([en, zh]) => ({ en, zh, aliases: [] })), { glossarySha, chunkSha: "000000000000", nn: n });
  fs.mkdirSync(path.join(dir, "handoff"), { recursive: true });
  fs.writeFileSync(projPath(dir, n), proj, "utf-8");
  return proj;
}
// 改校验记录的字段（值为 undefined = 删键——造"升级前的旧记录"）
function setRecord(dir, n, fields) {
  const p = path.join(dir, "verify-results.json");
  const vr = JSON.parse(fs.readFileSync(p, "utf-8"));
  const rec = vr.results.find((x) => x.nn === n);
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined) delete rec[k];
    else rec[k] = v;
  }
  fs.writeFileSync(p, JSON.stringify(vr), "utf-8");
}
// 记录的 projectionSha 对齐到落盘正文的 sha（= verify-mech 带 --projection 复检后写回的值）
const alignRecord = (dir, n) => setRecord(dir, n, { projectionSha: sha12Text(projectionBody(fs.readFileSync(projPath(dir, n), "utf-8"))) });
// TB7 共用前置：三 chunk 全 done、术语表 V1、落盘投影与记录对齐——投影三条与回传类零 ⚠ 的基线
function seedTb7(dir) {
  for (const n of [1, 2, 3]) {
    pushThroughVerify(dir, n, RET_TEXT(n));
    writeReviews(dir, n);
    writeProjection(dir, n);
    alignRecord(dir, n);
  }
  fs.writeFileSync(glossaryPath(dir), GLOSSARY_V1, "utf-8");
}
// 回传件（text 为 null = 删）；file 可传不合规的名字
function returnFile(dir, file, text) {
  const p = path.join(dir, "termbase", file);
  if (text == null) return fs.rmSync(p, { force: true });
  fs.mkdirSync(path.join(dir, "termbase"), { recursive: true });
  fs.writeFileSync(p, text, "utf-8");
}
// S20 的 ⚠ 行（前缀与其余 WARN 不重叠）
const S20_W_RE = /^(?:译者回传|回传台账 c\d|termbase\/|术语表已变更|chunk [0-9、]+ 的机械校验没带投影|chunk \d{2,3} (?:译者回传|的投影在它校验之后变了|缺落盘投影))/;
const s20 = (state) => state.warnings.filter((w) => S20_W_RE.test(w));
const UNMERGED = (n, per) => `译者回传未归并 ${n} 条（${per}）——逐条归并：入 glossary 行 / keep-list 条目 / ignored 带理由；再重跑 handoff.mjs 与这些 chunk 的 Step 5`;
const CONFLICT_W = (nn, zh) => `chunk ${nn} 译者回传与术语表不一致：「gigafactory」已登记为「超级工厂」，本 chunk 译「${zh}」——改译文；或把「${zh}」加为别名并复检其它 chunk`;
const STALE_W = (nn) => `chunk ${nn} 译者回传的译法不在译文里：「LoRA」译「低秩适配」——回传件是译文的台账，改了译文就同步改它`;
const BAD_W = (nn, line) => `回传台账 c${nn} 有解析不了的行：${line}——每行写成 \`English :: 译法\``;
const STRAY_W = (file) => `termbase/${file} 不是回传台账的命名（return-chunk-<NN>.md，NN 两位补零且在 manifest 里）——改名或删除`;
const NO_PROJ_W = (list) => `chunk ${list} 的机械校验没带投影（R8-c 未执行）——带 --projection 重跑`;
const GLOSSARY_STALE_W = "术语表已变更，投影未重生成——重跑 handoff.mjs";
const CHANGED_W = (nn) => `chunk ${nn} 的投影在它校验之后变了（术语表变更）——复检 verify-mech（带 --projection）`;
const MISSING_W = (nn) => `chunk ${nn} 缺落盘投影——重跑 handoff.mjs`;
const EMPTY_RETURNS = { unmerged: [], conflict: [], stale: [], merged: [], bad: [], returnsStray: [] };
// --json 通道（子进程）取 state
function jsonState(dir) {
  const cli = spawnSync(process.execPath, [SCRIPT, dir, "--json"], { encoding: "utf-8" });
  assert.equal(cli.status, 0, cli.stdout + cli.stderr);
  return JSON.parse(cli.stdout).state;
}

test("TB7-1 未归并：⚠ 汇总恰一条（总条数 + 逐 chunk 计数）、阶段不动、--json 的 returns 列全；ignored 理由为空的 why；逐条归并后汇总消失", () => {
  const dir = makeWorkdir3();
  try {
    seedTb7(dir);
    assert.deepEqual(s20(run(dir, {}).state), [], "前置：投影三条与回传类零 ⚠");
    returnFile(dir, "return-chunk-01.md", "# 注释行忽略\ngigafactory :: 超级工厂\nwidget :: 小部件\n");
    returnFile(dir, "return-chunk-02.md", "widget :: 部件\ngizmo :: 小玩意\n");
    let r = run(dir, {});
    assert.equal(r.exitCode, 0, r.errors?.join(";"));
    assert.deepEqual(s20(r.state), [UNMERGED(3, "c01 1、c02 2")], "未归并只出一条汇总（按 chunk 号列计数）");
    assert.deepEqual(r.state.returns, {
      ...EMPTY_RETURNS,
      unmerged: [
        { nn: 1, en: "widget", zh: "小部件", why: "未归并" },
        { nn: 2, en: "widget", zh: "部件", why: "未归并" },
        { nn: 2, en: "gizmo", zh: "小玩意", why: "未归并" },
      ],
      merged: [{ nn: 1, en: "gigafactory", zh: "超级工厂", where: "glossary" }],
    });
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "未归并只提示（硬判在 Step 5 / 终检）");
    assert.equal(r.state.global, "ready-merge");
    assert.ok(r.statusText.includes(`⚠ ${UNMERGED(3, "c01 1、c02 2")}`), "人话段 ⚠ 行");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), [], "⚠ 行数断言自洽");
    const j = jsonState(dir);
    assert.deepEqual(j.returns, r.state.returns, "--json 的 state.returns 同源（含 bad 与 returnsStray）");
    assert.deepEqual(j.warnings, r.state.warnings, "--json 的 warnings 同源");
    // ignored 有键但理由为空 → 仍未归并，why 标出（S18）
    fs.writeFileSync(path.join(dir, "keep-list-testdoc.json"), JSON.stringify({ ignored: [{ term: "gizmo", reason: "  " }] }), "utf-8");
    r = run(dir, {});
    assert.equal(r.state.returns.unmerged.length, 3, "理由为空不算终态");
    assert.equal(r.state.returns.unmerged[2].why, "ignored 理由为空");
    assert.deepEqual(s20(r.state), [UNMERGED(3, "c01 1、c02 2")], "汇总条数不变");
    // 反例：按 S18 逐条归并（keep-list 三列表 + ignored 带理由）→ 汇总消失
    fs.writeFileSync(path.join(dir, "keep-list-testdoc.json"), JSON.stringify({ keep: ["widget"], ignored: [{ term: "gizmo", reason: "普通词组，不是术语" }] }), "utf-8");
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [], "归并后无回传类 ⚠");
    assert.deepEqual(r.state.returns.unmerged, []);
    assert.deepEqual(r.state.returns.merged.map((m) => [m.nn, m.en, m.where]), [[1, "gigafactory", "glossary"], [1, "widget", "keep-list"], [2, "widget", "keep-list"], [2, "gizmo", "ignored"]]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TB7-2 与表不一致：每条一行（S19 文案 + chunk 号）、returns.conflict 带 zhMain、阶段不动；译法改回主译名或入别名 → 消失（改表后只剩投影未重生成）", () => {
  const dir = makeWorkdir3();
  try {
    seedTb7(dir);
    returnFile(dir, "return-chunk-01.md", "gigafactory :: 千兆工厂\n");
    returnFile(dir, "return-chunk-03.md", "gigafactory :: 千兆工厂\n");
    let r = run(dir, {});
    assert.deepEqual(s20(r.state), [CONFLICT_W("01", "千兆工厂"), CONFLICT_W("03", "千兆工厂")], "按 chunk 号升序每条一行");
    assert.deepEqual(r.state.returns.conflict, [
      { nn: 1, en: "gigafactory", zh: "千兆工厂", why: "与表不一致", zhMain: "超级工厂" },
      { nn: 3, en: "gigafactory", zh: "千兆工厂", why: "与表不一致", zhMain: "超级工厂" },
    ]);
    assert.deepEqual(r.state.returns.unmerged, [], "已入表的英文不算未归并");
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "与表不一致在 status 只提示");
    // 反例 a：chunk 01 译法改回主译名 → merged，只剩 chunk 03 那行
    returnFile(dir, "return-chunk-01.md", "gigafactory :: 超级工厂\n");
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [CONFLICT_W("03", "千兆工厂")]);
    assert.deepEqual(r.state.returns.merged, [{ nn: 1, en: "gigafactory", zh: "超级工厂", where: "glossary" }]);
    // 反例 b：译法入别名（术语表多义词的既有机制）→ 不一致消失；改了术语表 → 投影未重生成那一条在场（落盘投影仍是旧表渲染的）
    fs.writeFileSync(glossaryPath(dir), GLOSSARY_V1.replace("| gigafactory | 超级工厂 | |", "| gigafactory | 超级工厂 / 千兆工厂 | |"), "utf-8");
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [GLOSSARY_STALE_W], "不一致消失；只剩术语表已变更的提示");
    assert.deepEqual(r.state.returns.conflict, []);
    assert.deepEqual(r.state.returns.merged.map((m) => m.where), ["glossary", "glossary"]);
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "只改表、投影正文没变 → 阶段不动");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TB7-3 不在译文里：每条一行（S19 文案 + chunk 号）、returns.stale；译法进了译文 → 不再 stale（落 unmerged）；阶段不动", () => {
  const dir = makeWorkdir3();
  try {
    seedTb7(dir);
    returnFile(dir, "return-chunk-02.md", "LoRA :: 低秩适配\n");
    returnFile(dir, "return-chunk-03.md", "LoRA :: 低秩适配\nwidget :: 部件\n");
    let r = run(dir, {});
    assert.deepEqual(s20(r.state), [UNMERGED(1, "c03 1"), STALE_W("02"), STALE_W("03")], "未归并汇总在前、stale 逐条在后（按 chunk 号）");
    assert.deepEqual(r.state.returns.stale, [
      { nn: 2, en: "LoRA", zh: "低秩适配", why: "不在译文里" },
      { nn: 3, en: "LoRA", zh: "低秩适配", why: "不在译文里" },
    ]);
    assert.deepEqual(r.state.returns.unmerged, [{ nn: 3, en: "widget", zh: "部件", why: "未归并" }]);
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "不在译文里在 status 只提示");
    // 反例：chunk 02 译文写进这个译法（修复后按新 sha 重过校验 + 报告重写）→ chunk 02 不再 stale；LoRA 不在表里 → 落未归并
    fs.writeFileSync(transPath(dir, 2), RET_TEXT(2).replace("结尾。", "结尾：低秩适配。"), "utf-8");
    reVerify(dir, 2);
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [UNMERGED(2, "c02 1、c03 1"), STALE_W("03")]);
    assert.deepEqual(r.state.returns.stale, [{ nn: 3, en: "LoRA", zh: "低秩适配", why: "不在译文里" }]);
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TB7-4 坏行：每行一条 ⚠（chunk 号升序、文件内行序；trim 后原文照录），returns.bad 带 chunk 号；注释行与空行忽略；改好后消失", () => {
  const dir = makeWorkdir3();
  try {
    seedTb7(dir);
    returnFile(dir, "return-chunk-01.md", "坏行甲\n");
    returnFile(dir, "return-chunk-02.md", "# 一行注释\nwidget :: 小部件\n这一行没有分隔符\n :: 空英文\n\n");
    let r = run(dir, {});
    assert.deepEqual(s20(r.state), [UNMERGED(1, "c02 1"), BAD_W("01", "坏行甲"), BAD_W("02", "这一行没有分隔符"), BAD_W("02", ":: 空英文")]);
    assert.deepEqual(r.state.returns.bad, [{ nn: 1, line: "坏行甲" }, { nn: 2, line: "这一行没有分隔符" }, { nn: 2, line: ":: 空英文" }]);
    assert.deepEqual(r.state.returns.unmerged, [{ nn: 2, en: "widget", zh: "小部件", why: "未归并" }], "坏行不影响同文件里合规行的判定");
    assert.ok(r.statusText.includes(`⚠ ${BAD_W("02", ":: 空英文")}`), "人话段 ⚠ 行");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), []);
    assert.deepEqual(jsonState(dir).returns.bad, r.state.returns.bad, "--json 通道同源");
    // 反例：坏行改成合规行 → bad 空、坏行 ⚠ 消失（新行不在表 → 进未归并汇总）
    returnFile(dir, "return-chunk-01.md", null);
    returnFile(dir, "return-chunk-02.md", "# 一行注释\nwidget :: 小部件\ngizmo :: 小玩意\n");
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [UNMERGED(2, "c02 2")]);
    assert.deepEqual(r.state.returns.bad, []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TB7-5 不合规的回传件（命名 / 不在 manifest / 还没有译文）→ 每个一行 ⚠（按文件名序）、returnsStray 记原因；候选件 candidates-* 不算；删掉后消失", () => {
  const dir = makeWorkdir3();
  try {
    seedTb7(dir);
    returnFile(dir, "return-chunk-1.md", "widget :: 小部件\n"); // 一位补零
    returnFile(dir, "return-chunk-001.md", "widget :: 小部件\n"); // 三位但 chunk 1——不是两位补零的规范形
    returnFile(dir, "return-chunk-09.md", "widget :: 小部件\n"); // 不在 manifest
    fs.rmSync(transPath(dir, 3), { force: true }); // chunk 03 还没有译文
    returnFile(dir, "return-chunk-03.md", "widget :: 小部件\n");
    returnFile(dir, "candidates-testdoc.md", "# 候选件\n- agent ×12\n");
    let r = run(dir, {});
    assert.equal(r.exitCode, 0, r.errors?.join(";"));
    assert.deepEqual(s20(r.state), [STRAY_W("return-chunk-001.md"), STRAY_W("return-chunk-03.md"), STRAY_W("return-chunk-09.md"), STRAY_W("return-chunk-1.md")]);
    assert.deepEqual(r.state.returns, {
      ...EMPTY_RETURNS,
      returnsStray: [
        { file: "return-chunk-001.md", why: "name" },
        { file: "return-chunk-03.md", why: "untranslated" },
        { file: "return-chunk-09.md", why: "manifest" },
        { file: "return-chunk-1.md", why: "name" },
      ],
    });
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "translate"], "不合规件只提示，不改阶段");
    assert.deepEqual(jsonState(dir).returns.returnsStray, r.state.returns.returnsStray, "--json 通道同源");
    // 反例：不合规的都删掉、只留候选件 → 零回传类 ⚠
    for (const f of ["return-chunk-1.md", "return-chunk-001.md", "return-chunk-09.md", "return-chunk-03.md"]) returnFile(dir, f, null);
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [], "候选件不是回传件，不出声");
    assert.deepEqual(r.state.returns, EMPTY_RETURNS);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TB7-6 projectionSha 为 null（校验没带投影）→ 一条汇总 ⚠（chunk 列表）、不当成'已变更'（阶段不动、无逐条行）；全部 null / 单 chunk 的列表形态；对齐后消失", () => {
  const dir = makeWorkdir3();
  try {
    seedTb7(dir);
    setRecord(dir, 1, { projectionSha: null });
    setRecord(dir, 2, { projectionSha: null });
    let r = run(dir, {});
    assert.deepEqual(s20(r.state), [NO_PROJ_W("01、02")], "null → 一条汇总，不是逐 chunk 的'变了'");
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "null 不触发阶段回退");
    assert.equal(r.state.global, "ready-merge");
    setRecord(dir, 3, { projectionSha: null });
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [NO_PROJ_W("01、02、03")]);
    // 反例 a：chunk 01 复检对齐 → 列表只剩 02、03
    alignRecord(dir, 1);
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [NO_PROJ_W("02、03")]);
    // 反例 b：只剩一个 → 列表无顿号；全部对齐 → 无
    alignRecord(dir, 2);
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [NO_PROJ_W("03")]);
    alignRecord(dir, 3);
    r = run(dir, {});
    assert.deepEqual(s20(r.state), []);
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TB7-7 术语表已变更而投影未重生成 → 一条 ⚠（不逐 chunk、阶段不回退——正文仍等于记录）；按新表重跑投影后消失；只有一个 chunk 的投影旧 → 仍一条", () => {
  const dir = makeWorkdir3();
  try {
    seedTb7(dir);
    const GLOSSARY_V2 = GLOSSARY_V1 + "| widget | 小部件 |\n";
    fs.writeFileSync(glossaryPath(dir), GLOSSARY_V2, "utf-8");
    let r = run(dir, {});
    assert.deepEqual(s20(r.state), [GLOSSARY_STALE_W], "三个 chunk 的投影都旧，仍只一条");
    assert.equal(r.inv.glossary.sha, sha12Text(GLOSSARY_V2), "现行 sha = sha12(术语表文件文本)");
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "锚行旧但正文没变 → 不回退");
    assert.equal(r.state.global, "ready-merge");
    assert.ok(r.statusText.includes(`⚠ ${GLOSSARY_STALE_W}`));
    // 反例：重跑 handoff（按新表重渲染；新表多的 widget 条目不在投影条目里 → 正文不变）→ 提示消失
    for (const n of [1, 2, 3]) writeProjection(dir, n, { glossarySha: sha12Text(GLOSSARY_V2) });
    r = run(dir, {});
    assert.deepEqual(s20(r.state), []);
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"]);
    // 只有一个 chunk 的投影是旧表渲染的 → 仍一条
    writeProjection(dir, 2, { glossarySha: sha12Text(GLOSSARY_V1) });
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [GLOSSARY_STALE_W]);
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TB7-8 投影正文变了 → 该 chunk 阶段回 verify（done 夹具）、全局回 per-chunk、队列给 verify 动作、每 chunk 一条 ⚠（人话 / 冷启动卡 / --json）；记录对齐后恢复；residue 不被覆盖；缺落盘投影只提示；未过 verify 的 chunk 不被拉到 verify", () => {
  const dir = makeWorkdir3();
  try {
    seedTb7(dir);
    let r = run(dir, {});
    assert.deepEqual([r.state.chunks.map((c) => c.stage), r.state.global, s20(r.state)], [["done", "done", "done"], "ready-merge", []], "前置：全 done、零 ⚠");
    // a. chunk 02 的投影多了一条（术语表变更后 handoff 重渲染）——锚行同、正文变
    writeProjection(dir, 2, { entries: [...PROJ_ENTRIES, ["widget", "小部件"]] });
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [CHANGED_W("02")]);
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "verify", "done"], "只有正文变了的 chunk 回 verify");
    assert.equal(r.state.global, "per-chunk", "全局跟着回（allDone 变假——回落发生在全局阶段推导之前）");
    assert.equal(r.queue.action.step, "verify", "队列自然给出 verify-mech 的动作");
    assert.deepEqual(r.queue.action.outputs, ["verify-results.json"]);
    assert.ok(r.statusText.includes(`⚠ ${CHANGED_W("02")}`), "人话段 ⚠ 行");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), []);
    const rd = run(dir, { verb: "dispatch" });
    assert.equal(rd.exitCode, 0, rd.errors?.join(";"));
    assert.ok(fs.readFileSync(path.join(dir, "handoff", "cold-start.md"), "utf-8").includes(`- ⚠ ${CHANGED_W("02")}`), "冷启动卡 ⚠ 行");
    const j = jsonState(dir);
    assert.equal(j.chunks[1].stage, "verify", "--json 阶段同源");
    assert.ok(j.warnings.includes(CHANGED_W("02")));
    // 反例：复检（verify-mech 带 --projection 重跑写回 projectionSha）→ 恢复 done、ready-merge、⚠ 消失
    alignRecord(dir, 2);
    r = run(dir, {});
    assert.deepEqual([r.state.chunks.map((c) => c.stage), r.state.global, s20(r.state)], [["done", "done", "done"], "ready-merge", []]);
    // b. residue 不被覆盖：chunk 02 登 residue 后投影再变 → 阶段仍 residue、提示照出；chunk 01 同时变 → 回 verify
    appendEvents(dir, { ev: "residue", nn: 2, detail: "fix-loop 3/3 超限——停修登记" });
    writeProjection(dir, 1, { entries: [...PROJ_ENTRIES, ["widget", "小部件"]] });
    writeProjection(dir, 2, { entries: [...PROJ_ENTRIES, ["gizmo", "小玩意"]] });
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [CHANGED_W("01"), CHANGED_W("02")], "residue chunk 的提示照出");
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["verify", "residue", "done"], "residue 不被覆盖回 verify");
    assert.deepEqual(r.state.residue, [2]);
    assert.equal(r.queue.action.step, "verify", "动作位让给 chunk 01（residue chunk 不回队）");
    // c. 缺落盘投影：chunk 03 的投影文件删掉 → 只提示、阶段不动（done）
    fs.rmSync(projPath(dir, 3), { force: true });
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [CHANGED_W("01"), CHANGED_W("02"), MISSING_W("03")]);
    assert.equal(r.state.chunks[2].stage, "done", "缺件不回退");
    // d. 未过 verify 的 chunk：chunk 01 的裁定文件删掉 → adjudicate；投影变 → 仍是 adjudicate（不被拉到 verify），提示照出
    fs.rmSync(path.join(dir, "adjudications", "adjudication-chunk-01.md"), { force: true });
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [CHANGED_W("01"), CHANGED_W("02"), MISSING_W("03")]);
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["adjudicate", "residue", "done"]);
    assert.equal(r.queue.action.step, "adjudicate");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TB7-9 缺键按 null（TC-B-08；裁定 §1.8 #18）：记录没有 projectionSha 键 → 与值为 null 同样出一条「没带投影」汇总 ⚠——不当成'已变更'（阶段不动、无逐条行），也不比投影头；复检对齐后消失；没有术语表的目录 → 投影头没得比、回传全落未归并；既有夹具（记录没有该键）→ 只多这一条，其余零新增 ⚠", () => {
  // a. 升级前的旧记录（没有 projectionSha 键）：按 null 处理
  const dir = makeWorkdir3();
  try {
    seedTb7(dir);
    for (const n of [1, 2, 3]) setRecord(dir, n, { projectionSha: undefined });
    let r = run(dir, {});
    assert.deepEqual(s20(r.state), [NO_PROJ_W("01、02、03")], "缺键 → 一条「没带投影」汇总，与值为 null 同");
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "不当成已变更：阶段不动");
    assert.equal(r.state.global, "ready-merge");
    assert.ok(r.statusText.includes(`⚠ ${NO_PROJ_W("01、02、03")}`), "人话段 ⚠ 行");
    // 不比投影头：落盘投影的锚行是另一个术语表的 sha，也不出「投影未重生成」
    writeProjection(dir, 1, { glossarySha: "deadbeef0001" });
    // 不比正文：chunk 02 的投影正文变了，也不出「投影在它校验之后变了」
    writeProjection(dir, 2, { entries: [...PROJ_ENTRIES, ["widget", "小部件"]] });
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [NO_PROJ_W("01、02、03")], "缺键的 chunk 只出汇总那一条");
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"]);
    // 复检对齐后：列表缩短；三个都带 sha 之后，锚行旧的 chunk 01 让「投影未重生成」出来；按现行表重渲染并复检后清零
    alignRecord(dir, 2);
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [NO_PROJ_W("01、03")]);
    alignRecord(dir, 3);
    alignRecord(dir, 1);
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [GLOSSARY_STALE_W], "三个都带 sha 之后，锚行旧的 chunk 01 让「投影未重生成」出来");
    writeProjection(dir, 1);
    alignRecord(dir, 1);
    r = run(dir, {});
    assert.deepEqual(s20(r.state), [], "按现行表重渲染并复检后清零");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  // b. 没有术语表：投影头没得比；回传没有表就没有终态
  const dir2 = makeWorkdir3();
  try {
    seedTb7(dir2);
    fs.rmSync(glossaryPath(dir2), { force: true });
    let r = run(dir2, {});
    assert.deepEqual(s20(r.state), []);
    assert.equal(r.inv.glossary, null);
    returnFile(dir2, "return-chunk-01.md", "gigafactory :: 超级工厂\n");
    r = run(dir2, {});
    assert.deepEqual(s20(r.state), [UNMERGED(1, "c01 1")], "没有表 → 未归并");
    assert.deepEqual(r.state.returns.merged, []);
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"]);
  } finally {
    fs.rmSync(dir2, { recursive: true, force: true });
  }
  // c. 既有夹具（没有 termbase/、没有术语表、记录没有 projectionSha 键）：只多一条「没带投影」，其余零新增
  const dir3 = makeWorkdir();
  try {
    pushThroughVerify(dir3, 1);
    writeReviews(dir3, 1);
    const inv = scanWorkdir(dir3);
    assert.deepEqual(inv.returns, {});
    assert.deepEqual(inv.returnsStray, []);
    assert.equal(inv.glossary, null);
    assert.equal(inv.registry, null);
    assert.equal(inv.registryFile, null);
    assert.deepEqual(inv.projections, {});
    assert.equal(inv.returnsDigest, "-");
    const st = deriveState(inv);
    assert.deepEqual(st.returns, EMPTY_RETURNS);
    assert.deepEqual(s20(st), [NO_PROJ_W("01")], "手写的记录没有该键 → 按没带投影提示（TC-B-08）");
    assert.deepEqual(st.warnings, run(dir3, {}).state.warnings, "既有夹具的 warnings 与 run() 同源");
  } finally {
    fs.rmSync(dir3, { recursive: true, force: true });
  }
});

test("TB7-10 keep-list JSON 损坏 → 不崩：inv.registry 为 null、status.md 照常再生、回传按无登记表判；登记表 = 目录序第一个 keep-list-*.json（D18 同规则）", () => {
  const dir = makeWorkdir3();
  try {
    seedTb7(dir);
    returnFile(dir, "return-chunk-01.md", "widget :: 小部件\n");
    const kl = path.join(dir, "keep-list-testdoc.json");
    fs.writeFileSync(kl, "{ 这不是 JSON", "utf-8");
    let r = run(dir, {});
    assert.equal(r.exitCode, 0, "损坏的 keep-list 不让 status 崩：" + r.errors?.join(";"));
    assert.equal(r.inv.registry, null, "读失败按 null");
    assert.equal(r.inv.registryFile, kl, "选中的文件照记");
    assert.ok(fs.existsSync(path.join(dir, "status.md")), "status.md 照常再生");
    assert.deepEqual(s20(r.state), [UNMERGED(1, "c01 1")], "无登记表 → 未归并");
    // 反例：修好 → 读到；widget 入 keep → 归并
    fs.writeFileSync(kl, JSON.stringify({ keep: ["widget"] }), "utf-8");
    r = run(dir, {});
    assert.deepEqual(r.inv.registry, { keep: ["widget"], properNouns: [], abbreviations: [], scoped: {}, ignored: [] });
    assert.deepEqual(s20(r.state), []);
    assert.deepEqual(r.state.returns.merged, [{ nn: 1, en: "widget", zh: "小部件", where: "keep-list" }]);
    // 目录序第一个（不按字母序）：再放一个 keep-list-zzz.json，选中的仍是 readdirSync 序第一个
    fs.writeFileSync(path.join(dir, "keep-list-zzz.json"), "{ 坏的", "utf-8");
    r = run(dir, {});
    const first = fs.readdirSync(dir).find((f) => /^keep-list-.*\.json$/.test(f));
    assert.equal(r.inv.registryFile, path.join(dir, first), "与 verify-mech 同一条选表规则（readdirSync 序第一个）");
    assert.equal(r.inv.registry === null, first !== "keep-list-testdoc.json", "选中的是坏文件 → null；是好文件 → 读到");
    assert.deepEqual(s20(r.state), first === "keep-list-testdoc.json" ? [] : [UNMERGED(1, "c01 1")]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TB7-11 指纹（D16）含术语表 sha 与回传摘要：改术语表内容 / 回传件内容 / 增删回传件（含不合规的）→ 指纹变；只动候选件、术语表改名内容不变 → 指纹不变；两段的字面算法钉在 inv 上", () => {
  const dir = makeWorkdir3();
  try {
    seedTb7(dir);
    let inv = scanWorkdir(dir);
    const fp0 = fingerprint(inv);
    assert.equal(inv.glossary?.sha, sha12Text(GLOSSARY_V1), "inv.glossary.sha = sha12(术语表文件文本)（与 handoff 锚行同算法同值）");
    assert.deepEqual(inv.glossary?.entries.map((g) => g.en), ["gigafactory", "alpha"]);
    assert.equal(inv.glossary?.file, glossaryPath(dir));
    assert.equal(inv.returnsDigest, "-", "没有回传件 → 摘要为 -");
    // 回传件两份（写入顺序故意与文件名序相反）
    const T1 = "gigafactory :: 超级工厂\n";
    const T2 = "widget :: 小部件\n";
    returnFile(dir, "return-chunk-02.md", T2);
    returnFile(dir, "return-chunk-01.md", T1);
    inv = scanWorkdir(dir);
    assert.equal(inv.returnsDigest, sha12Text(`return-chunk-01.md:${sha12Text(T1)}|return-chunk-02.md:${sha12Text(T2)}`), "摘要 = 按文件名排序的「文件名:内容 sha」列表的 sha12");
    const fp1 = fingerprint(inv);
    assert.notEqual(fp1, fp0, "回传件进了指纹");
    // 只动候选件 → 不变
    returnFile(dir, "candidates-testdoc.md", "# 候选件\n");
    assert.equal(fingerprint(scanWorkdir(dir)), fp1, "候选件不进指纹");
    // 改回传件内容 → 变；复原 → 回到 fp1
    returnFile(dir, "return-chunk-02.md", T2 + "# 备注\n");
    const fp2 = fingerprint(scanWorkdir(dir));
    assert.notEqual(fp2, fp1, "回传件内容变了 → 指纹变");
    returnFile(dir, "return-chunk-02.md", T2);
    assert.equal(fingerprint(scanWorkdir(dir)), fp1, "内容复原 → 指纹复原（确定性）");
    // 增一个不合规的回传件 → 变（它出 ⚠，视图会变）；删掉 → 回到 fp1
    returnFile(dir, "return-chunk-1.md", "x :: y\n");
    assert.notEqual(fingerprint(scanWorkdir(dir)), fp1, "不合规的回传件也进摘要");
    returnFile(dir, "return-chunk-1.md", null);
    assert.equal(fingerprint(scanWorkdir(dir)), fp1);
    // 改术语表内容（文件名不变）→ 变（D16：只改表不跑脚本、没有事件）；改名而内容不变 → 不变
    fs.writeFileSync(glossaryPath(dir), GLOSSARY_V1 + "| widget | 小部件 |\n");
    const fp3 = fingerprint(scanWorkdir(dir));
    assert.notEqual(fp3, fp1, "术语表内容变了 → 指纹变");
    assert.equal(scanWorkdir(dir).glossary.sha, sha12Text(GLOSSARY_V1 + "| widget | 小部件 |\n"));
    fs.renameSync(glossaryPath(dir), path.join(dir, "glossary-renamed.md"));
    assert.equal(fingerprint(scanWorkdir(dir)), fp3, "术语表文件名不进指纹（只进 sha）");
    assert.equal(scanWorkdir(dir).glossary.file, path.join(dir, "glossary-renamed.md"));
    // 对照：全部复原 → 回到 fp0（译文 / 报告 / 事件都没动，指纹的变化只来自这两段）
    returnFile(dir, "return-chunk-01.md", null);
    returnFile(dir, "return-chunk-02.md", null);
    fs.renameSync(path.join(dir, "glossary-renamed.md"), glossaryPath(dir));
    fs.writeFileSync(glossaryPath(dir), GLOSSARY_V1, "utf-8");
    assert.equal(fingerprint(scanWorkdir(dir)), fp0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TB7-12 retranslate / restart 清掉回传件（D20），候选件留着：retranslate 只清该章 chunk 的（含同 chunk 补零不规范的名）；restart 清全部 return-chunk-*.md", () => {
  const dir = makeWorkdir3();
  try {
    seedTb7(dir);
    const tb = (f) => path.join(dir, "termbase", f);
    for (const n of [1, 2, 3]) returnFile(dir, `return-chunk-${nn2(n)}.md`, "widget :: 小部件\n");
    returnFile(dir, "return-chunk-1.md", "widget :: 小部件\n");
    returnFile(dir, "candidates-testdoc.md", "# 候选件\n");
    const r = verb(dir, "retranslate", { chapter: 1 });
    assert.equal(r.exitCode, 0, r.errors?.join(";"));
    assert.ok(!fs.existsSync(tb("return-chunk-01.md")), "该章 chunk 的回传件清掉");
    assert.ok(!fs.existsSync(tb("return-chunk-1.md")), "同 chunk 补零不规范的名也清掉");
    assert.ok(fs.existsSync(tb("return-chunk-02.md")) && fs.existsSync(tb("return-chunk-03.md")), "他章的回传件保留");
    assert.ok(fs.existsSync(tb("candidates-testdoc.md")), "候选件留着");
    assert.deepEqual(scanWorkdir(dir).returnsStray, [], "retranslate 后没有残留的不合规件");
    const r2 = verb(dir, "restart");
    assert.equal(r2.exitCode, 0, r2.errors?.join(";"));
    assert.ok(!fs.existsSync(tb("return-chunk-02.md")) && !fs.existsSync(tb("return-chunk-03.md")), "restart 清全部回传件");
    assert.ok(fs.existsSync(tb("candidates-testdoc.md")), "候选件留着");
    assert.ok(fs.existsSync(path.join(dir, "termbase")), "termbase/ 目录本身保留");
    assert.deepEqual(scanWorkdir(dir).returns, {});
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TB7-13 合并后回退的 chunk 进队列（TC-B-09；裁定 §1.8 #19）：全局阶段里阶段回到 verify 的 chunk → 队列动作是它的 verify（先于冻结窗补审队列与全局动作），人话行不再写「全部过审」；全局标签不变；residue 不回队；复检对齐后动作回到全局那一步", () => {
  const dir = makeWorkdir3();
  try {
    seedTb7(dir);
    // 合并之后：merged-draft 在场，全局标签由全局产物决定，不再回 per-chunk
    fs.writeFileSync(path.join(dir, "merged-draft.md"), "# merged\n", "utf-8");
    let r = run(dir, {});
    assert.equal(r.state.global, "merged", "前置：合并之后");
    assert.equal(r.queue.action.step, "consistency", "前置：没有回退的 chunk 时动作是全局那一步（今天的行为不变）");
    assert.ok(r.statusText.includes("全部 3 chunk 过审，当前全局阶段：merged"), "前置：人话行不变");
    // 术语表变更 → chunk 02 的投影正文变了 → 阶段回 verify
    writeProjection(dir, 2, { entries: [...PROJ_ENTRIES, ["widget", "小部件"]] });
    r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "verify", "done"], "阶段回 verify");
    assert.equal(r.state.global, "merged", "全局标签由全局产物决定，不变");
    assert.equal(r.queue.action.step, "verify", "队列先给回退 chunk 的 verify，不是全局的 consistency");
    assert.deepEqual(r.queue.action.inputs, [`chunks/${r.inv.chunks.find((c) => c.nn === 2).name}`, "brief.md"]);
    assert.deepEqual(r.queue.action.outputs, ["verify-results.json"]);
    assert.deepEqual(r.queue.q, []);
    assert.ok(!r.statusText.includes("全部 3 chunk 过审"), "人话行不再写全部过审");
    assert.ok(r.statusText.includes("已完成 2/3") && r.statusText.includes("chunk 02") && r.statusText.includes("待机械校验"), `人话行如实写已完成 2/3 与回退的 chunk：${r.statusText.split("\n").filter((l) => l.includes("已完成")).join(" | ")}`);
    assert.ok(r.statusText.includes(`⚠ ${CHANGED_W("02")}`), "⚠ 行照出");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), [], "人话自检自洽");
    assert.deepEqual(jsonState(dir).chunks.map((c) => c.stage), ["done", "verify", "done"], "--json 通道同源");
    // residue 不回队：chunk 03 登 residue 后动作仍是 chunk 02 的 verify；chunk 02 复检对齐后动作回到全局那一步
    appendEvents(dir, { ev: "residue", nn: 3, detail: "fix-loop 3/3 超限——停修登记" });
    r = run(dir, {});
    assert.equal(r.queue.action.step, "verify", "residue chunk 不抢动作位");
    alignRecord(dir, 2);
    r = run(dir, {});
    assert.equal(r.queue.action.step, "consistency", "没有回退的 chunk（residue 不算）→ 全局那一步");
    assert.ok(r.statusText.includes("全部 3 chunk 过审，当前全局阶段：merged"), "人话行回到原样");
    // 冻结窗阶段（cold-read）：回退的 chunk 仍排在补审队列之前——chunk 02 的投影再变、译文也改了（节 stale、校验记录 stale）
    writeChecklist(dir);
    fs.writeFileSync(path.join(dir, "cold-read-testdoc.md"), "# 冷读台账\n", "utf-8");
    writeProjection(dir, 2, { entries: [...PROJ_ENTRIES, ["widget", "小部件"], ["gizmo", "小玩意"]] });
    fs.writeFileSync(transPath(dir, 2), fs.readFileSync(transPath(dir, 2), "utf-8").replace("结尾。", "结尾（点名修复）。"));
    r = run(dir, {});
    assert.equal(r.state.global, "cold-read", "前置：冻结窗（冷读阶段）");
    assert.equal(r.state.chunks[1].stage, "verify", "前置：chunk 02 在 verify");
    assert.equal(r.queue.action.step, "verify", "冻结窗里也先给 verify：机械校验先于补审");
    assert.deepEqual(r.queue.q, [], "补审队列让位（校验过了之后才轮到它）");
    assert.ok(r.statusText.includes("内容冻结窗已开启"), "冻结窗提示照出");
    assert.ok(!r.statusText.includes("全部 3 chunk 过审"));
    // 修复环走完（译文按新 sha 重过校验、报告重写）+ 投影对齐 → 阶段回 done，动作回到全局那一步（cold-read → pm-review）
    reVerify(dir, 2);
    alignRecord(dir, 2);
    r = run(dir, {});
    assert.deepEqual([r.state.chunks[1].stage, r.queue.q.length, r.queue.action.step], ["done", 0, "pm-review"]);
    assert.ok(r.statusText.includes("全部 3 chunk 过审，当前全局阶段：cold-read"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TB7-14 合并后括注重复的回退进队列（TC-B-09；批 A 评估 §3.4 第 1 条的缺口）：全局阶段里阶段回到 adjudicate 的 chunk → 队列动作是它的 adjudicate（先于全局动作），人话行不再写「全部过审」；改掉违规方后动作回到全局那一步", () => {
  const dir = makeWorkdir3();
  try {
    seedAnnotationDups(dir);
    fs.writeFileSync(path.join(dir, "merged-draft.md"), "# merged\n", "utf-8");
    let r = run(dir, {});
    assert.equal(r.state.global, "merged", "全局标签不变（合并之后）");
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "adjudicate", "adjudicate"], "违规方照样回 adjudicate");
    assert.equal(r.queue.action.step, "adjudicate", "队列先给回退 chunk 的 adjudicate，不是全局的 consistency");
    assert.deepEqual(r.queue.action.outputs, ["adjudications/adjudication-chunk-02.md"], "动作位给第一个回退的 chunk");
    assert.ok(!r.statusText.includes("全部 3 chunk 过审"), "人话行不再写全部过审");
    assert.ok(r.statusText.includes("已完成 1/3") && r.statusText.includes("chunk 02「待裁定」、chunk 03「待裁定」"), `人话行列出两个回退的 chunk：${r.statusText.split("\n").filter((l) => l.includes("已完成")).join(" | ")}`);
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), [], "人话自检自洽");
    // 改掉违规方：chunk 02 的台账不再保留重复键，chunk 03 的译文只留一处括注（按新 sha 重过校验、报告重写）
    writeLedger(dir, 2, "- «alpha-2» → 保留");
    fs.writeFileSync(transPath(dir, 3), annText(3, "beta"));
    reVerify(dir, 3);
    r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "没有重复后都回 done");
    assert.equal(r.queue.action.step, "consistency", "没有回退的 chunk → 全局那一步");
    assert.ok(r.statusText.includes("全部 3 chunk 过审，当前全局阶段：merged"), "人话行回到原样");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- TC-C-01（S23）：合并后的补审队列、人话行、合并稿过期提示（TC1- / TC2- / TC3-）----------
//
// 夹具：三 chunk 全 done（译文 3 节 + 裁定 + 校验通过 + 4 维首审报告全 fresh）→ 真实 runMerge（merge 事件 + merged-draft.md）→ 全局阶段 merged。
// "合并后的回退与修复"：改 chunk 的第 2 节、校验记录按新 sha 对齐（过了 Step 5）、审校报告不重写 → 节 s2 stale → re-review
//（要造"过了 Step 5、报告没重写"的 re-review 只改记录的 translationSha，不调 reVerify——它会重写报告）。

const MERGE_STALE_W = (list) => `chunk ${list} 的译文在合并之后改过，merged-draft.md 还是旧的——重跑 merge.mjs（chunk 译文的确定性组装，重跑不丢东西），再重扫 consistency`;
const mergeStale = (state) => state.warnings.filter((w) => w.includes("的译文在合并之后改过"));
const TC1_Q = (nn) => DIMS.map((dim) => ({ dim, nn, sec: "s2", kind: "real" })); // 变化节 s2 × 4 维（维按 DIMS 序）
function seedMerged(dir) {
  for (const n of [1, 2, 3]) {
    pushThroughVerify(dir, n);
    writeReviews(dir, n);
  }
  const mr = runMerge(dir);
  assert.equal(mr.exitCode, 0, "夹具 merge 应成功：" + JSON.stringify(mr.errors));
  assert.deepEqual(mr.included, [1, 2, 3]);
}
// 改 chunk n 的第 2 节 + 校验记录按新 sha 对齐；审校报告不重写 → s2 stale
function editTranslation(dir, n) {
  const p = transPath(dir, n);
  const old = fs.readFileSync(p, "utf-8");
  const neu = old.replace("段二：数字 42", "段二：数字 42（修复补充说明）");
  assert.notEqual(neu, old, "夹具应实际改动节 2");
  fs.writeFileSync(p, neu, "utf-8");
  setRecord(dir, n, { translationSha: sha12Of(p) });
}
// 校验记录对齐到现行译文（= Step 5 重过；报告不动）
const alignTranslation = (dir, n) => setRecord(dir, n, { translationSha: sha12Of(transPath(dir, n)) });

test("TC1-1 合并后的补审队列（S23）：merged 阶段、chunk 03 的译文改了（校验记录对齐、报告没重写 → s2 stale）→ queue.q 恰 4 个单元（4 维 × s2）、action 为 null；全局标签仍 merged；--json 里 chunk 03 是 re-review；没有待补审的 chunk 时动作照旧是全局那一步", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    let r = run(dir, {});
    assert.equal(r.state.global, "merged", "前置：合并之后");
    assert.deepEqual([r.queue.q, r.queue.action], [[], { step: "consistency", inputs: ["merged-draft.md"], outputs: ["consistency-testdoc.md"] }], "前置：没有待补审的 chunk 时动作是全局那一步（今天的行为不变）");
    editTranslation(dir, 3);
    r = run(dir, {});
    assert.equal(r.state.global, "merged", "全局标签不变");
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "re-review"], "阶段由 deriveState 判");
    assert.deepEqual(r.queue.q, TC1_Q(3), "4 维 × 变化节 s2，维按 DIMS 序");
    assert.equal(r.queue.action, null, "有单元 → action 为 null");
    assert.equal(jsonState(dir).chunks[2].stage, "re-review", "--json 通道同源");
    assert.ok(r.statusText.includes("step: review  # 本轮送审 4 个单元"), "动作指令段按队列渲染");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC1-2 首审缺席给整 chunk 单元（S23）：删掉 chunk 03 某一维的整 chunk 首审报告 → 那一维是 sec: null 的整 chunk 单元、其余维仍是 s2 单元；报告重写后（全部 fresh）都回 done，动作回到 step: consistency（TC1-7）", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3);
    fs.rmSync(path.join(dir, "reviews", "review-ai-tone-chunk-03.md"));
    let r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "re-review"], "缺首审的维不算 stale，但 s2 的三维 stale → re-review");
    assert.deepEqual(r.queue.q, [...TC1_Q(3).slice(0, 2), { dim: "ai-tone", nn: 3, sec: null, kind: "real" }, ...TC1_Q(3).slice(3)], "ai-tone 给整 chunk 单元（sec: null），其余维仍是 s2");
    assert.equal(r.queue.action, null);
    // 首审报告补回来（按当前译文重写 → 全 fresh）→ 都回 done，动作回到全局那一步
    reVerify(dir, 3);
    runMerge(dir); // S24（TC-C-02）：chunk 03 的译文在合并之后改过 → 合并稿过期时动作位先给 merge（TC4-1）；重跑 merge 后才回到全局那一步
    r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "全部 fresh → done");
    assert.deepEqual([r.queue.q, r.queue.action.step], [[], "consistency"], "TC1-7：动作回到全局那一步");
    assert.ok(r.statusText.includes("全部 3 chunk 过审，当前全局阶段：merged"), "人话行回到原样");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC1-3 多个 chunk 都进队列（S23）：chunk 01 与 chunk 03 都在 re-review → 都进队列，chunk 号升序、每个 chunk 的单元连在一起；chunk 01 的报告重写后只剩它的 4 个", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3);
    editTranslation(dir, 1);
    let r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["re-review", "done", "re-review"]);
    assert.deepEqual(r.queue.q, [...TC1_Q(1), ...TC1_Q(3)], "8 个单元：chunk 01 的 4 个在前、chunk 03 的 4 个在后");
    assert.equal(r.queue.action, null);
    reVerify(dir, 1);
    r = run(dir, {});
    assert.deepEqual(r.queue.q, TC1_Q(3), "chunk 01 回 done → 只剩 chunk 03 的 4 个");
    assert.equal(r.queue.action, null);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC1-4 回退更先（S23）：同时有回退 chunk（verify）与 re-review chunk → 动作是回退 chunk 的 verify、队列为空；回退 chunk 复检对齐后才轮到补审队列", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3);
    setRecord(dir, 2, { translationSha: "000000000000" }); // 记录 sha 过期 → verify
    let r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "verify", "re-review"]);
    assert.deepEqual(r.queue.action, { step: "verify", inputs: [`chunks/${r.inv.chunks[1].name}`, "brief.md"], outputs: ["verify-results.json"] }, "动作是回退 chunk 的 verify");
    assert.deepEqual(r.queue.q, [], "队列为空——回退更先，补审单元不排");
    alignTranslation(dir, 2);
    r = run(dir, {});
    assert.deepEqual([r.state.chunks[1].stage, r.queue.action, r.queue.q.length], ["done", null, 4], "复检对齐后轮到补审队列");
    assert.deepEqual(r.queue.q, TC1_Q(3));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC1-5 consistency 阶段也排补审（S25；订正 S23 的「只限 merged」）：同一状态（re-review chunk、合并稿已刷新）→ queue.q = TC1_Q(3)、action 为 null（不是全局的 cold-read）；人话行列出该 chunk、不写「全部 3 chunk 过审」；不是冻结窗、不出冻结窗提示行；人话自检为空", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3);
    runMerge(dir); // S24（TC-C-02）：合并稿过期时 merge 动作排在补审队列之后（TC4-3 / TC2-2）；这里钉的是队列本身，先把合并稿刷新
    writeChecklist(dir);
    const r = run(dir, {});
    assert.equal(r.state.global, "consistency", "前置：统稿清单在场");
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "re-review"], "阶段照样判 re-review");
    assert.deepEqual(r.queue.q, TC1_Q(3), "consistency 阶段也排：4 维 × 变化节 s2");
    assert.equal(r.queue.action, null, "有单元 → action 为 null（不是全局的 cold-read）");
    assert.ok(r.statusText.includes("当前全局阶段：consistency，已完成 2/3：chunk 03「重审中（节 stale）」——先做这些（见动作指令），再继续全局阶段。下次对我说：继续翻译 testdoc。"), `人话行：${r.statusText.split("\n").filter((l) => l.includes("全局阶段")).join(" | ")}`);
    assert.ok(!r.statusText.includes("全部 3 chunk 过审"), "不含全部过审");
    assert.ok(!r.statusText.includes("内容冻结窗"), "consistency 不是冻结窗");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), [], "人话自检为空");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC1-6 merged 阶段派发不记补审轮、不受硬门约束（S23）：dispatch 物化 4 个单元、追加 4 条 dispatch 事件、没有 freeze-round；事件流里补审轮已到上限（两条 freeze-round）时也照样派发、退出码 0", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3);
    let r = run(dir, { verb: "dispatch" });
    assert.equal(r.exitCode, 0, JSON.stringify(r.errors));
    assert.equal(r.queue.dispatch.length, 4, "物化 4 个单元");
    assert.deepEqual(fs.readdirSync(path.join(dir, "staging")).sort(), ["review-accuracy-unit-001.md", "review-ai-tone-unit-003.md", "review-readability-unit-004.md", "review-translationese-unit-002.md"]);
    let evs = scanWorkdir(dir).events;
    const disp = evs.filter((e) => e.ev === "dispatch");
    assert.equal(disp.length, 4, "追加 4 条 dispatch 事件");
    assert.deepEqual(disp.map((e) => [e.nn, e.dim, e.sec]), DIMS.map((dim) => [3, dim, "s2"]));
    assert.equal(evs.filter((e) => e.ev === "freeze-round").length, 0, "merged 阶段派发不记 freeze-round");
    assert.ok(!fs.existsSync(path.join(dir, "pending.md")), "没有硬门挂起");
    // 补审轮已到上限（事件流事实）→ 照样派发：inFreeze 只认 FREEZE_STAGES，merged 不在窗内
    appendEvents(dir, [{ ev: "freeze-round", units: 4 }, { ev: "freeze-round", units: 4 }]);
    r = run(dir, { verb: "dispatch" });
    assert.equal(r.exitCode, 0, "硬门不套：" + JSON.stringify(r.errors));
    evs = scanWorkdir(dir).events;
    assert.equal(evs.filter((e) => e.ev === "dispatch").length, 8, "又派 4 条");
    assert.equal(evs.filter((e) => e.ev === "freeze-round").length, 2, "freeze-round 仍是预放的两条");
    assert.equal(r.state.counters.freezeRounds, 2);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC2-1 冻结窗里排着补审队列的人话行（S23）：cold-read 阶段 → 列出该 chunk 与阶段、带「已完成 X/N」、不含「全部 N chunk 过审」；冻结窗提示行仍在；人话自检为空；报告重写后回到原样", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    writeChecklist(dir);
    fs.writeFileSync(path.join(dir, "cold-read-testdoc.md"), "# 冷读台账\n", "utf-8");
    editTranslation(dir, 1);
    const r = run(dir, {});
    assert.equal(r.state.global, "cold-read", "前置：冻结窗");
    assert.deepEqual([r.state.chunks[0].stage, r.queue.q.length, r.queue.action], ["re-review", 4, null], "前置：冻结窗补审队列照排");
    assert.deepEqual(r.queue.q, TC1_Q(1));
    const expect = "当前全局阶段：cold-read，已完成 2/3：chunk 01「重审中（节 stale）」——先做这些（见动作指令），再继续全局阶段。下次对我说：继续翻译 testdoc。";
    assert.ok(r.statusText.includes(expect), `人话行：${r.statusText.split("\n").filter((l) => l.includes("全局阶段")).join(" | ")}`);
    assert.ok(!r.statusText.includes("全部 3 chunk 过审"), "不含全部过审");
    assert.ok(r.statusText.includes("内容冻结窗已开启（统稿完成后）：pm-review 类发现只登记不修（用户点名才修）；补审轮 0/2（项目级硬门）。"), "冻结窗提示行仍在");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), [], "人话自检自洽");
    reVerify(dir, 1);
    const r2 = run(dir, {});
    assert.deepEqual([r2.queue.q.length, r2.queue.action.step], [0, "pm-review"], "报告重写 → 队列清空");
    assert.ok(r2.statusText.includes("全部 3 chunk 过审，当前全局阶段：cold-read"), "人话行回到原样");
    assert.ok(!r2.statusText.includes("先做这些"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC2-2 consistency 阶段有 re-review chunk 的人话行（S25）：进队列 → 列出该 chunk 与阶段、带「已完成 X/N」、不含「全部 3 chunk 过审」与冻结窗提示行；过期 ⚠ 照出；动作段不给 merge（队列先于 S24 的 merge 动作）；人话自检为空。delta 报告落位 → 队列清空、轮到 merge 动作；重跑 merge → cold-read、⚠ 消失、人话回到原样", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3); // 不重跑 merge → 合并稿过期
    writeChecklist(dir);
    let r = run(dir, {});
    assert.equal(r.state.global, "consistency");
    assert.deepEqual([r.state.chunks[2].stage, r.queue.q.length, r.queue.action], ["re-review", 4, null], "进队列 → 4 个单元、action 为 null");
    assert.deepEqual(r.queue.q, TC1_Q(3));
    assert.ok(r.statusText.includes("当前全局阶段：consistency，已完成 2/3：chunk 03「重审中（节 stale）」——先做这些（见动作指令），再继续全局阶段。下次对我说：继续翻译 testdoc。"), `人话行：${r.statusText.split("\n").filter((l) => l.includes("全局阶段")).join(" | ")}`);
    assert.ok(!r.statusText.includes("全部 3 chunk 过审"), "不含全部过审");
    assert.ok(!r.statusText.includes("内容冻结窗已开启"), "不是冻结窗");
    assert.ok(r.statusText.includes(`⚠ ${MERGE_STALE_W("03")}`), "过期 ⚠ 照出");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), [], "人话自检为空");
    assert.ok(!r.statusText.includes("step: merge"), "动作段不给 merge（队列先于 S24 的 merge 动作）");
    // delta 报告落位（头行 sha = 节 sha）→ chunk 03 回 done、队列清空 → 轮到 merge 动作
    const s2 = sectionSlices(fs.readFileSync(transPath(dir, 3), "utf-8")).find((s) => s.id === "s2");
    for (const dim of DIMS) {
      fs.writeFileSync(path.join(dir, "reviews", `review-${dim}-chunk-03-s2.md`), `sha: ${s2.sha}\nmodel: test\ntime: 2026-10-16T00:00:00Z\n结论：${dim} 合并后补审通过。\n`, "utf-8");
    }
    r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "delta 报告落位 → done");
    assert.deepEqual([r.queue.q, r.queue.action], [[], MERGE_ACTION], "队列为空 → 过期 → merge 动作");
    assert.ok(!r.statusText.includes("先做这些"), "人话段不再列先做这些");
    runMerge(dir);
    writeChecklist(dir); // S26（TC-D-01）：合并稿变了，清单按新合并稿重写——这里钉的是重跑 merge 之后回到 cold-read
    r = run(dir, {});
    assert.deepEqual([r.queue.q, r.queue.action], [[], { step: "cold-read", inputs: ["merged-draft.md"], outputs: ["cold-read-testdoc.md"] }], "合并稿刷新 → cold-read");
    assert.ok(r.statusText.includes("全部 3 chunk 过审，当前全局阶段：consistency"), "人话回到原样");
    assert.ok(!r.statusText.includes("合并之后改过"), "过期 ⚠ 消失");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC2-3 回退 chunk 与队列里有单元的 chunk 合成一行（S23）：按号升序、各出现一次（一个 chunk 的 4 个单元只列一次）。buildQueue 今天遇回退 chunk 即返回（TC1-4），这里直接给 plainLines 一个两源并存的队列，钉住人话行按队列定义", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3);
    setRecord(dir, 2, { translationSha: "000000000000" });
    const r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "verify", "re-review"], "前置：chunk 02 回退 verify、chunk 03 re-review");
    assert.deepEqual([r.queue.q.length, r.queue.action.step], [0, "verify"], "前置：buildQueue 给回退 chunk 的 verify");
    const queue = { q: TC1_Q(3), action: r.queue.action, dispatch: [] }; // 两源并存：回退 chunk 02 的动作 + chunk 03 的 4 个真单元
    const lines = plainLines(dir, r.inv, r.state, queue, {});
    assert.equal(lines[0], "当前全局阶段：merged，已完成 1/3：chunk 02「待机械校验」、chunk 03「重审中（节 stale）」——先做这些（见动作指令），再继续全局阶段。下次对我说：继续翻译 testdoc。");
    assert.equal(lines[0].split("chunk 03").length - 1, 1, "chunk 03 只出现一次");
    assert.deepEqual(plainSelfCheck(lines, r.state), [], "人话自检自洽");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC2-4 全部 done 时人话行逐字不变（S23）：merged 阶段、没有待处理的 chunk → 「全部 3 chunk 过审，当前全局阶段：merged，已耗时 …」与改前相同，不出「先做这些」", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    const r = run(dir, {});
    assert.deepEqual([r.state.global, r.queue.q.length, r.queue.action.step], ["merged", 0, "consistency"]);
    const m = r.statusText.match(/^全部 3 chunk 过审，当前全局阶段：merged，已耗时 ([\d.]+)h。下次对我说：继续翻译 testdoc。$/m);
    assert.ok(m, `人话行：${r.statusText.split("\n").filter((l) => l.includes("全局阶段")).join(" | ")}`);
    assert.equal(m[1], ((Date.now() - Date.parse(r.inv.events[0].t)) / 3600000).toFixed(1), "已耗时与 viewStats 同源");
    assert.ok(!r.statusText.includes("先做这些"));
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC3-1 合并稿过期提示（S23）：merge 后改 chunk 03 译文（记录对齐）→ 恰一条 ⚠（单 chunk 文案逐字）、statusText 有这一行、排在 deriveState 的 warnings 末尾；state.global 仍是 merged、阶段不受影响；--json 通道同源", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    let r = run(dir, {});
    assert.deepEqual(mergeStale(r.state), [], "前置：译文没动 → 没有 ⚠");
    editTranslation(dir, 3);
    r = run(dir, {});
    assert.deepEqual(mergeStale(r.state), [MERGE_STALE_W("03")], "恰一条 ⚠，单 chunk 形式");
    assert.ok(r.statusText.includes(`⚠ ${MERGE_STALE_W("03")}`), "人话段有这一行");
    assert.equal(deriveState(scanWorkdir(dir)).warnings.at(-1), MERGE_STALE_W("03"), "排在 deriveState 的 warnings 末尾");
    assert.equal(r.state.global, "merged", "全局标签仍是 merged");
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "re-review"], "阶段不受影响（re-review 由 deriveState 判，与 ⚠ 无关）");
    assert.deepEqual(mergeStale(jsonState(dir)), [MERGE_STALE_W("03")], "--json 通道同源");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC3-2 重跑 merge 后提示消失（S23）：再跑一次 runMerge → 新 merge 事件带现行 sha → 不出 ⚠（inv.merge 取最后一条事件）", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3);
    let r = run(dir, {});
    assert.deepEqual(mergeStale(r.state), [MERGE_STALE_W("03")], "前置：⚠ 在场");
    const mr = runMerge(dir);
    assert.equal(mr.exitCode, 0, JSON.stringify(mr.errors));
    assert.deepEqual(mr.included, [1, 2, 3]);
    r = run(dir, {});
    assert.deepEqual(mergeStale(r.state), [], "⚠ 消失");
    assert.ok(!r.statusText.includes("merged-draft.md 还是旧的"));
    assert.deepEqual(r.inv.merge.chunkShas.map((x) => [x.nn, x.sha]), [1, 2, 3].map((n) => [n, sha12Of(transPath(dir, n))]), "inv.merge = 最后一条事件，带现行 sha");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC3-3 多个 chunk 合成一条 ⚠（S23）：改 chunk 02、03 → 一条「chunk 02、03」（升序），没改的 chunk 01 不列；译文文件被删的 chunk 跳过（不抛、不列）", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3);
    editTranslation(dir, 2);
    let r = run(dir, {});
    assert.deepEqual(mergeStale(r.state), [MERGE_STALE_W("02、03")], "一条 ⚠、升序");
    assert.ok(!mergeStale(r.state)[0].includes("01"), "没改的 chunk 不列");
    assert.ok(r.statusText.includes(`⚠ ${MERGE_STALE_W("02、03")}`));
    fs.rmSync(transPath(dir, 3));
    r = run(dir, {});
    assert.equal(r.exitCode, 0, "不抛：" + JSON.stringify(r.errors));
    assert.deepEqual(mergeStale(r.state), [MERGE_STALE_W("02")], "译文文件不在的 chunk 03 跳过、不列");
    assert.equal(r.state.chunks[2].stage, "translate", "（删了译文的 chunk 本身回 translate，与 ⚠ 无关）");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC3-4 事件不带 chunkShas 不判（S23）：只有 merged-draft.md、没有 merge 事件（既有夹具的写法）→ inv.merge 为 null、不出 ⚠；手写的 merge 事件不带 chunkShas → inv.merge.chunkShas 为 null、不出 ⚠", () => {
  const dir = makeWorkdir3();
  try {
    for (const n of [1, 2, 3]) {
      pushThroughVerify(dir, n);
      writeReviews(dir, n);
    }
    fs.writeFileSync(path.join(dir, "merged-draft.md"), "# merged\n", "utf-8");
    editTranslation(dir, 3);
    let r = run(dir, {});
    assert.equal(r.state.global, "merged", "前置：合并之后");
    assert.equal(r.inv.merge, null, "没有 merge 事件 → null");
    assert.deepEqual(mergeStale(r.state), [], "不出 ⚠");
    appendEvents(dir, { ev: "merge", included: [1, 2, 3], excluded: [], clearedMarkers: 0, mergedSha: "000000000000", bytes: 8 });
    r = run(dir, {});
    assert.deepEqual([r.inv.merge.chunkShas, r.inv.merge.t !== null], [null, true], "事件不带 chunkShas → null");
    assert.deepEqual(mergeStale(r.state), [], "不判、不提示");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC3-5 / TC3-7 只在 merged / consistency 阶段提示（S23）：consistency 阶段里改了译文 → 出 ⚠（提示里带「再重扫 consistency」）；cold-read 阶段、同一改动 → 不出 ⚠；delivered 阶段 → 不出", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3);
    writeChecklist(dir);
    let r = run(dir, {});
    assert.equal(r.state.global, "consistency");
    assert.deepEqual(mergeStale(r.state), [MERGE_STALE_W("03")], "TC3-7：consistency 阶段照出");
    assert.ok(mergeStale(r.state)[0].endsWith("再重扫 consistency"), "提示里带再重扫 consistency");
    fs.writeFileSync(path.join(dir, "cold-read-testdoc.md"), "# 冷读台账\n", "utf-8");
    r = run(dir, {});
    assert.equal(r.state.global, "cold-read", "前置：冻结窗");
    assert.deepEqual(mergeStale(r.state), [], "cold-read 不出 ⚠");
    fs.writeFileSync(path.join(dir, "translated-testdoc-zh.md"), "# 交付\n", "utf-8");
    r = run(dir, {});
    assert.equal(r.state.global, "delivered", "前置：已交付");
    assert.deepEqual(mergeStale(r.state), [], "delivered 不出 ⚠");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC3-6 译文没动、只重写了校验记录 → 不出 ⚠（S23）：⚠ 比的是译文 sha，不是记录", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    setRecord(dir, 3, { thresholds: { placeholders: 0 } }); // 只动 verify-results.json
    const r = run(dir, {});
    assert.equal(r.inv.verify[3].thresholds.placeholders, 0, "前置：记录已重写");
    assert.deepEqual(mergeStale(r.state), []);
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- TC-C-02（S24）：合并稿过期 → status 的动作位直接给 merge（TC4-）----------
//
// 判法 mergeStaleChunks（deriveState 的 ⚠ 与 buildQueue 的动作位共用一处，提示与动作同出同没）：
//   changed = 收录 chunk 的译文在合并之后改过（S23 那条 ⚠）；missing = 现在能被 merge.mjs 收录（口径 = collectSet）但不在
//   merge 事件的 chunkShas 里（合并时被排除、之后修好——合并稿里没有它）。
// 动作位顺序：回退 chunk → merged 阶段的合并后补审队列 → 冻结窗补审队列 → 过期则 merge → 全局动作。plainLines 不动。

const MERGE_MISSING_W = (list, pronoun) => `chunk ${list} 合并时被排除，现在已过审——merged-draft.md 里没有${pronoun}，重跑 merge.mjs（chunk 译文的确定性组装，重跑不丢东西），再重扫 consistency`;
const mergeMissing = (state) => state.warnings.filter((w) => w.includes("合并时被排除"));
const MERGE_ACTION = { step: "merge", inputs: ["manifest.md"], outputs: ["merged-draft.md"] };
const MERGE_ACTION_TEXT = 'step: merge\ninputs: ["manifest.md"]\noutputs: ["merged-draft.md"]'; // 动作指令段的渲染

test("TC4-1 merged 阶段合并稿过期 → 动作位直接给 merge（S24）：seedMerged 后改 chunk 03 译文并把报告重写（chunk 是 done）→ action 逐字 { step: merge, inputs: [manifest.md], outputs: [merged-draft.md] }、q 为空、全局标签仍 merged、过期 ⚠ 在场（文案同 S23）、人话第一行仍是「全部 3 chunk 过审…」且带 ⚠ 行、人话自检为空、--json 同源；重跑 runMerge → 动作回到 consistency、⚠ 消失", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3);
    writeReviews(dir, 3); // 报告按当前译文重写 → chunk 03 是 done（不是 re-review，合并后补审队列不排）
    let r = run(dir, {});
    assert.equal(r.exitCode, 0, r.errors?.join(";"));
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "前置：全部 done");
    assert.equal(r.state.global, "merged", "全局标签仍 merged");
    assert.deepEqual(r.queue.action, MERGE_ACTION, "动作位直接给 merge（与 ready-merge 时的那个同形）");
    assert.deepEqual(r.queue.q, [], "队列为空");
    assert.deepEqual(mergeStale(r.state), [MERGE_STALE_W("03")], "过期 ⚠ 在场，文案不变");
    assert.deepEqual(mergeMissing(r.state), [], "没有「合并时被排除」⚠");
    assert.equal(deriveState(scanWorkdir(dir)).warnings.at(-1), MERGE_STALE_W("03"), "排在 deriveState 的 warnings 末尾");
    const lines = plainLines(dir, r.inv, r.state, r.queue, {});
    assert.match(lines[0], /^全部 3 chunk 过审，当前全局阶段：merged，已耗时 [\d.]+h。下次对我说：继续翻译 testdoc。$/, "人话第一行不变（plainLines 不动）");
    assert.ok(lines.includes(`⚠ ${MERGE_STALE_W("03")}`), "人话段有 ⚠ 行");
    assert.deepEqual(plainSelfCheck(lines, r.state), [], "人话自检为空");
    assert.ok(r.statusText.includes(MERGE_ACTION_TEXT), "动作指令段渲染 merge：" + r.statusText.split("## 动作指令")[1]);
    assert.deepEqual(mergeStale(jsonState(dir)), [MERGE_STALE_W("03")], "--json 通道同源");
    // 重跑 merge → 新 merge 事件带现行 sha → ⚠ 消失、动作回到全局那一步
    const mr = runMerge(dir);
    assert.deepEqual([mr.exitCode, mr.included], [0, [1, 2, 3]], JSON.stringify(mr.errors));
    r = run(dir, {});
    assert.deepEqual([r.queue.q, r.queue.action], [[], { step: "consistency", inputs: ["merged-draft.md"], outputs: ["consistency-testdoc.md"] }], "动作回到 consistency");
    assert.deepEqual(mergeStale(r.state), [], "⚠ 消失");
    assert.ok(!r.statusText.includes("step: merge") && !r.statusText.includes("merged-draft.md 还是旧的"), "人话段与动作段都不再提");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC4-2 补审队列先于 merge 动作（S24）：merged 阶段合并稿过期 + 同一 chunk 在 re-review（报告没重写）→ 先给合并后补审队列（q = TC1_Q(3)、action 为 null，不是 merge）；delta 报告落位后才轮到 merge 动作", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3); // 记录对齐、报告不重写 → re-review
    let r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "re-review"], "前置：chunk 03 在 re-review");
    assert.deepEqual(mergeStale(r.state), [MERGE_STALE_W("03")], "前置：过期 ⚠ 在场");
    assert.deepEqual(r.queue.q, TC1_Q(3), "先补审队列：4 维 × 变化节 s2");
    assert.equal(r.queue.action, null, "有单元 → action 为 null（不是 merge）");
    assert.ok(!r.statusText.includes("step: merge"), "动作段不给 merge");
    // delta 报告落位（头行 sha = 节 sha）→ chunk 03 回 done、队列清空 → 轮到 merge
    const s2 = sectionSlices(fs.readFileSync(transPath(dir, 3), "utf-8")).find((s) => s.id === "s2");
    for (const dim of DIMS) {
      fs.writeFileSync(path.join(dir, "reviews", `review-${dim}-chunk-03-s2.md`), `sha: ${s2.sha}\nmodel: test\ntime: 2026-10-16T00:00:00Z\n结论：${dim} 合并后补审通过。\n`, "utf-8");
    }
    r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "delta 报告落位 → done");
    assert.deepEqual([r.queue.q, r.queue.action], [[], MERGE_ACTION], "队列为空后才轮到 merge 动作");
    assert.deepEqual(mergeStale(r.state), [MERGE_STALE_W("03")], "⚠ 仍在（merge 还没重跑）");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), [], "人话自检为空");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC4-3 consistency 阶段合并稿过期 → 动作是 merge 而不是 cold-read（S24）：consistency-testdoc.md 在场、chunk 03 改了且 done → action = merge、q 为空、人话行「全部 3 chunk 过审，当前全局阶段：consistency…」+ ⚠ 行；重跑 runMerge → 动作 cold-read、⚠ 消失", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3);
    writeReviews(dir, 3);
    writeChecklist(dir);
    let r = run(dir, {});
    assert.equal(r.state.global, "consistency", "前置：统稿清单在场");
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"]);
    assert.deepEqual([r.queue.q, r.queue.action], [[], MERGE_ACTION], "动作是 merge，不是 cold-read");
    assert.deepEqual(mergeStale(r.state), [MERGE_STALE_W("03")], "⚠ 在场（文案同 S23）");
    assert.match(r.statusText, /^全部 3 chunk 过审，当前全局阶段：consistency，已耗时 [\d.]+h。下次对我说：继续翻译 testdoc。$/m, "人话行照旧");
    assert.ok(r.statusText.includes(`⚠ ${MERGE_STALE_W("03")}`), "人话段有 ⚠ 行");
    assert.ok(r.statusText.includes(MERGE_ACTION_TEXT), "动作指令段渲染 merge");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), [], "人话自检为空");
    const mr = runMerge(dir);
    assert.deepEqual([mr.exitCode, mr.included], [0, [1, 2, 3]], JSON.stringify(mr.errors));
    writeChecklist(dir); // S26（TC-D-01）：合并稿变了，清单按新合并稿重写——这里钉的是重跑 merge 之后回到 cold-read
    r = run(dir, {});
    assert.deepEqual([r.queue.q, r.queue.action], [[], { step: "cold-read", inputs: ["merged-draft.md"], outputs: ["cold-read-testdoc.md"] }], "重跑 merge → 动作回到 cold-read");
    assert.deepEqual(mergeStale(r.state), [], "⚠ 消失");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC4-4 回退 chunk 先于 merge 动作（S24）：合并稿过期（chunk 03 改了且 done）+ chunk 02 的校验记录过期 → 动作是 chunk 02 的 verify（inputs / outputs 同 TB7-13）、队列为空；记录对齐后才轮到 merge", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3);
    writeReviews(dir, 3);
    setRecord(dir, 2, { translationSha: "000000000000" }); // 记录 sha 过期 → chunk 02 回 verify
    let r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "verify", "done"], "前置：chunk 02 回 verify、chunk 03 done");
    assert.deepEqual(mergeStale(r.state), [MERGE_STALE_W("03")], "前置：过期 ⚠ 在场");
    assert.equal(r.queue.action.step, "verify", "回退 chunk 的 verify 先于 merge");
    assert.deepEqual(r.queue.action.inputs, [`chunks/${r.inv.chunks.find((c) => c.nn === 2).name}`, "brief.md"], "inputs 同 TB7-13");
    assert.deepEqual(r.queue.action.outputs, ["verify-results.json"], "outputs 同 TB7-13");
    assert.deepEqual(r.queue.q, [], "队列为空");
    alignTranslation(dir, 2);
    r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "对齐后 chunk 02 回 done（译文没动，报告仍 fresh）");
    assert.deepEqual(mergeStale(r.state), [MERGE_STALE_W("03")], "chunk 02 不在 ⚠ 里（收录时没改过）");
    assert.deepEqual([r.queue.q, r.queue.action], [[], MERGE_ACTION], "对齐记录后才轮到 merge");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC4-5 部分合并后被排除的 chunk 修好了（S24）：三 chunk 过审后改 chunk 02、03 的译文但不对齐记录 → runMerge 只收录 [1]；status：动作是回退 chunk 的 verify、不出「合并时被排除」⚠（它们还没过审）；chunk 02 修好 → 恰一条新 ⚠（单 chunk 文案逐字；chunk 03 还在 verify，回退 chunk 仍先于 merge）；chunk 03 也修好 → 一条 ⚠「chunk 02、03」「没有它们」+ 动作 merge；重跑 runMerge（收录 [1,2,3]）→ ⚠ 消失、动作回到 consistency。只排除一个 chunk 的变体：修好它 → 单 chunk ⚠ + 动作 merge", () => {
  // 三 chunk 过审 → 改 nns 的译文但不重跑 Step 5（记录 sha 过期）→ merge 的 collectSet 排除它们
  const seedPartial = (dir, nns) => {
    for (const n of [1, 2, 3]) {
      pushThroughVerify(dir, n);
      writeReviews(dir, n);
    }
    for (const n of nns) fs.writeFileSync(transPath(dir, n), fs.readFileSync(transPath(dir, n), "utf-8").replace("段二：数字 42", "段二：数字 42（修复补充说明）"), "utf-8");
    const mr = runMerge(dir);
    assert.equal(mr.exitCode, 0, JSON.stringify(mr.errors));
    return mr;
  };
  const fixChunk = (dir, n) => {
    alignTranslation(dir, n); // Step 5 重过（记录对齐）
    writeReviews(dir, n); // 报告按当前译文重写 → done
  };
  const dir = makeWorkdir3();
  try {
    const mr = seedPartial(dir, [2, 3]);
    assert.deepEqual([mr.included, mr.excluded.map((e) => e.nn)], [[1], [2, 3]], "只收录 chunk 01；02、03 被排除（collectSet 按 chunk 号序）");
    let r = run(dir, {});
    assert.equal(r.state.global, "merged", "前置：合并之后（merged-draft.md 在场）");
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "verify", "verify"], "记录过期的两个 chunk 回 verify");
    assert.deepEqual([r.queue.action.step, r.queue.action.outputs, r.queue.q], ["verify", ["verify-results.json"], []], "动作是回退 chunk（02）的 verify");
    assert.deepEqual(mergeMissing(r.state), [], "还没过审 → 不出「合并时被排除」⚠");
    assert.deepEqual(mergeStale(r.state), [], "收录的 chunk 01 没动 → 不出过期 ⚠");
    // chunk 02 修好 → 一条 ⚠（单 chunk 文案逐字）；chunk 03 还在 verify → 回退 chunk 仍先于 merge（同 TC4-4 的顺序）
    fixChunk(dir, 2);
    r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "verify"]);
    assert.deepEqual(mergeMissing(r.state), [MERGE_MISSING_W("02", "它")], "恰一条新 ⚠，单 chunk 文案逐字");
    assert.equal(deriveState(scanWorkdir(dir)).warnings.at(-1), MERGE_MISSING_W("02", "它"), "排在 deriveState 的 warnings 末尾");
    assert.ok(r.statusText.includes(`⚠ ${MERGE_MISSING_W("02", "它")}`), "人话段有这一行");
    assert.deepEqual(mergeStale(r.state), [], "不是 changed——chunk 02 不在收录集里");
    assert.deepEqual([r.queue.action.step, r.queue.action.inputs, r.queue.q], ["verify", [`chunks/${r.inv.chunks.find((c) => c.nn === 3).name}`, "brief.md"], []], "chunk 03 还在 verify → 回退 chunk 先于 merge");
    assert.ok(!r.statusText.includes("step: merge"), "动作段不给 merge");
    // chunk 03 也修好 → 一条 ⚠「chunk 02、03」「没有它们」；没有回退 chunk 了 → 动作位 merge
    fixChunk(dir, 3);
    r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"]);
    assert.deepEqual(mergeMissing(r.state), [MERGE_MISSING_W("02、03", "它们")], "一条 ⚠、升序、复数文案");
    assert.deepEqual(mergeStale(r.state), [], "不是 changed——它们不在收录集里");
    assert.deepEqual([r.queue.q, r.queue.action], [[], MERGE_ACTION], "动作位给 merge");
    assert.ok(r.statusText.includes(MERGE_ACTION_TEXT), "动作指令段渲染 merge");
    assert.match(r.statusText, /^全部 3 chunk 过审，当前全局阶段：merged，已耗时 [\d.]+h。/m, "人话行照旧（plainLines 不动）");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), [], "人话自检为空");
    assert.deepEqual(mergeMissing(jsonState(dir)), [MERGE_MISSING_W("02、03", "它们")], "--json 通道同源");
    // 重跑 merge → 收录 [1,2,3] → ⚠ 消失、动作回到全局那一步
    const mr2 = runMerge(dir);
    assert.deepEqual([mr2.exitCode, mr2.included], [0, [1, 2, 3]], JSON.stringify(mr2.errors));
    r = run(dir, {});
    assert.deepEqual([mergeMissing(r.state), mergeStale(r.state)], [[], []], "⚠ 消失");
    assert.deepEqual([r.queue.q, r.queue.action], [[], { step: "consistency", inputs: ["merged-draft.md"], outputs: ["consistency-testdoc.md"] }], "动作回到 consistency");
    assert.ok(!r.statusText.includes("step: merge") && !r.statusText.includes("合并时被排除"), "人话段与动作段都不再提");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  // 只排除一个 chunk：修好它之后没有回退 chunk 挡着 → 单 chunk ⚠ + 动作位 merge
  const dir1 = makeWorkdir3();
  try {
    const mr = seedPartial(dir1, [2]);
    assert.deepEqual([mr.included, mr.excluded.map((e) => e.nn)], [[1, 3], [2]], "收录 01、03，排除 02");
    let r = run(dir1, {});
    assert.deepEqual([r.state.chunks.map((c) => c.stage), r.queue.action.step, mergeMissing(r.state).length], [["done", "verify", "done"], "verify", 0], "还没过审：动作是它的 verify、不出 ⚠");
    fixChunk(dir1, 2);
    r = run(dir1, {});
    assert.deepEqual([mergeMissing(r.state), r.queue.q, r.queue.action], [[MERGE_MISSING_W("02", "它")], [], MERGE_ACTION], "修好 → 单 chunk ⚠ + 动作位 merge");
    assert.deepEqual(plainSelfCheck(plainLines(dir1, r.inv, r.state, r.queue, {}), r.state), [], "人话自检为空");
  } finally {
    fs.rmSync(dir1, { recursive: true, force: true });
  }
});

test("TC4-6 不判 / 不过期时动作照旧（S24）：(a) merged 阶段没动 → consistency；(b) consistency 阶段没动 → cold-read；(c) 手写的 merge 事件不带 chunkShas → 不给 merge、不出 ⚠；(d) delivered → step: none；(e) cold-read 阶段里 chunk 译文改了 → 不给 merge（冻结窗补审队列照排）", () => {
  const CONSISTENCY_ACTION = { step: "consistency", inputs: ["merged-draft.md"], outputs: ["consistency-testdoc.md"] };
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    let r = run(dir, {});
    assert.equal(r.state.global, "merged", "前置：(a) 合并之后");
    assert.deepEqual([r.queue.q, r.queue.action], [[], CONSISTENCY_ACTION], "(a) merged 阶段没动 → consistency");
    assert.deepEqual([mergeStale(r.state), mergeMissing(r.state)], [[], []], "(a) 不出 ⚠");
    writeChecklist(dir);
    r = run(dir, {});
    assert.equal(r.state.global, "consistency", "前置：(b) 统稿清单在场");
    assert.deepEqual([r.queue.q, r.queue.action], [[], { step: "cold-read", inputs: ["merged-draft.md"], outputs: ["cold-read-testdoc.md"] }], "(b) consistency 阶段没动 → cold-read");
    assert.deepEqual([mergeStale(r.state), mergeMissing(r.state)], [[], []], "(b) 不出 ⚠");
    fs.writeFileSync(path.join(dir, "cold-read-testdoc.md"), "# 冷读台账\n", "utf-8");
    editTranslation(dir, 1); // 合并之后译文改了，但已进冻结窗
    r = run(dir, {});
    assert.deepEqual([r.state.global, r.state.chunks[0].stage], ["cold-read", "re-review"], "前置：(e) 冻结窗、chunk 01 re-review");
    assert.deepEqual([r.queue.q, r.queue.action], [TC1_Q(1), null], "(e) 冻结窗补审队列照排，不给 merge");
    assert.deepEqual([mergeStale(r.state), mergeMissing(r.state)], [[], []], "(e) 不出 ⚠");
    assert.ok(!r.statusText.includes("step: merge"), "(e) 动作段不给 merge");
    reVerify(dir, 1);
    r = run(dir, {});
    assert.deepEqual([r.queue.q, r.queue.action], [[], { step: "pm-review", inputs: ["merged-draft.md"], outputs: ["pm-review-testdoc.md"] }], "(e) 报告重写 → 全局动作 pm-review，不是 merge");
    assert.deepEqual([mergeStale(r.state), mergeMissing(r.state)], [[], []]);
    fs.writeFileSync(path.join(dir, "translated-testdoc-zh.md"), "# 交付\n", "utf-8");
    r = run(dir, {});
    assert.equal(r.state.global, "delivered", "前置：(d) 已交付");
    assert.deepEqual([r.queue.q, r.queue.action], [[], { step: "none", inputs: [], outputs: [] }], "(d) delivered → step: none");
    assert.deepEqual([mergeStale(r.state), mergeMissing(r.state)], [[], []], "(d) 不出 ⚠");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  // (c) 照 TC3-4 的写法：只有 merged-draft.md、没有 merge 事件 → 再手写一条不带 chunkShas 的 merge 事件；chunk 03 改了且 done
  const dir2 = makeWorkdir3();
  try {
    for (const n of [1, 2, 3]) {
      pushThroughVerify(dir2, n);
      writeReviews(dir2, n);
    }
    fs.writeFileSync(path.join(dir2, "merged-draft.md"), "# merged\n", "utf-8");
    editTranslation(dir2, 3);
    writeReviews(dir2, 3);
    let r = run(dir2, {});
    assert.deepEqual([r.state.global, r.inv.merge, r.state.chunks[2].stage], ["merged", null, "done"], "前置：合并之后、没有 merge 事件、chunk 03 done");
    assert.deepEqual([r.queue.q, r.queue.action], [[], CONSISTENCY_ACTION], "没有 merge 事件 → 全局那一步，不给 merge");
    assert.deepEqual([mergeStale(r.state), mergeMissing(r.state)], [[], []], "不出 ⚠");
    appendEvents(dir2, { ev: "merge", included: [1, 2, 3], excluded: [], clearedMarkers: 0, mergedSha: "000000000000", bytes: 8 });
    r = run(dir2, {});
    assert.deepEqual([r.inv.merge.chunkShas, r.inv.merge.t !== null], [null, true], "前置：事件不带 chunkShas");
    assert.deepEqual([r.queue.q, r.queue.action], [[], CONSISTENCY_ACTION], "(c) 不判 → 不给 merge、动作照旧");
    assert.deepEqual([mergeStale(r.state), mergeMissing(r.state)], [[], []], "(c) 不出 ⚠");
  } finally {
    fs.rmSync(dir2, { recursive: true, force: true });
  }
});

// ---------- TC-C-03（S25）：consistency 阶段也排合并后补审队列（TC5-）----------
//
// S23 的队列只限 merged，理由是"consistency 之后落到 re-review 的 chunk 多半是统稿替换类、以 consistency 重扫代替重审"。
// 复查量翻：终检第 4 段的完备性矩阵要求每一节四个维度都有对得上 sha 的报告，没有替换类豁免；已交付运行里合并后的改动
// 最后都补审了、多数是主 agent 手工派的。S25：队列在 merged / consistency 两个阶段都排（判法 reviewUnits 不动），
// 次序不变：回退 chunk → 合并后补审队列 → 冻结窗补审队列 → 过期则 merge → 全局动作；派发不记补审轮（consistency 不在 FREEZE_STAGES）。
// 夹具同 TC1-：seedMerged → editTranslation（记录对齐、报告不重写 → re-review）→ consistency-testdoc.md 在场。

test("TC5-1 consistency 阶段派发不记补审轮、不受硬门约束（S25）：dispatch 物化 4 个单元（输出名 = reviews/review-<dim>-chunk-03-s2.md，维按 DIMS 序）、追加 4 条 dispatch 事件、没有 freeze-round、没有 pending.md；事件流里补审轮已到上限（两条 freeze-round）时也照样派发、退出码 0、freeze-round 仍是 2 条", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3);
    runMerge(dir); // 刷新合并稿：这里钉的是派发，不让 S24 的 merge 动作混进来
    writeChecklist(dir);
    let r = run(dir, { verb: "dispatch" });
    assert.equal(r.exitCode, 0, JSON.stringify(r.errors));
    assert.equal(r.queue.dispatch?.length, 4, "物化 4 个单元");
    assert.deepEqual(r.queue.dispatch.map((d) => d.output), DIMS.map((dim) => `reviews/review-${dim}-chunk-03-s2.md`), "输出名 = 4 维各自的 chunk 03 s2 delta 报告");
    let evs = scanWorkdir(dir).events;
    const disp = evs.filter((e) => e.ev === "dispatch");
    assert.equal(disp.length, 4, "追加 4 条 dispatch 事件");
    assert.deepEqual(disp.map((e) => [e.nn, e.dim, e.sec]), DIMS.map((dim) => [3, dim, "s2"]));
    assert.equal(evs.filter((e) => e.ev === "freeze-round").length, 0, "consistency 阶段派发不记 freeze-round");
    assert.ok(!fs.existsSync(path.join(dir, "pending.md")), "没有硬门挂起");
    // 补审轮已到上限（事件流事实）→ 照样派发：inFreeze 只认 FREEZE_STAGES，consistency 不在窗内
    appendEvents(dir, [{ ev: "freeze-round", units: 4 }, { ev: "freeze-round", units: 4 }]);
    r = run(dir, { verb: "dispatch" });
    assert.equal(r.exitCode, 0, "硬门不套：" + JSON.stringify(r.errors));
    evs = scanWorkdir(dir).events;
    assert.equal(evs.filter((e) => e.ev === "dispatch").length, 8, "又派 4 条");
    assert.equal(evs.filter((e) => e.ev === "freeze-round").length, 2, "freeze-round 仍是预放的两条");
    assert.equal(r.state.counters.freezeRounds, 2);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC5-2 回退 chunk 先于 consistency 阶段的补审队列（S25）：chunk 03 re-review + chunk 02 的校验记录过期（回退 verify）→ 动作是 chunk 02 的 verify（inputs / outputs 同 TB7-13）、队列为空；记录对齐后 → queue.q = TC1_Q(3)、action 为 null", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3);
    runMerge(dir);
    writeChecklist(dir);
    setRecord(dir, 2, { translationSha: "000000000000" }); // 记录 sha 过期 → chunk 02 回 verify
    let r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "verify", "re-review"], "前置：chunk 02 回 verify、chunk 03 re-review");
    assert.equal(r.queue.action.step, "verify", "回退 chunk 先于补审队列");
    assert.deepEqual(r.queue.action.inputs, [`chunks/${r.inv.chunks.find((c) => c.nn === 2).name}`, "brief.md"], "inputs 同 TB7-13");
    assert.deepEqual(r.queue.action.outputs, ["verify-results.json"], "outputs 同 TB7-13");
    assert.deepEqual(r.queue.q, [], "队列为空——回退更先，补审单元不排");
    alignTranslation(dir, 2);
    r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "re-review"], "对齐后 chunk 02 回 done（译文没动，报告仍 fresh）");
    assert.deepEqual([r.queue.q, r.queue.action], [TC1_Q(3), null], "没有回退 chunk 了 → 轮到补审队列");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TC5-3 多个 chunk 一起、按号升序；没有待补审的 chunk 时照旧（S25）：(a) chunk 01 与 chunk 03 都在 re-review → queue.q = [...TC1_Q(1), ...TC1_Q(3)]、action 为 null、人话行按号升序列出两个；(b) consistency 阶段什么都没改 → 队列为空、动作 cold-read、人话行「全部 3 chunk 过审，当前全局阶段：consistency」不变", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3);
    editTranslation(dir, 1);
    runMerge(dir);
    writeChecklist(dir);
    const r = run(dir, {});
    assert.equal(r.state.global, "consistency", "前置：统稿清单在场");
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["re-review", "done", "re-review"], "两个 chunk 在 re-review");
    assert.deepEqual(r.queue.q, [...TC1_Q(1), ...TC1_Q(3)], "8 个单元：chunk 01 的 4 个在前、chunk 03 的 4 个在后（按号升序）");
    assert.equal(r.queue.action, null, "有单元 → action 为 null");
    assert.ok(r.statusText.includes("当前全局阶段：consistency，已完成 1/3：chunk 01「重审中（节 stale）」、chunk 03「重审中（节 stale）」——先做这些（见动作指令），再继续全局阶段。下次对我说：继续翻译 testdoc。"), `人话行：${r.statusText.split("\n").filter((l) => l.includes("全局阶段")).join(" | ")}`);
    assert.ok(!r.statusText.includes("全部 3 chunk 过审"), "不含全部过审");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), [], "人话自检为空");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  const dir2 = makeWorkdir3();
  try {
    seedMerged(dir2);
    writeChecklist(dir2);
    const r = run(dir2, {});
    assert.equal(r.state.global, "consistency", "前置：统稿清单在场");
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "前置：什么都没改");
    assert.deepEqual([r.queue.q, r.queue.action], [[], { step: "cold-read", inputs: ["merged-draft.md"], outputs: ["cold-read-testdoc.md"] }], "(b) 没有待补审的 chunk → 照旧是全局那一步");
    assert.ok(r.statusText.includes("全部 3 chunk 过审，当前全局阶段：consistency"), "(b) 人话行不变");
    assert.ok(!r.statusText.includes("先做这些"), "(b) 不出先做这些");
  } finally {
    fs.rmSync(dir2, { recursive: true, force: true });
  }
});

test("TC5-4 闭环（S25）：consistency 阶段改了译文（报告没重写）→ 4 个单元、action 为 null、过期 ⚠ 在场、动作段不给 merge → dispatch（exit 0，物化 4 个）→ delta 报告落位 → 队列清空、动作 merge → 重跑 merge → cold-read、⚠ 消失、人话行回到原样", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    editTranslation(dir, 3); // 不重跑 merge → 合并稿过期
    writeChecklist(dir);
    let r = run(dir, {});
    assert.equal(r.state.global, "consistency");
    assert.deepEqual(r.queue.q, TC1_Q(3), "4 个单元（4 维 × s2）");
    assert.equal(r.queue.action, null, "action 为 null");
    assert.deepEqual(mergeStale(r.state), [MERGE_STALE_W("03")], "过期 ⚠ 在场");
    assert.ok(!r.statusText.includes("step: merge"), "动作段不给 merge");
    r = run(dir, { verb: "dispatch" });
    assert.equal(r.exitCode, 0, JSON.stringify(r.errors));
    assert.equal(r.queue.dispatch?.length, 4, "物化 4 个");
    assert.deepEqual(r.queue.dispatch.map((d) => d.output), DIMS.map((dim) => `reviews/review-${dim}-chunk-03-s2.md`));
    const s2 = sectionSlices(fs.readFileSync(transPath(dir, 3), "utf-8")).find((s) => s.id === "s2");
    for (const dim of DIMS) {
      fs.writeFileSync(path.join(dir, "reviews", `review-${dim}-chunk-03-s2.md`), `sha: ${s2.sha}\nmodel: test\ntime: 2026-10-16T00:00:00Z\n结论：${dim} 合并后补审通过。\n`, "utf-8");
    }
    r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "delta 报告落位 → done");
    assert.deepEqual([r.queue.q, r.queue.action], [[], MERGE_ACTION], "队列清空 → 过期 → merge 动作");
    assert.ok(!r.statusText.includes("先做这些"), "人话段不再列先做这些");
    const mr = runMerge(dir);
    assert.deepEqual([mr.exitCode, mr.included], [0, [1, 2, 3]], JSON.stringify(mr.errors));
    writeChecklist(dir); // S26（TC-D-01）：合并稿变了，清单按新合并稿重写——这里钉的是重跑 merge 之后回到 cold-read
    r = run(dir, {});
    assert.deepEqual([r.queue.q, r.queue.action], [[], { step: "cold-read", inputs: ["merged-draft.md"], outputs: ["cold-read-testdoc.md"] }], "合并稿刷新 → cold-read");
    assert.deepEqual(mergeStale(r.state), [], "过期 ⚠ 消失");
    assert.ok(r.statusText.includes("全部 3 chunk 过审，当前全局阶段：consistency"), "人话行回到原样");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), [], "人话自检为空");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- TC-D-01（S26）：统稿清单带合并稿锚，status 先给重扫（TD1-）----------
//
// consistency.mjs 的清单头多一段「merged sha <12 位 hex>」（= buildChecklist 拿到的文本的 sha12，termbase.sha12）；status.mjs 的
// scanWorkdir 多两个推导输入：inv.consistencyAnchor（清单底料锚行的 hex）、inv.mergedSha（merged-draft.md 的 sha12，不在 → null）。
// 判法 consistencyListStale（deriveState 的 ⚠ 与 buildQueue 的动作位共用一处）：consistency 阶段、合并稿在场时，清单不带锚 → "no-anchor"、
// 锚 ≠ 现行 → "mismatch" → ⚠ + 动作位给 consistency（重扫）；排在 merge 动作（S24）之后、全局动作之前。
// 夹具同 TC1-：seedMerged → writeChecklist（带锚的清单）→ 阶段 consistency。「过期清单」的造法：touchMerged（手改 merged-draft.md——
// 不重跑 merge，S24 比的是译文 sha 与 merge 事件，不受影响；S26 比的是合并稿文本）。

const CONSISTENCY_SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "consistency.mjs");
const RESCAN_ACTION = { step: "consistency", inputs: ["merged-draft.md"], outputs: ["consistency-testdoc.md"] };
const RESCAN_ACTION_TEXT = 'step: consistency\ninputs: ["merged-draft.md"]\noutputs: ["consistency-testdoc.md"]';
const COLD_READ_ACTION = { step: "cold-read", inputs: ["merged-draft.md"], outputs: ["cold-read-testdoc.md"] };
const S26_NO_ANCHOR_W = "统稿清单不带合并稿锚——先重扫 consistency（动作位已给）";
const s26MismatchW = (anchor, merged) => `统稿清单是对着旧的合并稿扫的（清单锚 ${anchor} ≠ 现行 ${merged}）——先重扫 consistency（动作位已给）`;
const s26 = (state) => state.warnings.filter((w) => w.startsWith("统稿清单"));
const mergedShaOf = (dir) => sha12Of(path.join(dir, "merged-draft.md"));
const fpLine = (r) => r.statusText.split("\n").find((l) => l.includes("产物指纹"));

// 带合并稿锚的统稿清单（夹具）：读该目录当前的 merged-draft.md，写标题行 + 底料锚行——锚 = sha12(合并稿文本)，与 consistency.mjs
// buildChecklist 写的是同一个值；其余三个字段填 0（status 只读锚）。合并稿不在时只写标题行（= 不带锚）。
function writeChecklist(dir) {
  const L = ["# 统稿清单\n"];
  const mp = path.join(dir, "merged-draft.md");
  if (fs.existsSync(mp)) L.push(`- 底料锚：merged sha ${sha12Of(mp)}｜merged 0 字符｜chunk 0 个｜双语锚对 0 个\n`);
  fs.writeFileSync(path.join(dir, "consistency-testdoc.md"), L.join(""), "utf-8");
}
// 手改合并稿（末尾追加一行）：清单锚对不上现行合并稿；不重跑 merge → S24 不判（它比的是译文 sha 与 merge 事件）
function touchMerged(dir) {
  fs.appendFileSync(path.join(dir, "merged-draft.md"), "\n<!-- 手改：合并稿变了 -->\n", "utf-8");
}
// 真实 consistency.mjs CLI 重扫（与 SKILL.md Step 8 的调用同形：node consistency.mjs <workdir>）
function rescanWithCli(dir) {
  const cli = spawnSync(process.execPath, [CONSISTENCY_SCRIPT, dir], { encoding: "utf-8" });
  assert.equal(cli.status, 0, "consistency.mjs 重扫应成功：" + cli.stdout + cli.stderr);
}

test("TD1-1 推导输入（S26）：scanWorkdir 多读两项——inv.consistencyAnchor = 清单底料锚行的 12 位 hex、inv.mergedSha = sha12(merged-draft.md)；清单不在 / 不带锚 / 锚行格式坏（非 hex、升级前的旧格式、位数不对）→ 锚为 null；只有正文里的 12 位 hex → null，有合法锚行时正文另有 hex 仍取锚行的；合并稿变了 → mergedSha 跟着变、锚不变；合并稿不在 → mergedSha 为 null（锚照读）【改前红】", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    let inv = scanWorkdir(dir);
    assert.equal(inv.consistencyAnchor, null, "清单不在 → 锚为 null（merged 阶段）");
    assert.equal(inv.mergedSha, mergedShaOf(dir), "mergedSha = sha12(合并稿文本)（与 consistency.mjs 写锚用的 termbase.sha12 同算法同值）");
    writeChecklist(dir);
    inv = scanWorkdir(dir);
    assert.equal(inv.consistencyAnchor, mergedShaOf(dir), "锚 = 底料锚行的 hex（= sha12(合并稿)）");
    assert.equal(inv.consistencyAnchor, inv.mergedSha, "两项同值");
    // 合法锚行 + 正文另有 12 位 hex → 仍取锚行的
    fs.appendFileSync(path.join(dir, "consistency-testdoc.md"), "\n正文里另有 0123456789ab 与 abcdef012345 两处 hex。\n", "utf-8");
    assert.equal(scanWorkdir(dir).consistencyAnchor, mergedShaOf(dir), "正文另有 hex 不算锚");
    // 只有正文里的 hex、没有锚行 → null
    fs.writeFileSync(path.join(dir, "consistency-testdoc.md"), "# 统稿清单\n\n正文里的 0123456789ab 不是锚。\n", "utf-8");
    assert.equal(scanWorkdir(dir).consistencyAnchor, null, "只有正文里的 hex → null");
    // 锚行格式坏 → null
    const cur = mergedShaOf(dir);
    for (const line of [
      "- 底料锚：merged sha zzzzzzzzzzzz｜merged 0 字符｜chunk 0 个｜双语锚对 0 个",
      "- 底料锚：merged 7 字符｜chunk 0 个｜双语锚对 0 个",
      `- 底料锚：merged sha ${cur.slice(0, 11)}｜merged 0 字符｜chunk 0 个｜双语锚对 0 个`,
      `- 底料锚：merged sha ${cur}x｜merged 0 字符｜chunk 0 个｜双语锚对 0 个`,
    ]) {
      fs.writeFileSync(path.join(dir, "consistency-testdoc.md"), `# 统稿清单\n${line}\n`, "utf-8");
      assert.equal(scanWorkdir(dir).consistencyAnchor, null, `锚行格式坏 → null：${line}`);
    }
    // 合并稿变了 → mergedSha 跟着变、锚不变
    writeChecklist(dir);
    const anchor = scanWorkdir(dir).consistencyAnchor;
    touchMerged(dir);
    inv = scanWorkdir(dir);
    assert.equal(inv.consistencyAnchor, anchor, "锚不变（清单没重写）");
    assert.equal(inv.mergedSha, mergedShaOf(dir), "mergedSha = 新合并稿的 sha");
    assert.notEqual(inv.mergedSha, anchor);
    // 合并稿不在 → mergedSha 为 null（锚照读）；清单不在 → 锚为 null
    fs.rmSync(path.join(dir, "merged-draft.md"));
    inv = scanWorkdir(dir);
    assert.equal(inv.mergedSha, null, "合并稿不在 → null");
    assert.equal(inv.consistencyAnchor, anchor, "锚照读");
    fs.rmSync(path.join(dir, "consistency-testdoc.md"));
    assert.equal(scanWorkdir(dir).consistencyAnchor, null, "清单不在 → null");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TD1-2 锚 = 现行合并稿 → 不判（S26）：consistency 阶段、清单锚 = sha12(merged-draft.md) → 零条 S26 ⚠、动作照旧 cold-read、人话行「全部 3 chunk 过审，当前全局阶段：consistency」不变、人话自检为空；--json 通道同源【改前绿·钉子】", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    writeChecklist(dir);
    const r = run(dir, {});
    assert.equal(r.exitCode, 0, r.errors?.join(";"));
    assert.equal(r.state.global, "consistency", "前置：统稿清单在场");
    assert.deepEqual([r.queue.q, r.queue.action], [[], COLD_READ_ACTION], "锚对得上 → 全局那一步，不是重扫");
    assert.deepEqual(s26(r.state), [], "零条 S26 ⚠");
    assert.match(r.statusText, /^全部 3 chunk 过审，当前全局阶段：consistency，已耗时 [\d.]+h。下次对我说：继续翻译 testdoc。$/m, "人话行不变");
    assert.ok(!r.statusText.includes("统稿清单"), "人话段不提统稿清单");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), [], "人话自检为空");
    assert.deepEqual(s26(jsonState(dir)), [], "--json 通道同源");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TD1-3 锚 ≠ 现行合并稿 → ⚠ 一条 + 动作 consistency（S26）：清单带锚、之后手改了合并稿（不重跑 merge——S24 不判）→ 恰一条 ⚠（文案逐字，带清单锚与现行 sha）、排在 deriveState 的 warnings 末尾；动作位逐字 { step: consistency, inputs: [merged-draft.md], outputs: [consistency-testdoc.md] }、q 为空、不是 cold-read；人话行照旧 + ⚠ 行、动作指令段渲染 consistency；人话自检为空；--json 同源【改前红】", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    writeChecklist(dir);
    const anchor = mergedShaOf(dir);
    touchMerged(dir);
    const cur = mergedShaOf(dir);
    assert.notEqual(cur, anchor, "前置：合并稿变了");
    const r = run(dir, {});
    assert.equal(r.exitCode, 0, r.errors?.join(";"));
    assert.equal(r.state.global, "consistency");
    assert.deepEqual([mergeStale(r.state), mergeMissing(r.state)], [[], []], "S24 不判（比的是译文 sha 与 merge 事件）");
    assert.deepEqual(s26(r.state), [s26MismatchW(anchor, cur)], "恰一条 ⚠，文案逐字");
    assert.equal(deriveState(scanWorkdir(dir)).warnings.at(-1), s26MismatchW(anchor, cur), "排在 deriveState 的 warnings 末尾");
    assert.deepEqual([r.queue.q, r.queue.action], [[], RESCAN_ACTION], "动作位给 consistency（重扫），不是 cold-read");
    assert.match(r.statusText, /^全部 3 chunk 过审，当前全局阶段：consistency，已耗时 [\d.]+h。下次对我说：继续翻译 testdoc。$/m, "人话行照旧（plainLines 不动）");
    assert.ok(r.statusText.includes(`⚠ ${s26MismatchW(anchor, cur)}`), "人话段有 ⚠ 行");
    assert.ok(r.statusText.includes(RESCAN_ACTION_TEXT), "动作指令段渲染 consistency：" + r.statusText.split("## 动作指令")[1]);
    assert.ok(!r.statusText.includes("step: cold-read"), "不是 cold-read");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), [], "人话自检为空");
    assert.deepEqual(s26(jsonState(dir)), [s26MismatchW(anchor, cur)], "--json 通道同源");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TD1-4 清单不带锚 → ⚠（文案不同于锚不符）+ 动作 consistency（S26）：清单只有标题行（升级前扫的清单）→ 恰一条 ⚠「统稿清单不带合并稿锚——先重扫 consistency（动作位已给）」、排在 deriveState 的 warnings 末尾；动作位逐字重扫、q 为空、不是 cold-read；人话行照旧 + ⚠ 行、动作指令段渲染 consistency；人话自检为空；--json 同源【改前红】", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    fs.writeFileSync(path.join(dir, "consistency-testdoc.md"), "# 统稿清单\n", "utf-8");
    const r = run(dir, {});
    assert.equal(r.state.global, "consistency", "前置：统稿清单在场");
    assert.deepEqual([mergeStale(r.state), mergeMissing(r.state)], [[], []], "S24 不判");
    assert.deepEqual(s26(r.state), [S26_NO_ANCHOR_W], "恰一条 ⚠，文案逐字");
    assert.equal(deriveState(scanWorkdir(dir)).warnings.at(-1), S26_NO_ANCHOR_W, "排在 deriveState 的 warnings 末尾");
    assert.deepEqual([r.queue.q, r.queue.action], [[], RESCAN_ACTION], "动作位给 consistency（重扫）");
    assert.match(r.statusText, /^全部 3 chunk 过审，当前全局阶段：consistency，已耗时 [\d.]+h。下次对我说：继续翻译 testdoc。$/m, "人话行照旧");
    assert.ok(r.statusText.includes(`⚠ ${S26_NO_ANCHOR_W}`), "人话段有 ⚠ 行");
    assert.ok(r.statusText.includes(RESCAN_ACTION_TEXT), "动作指令段渲染 consistency：" + r.statusText.split("## 动作指令")[1]);
    assert.ok(!r.statusText.includes("step: cold-read"), "不是 cold-read");
    assert.deepEqual(plainSelfCheck(plainLines(dir, r.inv, r.state, r.queue, {}), r.state), [], "人话自检为空");
    assert.deepEqual(s26(jsonState(dir)), [S26_NO_ANCHOR_W], "--json 通道同源");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TD1-5 锚行格式坏 → 同「不带锚」（S26）：锚行不是 12 位 hex（非 hex 字符 / 升级前的旧格式「merged N 字符」/ 11 位 / 13 位）→ 每种都恰一条「不带合并稿锚」⚠ + 动作重扫、q 为空；换成合法锚行 → cold-read、⚠ 消失【改前红】", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    const cur = mergedShaOf(dir);
    for (const line of [
      "- 底料锚：merged sha zzzzzzzzzzzz｜merged 0 字符｜chunk 0 个｜双语锚对 0 个",
      "- 底料锚：merged 7 字符｜chunk 0 个｜双语锚对 0 个",
      `- 底料锚：merged sha ${cur.slice(0, 11)}｜merged 0 字符｜chunk 0 个｜双语锚对 0 个`,
      `- 底料锚：merged sha ${cur}x｜merged 0 字符｜chunk 0 个｜双语锚对 0 个`,
    ]) {
      fs.writeFileSync(path.join(dir, "consistency-testdoc.md"), `# 统稿清单\n${line}\n`, "utf-8");
      const r = run(dir, {});
      assert.deepEqual([r.state.global, s26(r.state), r.queue.q, r.queue.action], ["consistency", [S26_NO_ANCHOR_W], [], RESCAN_ACTION], `按不带锚报：${line}`);
    }
    writeChecklist(dir);
    const r = run(dir, {});
    assert.deepEqual([s26(r.state), r.queue.action], [[], COLD_READ_ACTION], "合法锚行 → cold-read、⚠ 消失");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TD1-6 清单正文别处有 12 位 hex：有合法锚行 + 正文另有 hex → 照常判（cold-read、零 S26 ⚠；人话段不提统稿清单；--json 同源）【改前绿·钉子】", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    writeChecklist(dir);
    fs.appendFileSync(path.join(dir, "consistency-testdoc.md"), "\n## ① 术语表面形式\n\n| 术语 | 已定译法 | 正文裸英文出现次数 |\n|---|---|---|\n| 0123456789ab | 术语甲 | 1 |\n| abcdef012345 | 术语乙 | 2 |\n\n正文里另有一处 fedcba987654。\n", "utf-8");
    const r = run(dir, {});
    assert.equal(r.state.global, "consistency");
    assert.deepEqual([s26(r.state), r.queue.q, r.queue.action], [[], [], COLD_READ_ACTION], "正文里的 hex 不被当锚：照常 cold-read");
    assert.ok(!r.statusText.includes("统稿清单"), "人话段不提统稿清单");
    assert.deepEqual(s26(jsonState(dir)), [], "--json 同源");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TD1-7 清单正文别处有 12 位 hex：只有正文里的 hex（哪怕是现行合并稿的 sha）、没有锚行 → 按「不带锚」报（⚠ + 重扫）【改前红】", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    const cur = mergedShaOf(dir);
    fs.writeFileSync(path.join(dir, "consistency-testdoc.md"), `# 统稿清单\n\n## ① 术语表面形式\n\n| 术语 | 已定译法 | 正文裸英文出现次数 |\n|---|---|---|\n| ${cur} | 术语甲 | 1 |\n| 0123456789ab | 术语乙 | 2 |\n`, "utf-8");
    const r = run(dir, {});
    assert.equal(r.state.global, "consistency", "前置：统稿清单在场");
    assert.deepEqual([s26(r.state), r.queue.q, r.queue.action], [[S26_NO_ANCHOR_W], [], RESCAN_ACTION], "正文里的 hex 不算锚 → 不带锚");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TD1-8 次序：过期清单 + 合并后补审队列 → 队列在前（S26 / S23）：只有过期清单 → 动作 consistency（重扫）；删掉 chunk 03 的 ai-tone 整 chunk 首审报告（译文没动 → review，不触发 S24）→ queue.q 恰 1 个 ai-tone 整 chunk 单元、action 为 null、动作段不给 consistency，⚠ 仍在；报告补回 → done → 轮到重扫【改前红】", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    writeChecklist(dir);
    touchMerged(dir);
    let r = run(dir, {});
    assert.deepEqual([r.queue.q, r.queue.action], [[], RESCAN_ACTION], "只有过期清单 → 动作 consistency（重扫）");
    fs.rmSync(path.join(dir, "reviews", "review-ai-tone-chunk-03.md"));
    r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "review"], "前置：chunk 03 在 review（ai-tone 首审缺席）");
    assert.deepEqual([mergeStale(r.state), mergeMissing(r.state)], [[], []], "S24 不判——这里钉的是 S26 的重扫与补审队列的次序");
    assert.equal(s26(r.state).length, 1, "S26 的 ⚠ 仍在");
    assert.deepEqual([r.queue.q, r.queue.action], [[{ dim: "ai-tone", nn: 3, sec: null, kind: "real" }], null], "合并后补审队列在前：action 为 null");
    assert.ok(r.statusText.includes("step: review  # 本轮送审 1 个单元"), "动作指令段渲染队列：" + r.statusText.split("## 动作指令")[1]);
    assert.ok(!r.statusText.includes('step: consistency'), "动作段不给 consistency");
    writeReviews(dir, 3);
    r = run(dir, {});
    assert.deepEqual([r.state.chunks.map((c) => c.stage), r.queue.q, r.queue.action], [["done", "done", "done"], [], RESCAN_ACTION], "报告补回 → done → 轮到重扫");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TD1-9 次序：过期清单 + 合并稿过期 → merge 在前（S26 / S24）：只有过期清单 → 动作 consistency（重扫）；改 chunk 03 译文并把报告重写（done）→ 动作位 merge（S24）、两类 ⚠ 都在、动作段渲染 merge、不给 consistency；重跑 runMerge → S24 ⚠ 消失、清单锚仍对不上 → 动作 consistency（重扫）【改前红】", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    writeChecklist(dir);
    const anchor = mergedShaOf(dir);
    touchMerged(dir);
    let r = run(dir, {});
    assert.deepEqual([r.queue.q, r.queue.action], [[], RESCAN_ACTION], "只有过期清单 → 动作 consistency（重扫）");
    editTranslation(dir, 3);
    writeReviews(dir, 3);
    r = run(dir, {});
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "前置：chunk 03 done（报告按当前译文重写）");
    assert.deepEqual(mergeStale(r.state), [MERGE_STALE_W("03")], "S24 的 ⚠ 在场");
    assert.equal(s26(r.state).length, 1, "S26 的 ⚠ 也在");
    assert.deepEqual([r.queue.q, r.queue.action], [[], MERGE_ACTION], "merge 在前：先重跑 merge 再重扫（重跑 merge 会换掉合并稿，先重扫等于白扫）");
    assert.ok(r.statusText.includes(MERGE_ACTION_TEXT), "动作指令段渲染 merge");
    assert.ok(!r.statusText.includes('step: consistency'), "动作段暂不给 consistency");
    const mr = runMerge(dir);
    assert.deepEqual([mr.exitCode, mr.included], [0, [1, 2, 3]], JSON.stringify(mr.errors));
    const cur = mergedShaOf(dir);
    assert.notEqual(cur, anchor, "前置：合并稿换了");
    r = run(dir, {});
    assert.deepEqual(mergeStale(r.state), [], "S24 的 ⚠ 消失");
    assert.deepEqual(s26(r.state), [s26MismatchW(anchor, cur)], "清单锚仍对不上");
    assert.deepEqual([r.queue.q, r.queue.action], [[], RESCAN_ACTION], "轮到重扫");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TD1-10 闭环：重扫（真实 CLI）之后 → cold-read（S26）：consistency.mjs 真跑出带锚的清单（锚 = sha12(合并稿)，与 status.mjs 读到的 inv.mergedSha 同值）→ cold-read；按清单改了 chunk 03 译文、重跑 runMerge → 恰一条 S26 ⚠（清单锚 = 旧合并稿的 sha、现行 = 新合并稿的 sha）+ 动作 consistency；再真跑一次 consistency.mjs（重扫）→ 清单锚换成现行 sha → cold-read、⚠ 消失、人话行回到原样；两份 status.md 的产物指纹不同【改前红】", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    rescanWithCli(dir);
    let r = run(dir, {});
    assert.equal(r.state.global, "consistency", "前置：真实清单在场");
    const sha1 = mergedShaOf(dir);
    assert.equal(r.inv.consistencyAnchor, sha1, "清单锚 = sha12(合并稿)：consistency.mjs 写锚与 status.mjs 读锚同一个算法同一个值");
    assert.deepEqual([r.queue.q, r.queue.action, s26(r.state)], [[], COLD_READ_ACTION, []], "锚对得上 → cold-read");
    const fp1 = fpLine(r);
    // 按清单改了 chunk 03 译文（报告重写 → done）、重跑 merge → 合并稿变了、清单没重扫
    editTranslation(dir, 3);
    writeReviews(dir, 3);
    runMerge(dir);
    const sha2 = mergedShaOf(dir);
    assert.notEqual(sha2, sha1, "前置：合并稿换了");
    r = run(dir, {});
    assert.deepEqual([mergeStale(r.state), s26(r.state)], [[], [s26MismatchW(sha1, sha2)]], "只有 S26 的 ⚠（merge 已重跑）");
    assert.deepEqual([r.queue.q, r.queue.action], [[], RESCAN_ACTION], "动作位给 consistency（重扫），不是 cold-read");
    assert.ok(!fpLine(r).includes(fp1), "合并稿与清单锚的状态变了 → status.md 头部的产物指纹行变了");
    // 重扫（真实 CLI）→ 锚换成现行 sha → cold-read
    rescanWithCli(dir);
    r = run(dir, {});
    assert.equal(r.inv.consistencyAnchor, sha2, "重扫后清单锚 = 现行合并稿的 sha");
    assert.deepEqual([r.queue.q, r.queue.action, s26(r.state)], [[], COLD_READ_ACTION, []], "重扫之后 → cold-read、⚠ 消失");
    assert.ok(r.statusText.includes("全部 3 chunk 过审，当前全局阶段：consistency"), "人话行回到原样");
    assert.ok(!r.statusText.includes("统稿清单"), "人话段不再提统稿清单");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TD1-11 其余阶段不判（S26）：锚不符的清单在 cold-read / pm-review / final-gate / delivered 阶段 → 零 S26 ⚠、动作不变（pm-review / final-gate / delivered / none）、人话段不提统稿清单；清单不带锚在 cold-read 阶段同样不判；merged 阶段（清单不在）→ 零 S26 ⚠、动作照旧是全局那一步【改前绿·钉子】", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    writeChecklist(dir);
    touchMerged(dir); // 锚不符（同一造法在 consistency 阶段里出 ⚠ + 重扫——TD1-3 钉着；本条不放那句正向对照，钉子要同色）
    let r = run(dir, {});
    assert.equal(r.state.global, "consistency", "前置：consistency 阶段");
    for (const [file, stage, action] of [
      ["cold-read-testdoc.md", "cold-read", { step: "pm-review", inputs: ["merged-draft.md"], outputs: ["pm-review-testdoc.md"] }],
      ["pm-review-testdoc.md", "pm-review", { step: "final-gate", inputs: ["manifest.md"], outputs: ["REPORT.md"] }],
      ["REPORT.md", "final-gate", { step: "delivered", inputs: [], outputs: [] }],
      ["translated-testdoc-zh.md", "delivered", { step: "none", inputs: [], outputs: [] }],
    ]) {
      fs.writeFileSync(path.join(dir, file), "# x\n", "utf-8");
      r = run(dir, {});
      assert.equal(r.state.global, stage, `前置：${stage}`);
      assert.deepEqual([s26(r.state), r.queue.q, r.queue.action], [[], [], action], `${stage}：锚不符也不判、动作不变`);
      assert.ok(!r.statusText.includes("统稿清单"), `${stage}：人话段不提统稿清单`);
    }
    // 退回 cold-read，清单换成不带锚的 → 同样不判
    for (const f of ["translated-testdoc-zh.md", "REPORT.md", "pm-review-testdoc.md"]) fs.rmSync(path.join(dir, f));
    fs.writeFileSync(path.join(dir, "consistency-testdoc.md"), "# 统稿清单\n", "utf-8");
    r = run(dir, {});
    assert.deepEqual([r.state.global, s26(r.state), r.queue.q, r.queue.action], ["cold-read", [], [], { step: "pm-review", inputs: ["merged-draft.md"], outputs: ["pm-review-testdoc.md"] }], "cold-read：清单不带锚也不判");
    assert.deepEqual(s26(jsonState(dir)), [], "--json 同源");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  // merged 阶段（清单不在）：动作照旧是全局那一步（与重扫动作同形）、零 S26 ⚠
  const dir2 = makeWorkdir3();
  try {
    seedMerged(dir2);
    const r = run(dir2, {});
    assert.deepEqual([r.state.global, s26(r.state), r.queue.q, r.queue.action], ["merged", [], [], RESCAN_ACTION], "merged 阶段：清单不在 → 不判；动作是 merged → consistency 的全局那一步");
    assert.deepEqual(s26(deriveState(scanWorkdir(dir2))), [], "deriveState 同源");
  } finally {
    fs.rmSync(dir2, { recursive: true, force: true });
  }
});

test("TD1-12 consistency 阶段合并稿不在 → 不判（S26）：清单带锚而 merged-draft.md 不在（阶段由清单在场推出来）→ 零 S26 ⚠、动作不因 S26 变（译文没动 → cold-read）；清单不带锚、合并稿不在 → 同样不判【改前绿·钉子】", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    writeChecklist(dir);
    fs.rmSync(path.join(dir, "merged-draft.md"));
    let r = run(dir, {});
    assert.equal(r.state.global, "consistency", "前置：阶段由清单在场推出来（合并稿不在也是 consistency）");
    assert.deepEqual([s26(r.state), r.queue.q, r.queue.action], [[], [], COLD_READ_ACTION], "合并稿不在 → 不判（锚 ≠ null 也不白给一次重扫）、动作不因 S26 变");
    assert.ok(!r.statusText.includes("统稿清单"), "人话段不提统稿清单");
    fs.writeFileSync(path.join(dir, "consistency-testdoc.md"), "# 统稿清单\n", "utf-8");
    r = run(dir, {});
    assert.deepEqual([s26(r.state), r.queue.action], [[], COLD_READ_ACTION], "清单不带锚、合并稿不在 → 同样不判（判法先看合并稿在不在、再看锚——锚在前会白给一次重扫）");
    assert.deepEqual(s26(jsonState(dir)), [], "--json 同源");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TD1-13 指纹含清单锚与合并稿 sha（S26；D16 的先例）：只有清单锚变（换成另一个合法 hex）→ 指纹变，锚复原 → 指纹复原（确定性）；合并稿变、锚不变 → 指纹变，status.md 头部的产物指纹行跟着变；清单不在、合并稿不在时两段为 -、指纹照常可算【改前红】", () => {
  const dir = makeWorkdir3();
  try {
    seedMerged(dir);
    writeChecklist(dir);
    const fp0 = fingerprint(scanWorkdir(dir));
    // 只有锚变
    fs.writeFileSync(path.join(dir, "consistency-testdoc.md"), "# 统稿清单\n- 底料锚：merged sha 000000000000｜merged 0 字符｜chunk 0 个｜双语锚对 0 个\n", "utf-8");
    const fp1 = fingerprint(scanWorkdir(dir));
    assert.notEqual(fp1, fp0, "只有清单锚变 → 指纹变");
    writeChecklist(dir);
    assert.equal(fingerprint(scanWorkdir(dir)), fp0, "锚复原 → 指纹复原（确定性；别的输入都没动）");
    // 合并稿变、锚不变
    const anchor = scanWorkdir(dir).consistencyAnchor;
    const fpBefore = fpLine(run(dir, {}));
    touchMerged(dir);
    const inv = scanWorkdir(dir);
    assert.equal(inv.consistencyAnchor, anchor, "前置：锚不变");
    const fp2 = fingerprint(inv);
    assert.notEqual(fp2, fp0, "合并稿变、锚不变 → 指纹变");
    assert.notEqual(fpLine(run(dir, {})), fpBefore, "status.md 头部的产物指纹行跟着变");
    // 清单不在、合并稿不在 → 两段为 -，指纹照常可算
    fs.rmSync(path.join(dir, "consistency-testdoc.md"));
    fs.rmSync(path.join(dir, "merged-draft.md"));
    const inv3 = scanWorkdir(dir);
    assert.equal(fingerprint(inv3), fingerprint(scanWorkdir(dir)), "照常可算且确定");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});


// ---------- TD3：零碎小修五处（S28；TC-D-03）——status 这头的一处：--help 退出码（第 1 处）。【改前红】= 对改前的树（949b3d1）实跑的颜色。
// 十个 CLI 的脚本路径从 import.meta.url 推（真实路径、不经 symlink——S3⑤ 守卫对 symlink 调用是 exit 4，与 --help 契约无关）。

test("TD3-S1 【改前红】--help 退出码（S28 第 1 处）：node status.mjs --help / -h（不带目录）→ 退出 0 且打印帮助（只走 stdout）；带一个不存在的目录 + --help → 也是 0、不报错——--help 是在问用法，不是用法错，十个 CLI 同一个契约", () => {
  for (const flag of ["--help", "-h"]) {
    const r = spawnSync(process.execPath, [SCRIPT, flag], { encoding: "utf-8" });
    assert.equal(r.status, 0, `${flag}（不带目录）应退出 0：${r.stdout}${r.stderr}`);
    assert.match(r.stdout, /^status\.mjs — xl-translator 状态机与续跑/);
    assert.equal(r.stderr, "", `${flag} 不走 stderr`);
  }
  const nope = path.join(os.tmpdir(), `td3s1-no-such-dir-${process.pid}`);
  assert.ok(!fs.existsSync(nope), "前置：目录不存在");
  const r = spawnSync(process.execPath, [SCRIPT, nope, "--help"], { encoding: "utf-8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /^status\.mjs — xl-translator 状态机与续跑/);
  assert.equal(r.stderr, "", "不报错");
  assert.ok(!fs.existsSync(nope), "不建目录");
});

test("TD3-S2 （钉子，改前绿）node status.mjs 不带任何参数 → 退出 1 且打印帮助、不写盘：--help 的让步不扩到「没给目录」本身", () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "td3s2-"));
  try {
    const r = spawnSync(process.execPath, [SCRIPT], { encoding: "utf-8", cwd });
    assert.equal(r.status, 1);
    assert.match(r.stdout, /^status\.mjs — xl-translator 状态机与续跑/);
    assert.equal(r.stderr, "");
    assert.deepEqual(fs.readdirSync(cwd), [], "不写盘");
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});

test("TD3-S3 【改前红】十个 CLI 的 --help 契约：status、consistency、merge、verify-mech、final-gate、handoff、derive-bilingual、import-draft、probe、termbase——node <脚本> --help 各退出 0、stdout 非空、只走 stdout（脚本路径从 import.meta.url 推，真实路径直调）", () => {
  const scriptsDir = path.dirname(SCRIPT);
  for (const name of ["status", "consistency", "merge", "verify-mech", "final-gate", "handoff", "derive-bilingual", "import-draft", "probe", "termbase"]) {
    const file = path.join(scriptsDir, `${name}.mjs`);
    assert.ok(fs.existsSync(file), `${name}.mjs 在`);
    const r = spawnSync(process.execPath, [file, "--help"], { encoding: "utf-8" });
    assert.equal(r.status, 0, `${name}.mjs --help 应退出 0：${r.stdout}${r.stderr}`);
    assert.ok(r.stdout.trim().length > 0, `${name}.mjs --help 的 stdout 非空`);
    assert.equal(r.stderr, "", `${name}.mjs --help 不走 stderr`);
  }
});

// ---------- TC-E-04（S34）：括注重复不判界面标签——status 这一头 ----------
//
// 为什么：界面标签（**推理（Reasoning）**）逐节重复是版式决定的，译者删不掉；已交付译文里 status 的 7 条括注重复 ⚠ 有 5 条是它（wsp），
// 照提示"回 Step 4 删标记"修不掉。同 chunk 与跨 chunk 两条路径都不判粗体标签段上的括注；判法在 termbase 的 labelAnnotationMatches /
// labelOnlyKeys（纯函数层在 termbase.test 的 TE3-T），这里钉两个入口：阶段回落、state.warnings、--json 的 annotationDups。

// TE3 共用：3 chunk 都推进到审校前（译文 / 台账 / 4 维报告齐）；over 指定的 chunk 换译文与台账，其余用默认夹具
const te3Text = (n, lines) =>
  `## 一\n\n第 ${n} 块段一：术语 alpha 保留。\n\n## 二\n\n${lines.join("\n\n")}\n\n## 三\n\n段三：结尾。`;
function seedTe3(dir, over = {}) {
  for (const n of [1, 2, 3]) {
    const o = over[n];
    pushThroughVerify(dir, n, o?.lines ? te3Text(n, o.lines) : undefined);
    writeLedger(dir, n, ...(o?.ledger ?? [`- «alpha-${n}» → 保留`]));
    writeReviews(dir, n);
  }
}
const TE3_NO_DUP = { cross: [], within: [] };
const te3Rm = (dir) => fs.rmSync(dir, { recursive: true, force: true });

test("TE3-S1 【改前红】同 chunk：粗体标签段上的括注不进重复——独占一行的标签两次、列表里的标签两次都不报、阶段不回；一处标签 + 两处正文 → 报，count 是 2（改前 3）", () => {
  const dir = makeWorkdir3();
  try {
    // a. 独占一行的标签两次（wsp 实形）
    seedTe3(dir, { 2: { lines: ["**推理（Reasoning）**", "段二：数字 42 与单位 3km 保持。", "**推理（Reasoning）**"], ledger: ["- «Reasoning» → 保留"] } });
    let r = run(dir, {});
    assert.deepEqual(r.state.annotationDups, TE3_NO_DUP);
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"], "同 chunk 重复不再把 chunk 02 派回 adjudicate");
    assert.ok(!r.state.warnings.some((w) => w.startsWith("括注重复")), r.state.warnings.join("\n"));
    assert.ok(!r.statusText.includes("⚠ 括注重复"), "人话段无括注重复 ⚠ 行");
    assert.equal(r.state.global, "ready-merge", "全局阶段照常推进");
    // b. 列表里的标签两次；标签后跟同行的说明文字不影响
    seedTe3(dir, {
      2: { lines: ["- **真值（Truth）：**每个头部都有一份。", "段二：数字 42 与单位 3km 保持。", "- **真值（Truth）：**每个头部都有一份。"], ledger: ["- «Truth» → 保留"] },
    });
    r = run(dir, {});
    assert.deepEqual(r.state.annotationDups, TE3_NO_DUP);
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"]);
    // c. 按位置去掉、不按括注串：一处标签 + 两处正文 → 报，count 是 2
    seedTe3(dir, {
      2: { lines: ["**推理（Reasoning）**", "段二：数字 42 与单位 3km 保持，再提推理（Reasoning）。", "末段又提推理（Reasoning）。"], ledger: ["- «Reasoning» → 保留"] },
    });
    r = run(dir, {});
    assert.deepEqual(r.state.annotationDups, { cross: [], within: [{ nn: 2, key: "reasoning", count: 2 }] });
    assert.equal(r.state.chunks[1].stage, "adjudicate");
    assert.deepEqual(r.state.warnings.filter((w) => w.startsWith("括注重复")), ["括注重复：chunk 02 译文里「reasoning」出现 2 次——回 Step 4 只留首处"]);
  } finally {
    te3Rm(dir);
  }
});

test("TE3-S2 【改前红】跨 chunk：标签方不进判定——标签方是违规方、标签方是归属方（首现）两种都不报；三个 chunk 阶段都是 done", () => {
  const dir = makeWorkdir3();
  try {
    // a. chunk 01 正文一处（首现保留）、chunk 02 标签一处——改前：cross 一条，violators [2]，chunk 02 回 adjudicate
    seedTe3(dir, {
      1: { lines: ["智能体（agent）完成核验。"], ledger: ["- «agent» → 保留"] },
      2: { lines: ["**智能体（agent）**：收尾。"], ledger: ["- «agent» → 保留"] },
    });
    let r = run(dir, {});
    assert.deepEqual(r.state.annotationDups, TE3_NO_DUP);
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"]);
    assert.ok(!r.state.warnings.some((w) => w.startsWith("括注重复")), r.state.warnings.join("\n"));
    // b. chunk 01 标签一处、chunk 02 正文一处——改前：归属方 chunk 01、违规方 chunk 02
    seedTe3(dir, {
      1: { lines: ["**智能体（agent）**：开篇。"], ledger: ["- «agent» → 保留"] },
      2: { lines: ["智能体（agent）完成核验。"], ledger: ["- «agent» → 保留"] },
    });
    r = run(dir, {});
    assert.deepEqual(r.state.annotationDups, TE3_NO_DUP);
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "done", "done"]);
  } finally {
    te3Rm(dir);
  }
});

test("TE3-S3 【改前绿·钉子】跨 chunk 的两头：标签 + 正文各一处（不是\"每一处\"）→ 照报；台账有、译文没有（零处不算）→ 照报", () => {
  const dir = makeWorkdir3();
  try {
    // 只看跨 chunk 那一头：同 chunk 那一头（标签 + 正文按位置数）是 TE3-S1 c 的事
    const CROSS = [{ key: "agent", owner: 1, violators: [2] }];
    const crossOnly = (r) => r.state.annotationDups.cross;
    const W = "括注重复：「agent」全文已在 chunk 01 首现保留，chunk 02 须回 Step 4 删除该标记";
    const crossWarnings = (r) => r.state.warnings.filter((w) => w.startsWith("括注重复：") && w.includes("全文已在"));
    // a. chunk 02：标签一处 + 正文一处
    seedTe3(dir, {
      1: { lines: ["智能体（agent）完成核验。"], ledger: ["- «agent» → 保留"] },
      2: { lines: ["**智能体（agent）**：收尾。", "再提智能体（agent）。"], ledger: ["- «agent» → 保留"] },
    });
    let r = run(dir, {});
    assert.deepEqual(crossOnly(r), CROSS);
    assert.equal(r.state.chunks[1].stage, "adjudicate");
    assert.deepEqual(crossWarnings(r), [W]);
    // b. chunk 02：台账有 «agent»、译文里没有
    seedTe3(dir, {
      1: { lines: ["智能体（agent）完成核验。"], ledger: ["- «agent» → 保留"] },
      2: { lines: ["这里没有括注。"], ledger: ["- «agent» → 保留"] },
    });
    r = run(dir, {});
    assert.deepEqual(crossOnly(r), CROSS);
    assert.equal(r.state.chunks[1].stage, "adjudicate");
    assert.deepEqual(crossWarnings(r), [W]);
  } finally {
    te3Rm(dir);
  }
});

test("TE3-S4 【改前绿·钉子】照判：粗体整句里的括注出现两次 → 同 chunk 重复照报、阶段回 adjudicate", () => {
  const dir = makeWorkdir3();
  try {
    seedTe3(dir, {
      2: {
        lines: [
          "**Air Street Capital 普通合伙人，投资 AI 优先（AI-first）公司。**",
          "段二：数字 42 与单位 3km 保持。",
          "**Air Street Capital 普通合伙人，投资 AI 优先（AI-first）公司。**",
        ],
        ledger: ["- «AI-first» → 保留"],
      },
    });
    const r = run(dir, {});
    assert.deepEqual(r.state.annotationDups, { cross: [], within: [{ nn: 2, key: "ai-first", count: 2 }] });
    assert.deepEqual(r.state.chunks.map((c) => c.stage), ["done", "adjudicate", "done"]);
    assert.deepEqual(r.state.warnings.filter((w) => w.startsWith("括注重复")), ["括注重复：chunk 02 译文里「ai-first」出现 2 次——回 Step 4 只留首处"]);
  } finally {
    te3Rm(dir);
  }
});

// ---------- TC-E-05（HANDOFF S35）重评线退役、已交付不出对账 WARN ----------

test("TE4-1 【改前红】重评线退役：91 次派发不出声——人话段与 --json 都没有「>90」；counters 不再有 dispatchTotal 键", () => {
  const dir = makeWorkdir(1);
  try {
    appendEvents(dir, Array.from({ length: 91 }, (_, i) => ({ ev: "dispatch", nn: 1, dim: DIMS[i % 4], sec: null })));
    const r = run(dir, {});
    assert.ok(!r.state.warnings.some((x) => x.includes(">90")), "--json：没有「审校派发 … >90」的 WARN");
    assert.ok(!r.statusText.includes(">90"), "人话段：没有「审校派发 … >90」那一行");
    assert.ok(!("dispatchTotal" in r.state.counters), "counters 不再有 dispatchTotal 键");
    assert.equal(r.exitCode, 0, "不阻塞");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TE4-2 【改前红】已交付的运行不出对账 WARN：交付物在场、merged-draft.md 的 mtime 晚于末事件 60s → 人话段与 --json 都没有对账 WARN", () => {
  const dir = makeWorkdir(1);
  try {
    appendEvents(dir, { ev: "resume" });
    const lastT = readEvents(dir).at(-1).t;
    const m = path.join(dir, "merged-draft.md");
    fs.writeFileSync(m, "# merged\n", "utf-8");
    fs.utimesSync(m, new Date(), new Date(Date.parse(lastT) + 60000));
    fs.writeFileSync(path.join(dir, "translated-testdoc-zh.md"), "# 交付\n", "utf-8");
    const r = run(dir, {});
    assert.equal(r.state.global, "delivered", "前置：交付物在场");
    assert.ok(!r.state.warnings.some((w) => w.includes("对账 WARN")), "--json：已交付不出对账 WARN");
    assert.ok(!r.statusText.includes("S2⑤ 对账 WARN"), "人话段同步干净");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TE4-3 【改前绿·钉子】未交付的运行照出对账 WARN：合并稿 / verify-results / 双语版 / staging 里的文件各自晚于末事件 → 各报一条、点名那个文件", () => {
  const cases = [
    ["merged-draft.md", "merged-draft.md", "# merged\n"],
    ["verify-results.json", "verify-results.json", "[]\n"],
    ["translated-testdoc-bilingual.md", "translated-testdoc-bilingual.md", "# 双语\n"],
    ["staging/unit-01.md", "unit-01.md", "# 单元\n"],
  ];
  for (const [rel, base, body] of cases) {
    const dir = makeWorkdir(1);
    try {
      appendEvents(dir, { ev: "resume" });
      const lastT = readEvents(dir).at(-1).t;
      const p = path.join(dir, rel);
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, body, "utf-8");
      fs.utimesSync(p, new Date(), new Date(Date.parse(lastT) + 60000));
      const r = run(dir, {});
      const w = r.state.warnings.find((x) => x.includes("对账 WARN"));
      assert.ok(w, `${rel}：--json 通道对账 WARN 在场`);
      assert.ok(w.includes(base), `${rel}：WARN 点名这个文件`);
      assert.ok(r.statusText.includes("S2⑤ 对账 WARN") && r.statusText.includes(base), `${rel}：人话段 ⚠ 行同源在场`);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

test("TE4-4 【改前绿·钉子】其余计数器不变：91 次派发照数进 dispatchedSinceSessionEnd、session-end 后归零；打回 / 升级 / 修复环 / 冻结窗轮各归各", () => {
  const dispatches = Array.from({ length: 91 }, (_, i) => ({ ev: "dispatch", nn: (i % 2) + 1 }));
  const before = deriveCounters(dispatches);
  assert.equal(before.dispatchedSinceSessionEnd, 91, "窗内派发照数（含探针派发）");
  const c = deriveCounters([
    ...dispatches,
    { ev: "session-end" },
    { ev: "dispatch", nn: 1 },
    { ev: "reject", nn: 2 }, { ev: "reject", nn: 2 }, { ev: "verify-pass", nn: 2 }, { ev: "reject", nn: 2 },
    { ev: "escalate", nn: 2 }, { ev: "escalate", nn: 2 },
    { ev: "fix", nn: 1 }, { ev: "fix", nn: 1 },
    { ev: "freeze-round" },
  ]);
  assert.equal(c.dispatchedSinceSessionEnd, 1, "session-end 后重新计数");
  assert.deepEqual(c.mechanicalRejects, { 2: 1 }, "打回：verify-pass 清零后再计 1");
  assert.deepEqual(c.escalations, { 2: 2 }, "升级：累计不重置");
  assert.deepEqual(c.reviewRounds, { 1: 2 }, "修复环轮");
  assert.equal(c.freezeRounds, 1, "冻结窗补审轮");
});

// ---------- TC-F-02（HANDOFF S41）：status 判"交付物在场"时不再经正则 ----------
//
// 为什么：inv.globals.delivered / bilingual 两处原先把标题直接拼进 new RegExp——标题含成对的括号 / 方括号时被当成分组、字符类，
// 文件名对不上，永远判"未交付"；含不成对的括号时 new RegExp 直接抛 SyntaxError、status 崩。五个已交付运行的标题都不含元字符，
// 所以现在不出事。现在两处直接判路径在不在（没有正则，就没有要转义的东西）。两条都是改前红。

// 造一个标题带正则元字符的已分段工作目录，交付物与双语版都在场
function workdirWithTitle(title) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "st-tf2-"));
  const orig = path.join(dir, `original-${title}.md`);
  fs.writeFileSync(orig, doc(6), "utf-8");
  assert.equal(segRun(orig, dir, { minKB: 0.5, maxKB: 1, quiet: true }).exitCode, 0, "夹具分段失败");
  fs.writeFileSync(path.join(dir, `translated-${title}-zh.md`), "> **原文**：T\n\n---\n\n正文。\n", "utf-8");
  fs.writeFileSync(path.join(dir, `translated-${title}-bilingual.md`), "> **原文**：T\n\n---\n\n正文。\n", "utf-8");
  return dir;
}

test("TF2-1 【改前红】标题含成对的正则元字符时交付物照常判在场：Report (2026) [final] 的交付物与双语版都在 → delivered / bilingual 为 true", () => {
  const dir = workdirWithTitle("Report (2026) [final]");
  try {
    const g = scanWorkdir(dir).globals;
    assert.equal(g.delivered, true, "交付物在场（改前括号被当成正则分组、方括号被当成字符类，是 false）");
    assert.equal(g.bilingual, true, "双语版在场");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("TF2-2 【改前红】标题含不成对的括号时 status 不崩：Draft (v2 → scanWorkdir 正常返回，交付物照常判在场", () => {
  const dir = workdirWithTitle("Draft (v2");
  try {
    const g = scanWorkdir(dir).globals;
    assert.equal(g.delivered, true, "交付物在场（改前 new RegExp 抛 SyntaxError）");
    assert.equal(g.bilingual, true, "双语版在场");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
