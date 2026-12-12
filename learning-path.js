(function () {
  "use strict";

  const KEY = "tsukumogami:learning:session:v1";
  const ACTIVITY_KEY = "tsukumogami:activities:session:v1";
  const MAX_RAW = 32768;
  const TOOL_NAMES = Object.freeze({
    kama: "羽釜（はがま）", wash: "洗濯板（せんたくいた）", hibachi: "火鉢（ひばち）", andon: "行灯（あんどん）", iron: "炭火アイロン",
    senba: "千歯こき（せんばこき）", tomi: "唐箕（とうみ）", mill: "石臼（いしうす）", hoe: "鍬（くわ）", basket: "背負いかご", thresh: "足踏み脱穀機",
    slate: "石板（せきばん）", abacus: "そろばん", brush: "筆とすずり", randoseru: "ランドセル", kendama: "けん玉", otedama: "お手玉",
    phone: "黒電話", tv: "白黒テレビ", gramophone: "蓄音機", chabudai: "ちゃぶ台", icebox: "氷冷蔵庫", radio: "ラジオ", sewing: "足踏みミシン"
  });
  const IDS = Object.keys(TOOL_NAMES);
  const PRACTICE_IDS = new Set(["wash", "slate", "phone", "basket", "icebox", "otedama"]);
  const MISSION_IDS = new Set(["clothes", "rice", "sound", "food", "school", "field"]);
  function missionContext() {
    const id = new URLSearchParams(location.search).get("mission");
    return MISSION_IDS.has(id) ? id : null;
  }
  function albumContext() {
    const id = new URLSearchParams(location.search).get("album");
    if (!validTool(id)) return null;
    try {
      const raw = localStorage.getItem("tsukumogami:v1");
      if (!raw || raw.length > 262144) return null;
      const v = JSON.parse(raw);
      return Array.isArray(v?.collected) && v.collected.includes(id) ? id : null;
    } catch { return null; }
  }
  function albumReturn() {
    const id = albumContext(); return id ? "./index.html?" + new URLSearchParams({album:id}).toString() : null;
  }
  function missionReturn(id) {
    const mission = missionContext(); if (!mission) return null;
    const q = new URLSearchParams({mission}); const c = contextCourse(); if (c) q.set("course", c.id);
    return "./missions.html?" + q.toString() + (validTool(id) ? "#mission-tool-" + id : "");
  }
  function missionToolLink(mode, id) {
    if (!["parts", "research"].includes(mode) || !validTool(id)) return "./missions.html";
    const q = new URLSearchParams({mode, tool: id}); const c = contextCourse(), mission = missionContext();
    if (c) q.set("course", c.id); if (mission) q.set("mission", mission); const album = albumContext(); if (album) q.set("album", album);
    return "./missions.html?" + q.toString();
  }
  const SOURCE = "https://www.mext.go.jp/content/20230308-mxt_kyoiku02-100002607_003.pdf#page=48";
  const courses = Object.freeze([
    Object.freeze({ id: "first-tools", title: "道具を見つけて、動かそう", band: "はじめて・小1〜2にも", subject: "おすすめの入門", goal: "形を見て、何に使う道具か話してみよう。", reason: "動かすと結果が見えやすい道具から始めます。", toolIds: Object.freeze(["wash", "slate", "otedama"]), alignmentStatus: "recommended", coverage: "recommended", image: "wash", nextUnitIds: Object.freeze(["grade3-life-tools"]) }),
    Object.freeze({ id: "grade3-life-tools", title: "昔と今のくらしをくらべよう", band: "小3社会", subject: "道具とくらしのうつりかわり", goal: "同じ仕事をする昔と今の道具をくらべ、くらしの変化を説明しよう。", reason: "学校で学ぶ、生活の道具とくらしの変化につながる道具です。", toolIds: Object.freeze(["wash", "kama", "andon"]), alignmentStatus: "verified", coverage: "partial", curriculumRef: "第3学年 社会 内容(4) 市の様子の移り変わり", sourceUrl: SOURCE, checkedAt: "2026-12-12", image: "kama", nextUnitIds: Object.freeze(["tool-research"]) }),
    Object.freeze({ id: "tool-research", title: "くらしの研究員になろう", band: "発展・学び直し", subject: "小4以上にもおすすめ", goal: "道具の働きの違いを調べ、見つけた工夫を説明しよう。", reason: "同じ仕事をする道具と、別の仕事をする道具をくらべます。", toolIds: Object.freeze(["senba", "thresh", "tomi"]), alignmentStatus: "recommended", coverage: "recommended", image: "senba", nextUnitIds: Object.freeze([]) })
  ]);
  const STEPS = Object.freeze([
    { id: "observe", key: "observed", title: "観察する", action: "形や工夫を見る", detail: "形・材料・動くところを見つけよう。" },
    { id: "operate", key: "operated", title: "動かす", action: "道具を動かす", detail: "どう使うのか、画面で試そう。" },
    { id: "compare", key: "compared", title: "昔と今をくらべる", action: "昔と今をくらべる", detail: "同じところと、変わったところを考えよう。" },
    { id: "explain", key: "explained", title: "説明して展示する", action: "展示の説明を書く", detail: "見つけた工夫を、自分の言葉で伝えよう。" }
  ]);
  const hosts = new Map();
  let available = true;
  let activityOverride = null;
  let memory = emptyRecord();
  function own(o, key) { return !!o && Object.prototype.hasOwnProperty.call(o, key); }
  function isObject(o) { return !!o && typeof o === "object" && !Array.isArray(o); }
  function validTool(id) { return typeof id === "string" && own(TOOL_NAMES, id); }
  function validCourse(id) { return courses.find(c => c.id === id) || null; }
  function cleanIds(value, limit = IDS.length) { return Array.isArray(value) ? [...new Set(value.filter(validTool))].slice(0, limit) : []; }
  function cleanNotes(value) {
    const notes = {};
    if (isObject(value)) for (const id of IDS) if (own(value, id) && typeof value[id] === "string") notes[id] = value[id].slice(0, 100);
    return notes;
  }
  function emptyRecord() { return { version: 1, courseId: null, toolId: null, observed: [], practiced: [], explained: [], museum: { selected: null, notes: {} } }; }
  function normalize(value) {
    if (!isObject(value) || value.version !== 1) return emptyRecord();
    const museum = isObject(value.museum) ? value.museum : {};
    const notes = cleanNotes(museum.notes);
    return {
      version: 1, courseId: validCourse(value.courseId) ? value.courseId : null, toolId: validTool(value.toolId) ? value.toolId : null,
      observed: cleanIds(value.observed), practiced: cleanIds(value.practiced).filter(id => PRACTICE_IDS.has(id)),
      explained: cleanIds(value.explained).filter(id => notes[id]?.trim()),
      museum: { selected: Array.isArray(museum.selected) ? cleanIds(museum.selected, 3) : null, notes }
    };
  }
  function refresh() {
    if (!available) return;
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw === null) { memory = emptyRecord(); return; }
      // A later app version or an unexpectedly large record is not ours to replace.
      if (raw.length > MAX_RAW) { available = false; return; }
      try {
        const parsed = JSON.parse(raw);
        if (!isObject(parsed) || parsed.version !== 1) { available = false; return; }
        memory = normalize(parsed);
      } catch { available = false; }
    } catch { available = false; }
  }
  function snapshot() { refresh(); return JSON.parse(JSON.stringify(memory)); }
  function contextCourse() { return validCourse(new URLSearchParams(location.search).get("course")); }
  function activeTool() {
    const query = new URLSearchParams(location.search), id = query.get("tool"), c = contextCourse();
    if (validTool(id)) return id;
    return c && memory.courseId === c.id && validTool(memory.toolId) ? memory.toolId : c?.toolIds[0] || "wash";
  }
  function rememberContext(id, courseId) {
    const c = validCourse(courseId) || contextCourse();
    if (c) { memory.courseId = c.id; if (validTool(id)) memory.toolId = id; }
  }
  function persist() {
    if (available) try { sessionStorage.setItem(KEY, JSON.stringify(memory)); } catch { available = false; }
    redrawHosts();
    document.dispatchEvent(new CustomEvent("tsuku-learning-change"));
  }
  function mark(kind, id) {
    if (!["observed", "practiced"].includes(kind) || !validTool(id) || kind === "practiced" && !PRACTICE_IDS.has(id)) return false;
    refresh();
    if (!memory[kind].includes(id)) memory[kind].push(id);
    rememberContext(id); persist(); return true;
  }
  function getDraft() {
    refresh();
    return { selected: memory.museum.selected === null ? null : [...memory.museum.selected], notes: { ...memory.museum.notes }, explained: [...memory.explained] };
  }
  function saveDraft(value) {
    if (!isObject(value)) return getDraft();
    refresh();
    if (own(value, "selected")) memory.museum.selected = value.selected === null ? null : cleanIds(value.selected, 3);
    if (own(value, "notes")) {
      const nextNotes = cleanNotes(value.notes);
      memory.explained = memory.explained.filter(id => nextNotes[id]?.trim() && nextNotes[id] === memory.museum.notes[id]);
      memory.museum.notes = nextNotes;
    }
    rememberContext(activeTool()); persist(); return getDraft();
  }
  function completeExhibit(ids) {
    refresh();
    const ready = cleanIds(ids).filter(id => memory.museum.selected?.includes(id) && memory.museum.notes[id]?.trim());
    memory.explained = [...new Set([...memory.explained, ...ready])];
    rememberContext(ready[0] || activeTool()); persist(); return [...memory.explained];
  }
  function activityRecord(value) {
    const completed = cleanIds(value?.completed), set = new Set(completed), compared = new Map();
    if (Array.isArray(value?.compared)) for (const pair of value.compared) {
      if (!Array.isArray(pair) || pair.length !== 2 || !set.has(pair[0]) || !Array.isArray(pair[1])) continue;
      const solved = compared.get(pair[0]) || new Set();
      for (const i of pair[1]) if (i === 0 || i === 1) solved.add(i);
      if (solved.size) compared.set(pair[0], solved);
    }
    return { completed, compared: [...compared].map(([id, set]) => [id, [...set].sort()]) };
  }
  function activities() {
    if (activityOverride) return activityOverride;
    try {
      const raw = sessionStorage.getItem(ACTIVITY_KEY);
      if (raw === null || raw.length > 8192) return activityRecord(null);
      const value = JSON.parse(raw);
      return value?.version === 1 ? activityRecord(value) : activityRecord(null);
    } catch { return activityRecord(null); }
  }
  function syncActivities(value) { activityOverride = activityRecord(value); redrawHosts(); }
  function progress(id) {
    refresh(); const record = activities(), solved = record.compared.find(pair => pair[0] === id)?.[1] || [];
    return { observed: memory.observed.includes(id), operated: record.completed.includes(id), compared: solved.length === 2, explained: memory.explained.includes(id), practiced: memory.practiced.includes(id) };
  }
  function pathLink(page, id, options = {}) {
    id = validTool(id) ? id : activeTool();
    if (page === "practice" && !PRACTICE_IDS.has(id)) page = "operate";
    const files = { observe: "observe.html", practice: "practice.html", operate: "hands-on.html", compare: "hands-on.html", explain: "worksheet.html", worksheet: "worksheet.html", learn: "learn.html" };
    const file = own(files, page) ? files[page] : "learn.html", query = new URLSearchParams();
    if (page === "explain") query.set("mode", "museum");
    else if (page === "worksheet" && ["compare", "timeline", "lifeMap", "museum", "cards"].includes(options?.mode)) query.set("mode", options.mode);
    query.set("tool", id); if (page === "compare") query.set("step", "compare");
    const c = contextCourse(); if (c) query.set("course", c.id);
    const mission = missionContext(); if (mission && page !== "learn") query.set("mission", mission);
    const album = albumContext(); if (album && page !== "learn") query.set("album", album);
    return "./" + file + "?" + query.toString();
  }
  function next(id) {
    if (!validTool(id)) return null;
    const p = progress(id), step = STEPS.find(s => !p[s.key]);
    return step ? { step: step.id, label: TOOL_NAMES[id] + "の" + step.action, href: pathLink(step.id, id) } : null;
  }
  function node(tag, text, className) {
    const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (className) n.className = className; return n;
  }
  function anchor(text, href, className) { const a = node("a", text, className); a.href = href; return a; }
  function art(id) {
    const holder = node("span", undefined, "tl-art"), fallback = node("span", "道具の絵", "tl-art-fallback"), image = node("img");
    holder.setAttribute("aria-hidden", "true"); image.alt = ""; image.src = "./assets/tool-" + id + ".webp"; image.decoding = "async";
    image.addEventListener("error", () => { image.hidden = true; holder.classList.add("is-missing"); }, { once: true }); holder.append(fallback, image); return holder;
  }
  function storageNote() { return available ? "同じタブで、学びの続きと展示の下書きを引き継ぎます。名前の入力は不要です。" : "この画面を開いている間は続けられます。元の記録は上書きせず、書いた説明は印刷などで残してね。"; }
  function renderSteps(id, currentStep, suggested = false) {
    const p = progress(id), list = node("ol", undefined, "tl-steps"); list.setAttribute("aria-label", "1つの道具を調べる道順");
    for (const [index, s] of STEPS.entries()) {
      const li = node("li", undefined, (p[s.key] ? "is-done " : "") + (currentStep === s.id ? "is-current" : ""));
      const a = anchor("", pathLink(s.id, id), "tl-step-link"); if (currentStep === s.id) a.setAttribute("aria-current", "step");
      a.append(node("span", p[s.key] ? "✓" : String(index + 1), "tl-step-mark"), node("strong", s.title), node("small", p[s.key] ? "取り組んだ記録あり" : currentStep === s.id ? suggested ? "次のおすすめ" : "いま開いているところ" : "これから・もう一度")); li.append(a); list.append(li);
    }
    return list;
  }
  function renderPath(host, options = {}) {
    if (!host || typeof host.replaceChildren !== "function") return;
    hosts.set(host, { ...options }); renderPathNow(host, options);
  }
  function renderPathNow(host, options) {
    const id = validTool(options.toolId) ? options.toolId : activeTool(), c = contextCourse();
    host.classList.add("tl-path"); host.setAttribute("aria-label", "学びの道順"); host.replaceChildren();
    const back = missionReturn(id);
    if (back) { const a = anchor("← もとの総合ミッションにもどる", back, "tl-mission-return"); a.dataset.tlMissionReturn = "true"; host.append(a); }
    const albumBack = albumReturn(); if (albumBack) { const a = anchor("← 記憶のアルバムにもどる", albumBack, "tl-mission-return"); a.dataset.tlAlbumReturn = "true"; host.append(a); }
    if (!c) {
      host.classList.add("tl-free"); host.append(node("p", "自由に学んでいます。1つの道具を、観察から展示までつなげて調べることもできます。"), anchor("学び方をえらぶ", "./learn.html", "tl-small-link")); return;
    }
    host.classList.remove("tl-free");
    const page = options.page, currentStep = page === "compare" ? "compare" : page === "operate" ? "operate" : page === "worksheet" ? options.mode === "museum" ? "explain" : options.mode === "compare" ? "compare" : null : page === "observe" ? "observe" : null;
    host.append(node("p", c.band + "｜" + c.title, "tl-kicker"), node("h2", TOOL_NAMES[id] + "の学び"), node("p", "1つの道具を説明できたら、ひとつの作品が完成！", "tl-path-intro"), renderSteps(id, currentStep));
    const recommendation = next(id), box = node("div", undefined, "tl-next");
    if (recommendation) {
      box.append(node("p", "記録からの次のおすすめ", "tl-next-label"));
      if (recommendation.step === currentStep) box.append(node("strong", "この画面で、" + STEPS.find(s => s.id === currentStep).title + "ところから。"));
      else box.append(anchor(recommendation.label + " →", recommendation.href, "tl-primary"));
    } else box.append(node("strong", "✓ この道具の展示説明ができたよ！"), anchor("展示を見直す・印刷する", pathLink("explain", id), "tl-primary"));
    box.append(anchor("コースの道順・別の道具を見る", pathLink("learn", id), "tl-small-link")); host.append(box, node("p", storageNote(), "tl-storage-note"));
  }
  function redrawHosts() { for (const [host, options] of hosts) { if (!host.isConnected) hosts.delete(host); else renderPathNow(host, options); } }
  function escape(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function courseUrl(c, id) { return "./learn.html?course=" + encodeURIComponent(c.id) + "&tool=" + encodeURIComponent(validTool(id) ? id : c.toolIds[0]); }
  function homeCardsHTML() {
    refresh();
    const resumed = validCourse(memory.courseId), resumeId = validTool(memory.toolId) ? memory.toolId : resumed?.toolIds[0];
    return '<section class="tl-home" aria-labelledby="tl-home-title"><p class="tl-kicker">学年・学びたいことから</p><h2 id="tl-home-title">きょうは何を調べる？</h2><p>1つの道具を、観察から展示まで。学年は目安で、どのコースも選べるよ。</p>' + (resumed ? '<a class="tl-resume" data-tl-course="' + resumed.id + '" data-tl-tool="' + resumeId + '" href="' + courseUrl(resumed, resumeId) + '">学びのつづき：' + escape(TOOL_NAMES[resumeId]) + ' →</a>' : '') + '<div class="tl-course-grid">' + courses.map(c => '<a class="tl-course-card" data-tl-course="' + c.id + '" data-tl-tool="' + c.toolIds[0] + '" href="' + courseUrl(c, c.toolIds[0]) + '"><span class="tl-art" aria-hidden="true"><span class="tl-art-fallback">道具の絵</span><img src="./assets/tool-' + c.image + '.webp" alt="" decoding="async"></span><span class="tl-card-copy"><small>' + escape(c.band) + '</small><strong>' + escape(c.title) + '</strong><span>' + escape(c.goal) + '</span><b>' + escape(TOOL_NAMES[c.toolIds[0]]) + 'から始める →</b></span></a>').join("") + '</div><a class="tl-mission-entry" href="./missions.html"><strong>くらしの工夫ミッション</strong><span>道具を見つけ、動かして、昔と今をくらべる総合学習へ →</span></a><a class="tl-mission-entry" href="./missions.html?mode=cardplay"><strong>妖怪カードで遊ぶ</strong><span>記憶コレクション・道具当て・仲間の力 →</span></a><a class="tl-mission-entry" href="./missions.html?mode=journeys"><strong>章をこえる特別ミッション</strong><span>場面に合う道具と理由を考える →</span></a><a class="tl-mission-entry" href="./missions.html?mode=mystery"><strong>道具のなぞとき</strong><span>絵から道具をえらぶ24のなぞ →</span></a><a class="tl-small-link" href="./missions.html?mode=stories">妖怪のお話</a>　<a class="tl-small-link" href="./missions.html?mode=showcase">わたしの博物館</a>　<a class="tl-small-link" href="./missions.html?mode=chambers">記憶の小部屋</a>　<a class="tl-small-link" href="./index.html">自由に探検する</a></section>';
  }
  function renderLearn(host) {
    if (!host) return; refresh(); host.replaceChildren();
    const c = contextCourse(), id = activeTool();
    if (!c) { const overview = node("div"); overview.innerHTML = homeCardsHTML(); host.append(node("h1", "学び方をえらぼう"), overview, freeLinks()); return; }
    const heading = node("section", undefined, "tl-course-heading");
    heading.append(art(c.image), node("p", c.band + "｜" + c.subject, "tl-kicker"), node("h1", c.title)); host.append(heading);
    const section = node("section", undefined, "tl-lesson"); section.append(node("h2", TOOL_NAMES[id] + "の道順"));
    const n = next(id), nextBox = node("div", undefined, "tl-next tl-next-featured");
    if (n) nextBox.append(node("p", "次のおすすめ", "tl-next-label"), anchor(STEPS.find(s => s.id === n.step).action + " →", n.href, "tl-primary"), node("p", c.goal, "tl-lead"));
    else nextBox.append(node("strong", "✓ 1つの道具の学びが、展示の説明になったよ！"), anchor("展示を見直す・印刷する", pathLink("explain", id), "tl-primary"), node("p", "別の道具を調べたり、身近な人に説明したりしてみよう。"));
    section.append(nextBox, renderSteps(id, next(id)?.step, true), node("p", "1つでも作品が完成。順番はおすすめなので、どの活動からでも取り組めます。", "tl-note")); host.append(section);
    const choices = node("section", undefined, "tl-tool-section"), grid = node("div", undefined, "tl-tool-grid"); choices.append(node("h2", "このコースの道具"), node("p", c.reason, "tl-note"));
    for (const tool of c.toolIds) {
      const a = anchor("", courseUrl(c, tool), "tl-tool-card"), p = progress(tool), count = STEPS.filter(s => p[s.key]).length;
      a.dataset.tlCourse = c.id; a.dataset.tlTool = tool; if (tool === id) a.setAttribute("aria-current", "true");
      a.append(art(tool), node("strong", TOOL_NAMES[tool]), node("small", count === 4 ? "✓ 展示の説明まで取り組んだ" : "取り組んだ活動 " + count + " / 4"), node("span", tool === id ? "いま選んでいる道具" : "この道具の道順を見る →")); grid.append(a);
    }
    choices.append(grid); host.append(choices, freeLinks(), teacherDetails(c), recordDetails(), node("p", storageNote(), "tl-storage-note"));
  }
  function freeLinks() {
    const section = node("section", undefined, "tl-free-links"); section.append(node("h2", "自由にえらぶ"), node("p", "学年やコースを選ばずに、いつもの入口からも学べます。"));
    const links = node("div", undefined, "tl-link-row");
    for (const [label, href] of [["妖怪の記憶を探検する", "./index.html"], ["24種類の道具を観察する", "./observe.html"], ["好きな道具を動かす", "./hands-on.html"], ["仕事の手順を考える", "./practice.html"], ["学習ノートを選ぶ", "./worksheet.html"], ["総合ミッション", "./missions.html"], ["章をこえる特別ミッション", "./missions.html?mode=journeys"], ["着目点の発見", "./missions.html?mode=parts"], ["地域探究ノート", "./missions.html?mode=research"], ["先生・保護者の授業パック", "./missions.html?mode=teacher"]]) links.append(anchor(label, href, "tl-secondary"));
    section.append(links); return section;
  }
  function teacherDetails(c) {
    const details = node("details", undefined, "tl-details"); details.append(node("summary", "保護者・先生へ：学習のねらいと出典"));
    if (c.alignmentStatus === "verified") details.append(node("p", "小学校第3学年・社会『市の様子の移り変わり』のうち、生活の道具とくらしに関連する補助教材です。単元全体を扱うものではありません。"), node("p", "地域の交通・公共施設・土地利用・人口の変化は、地域の写真や地図、資料館、聞き取りなどで調べてください。道具の比較を、地域の年表や暮らしの変化を考える活動につなげられます。"));
    else details.append(node("p", "このコースは学び方のおすすめです。特定学年の正式な単元をすべて扱うものではありません。学年に関わらず、入門・復習・発展に利用できます。"));
    details.append(node("p", "道具の絵は学習用イラスト、妖怪の名前と物語は創作です。実物を調べるときは、博物館などの資料も参考にしてください。昔の道具がすべて新しい道具に置き換わったわけではありません。"));
    const source = anchor("文部科学省：小学校学習指導要領（平成29年告示）解説 社会編", SOURCE, "tl-source"); source.target = "_blank"; source.rel = "noopener noreferrer";
    details.append(source, node("p", "参照：第3章 第1節 内容(4)、本文44〜47ページ。対応範囲の確認日：2026年12月12日。学校によって学ぶ順序や時期は異なります。", "tl-note"), anchor("授業の進め方とワークの見本", "./docs/lesson-pack-sample.html", "tl-source"), anchor("45分の授業パック・児童用・家庭用", "./missions.html?mode=teacher", "tl-source")); return details;
  }
  function recordDetails() {
    const details = node("details", undefined, "tl-details"), controls = node("div", undefined, "tl-record-controls"), confirm = node("div", undefined, "tl-confirm");
    details.append(node("summary", "共用するとき・学習記録を消すとき"), node("p", "同じタブを次の人が使うときは、記録と展示の下書きを確認してね。操作・比較の記録は、道具を動かす画面からリセットできます。"));
    const open = node("button", "観察・仕事体験・展示の記録を消す", "tl-secondary"), cancel = node("button", "消さない", "tl-secondary"), clear = node("button", "この学習記録と下書きを消す", "tl-secondary");
    open.type = cancel.type = clear.type = "button"; confirm.hidden = true;
    confirm.append(node("p", "観察・仕事体験・展示の説明を消します。妖怪の探索記録と、操作・比較の記録は残ります。"), cancel, clear);
    open.addEventListener("click", () => { confirm.hidden = false; cancel.focus(); }); cancel.addEventListener("click", () => { confirm.hidden = true; open.focus(); });
    clear.addEventListener("click", () => { memory = emptyRecord(); persist(); const host = document.getElementById("learn-app"); renderLearn(host); const h = host?.querySelector("h1,h2"); if (h) { h.tabIndex = -1; h.focus(); } });
    controls.append(open, confirm); details.append(controls); return details;
  }
  refresh();
  window.TsukuLearning = Object.freeze({
    courses, course: contextCourse, state: snapshot, progress, next, mark, pathLink, renderPath, homeCardsHTML, missionContext, missionReturn, missionToolLink, albumContext, albumReturn,
    observedIds: () => snapshot().observed, practicedIds: () => snapshot().practiced,
    getDraft, saveDraft, completeExhibit, syncActivities, refresh, storageAvailable: () => { refresh(); return available; },
    renderLearn, toolName: id => validTool(id) ? TOOL_NAMES[id] : "道具"
  });
  document.addEventListener("click", e => {
    const a = e.target.closest?.("a[data-tl-course]"); if (!a || !validCourse(a.dataset.tlCourse) || !validTool(a.dataset.tlTool)) return;
    refresh(); rememberContext(a.dataset.tlTool, a.dataset.tlCourse); persist();
  });
  document.addEventListener("error", e => { if (e.target?.matches?.(".tl-art img")) { e.target.hidden = true; e.target.parentElement.classList.add("is-missing"); } }, true);
  window.addEventListener("pageshow", e => { if (e.persisted) { refresh(); redrawHosts(); const host = document.getElementById("learn-app"); if (host) renderLearn(host); else { const home = document.querySelector(".home-entries > .tl-home"); if (home) home.outerHTML = homeCardsHTML(); } } });
})();
