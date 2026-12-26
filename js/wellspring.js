/* ProvenPath — The Wellspring, the study service. A student asks a question or picks a job, and gets the topics that job needs with
   something to read, watch and hear for each. The library is js/help-data.js; answers are looked up in it, not generated.
   Views: #role-<id>, #topic-<id>, otherwise the start page. */
(function () {
  const D = PP.D, H = window.PP_HELP, esc = PP.esc, $ = PP.$, app = $("#app");
  const EMAIL = "handhold@provenpath.co.in";
  // Players from other sites are blocked inside a preview frame, so only links are offered there.
  const FRAMED = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  const nameOf = id => H.TOPICS[id].name || D.SKILLS[id];
  const roleOf = id => D.PATHS.find(p => p.id === id);
  const areaOf = r => D.DOMAINS.find(d => d.id === r.domain);
  const rolesWith = id => D.PATHS.filter(p => (H.ROLES[p.id] || []).includes(id));
  let area = D.DOMAINS[0].id, show = "all";

  // ---------- what the student has marked as understood ----------
  const KEY = "pp.help.done";
  const done = () => { const u = PP.currentUser(); return (u ? u.helpDone : PP.read(KEY, {})) || {}; };
  function setDone(id, on) {
    const d = { ...done() }, u = PP.currentUser();
    if (on) d[id] = 1; else delete d[id];
    if (u) { u.helpDone = d; PP.saveUser(u); } else PP.write(KEY, d);
  }

  // ---------- pieces ----------
  const mail = (subject, body) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const audioUrl = (a, embed) => a.url || `https://${embed ? "embed." : ""}podcasts.apple.com/in/podcast/id${a.show}${a.episode ? "?i=" + a.episode : ""}`;
  function material(id) {
    const t = H.TOPICS[id];
    const rows = [
      ["read", "Read", t.read.title, t.read.source, t.read.url, "Open"],
      ["watch", "Watch", t.watch.title, "YouTube", `https://www.youtube.com/watch?v=${t.watch.id}`, "Open YouTube"],
      ["listen", "Listen", t.listen.title, `${t.listen.source} · ${t.listen.episode || t.listen.url ? "podcast episode" : "podcast series: pick any episode"}`, audioUrl(t.listen), t.listen.url ? "Open" : "Open Apple Podcasts"]
    ].filter(r => show === "all" || show === r[0]);
    return `<div class="hd-res">${rows.map(([kind, label, title, source, url, open]) => {
      const plays = !FRAMED && (kind === "watch" || (kind === "listen" && t.listen.show));
      return `<div><div class="hd-line"><b>${label}</b><span>${esc(title)}<small>${esc(source)}</small></span><span class="hd-links">${plays ? `<button class="btn small primary" type="button" data-play="${kind}" data-id="${id}" aria-label="Play here: ${esc(title)}">Play here</button>` : ""}<a class="btn small" href="${esc(url)}" target="_blank" rel="noopener" aria-label="${open}: ${esc(title)}">${open}</a></span></div></div>`;
    }).join("")}</div>`;
  }
  function topicBody(id, role) {
    const t = H.TOPICS[id], course = D.SKILLS[id] && PP.courseForSkill(id), ok = done()[id];
    return `<div class="hd-body"><p>${esc(t.idea)}</p>
      <dl class="hd-terms">${t.terms.map(([w, m]) => `<div><dt>${esc(w)}</dt><dd>${esc(m)}</dd></div>`).join("")}</dl>
      <div data-material="${id}">${material(id)}</div>
      <div class="hd-test"><b>Test yourself.</b> ${esc(t.ask)}</div>
      <div class="hd-foot"><button class="btn ${ok ? "" : "primary"}" type="button" data-done="${id}" aria-pressed="${!!ok}">${ok ? "Marked as understood. Undo" : "I understand this"}</button>
        <a class="btn" href="${esc(mail("Help with " + nameOf(id), `Topic: ${nameOf(id)}${role ? "\nJob: " + role.title : ""}\n\nMy question:\n`))}">Ask a mentor</a>
        ${course ? `<a href="courses.html#${esc(course.id)}">ProvenPath course: ${esc(course.title)}</a>` : ""}</div></div>`;
  }
  const contact = `<section class="section alt"><div class="wrap" style="max-width:760px"><h2>Still stuck?</h2>
      <p>Write to our mentors and say which job and topic you are working on.</p>
      <div class="row"><a class="btn primary" href="${esc(mail("The Wellspring: my question", "The job I am preparing for:\n\nMy question:\n"))}">Email a mentor</a><span>${EMAIL}</span></div>
      <p class="hd-note" style="margin-top:20px">Articles, videos and podcasts belong to their publishers and open in their own players. ProvenPath is not connected with them. Playing one here loads it from YouTube or Apple.</p></div></section>`;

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
    const none = !jobs && !facts && !lib;
    PP.track && PP.track("wellspring_search", { found: !none });
    return `<div class="hd-q">${esc(question)}</div><div class="hd-a">${none
      ? `<p>I don't have an answer for that yet. Try one or two key words, such as "break-even" or "brand manager", or send your question to a mentor.</p><p><a class="btn small primary" href="${esc(mail("The Wellspring: my question", question))}">Email this question</a> <span class="hd-note">${EMAIL}</span></p>`
      : (strong ? jobs + facts : facts + jobs) + lib}</div>`;
  }

  // ---------- views ----------
  function home() {
    const u = PP.currentUser(), mine = u && u.chosenPath && roleOf(u.chosenPath);
    app.innerHTML = `
    <section class="hero hd-hero crew-stand"><div class="wrap"><div>
      <div class="eyebrow" style="color:var(--gold-light)">A ProvenPath service</div>
      <div class="hd-name"><svg class="hd-spring" viewBox="0 0 64 64" aria-hidden="true"><path class="drop" d="M32 4c7 9 11 14 11 20a11 11 0 0 1-22 0c0-6 4-11 11-20z"/><ellipse cx="32" cy="48" rx="9" ry="3"/><ellipse class="r2" cx="32" cy="48" rx="19" ry="7"/><ellipse class="r3" cx="32" cy="48" rx="30" ry="12"/></svg><h1>The Wellspring</h1></div>
      <p class="lead">Our study service for the job you want. Ask about a term, a topic or a job, follow a study guide, and write to a mentor when you are stuck. <a href="about-wellspring.html" style="color:var(--gold-light)">What is The Wellspring?</a></p>
      <form class="hd-ask" id="ask"><input type="text" id="question" autocomplete="off" maxlength="200" aria-label="Your question" placeholder="What is ROAS?"><button class="btn accent" type="submit">Ask</button></form>
      <div class="hd-try">Try ${["What is a beat plan?", "How do I value a company?", "Brand Manager"].map(q => `<button type="button" data-try="${esc(q)}">${esc(q)}</button>`).join("")}</div></div>
      <figure class="crew"><img src="assets/students/library.jpg?v=202612261200" alt="Four students in blazers studying around a laptop in a library" width="960" height="640" loading="lazy"><figcaption>Stock photo</figcaption></figure>
    </div></section>
    <div class="wrap hd-answer hidden" id="answer" aria-live="polite"></div>
    <section class="section" style="padding-top:36px"><div class="wrap">
      ${mine ? `<a class="hd-role" style="margin-bottom:28px;border-color:var(--accent)" href="#role-${mine.id}"><span>Your target job: ${esc(mine.title)}</span><small>Open study guide</small></a>` : ""}
      <h2>Choose the job you want</h2>
      <p class="muted">Each of the ${D.PATHS.length} jobs has a study guide: the topics to understand, in order, with free material from outside experts.</p>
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
      ${filters()}
      ${ids.map((id, i) => `<details class="hd-topic${d[id] ? " done" : ""}" data-topic="${id}"${id === first ? " open" : ""}><summary><span class="hd-n">${d[id] ? "✓" : i + 1}</span>${esc(nameOf(id))}</summary>${topicBody(id, r)}</details>`).join("")}
    </div>${contact}`;
  }
  function topicView(id) {
    app.innerHTML = `<div class="wrap"><a class="hd-back" href="#start">← The Wellspring</a><h1>${esc(nameOf(id))}</h1>${filters()}
      <div class="hd-topic" style="padding-top:18px">${topicBody(id)}</div>
      <h2 style="margin-top:28px">Jobs that need this</h2><div class="hd-roles">${rolesWith(id).length === D.PATHS.length ? `<p>Every job on ProvenPath.</p>` : rolesWith(id).map(p => `<a class="hd-role" href="#role-${p.id}">${esc(p.title)}</a>`).join("")}</div></div>${contact}`;
  }
  function route() {
    const [, kind, id] = /^#(role|topic)-(\w+)$/.exec(location.hash) || [];
    const r = kind === "role" && H.ROLES[id] && roleOf(id), t = kind === "topic" && Object.prototype.hasOwnProperty.call(H.TOPICS, id);
    if (r) roleView(r); else if (t) topicView(id); else home();
    document.title = `${r ? r.title + " Study Guide" : t ? nameOf(id) : "The Wellspring: A Study Service for Every Career"} · ProvenPath`;
  }

  // ---------- clicks ----------
  app.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const { area: ar, show: sh, done: dn, play, id } = b.dataset;
    if (b.dataset.try) ask(b.dataset.try);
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
      b.textContent = on ? "Marked as understood. Undo" : "I understand this"; b.classList.toggle("primary", !on); b.setAttribute("aria-pressed", on);
      const box = b.closest("details"), role = (/^#role-(\w+)$/.exec(location.hash) || [])[1];
      if (box) { box.classList.toggle("done", on); box.querySelector(".hd-n").textContent = on ? "✓" : H.ROLES[role].indexOf(dn) + 1; $("#progress").innerHTML = progress(roleOf(role)); }
    } else if (play) {
      app.querySelectorAll(".hd-player").forEach(x => x.remove()); // one at a time
      const t = H.TOPICS[id], box = document.createElement("div"), f = document.createElement("iframe");
      box.className = "hd-player"; f.referrerPolicy = "strict-origin-when-cross-origin"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
      if (play === "watch") { f.className = "video"; f.title = t.watch.title; f.src = `https://www.youtube-nocookie.com/embed/${t.watch.id}?rel=0&autoplay=1`; }
      else { f.title = t.listen.title; f.height = t.listen.episode ? 175 : 450; f.src = audioUrl(t.listen, true); }
      box.append(f); b.closest(".hd-line").after(box); f.focus();
    }
  });
  window.addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });
  PP.renderChrome("wellspring");
  route();
})();
