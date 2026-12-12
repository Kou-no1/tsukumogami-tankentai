"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const http = require("node:http");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, ".."), prefix = "/tsukumogami-tankentai/";
const output = path.join(root, "artifacts", "learning-path");
const MAIN_KEY = "tsukumogami:v1", ACTIVITY_KEY = "tsukumogami:activities:session:v1", LEARNING_KEY = "tsukumogami:learning:session:v1";
const mainRecord = '{ "collected": ["kama"], "clues": {"kama":[0,1],"wash":[1]}, "ruby": false, "sound": false, "activeChapter": 1, "museumWing": 1 }';
const activityRecord = '{"version":1,"completed":["radio"],"compared":[["radio",[0]]]}';
const mime = { ".html": "text/html; charset=utf-8", ".js": "application/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4" };
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (!url.pathname.startsWith(prefix)) { res.writeHead(404).end(); return; }
    const file = path.resolve(root, decodeURIComponent(url.pathname.slice(prefix.length)) || "index.html");
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    res.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" }).end(await fs.readFile(file));
  } catch { if (!res.headersSent) res.writeHead(404); res.end(); }
});
const click = (page, selector) => page.locator(selector).click();
const mainRaw = page => page.evaluate(key => localStorage.getItem(key), MAIN_KEY);
const activityRaw = page => page.evaluate(key => sessionStorage.getItem(key), ACTIVITY_KEY);
const learningRaw = page => page.evaluate(key => sessionStorage.getItem(key), LEARNING_KEY);
const progress = (page, id) => page.evaluate(id => TsukuLearning.progress(id), id);
async function seed(page, base) {
  await page.goto(base + "learn.html");
  await page.evaluate(({ mainKey, mainRecord, activityKey, activityRecord }) => {
    localStorage.setItem(mainKey, mainRecord); sessionStorage.setItem(activityKey, activityRecord);
  }, { mainKey: MAIN_KEY, mainRecord, activityKey: ACTIVITY_KEY, activityRecord });
}
async function fit(page, label, selector) {
  const dimensions = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: document.documentElement.clientWidth }));
  assert(dimensions.scroll <= dimensions.width + 2, label + " horizontal overflow: " + JSON.stringify(dimensions));
  if (selector) {
    const cards = await page.locator(selector).evaluateAll(nodes => nodes.map(node => {
      const r = node.getBoundingClientRect(); return { width: r.width, height: r.height, text: node.textContent.trim(), overflow: node.scrollWidth > node.clientWidth + 2 };
    }));
    assert(cards.length > 0 && cards.every(c => c.width >= 44 && c.height >= 48 && c.text && !c.overflow), label + " usable actions: " + JSON.stringify(cards));
  }
}
async function expectRoute(page, file, tool, course) {
  await page.waitForURL(url => url.pathname.endsWith("/" + file) && url.searchParams.get("tool") === tool && url.searchParams.get("course") === course);
  assert.equal(await mainRaw(page), mainRecord, file + " leaves the original exploration record byte-for-byte unchanged");
}
async function finishOperation(page, id) {
  if (id === "slate") { await click(page, "#slate-write"); await click(page, "#slate-erase"); }
  else if (id === "kama") for (const i of [0, 1, 2]) await click(page, "#kama-spot-" + i);
  else if (id === "tomi") { await click(page, "#tomi-load"); for (let i = 0; i < 3; i++) await click(page, "#tomi-turn"); }
  else throw Error("No operation fixture for " + id);
  assert(await page.locator("#fact").isVisible(), id + " actually completed its operation");
}
async function courseJourney(browser, base, course, id, width) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, locale: "ja-JP", reducedMotion: "reduce" });
  const page = await context.newPage(), errors = []; page.on("pageerror", error => errors.push(String(error)));
  try {
    await seed(page, base); await page.goto(base);
    assert.equal(await page.locator(".tl-course-grid .tl-course-card").count(), 3, "three visible course entrances");
    await fit(page, width + " home course entrances", ".tl-course-card");
    await click(page, '.tl-course-card[data-tl-course="' + course + '"]');
    await page.waitForURL(url => url.pathname.endsWith("/learn.html") && url.searchParams.get("course") === course);
    await click(page, '.tl-tool-card[data-tl-tool="' + id + '"]');
    await expectRoute(page, "learn.html", id, course);
    const links = await page.locator(".tl-steps a").evaluateAll(as => as.map(a => a.href));
    assert.equal(links.length, 4);
    assert(links.every(href => { const u = new URL(href); return u.searchParams.get("tool") === id && u.searchParams.get("course") === course; }), "all steps refer to the selected tool and course");
    await fit(page, width + " course route", ".tl-next-featured .tl-primary");
    await click(page, ".tl-next-featured .tl-primary"); await expectRoute(page, "observe.html", id, course);
    assert.equal(await page.evaluate(() => current.id), id);
    assert.equal((await progress(page, id)).observed, false);
    await click(page, "#choice-0"); assert.equal((await progress(page, id)).observed, true);
    await fit(page, width + " observation next action", "#learning-path .tl-next .tl-primary");
    await click(page, "#learning-path .tl-next .tl-primary"); await expectRoute(page, "hands-on.html", id, course);
    assert.equal(await page.locator("#activity").getAttribute("data-tool"), id);
    await finishOperation(page, id); assert.equal((await progress(page, id)).operated, true);
    assert.equal((await progress(page, id)).compared, false);
    await click(page, "#learning-path .tl-next .tl-primary"); await expectRoute(page, "hands-on.html", id, course);
    assert.equal(new URL(page.url()).searchParams.get("step"), "compare");
    assert(await page.locator("#activity-compare").isVisible(), "comparison link resumes the same completed tool");
    const questions = await page.evaluate(id => comparisonQuestions(byId.get(id)), id);
    for (const [i, question] of questions.entries()) await page.locator('[data-question="' + i + '"]').getByRole("button", { name: question.correct, exact: true }).click();
    assert.equal((await progress(page, id)).compared, true);
    const passport = await activityRaw(page);
    assert(JSON.parse(passport).completed.includes("radio"), "pre-existing activity record survives the new operation");
    await fit(page, width + " comparison next action", "#learning-path .tl-next .tl-primary");
    await click(page, "#learning-path .tl-next .tl-primary"); await expectRoute(page, "worksheet.html", id, course);
    assert.equal(new URL(page.url()).searchParams.get("mode"), "museum");
    assert.equal(await page.locator("#museumMode").getAttribute("aria-pressed"), "true");
    assert.deepEqual(await page.evaluate(() => museumIds), [id], "a new exhibit starts with the selected course tool");
    const memo = page.locator('[data-museum-note="' + id + '"]');
    assert(await page.locator("#museumFinish").isDisabled(), "empty explanation is not complete");
    await memo.fill("形を見て、使い方の工夫を調べた。");
    await memo.evaluate(el => { el.focus(); el.setSelectionRange(3, 3); window.learningTestMemo = el; });
    await page.keyboard.insertText("よく");
    assert.deepEqual(await memo.evaluate(el => ({ same: el === window.learningTestMemo, focus: document.activeElement === el, caret: el.selectionStart })), { same: true, focus: true, caret: 5 }, "autosave preserves the textarea and insertion point");
    const note = await memo.inputValue();
    assert.equal((await progress(page, id)).explained, false, "writing and saving a draft is not completion");
    await page.evaluate(() => { window.print = () => { window.learningTestPrinted = true; }; });
    await click(page, "#print"); await page.waitForFunction(() => window.learningTestPrinted === true);
    assert.equal((await progress(page, id)).explained, false, "printing alone is not completion");
    await click(page, '#worksheetPath .tl-step-link[href*="observe.html"]'); await expectRoute(page, "observe.html", id, course);
    await page.goBack(); await expectRoute(page, "worksheet.html", id, course);
    assert.equal(await page.locator('[data-museum-note="' + id + '"]').inputValue(), note, "draft survives a return from observation");
    await click(page, "#museumFinish"); assert.equal((await progress(page, id)).explained, true, "child explicitly finishes the written explanation");
    assert(await page.locator("#museumFinish").isDisabled());
    await page.locator('[data-museum-note="' + id + '"]').fill(note + " もう一度考えた。");
    assert.equal((await progress(page, id)).explained, false, "editing a finished explanation requires finishing it again");
    await page.reload(); assert((await page.locator('[data-museum-note="' + id + '"]').inputValue()).endsWith("もう一度考えた。"));
    assert.equal((await progress(page, id)).explained, false);
    await click(page, "#museumFinish");
    assert.deepEqual(await progress(page, id), { observed: true, operated: true, compared: true, explained: true, practiced: false });
    assert.equal(await activityRaw(page), passport, "exhibit editing does not rewrite the activity passport");
    assert.equal(await mainRaw(page), mainRecord);
    await fit(page, width + " exhibit finish action", "#museumFinish");
    await page.screenshot({ path: path.join(output, width + "-exhibit.png"), fullPage: true, animations: "disabled" });
    assert.deepEqual(errors, [], course + " page errors");
    console.log("PASS course " + course + ": " + id + " observation → operation → comparison → explicit exhibit, " + width + "px");
  } finally { await context.close(); }
}
async function worksheetDrafts(browser, base) {
  const context = await browser.newContext({ viewport: { width: 768, height: 900 }, locale: "ja-JP", reducedMotion: "reduce" });
  const page = await context.newPage(), errors = []; page.on("pageerror", error => errors.push(String(error)));
  try {
    await seed(page, base); await page.goto(base + "worksheet.html"); await click(page, "#museumMode");
    assert.deepEqual(await page.evaluate(() => museumIds), ["wash", "slate", "phone"], "ordinary worksheet retains its three default print examples");
    const text = "板のぎざぎざで洗う。<em>大切な下書き</em>";
    await page.locator('[data-museum-note="wash"]').fill(text);
    await page.locator('[data-museum-note="slate"]').fill("消して何度も練習できる。");
    await page.locator('[data-museum-note="phone"]').fill("円盤を回して番号を伝える。");
    await click(page, "#compareMode");
    assert.equal(await page.locator('#chapters [aria-pressed="true"]').getAttribute("data-chapter"), "4", "comparison switches to the chapter of the edited exhibit tool");
    assert.equal(await page.locator('#topics [aria-pressed="true"]').getAttribute("data-id"), "phone", "comparison picker and displayed tool stay in sync after cross-chapter editing");
    assert.match(await page.locator("#sheet h2").innerText(), /黒電話/);
    await click(page, "#museumMode");
    assert.equal(await page.locator('[data-museum-note="wash"]').inputValue(), text, "switching back to comparison retains other exhibit drafts");
    const draft = await page.evaluate(() => TsukuLearning.getDraft()), raw = await learningRaw(page);
    assert.equal(draft.notes.wash, text, "no-tool URL saves the draft");
    assert.equal(await page.locator("#sheet em").count(), 0, "explanation markup is displayed as text");
    await page.goto(base + "worksheet.html?mode=museum&tool=tomi&course=tool-research");
    assert.deepEqual(await page.evaluate(() => TsukuLearning.getDraft()), draft, "full exhibit is not silently replaced by a deep link");
    assert.equal(await learningRaw(page), raw, "full-draft deep link performs no draft write");
    assert(await page.locator("#museumRequest").isVisible()); assert(await page.locator("#museumAddRequested").isDisabled());
    await click(page, '[data-museum-remove="wash"]');
    assert.equal(await page.evaluate(() => TsukuLearning.getDraft().notes.wash), text, "removing a tool retains its explanation");
    await click(page, "#museumAddRequested");
    assert.deepEqual(await page.evaluate(() => museumIds), ["slate", "phone", "tomi"]);
    assert(await page.locator('[data-museum-note="tomi"]').evaluate(el => document.activeElement === el), "adding the requested tool focuses its explanation");
    await page.locator('[data-museum-note="tomi"]').fill("あ".repeat(140));
    assert.equal((await page.locator('[data-museum-note="tomi"]').inputValue()).length, 100, "textarea enforces the 100-character limit");
    assert.equal((await page.evaluate(() => TsukuLearning.getDraft().notes.tomi)).length, 100);
    assert.equal(await page.locator("#museumTools button:not([aria-pressed=true]):not(:disabled)").count(), 0, "a fourth tool cannot be selected");
    await click(page, '[data-museum-remove="tomi"]');
    await click(page, '#museumChapters [data-chapter="1"]'); await click(page, '[data-museum-id="wash"]');
    assert.equal(await page.locator('[data-museum-note="wash"]').inputValue(), text, "re-adding a tool restores its own explanation");
    await click(page, "#museumFinish"); assert.equal((await progress(page, "wash")).explained, true);
    await page.locator('[data-museum-note="wash"]').fill("   "); assert.equal((await progress(page, "wash")).explained, false, "blank edited text removes completion");
    for (const [mode, button] of [["compare", "compareMode"], ["timeline", "timelineMode"], ["museum", "museumMode"], ["lifeMap", "lifeMapMode"], ["cards", "cardMode"]]) {
      await page.goto(base + "worksheet.html?tool=slate&mode=" + mode);
      assert.equal(await page.locator("#" + button).getAttribute("aria-pressed"), "true", "allowed worksheet mode " + mode);
      assert.equal(await page.evaluate(() => selected.id), "slate", "worksheet keeps the selected tool");
    }
    await page.goto(base + "worksheet.html?tool=__proto__&mode=constructor&course=unknown");
    assert.equal(await page.evaluate(() => mode), "compare"); assert.equal(await page.evaluate(() => selected.id), "kama");
    assert.equal(await page.locator("#worksheetPath .tl-steps").count(), 0, "unknown course falls back to free learning");
    assert.equal(await activityRaw(page), activityRecord); assert.equal(await mainRaw(page), mainRecord);
    assert.deepEqual(errors, [], "worksheet draft page errors");
    console.log("PASS worksheet drafts: selected tool, full slots, retained notes, text escaping, 100 characters, allowed modes and original saves");
  } finally { await context.close(); }
}
async function invalidSessions(browser, base) {
  const context = await browser.newContext({ serviceWorkers: "block" }), page = await context.newPage(), errors = [];
  page.on("pageerror", error => errors.push(String(error)));
  try {
    await seed(page, base);
    const invalid = { version: 1, courseId: "constructor", toolId: "__proto__", observed: ["wash", "wash", "unknown", 12], practiced: ["tomi", "wash", "wash"], explained: ["wash", "slate", "unknown"], museum: { selected: ["wash", "wash", "slate", "phone", "tomi", "unknown"], notes: { wash: "い".repeat(140), slate: " ", unknown: "ignored" } } };
    await page.evaluate(({ key, value }) => sessionStorage.setItem(key, JSON.stringify(value)), { key: LEARNING_KEY, value: invalid });
    await page.goto(base + "worksheet.html?mode=museum");
    const safe = await page.evaluate(() => TsukuLearning.state());
    assert.equal(safe.courseId, null); assert.equal(safe.toolId, null); assert.deepEqual(safe.observed, ["wash"]); assert.deepEqual(safe.practiced, ["wash"]);
    assert.deepEqual(safe.museum.selected, ["wash", "slate", "phone"]); assert.equal(safe.museum.notes.wash.length, 100); assert.deepEqual(safe.explained, ["wash"]);
    assert.equal(await learningRaw(page), JSON.stringify(invalid), "sanitizing reads do not silently overwrite a stored record");
    for (const value of ["{broken", JSON.stringify({ version: 2, museum: { selected: ["wash"] } }), "x".repeat(32769)]) {
      await page.evaluate(({ key, value }) => sessionStorage.setItem(key, value), { key: LEARNING_KEY, value });
      await page.goto(base + "learn.html?course=unknown&tool=unknown");
      assert.equal(await page.locator(".tl-course-card").count(), 3);
      assert.deepEqual(await page.evaluate(() => TsukuLearning.getDraft()), { selected: null, notes: {}, explained: [] });
      assert.equal(await learningRaw(page), value, "invalid input is ignored without rewriting it on read");
    }
    for (const value of ["{broken", "null", JSON.stringify({ version: 2, futureDraft: "keep this newer record" }), "x".repeat(32769)]) {
      await page.evaluate(({ key, value }) => sessionStorage.setItem(key, value), { key: LEARNING_KEY, value });
      await page.goto(base + "worksheet.html?mode=museum&tool=wash&course=first-tools");
      await page.locator('[data-museum-note="wash"]').fill("今の画面でも説明を書ける。");
      await click(page, "#museumFinish");
      assert.equal((await progress(page, "wash")).explained, true, "protected-record fallback still permits an in-page exhibit");
      assert.equal(await learningRaw(page), value, "user actions cannot overwrite an unreadable, future-version or oversized stored record");
    }
    assert.equal(await mainRaw(page), mainRecord); assert.equal(await activityRaw(page), activityRecord); assert.deepEqual(errors, []);
    console.log("PASS malformed sessions: unknown IDs, duplicates, size, version and plain-text limits, with original saves intact");
  } finally { await context.close(); }
}
async function unavailableStorage(browser, base, denied) {
  const context = await browser.newContext({ viewport: { width: 320, height: 800 }, serviceWorkers: "block" });
  await context.addInitScript(({ denied, key }) => {
    if (denied === "read") Object.defineProperty(window, "sessionStorage", { configurable: true, get() { throw new DOMException("Storage denied for test", "SecurityError"); } });
    else {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) { if (this === window.sessionStorage && name === key) throw new DOMException("Storage full for test", "QuotaExceededError"); return original.call(this, name, value); };
    }
  }, { denied, key: LEARNING_KEY });
  const page = await context.newPage(), errors = []; page.on("pageerror", error => errors.push(String(error)));
  try {
    await page.goto(base + "learn.html"); await page.evaluate(({ key, value }) => localStorage.setItem(key, value), { key: MAIN_KEY, value: mainRecord });
    await page.goto(base + "worksheet.html?mode=museum&tool=wash&course=first-tools");
    await page.locator('[data-museum-note="wash"]').fill("書いた説明は、この画面で使える。");
    assert.equal(await page.evaluate(() => TsukuLearning.storageAvailable()), false);
    assert.match(await page.locator("#museumDraftNote").innerText(), /この画面を開いている間/);
    await click(page, "#museumFinish"); assert.equal((await progress(page, "wash")).explained, true);
    await click(page, "#teacher"); await click(page, "#student");
    assert.equal(await page.locator('[data-museum-note="wash"]').inputValue(), "書いた説明は、この画面で使える。");
    await fit(page, "blocked " + denied + " storage at 320px");
    assert.equal(await mainRaw(page), mainRecord); assert.deepEqual(errors, []);
    console.log("PASS unavailable session " + denied + ": in-page explanation and explicit completion remain usable");
  } finally { await context.close(); }
}
async function offlineLearning(browser, base) {
  const context = await browser.newContext({ viewport: { width: 320, height: 800 }, serviceWorkers: "allow", reducedMotion: "reduce" });
  const page = await context.newPage(), errors = [], shellResponses = new Map();
  page.on("pageerror", error => errors.push(String(error)));
  try {
    await seed(page, base); await page.goto(base);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30000 });
    page.on("response", response => {
      const file = new URL(response.url()).pathname.split("/").pop();
      if (["learn.html", "learning-path.js", "learning-path.css"].includes(file)) shellResponses.set(file, { status: response.status(), sw: response.fromServiceWorker(), type: response.headers()["content-type"] || "" });
    });
    await context.route("**/*", route => route.abort("internetdisconnected"));
    await context.setOffline(true);
    await page.goto("about:blank");
    await page.goto(base + "learn.html?tool=wash&course=first-tools");
    assert.equal(await page.evaluate(() => TsukuLearning.course().id), "first-tools", "offline cold navigation executes the shared script");
    assert.equal(await page.locator(".tl-steps a").count(), 4);
    assert.equal(await page.locator(".tl-steps").evaluate(el => getComputedStyle(el).display), "grid", "offline shared CSS is applied");
    for (const [file, type] of [["learn.html", "text/html"], ["learning-path.js", "javascript"], ["learning-path.css", "text/css"]]) {
      const response = shellResponses.get(file);
      assert(response && response.status === 200 && response.sw && response.type.includes(type), file + " is served by the installed service worker while network access is blocked: " + JSON.stringify(response));
    }
    assert.equal(await page.evaluate(() => fetch("network-proof-not-cached.txt").then(() => false, () => true)), true, "uncached network requests are blocked");
    await fit(page, "offline course route at 320px", ".tl-next-featured .tl-primary");
    await click(page, ".tl-next-featured .tl-primary"); await expectRoute(page, "observe.html", "wash", "first-tools");
    await click(page, "#choice-0"); assert.equal((await progress(page, "wash")).observed, true, "offline route remains interactive");
    assert.equal(await activityRaw(page), activityRecord); assert.equal(await mainRaw(page), mainRecord); assert.deepEqual(errors, []);
    console.log("PASS offline learning: cold course page, shared script and CSS from real service worker, same-tool observation and original saves");
  } finally { await context.close(); }
}
async function main() {
  await fs.mkdir(output, { recursive: true });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const base = "http://127.0.0.1:" + server.address().port + prefix;
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  try {
    await courseJourney(browser, base, "first-tools", "slate", 320);
    await courseJourney(browser, base, "grade3-life-tools", "kama", 768);
    await courseJourney(browser, base, "tool-research", "tomi", 1440);
    await worksheetDrafts(browser, base);
    await invalidSessions(browser, base);
    await unavailableStorage(browser, base, "read");
    await unavailableStorage(browser, base, "write");
    await offlineLearning(browser, base);
  } finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
}
main().catch(error => { console.error(error); process.exitCode = 1; server.close(); });
