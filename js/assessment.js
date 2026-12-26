/* ProvenPath — the career-fit assessment as a walk along a trail.
   One question at a time. Finishing a stretch lights a lantern; three of them open a "discovery" about the learner.
   The questions and the scoring live in data.js, personal.js and app.js; this file only presents them. */
(function () {
const signedIn = PP.currentUser();
if (signedIn && signedIn.role === "creator") { location.replace("studio.html"); return; }
const u = signedIn || { guest: true, email: "", role: "learner", profile: { city: "" } };
const D = PP.D, $ = PP.$, $$ = PP.$$, esc = PP.esc, HOW = window.PP_PERSONAL, { PAIRS, SCALE, SETS, RANKS, LIKES } = HOW;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = ms => new Promise(r => setTimeout(r, still ? 0 : ms));

// The stretches of the trail. secs is a typical time per question, for "about N min left".
const STRETCHES = [
  { id: "interests", name: "What draws you", n: D.INTERESTS.length, secs: 5, find: "first" },
  { id: "aptitude", name: "Quick thinking", n: D.APTITUDE.length, secs: 40 },
  { id: "pairs", name: "How you work", n: PAIRS.length, secs: 9, find: "second" },
  { id: "sets", name: "You and other people", n: SETS.length, secs: 15, find: "third" },
  { id: "situations", name: "Days that test you", n: D.SITUATIONS.length, secs: 35 },
  { id: "baseline", name: "What you already know", n: D.BASELINE.length, secs: 12 },
  { id: "goals", name: "Where you're headed", n: 3, secs: 20 }
];
const Q = STRETCHES.flatMap((s, c) => Array.from({ length: s.n }, (_, i) => ({ c, i, type: s.id })));
const ends = STRETCHES.map((_, c) => STRETCHES.slice(0, c + 1).reduce((t, s) => t + s.n, 0));
const N = Q.length;

// ---------- answers and the draft kept in this browser ----------
const A = { aptitude: Array(6).fill(null), pairs: Array(PAIRS.length).fill(null), sets: SETS.map(() => []), interests: Array(D.INTERESTS.length).fill(null), situations: D.SITUATIONS.map(() => [null, null, null, null]), baseline: Array(D.BASELINE.length).fill(null), goals: {} };
const late = Array(6).fill(false); // answered after the 60 seconds ran out: required, but not scored
let pos = 0, timer = null, locked = false, turn = 0;
const isDemo = u.email === "priya.demo@provenpath.example";
const DRAFT_KEY = "pp.assessmentDraft", who = u.email || "guest";
const saveDraft = () => PP.write(DRAFT_KEY, { v: 2, who, A, late, pos });
const clearDraft = () => PP.write(DRAFT_KEY, null);
const ranked = r => r.every(v => v != null) && new Set(r).size === 4;
const answered = q => q.type === "sets" ? A.sets[q.i].length === 3 : q.type === "situations" ? ranked(A.situations[q.i]) : q.type === "goals" ? false : A[q.type][q.i] != null;
const draft = PP.read(DRAFT_KEY, null);
const resumed = !!(draft && draft.who === who && (draft.v === 2 ? draft.pos > 0 : draft.step > 0)
  && ["pairs", "sets", "interests", "situations", "baseline", "aptitude"].every(k => draft.A[k] && draft.A[k].length === A[k].length));
if (resumed) {
  Object.assign(A, draft.A); late.splice(0, late.length, ...draft.late);
  // Drafts from the earlier layout asked the sections in another order: pick up at the first open question.
  const open = Q.findIndex(q => !answered(q));
  pos = draft.v === 2 ? Math.min(draft.pos, open, N) : open;
  if (u.guest) u.consent = A.consentAt;
}

// ---------- screen ----------
const wide = matchMedia("(min-width: 900px)");
const stage = $("#stage"), sheet = $("#sheet"), view = $("#view"), hud = $("#hud");
const lamps = ends.map(e => e / N);
const at = () => pos / N;
const scene = PPScene($("#scene"), { lamps, p: at(), x: wide.matches ? .5 : .32, y: .62, lit: lamps.find(l => l === at()) });
// Read from the style, not the element, because the sheet may still be sliding there.
const sheetTop = () => { const v = getComputedStyle(stage).getPropertyValue("--top").trim(), n = parseFloat(v); return v.endsWith("%") ? n / 100 : n / stage.clientHeight; };
const camera = () => stage.dataset.mode === "ask"
  ? (wide.matches ? { x: .16, y: .74 } : { x: .3, y: sheetTop() - 26 / stage.clientHeight })
  : { x: wide.matches ? .5 : .34, y: stage.dataset.mode === "open" ? (wide.matches ? .66 : .53) : stage.dataset.mode === "top" ? (wide.matches ? .58 : .4) : stage.clientHeight < 640 ? .66 : .73 };
let resizing; addEventListener("resize", () => { clearTimeout(resizing); resizing = setTimeout(() => scene.to(camera(), 200), 120); });
function mode(m, tall) { if (m !== "ask") hideCheer(); stage.dataset.mode = m; stage.classList.toggle("tall", !!tall); sheet.inert = m !== "ask"; hud.inert = m !== "ask"; view.hidden = m === "ask"; scene.to(camera(), 900); }
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

function drawHud() {
  const q = Q[pos], s = STRETCHES[q.c];
  const secs = Q.slice(pos).reduce((t, x) => t + STRETCHES[x.c].secs, 0);
  const next = STRETCHES.findIndex((x, c) => c >= q.c && x.find), left = (next < 0 ? N : ends[next]) - pos;
  $("#where").innerHTML = `<b>${s.name}</b><span>${q.i + 1} of ${s.n}</span>`;
  $("#tease").textContent = next < 0 ? `${plural(left, "step")} to your report` : `${plural(left, "answer")} to your ${STRETCHES[next].find} discovery`;
  $("#left").textContent = `${Math.max(1, Math.round(secs / 60))} min left`;
}

// ---------- encouragement ----------
// Short lines beside the walker, keyed by how many questions of the stretch are done. They always match real progress
// and never comment on an answer. The timed puzzles have none, so nothing distracts from the clock.
const CHEERS = {
  interests: { 4: "Good going!", 9: "Halfway to your first discovery.", 14: "Almost there. Just 4 more.", 17: "Last one before your first discovery!" },
  pairs: { 5: "Good going!", 12: "You've found your rhythm.", 20: "Halfway to your second discovery.", 28: "Over half of all the questions are done.", 35: "Almost there. Just 5 more.", 39: "Last one before your second discovery!" },
  sets: { 4: "Good going!", 8: "Halfway to your third discovery.", 13: "Almost there. Just 3 more." },
  situations: { 3: "Only two more of these." },
  baseline: { 3: "Your report is close now." }
};
const cheered = new Set();
let cheerTimer;
function hideCheer() { clearTimeout(cheerTimer); $("#cheer").classList.remove("on"); }
function cheer() {
  const q = Q[pos], text = (CHEERS[q.type] || {})[q.i], el = $("#cheer");
  if (!text || cheered.has(pos)) return;
  cheered.add(pos);
  const { x, y } = camera(), foot = y * stage.clientHeight, left = x * stage.clientWidth + 34;
  // On very short screens there is no room beside the walker, so the line under the title carries it.
  if (foot < 130) { $("#tease").textContent = text; return; }
  el.textContent = text; el.style.left = left + "px"; el.style.top = foot - 14 + "px";
  el.style.maxWidth = (wide.matches ? sheet.offsetLeft : stage.clientWidth) - left - 14 + "px";
  el.classList.add("on"); clearTimeout(cheerTimer); cheerTimer = setTimeout(hideCheer, 3200);
}

// ---------- questions ----------
const buttons = (list, val, cls = "opts") => `<div class="${cls}" role="group" aria-labelledby="ask">${list.map((t, k) => `<button class="opt" data-k="${k}" aria-pressed="${val === k}">${t}</button>`).join("")}</div>`;
const next = (label = "Next", ready = true) => `<div class="sheet-foot"><button class="go" id="next" ${ready ? "" : "disabled"}>${label}</button></div>`;
const press = k => $$("#ask-body .opt").forEach(b => b.setAttribute("aria-pressed", +b.dataset.k === k));
const onPick = fn => $$("#ask-body .opt").forEach(b => b.onclick = () => { if (!locked) fn(+b.dataset.k); });
// One tap answers and moves on. Back always returns to the last question.
function pickAndGo(set) { return k => { set(k); press(k); saveDraft(); locked = true; const t = turn; setTimeout(() => { if (t === turn) advance(); }, 340); }; }

const ASK = {
  interests(i) {
    return { small: "Would you enjoy this?", ask: D.INTERESTS[i].t, body: buttons(D.INTEREST_SCALE.map(t => `<i></i><span>${t}</span>`), A.interests[i] == null ? null : A.interests[i] - 1, "feel"),
      bind: () => onPick(pickAndGo(k => A.interests[i] = k + 1)) };
  },
  aptitude(i) {
    const q = D.APTITUDE[i];
    return { tall: true, small: { numerical: "Numbers", verbal: "Words", logic: "Logic" }[q.area] + ` <span class="clock" id="clock" role="timer">60</span>`, ask: q.q,
      body: `<div class="fuse" aria-hidden="true"><i id="fuse"></i></div>${buttons(q.o.map(esc), A.aptitude[i])}<p class="hint" id="apt-note">You have 60 seconds. An answer given after that still moves you on, but isn't counted as correct.</p>${next("Next", A.aptitude[i] != null)}`,
      bind() {
        let up = late[i];
        onPick(k => { if (up && k !== A.aptitude[i]) late[i] = true; A.aptitude[i] = k; press(k); saveDraft(); $("#next").disabled = false; });
        const over = () => { up = true; clearInterval(timer); $("#clock").textContent = "Time's up"; $("#fuse").style.width = 0; if (A.aptitude[i] == null) { late[i] = true; $("#apt-note").innerHTML = "<b>Time's up.</b> Please still choose an answer to continue. It won't be counted as correct."; } saveDraft(); };
        if (up) return over();
        const end = Date.now() + 60000;
        timer = setInterval(() => { const ms = end - Date.now(); if (ms <= 0) return over(); $("#clock").textContent = Math.ceil(ms / 1000); $("#fuse").style.width = ms / 600 + "%"; $("#fuse").classList.toggle("hot", ms < 10000); }, 200);
      } };
  },
  pairs(i) {
    const [ask, a, b] = PAIRS[i], names = ["Much closer", "A little", "About equal", "A little", "Much closer"];
    const lean = k => { const el = $("#two"); if (el) el.dataset.lean = k == null ? "" : k; };
    return { small: "Which is closer to what you usually do?", ask,
      body: `<div class="two" id="two"><p><b>A</b>${esc(a)}</p><p><b>B</b>${esc(b)}</p></div>
        <div class="slide5" role="group" aria-label="Your answer">${SCALE.map((t, k) => `<button class="opt" data-k="${k}" aria-label="${t}" aria-pressed="${A.pairs[i] === k}"><i></i><span aria-hidden="true">${names[k]}</span></button>`).join("")}</div>
        ${i < 2 ? `<p class="hint">Answer for how you are now, not how you would like to be.</p>` : ""}`,
      bind() { lean(A.pairs[i]); onPick(k => { lean(k); pickAndGo(v => A.pairs[i] = v)(k); }); } };
  },
  sets(i) {
    const q = SETS[i], words = i < 8 ? RANKS : LIKES;
    return order({ small: i < 8 ? "Which is most like you?" : "What would you like most from other people?", ask: q[1], items: q.slice(2), get: () => A.sets[i], set: o => A.sets[i] = o,
      hints: [i < 8 ? "Tap the one most like you." : "Tap what you'd like most.", "Now the one that comes next."], tag: p => words[p] });
  },
  situations(i) {
    const s = D.SITUATIONS[i], names = ["Best", "Second", "Third", "Last"];
    let o = ranked(A.situations[i]) ? [0, 1, 2, 3].sort((a, b) => A.situations[i][a] - A.situations[i][b]) : [];
    return order({ tall: true, small: "What would you do first?", ask: s.s, items: s.r, get: () => o,
      set: v => { o = v; A.situations[i] = [0, 1, 2, 3].map(k => v.length === 4 ? v.indexOf(k) + 1 : null); },
      hints: ["Tap the best response.", "Now the next best.", "And the next best."], tag: p => names[p] });
  },
  baseline(i) {
    const q = D.BASELINE[i];
    return { small: "Not sure? Make your best guess.", ask: q.q, body: buttons(q.o.map(esc), A.baseline[i]), bind: () => onPick(pickAndGo(k => A.baseline[i] = k)) };
  },
  goals(i) { return GOALS[i](); }
};
// Tap in order: the last statement takes the last place by itself. Tapping a chosen one starts again.
function order({ small, ask, items, get, set, hints, tag, tall }) {
  const all = items.length;
  return { small, ask, tall, body: `<p class="hint" id="order-hint" aria-live="polite"></p>${buttons(items.map(t => `<em></em><span>${esc(t)}</span><small></small>`), null, "opts order")}${next("Next", false)}`,
    bind() {
      const paint = () => {
        const o = get(), full = o.length === all;
        $("#order-hint").textContent = full ? "Tap any one to change the order." : hints[o.length];
        $$("#ask-body .opt").forEach((b, k) => { const p = o.indexOf(k); b.setAttribute("aria-pressed", p >= 0); b.dataset.place = p; $("em", b).textContent = p < 0 ? "" : p + 1; $("small", b).textContent = p < 0 ? "" : tag(p); });
        $("#next").disabled = !full;
      };
      onPick(k => {
        let o = get(); o = o.length === all ? [k] : o.includes(k) ? [] : [...o, k];
        if (o.length === all - 1) o.push(items.findIndex((_, x) => !o.includes(x)));
        set(o); saveDraft(); paint();
      });
      paint();
    } };
}
const inFourWeeks = () => new Date(Date.now() + 28 * 864e5).toISOString().slice(0, 10);
const GOALS = [
  () => ({ small: "Optional", ask: "Is there a job you already have in mind?",
    body: `<label class="field" for="g-target">Job</label><select id="g-target"><option value="">Not sure yet</option>${D.DOMAINS.map(dm => `<optgroup label="${esc(dm.title)}">${D.PATHS.filter(p => p.domain === dm.id).map(p => `<option value="${p.id}" ${A.goals.target === p.id ? "selected" : ""}>${esc(p.title)}</option>`).join("")}</optgroup>`).join("")}</select>
      <p class="hint">"Not sure yet" is a perfectly good answer. You choose your target job after you see your results.</p>${next()}`,
    bind: () => $("#g-target").onchange = e => { A.goals.target = e.target.value; saveDraft(); } }),
  () => ({ small: "Your learning plan is built around this", ask: "How much time can you give it?",
    body: `<label class="field" for="g-hours">Study hours a week</label><div class="count"><button id="less" aria-label="One hour less">−</button><input id="g-hours" type="number" inputmode="numeric" min="1" max="40" value="${A.goals.hours || 4}"><button id="more" aria-label="One hour more">+</button></div>
      <label class="field" for="g-date">Finish by</label><input id="g-date" type="date" value="${A.goals.date || inFourWeeks()}" min="${PP.today()}"><p class="pace" id="pace" aria-live="polite"></p>${next()}`,
    bind() {
      const h = $("#g-hours"), d = $("#g-date");
      const pace = () => {
        const count = PP.planLessons(A.goals.target || null).length, hours = PP.clamp(Number(h.value) || 4, 1, 40), s = PP.planShape({ date: d.value || inFourWeeks(), hours }, count);
        A.goals.hours = hours; A.goals.date = d.value; saveDraft(); $("#next").disabled = !d.value;
        $("#pace").classList.toggle("warn", s.unrealistic);
        $("#pace").innerHTML = s.unrealistic ? `<b>That's a tight finish.</b> ${count} lessons by then needs about ${s.needed} a week, and you have ${plural(s.hours, "hour")}. A later date or more hours would help. You can still continue.`
          : `<b>About ${plural(s.perWeek, "lesson")} a week,</b> finishing in ${plural(s.weeks, "week")}.`;
      };
      const step = by => { h.value = PP.clamp((Number(h.value) || 4) + by, 1, 40); pace(); };
      $("#less").onclick = () => step(-1); $("#more").onclick = () => step(1); h.oninput = d.oninput = pace; pace();
    } }),
  () => ({ small: "Last one", ask: "Where would you like to work?",
    body: `<label class="field" for="g-city">City</label><input id="g-city" type="text" autocomplete="address-level2" value="${esc(A.goals.city ?? u.profile.city ?? "")}" placeholder="For example, Bengaluru">
      <span class="field" id="lang-label">Language you'd like to learn in</span><div class="opts three" role="group" aria-labelledby="lang-label">${["English", "Hindi", "Hinglish"].map((l, k) => `<button class="opt" data-k="${k}" aria-pressed="${(A.goals.lang || "English") === l}">${l}</button>`).join("")}</div>${next("Climb to the top")}`,
    bind() {
      A.goals.lang = A.goals.lang || "English"; A.goals.city = $("#g-city").value.trim();
      $("#g-city").oninput = e => { A.goals.city = e.target.value.trim(); saveDraft(); };
      onPick(k => { A.goals.lang = ["English", "Hindi", "Hinglish"][k]; press(k); saveDraft(); });
    } })
];

async function show(dir = 1) {
  const my = ++turn; clearInterval(timer); locked = true;
  const q = Q[pos], s = ASK[q.type](q.i), box = $("#ask-body"), first = stage.dataset.mode !== "ask";
  saveDraft(); drawHud();
  if (!first) { box.className = dir > 0 ? "out" : "out back"; await wait(150); if (my !== turn) return; }
  box.innerHTML = `<p class="small">${s.small}</p><h1 id="ask" tabindex="-1">${esc(s.ask)}</h1>${s.body}${isDemo ? `<button class="demo" id="demo">Fill demo answers for this part</button>` : ""}`;
  sheet.scrollTop = 0; box.className = dir > 0 ? "in" : "in back";
  if (first || stage.classList.contains("tall") !== !!s.tall) mode("ask", s.tall);
  scene.to({ p: at() }, 650); if (dir > 0) cheer();
  s.bind(); if ($("#next")) $("#next").onclick = () => { if (!locked) advance(); };
  if ($("#demo")) $("#demo").onclick = fillDemo;
  $("#ask").focus({ preventScroll: true });
  await wait(120); if (my === turn) locked = false;
}
function advance() {
  clearInterval(timer); const was = Q[pos].c; pos++;
  if (pos === N) return finale();
  if (Q[pos].c !== was) return lantern(was);
  show(1);
}
function back() { if (pos === 0) return opening(); pos--; show(-1); }
function fillDemo() {
  const d = PP.DEMO_ANSWERS, k = Q[pos].type; if (d[k]) A[k] = JSON.parse(JSON.stringify(d[k]));
  pos = ends[Q[pos].c] - 1; advance();
}

// ---------- discoveries: in words, never a score ----------
const DRAWN = { persuading: "winning people over", things: "making and fixing things", helping: "helping people move forward", data: "finding what the numbers say", creative: "making something new", money: "following money and markets", systems: "making things run better", strategy: "working out what a business should do next" };
// First sentence as the headline, the next two below it. The report has the rest.
const split = t => { const s = t.match(/.*?[.?!](?= |$)/g).map(x => x.trim()); return [s[0], s.slice(1, 3).join(" ")]; };
const FIND = {
  interests() {
    const g = {}; D.INTERESTS.forEach((it, i) => (g[it.f] = g[it.f] || []).push(A.interests[i]));
    const r = Object.entries(g).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length]).sort((a, b) => b[1] - a[1]);
    const top = r.filter(x => x[1] === r[0][1]);
    if (r[0][1] <= 3) return ["Nothing here has won you over yet.", "That tells us something too. How you think and work may say more about your fit than the activities themselves."];
    if (top.length > 2) return ["You're drawn to many different things.", `${DRAWN[top[0][0]].replace(/^./, c => c.toUpperCase())}, ${DRAWN[top[1][0]]} and ${DRAWN[top[2][0]]} all pull you about equally.`];
    if (top.length === 2) return [`You're drawn to ${DRAWN[r[0][0]]}, and just as much to ${DRAWN[r[1][0]]}.`, "Work that brings the two together may hold your interest for longer."];
    return [`You're drawn most to ${DRAWN[r[0][0]]}.`, r[1][1] > 3 ? `Close behind it comes ${DRAWN[r[1][0]]}. Work that brings the two together may hold your interest for longer.` : "It stood out from everything else you answered."];
  },
  pairs() {
    const f = HOW.factors(A.pairs), k = HOW.FACTORS, by = { outgoing: 0, open: 1, agreeable: 2, organised: 3, calm: 4 };
    const strongest = [...k].sort((a, b) => Math.abs(f[b] - 50) - Math.abs(f[a] - 50))[0];
    return split(HOW.describe(A.pairs, SETS.map(() => [])).work[by[strongest]]);
  },
  sets() { return split(HOW.describe(A.pairs, A.sets).people[0]); }
};
const LANTERN = {
  interests: { more: "", next: "Six quick puzzles. You get 60 seconds for each, so take a breath first.", go: "I'm ready" },
  aptitude: { head: "That was the steepest part.", text: "No more clocks from here. Next, 40 everyday moments: how you talk, decide, plan and handle pressure. Your answers open the second discovery.", next: "One tap each. Go with your first instinct.", go: "Keep walking" },
  pairs: { more: "Four more sides of how you work are waiting in your report.", next: "How are you with other people? 16 small moments will tell.", go: "Find out" },
  sets: { more: "There's more on this in your report.", next: "Five difficult days at work. What would you do?", go: "Bring them on" },
  situations: { head: "Five hard days, handled.", text: "Those choices now shape how you fit every job on the map. Look up: it's getting light.", next: "Six questions on what you already know, so your plan starts from the right place.", go: "Keep walking" },
  baseline: { head: "You can see the top from here.", text: "Every question about you is answered. All that's left is where you want to go.", next: "Three short choices, then your report.", go: "Last stretch" }
};
const lines = (...xs) => xs.filter(Boolean).map((x, i) => x.replace(/^<(\w+)/, `<$1 style="--i:${i}"`)).join("");
async function overlook(html, m = "look") {
  view.innerHTML = ""; mode(m); const my = ++turn;
  await Promise.race([scene.to({ p: at() }, 1100), wait(1300)]); if (my !== turn) return false;
  scene.light(lamps.find(l => l === at())); await wait(420); if (my !== turn) return false;
  view.innerHTML = html; $("h1", view).focus({ preventScroll: true }); return true;
}
async function lantern(c) {
  const s = STRETCHES[c], w = LANTERN[s.id], f = s.find && FIND[s.id](); saveDraft();
  if (s.find) PP.track("assessment_discovery", { step: s.find });
  if (!await overlook(`<div class="say">${lines(f ? `<p class="kicker">Your ${s.find} discovery</p>` : "", `<h1 tabindex="-1">${esc(f ? f[0] : w.head)}</h1>`, `<p>${esc(f ? f[1] : w.text)}</p>`, f && w.more ? `<p class="soft">${w.more}</p>` : "")}</div>
    <div class="onward">${lines(`<p><b>Next: ${STRETCHES[c + 1].name.replace(/^You\b/, "you")}</b>${w.next}</p>`, `<button class="go" id="on">${w.go}</button>`)}</div>`)) return;
  $("#on").onclick = () => show(1);
}
async function finale() {
  saveDraft(); A.aptitudeLate = [...late];
  const found = ["interests", "pairs", "sets"].map(k => FIND[k]()[0]);
  if (!await overlook(`<div class="say">${lines(`<h1 tabindex="-1">You made it. What a view.</h1>`)}</div>
    <div class="onward">${lines(`<ul aria-label="What you uncovered on the way">${found.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`, `<p><b>Still to open: your three strengths, and how you fit ${D.PATHS.length} jobs</b>${u.guest ? "Create a free account to open your report. Your answers are saved and waiting." : "It's all in your report."}</p>`, `<button class="go" id="on">Open my report</button>`)}</div>`, "top")) return;
  $("#on").onclick = finish;
}
function finish() {
  A.aptitudeLate = [...late];
  A.goals = { target: A.goals.target || "", hours: Number(A.goals.hours) || 4, date: A.goals.date || inFourWeeks(), lang: A.goals.lang || "English", city: (A.goals.city || "").trim() };
  clearDraft();
  if (u.guest) { PP.savePending(A); PP.track("assessment_complete"); location.href = "login.html?mode=signup&unlock=1"; return; }
  const x = PP.currentUser();
  x.assessment = { ...A, at: new Date().toISOString() }; x.fit = PP.computeFit(A); x.skills = PP.startingSkills(A);
  if (A.goals.city) x.profile.city = A.goals.city;
  PP.logChange(x, "Career-fit assessment completed.", "Your fit report is ready.");
  PP.saveUser(x); location.href = "fit-report.html";
}

// ---------- start ----------
function opening() {
  turn++; clearInterval(timer); mode("open"); scene.to({ p: at() }, 500);
  const q = Q[Math.min(pos, N - 1)], s = STRETCHES[q.c], again = resumed || pos > 0;
  view.innerHTML = `<div class="say">${again ? lines(`<h1 tabindex="-1">Welcome back.</h1>`, `<p>Your answers are saved. You stopped at <b>${s.name}</b>, ${q.i + 1} of ${s.n}.</p>`)
    : lines(`<h1 tabindex="-1">Every career starts in the dark. Let's walk till it's light.</h1>`, `<p>${N} quick steps, about 20 minutes. You'll uncover three things about yourself on the way. At the top: your fit across ${D.PATHS.length} jobs.</p>`)}</div>
    <div class="onward start">${u.consent ? "" : `<label class="agree"><input type="checkbox" id="consent"><span>I understand what the assessment is for and agree to my answers being used to build my fit report and plan.</span></label><p class="oops" id="oops" role="alert"></p>`}
      <button class="go" id="on">${again ? "Carry on" : "Take the first step"}</button>${again ? `<button class="plain" id="restart">Start again</button>` : ""}
      <details><summary>How your answers and data are used</summary><p>Your interests, aptitude, how you work and your choices in work situations are combined into a fit score for ${D.PATHS.length} roles across ${D.DOMAINS.length} career areas. The knowledge questions set your starting skill levels. Your report describes your strengths, personality and behaviour in plain language, without scoring your personality. It guides you and never blocks you: any path can still be chosen.</p><p>Your full profile is never shared with anyone without your consent, and you can delete it at any time from your account page (Digital Personal Data Protection Act, 2023).</p></details></div>`;
  $("#on").onclick = () => {
    if (!u.consent) {
      if (!$("#consent").checked) { $("#oops").textContent = "Please tick the box to begin."; $("#consent").focus(); return; }
      const now = new Date().toISOString(); u.consent = now;
      if (u.guest) A.consentAt = now; else { const x = PP.currentUser(); x.consent = now; PP.saveUser(x); }
    }
    if (u.guest && !again) PP.track("assessment_start");
    if (pos >= N) finale(); else show(1);
  };
  if ($("#restart")) $("#restart").onclick = () => { clearDraft(); location.reload(); };
}
$("#back").onclick = back;
$("#exit").onclick = () => { saveDraft(); pos ? opening() : location.href = "index.html"; };
addEventListener("keydown", e => {
  if (stage.dataset.mode !== "ask" || e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT/.test(e.target.tagName)) return;
  const b = /^[1-5]$/.test(e.key) && $$("#ask-body .opt")[e.key - 1]; if (b) b.click();
});
opening();
})();
