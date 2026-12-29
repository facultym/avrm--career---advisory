/* ProvenPath — The Wellspring, the study service, taught by asking. A student asks a question or picks a job; each topic opens with
   questions that lead to the idea (js/socratic-data.js), then shows the explanation with something to read, watch and hear
   (js/help-data.js). Everything is looked up, not generated. The explanation is always one press away for a student who wants it now.
   Views: #role-<id>, #topic-<id>, otherwise the start page. */
(function () {
  const D = PP.D, H = window.PP_HELP, SOC = window.PP_SOCRATIC, esc = PP.esc, $ = PP.$, app = $("#app");
  const EMAIL = "handhold@provenpath.co.in";
  const { nameOf, done, setDone } = PP.spring;
  const roleOf = id => D.PATHS.find(p => p.id === id);
  const areaOf = r => D.DOMAINS.find(d => d.id === r.domain);
  const rolesWith = id => D.PATHS.filter(p => (H.ROLES[p.id] || []).includes(id));
  let area = D.DOMAINS[0].id, show = "all";

  // ---------- access: any signed-in ProvenPath account opens everything. A visitor sees every guide and can take its first topic. ----------
  const TASTE = new Set(Object.values(H.ROLES).map(ids => ids[0]));
  // PP_CONFIG.wellspring.access: "account" = any ProvenPath account; "plan" = a paid plan (js/config.js).
  const needsPlan = () => (window.PP_CONFIG.wellspring || {}).access === "plan" && !!PP.billing;
  const allowed = u => !!u && (u.role !== "learner" || !needsPlan() || PP.billing.access(u).paid);
  const canOpen = (id, role) => allowed(PP.currentUser()) || (role ? H.ROLES[role.id][0] === id : TASTE.has(id));
  const signUp = (hash, mode) => `login.html?mode=${mode}&next=${encodeURIComponent("wellspring.html" + hash)}`;
  const gate = (id, hash) => `<p class="hd-ask-q"><small>This topic begins by asking</small>${esc(SOC[id].steps[0].q)}</p>
      ${PP.currentUser() ? `<p>The Wellspring is part of the paid ProvenPath plan. You pay for the guidance; the outside material belongs to its owners.</p><div class="hd-foot"><a class="btn primary" href="pricing.html">See the plans</a></div>` : needsPlan() ? `<p>The Wellspring is part of the paid ProvenPath plan. Create your account first, then choose a plan.</p><div class="hd-foot"><a class="btn primary" href="${esc(signUp(hash, "signup"))}">Create an account</a><a class="btn" href="${esc(signUp(hash, "signin"))}">Sign in</a></div>` : `<p>Your ProvenPath account opens The Wellspring. It is free, and it keeps your progress beside your plan.</p>
      <div class="hd-foot"><a class="btn primary" href="${esc(signUp(hash, "signup"))}">Create a free account</a><a class="btn" href="${esc(signUp(hash, "signin"))}">Sign in</a></div>`}`;

  // ---------- pieces ----------
  const mail = (subject, body) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  // Outside material is only ever linked. It opens on its owner's site, never inside this page (docs/WELLSPRING.md).
  const audioUrl = a => a.url || `https://podcasts.apple.com/in/podcast/id${a.show}${a.episode ? "?i=" + a.episode : ""}`;
  function material(id) {
    const t = H.TOPICS[id];
    const rows = [
      ["read", "Read", t.read.title, t.read.source, t.read.url, "Open"],
      ["watch", "Watch", t.watch.title, "YouTube", `https://www.youtube.com/watch?v=${t.watch.id}`, "Open YouTube"],
      ["listen", "Listen", t.listen.title, `${t.listen.source} · ${t.listen.episode || t.listen.url ? "podcast episode" : "podcast series: pick any episode"}`, audioUrl(t.listen), t.listen.url ? "Open" : "Open Apple Podcasts"]
    ].filter(r => show === "all" || show === r[0]);
    return `<div class="hd-res">${rows.map(([kind, label, title, source, url, open]) => {
      const price = t[kind].paid ? "Paid" : "Free";
      return `<div><div class="hd-line"><b>${label}</b><span>${esc(title)}<small>${esc(source)} · ${price}</small></span><span class="hd-links"><a class="btn small" href="${esc(url)}" target="_blank" rel="noopener" aria-label="${open}: ${esc(title)}">${open}</a></span></div></div>`;
    }).join("")}</div>`;
  }
  // ---------- the guiding questions ----------
  // One conversation per topic, plus one ("ask") for the question box. Kept in memory only: what a student writes is not saved or sent.
  const talks = {};
  function talk(key, id, fresh) {
    if (!talks[key] || fresh) talks[key] = { id, at: 0, tried: SOC[id].steps.map(() => []), text: "", compared: false, ticks: [], open: key !== "ask" && !!done()[id],
      order: SOC[id].steps.map(s => s.options.map((o, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1])) };
    return talks[key];
  }
  const you = t => `<div class="hd-q"><span class="sr-only">You: </span>${esc(t)}</div>`;
  // Where the student is in the topic. The question box has no steps: it answers one question.
  const STEPS = ["Think", "Understand", "Go deeper", "Next topic"];
  const stepsBar = at => `<ol class="hd-steps" aria-label="Steps in this topic">${STEPS.map((s, i) => `<li${i === at ? ' aria-current="step"' : i < at ? ' class="past"' : ""}>${s}</li>`).join("")}</ol>`;
  const nextOf = (id, role) => { const ids = H.ROLES[role.id], i = ids.indexOf(id); return [...ids.slice(i + 1), ...ids.slice(0, i)].find(x => !done()[x]); };
  function questions(key) {
    const k = talks[key], { steps, look } = SOC[k.id], n = steps.length;
    let out = key === "ask" ? `<p>This is part of <b>${esc(nameOf(k.id))}</b>. Let us work towards the answer together.</p>` : stepsBar(0);
    steps.slice(0, k.at + 1).forEach((s, i) => {
      const tried = k.tried[i], solved = i < k.at, last = tried[tried.length - 1];
      out += `<div class="hd-step"><p class="hd-ask-q" id="${key}-q${i}" tabindex="-1"><small>Question ${i + 1} of ${n + 1}</small>${esc(s.q)}</p>`;
      if (solved) out += you(s.options.find(o => o.best).text) + `<div class="hd-reply good" id="${key}-r${i}" tabindex="-1">${esc(s.options.find(o => o.best).reply)}</div>`;
      else {
        out += `<div class="hd-options" role="group" aria-labelledby="${key}-q${i}">${k.order[i].map(o => `<button type="button" data-pick="${o}" data-key="${key}"${tried.includes(o) ? " disabled" : ""}>${esc(s.options[o].text)}</button>`).join("")}</div>`;
        if (last !== undefined) out += `<div class="hd-reply" id="${key}-r${i}" tabindex="-1"><small>You chose: ${esc(s.options[last].text)}</small>${esc(s.options[last].reply)} <b>Think again.</b></div>`;
      }
      out += "</div>";
    });
    if (k.at >= n) {
      out += `<div class="hd-step"><label class="hd-ask-q" for="${key}-text" id="${key}-q${n}" tabindex="-1"><small>Question ${n + 1} of ${n + 1}, in your own words</small>${esc(H.TOPICS[k.id].ask)}</label>
        <textarea id="${key}-text" data-text="${key}" rows="4" maxlength="2000" aria-describedby="${key}-note">${esc(k.text)}</textarea>
        <p class="hd-note" id="${key}-note">Your answer stays on this page. It is not saved or sent.</p>`;
      if (k.compared) out += `<div class="hd-reply" id="${key}-r${n}" tabindex="-1"><b>Look at your answer again. Which of these did it cover?</b>
          <div class="hd-look">${look.map((l, i) => `<label><input type="checkbox" data-tick="${i}" data-key="${key}"${k.ticks.includes(i) ? " checked" : ""}><span>${esc(l)}</span></label>`).join("")}</div>
          <p data-verdict="${key}" aria-live="polite">${verdict(k)}</p></div>
        <button class="btn primary" type="button" data-reveal="${key}">See the explanation</button>`;
      else out += `<button class="btn primary" type="button" data-compare="${key}">Check my answer</button><p class="hd-need" data-need="${key}" role="status"></p>`;
      out += "</div>";
    }
    return out + (k.compared ? "" : `<button class="hd-skip" type="button" data-reveal="${key}">${key === "ask" ? "Just tell me the answer" : "Skip the questions and read the explanation"}</button>`);
  }
  const verdict = k => { const n = SOC[k.id].look.length, c = k.ticks.length; return c === n ? "You covered it all. You reached this yourself." : c ? "What would you add for the rest? Improve your answer above, then tick again." : "Tick what you covered. If something is missing, how would you say it? Add it to your answer above."; };
  // A learner whose plan has a lesson on this topic goes to that lesson; anyone else sees the course that teaches it.
  function lessonLink(id) {
    const u = PP.currentUser(), has = p => { const l = PP.getLesson(p.id); return l && (l.skills || []).includes(id); };
    const p = u && u.role === "learner" && u.plan && (u.plan.find(x => has(x) && !(u.done || {})[x.id]) || u.plan.find(has));
    return p ? `<a href="lesson.html?id=${esc(p.id)}">Lesson in your plan: ${esc(PP.getLesson(p.id).title)}</a>` : "";
  }
  // The rest of ProvenPath, from the end of a job's guide.
  function onward(r) {
    const u = PP.currentUser(), a = areaOf(r), learner = u && u.role === "learner", mine = learner && u.chosenPath === r.id;
    const go = learner && u.chosenPath
      ? [["dashboard.html", "Your plan", mine ? "Lessons and quizzes for this job" : `Built for ${(roleOf(u.chosenPath) || r).title}`], ["jobs.html", "Your jobs", "Practise applying, and close skill gaps"], ...(mine ? [] : [["fit-report.html?choose=1", "Your fit report", "See how this job suits you"]])]
      : [["assessment.html", "Free assessment", "See whether this job suits you"], ["courses.html", "Courses", "Short lessons with quizzes"], [`career-${a.id}.html#jobs-${r.id}`, "Sample jobs", `What ${r.title} jobs ask for`]];
    return `<section class="hd-onward"><h2>Take it further with ProvenPath</h2><div class="hd-roles">${go.map(([h, t, d]) => `<a class="hd-go" href="${esc(h)}"><b>${esc(t)}</b><span>${esc(d)}</span></a>`).join("")}</div>
      ${u ? "" : `<p class="hd-note">What you have marked is kept on this device, and moves into your account when you <a href="${esc(signUp("#role-" + r.id, "signup"))}">create one</a>.</p>`}</section>`;
  }
  function explanation(id, role) {
    const t = H.TOPICS[id], course = D.SKILLS[id] && PP.courseForSkill(id), ok = done()[id], k = talks[id];
    const next = ok && role && nextOf(id, role), wrote = k.text.trim();
    return `${stepsBar(ok ? 3 : 1)}<div id="${id}-idea" tabindex="-1"><h3>Understand</h3><p>${esc(t.idea)}</p></div>
      ${wrote ? `<div class="hd-mine"><small>What you wrote</small><p>${esc(wrote)}</p><p><b>What did you already have, and what is new to you here?</b></p></div>` : ""}
      <dl class="hd-terms">${t.terms.map(([w, m]) => `<div><dt>${esc(w)}</dt><dd>${esc(m)}</dd></div>`).join("")}</dl>
      <h3>Go deeper</h3><p>These open on their owners' sites. Choose one to begin with. As you go through it, look for an example of <b>${esc(t.terms[0][0])}</b>, and one thing the explanation above leaves out.</p>
      ${filters()}<div data-material="${id}">${material(id)}</div>
      <h3 id="${id}-next" tabindex="-1">Next topic</h3>
      <p>${!ok ? "Can you explain this topic to a friend without looking? If yes, mark it and move on. If not, work through the questions again."
        : next ? `Well done. The next step in your ${esc(role.title)} guide is <b>${esc(nameOf(next))}</b>.`
        : role ? `Well done. You have worked through every topic for ${esc(role.title)}.` : "Well done. Choose a job below to follow its full guide."}</p>
      <div class="hd-foot">${next ? `<button class="btn primary" type="button" data-next="${next}">Start ${esc(nameOf(next))}</button>` : ""}<button class="btn ${ok ? "" : "primary"}" type="button" data-done="${id}" aria-pressed="${!!ok}">${ok ? "Marked as understood. Undo" : "I understand this"}</button>
        <button class="btn" type="button" data-again="${id}">Work through the questions</button>
        <a class="btn" data-mentor href="${esc(mail("Help with " + nameOf(id), `Topic: ${nameOf(id)}${role ? "\nJob: " + role.title : ""}\n${wrote ? `\nThe question: ${t.ask}\nMy answer so far: ${wrote}\n` : ""}\nMy question:\n`))}">Ask a mentor</a>
        ${lessonLink(id) || (course ? `<a href="courses.html#${esc(course.id)}">ProvenPath course: ${esc(course.title)}</a>` : "")}</div>`;
  }
  const roleNow = () => { const m = /^#role-(\w+)$/.exec(location.hash); return m && roleOf(m[1]); };
  function talkHtml(key) {
    const k = talks[key];
    return k.open ? (key === "ask" ? k.facts : explanation(k.id, roleNow())) : questions(key);
  }
  function redraw(key, focus) {
    const box = app.querySelector(`[data-talk="${key}"]`); if (!box) return;
    box.innerHTML = talkHtml(key);
    const f = document.getElementById(focus);
    if (f) { f.focus({ preventScroll: true }); f.scrollIntoView({ block: "nearest" }); }
  }
  function topicBody(id, role) {
    if (!canOpen(id, role)) return `<div class="hd-body">${gate(id, location.hash)}</div>`;
    talk(id, id);
    return `<div class="hd-body" data-talk="${id}">${talkHtml(id)}</div>`;
  }
  const contact = `<section class="section alt"><div class="wrap" style="max-width:760px"><h2>Still stuck?</h2>
      <p>Write to our mentors and say which job and topic you are working on.</p>
      <div class="row"><a class="btn primary" href="${esc(mail("The Wellspring: my question", "The job I am preparing for:\n\nMy question:\n"))}">Email a mentor</a><span>${EMAIL}</span></div>
      <p class="hd-note" style="margin-top:20px">The questions, explanations and choice of material are ProvenPath's own work. The articles, videos and podcasts belong to their owners and open on their own sites. They are free there unless marked "Paid", and some may ask you to sign up. ProvenPath is not connected with them and does not charge for them.</p></div></section>`;

  // ---------- asking a question ----------
  const STOP = new Set("a an and are as at be between by can do does explain for from give have how i in is it me mean meaning my need of on or tell that the this to use used want what when which who why with you about learn understand help difference job role know should".split(" "));
  const norm = s => ` ${String(s).toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim()} `;
  const words = s => norm(s).trim().split(" ").filter(w => w && !STOP.has(w));
  const stem = w => w.length > 4 ? w.replace(/(ation|ies|ing|es|ed|s|y|e)$/, "") : w;
  const overlap = (q, text) => { const t = new Set(words(text).map(stem)); return q.filter(w => t.has(stem(w))).length; };
  // How well a name matches the question: the whole name inside the question counts most, then shared words.
  function score(q, qn, name) {
    const nm = norm(name), len = words(name).length || 1, hit = overlap(q, name);
    return (qn.includes(nm) ? 6 + len : 0) + (hit ? 4 * hit / len + 3 * hit / q.length : 0);
  }
  const short = title => [title, ...[...title.matchAll(/\(([^)]+)\)/g)].map(m => m[1]), title.replace(/\([^)]*\)/g, "")];
  function find(question) {
    const q = words(question), qn = norm(question);
    if (!q.length) return { terms: [], topics: [], roles: [] };
    const best = (list, min, n) => { const l = list.filter(x => x.s >= min).sort((a, b) => b.s - a.s); return l.filter(x => x.s >= l[0].s * .6).slice(0, n); };
    const terms = best(Object.entries(H.TOPICS).flatMap(([id, t]) => t.terms.map(([w, m]) => ({ id, w, m, s: score(q, qn, w) }))), 4.5, 3);
    const roles = best(D.PATHS.map(r => ({ r, s: Math.max(...short(r.title).flatMap(t => [t, ...t.split("/")]).filter(t => words(t).length).map(t => score(q, qn, t))) })), 4.5, 3);
    const topics = best(Object.entries(H.TOPICS).map(([id, t]) => ({ id, s: ((H.ALSO[id] || []).some(p => qn.includes(norm(p))) ? 12 : 0) + score(q, qn, nameOf(id)) + 1.2 * overlap(q, t.idea + " " + t.terms.flat().join(" ")) / Math.sqrt(q.length) })), 2.4, 3);
    return { terms: terms.filter((t, i) => terms.findIndex(x => x.w === t.w) === i), topics, roles };
  }
  function answer(question) {
    const { terms, topics, roles } = find(question);
    const seen = new Set(terms.map(t => t.id)), more = topics.filter(t => !seen.has(t.id));
    const strong = roles.length && (!terms.length || roles[0].s > terms[0].s);
    const link = (href, title, small) => `<a class="hd-role" href="${href}">${esc(title)}<small>${small}</small></a>`;
    const jobs = roles.length ? `<p><b>${roles.length === 1 ? "This job has" : "These jobs have"} a study guide:</b></p><div class="hd-roles" style="margin-bottom:14px">${roles.map(({ r }) => link("#role-" + r.id, r.title, `${H.ROLES[r.id].length} topics`)).join("")}</div>` : "";
    const facts = terms.map(t => `<p><b>${esc(t.w)}:</b> ${esc(t.m)}</p>`).join("") || (!strong && more.length ? `<p>${esc(H.TOPICS[more[0].id].idea)}</p>` : "");
    const ids = [...new Set([...seen, ...more.map(t => t.id)])].slice(0, 3);
    const lib = ids.length ? `<p><b>Read, watch or listen:</b></p><div class="hd-roles">${ids.map(id => link("#topic-" + id, nameOf(id), "Open")).join("")}</div>` : "";
    const none = !jobs && !facts && !lib, lead = !strong && ids[0];
    PP.track && PP.track("wellspring_search", { found: !none });
    const intro = you(question);
    if (none) return `${intro}<div class="hd-a"><p>I don't have an answer for that yet. Try one or two key words, such as "break-even" or "brand manager", or send your question to a mentor.</p><p><a class="btn small primary" href="${esc(mail("The Wellspring: my question", question))}">Email this question</a> <span class="hd-note">${EMAIL}</span></p></div>`;
    if (!allowed(PP.currentUser()) && strong) return `${intro}<div class="hd-a">${jobs}</div>`;
    if (lead && !canOpen(lead)) return `${intro}<div class="hd-a"><p>This is part of <b>${esc(nameOf(lead))}</b>.</p>${gate(lead, "#topic-" + lead)}</div>`;
    // A job name gets its study guide. A term or topic gets a question back first, unless the student has already worked through it.
    if (!lead || done()[lead] || (talks[lead] && talks[lead].open)) return `${intro}<div class="hd-a">${(strong ? jobs + facts : facts + jobs) + lib}</div>`;
    talk("ask", lead, true).facts = `<div id="ask-idea" tabindex="-1">${facts + jobs + lib}</div>`;
    return `${intro}<div class="hd-a"><div data-talk="ask">${talkHtml("ask")}</div></div>`;
  }

  // ---------- views ----------
  function home() {
    const u = PP.currentUser(), mine = u && u.chosenPath && roleOf(u.chosenPath);
    app.innerHTML = `
    <section class="hero hd-hero crew-stand"><div class="wrap"><div>
      <div class="eyebrow" style="color:var(--gold-light)">A ProvenPath service</div>
      <div class="hd-name"><svg class="hd-spring" viewBox="0 0 64 64" aria-hidden="true"><path class="drop" d="M32 4c7 9 11 14 11 20a11 11 0 0 1-22 0c0-6 4-11 11-20z"/><ellipse cx="32" cy="48" rx="9" ry="3"/><ellipse class="r2" cx="32" cy="48" rx="19" ry="7"/><ellipse class="r3" cx="32" cy="48" rx="30" ry="12"/></svg><h1>The Wellspring</h1></div>
      <p class="lead">Guided learning for the job you want. Pick a job or ask about a topic. We lead you one step at a time, with questions first, so that you reach the idea yourself and remember it. ${allowed(u) ? "" : `It comes with ${needsPlan() ? "the ProvenPath plan" : "your free ProvenPath account"}, and you can try the first topic of any guide now.`} <a href="about-wellspring.html" style="color:var(--gold-light)">What is The Wellspring?</a></p>
      <form class="hd-ask" id="ask"><input type="text" id="question" autocomplete="off" maxlength="200" aria-label="Your question" placeholder="What is ROAS?"><button class="btn accent" type="submit">Ask</button></form>
      <div class="hd-try">Try ${["What is a beat plan?", "How do I value a company?", "Brand Manager"].map(q => `<button type="button" data-try="${esc(q)}">${esc(q)}</button>`).join("")}</div></div>
      <figure class="crew"><img src="assets/students/library.jpg?v=202612261700" alt="Four students in blazers studying around a laptop in a library" width="960" height="640" loading="lazy"></figure>
    </div></section>
    <div class="wrap hd-answer hidden" id="answer" aria-live="polite"></div>
    <section class="section" style="padding-top:36px"><div class="wrap">
      ${mine ? `<a class="hd-role" style="margin-bottom:28px;border-color:var(--accent)" href="#role-${mine.id}"><span>Your target job: ${esc(mine.title)}</span><small>Open study guide</small></a>` : ""}
      <h2>Choose the job you want</h2>
      <p class="muted">Every job has a guided path through its topics. In each one you think it through, understand it, go deeper with free material from outside experts, and move on to the next.</p>
      <div class="hd-areas" role="group" aria-label="Career areas">${D.DOMAINS.map(d => `<button type="button" data-area="${d.id}" aria-pressed="${d.id === area}">${esc(d.title)}</button>`).join("")}</div>
      ${D.DOMAINS.map(d => `<div class="hd-area" data-list="${d.id}"${d.id === area ? "" : " hidden"}><h3 class="sr-only">${esc(d.title)}</h3><div class="hd-roles">${D.PATHS.filter(p => p.domain === d.id).map(p => `<a class="hd-role" href="#role-${p.id}">${esc(p.title)}<small>${H.ROLES[p.id].length} topics</small></a>`).join("")}</div></div>`).join("")}
    </div></section>${contact}`;
    $("#ask").addEventListener("submit", e => { e.preventDefault(); ask($("#question").value); });
  }
  function ask(q) {
    q = q.trim(); if (!q) return;
    const box = $("#answer"); $("#question").value = q;
    box.innerHTML = answer(q); box.classList.remove("hidden");
    box.scrollIntoView({ block: "nearest" });
  }
  const filters = () => `<div class="hd-show" role="group" aria-label="Kind of material">${[["all", "All"], ["read", "Read"], ["watch", "Watch"], ["listen", "Listen"]].map(([k, l]) => `<button type="button" data-show="${k}" aria-pressed="${k === show}">${l}</button>`).join("")}</div>`;
  const progress = r => { const ids = H.ROLES[r.id], n = ids.filter(i => done()[i]).length; return `<b>${n} of ${ids.length} topics understood</b><div class="bar green" style="margin-top:8px"><span style="width:${n / ids.length * 100}%"></span></div>`; };
  function roleView(r) {
    const a = areaOf(r), ids = H.ROLES[r.id], d = done(), first = ids.find(i => !d[i]);
    area = r.domain;
    app.innerHTML = `<div class="wrap"><a class="hd-back" href="#start">← All jobs</a>
      <div class="hd-top"><div><small class="muted">${esc(a.title)}</small><h1>${esc(r.title)}</h1><p>${esc(r.blurb)} <a href="career-${a.id}.html#jobs-${r.id}">See a sample job</a></p></div><div id="progress">${progress(r)}</div></div>
      ${ids.map((id, i) => `<details class="hd-topic${d[id] ? " done" : ""}" data-topic="${id}"${id === first ? " open" : ""}><summary><span class="hd-n">${d[id] ? "✓" : i + 1}</span>${esc(nameOf(id))}${canOpen(id, r) ? "" : `<small class="hd-lock">${needsPlan() ? "With a plan" : "With your account"}</small>`}</summary>${topicBody(id, r)}</details>`).join("")}
      ${onward(r)}
    </div>${contact}`;
  }
  function topicView(id) {
    app.innerHTML = `<div class="wrap"><a class="hd-back" href="#start">← The Wellspring</a><h1>${esc(nameOf(id))}</h1>
      <div class="hd-topic" style="padding-top:18px">${topicBody(id)}</div>
      <h2 style="margin-top:28px">Jobs that need this</h2><div class="hd-roles">${rolesWith(id).length === D.PATHS.length ? `<p>Every job on ProvenPath.</p>` : rolesWith(id).map(p => `<a class="hd-role" href="#role-${p.id}">${esc(p.title)}</a>`).join("")}</div></div>${contact}`;
  }
  function route() {
    const [, kind, id] = /^#(role|topic)-(\w+)$/.exec(location.hash) || [];
    const r = kind === "role" && H.ROLES[id] && roleOf(id), t = kind === "topic" && Object.prototype.hasOwnProperty.call(H.TOPICS, id);
    if (r) roleView(r); else if (t) topicView(id); else home();
    document.title = `${r ? r.title + " Study Guide" : t ? nameOf(id) : `The Wellspring: Free Study Guides for MBA Jobs`} · ProvenPath`;
  }

  // ---------- clicks ----------
  app.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const { area: ar, show: sh, done: dn, pick, key, compare, reveal, again, next } = b.dataset;
    if (b.dataset.try) ask(b.dataset.try);
    else if (pick) {
      const k = talks[key], i = k.at;
      if (SOC[k.id].steps[i].options[pick].best) k.at++; else k.tried[i].push(+pick);
      redraw(key, `${key}-r${i}`);
    } else if (compare) {
      const k = talks[compare];
      if (k.text.trim().length < 15) { app.querySelector(`[data-need="${compare}"]`).textContent = "Write a line or two first. A rough answer is fine."; document.getElementById(compare + "-text").focus(); return; }
      k.compared = true; redraw(compare, `${compare}-r${SOC[k.id].steps.length}`);
    } else if (reveal) { talks[reveal].open = true; redraw(reveal, reveal + "-idea"); }
    else if (next) {
      const from = b.closest("details"), to = app.querySelector(`details[data-topic="${next}"]`);
      from.open = false; to.open = true; to.querySelector("summary").focus({ preventScroll: true }); to.scrollIntoView({ block: "start" });
    } else if (again) { talk(again, again, true).open = false; redraw(again, again + "-q0"); }
    else if (ar) {
      area = ar;
      app.querySelectorAll("[data-area]").forEach(x => x.setAttribute("aria-pressed", x.dataset.area === ar));
      app.querySelectorAll("[data-list]").forEach(x => { x.hidden = x.dataset.list !== ar; });
    } else if (sh) {
      show = sh;
      app.querySelectorAll("[data-show]").forEach(x => x.setAttribute("aria-pressed", x.dataset.show === sh));
      app.querySelectorAll("[data-material]").forEach(x => { x.innerHTML = material(x.dataset.material); });
    } else if (dn) {
      const on = !done()[dn]; setDone(dn, on);
      const box = b.closest("details"), role = (/^#role-(\w+)$/.exec(location.hash) || [])[1];
      if (box) { box.classList.toggle("done", on); box.querySelector(".hd-n").textContent = on ? "✓" : H.ROLES[role].indexOf(dn) + 1; $("#progress").innerHTML = progress(roleOf(role)); }
      redraw(dn, dn + "-next");
    }
  });
  app.addEventListener("input", e => {
    const { text, tick, key } = e.target.dataset;
    if (text) talks[text].text = e.target.value;
    else if (tick) {
      const k = talks[key], i = +tick;
      k.ticks = e.target.checked ? [...k.ticks, i] : k.ticks.filter(x => x !== i);
      app.querySelector(`[data-verdict="${key}"]`).textContent = verdict(k);
    }
  });
  window.addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });
  PP.renderChrome("wellspring");
  route();
})();
