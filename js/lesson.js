/* ProvenPath — lesson player, doubts tutor and adaptive check-in. */
(function () {
  const u = PP.guard("planned");
  if (!u) return;
  const D = PP.D, $ = PP.$, esc = PP.esc;
  const id = PP.params().get("id");
  const L = PP.getLesson(id);
  PP.renderChrome(u.role === "creator" ? "catalogue" : "dashboard");
  if (!L) { $("#app").innerHTML = `<div class="card"><h2>Lesson not found</h2><a href="catalogue.html">Back to the catalogue</a></div>`; return; }
  document.title = L.title + " · ProvenPath";
  if (PP.billing && !PP.billing.lessonAllowed(u, id)) {
    $("#app").innerHTML = `<div class="row between" style="margin-bottom:12px"><h1 style="margin:0">${esc(L.title)}</h1><a class="btn small" href="dashboard.html">Back</a></div>` + PP.billing.paywallHtml(u);
    return;
  }
  const learner = u.role === "learner";
  const P = D.PRESENTERS[L.presenter] || D.PRESENTERS.katya;
  const planItem = learner && u.plan.find(p => p.id === id);
  const WPS = 2.5; // words per second (~150 wpm)

  const scenes = L.scenes.map(s => {
    const sentences = s.script.match(/[^.!?]+[.!?]+(\s|$)/g)?.map(x => x.trim()) || [s.script];
    const words = sentences.map(x => x.split(/\s+/).length);
    return { ...s, sentences, words, dur: Math.max(8, Math.round(words.reduce((a, b) => a + b, 0) / WPS)) };
  });

  $("#app").innerHTML = `
    <div class="row between" style="margin-bottom:12px">
      <div><div class="eyebrow">${L.catchup ? "Catch-up lesson" : L.module ? esc(D.MODULES.find(m => m.id === L.module)?.title || "") : "Lesson"}</div>
        <h1 style="margin:0">${esc(L.title)}</h1>
        <small class="muted">Presented by ${esc(P.name)} · ${scenes.length} scenes · about ${Math.round(scenes.reduce((t, s) => t + s.dur, 0) / 60)} min · skills: ${L.skills.map(k => esc(D.SKILLS[k] || k)).join(", ")}</small></div>
      <div class="row">${learner ? `<button class="btn small" id="testout">Already know this? Take the check-in</button>` : ""}<a class="btn small" href="${learner ? "dashboard.html" : "catalogue.html"}">Back</a></div>
    </div>
    ${planItem && planItem.added ? `<div class="note warn" style="margin-bottom:12px"><b>Why this lesson is in your plan:</b> ${esc(planItem.added)}</div>` : ""}
    <div class="grid side">
      <div>
        <div class="player">
          <div class="stage">
            <div class="presenter" id="presenter"><div class="face">${P.face}</div><span class="name">${esc(P.name)} · AI presenter</span></div>
            <div class="slide" id="slide"></div>
          </div>
          <div class="captions" id="cc"></div>
          <div class="controls">
            <button id="play">▶ Play</button><button id="back10" title="Back 10 seconds">⟲ 10s</button>
            <button id="prevS" title="Previous scene">⏮</button><button id="nextS" title="Next scene">⏭</button><button id="restart" title="Restart">↺</button>
            <input type="range" id="scrub" min="0" max="100" value="0" aria-label="Progress">
            <span class="time" id="time">0:00</span>
            <button id="ccBtn" class="on" title="Captions">CC</button>
            <button id="voiceBtn" title="Presenter voice">🔊 Voice</button>
          </div>
        </div>
        <div class="card" style="margin-top:16px"><h3>Transcript</h3>
          ${scenes.map((s, i) => `<p><b>Scene ${i + 1}: ${esc(s.title)}.</b> ${esc(s.script)}</p>`).join("")}
          <div class="note"><b>Takeaway:</b> ${esc(L.takeaway)}</div>
        </div>
      </div>
      <div class="stack">
        <div class="card scene-list"><h3>Scenes</h3>${scenes.map((s, i) => `<button data-scene="${i}">${i + 1}. ${esc(s.title)} <small class="muted">· ${Math.floor(s.dur / 60)}:${String(s.dur % 60).padStart(2, "0")}</small></button>`).join("")}</div>
        ${PP.spring.topics(L.skills) ? `<div class="card"><h3>Think it through in The Wellspring</h3><p class="muted" style="font-size:.88rem">Guided questions on this lesson's topics, with articles, videos and podcasts.</p><ul style="margin:0;padding-left:20px">${PP.spring.topics(L.skills)}</ul></div>` : ""}
        <div class="card" id="doubts">
          <div class="tabs" style="margin-bottom:10px"><button class="active" data-tab="text">Ask a doubt</button><button data-tab="live">Talk to the avatar</button></div>
          <div id="tab-text">
            <p class="muted" style="font-size:.85rem">Asking pauses the lesson. Answers come only from this lesson, with an Indian market example.</p>
            <div class="chat" id="chat"></div>
            <form id="askForm" class="row"><input type="text" id="ask" placeholder="e.g. Can you explain that with another example?" style="flex:1"><button class="btn primary">Ask</button></form>
          </div>
          <div id="tab-live" class="hidden"></div>
        </div>
      </div>
    </div>`;

  // ---------- player ----------
  let sceneIdx = 0, t = 0, playing = false, tick = null, cc = true, voice = "speechSynthesis" in window, lastSentence = -1;
  const cur = () => scenes[sceneIdx];
  function sentenceAt(s, time) {
    const total = s.words.reduce((a, b) => a + b, 0); let acc = 0;
    for (let i = 0; i < s.sentences.length; i++) { acc += s.words[i]; if (time < s.dur * acc / total) return i; }
    return s.sentences.length - 1;
  }
  function speak(text) {
    if (!voice || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const ut = new SpeechSynthesisUtterance(text); ut.rate = 1.05; ut.lang = "en-IN";
    const vs = speechSynthesis.getVoices().filter(v => v.lang.startsWith("en"));
    const pick = vs.find(v => P.voice === "female" ? /female|zira|heera|samantha|google uk english female/i.test(v.name) : /male|ravi|daniel|david|google uk english male/i.test(v.name));
    if (pick) ut.voice = pick;
    speechSynthesis.speak(ut);
  }
  function drawSlide() {
    const s = cur();
    $("#slide").innerHTML = `<span class="slide-brand">ProvenPath</span><div class="eyebrow">Scene ${sceneIdx + 1} of ${scenes.length}</div>
      <h2>${esc(s.title)}</h2><ul>${s.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
      ${sceneIdx === scenes.length - 1 ? `<div class="takeaway"><b>Takeaway:</b> ${esc(L.takeaway)}</div>` : ""}`;
    PP.$$("[data-scene]").forEach(b => b.classList.toggle("on", +b.dataset.scene === sceneIdx));
  }
  function drawTime() {
    const s = cur(), si = sentenceAt(s, t);
    $("#scrub").value = Math.round(100 * t / s.dur);
    const fmt = x => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, "0")}`;
    $("#time").textContent = `${fmt(t)} / ${fmt(s.dur)}`;
    $("#cc").textContent = cc ? s.sentences[si] : "";
    $("#cc").style.visibility = cc ? "visible" : "hidden";
    if (playing && si !== lastSentence) { lastSentence = si; speak(s.sentences[si]); }
  }
  function setPlaying(p) {
    playing = p; $("#play").textContent = p ? "⏸ Pause" : "▶ Play";
    $("#presenter").classList.toggle("speaking", p);
    clearInterval(tick);
    if (p) { lastSentence = -1; tick = setInterval(step, 250); drawTime(); }
    else if ("speechSynthesis" in window) speechSynthesis.cancel();
  }
  function step() {
    t += 0.25;
    if (t >= cur().dur) {
      if (sceneIdx < scenes.length - 1) { sceneIdx++; t = 0; lastSentence = -1; drawSlide(); }
      else { t = cur().dur; setPlaying(false); drawTime(); onLessonEnd(); return; }
    }
    drawTime();
  }
  function goScene(i) { sceneIdx = PP.clamp(i, 0, scenes.length - 1); t = 0; lastSentence = -1; drawSlide(); drawTime(); }
  $("#play").onclick = () => setPlaying(!playing);
  $("#back10").onclick = () => { t = Math.max(0, t - 10); lastSentence = -1; drawTime(); };
  $("#prevS").onclick = () => goScene(sceneIdx - 1);
  $("#nextS").onclick = () => goScene(sceneIdx + 1);
  $("#restart").onclick = () => { goScene(0); };
  $("#scrub").oninput = e => { t = cur().dur * e.target.value / 100; lastSentence = -1; drawTime(); };
  $("#ccBtn").onclick = () => { cc = !cc; $("#ccBtn").classList.toggle("on", cc); drawTime(); };
  $("#voiceBtn").classList.toggle("on", voice);
  $("#voiceBtn").onclick = () => { voice = !voice; $("#voiceBtn").classList.toggle("on", voice); if (!voice && "speechSynthesis" in window) speechSynthesis.cancel(); else lastSentence = -1; };
  PP.$$("[data-scene]").forEach(b => b.onclick = () => goScene(+b.dataset.scene));
  drawSlide(); drawTime();
  window.addEventListener("beforeunload", () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); });

  // ---------- doubts ----------
  const STOP = new Set("a an the is are am be to of in on for and or but i you it this that with how what why can do does my me we they as at by from if so not your about".split(" "));
  const words = s => s.toLowerCase().replace(/[^a-z0-9\u0900-\u097f\s]/g, " ").split(/\s+/).filter(w => w && !STOP.has(w));
  const stem = w => w.replace(/(ing|ers|er|s|ed|ly)$/, "");
  function answer(q) {
    const qw = new Set(words(q).map(stem));
    const pool = [];
    scenes.forEach((s, si) => s.sentences.forEach(x => pool.push({ x, si })));
    [L.summary, L.takeaway].forEach(x => pool.push({ x, si: -1 }));
    pool.forEach(p => p.score = words(p.x).map(stem).filter(w => qw.has(w)).length);
    const best = pool.filter(p => p.score > 0).sort((a, b) => b.score - a.score).slice(0, 2);
    const parts = best.length ? best.map(b => b.x) : [L.summary];
    const hinglish = /\b(kya|hai|kaise|kyun|mein|nahi|hota|karna)\b/i.test(q);
    const lead = hinglish ? "Is lesson ke hisaab se:" : "From this lesson:";
    const sceneRef = best[0] && best[0].si >= 0 ? ` (see scene ${best[0].si + 1}, "${scenes[best[0].si].title}")` : "";
    return { text: `${lead} ${parts.join(" ")} For example: ${L.example} In short: ${L.takeaway}${sceneRef}`, scene: best[0]?.si };
  }
  function logDoubt(q, mode) {
    if (!learner) return;
    const x = PP.currentUser();
    const skill = L.skills[0];
    x.doubts.push({ lessonId: id, skill, q, mode, at: new Date().toISOString() });
    PP.saveUser(x);
  }
  const chat = $("#chat");
  const addMsg = (who, text, el = chat) => { el.insertAdjacentHTML("beforeend", `<div class="msg ${who}">${esc(text)}</div>`); el.scrollTop = el.scrollHeight; };
  $("#ask").onfocus = () => playing && setPlaying(false);
  $("#askForm").onsubmit = e => {
    e.preventDefault(); const q = $("#ask").value.trim(); if (!q) return;
    setPlaying(false); addMsg("me", q); $("#ask").value = "";
    const a = answer(q); setTimeout(() => addMsg("tutor", a.text), 300);
    logDoubt(q, "text");
  };

  // Live avatar session (3-minute cap, closed on exit)
  let live = null;
  function liveIdle() {
    $("#tab-live").innerHTML = `<div style="text-align:center;padding:10px 0"><div style="font-size:3rem">${P.face}</div>
      <p><b>Talk face to face with ${esc(P.name)}</b></p>
      <p class="muted" style="font-size:.85rem">${esc(P.name)} answers out loud from this lesson. The mic stays off while ${esc(P.name)} speaks; tap to talk. Sessions last up to 3 minutes and close when you leave.</p>
      <button class="btn primary" id="liveStart">Start live session</button></div>`;
    $("#liveStart").onclick = liveStart;
  }
  function liveStart() {
    setPlaying(false);
    let left = 180;
    $("#tab-live").innerHTML = `<div class="row between"><span class="pill green">● Live with ${esc(P.name)}</span><span class="timer" id="liveT">3:00</span></div>
      <div class="presenter speaking" id="livePres" style="border-radius:10px;margin:10px 0;min-height:140px"><div class="face" style="width:90px;height:90px;font-size:2.4rem">${P.face}</div></div>
      <div class="chat" id="liveChat"></div>
      <form id="liveForm" class="row"><input type="text" id="liveAsk" placeholder="Type your doubt" style="flex:1"><button class="btn primary">Send</button></form>
      <div class="row" style="margin-top:8px"><button class="btn small" id="mic">🎙️ Tap to talk</button><button class="btn small danger" id="liveEnd">End session</button></div>`;
    const lc = $("#liveChat");
    const say = text => { addMsg("tutor", text, lc); $("#livePres").classList.add("speaking"); if ("speechSynthesis" in window) { speechSynthesis.cancel(); const ut = new SpeechSynthesisUtterance(text); ut.lang = "en-IN"; ut.onend = () => $("#livePres") && $("#livePres").classList.remove("speaking"); speechSynthesis.speak(ut); } else setTimeout(() => $("#livePres")?.classList.remove("speaking"), 3000); };
    say(`Hi ${u.name.split(" ")[0]}, I'm ${P.name}. We're on "${L.title}". What's your doubt?`);
    const ask = q => { addMsg("me", q, lc); logDoubt(q, "live"); setTimeout(() => say(answer(q).text), 400); };
    $("#liveForm").onsubmit = e => { e.preventDefault(); const q = $("#liveAsk").value.trim(); if (q) { $("#liveAsk").value = ""; ask(q); } };
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    $("#mic").onclick = () => {
      if (!SR) { $("#mic").textContent = "Mic not supported here; please type"; return; }
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      const r = new SR(); r.lang = "en-IN"; $("#mic").textContent = "🎙️ Listening…";
      r.onresult = ev => ask(ev.results[0][0].transcript); r.onend = () => { if ($("#mic")) $("#mic").textContent = "🎙️ Tap to talk"; }; r.start();
    };
    live = setInterval(() => { left--; if ($("#liveT")) $("#liveT").textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`; if (left <= 0) liveEnd(true); }, 1000);
    $("#liveEnd").onclick = () => liveEnd(false);
  }
  function liveEnd(timedOut) {
    clearInterval(live); live = null; if ("speechSynthesis" in window) speechSynthesis.cancel();
    const log = $("#liveChat") ? $("#liveChat").innerHTML : "";
    liveIdle();
    if (log) $("#tab-live").insertAdjacentHTML("beforeend", `<div class="divider"></div><small class="muted">${timedOut ? "The 3-minute session ended." : "Session closed."} Everything said is kept below.</small><div class="chat">${log}</div>`);
  }
  PP.$$("#doubts .tabs button").forEach(b => b.onclick = () => {
    PP.$$("#doubts .tabs button").forEach(x => x.classList.toggle("active", x === b));
    $("#tab-text").classList.toggle("hidden", b.dataset.tab !== "text");
    $("#tab-live").classList.toggle("hidden", b.dataset.tab !== "live");
    if (b.dataset.tab === "text" && live) liveEnd(false);
  });
  liveIdle();
  window.addEventListener("pagehide", () => live && liveEnd(false));

  // ---------- check-in quiz ----------
  function quizQuestions() {
    if (L.quiz && L.quiz.length) return L.quiz;
    const bank = D.QUIZ[L.module || D.CATCHUP_QUIZ[id]] || D.QUIZ.m1;
    return bank;
  }
  function onLessonEnd() { if (learner) openQuiz(false); else modal(`<h2>End of lesson</h2><p class="muted">Learners get a 5-question check-in here.</p><button class="btn primary" data-close>Close</button>`); }
  $("#testout") && ($("#testout").onclick = () => { setPlaying(false); openQuiz(true); });
  function modal(html) {
    $("#modal").innerHTML = `<div class="modal-back"><div class="modal">${html}</div></div>`;
    PP.$$("[data-close]").forEach(b => b.onclick = () => $("#modal").innerHTML = "");
  }
  function openQuiz(testOut) {
    const qs = quizQuestions();
    modal(`<div class="eyebrow">${testOut ? "Test out" : "Check-in"} · 5 questions</div><h2>${esc(L.title)}</h2>
      ${testOut ? `<p class="muted">Score 5 out of 5 to mark this lesson done without watching it.</p>` : ""}
      <form id="quiz">${qs.map((q, i) => `<div class="q"><div class="q-title">${i + 1}. ${esc(q.q)} <span class="pill grey">${q.d || ""}</span></div>
        <div class="options">${q.o.map((o, j) => `<label><input type="radio" name="q${i}" value="${j}"> ${esc(o)}</label>`).join("")}</div><div class="exp" data-exp="${i}"></div></div>`).join("")}
        <div class="error" id="qerr"></div>
        <div class="row" style="margin-top:12px"><button class="btn primary">Submit</button><button type="button" class="btn ghost" data-close>Later</button></div></form>`);
    $("#quiz").onsubmit = e => {
      e.preventDefault();
      const ans = qs.map((_, i) => { const c = document.querySelector(`input[name=q${i}]:checked`); return c ? +c.value : null; });
      if (ans.some(a => a == null)) { $("#qerr").textContent = "Please answer all five questions."; return; }
      const score = ans.filter((a, i) => a === qs[i].a).length;
      if (testOut && score < 5) {
        qs.forEach((q, i) => $(`[data-exp="${i}"]`).innerHTML = `<small style="color:${ans[i] === q.a ? "var(--green)" : "var(--red)"}">${ans[i] === q.a ? "Correct." : "Not quite."} ${esc(q.e || "")}</small>`);
        $("#qerr").innerHTML = `You scored ${score}/5. Watch the lesson, and the check-in at the end will update your plan.`;
        return;
      }
      const x = PP.currentUser();
      const r = PP.completeLesson(x, id, score);
      PP.saveUser(x);
      showResult(qs, ans, score, r);
    };
  }
  function showResult(qs, ans, score, r) {
    const next = PP.nextLesson(PP.currentUser());
    const list = (ids, mark) => `<ol style="padding-left:18px;margin:4px 0">${ids.map(i => `<li>${esc(PP.getLesson(i).title)} ${mark && r.added.includes(i) ? `<span class="pill orange">NEW</span>` : ""}</li>`).join("")}</ol>`;
    modal(`<div class="eyebrow">Your check-in</div><h2>You scored ${score} out of 5</h2>
      ${qs.map((q, i) => `<div style="font-size:.88rem;padding:4px 0"><span style="color:${ans[i] === q.a ? "var(--green)" : "var(--red)"}">${ans[i] === q.a ? "✓" : "✗"}</span> ${esc(q.q)} <span class="muted">${esc(q.e || "")}</span></div>`).join("")}
      <div class="divider"></div>
      <h3>Your skills</h3>${Object.keys(r.before).map(k => `<div>${esc(D.SKILLS[k] || k)}: ${r.before[k]} → <b>${r.after[k]}</b></div>`).join("")}
      ${r.added.length ? `<div class="note warn" style="margin-top:12px"><b>Your plan changed.</b> ${r.added.map(a => esc(PP.getLesson(a).title)).join(", ")} was added next, so the basics land before you move on. Nothing was removed; the rest simply move back.</div>
        <div class="grid two" style="margin-top:10px;font-size:.9rem"><div><b>Before this quiz</b>${list(r.upcomingBefore)}</div><div><b>Now</b>${list(r.upcomingAfter, true)}</div></div>` : ""}
      ${r.certs.length ? `<div class="note" style="margin-top:12px">🎓 <b>Certificate earned:</b> ${r.certs.map(c => `<a href="certificate.html?id=${c.id}">${esc(c.title)}</a>`).join(", ")}. Your resume has been updated.</div>` : ""}
      <div class="row" style="margin-top:16px">${next ? `<a class="btn primary" href="lesson.html?id=${next.id}">Next: ${esc(PP.getLesson(next.id).title)}</a>` : `<a class="btn primary" href="resume.html">See my resume</a>`}
        <a class="btn" href="dashboard.html">Dashboard</a></div>`);
  }
})();
