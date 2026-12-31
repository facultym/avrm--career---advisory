/* ProvenPath — home page: the quick question, the demo film, the five steps, the career areas, the prices and the student videos. */
(function () {
const $ = PP.$, $$ = PP.$$, D = PP.D;
PP.renderChrome("index");

// These three open the row of student videos; the others follow in their usual order.
const FIRST = ["Manvitha Kassetti", "Anup Rai", "Shyam Sudharsan R"], place = t => (FIRST.indexOf(t.name) + 1) || 9;
D.TESTIMONIALS.sort((a, b) => place(a) - place(b));
PP.renderTestimonials($("#testimonial-list"), { strip: true });
$("#track-list").innerHTML = PP.areaTiles();

// The demo film downloads only when played. One video plays at a time on the page.
const film = $("#demo-film"), filmVideo = film.querySelector("video"), filmPlay = film.querySelector(".tv-play");
filmPlay.onclick = () => { filmVideo.controls = true; filmVideo.focus({ preventScroll: true }); filmVideo.play().catch(() => {}); };
$("#watch").addEventListener("click", () => filmPlay.click()); // the link itself goes to the film
PP.retryVideo(filmVideo, film);
filmVideo.addEventListener("play", () => film.classList.add("started"));
filmVideo.addEventListener("ended", () => { filmVideo.controls = false; filmVideo.load(); film.classList.remove("started"); });
$$("video").forEach(v => v.addEventListener("play", () => $$("video").forEach(o => { if (o !== v) o.pause(); })));

// The quick question. Each answer points to one career area, in the words of that area's tile. Nothing is saved or scored.
const picks = $$(".pick");
const answer = b => {
  const tile = $(`.domain-tile[data-area="${b.dataset.area}"]`);
  picks.forEach(p => p.setAttribute("aria-pressed", p === b));
  $("#reply-area").textContent = $("b", tile).textContent;
  $("#reply-line").textContent = $("small", tile).textContent + ".";
  $("#hint").hidden = true; $("#reply").hidden = false;
};
picks.forEach(b => b.onclick = () => answer(b));

// The prices, from js/config.js
const PAY = PP_CONFIG.payments;
if (PAY.enabled || PAY.homePrices) {
  const cost = id => PAY.currency + PAY.plans.find(p => p.id === id).price.toLocaleString("en-IN");
  $("#price-month").textContent = `${cost("monthly")} a month`;
  $("#price-year").textContent = `Or ${cost("annual")} a year.${PAY.gst.mode === "added" ? ` ${PAY.gst.rate}% GST is added to both.` : ""}`;
  $("#prices").hidden = false;
}

// Each step: icon, name, what it means for the student, a small example, and where to go next.
const list = (items, right = -1) => items.map((t, n) => `<i style="--n:${n}"${n === right ? ' class="right"' : ""}>${t}</i>`).join("");
const STEPS = [
  ["assess", "Discover yourself", "Answer short questions about what you enjoy, how you think and how you are with people. Begin with a two-minute first look. The full assessment takes about 20 minutes and shows your strengths in plain words.",
    `<small>A question from the assessment</small><b>Would you enjoy this? Convince a group to back your idea</b><div class="faces">${list(["", "", "", "", ""], 3)}</div>`, ["assessment.html", "Start now"]],
  ["target", "Choose your target job", "See how well you fit the jobs in each career area, and why. Then pick one to aim for. You can always change your mind.",
    `<small>For example</small><b>Jobs in Sales</b>${list(["Sales / BD Executive", "Key Account Manager", "Pre-Sales Consultant"], 0)}`, ["#tracks", "See the career areas"]],
  ["plan", "Plan", "Tell us how many hours you have in a week and when you want to be ready. You get a plan that says what to do each week.",
    `<small>For example</small><b>Your first two weeks</b>${list(["Week 1: What selling really is", "Week 1: Why people buy", "Week 2: The art of persuasion"])}`],
  ["learn", "Learn", "Take one short lesson at a time, then check yourself with a quiz. If something isn't clear, pause and ask. <a href='wellspring.html'>The Wellspring</a> guides you through every topic your job needs.",
    `<small>A quiz question</small><b>An objection usually shows:</b>${list(["No interest", "Interest with a concern", "Anger"], 1)}`, ["courses.html", "See the courses"]],
  ["hired", "Get hired", "Employers make the choice, but you'll walk in ready: with a certificate, a resume that updates as you learn, and jobs matched to your skills.",
    `<small>What you take with you</small><b>Proof of what you can do</b>${list(["✓ Your certificate", "✓ Your resume", "✓ Jobs that suit your skills"])}`]
];
$("#steps").innerHTML = STEPS.map(([k, t, d, sample, link], i) => `<div class="step" style="--i:${i}"><h3><button class="step-btn" type="button" aria-expanded="false" aria-controls="step-${k}"><span class="step-icon">${PP.icon(k)}<span>${i + 1}</span></span>${t}</button></h3>
  <div class="callout" id="step-${k}"><div><p>${d}</p>${link ? `<p><a href="${link[0]}">${link[1]}</a></p>` : ""}</div><div class="sample">${sample}</div></div></div>`).join("");


// ---------- the five steps: call-outs, and the path that draws itself ----------
const wide = matchMedia("(min-width: 801px)");
const path = $("#path"), steps = $$(".step", path);
const show = (s, on) => { s.classList.toggle("open", on); $(".step-btn", s).setAttribute("aria-expanded", on); };
const open = s => steps.forEach(x => show(x, x === s));
steps.forEach(s => {
  const b = $(".step-btn", s);
  b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && wide.matches) open(s); });
  // On a computer one call-out is always open. On a phone each opens and closes by itself, so the tapped step never jumps away.
  b.addEventListener("click", () => wide.matches ? open(s) : show(s, !s.classList.contains("open")));
});
if (wide.matches) open(steps[0]);
wide.addEventListener("change", () => { if (wide.matches) open($(".step.open", path) || steps[0]); });

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let queued = false;
  const draw = () => {
    queued = false;
    // On a computer the path starts as it comes into view and is complete once all five steps can be seen.
    const go = PP.clamp((innerHeight * .85 - path.getBoundingClientRect().top) / (innerHeight * .15 + 260), 0, 1);
    path.style.setProperty("--go", go);
    steps.forEach((s, i) => s.classList.toggle("ahead", wide.matches ? go < i * .2 + .1 : s.getBoundingClientRect().top > innerHeight * .75));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener("scroll", queue, { passive: true }); addEventListener("resize", queue); draw();
}

// A link to a section, such as #testimonials, opened fresh: once everything has loaded, make sure the page is there,
// because a phone can stop short while the page is still filling in. If the visitor has already moved, leave them be.
const goal = /^#[\w-]+$/.test(location.hash) && document.getElementById(location.hash.slice(1));
if (goal && performance.getEntriesByType("navigation")[0]?.type === "navigate") {
  let moved = false;
  ["touchstart", "wheel", "keydown", "pointerdown"].forEach(t => addEventListener(t, () => { moved = true; }, { once: true, passive: true }));
  const settle = () => { if (!moved && Math.abs(goal.getBoundingClientRect().top - 64) > 8) goal.scrollIntoView({ behavior: "instant", block: "start" }); };
  const later = () => { setTimeout(settle, 700); setTimeout(settle, 1800); };
  if (document.readyState === "complete") later(); else addEventListener("load", later);
}
})();
