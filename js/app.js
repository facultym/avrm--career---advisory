/* ProvenPath — shared app logic: accounts, per-subscriber state, scoring, plan, readiness.
   Every subscriber's journey is stored under their own account. This build keeps data in the
   browser (localStorage) so the whole flow works without a server; see README for the backend plan. */
(function () {
  const D = window.PP_DATA;
  const USERS_KEY = "pp.users";
  const SESSION_KEY = "pp.session";
  const CATALOGUE_KEY = "pp.catalogue";

  // ---------- storage ----------
  // localStorage can be missing or blocked (private mode, sandboxed previews): fall back to sessionStorage, then memory.
  const store = (() => {
    for (const name of ["localStorage", "sessionStorage"]) {
      try { const s = window[name]; s.setItem("pp._t", "1"); s.removeItem("pp._t"); return s; } catch (e) { /* try next */ }
    }
    const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
  })();
  const storeIsShared = (() => { try { return store === window.localStorage; } catch (e) { return false; } })(); // seen by other tabs too
  const read = (k, d) => { try { return JSON.parse(store.getItem(k)) ?? d; } catch (e) { return d; } };
  const write = (k, v) => store.setItem(k, JSON.stringify(v));
  const allUsers = () => read(USERS_KEY, {});
  function saveUser(u) { const all = allUsers(); all[u.email] = u; write(USERS_KEY, all); }
  function currentUser() { const e = store.getItem(SESSION_KEY); return e ? allUsers()[e] || null : null; }
  function setSession(email) { if (email) store.setItem(SESSION_KEY, email); else store.removeItem(SESSION_KEY); }

  async function hash(text) {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("pp:" + text));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    }
    let h = 0; for (const c of "pp:" + text) h = (h * 31 + c.charCodeAt(0)) | 0; return "w" + h;
  }

  // ---------- helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // ---------- analytics (off until IDs are set) ----------
  // The Tag Manager container already carries the Google Analytics property (G-MBN5W4ZXEG), so leave ga4 null or visits count twice.
  // ga4/metaPixel load directly only if set and GTM isn't used for them.
  const ANALYTICS = { gtm: "GTM-5TGRWSF8", ga4: null, metaPixel: null };
  (function loadAnalytics() {
    if (typeof document === "undefined") return;
    // Only the live site is counted: not previews, local copies or the /test/ copy.
    if (!/(^|\.)provenpath\.co\.in$/.test(location.hostname) || location.pathname.startsWith("/test/")) return;
    if (ANALYTICS.gtm) {
      window.dataLayer = window.dataLayer || []; window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      const g = document.createElement("script"); g.async = true; g.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(ANALYTICS.gtm); document.head.appendChild(g);
      // Analytics inside the container only picks up events sent in gtag's form, not plain { event } objects.
      window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    }
    if (ANALYTICS.ga4) {
      const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ANALYTICS.ga4); document.head.appendChild(s);
      window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date()); window.gtag("config", ANALYTICS.ga4);
    }
    if (ANALYTICS.metaPixel) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", ANALYTICS.metaPixel); window.fbq("track", "PageView");
    }
  })();
  // Sends an event to whichever analytics are switched on. sign_up maps to Meta's CompleteRegistration.
  function track(name, params = {}) {
    try {
      if (window.gtag) window.gtag("event", name, params);
      if (window.fbq) window.fbq(name === "sign_up" ? "track" : "trackCustom", name === "sign_up" ? "CompleteRegistration" : name, params);
    } catch (e) { /* analytics must never break the page */ }
  }
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const params = () => new URLSearchParams(location.search);
  const today = () => new Date().toISOString().slice(0, 10);
  const fmtDate = d => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const fmtDateTime = d => new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  const uid = p => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  // Two-step confirm on the button itself (browser confirm dialogs are blocked in some viewers).
  function confirmClick(btn, question, action) {
    if (!btn) return;
    const label = btn.textContent;
    btn.onclick = () => {
      if (btn.dataset.armed) { action(); return; }
      btn.dataset.armed = "1"; btn.textContent = question + " Click again to confirm";
      setTimeout(() => { delete btn.dataset.armed; btn.textContent = label; }, 5000);
    };
  }
  // Print, or explain how where printing is blocked.
  function printPage() {
    try { window.print(); } catch (e) { /* blocked */ }
  }

  // ---------- testimonials ----------
  function renderTestimonials(el, { strip = false, photos = false } = {}) {
    if (!el) return;
    const list = D.TESTIMONIALS || [];
    if (!list.length) { const sec = el.closest("section"); if (sec) sec.hidden = true; return; }
    el.innerHTML = `${strip && list.length > 1 ? `<div class="ts-controls"><button type="button" class="btn small" data-ts="prev" aria-label="Previous testimonial">←</button><button type="button" class="btn small" data-ts="toggle">Pause</button><button type="button" class="btn small" data-ts="next" aria-label="Next testimonial">→</button></div>` : ""}<div class="testimonials${strip ? " strip" : ""}${photos ? " photos" : ""}"${strip ? ` tabindex="0" role="group" aria-label="Student testimonials, scroll sideways for more"` : ""}>${list.map(t => `<figure class="card testimonial">
      ${t.video && !photos ? `<div class="tv-frame"><video src="${esc(t.video)}" poster="${esc(t.poster)}" preload="none" playsinline aria-label="Video testimonial from ${esc(t.name)}"></video><button type="button" class="tv-play" aria-label="Play video from ${esc(t.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"></path></svg></button>${t.length ? `<span class="tv-length">${esc(t.length)}</span>` : ""}</div>` : ""}${t.quote && !(strip && t.captions) ? `<blockquote>“${esc(photos && t.line || t.quote)}”</blockquote>` : ""}
      <figcaption>${t.photo || (photos && t.poster) ? `<img src="${esc(t.photo || t.poster)}" alt="${photos ? esc(t.name) : ""}" loading="lazy">` : ""}
        <span><b>${esc(t.name)}</b>${t.role ? `<br><small>${esc(t.role)}</small>` : ""}${t.batch ? `<br><small class="muted">${esc(t.batch)}</small>` : ""}${/^https:\/\//.test(t.linkedin || "") ? `<br><a class="btn small" href="${esc(t.linkedin)}" target="_blank" rel="noopener" aria-label="${photos ? "F" : "See f"}ull career on LinkedIn: ${esc(t.name)} (opens in a new tab)">${photos ? "F" : "See f"}ull career on LinkedIn ↗</a>` : ""}</span></figcaption></figure>`).join("")}</div>`;
    // The subtitles are part of the picture (tools/make-testimonial.py), so every phone shows them, in full screen too.
    // Videos download only when played, and one plays at a time.
    const players = [...el.querySelectorAll("video")];
    players.forEach(v => {
      const frame = v.parentElement;
      frame.querySelector(".tv-play").addEventListener("click", () => { v.controls = true; v.focus(); v.play().catch(() => {}); });
      retryVideo(v, frame);
      v.addEventListener("play", () => { frame.classList.add("started"); players.forEach(o => { if (o !== v) o.pause(); }); });
      v.addEventListener("ended", () => { v.controls = false; v.load(); frame.classList.remove("started"); });
    });
    if (strip && list.length > 1) moveStrip(el);
  }
  // Phones fetch a video in pieces. Our host answers from several machines that can stamp the same file differently,
  // and an iPhone may then reject it. So if a video fails, we fetch the whole file in one go and play that copy.
  function retryVideo(v, frame) {
    const src = v.getAttribute("src"), note = document.createElement("p");
    note.className = "tv-note"; note.setAttribute("role", "status"); frame.append(note);
    const say = t => { note.textContent = t; };
    const giveUp = () => {
      say("This video didn't load. Tap to try again.");
      v.controls = false; v.removeAttribute("src"); v.load(); frame.classList.remove("started");
    };
    v.addEventListener("playing", () => say(""));
    frame.querySelector(".tv-play").addEventListener("click", () => { say(""); if (!v.hasAttribute("src")) v.src = src; }, true);
    v.addEventListener("error", async () => {
      if (!v.hasAttribute("src")) return;
      if (v.src.startsWith("blob:")) { URL.revokeObjectURL(v.src); giveUp(); return; }
      const at = v.currentTime;
      v.controls = false; say("Loading the video…");
      try {
        const res = await fetch(src, { cache: "reload" });
        if (!res.ok) throw new Error(res.status);
        v.src = URL.createObjectURL(new Blob([await res.blob()], { type: "video/mp4" }));
      } catch (e) { giveUp(); return; }
      v.controls = true;
      if (at) v.addEventListener("loadedmetadata", () => { v.currentTime = at; }, { once: true });
      // The tap that started the video still counts. If another video was started meanwhile, or the phone wants a new tap, wait for one.
      if ([...document.querySelectorAll("video")].some(o => o !== v && !o.paused)) { say(""); return; }
      v.play().catch(() => { if (!v.error) say(""); });
    });
  }
  // Moves the row one testimonial at a time, either way and without an end: a card from the far side is put
  // in front of or behind the others as needed. By itself the row keeps the direction of the last arrow used.
  // It waits while someone is reading, touching or watching, and has a Pause button.
  function moveStrip(el) {
    const row = el.querySelector(".strip"), toggle = el.querySelector('[data-ts="toggle"]'), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let on = !calm, visible = false, quietUntil = 0, way = 1, touching = false, goal = null, goalTimer, settleTimer;
    const gapOf = () => row.children[1].offsetLeft - row.children[0].offsetLeft;
    const maxOf = () => row.scrollWidth - row.clientWidth;
    // Puts the last card first (dir -1) or the first card last (dir 1), without anything seeming to move.
    const turn = dir => {
      const gap = gapOf(), at = row.scrollLeft;
      row.style.scrollSnapType = "none";
      if (dir < 0) row.prepend(row.lastElementChild); else row.append(row.firstElementChild);
      row.scrollLeft = at - dir * gap;
      row.style.scrollSnapType = "";
      if (goal !== null) goal -= dir * gap;
    };
    const step = dir => {
      const gap = gapOf();
      if (maxOf() < gap * 1.5) { row.scrollTo({ left: dir > 0 ? maxOf() : 0, behavior: calm ? "auto" : "smooth" }); return; } // too few cards to go round
      goal = (Math.round((goal ?? row.scrollLeft) / gap) + dir) * gap; // the old goal counts if still gliding from the last tap
      if (goal < 0) turn(-1); else if (goal > maxOf()) turn(1);
      clearTimeout(goalTimer); goalTimer = setTimeout(() => { goal = null; }, 700);
      row.scrollTo({ left: goal, behavior: calm ? "auto" : "smooth" });
    };
    // Once the row is still, make sure there is a card to swipe to on both sides.
    const free = card => !card.contains(document.activeElement) && !card.querySelector(".started");
    const settle = () => {
      if (touching || goal !== null) { ready(); return; }
      const gap = gapOf(), max = maxOf();
      if (max < gap * 2.5) return;
      if (row.scrollLeft < gap / 2) { if (free(row.lastElementChild)) turn(-1); }
      else if (row.scrollLeft > max - gap / 2 && free(row.firstElementChild)) turn(1);
    };
    const ready = () => { clearTimeout(settleTimer); settleTimer = setTimeout(settle, 200); };
    const label = () => { toggle.textContent = on ? "Pause" : "Play"; toggle.setAttribute("aria-label", on ? "Pause the moving testimonials" : "Move the testimonials automatically"); };
    const rest = () => { quietUntil = Date.now() + 12000; };
    label();
    toggle.addEventListener("click", () => { on = !on; quietUntil = 0; label(); });
    el.querySelector('[data-ts="prev"]').addEventListener("click", () => { rest(); way = -1; step(-1); });
    el.querySelector('[data-ts="next"]').addEventListener("click", () => { rest(); way = 1; step(1); });
    ["pointerdown", "touchstart", "wheel", "keydown"].forEach(k => row.addEventListener(k, rest, { passive: true }));
    row.addEventListener("touchstart", () => { touching = true; }, { passive: true });
    ["touchend", "touchcancel"].forEach(k => row.addEventListener(k, e => { touching = e.touches.length > 0; ready(); }, { passive: true }));
    row.addEventListener("scroll", ready, { passive: true });
    new IntersectionObserver(([x]) => { visible = x.isIntersecting; if (visible) ready(); }, { threshold: .4 }).observe(row);
    setInterval(() => {
      if (on && visible && !document.hidden && Date.now() > quietUntil && !row.matches(":hover, :focus-within") && !row.querySelector(".started")) step(way);
    }, 5000);
  }

  // ---------- catalogue (built-in + studio-published) ----------
  function studioCatalogue() { return read(CATALOGUE_KEY, { tracks: {}, lessons: {} }); }
  function saveStudioCatalogue(c) { write(CATALOGUE_KEY, c); }
  function getLesson(id) { return D.LESSONS[id] || studioCatalogue().lessons[id] || null; }
  function trackById(id) { return D.TRACKS.find(t => t.id === id); }
  function trackStatus(trackId) {
    const t = trackById(trackId);
    if (t && t.status === "live") return "live";
    return studioCatalogue().tracks[trackId] ? "live" : "soon";
  }
  function domainById(id) { return (D.DOMAINS || []).find(d => d.id === id); }
  function trackLessons(trackId) { return D.MODULES.filter(m => m.track === trackId).flatMap(m => m.lessons); }
  function pathById(id) { return D.PATHS.find(p => p.id === id); }
  // Skills a course teaches (from its lessons), and the roles and sample jobs it prepares for.
  function trackSkills(trackId) { return [...new Set(trackLessons(trackId).flatMap(id => (D.LESSONS[id] || { skills: [] }).skills))]; }
  function trackRoles(trackId) { return D.PATHS.filter(p => p.tracks.includes(trackId)); }
  function trackJobs(trackId) { const sk = trackSkills(trackId), roles = trackRoles(trackId).map(p => p.id); return D.JOBS.filter(j => roles.includes(j.path) && j.skills.some(k => sk.includes(k))); }
  // Which course teaches a skill (first live course with a lesson on it).
  function courseForSkill(k) { const id = Object.keys(D.LESSONS).find(l => (D.LESSONS[l].skills || []).includes(k) && D.LESSONS[l].module); const m = id && D.MODULES.find(x => x.id === D.LESSONS[id].module); return m ? trackById(m.track) : null; }
  // A path's plan: its domain course first, then Career Essentials.
  // If the matched job asks for a skill these courses don't teach, the first lesson that does is added.
  function planLessons(pathId, jobId) {
    const p = pathById(pathId) || D.PATHS[0];
    const ids = p.tracks.flatMap(trackLessons);
    const job = jobId && D.JOBS.find(j => j.id === jobId);
    if (job) job.skills.forEach(k => {
      if (ids.some(id => D.LESSONS[id].skills.includes(k))) return;
      const extra = D.MODULES.flatMap(m => m.lessons).find(id => D.LESSONS[id].skills.includes(k));
      if (extra) ids.push(extra);
    });
    return ids;
  }
  // Selling Skills lessons, kept for older code that still refers to PP.CORE.
  const CORE = trackLessons("selling");

  // ---------- account ----------
  function newUser({ name, email, role, passHash, phone, degree, institute, gradYear, city, experience }) {
    return {
      email, name, role, passHash, createdAt: new Date().toISOString(),
      profile: { phone: phone || "", degree: degree || "", institute: institute || "", gradYear: gradYear || "", city: city || "", experience: experience || "" },
      tourSeen: false, consent: null, assessment: null, fit: null, chosenPath: null, matchedJob: null,
      skills: {}, plan: [], perWeek: 4, done: {}, changes: [], doubts: [], certificates: [],
      resumeEdits: {}, applications: {}, tailored: {}
    };
  }
  // A mobile number as it is stored: "+" and digits only. Ten digits are taken as Indian. Null if it can't be a mobile number.
  function cleanPhone(s) {
    const t = String(s).replace(/[\s().-]/g, "");
    const india = t.match(/^(?:\+?91|0)?([6-9]\d{9})$/);
    return india ? "+91" + india[1] : /^\+(?!91|0)\d{8,15}$/.test(t) ? t : null;
  }
  // Every detail asked for at sign-up, and again in the account, must be filled in. Gives the first one that isn't right, or null.
  const DETAILS = { name: "your name", phone: "your mobile number", degree: "your degree", gradYear: "your graduation year", institute: "your institute", city: "the city you want to work in", experience: "your experience. If you have none yet, write Fresher" };
  function checkDetails(d) {
    const field = Object.keys(DETAILS).find(k => k in d && !d[k].trim());
    if (field) return { field, message: `Please enter ${DETAILS[field]}.` };
    if ("phone" in d && !cleanPhone(d.phone)) return { field: "phone", message: "Please check your mobile number. Outside India, start with + and your country code." };
    if ("gradYear" in d && !(/^\d{4}$/.test(d.gradYear) && +d.gradYear >= 1950 && +d.gradYear <= new Date().getFullYear() + 8)) return { field: "gradYear", message: "Please enter your graduation year as four digits, for example 2027." };
    return null;
  }
  // Students who registered before every detail was asked for are asked for the missing ones on details.html,
  // once in each visit until they are given. They can put it off, so nobody is kept from their lessons.
  const ASK_KEY = "pp.detailsLater", ASK_ON = ["tour.html", "dashboard.html", "jobs.html", "resume.html"];
  const missingDetails = u => u && u.role === "learner" && !/@provenpath\.example$/.test(u.email) ? Object.keys(DETAILS).filter(k => k !== "name" && !String((u.profile || {})[k] || "").trim()) : [];
  const skipDetails = () => { try { sessionStorage.setItem(ASK_KEY, "1"); } catch (e) { /* asked again on the next page */ } };
  function detailsUrl(u, next) {
    let later = true; try { later = !!sessionStorage.getItem(ASK_KEY); } catch (e) { /* can't remember "later", so don't ask on every page */ }
    return !later && missingDetails(u).length ? "details.html?next=" + encodeURIComponent(next) : null;
  }
  async function signUp(data) {
    const email = data.email.trim().toLowerCase();
    if (allUsers()[email]) throw new Error("An account with this email already exists. Sign in instead.");
    const u = newUser({ ...data, email, passHash: await hash(data.password) });
    saveUser(u); setSession(email); return u;
  }
  async function signIn(email, password) {
    email = email.trim().toLowerCase();
    const u = allUsers()[email];
    if (!u || u.passHash !== await hash(password)) throw new Error("Email or password is not right.");
    setSession(email); return u;
  }
  function signOut() { setSession(null); location.href = "index.html"; }
  function deleteAccount(u) {
    const all = allUsers(); delete all[u.email]; write(USERS_KEY, all); setSession(null);
  }

  // Assessments finished before sign-in was needed for the full one wait here until their owner signs up or signs in.
  const PENDING_KEY = "pp.pendingAssessment";
  function hasPending() { return !!read(PENDING_KEY, null); }
  function claimPending(u) {
    const p = read(PENDING_KEY, null);
    if (!p || !u || u.role !== "learner") return claimTrial(u);
    u.assessment = { ...p.A, at: p.at }; if (!u.consent && p.A.consentAt) u.consent = p.A.consentAt; u.fit = computeFit(p.A); u.skills = startingSkills(p.A); u.tourSeen = true;
    if (p.A.goals && p.A.goals.city) u.profile.city = p.A.goals.city;
    logChange(u, "Career-fit assessment completed.", "Your fit report is ready.");
    window.PP.saveUser(u); store.removeItem(PENDING_KEY); return u;
  }
  // Unfinished assessments, one per learner in this browser. "guest" is one begun before sign-in was needed.
  const DRAFT_KEY = "pp.assessmentDraft", TRIAL_KEY = "pp.trial";
  function readDraft(who) { const old = read(DRAFT_KEY, null); return read(DRAFT_KEY + ":" + who, null) || (old && old.who === who ? old : null); }
  function saveDraft(who, d) {
    const old = read(DRAFT_KEY, null); if (old && old.who === who) store.removeItem(DRAFT_KEY);
    if (d) write(DRAFT_KEY + ":" + who, { ...d, who }); else store.removeItem(DRAFT_KEY + ":" + who);
  }
  // The short trial needs no account. When its owner signs up or signs in, the answers carry over so nothing is asked twice.
  const readTrial = () => read(TRIAL_KEY, null);
  const saveTrial = t => t ? write(TRIAL_KEY, t) : store.removeItem(TRIAL_KEY);
  function claimTrial(u) {
    if (!u || u.role !== "learner" || u.assessment || readDraft(u.email)) return u;
    const begun = readDraft("guest"), t = readTrial();
    const d = begun || (t && t.done ? { v: 2, A: t.A, late: Array(D.APTITUDE.length).fill(false), pos: 0, trial: t.picks || true } : null);
    if (!d) return u;
    saveDraft(u.email, d); if (begun) saveDraft("guest", null); else saveTrial(null);
    u.tourSeen = true; if (!u.consent && d.A.consentAt) u.consent = d.A.consentAt;
    window.PP.saveUser(u); return u;
  }
  // Where should this subscriber be right now?
  function nextStep(u) {
    if (!u) return "login.html";
    if (u.role === "creator") return "studio.html";
    if (!u.tourSeen) return "tour.html";
    if (!u.assessment) return "assessment.html";
    if (!u.chosenPath) return "fit-report.html";
    return "dashboard.html";
  }
  // Keep saved learners in step with role changes: merged roles map to their new id,
  // and a saved fit is recalculated from the saved answers when roles were added.
  function migrateUser(u) {
    let changed = false;
    const alias = D.PATH_ALIAS || {};
    if (u.chosenPath && alias[u.chosenPath]) { u.chosenPath = alias[u.chosenPath]; changed = true; }
    if (u.fit && u.fit.paths) {
      const missing = D.PATHS.some(p => !u.fit.paths.some(f => f.id === p.id));
      const stale = u.fit.paths.some(f => !pathById(f.id));
      if ((missing || stale) && u.assessment && window.PP_PERSONAL && window.PP_PERSONAL.factors) {
        try { u.fit = computeFit(u.assessment); changed = true; } catch (e) { /* keep the saved fit */ }
      }
      // Reports saved before 31 December 2026 called this "sales" judgement, whatever the role.
      const saved = JSON.stringify(u.fit), general = saved.replaceAll("Sales judgement · situations", D.FACTOR_LABELS.judgement).replaceAll("You show good judgement in sales situations", D.STRENGTH_TEXT.judgement);
      if (general !== saved) { u.fit = JSON.parse(general); changed = true; }
      if (u.fit.paths.some(f => !pathById(f.id))) { u.fit.paths = u.fit.paths.filter(f => pathById(f.id)); changed = true; }
    }
    if (changed) saveUser(u);
  }
  // Guard a page. need: "any" | "assessed" | "planned" | "creator"
  function guard(need = "any") {
    const u = currentUser();
    if (u) migrateUser(u);
    if (!u) { location.replace("login.html?next=" + encodeURIComponent(location.pathname.split("/").pop() + location.search)); return null; }
    if (need === "creator" && u.role !== "creator") { location.replace(nextStep(u)); return null; }
    if (need === "assessed" && u.role === "learner" && !u.assessment) { location.replace(nextStep(u)); return null; }
    if (need === "planned" && u.role === "learner" && (!u.assessment || !u.chosenPath)) { location.replace(nextStep(u)); return null; }
    const here = location.pathname.split("/").pop(), ask = ASK_ON.includes(here) && detailsUrl(u, here + location.search);
    if (ask) { location.replace(ask); return null; }
    return u;
  }

  // ---------- the device ----------
  // One website for every device. <html> carries data-device (phone, tablet, computer) and data-os (ios, android, other), and
  // css/style.css ("Devices") uses them where the size of the window alone can't tell. An iPad calls itself a Mac, so its touch screen gives it away.
  const page = document.documentElement;
  function setDevice() {
    const ua = navigator.userAgent, touch = matchMedia("(pointer: coarse)").matches;
    page.dataset.os = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "ios" : /Android/.test(ua) ? "android" : "other";
    page.dataset.device = !touch ? "computer" : Math.min(screen.width, screen.height) < 600 ? "phone" : "tablet";
  }
  setDevice();
  addEventListener("resize", setDevice); // a folding phone changes size when it opens

  // ---------- links open in a new tab ----------
  // A link inside a page that leads to another page opens in a new tab, on every device, and leaves the page being read as it is.
  // The menu, the footer and the phone's bottom bar stay in the same tab. So do jumps within a page, and the steps of one task
  // (signing in, paying, the fit report, a lesson and the way back from it).
  const STEPS = ["login", "reset", "pricing", "tour", "fit-report", "lesson"], RETURNS = ["dashboard", "catalogue", "account", "assessment"];
  const pageName = path => path.split("/").pop().replace(/\.html$/, "") || "index";
  const leadsAway = a => a.origin === location.origin && !a.hasAttribute("download") && pageName(a.pathname) !== pageName(location.pathname);
  const opensNewTab = a => {
    if (!leadsAway(a) || !storeIsShared || a.closest("#topbar, #hud, #footer, #tabbar")) return false; // without localStorage a new tab would lose the sign-in
    const to = pageName(a.pathname), from = pageName(location.pathname);
    return !STEPS.includes(to) && !([...STEPS, "invoice"].includes(from) && RETURNS.includes(to));
  };
  // Pages write many of their links as they go, so each link is prepared when it is reached: by mouse, keyboard or tap.
  ["pointerover", "focusin", "click"].forEach(type => document.addEventListener(type, e => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (a && !a.target && opensNewTab(a)) { a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-description", "Opens in a new tab"); }
  }, true));

  // ---------- header / footer ----------
  const TAB_ICON = {
    index: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', areas: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    assessment: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/>', wellspring: '<path d="M12 3c4.5 6 6.5 8.6 6.5 12a6.5 6.5 0 0 1-13 0c0-3.4 2-6 6.5-12z"/>',
    login: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', dashboard: '<rect x="4" y="4" width="7" height="9" rx="1.5"/><rect x="13" y="4" width="7" height="5" rx="1.5"/><rect x="13" y="11" width="7" height="9" rx="1.5"/><rect x="4" y="15" width="7" height="5" rx="1.5"/>',
    catalogue: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M10 8v5l4-2.5zM8 21h8"/>', jobs: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 13h18"/>',
    resume: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>'
  };
  // The bar at the foot of the screen on a phone, for the pages used most. The menu at the top still has everything.
  function renderTabs(u, active) {
    const old = $("#tabbar"); if (old) old.remove();
    const tabs = !u ? [["index", "Home", "index.html"], ["areas", "Careers", "index.html#tracks"], ["assessment", "Assessment", "assessment.html"], ["wellspring", "Wellspring", "wellspring.html"], ["login", "Sign in", "login.html"]]
      : u.role === "learner" && u.chosenPath ? [["dashboard", "Dashboard"], ["catalogue", "Courses"], ["jobs", "Jobs"], ["resume", "Resume"], ["wellspring", "Wellspring"]].map(([k, t]) => [k, t, k + ".html"]) : [];
    if (!tabs.length) return;
    const now = document.body.dataset.domain ? "areas" : active;
    const bar = document.createElement("nav");
    bar.id = "tabbar"; bar.className = "tabbar"; bar.setAttribute("aria-label", "Main pages");
    bar.innerHTML = tabs.map(([k, t, href]) => `<a href="${href}"${k === now ? ' aria-current="page"' : ""}><span><svg viewBox="0 0 24 24" aria-hidden="true">${TAB_ICON[k]}</svg></span>${t}</a>`).join("");
    document.body.append(bar);
  }
  function renderChrome(active) {
    const u = currentUser();
    const head = $("#topbar");
    if (head) {
      let links = [];
      if (u && u.role === "learner" && u.chosenPath) links = [["dashboard", "Dashboard"], ["wellspring", "The Wellspring"], ["catalogue", "Catalogue"], ["jobs", "Jobs"], ["resume", "Resume"]];
      else if (u && u.role === "creator") links = [["studio", "Studio"], ["catalogue", "Catalogue"]];
      else if (u && u.role === "learner") links = [["wellspring", "The Wellspring"]];
      else if (!u && active === "index") links = [["index#how", "How it works"], ["index#tracks", "Career areas"], ["wellspring", "The Wellspring"], ["courses", "Courses"], ["dr-mahadev", "Dr. Mahadev"], ["about", "About us"]];
      else if (!u) links = [["index", "Home"], ["index#how", "How it works"], ["index#tracks", "Career areas"], ["wellspring", "The Wellspring"], ["dr-mahadev", "Dr. Mahadev"], ["about", "About us"]];
      head.className = "topbar";
      head.innerHTML = `<div class="wrap">
        <a class="brand" href="${u ? nextStep(u) : "index.html"}"><img class="brand-logo" src="assets/provenpath-mark.png?v=202612261700" alt=""><span class="brand-name">Proven<b>Path</b><small class="brand-by">by Dr. AVR Mahadev</small></span></a>
        ${links.length || u ? `<button class="menu-toggle" id="menu-toggle" aria-label="Menu" aria-expanded="false" aria-controls="main-nav"><span></span><span></span><span></span></button>` : ""}
        <nav class="nav" id="main-nav">${links.map(([k, t]) => `<a href="${k.includes("#") ? k.replace("#", ".html#") : k + ".html"}" class="${k === active ? "active" : ""}">${t}</a>`).join("")}${!u ? `<a href="login.html" class="nav-mobile-only">Sign in</a>` : `<a href="account.html" class="nav-mobile-only">Your account</a><a href="#" class="nav-mobile-only" id="signout-menu">Sign out</a>`}</nav>
        <div class="userbox">${u ? `
          <span class="pill ${u.role === "creator" ? "orange" : ""}">${u.role === "creator" ? "Creator" : "Learner"}</span>
          <a href="account.html" class="avatar-chip" title="Your account">${esc(u.name.charAt(0).toUpperCase())}</a>
          <button class="btn small ghost" id="signout">Sign out</button>`
          : `<a class="btn small" href="login.html">Sign in</a><a class="btn small primary" href="assessment.html">Start assessment</a>`}</div>
      </div>`;
      $$("#signout, #signout-menu").forEach(b => b.onclick = e => { e.preventDefault(); PP.signOut(); });
      const mt = $("#menu-toggle");
      if (mt) {
        mt.onclick = () => { const open = head.classList.toggle("menu-open"); mt.setAttribute("aria-expanded", open); };
        $$("#main-nav a").forEach(a => a.addEventListener("click", () => { head.classList.remove("menu-open"); mt.setAttribute("aria-expanded", "false"); }));
      }
    }
    renderTabs(u, active);
    const foot = $("#footer");
    if (foot) {
      foot.className = "site";
      const groups = [
        ["Find your career", [["assessment.html", "Career assessment"], ["index.html#how", "How it works"], ["index.html#tracks", "Career areas"]]],
        ["Learn and prepare", [["courses.html", "Courses"], ["wellspring.html", "The Wellspring (guided learning)"]]],
        ["About and support", [["dr-mahadev.html", "Dr. AVR Mahadev"], ["about.html", "About us"], ["faq.html", "Questions"], ["certificate.html", "Verify a certificate"], ["privacy.html", "Privacy and your data"], ["terms.html", "Terms of use"], ["refund.html", "Refunds"]]],
        ["Get in touch", [["mailto:handhold@provenpath.co.in", "handhold@<wbr>provenpath.co.in"], ["https://www.linkedin.com/company/provenpath-india/", "LinkedIn"]]]
      ];
      const link = ([href, text]) => `<li><a href="${href}"${href.startsWith("https:") ? ' target="_blank" rel="noopener"' : ""}>${text}</a></li>`;
      foot.innerHTML = `<div class="wrap"><div class="foot-main">
        <a class="foot-logo" href="index.html"><img src="assets/provenpath-logo.png?v=202612261700" alt="ProvenPath: Your steps. Your future."></a>
        ${groups.map(([title, links]) => `<div class="foot-group"><h2>${title}</h2><ul>${links.map(link).join("")}</ul></div>`).join("\n        ")}
      </div>
      <div class="foot-base"><img src="assets/avrm-logo.png?v=202612261700" alt="">A programme by AVRM Career Advisory, Bengaluru. Founded by Dr. AVR Mahadev.</div></div>`;
    }
  }

  // ---------- icons ----------
  const ICON = {
    sales: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
    marketing: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M16 8a5 5 0 0 1 0 8"/><path d="M19 5a9 9 0 0 1 0 14"/>',
    finance: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',
    bfsi: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 20h18"/>',
    hr: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.5A5 5 0 0 1 21 19"/>',
    operations: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    analytics: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    consulting: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    digital: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M7 13l3-3 2 2 4-4"/>',
    product: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M17.5 14v7M14 17.5h7"/>',
    assess: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 14l2 2 4-4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    plan: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/><path d="M8 15h3"/>',
    learn: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M10 8.5v5l4-2.5z"/><path d="M8 21h8"/>',
    hired: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>'
  };
  const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k] || ""}</svg>`;

  // The career areas as tiles: on the home page and at the foot of every career page, where `here` marks the area being read.
  const SOUNDS = {
    sales: "You like meeting people and winning them over", marketing: "You wonder why people buy what they buy",
    digital: "You notice what makes people stop and click", finance: "You want to know what the numbers really say",
    hr: "People come to you to talk things through", operations: "You like things to run smoothly and on time",
    analytics: "You look for the pattern behind a problem"
  };
  const areaTiles = ({ here = "" } = {}) => D.DOMAINS.map(d => {
    const inside = line => `<div class="tile-icon">${icon(d.id)}</div><div><b>${esc(d.title)}</b><small>${esc(line)}</small></div>`;
    if (d.id === here) return `<div class="domain-tile yours here" aria-current="page">${inside("You are here")}</div>`;
    const line = SOUNDS[d.id] || "Explore roles";
    return `<a class="domain-tile" data-area="${d.id}" href="career-${d.id}.html">${inside(line)}</a>`;
  }).join("") + `<a class="domain-tile unsure" href="assessment.html"><div><b>Not sure yet?</b><small>The assessment will help you see where you fit</small></div></a>`;

  // ---------- assessment scoring ----------
  // Factor order of the 20 statements used until December 2026; "-" marks a reversed one.
  const OLD_STYLE = "outgoing agreeable organised calm- open outgoing- agreeable- organised- calm open- outgoing agreeable organised calm- open- outgoing- agreeable- organised- calm open-"
    .split(" ").map(x => ({ f: x.replace("-", ""), r: x.endsWith("-") }));
  function computeFactors(a) {
    const f = {};
    for (const area of ["numerical", "verbal", "logic"]) {
      const qs = D.APTITUDE.map((q, i) => [q, i]).filter(([q]) => q.area === area);
      f[area] = Math.round(100 * qs.filter(([q, i]) => a.aptitude[i] === q.a && !(a.aptitudeLate || [])[i]).length / qs.length);
    }
    const avg = (items, answers, keyFn) => {
      const groups = {};
      items.forEach((it, i) => { const v = answers[i] || 3; const s = it.r ? 6 - v : v; (groups[it.f] = groups[it.f] || []).push((s - 1) / 4 * 100); });
      for (const k in groups) f[k] = Math.round(groups[k].reduce((x, y) => x + y, 0) / groups[k].length);
    };
    if (a.pairs) Object.assign(f, window.PP_PERSONAL.factors(a.pairs));
    else if (a.style) avg(OLD_STYLE, a.style); // finished before the new questions, claimed after
    avg(D.INTERESTS, a.interests);
    // The third and fourth situations were replaced in December 2026. Answers without situationSet belong to the old two.
    const OLD_IDEAL = { 2: [1, 4, 3, 2], 3: [1, 3, 4, 2] };
    const sit = D.SITUATIONS.map((s, i) => {
      const ranks = a.situations[i] || [1, 2, 3, 4];
      const ideal = a.situationSet !== 2 && OLD_IDEAL[i] || s.ideal;
      const dist = ranks.reduce((t, r, j) => t + Math.abs(r - ideal[j]), 0);
      return 100 * (1 - dist / 8);
    });
    f.judgement = Math.round(sit.reduce((x, y) => x + y, 0) / sit.length);
    return f;
  }
  function computeFit(a) {
    const factors = computeFactors(a);
    const paths = D.PATHS.map(p => {
      const rows = Object.entries(p.weights).map(([k, w]) => ({ factor: k, label: D.FACTOR_LABELS[k], score: factors[k], weight: w, points: Math.round(factors[k] * w) }))
        .sort((x, y) => y.weight - x.weight);
      const score = rows.reduce((t, r) => t + r.points, 0);
      return { id: p.id, score, rows };
    }).sort((x, y) => y.score - x.score);
    // Aptitude has only two items per area, so it ranks just below interests and working style on ties.
    const apt = k => ["numerical", "verbal", "logic"].includes(k) ? 5 : 0;
    const strengths = Object.entries(factors).filter(([k]) => D.STRENGTH_TEXT[k]).sort((x, y) => (y[1] - apt(y[0])) - (x[1] - apt(x[0]))).slice(0, 3).map(([k]) => D.STRENGTH_TEXT[k]);
    return { factors, paths, strengths, at: new Date().toISOString() };
  }
  // A first look from the trial's few answers on how someone works: one strength, and two career areas in no particular order.
  // An area is suggested when the learner's leanings match what its jobs ask for more than other areas do.
  // Nothing is claimed when no leaning stands out.
  function glimpse(a) {
    const how = window.PP_PERSONAL.lean(a.pairs), keys = Object.keys(how), top = keys.slice().sort((x, y) => Math.abs(how[y]) - Math.abs(how[x]))[0];
    if (Math.abs(how[top]) < .5) return { strength: null, areas: [] };
    const need = (paths, k) => paths.reduce((t, p) => t + (p.weights[k] || 0), 0) / paths.length;
    const best = D.DOMAINS.map(d => ({ id: d.id, s: keys.reduce((t, k) => t + how[k] * (need(D.PATHS.filter(p => p.domain === d.id), k) - need(D.PATHS, k)), 0) }))
      .sort((x, y) => y.s - x.s).slice(0, 2).map(d => d.id);
    return { strength: window.PP_PERSONAL.STRONG[top][how[top] > 0 ? 0 : 1], areas: D.DOMAINS.filter(d => best.includes(d.id)) };
  }
  function startingSkills(a) {
    const s = {}; Object.keys(D.SKILLS).forEach(k => s[k] = 20); s.crm = 10;
    D.BASELINE.forEach((q, i) => { s[q.skill] = a.baseline[i] === q.a ? 55 : 20; });
    return s;
  }

  // ---------- plan ----------
  function weeksUntil(dateStr) {
    const ms = new Date(dateStr) - new Date(); return Math.max(1, Math.ceil(ms / (7 * 864e5)));
  }
  function planShape(goals, lessonsCount) {
    const weeks = weeksUntil(goals.date);
    const needed = Math.ceil(lessonsCount / weeks);
    const perWeek = Math.max(1, needed);
    const hours = Number(goals.hours) || 4;
    return { perWeek, weeks: Math.ceil(lessonsCount / perWeek), unrealistic: needed > hours, hours, needed };
  }
  function buildPlan(u, pathId) {
    const lessons = planLessons(pathId, u.matchedJob);
    const shape = planShape(u.assessment.goals, lessons.length);
    u.perWeek = shape.perWeek;
    u.plan = lessons.map(id => ({ id, added: null }));
    // Test out: lessons whose skills are all already strong are marked done.
    u.plan.forEach(p => {
      const L = getLesson(p.id);
      if (L.skills.every(k => (u.skills[k] || 0) >= 70)) { u.done[p.id] = { testedOut: true, date: new Date().toISOString() }; }
    });
    reweek(u);
    const path = pathById(pathId);
    logChange(u, `Plan built for ${path.title}: ${lessons.length} lessons over ${shape.weeks} week${shape.weeks > 1 ? "s" : ""}, ${shape.perWeek} a week from your ${shape.hours} hours.`, "You chose your target job");
  }
  function reweek(u) { u.plan.forEach((p, i) => p.week = Math.floor(i / u.perWeek) + 1); }
  function nextLesson(u) { return u.plan.find(p => !u.done[p.id]); }
  function insertNext(u, lessonId, reason) {
    if (u.plan.some(p => p.id === lessonId && !u.done[p.id])) return false;
    const idx = u.plan.findIndex(p => !u.done[p.id]);
    const item = { id: lessonId, added: reason };
    if (idx === -1) u.plan.push(item); else u.plan.splice(idx, 0, item);
    reweek(u); return true;
  }
  function appendToWeek(u, lessonId, reason, week) {
    if (u.plan.some(p => p.id === lessonId)) return false;
    const idx = Math.min(u.plan.length, week ? (week - 1) * u.perWeek + u.perWeek : u.plan.length);
    u.plan.splice(idx, 0, { id: lessonId, added: reason }); reweek(u); return true;
  }
  function logChange(u, text, reason) { u.changes.unshift({ at: new Date().toISOString(), text, reason }); }

  // ---------- lesson completion and adaptive quiz ----------
  function completeLesson(u, lessonId, score) {
    const L = getLesson(lessonId);
    const before = Object.fromEntries(L.skills.map(k => [k, u.skills[k] || 0]));
    const delta = (score - 3) * 8 + (score >= 3 ? 22 : 0);
    L.skills.forEach(k => u.skills[k] = clamp((u.skills[k] || 0) + delta, 0, 100));
    const upcomingBefore = u.plan.filter(p => !u.done[p.id] && p.id !== lessonId).slice(0, 4).map(p => p.id);
    u.done[lessonId] = { score, date: new Date().toISOString() };
    const result = { before, after: Object.fromEntries(L.skills.map(k => [k, u.skills[k]])), added: [], upcomingBefore };
    // Weak result: insert a catch-up lesson next.
    if (score <= 2) {
      L.skills.forEach(k => {
        const c = D.CATCHUP_FOR[k];
        if (c && !u.done[c] && insertNext(u, c, `Added because your check-in on "${L.title}" was ${score}/5 and ${D.SKILLS[k]} went from ${before[k]} to ${u.skills[k]}.`)) {
          result.added.push(c);
          logChange(u, `Added: ${getLesson(c).title}.`, `Your check-in on "${L.title}" was ${score}/5, and ${D.SKILLS[k]} went from ${before[k]} to ${u.skills[k]}.`);
        }
      });
    }
    // Doubt rule: 2+ doubts on the same skill within 7 days add a refresher once this lesson is done.
    L.skills.forEach(k => {
      const recent = u.doubts.filter(d => d.skill === k && Date.now() - new Date(d.at) < 7 * 864e5);
      const c = D.CATCHUP_FOR[k];
      if (recent.length >= 2 && c && !u.done[c] && insertNext(u, c, `Added because you asked ${recent.length} doubts about ${D.SKILLS[k]} this week.`)) {
        result.added.push(c);
        logChange(u, `Added refresher: ${getLesson(c).title}.`, `You asked ${recent.length} doubts about ${D.SKILLS[k]} in the last 7 days.`);
      }
    });
    if (!result.added.length) logChange(u, `Completed: ${L.title} (${score}/5).`, L.skills.map(k => `${D.SKILLS[k]} ${before[k]} → ${u.skills[k]}`).join(", "));
    result.upcomingAfter = u.plan.filter(p => !u.done[p.id]).slice(0, 4).map(p => p.id);
    awardCertificates(u, result);
    return result;
  }
  function awardCertificates(u, result) {
    result.certs = [];
    D.MODULES.forEach(m => {
      const t = trackById(m.track);
      // Single-module courses get a course certificate only, not a module one too.
      if (D.MODULES.filter(x => x.track === m.track).length < 2) return;
      if (m.lessons.every(id => u.done[id]) && !u.certificates.some(c => c.ref === m.id)) {
        const c = { id: uid("PP-"), kind: "module", ref: m.id, title: m.title.replace(/^Module \d* ?· /, ""), course: t ? t.title : "", at: new Date().toISOString() };
        u.certificates.push(c); result.certs.push(c); logChange(u, `Certificate earned: ${c.title}.`, "All lessons in the module are complete.");
      }
    });
    D.TRACKS.forEach(t => {
      const lessons = trackLessons(t.id);
      if (!lessons.length || !lessons.every(id => u.done[id]) || u.certificates.some(c => c.ref === t.id)) return;
      const c = { id: uid("PP-"), kind: "course", ref: t.id, title: t.title, course: t.title, at: new Date().toISOString() };
      u.certificates.push(c); result.certs.push(c); logChange(u, `Course certificate earned: ${t.title}.`, `All ${lessons.length} lessons are complete. Your resume has been updated.`);
    });
  }
  function findCertificate(id) {
    for (const u of Object.values(allUsers())) {
      const c = (u.certificates || []).find(c => c.id === id);
      if (c) return { cert: c, user: u };
    }
    return null;
  }

  // ---------- readiness and jobs ----------
  const STRONG = 50;
  function jobById(id) { return D.JOBS.find(j => j.id === id); }
  function readiness(u, job) {
    job = job || jobById(u.matchedJob);
    if (!job) return null;
    const strong = job.skills.filter(k => (u.skills[k] || 0) >= STRONG);
    const lessons = planLessons(u.chosenPath || job.path, u.matchedJob);
    const coreDone = lessons.filter(id => u.done[id]).length;
    const mainTrack = (pathById(u.chosenPath || job.path) || {}).track;
    const cert = u.certificates.some(c => c.kind === "course" && c.ref === mainTrack);
    const parts = { skills: 50 * strong.length / job.skills.length, progress: 30 * coreDone / lessons.length, cert: cert ? 20 : 0 };
    const score = Math.round(parts.skills + parts.progress + parts.cert);
    const label = score >= 70 ? "Ready to apply" : score >= 40 ? "Getting there" : "Building up";
    return { score, label, strong, building: job.skills.filter(k => !strong.includes(k)), coreDone, coreTotal: lessons.length, cert, certTitle: (trackById(mainTrack) || {}).title, parts, job };
  }
  function rankJobs(u) {
    const path = u.chosenPath; const city = (u.profile.city || "").toLowerCase();
    return D.JOBS.map(j => {
      const skills = j.skills.filter(k => (u.skills[k] || 0) >= STRONG).length / j.skills.length;
      const sameDomain = (pathById(j.path) || {}).domain === (pathById(path) || {}).domain;
      const topFit = u.fit && u.fit.paths.findIndex(p => p.id === j.path);
      const pathFit = j.path === path ? 1 : sameDomain ? 0.6 : (topFit >= 0 && topFit <= 2 ? 0.5 : 0);
      const loc = j.city.toLowerCase() === city ? 1 : j.city === "Remote" ? 0.8 : 0.3;
      const fit = Math.round(60 * skills + 25 * pathFit + 15 * loc);
      const matched = j.skills.filter(k => (u.skills[k] || 0) >= STRONG).length;
      const reason = `${j.path === path ? "For your target job" : sameDomain ? "Same career domain" : "Another domain"}, matches ${matched} of ${j.skills.length} skills${loc === 1 ? ", in your city" : j.city === "Remote" ? ", remote" : ""}.`;
      return { job: j, fit, reason, matched, pinned: j.id === u.matchedJob };
    }).sort((a, b) => (b.pinned - a.pinned) || (b.fit - a.fit));
  }

  // ---------- resume ----------
  function resumeData(u) {
    const path = pathById(u.chosenPath);
    const domain = path && domainById(path.domain);
    const mainTrack = path && trackById(path.track);
    const lessons = planLessons(u.chosenPath, u.matchedJob);
    const courseCert = path && u.certificates.find(c => c.kind === "course" && c.ref === path.track);
    const coreDone = lessons.filter(id => u.done[id]).length;
    const strongSkills = Object.entries(u.skills).filter(([k, v]) => v >= STRONG && D.SKILLS[k]).sort((a, b) => b[1] - a[1]);
    const area = domain ? domain.title.toLowerCase() : "business";
    const auto = {
      headline: `${path ? "Aspiring " + path.title : "MBA professional"}${courseCert ? " · Certified in " + courseCert.title : ""}`,
      summary: `${u.profile.degree ? u.profile.degree + " graduate" : "Graduate"} preparing for a career in ${area}. ` +
        (coreDone ? `Completed ${coreDone} of ${lessons.length} lessons of a ${mainTrack ? mainTrack.title : "ProvenPath"} learning plan on ProvenPath${courseCert ? " and earned the course certificate" : ""}, ` +
          `with platform-scored strengths in ${strongSkills.slice(0, 3).map(([k]) => D.SKILLS[k].toLowerCase()).join(", ") || "core " + area + " skills"}.` :
          `Career-fit assessment completed on ProvenPath; training${mainTrack ? " in " + mainTrack.title : ""} is under way.`),
      experience: u.profile.experience || ""
    };
    const training = D.MODULES.map(m => ({ title: m.title.replace(/^Module \d* ?· /, ""), course: (trackById(m.track) || {}).title || "", done: m.lessons.filter(id => u.done[id]).length, total: m.lessons.length }))
      .filter(m => m.done > 0);
    const added = [];
    if (u.assessment) added.push("Career-fit assessment completed");
    if (coreDone) added.push(`${coreDone} lesson${coreDone > 1 ? "s" : ""} of your learning plan`);
    u.certificates.forEach(c => added.push(`Certificate: ${c.title}`));
    return { auto, training, strongSkills, added };
  }

  // ---------- demo subscribers ----------
  async function createDemo(kind) {
    if (kind === "creator") {
      const email = "creator.demo@provenpath.example";
      let u = allUsers()[email];
      if (!u) { u = newUser({ name: "Dr Mahadev", email, role: "creator", passHash: await hash("demo") }); u.tourSeen = true; saveUser(u); }
      setSession(email); return u;
    }
    const email = "priya.demo@provenpath.example";
    const u = newUser({ name: "Priya", email, role: "learner", passHash: await hash("demo"), degree: "MBA (Marketing)", institute: "Partner institute (demo)", gradYear: "2027", city: "Bengaluru", experience: "Summer sales intern, Annapurna Foods (fictional), 2 months: visited 40 retail outlets a week and supported a new product launch." });
    saveUser(u); setSession(email); return u;
  }
  const DEMO_ANSWERS = {
    aptitude: [0, 1, 1, 1, 2, 0],
    pairs: [0, 3, 3, 1, 1, 4, 1, 1, 3, 2, 0, 3, 3, 2, 1, 4, 1, 1, 3, 3, 0, 3, 3, 1, 2, 4, 1, 1, 3, 2, 0, 3, 3, 1, 1, 4, 1, 1, 3, 3],
    sets: [[1, 0, 2], [2, 0, 1], [1, 2, 0], [1, 0, 2], [2, 0, 1], [1, 2, 0], [1, 0, 2], [2, 0, 1], [2, 1, 0], [0, 1, 2], [0, 2, 1], [1, 2, 0], [1, 0, 2], [2, 0, 1], [2, 1, 0], [0, 1, 2]],
    interests: [5, 1, 5, 3, 3, 2, 5, 2, 4, 3, 2, 2, 5, 2, 2, 4, 3, 1],
    situations: [[1, 4, 3, 2], [1, 4, 2, 3], [3, 2, 1, 4], [3, 1, 4, 2], [1, 4, 2, 3]], situationSet: 2,
    baseline: [1, 1, 0, 1, 0, 0]
  };

  // ---------- headings in title case (Dr's request, 2026-12-25) ----------
  // Each main word of a heading starts with a capital; small words stay lower case unless first or last.
  // Other letters are left as written, so "HRBP" or "L&D" are untouched. The assessment walk (#stage) keeps its sentences.
  const SMALL_WORDS = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "nor", "of", "on", "or", "per", "the", "to", "vs", "via", "with"]);
  function titleText(str) {
    const words = []; str.replace(/[A-Za-z\u00C0-\u024F][\w'’\u00C0-\u024F]*/g, (w, i) => words.push(i));
    let k = 0;
    return str.replace(/[A-Za-z\u00C0-\u024F][\w'’\u00C0-\u024F]*/g, w => {
      const edge = k === 0 || k === words.length - 1; k++;
      return edge || !SMALL_WORDS.has(w.toLowerCase()) ? w.charAt(0).toUpperCase() + w.slice(1) : w;
    });
  }
  const HEADINGS = "h1, h2, h3, h4, .course-meta > b";
  function titleCaseEl(h) {
    if (h.closest("#stage, [data-plain]")) return;
    const nodes = []; const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim()) nodes.push(n);
    if (!nodes.length) return;
    const joined = nodes.map(x => x.nodeValue).join("\u0000"), out = titleText(joined).split("\u0000");
    nodes.forEach((x, i) => { if (x.nodeValue !== out[i]) x.nodeValue = out[i]; });
  }
  function titleCaseIn(root) {
    if (root.nodeType === 3) { const h = root.parentElement && root.parentElement.closest(HEADINGS); if (h) titleCaseEl(h); return; }
    if (root.nodeType !== 1) return;
    if (root.matches(HEADINGS)) titleCaseEl(root);
    root.querySelectorAll(HEADINGS).forEach(titleCaseEl);
  }
  function titleCaseDoc() {
    const t = document.title, parts = t.split(" · ");
    const fixed = parts.map(titleText).join(" · ");
    if (fixed !== t) document.title = fixed;
  }

  // ---------- the logo in place of the word ProvenPath (Dr's request, 2026-12-26) ----------
  // The letters stay as text, so search engines and screen readers still get the name; style.css (.pp-word) adds the mark and colours.
  // The logo is dark and gold, so where the text around it is light it sits on a white chip.
  // Fields, email links, tables, invoices and the learner's own resume keep the word.
  const NO_LOGO = "script, style, noscript, textarea, select, button, svg, code, .brand, .home, .inv, .resume, table, [contenteditable], .logo-chip, .pp-word, a[href^='mailto:'], [data-no-logo]";
  function lightText(el) {
    const [r, g, b] = getComputedStyle(el).color.match(/[\d.]+/g).map(Number);
    return .299 * r + .587 * g + .114 * b > 140;
  }
  function logoWords(root) {
    if (root.nodeType !== 1 && root.nodeType !== 3) return;
    const base = root.nodeType === 3 ? root.parentElement : root;
    if (!base || !base.closest("body") || base.closest(NO_LOGO)) return;
    const found = [], walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = root.nodeType === 3 ? root : walker.nextNode(); n; n = walker.nextNode()) if (/\bProvenPath\b/.test(n.nodeValue) && !n.parentElement.closest(NO_LOGO)) found.push(n);
    found.forEach(n => {
      const chip = lightText(n.parentElement) || n.parentElement.closest(".spring");
      const parts = n.nodeValue.split(/\bProvenPath\b/), out = document.createDocumentFragment();
      parts.forEach((t, i) => {
        if (i) { const w = document.createElement("span"); w.className = chip ? "pp-word chip-word" : "pp-word"; w.innerHTML = "Proven<b>Path</b>"; out.append(w); }
        if (t) out.append(t);
      });
      n.replaceWith(out);
    });
  }

  if (typeof MutationObserver !== "undefined") {
    new MutationObserver(ms => { ms.forEach(m => m.addedNodes.forEach(n => { titleCaseIn(n); logoWords(n); })); titleCaseDoc(); })
      .observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", () => { titleCaseIn(document.body); logoWords(document.body); titleCaseDoc(); });
  }

  window.PP = {
    D, $, $$, esc, icon, areaTiles, params, today, fmtDate, fmtDateTime, uid, clamp,
    read, write, allUsers, confirmClick, printPage, renderTestimonials, retryVideo, saveUser, currentUser, setSession, checkDetails, missingDetails, skipDetails, detailsUrl, signUp, signIn, signOut, deleteAccount, nextStep, guard, renderChrome,
    computeFit, startingSkills, buildPlan, planShape, nextLesson, insertNext, appendToWeek, logChange, completeLesson, findCertificate,
    track, hasPending, claimPending, readDraft, saveDraft, readTrial, saveTrial, glimpse, getLesson, trackStatus, trackById, trackLessons, trackSkills, trackRoles, trackJobs, courseForSkill, planLessons, pathById, domainById, studioCatalogue, saveStudioCatalogue, CORE, readiness, rankJobs, jobById, resumeData, STRONG,
    createDemo, DEMO_ANSWERS, cleanPhone
  };
})();
