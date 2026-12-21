/* ProvenPath — creator studio: Course → Syllabus → AI outline → Presenter → Generate → Publish. */
(function () {
  const u = PP.guard("creator");
  if (!u) return;
  PP.renderChrome("studio");
  const D = PP.D, $ = PP.$, esc = PP.esc, CFG = window.PP_CONFIG || {};
  const STEPS = ["Course", "Syllabus", "AI outline", "Presenter", "Generate", "Publish"];
  const blank = () => ({ step: 0, track: PP.params().get("track") || "", pages: [], pageIdx: 0, syllabus: "", fileName: "", outline: null, scenes: [], quiz: [], rubric: [], presenter: "katya", recorded: [], published: null });
  let S = Object.assign(blank(), u.studio || {});
  const save = () => { const x = PP.currentUser(); x.studio = S; PP.saveUser(x); };

  const SKILL_WORDS = [
    [/prospect|lead gen|territor|beat|market survey/i, "prospecting"], [/qualif|segment|target/i, "qualifying"],
    [/negotiat|clos|order/i, "closing"], [/objection|complaint|grievance/i, "objections"],
    [/present|demo|pitch|communicat/i, "presentations"], [/customer|consumer|buyer|behaviou?r|need/i, "buyer"],
    [/crm|record|report|data|mis|software|digital/i, "crm"], [/approach|open|relationship|rapport/i, "approach"],
    [/attitude|motivat|ethic|mindset/i, "mindset"], [/channel|distribut|dealer|retail|stock|inventory|logistic|credit/i, "fundamentals"]
  ];
  const domainOf = () => (D.TRACKS.find(t => t.id === S.track) || {}).domain || "sales";
  const ROLE_WORD = { sales: "salesperson", marketing: "marketer", finance: "finance professional", bfsi: "banker", hr: "HR professional", operations: "operations manager", analytics: "analyst", consulting: "consultant", product: "product manager" };
  const tagSkills = t => {
    const dom = domainOf();
    if (dom !== "sales") {
      // Other domains: match the lesson title against the names of that domain's skills.
      const ks = Object.keys(D.SKILLS).filter(k => D.SKILL_DOMAIN[k] === dom);
      const words = k => D.SKILLS[k].toLowerCase().split(/[^a-z]+/).filter(w => w.length > 4);
      const hit = ks.filter(k => words(k).some(w => t.toLowerCase().includes(w.slice(0, 6))));
      return (hit.length ? hit : ks.slice(0, 1)).slice(0, 2);
    }
    const s = SKILL_WORDS.filter(([re]) => re.test(t)).map(([, k]) => k); return [...new Set(s)].slice(0, 2).concat(s.length ? [] : ["fundamentals"]);
  };
  const liveTitles = Object.values(D.LESSONS).map(l => l.title.toLowerCase());

  // Local outliner: used when no AI endpoint is configured.
  function localOutline(text, course) {
    const lines = text.split(/\n|;|•|\u2022/).map(l => l.replace(/^[\s\-–\d.)(]+/, "").trim()).filter(Boolean);
    const modules = []; let curMod = null;
    for (const l of lines) {
      if (/^(unit|module|chapter|part|section)\b/i.test(l) && l.length < 90) { curMod = { title: l.replace(/[:\-–]+$/, ""), lessons: [] }; modules.push(curMod); continue; }
      const parts = l.length > 90 ? l.split(/,\s*/) : [l];
      for (const p of parts) {
        const t = p.replace(/[.:]+$/, "").trim();
        if (t.length < 5 || t.length > 90 || /^(course|syllabus|page|marks|hours|credits|objective)/i.test(t)) continue;
        if (t.toLowerCase() === course.toLowerCase()) continue; // the course title itself is not a lesson
        if (liveTitles.includes(t.toLowerCase()) || /^(selling skills|what selling)/i.test(t)) continue; // don't re-teach a live lesson
        if (!curMod) { curMod = { title: "Module 1", lessons: [] }; modules.push(curMod); }
        if (curMod.lessons.length >= 4) { curMod = { title: `Module ${modules.length + 1}`, lessons: [] }; modules.push(curMod); }
        curMod.lessons.push({ title: t.charAt(0).toUpperCase() + t.slice(1), skills: tagSkills(t) });
      }
    }
    const mods = modules.filter(m => m.lessons.length).slice(0, 6);
    const first = mods[0]?.lessons[0]?.title || course;
    const topics = mods[0]?.lessons.slice(0, 3).map(l => l.title) || [first];
    const dom = domainOf(), sales = dom === "sales", role = ROLE_WORD[dom] || "professional";
    const scenes = [
      { title: `Why ${first.toLowerCase()} matters`, points: [`Where ${first.toLowerCase()} fits in ${course}`, `What a good ${role} does differently`, "What you'll be able to do"],
        script: `In this lesson we look at ${first.toLowerCase()}. It is a core part of ${course}, and it shapes how ${sales ? "a sales team wins and keeps business" : "a business makes good decisions"}. By the end, you will be able to explain it and apply it at work.` },
      { title: "The key ideas", points: topics.slice(0, 3),
        script: `There are a few ideas to hold on to. ${topics.slice(0, 3).join(". ")}. Each one connects to the daily work of a ${role}.` },
      sales ? { title: "An Indian market example", points: ["A distributor's weekly visit", "What went well", "What to try yourself"],
        script: `Picture a distributor's weekly visit to retailers in Pune. Using ${first.toLowerCase()} well means the visit is planned, the right stock reaches the right shops, and problems are caught early. Try this on your next field visit.` }
      : { title: "An Indian business example", points: ["A mid-size company in Pune", "What went well", "What to try yourself"],
        script: `Picture a mid-size company in Pune facing a decision this quarter. Using ${first.toLowerCase()} well means the team works from facts, agrees on a plan and catches problems early. Try this on your next live project or internship task.` }
    ];
    const quiz = [
      { q: `Which best describes ${first.toLowerCase()}?`, o: [`A core ${sales ? "sales activity" : "skill for a " + role} covered in this lesson`, "An accounting rule", "A product feature", "A legal requirement"], a: 0, d: "easy", e: "Draft question: edit to match the lesson." },
      sales ? { q: "In the example, what made the distributor's visit work?", o: ["Planning and the right stock", "Luck", "Lower prices only", "Skipping small shops"], a: 0, d: "easy", e: "Draft question: edit to match the lesson." }
        : { q: "In the example, what helped the company decide well?", o: ["Working from facts and agreeing a plan", "Luck", "Waiting for the problem to pass", "Asking only one person"], a: 0, d: "easy", e: "Draft question: edit to match the lesson." },
      { q: `Which of these is one of the key ideas in this lesson?`, o: [topics[1] || topics[0], "Filing tax returns", "Designing packaging", "Hiring a CFO"], a: 0, d: "medium", e: "Draft question: edit to match the lesson." },
      sales ? { q: "What should a salesperson do first on a field visit?", o: ["Check the plan and the retailer's needs", "Push the highest-margin item", "Collect payment only", "Skip to the next shop"], a: 0, d: "medium", e: "Draft question: edit to match the lesson." }
        : { q: `What should a new ${role} do first on a new task?`, o: ["Understand the goal and who it is for", "Start with the easiest part", "Copy last year's work", "Wait to be told each step"], a: 0, d: "medium", e: "Draft question: edit to match the lesson." },
      { q: `How would you apply ${first.toLowerCase()} this week?`, o: [sales ? "Plan one visit using the lesson's steps" : "Use the lesson's steps on one real task", "Wait for the manager", "Do nothing different", "Only read about it"], a: 0, d: "hard", e: "Draft question: edit to match the lesson." }
    ];
    const rubric = ["Explains the idea in their own words", "Applies it to a realistic Indian market situation", `Uses the right ${sales ? "sales" : (D.DOMAINS.find(d => d.id === dom) || { title: "business" }).title.toLowerCase()} vocabulary`, "Proposes a clear next action"];
    return { modules: mods, scenes, quiz, rubric };
  }

  async function generateOutline() {
    const course = D.TRACKS.find(t => t.id === S.track).title;
    if (CFG.aiOutlineEndpoint) {
      const r = await fetch(CFG.aiOutlineEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ course, syllabus: S.syllabus, doNotReteach: D.TRACKS.filter(t => t.status === "live").map(t => t.title).join(", ") }) });
      if (!r.ok) throw new Error("The AI service returned " + r.status);
      return r.json();
    }
    return localOutline(S.syllabus, course);
  }

  async function readPdf(file) {
    const pdfjs = await import(CFG.pdfjsUrl);
    pdfjs.GlobalWorkerOptions.workerSrc = CFG.pdfjsWorkerUrl;
    const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const c = await (await doc.getPage(i)).getTextContent();
      let text = "", lastY = null;
      for (const it of c.items) { const y = it.transform[5]; if (lastY !== null && Math.abs(y - lastY) > 4) text += "\n"; text += it.str; lastY = y; }
      pages.push(text.replace(/\n{3,}/g, "\n\n").trim());
    }
    return pages;
  }

  function render() {
    const canGo = i => i === 0 || (i === 1 && S.track) || (i === 2 && S.syllabus) || (i >= 3 && S.outline) ;
    $("#app").innerHTML = `<div class="row between"><div><h1 style="margin:0">Creator studio</h1><p class="muted">From a syllabus PDF to a published lesson.</p></div>
        <button class="btn small ghost" id="new">Start a new course</button></div>
      <div class="studio-steps">${STEPS.map((s, i) => `<button data-step="${i}" class="${i === S.step ? "on" : i < S.step ? "done" : ""}" ${canGo(i) ? "" : "disabled"}>${i + 1}. ${s}</button>`).join("")}</div>
      <div class="card" id="body"></div>`;
    PP.$$("[data-step]").forEach(b => b.onclick = () => { S.step = +b.dataset.step; save(); render(); });
    PP.confirmClick($("#new"), "The current draft will be cleared.", () => { S = blank(); save(); render(); });
    [step0, step1, step2, step3, step4, step5][S.step]();
  }
  const next = () => { S.step++; save(); render(); window.scrollTo(0, 0); };

  function step0() {
    const cat = PP.studioCatalogue();
    $("#body").innerHTML = `<h2>Which course are you building?</h2><p class="muted">Each career domain already has a live foundation course. Pick the next course to build.</p>
      <div class="options">${D.TRACKS.filter(t => t.status !== "live").map(t => `<label><input type="radio" name="track" value="${t.id}" ${S.track === t.id ? "checked" : ""}>
        <span><b>${esc(t.title)}</b> <small class="muted">· ${esc((D.DOMAINS.find(d => d.id === t.domain) || {}).title || "")}</small> ${cat.tracks[t.id] ? `<span class="pill green">Live</span>` : `<span class="pill grey">Coming soon</span>`}<br><small class="muted">${esc(t.blurb)}</small></span></label>`).join("")}</div>
      <button class="btn primary" id="go" style="margin-top:14px">Continue</button>`;
    $("#go").onclick = () => { const c = document.querySelector("input[name=track]:checked"); if (!c) return; S.track = c.value; next(); };
  }
  function step1() {
    $("#body").innerHTML = `<h2>Upload the syllabus</h2>
      <p class="muted">Text is extracted in your browser and the PDF is kept for reference. If the PDF holds several courses, pick the page for this one. You can edit the extracted text.</p>
      <input type="file" id="pdf" accept="application/pdf"> <span id="pdfMsg" class="muted">${S.fileName ? "Loaded: " + esc(S.fileName) : ""}</span>
      ${S.pages.length ? `<label>Page for ${esc(D.TRACKS.find(t => t.id === S.track).title)}</label><select id="page">${S.pages.map((p, i) => `<option value="${i}" ${i === S.pageIdx ? "selected" : ""}>Page ${i + 1}: ${esc(p.slice(0, 70))}…</option>`).join("")}</select>` : ""}
      <label>Syllabus text</label><textarea id="text" style="min-height:240px" placeholder="Upload a PDF above, or paste the syllabus here.">${esc(S.syllabus)}</textarea>
      <button class="btn primary" id="go" style="margin-top:14px">Continue to AI outline</button>`;
    $("#pdf").onchange = async e => {
      const f = e.target.files[0]; if (!f) return; $("#pdfMsg").textContent = "Reading…";
      try { S.pages = await readPdf(f); S.fileName = f.name; S.pageIdx = Math.max(0, S.pages.findIndex(p => new RegExp(D.TRACKS.find(t => t.id === S.track).title.split(" ")[0], "i").test(p))); S.syllabus = S.pages[S.pageIdx]; save(); render(); }
      catch (err) { $("#pdfMsg").textContent = "Couldn't read this PDF here (" + err.message + "). Paste the text instead."; }
    };
    if ($("#page")) $("#page").onchange = e => { S.pageIdx = +e.target.value; S.syllabus = S.pages[S.pageIdx]; save(); render(); };
    $("#text").oninput = e => { S.syllabus = e.target.value; save(); };
    $("#go").onclick = () => { if (!S.syllabus.trim()) { $("#pdfMsg").textContent = "Add the syllabus text first."; return; } S.outline = null; next(); };
  }
  function step2() {
    const course = D.TRACKS.find(t => t.id === S.track).title;
    if (!S.outline) {
      $("#body").innerHTML = `<h2>AI outline</h2><p class="muted">Drafts the modules and lessons for ${esc(course)}, each tagged to the skills it builds, plus the first lesson's 3-scene script, a 5-question quiz and a marking rubric. Lessons that are already live won't be re-taught.</p>
        <button class="btn primary" id="gen">Generate outline</button> <span id="genMsg" class="muted"></span>`;
      $("#gen").onclick = async () => {
        $("#genMsg").textContent = "Drafting…";
        try { const o = await generateOutline(); S.outline = o.modules; S.scenes = o.scenes; S.quiz = o.quiz; S.rubric = o.rubric; S.recorded = S.scenes.map(() => false); save(); render(); }
        catch (err) { $("#genMsg").textContent = err.message; }
      };
      return;
    }
    const skillChips = (sel, key) => sel.map(k => `<span class="pill" style="margin:2px">${esc(D.SKILLS[k])} <a href="#" data-rm="${key}.${k}" title="Remove" style="text-decoration:none">×</a></span>`).join("") +
      `<select data-addsk="${key}" style="width:auto;padding:3px 6px;font-size:.8rem;margin-left:4px"><option value="">+ skill</option>${Object.entries(D.SKILLS).filter(([k]) => !sel.includes(k)).map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join("")}</select>`;
    $("#body").innerHTML = `<div class="row between"><h2 style="margin:0">Outline: ${esc(course)}</h2><button class="btn small" id="regen">Regenerate</button></div>
      <div class="note warn" style="margin:10px 0">Every line is a draft. Review and edit before recording; AVRM should review all content before learners see it.</div>
      ${S.outline.map((m, mi) => `<div style="margin-top:12px"><input type="text" data-mod="${mi}" value="${esc(m.title)}" style="font-weight:700">
        ${m.lessons.map((l, li) => `<div class="row" style="margin:6px 0 0 16px"><span class="muted">${mi === 0 && li === 0 ? "★" : "•"}</span><input type="text" data-les="${mi}.${li}" value="${esc(l.title)}" style="flex:2">
          <div style="flex:1.4">${skillChips(l.skills, mi + "." + li)}</div></div>`).join("")}</div>`).join("")}
      <div class="divider"></div><h3>★ Lesson 1 script <small class="muted">(about 90 words a scene)</small></h3>
      ${S.scenes.map((s, i) => `<div class="q"><label>Scene ${i + 1} title</label><input type="text" data-st="${i}" value="${esc(s.title)}">
        <label>Slide points (one per line)</label><textarea data-sp="${i}" style="min-height:70px">${esc(s.points.join("\n"))}</textarea>
        <label>Script</label><textarea data-ss="${i}">${esc(s.script)}</textarea></div>`).join("")}
      <h3 style="margin-top:14px">Quiz</h3>
      ${S.quiz.map((q, i) => `<div class="q"><label>Q${i + 1} (${q.d})</label><input type="text" data-qq="${i}" value="${esc(q.q)}">
        ${q.o.map((o, j) => `<div class="row" style="margin-top:4px"><input type="radio" name="qa${i}" data-qa="${i}" value="${j}" ${q.a === j ? "checked" : ""} title="Correct answer"><input type="text" data-qo="${i}.${j}" value="${esc(o)}" style="flex:1"></div>`).join("")}</div>`).join("")}
      <h3 style="margin-top:14px">Rubric</h3><textarea id="rubric">${esc(S.rubric.join("\n"))}</textarea>
      <button class="btn primary" id="go" style="margin-top:14px">Continue to presenter</button>`;
    const body = $("#body");
    body.oninput = body.onchange = e => {
      const d = e.target.dataset;
      if (d.mod) S.outline[+d.mod].title = e.target.value;
      if (d.les) { const [m, l] = d.les.split("."); S.outline[m].lessons[l].title = e.target.value; }
      if (d.addsk && e.type === "change" && e.target.value) { const [m, l] = d.addsk.split("."); S.outline[m].lessons[l].skills.push(e.target.value); save(); render(); return; }
      if (d.st) S.scenes[+d.st].title = e.target.value;
      if (d.sp) S.scenes[+d.sp].points = e.target.value.split("\n").filter(Boolean);
      if (d.ss) { S.scenes[+d.ss].script = e.target.value; S.recorded[+d.ss] = false; }
      if (d.qq) S.quiz[+d.qq].q = e.target.value;
      if (d.qa) S.quiz[+d.qa].a = +e.target.value;
      if (d.qo) { const [q, o] = d.qo.split("."); S.quiz[q].o[o] = e.target.value; }
      if (e.target.id === "rubric") S.rubric = e.target.value.split("\n").filter(Boolean);
      save();
    };
    PP.$$("[data-rm]").forEach(a => a.onclick = e => { e.preventDefault(); const [m, l, k] = a.dataset.rm.split("."); const sk = S.outline[m].lessons[l].skills; sk.splice(sk.indexOf(k), 1); save(); render(); });
    $("#regen").onclick = () => { S.outline = null; save(); render(); };
    $("#go").onclick = next;
  }
  function step3() {
    $("#body").innerHTML = `<h2>Choose the presenter and voice</h2><p class="muted">The same presenters answer learners' doubts live, so a course has one consistent face.</p>
      <div class="presenter-pick">${Object.entries(D.PRESENTERS).map(([k, p]) => `<label><input type="radio" name="pr" value="${k}" ${S.presenter === k ? "checked" : ""} style="display:none">
        <div style="font-size:3rem">${p.face}</div><b>${p.name}</b><br><small class="muted">${p.voice === "female" ? "Warm, clear" : "Calm, steady"} voice</small><br>
        <button type="button" class="btn small" data-hear="${k}" style="margin-top:8px">▶ Hear a sample</button></label>`).join("")}</div>
      <button class="btn primary" id="go" style="margin-top:14px">Continue to generate</button>`;
    PP.$$("input[name=pr]").forEach(r => r.onchange = () => { S.presenter = r.value; save(); });
    PP.$$("[data-hear]").forEach(b => b.onclick = e => { e.preventDefault(); speak(`Hello, I'm ${D.PRESENTERS[b.dataset.hear].name}. ${S.scenes[0]?.script.split(".")[0] || "Welcome to the course"}.`); });
    $("#go").onclick = next;
  }
  function speak(t) { if ("speechSynthesis" in window) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "en-IN"; speechSynthesis.speak(u); } }
  function step4() {
    const P = D.PRESENTERS[S.presenter];
    $("#body").innerHTML = `<h2>Generate the video</h2><p class="muted">${esc(P.name)} speaks each scene word for word over its slide. About a minute and 1 avatar credit per scene. Editing a scene later re-records only that scene.</p>
      ${S.scenes.map((s, i) => `<div class="row between q"><div><b>Scene ${i + 1}: ${esc(s.title)}</b><br><small class="muted">${s.script.split(/\s+/).length} words</small>
        <div class="bar green" style="width:220px;margin-top:6px"><span id="pb${i}" style="width:${S.recorded[i] ? 100 : 0}%"></span></div></div>
        <div class="row"><button class="btn small" data-prev="${i}">▶ Preview</button><button class="btn small ${S.recorded[i] ? "" : "primary"}" data-rec="${i}">${S.recorded[i] ? "Re-record" : "Record"}</button></div></div>`).join("")}
      <div class="row" style="margin-top:14px"><button class="btn" id="all">Record all</button><button class="btn primary" id="go" ${S.recorded.every(Boolean) ? "" : "disabled"}>Continue to publish</button></div>
      <p class="muted" style="font-size:.85rem;margin-top:8px">This build records the scene as slide + voice. Connect the avatar video service to render presenter video.</p>`;
    const rec = i => new Promise(res => { let p = 0; const bar = $("#pb" + i); const t = setInterval(() => { p += 10; if (bar) bar.style.width = p + "%"; if (p >= 100) { clearInterval(t); S.recorded[i] = true; save(); res(); } }, 150); });
    PP.$$("[data-rec]").forEach(b => b.onclick = async () => { b.disabled = true; await rec(+b.dataset.rec); render(); });
    PP.$$("[data-prev]").forEach(b => b.onclick = () => speak(S.scenes[+b.dataset.prev].script));
    $("#all").onclick = async () => { for (let i = 0; i < S.scenes.length; i++) if (!S.recorded[i]) await rec(i); render(); };
    $("#go").onclick = next;
  }
  function step5() {
    const track = D.TRACKS.find(t => t.id === S.track), first = S.outline[0].lessons[0];
    if (S.published) {
      $("#body").innerHTML = `<h2>Published ✓</h2><p><b>${esc(first.title)}</b> is live in the ${esc(track.title)} track.</p>
        <p class="muted">${S.published.addedTo} learner plan${S.published.addedTo === 1 ? "" : "s"} on a matching path got this lesson in week 3, with the reason shown.</p>
        <div class="row"><a class="btn primary" href="lesson.html?id=${S.published.lessonId}">Open lesson</a><a class="btn" href="catalogue.html">See it in the catalogue</a></div>`;
      return;
    }
    $("#body").innerHTML = `<h2>Preview and publish</h2>
      <div class="grid two"><div><div class="eyebrow">${esc(track.title)}</div><h3>${esc(first.title)}</h3>
        <p class="muted">Presented by ${esc(D.PRESENTERS[S.presenter].name)} · ${S.scenes.length} scenes · 5-question check-in · skills: ${first.skills.map(k => esc(D.SKILLS[k])).join(", ")}</p>
        ${S.scenes.map((s, i) => `<p><b>${i + 1}. ${esc(s.title)}</b><br><small>${esc(s.script)}</small></p>`).join("")}</div>
        <div><h3>Course outline</h3>${S.outline.map(m => `<b>${esc(m.title)}</b><ul>${m.lessons.map(l => `<li>${esc(l.title)}</li>`).join("")}</ul>`).join("")}</div></div>
      <label class="check"><input type="checkbox" id="reviewed"> I have reviewed this lesson's script, quiz and rubric.</label>
      <button class="btn primary lg" id="pub" style="margin-top:12px">Publish</button> <span id="pubMsg" class="error"></span>`;
    $("#pub").onclick = () => {
      if (!$("#reviewed").checked) { $("#pubMsg").textContent = "Please confirm you've reviewed the content."; return; }
      const cat = PP.studioCatalogue();
      const lessonId = "s_" + S.track + "_" + Date.now().toString(36);
      const ex = S.scenes[2]?.script || S.scenes[0].script;
      cat.lessons[lessonId] = { title: first.title, track: S.track, skills: first.skills, presenter: S.presenter,
        summary: S.scenes.map(s => s.title).join(" · "), takeaway: S.scenes[S.scenes.length - 1].points[0] || first.title, example: ex,
        scenes: S.scenes, quiz: S.quiz, rubric: S.rubric, by: u.name, at: new Date().toISOString() };
      const drafts = {};
      const modules = S.outline.map((m, mi) => ({ title: m.title, lessons: m.lessons.map((l, li) => { if (mi === 0 && li === 0) return lessonId; const k = "d" + mi + "_" + li; drafts[k] = l.title; return k; }) }));
      modules.forEach(m => m.drafts = drafts);
      cat.tracks[S.track] = { modules, publishedAt: new Date().toISOString() };
      PP.saveStudioCatalogue(cat);
      // Add to the plans of learners whose path leads to this track.
      const all = PP.allUsers(); let n = 0;
      Object.values(all).forEach(l => {
        if (l.role !== "learner" || !l.chosenPath || !l.plan.length) return;
        const path = D.PATHS.find(p => p.id === l.chosenPath);
        if (!path || path.domain !== track.domain) return;
        if (PP.appendToWeek(l, lessonId, `New ${track.title} lesson published, and it builds skills your path needs.`, 3)) {
          PP.logChange(l, `Added: ${first.title} (${track.title}).`, `A new lesson was published that builds ${first.skills.map(k => D.SKILLS[k]).join(", ")}.`);
          n++; PP.saveUser(l);
        }
      });
      S.published = { lessonId, addedTo: n, at: new Date().toISOString() }; save(); render();
    };
  }
  render();
})();
