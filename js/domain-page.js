/* ProvenPath — one page per career domain. The page's <body data-domain="..."> picks the domain;
   everything shown comes from the shared data (roles, skills, courses, lessons, sample jobs). */
(function () {
  const D = PP.D, esc = PP.esc, $ = PP.$;
  const id = document.body.dataset.domain;
  const dm = D.DOMAINS.find(d => d.id === id);
  PP.renderChrome("");
  if (!dm) { $("#app").innerHTML = `<div class="wrap card"><h1>Career area not found</h1><a href="index.html#tracks">See all career areas</a></div>`; return; }

  // A photo of Dr. Mahadev for a career area. Add one here and it appears beside that page's heading; areas without one show no photo.
  const PHOTOS = {
    sales: { src: "assets/dr-avr-mahadev-joy-of-selling.jpg?v=202612261700", alt: "Dr. AVR Mahadev giving a thumbs up in front of a 'Joy of Selling' banner", width: 720, height: 960 }
  };
  const photo = PHOTOS[id];
  // A stock photo for each area (assets/students/<area>.jpg, sources in docs/PHOTOS.md). It stands beside the heading, or by the roles where
  // Dr. Mahadev's photo has that place. To change one, replace the file and its description here.
  const STUDENTS = {
    sales: "Two young professionals smiling as they talk with a colleague over a proposal",
    marketing: "A team around a planning board while one of them presents",
    digital: "A team in black suits smiling around a laptop",
    finance: "Three colleagues in suits discussing a chart on paper",
    hr: "A woman taking notes in a friendly conversation with a man in a turban",
    operations: "A team checking a folder together",
    analytics: "Three students studying a printed sheet beside a laptop"
  };
  const students = STUDENTS[id] ? `<figure class="crew"><img src="assets/students/${id}.jpg?v=202612261700" alt="${esc(STUDENTS[id])}" width="960" height="640"></figure>` : "";

  const roles = D.PATHS.filter(p => p.domain === id);
  const roleTracks = D.PATHS.filter(p => p.domain === id).flatMap(p => p.tracks);
  const tracks = D.TRACKS.filter(t => t.id !== "essentials" && (t.domain === id || roleTracks.includes(t.id)));
  const skills = Object.keys(D.SKILLS).filter(k => D.SKILL_DOMAIN[k] === id);
  const verticals = [...new Set(roles.map(r => r.vertical || ""))];
  const jobs = D.JOBS.filter(j => roles.some(r => r.id === j.path));
  const essentials = D.TRACKS.find(t => t.id === "essentials");
  // What these roles value most: add up each factor's weight across the domain's roles.
  const weight = {};
  roles.forEach(r => Object.entries(r.weights).forEach(([k, w]) => weight[k] = (weight[k] || 0) + w));
  const traits = Object.entries(weight).sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([k]) => D.STRENGTH_TEXT[k] || (D.FACTOR_LABELS[k] || k).split(" · ")[0]);
  const courseExtras = t => { const sk = PP.trackSkills(t.id), roles = PP.trackRoles(t.id).filter(r => r.domain === id || t.domain === id);
    return (sk.length ? `<div class="course-meta"><b>Skills you'll learn</b><div>${sk.map(k => `<span class="chip">${esc(D.SKILLS[k])}</span>`).join("")}</div></div>` : "") +
      (roles.length ? `<div class="course-meta"><b>Jobs it prepares you for</b><div>${roles.map(r => `<span class="chip gold">${esc(r.title)}</span>`).join("")}</div></div>` : ""); };
  const lessonsOf = t => D.MODULES.filter(m => m.track === t.id).flatMap(m => m.lessons).map(l => D.LESSONS[l]).filter(Boolean);
  // Plain answers to what people ask about this area, written from the same data as the page.
  const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const liveTracks = tracks.filter(t => PP.trackStatus(t.id) === "live");
  const questions = [
    [`What ${dm.title} jobs can I get after an MBA?`, `ProvenPath covers ${roles.length} ${dm.title} roles: ${roles.map(r => r.title).join("; ")}.`],
    [`How do I know if ${dm.title} suits me?`, `Compare your strengths, interests and working style with what these roles ask for. The free ProvenPath assessment takes about 20 minutes and shows how you fit each ${dm.title} role, and why.`],
    [`Which ProvenPath courses prepare me for ${dm.title}?`, `${list(liveTracks.map(t => t.title))}, along with Career Essentials. They are free during beta.`]
  ];
  const others = D.DOMAINS.filter(d => d.id !== id);

  const short = id === "hr" ? "HR" : dm.title;
  document.title = `Jobs After MBA in ${short}: Roles and Skills · ProvenPath`;

  const u = PP.currentUser();
  const cta = u && u.role === "learner"
    ? (u.assessment ? `<a class="btn accent lg" href="fit-report.html?area=${id}">See how you fit these roles</a>` : `<a class="btn accent lg" href="assessment.html">Take the career-fit assessment</a>`)
    : `<a class="btn accent lg" href="assessment.html">Take the free career-fit assessment</a>`;

  const roleTitle = id => (roles.find(r => r.id === id) || {}).title || "";
  const jobCard = (j, showRole) => `<div class="card" id="job-${esc(j.id)}">${showRole ? `<small class="eyebrow" style="display:block;margin-bottom:4px">${esc(roleTitle(j.path))}</small>` : ""}<h3 style="margin-bottom:2px">${esc(j.title)}</h3><small class="muted">${esc(j.company)} · ${esc(j.city)}</small>
          <p style="margin:8px 0 6px">${esc(j.desc)}</p><small><b>${esc(j.salary)}</b></small>
          <div class="course-meta"><b data-no-logo>Skills you'll build on ProvenPath</b><ul class="skill-learn">${j.skills.map(k => { const c = PP.courseForSkill(k); return `<li>${esc(D.SKILLS[k])}${c ? ` <small class="muted">· ${esc(c.title)}</small>` : ""}</li>`; }).join("")}</ul></div></div>`;
  $("#app").innerHTML = `
  <section class="hero${photo ? "" : " crew-stand"}">
    <div class="wrap${photo ? " about-grid" : ""}"><div>
      <div class="eyebrow" style="color:#e9b949"><a href="index.html#tracks" style="color:inherit">Career areas</a> · ${esc(dm.title)}</div>
      <h1>Careers in ${esc(dm.title)}</h1>
      <p class="lead">${esc(dm.blurb)} Find out whether it suits you, learn what employers ask for, and apply with proof of skill.</p>
      <div class="row">${cta}<a class="btn" href="#roles">See the roles</a></div>
      </div>${photo ? `<figure class="portrait"><img src="${esc(photo.src)}" alt="${esc(photo.alt)}" width="${photo.width}" height="${photo.height}"><figcaption><b>Dr. AVR Mahadev</b> · Your mentor</figcaption></figure>` : students}
    </div>
  </section>

  <section class="section" id="roles">
    <div class="wrap">
      <div class="${photo ? "crew-head" : ""}"><div><div class="eyebrow">Roles</div>
      <h2>${roles.length} ${esc(short)} job${roles.length === 1 ? "" : "s"} to aim for after an MBA</h2></div>${photo ? students : ""}</div>
      ${verticals.map(v => { const rs = roles.filter(r => (r.vertical || "") === v);
        return `${v ? `<h3 class="vertical-title">${esc(v)}</h3>` : ""}<div class="grid ${rs.length > 2 ? "three" : "two"}" style="margin-top:${v ? 8 : 16}px">
        ${rs.map(r => { const n = jobs.filter(j => j.path === r.id).length; return `<div class="card role-card"><h3>${esc(r.title)}</h3><p class="muted">${esc(r.blurb)}</p>
          ${n ? `<button class="btn primary job-btn" type="button" data-role-jobs="${esc(r.id)}">View sample job${n === 1 ? "" : "s"} →</button>` : ""} <a class="guide-link" href="wellspring.html#role-${esc(r.id)}">Guided learning for this job</a></div>`; }).join("")}
      </div>`; }).join("")}
    </div>
  </section>

  <section class="section alt">
    <div class="wrap grid two">
      <div>
        <div class="eyebrow">Is it for you?</div>
        <h2>These roles suit people who…</h2>
        <ul class="ticks-list">${traits.map(t => `<li>${esc(t.charAt(0).toLowerCase() + t.slice(1).replace(/^you /i, ""))}</li>`).join("")}</ul>
        <p class="muted">This comes from how ProvenPath's career-fit assessment weighs each role. Take the assessment to see your own fit score for every role, with the reasons shown.</p>
      </div>
      <div>
        <div class="eyebrow">Skills</div>
        <h2>What employers look for</h2>
        <div class="chips">${skills.map(k => `<span>${esc(D.SKILLS[k])}</span>`).join("")}</div>
        <p class="muted" style="margin-top:12px">Plus the skills every role asks for: ${["ess_resume", "ess_interview", "ess_comm"].map(k => esc((D.SKILLS[k] || "").toLowerCase())).join(", ")}.</p>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="eyebrow">Courses</div>
      <h2>How ProvenPath prepares you</h2>
      <div class="grid two" style="margin-top:16px">
        ${tracks.map(t => { const live = PP.trackStatus(t.id) === "live", ls = lessonsOf(t); return `<div class="card">
          <div class="row between"><h3 style="margin:0">${esc(t.title)}</h3><span class="pill ${live ? "green" : "grey"}">${live ? "Live" : "Coming soon"}</span></div>
          <p class="muted" style="margin-top:6px">${esc(t.blurb)}</p>
          ${courseExtras(t)}
          ${ls.length ? `<details class="lesson-details"><summary>${ls.length} lessons</summary><ol class="lesson-list">${ls.map(l => `<li><b>${esc(l.title)}</b><br><small class="muted">${esc(l.summary || "")}</small></li>`).join("")}</ol></details>` : ""}</div>`; }).join("")}
        ${essentials ? `<div class="card"><div class="row between"><h3 style="margin:0">${esc(essentials.title)}</h3><span class="pill green">In every plan</span></div>
          <p class="muted" style="margin-top:6px">${esc(essentials.blurb)}</p></div>` : ""}
      </div>
      <p class="muted" style="margin-top:12px">Your plan is built around what you already know, with short avatar-led lessons, quizzes that adapt the plan, and a certificate employers can verify.</p>
    </div>
  </section>

  ${jobs.length ? `<section class="section alt">
    <div class="wrap">
      <div class="eyebrow">Where it leads</div>
      <h2>Sample jobs in ${esc(dm.title)}</h2>
      <p class="muted">Examples of the jobs ProvenPath prepares you for. Company names are illustrative: we're onboarding hiring partners now.</p>
      <div class="grid three" style="margin-top:16px">
        ${jobs.map(j => jobCard(j, true)).join("")}
      </div>
    </div>
  </section>` : ""}

  <section class="section" id="questions">
    <div class="wrap" style="max-width:860px">
      <div class="eyebrow">Questions</div>
      <h2>${esc(dm.title)} careers: common questions</h2>
      ${questions.map(([q, a]) => `<h3 style="margin-top:20px">${esc(q)}</h3><p>${esc(a)}</p>`).join("")}
      <p class="muted">More answers on the <a href="faq.html">questions page</a>.</p>
    </div>
  </section>

  <section class="section alt">
    <div class="wrap row between">
      <div><h2>Ready to find where you fit?</h2><p class="muted">A free 20-minute assessment compares you with every role across all seven career areas.</p></div>
      ${cta}
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="eyebrow">Explore other career areas</div>
      <div class="chips">${others.map(d => `<a class="chip" href="career-${d.id}.html">${esc(d.title)}</a>`).join("")}</div>
    </div>
  </section>
  <div id="role-jobs"></div>`;


  // Each role opens its own sample jobs in a pop-up, so learners don't lose track of the role.
  const box = $("#role-jobs");
  let lastButton = null;
  function closeJobs() { box.innerHTML = ""; if (location.hash.startsWith("#jobs-")) history.replaceState(null, "", location.pathname + location.search); if (lastButton) lastButton.focus(); }
  function openJobs(id) {
    const r = roles.find(x => x.id === id); if (!r) return;
    const js = jobs.filter(j => j.path === id);
    box.innerHTML = `<div class="modal-back" data-close><div class="modal" role="dialog" aria-modal="true" aria-label="Sample jobs: ${esc(r.title)}">
      <div class="row between" style="align-items:flex-start"><div><small class="muted">${esc(dm.title)}${r.vertical ? " · " + esc(r.vertical) : ""}</small><h2 style="margin:2px 0 0">${esc(r.title)}</h2></div><button class="btn small ghost" type="button" data-close>Back to roles</button></div>
      <p class="muted" style="margin-top:6px">${esc(r.blurb)}</p>
      ${PP.openingsBox(r.id) && `<div style="margin-top:14px">${PP.openingsBox(r.id)}</div>`}
      <h3 style="margin-top:14px">Sample job${js.length === 1 ? "" : "s"} for this role</h3>
      <div class="grid" style="gap:12px">${js.map(j => jobCard(j, false)).join("")}</div>
      <p class="muted" style="margin-top:12px"><small>Sample jobs are not real openings. Company names are illustrative: we're onboarding hiring partners now.</small></p></div></div>`;
    box.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", e => { if (e.target === el) closeJobs(); }));
    history.replaceState(null, "", "#jobs-" + id);
    const btn = box.querySelector("button[data-close]"); if (btn) btn.focus();
  }
  document.querySelectorAll("[data-role-jobs]").forEach(b => b.addEventListener("click", () => { lastButton = b; openJobs(b.dataset.roleJobs); }));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && box.innerHTML) closeJobs(); });
  if (location.hash.startsWith("#jobs-")) openJobs(location.hash.slice(6));
})();
