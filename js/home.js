/* ProvenPath — home page: the quick question, the path that draws itself, and the career areas. */
(function () {
const $ = PP.$, $$ = PP.$$, esc = PP.esc, D = PP.D;
PP.renderChrome("index");
PP.renderTestimonials($("#testimonial-list"), { strip: true });

// The demo film downloads only when played. One video plays at a time on the page.
const film = $("#demo-film"), filmVideo = film.querySelector("video");
film.querySelector(".tv-play").onclick = () => { filmVideo.controls = true; filmVideo.focus(); filmVideo.play().catch(() => {}); };
filmVideo.addEventListener("play", () => film.classList.add("started"));
filmVideo.addEventListener("ended", () => { filmVideo.controls = false; filmVideo.load(); film.classList.remove("started"); });
$$("video").forEach(v => v.addEventListener("play", () => $$("video").forEach(o => { if (o !== v) o.pause(); })));

// Each step: icon, name, what it means for the student, a small example, and where to go next.
const list = (items, right = -1) => items.map((t, n) => `<i style="--n:${n}"${n === right ? ' class="right"' : ""}>${t}</i>`).join("");
const STEPS = [
  ["assess", "Discover yourself", "Answer short questions about what you enjoy, how you think and how you are with people. Try it for two minutes without signing up. With a free account, the full assessment takes about 20 minutes and shows your strengths in plain words.",
    `<small>A question from the assessment</small><b>Would you enjoy this? Convince a group to back your idea</b><div class="faces">${list(["", "", "", "", ""], 3)}</div>`, ["assessment.html", "Start now"]],
  ["target", "Choose your target job", "See how well you fit the jobs in each career area, and why. Then pick one to aim for. You can always change your mind.",
    `<small>For example</small><b>Jobs in Sales</b>${list(["Sales / BD Executive", "Key Account Manager", "Pre-Sales Consultant"], 0)}`, ["#tracks", "See the career areas"]],
  ["plan", "Plan", "Tell us how many hours you have in a week and when you want to be ready. You get a plan that says what to do each week.",
    `<small>For example</small><b>Your first two weeks</b>${list(["Week 1: What selling really is", "Week 1: Why people buy", "Week 2: The art of persuasion"])}`],
  ["learn", "Learn", "Take one short lesson at a time, then check yourself with a quiz. If something isn't clear, pause and ask.",
    `<small>A quiz question</small><b>An objection usually shows:</b>${list(["No interest", "Interest with a concern", "Anger"], 1)}`, ["courses.html", "See the courses"]],
  ["hired", "Get hired", "Employers make the choice, but you'll walk in ready: with a certificate, a resume that updates as you learn, and jobs matched to your skills.",
    `<small>What you take with you</small><b>Proof of what you can do</b>${list(["✓ Your certificate", "✓ Your resume", "✓ Jobs that suit your skills"])}`]
];
$("#steps").innerHTML = STEPS.map(([k, t, d, sample, link], i) => `<div class="step" style="--i:${i}"><h3><button class="step-btn" type="button" aria-expanded="false" aria-controls="step-${k}"><span class="step-icon">${PP.icon(k)}<span>${i + 1}</span></span>${t}</button></h3>
  <div class="callout" id="step-${k}"><div><p>${d}</p>${link ? `<p><a href="${link[0]}">${link[1]}</a></p>` : ""}</div><div class="sample">${sample}</div></div></div>`).join("");

const SOUNDS = {
  sales: "You like meeting people and winning them over", marketing: "You wonder why people buy what they buy",
  digital: "You notice what makes people stop and click", finance: "You want to know what the numbers really say",
  hr: "People come to you to talk things through", operations: "You like things to run smoothly and on time",
  analytics: "You look for the pattern behind a problem"
};
$("#n-areas").textContent = D.DOMAINS.length; $("#n-roles").textContent = D.PATHS.length;
$("#track-list").innerHTML = D.DOMAINS.map(dm => `<a class="domain-tile" data-area="${dm.id}" href="career-${dm.id}.html"><div class="tile-icon">${PP.icon(dm.id)}</div><div><b>${esc(dm.title)}</b><small>${esc(SOUNDS[dm.id] || "Explore roles")}</small></div></a>`).join("")
  + `<a class="domain-tile unsure" href="assessment.html"><div><b>A bit of everything? Or none of them?</b><small>That's fine. The free assessment will help you see where you fit.</small></div></a>`;

// ---------- one quick question ----------
// Each answer points to the areas where that kind of work is common. Nothing is saved or scored.
const wide = matchMedia("(min-width: 801px)");
const spot = () => wide.matches ? { x: .8, y: .84 } : { x: .3, y: .92 };
const LAMP = .86, scene = PPScene($("#trail"), { p: .5, ...spot(), lamps: [LAMP] });
wide.addEventListener("change", () => scene.to(spot(), 200));
const ask = $("#ask"), reply = $("#reply");
const mark = areas => $$(".domain-tile[data-area]").forEach(t => t.classList.toggle("yours", areas.includes(t.dataset.area)));
$$(".pick").forEach(b => b.onclick = () => {
  const areas = b.dataset.areas.split(" ");
  b.classList.add("on");
  scene.to({ p: LAMP + .001 }, 2200).then(() => scene.light(LAMP));
  setTimeout(() => {
    $("#reply-title").textContent = b.dataset.say;
    $("#places").innerHTML = areas.map(a => D.DOMAINS.find(d => d.id === a)).map(d => `<a href="career-${d.id}.html">${esc(d.title)}</a>`).join("");
    ask.hidden = true; reply.hidden = false; mark(areas);
    $("#reply-title").focus({ preventScroll: true });
  }, 350);
});
$("#again").onclick = () => {
  $$(".pick").forEach(b => b.classList.remove("on"));
  reply.hidden = true; ask.hidden = false; mark([]); scene.to({ p: .5 }, 1200);
  $("#ask-title").focus({ preventScroll: true });
};

// ---------- the five steps: call-outs, and the path that draws itself ----------
const path = $("#path"), steps = $$(".step", path);
const show = (s, on) => { s.classList.toggle("open", on); $(".step-btn", s).setAttribute("aria-expanded", on); };
const open = s => steps.forEach(x => show(x, x === s));
steps.forEach(s => {
  const b = $(".step-btn", s);
  b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && wide.matches) open(s); });
  // On a computer one call-out is always open. On a phone each opens and closes by itself, so the tapped step never jumps away.
  b.addEventListener("click", () => wide.matches ? open(s) : show(s, !s.classList.contains("open")));
});
open(steps[0]);
wide.addEventListener("change", () => { if (wide.matches) open($(".step.open", path) || steps[0]); });

// ---------- The Wellspring: a taste of what it answers, taken from its own library ----------
const H = window.PP_HELP;
const DIPS = [["What is ROAS?", "dm_paid", "ROAS"], ["What is a break-even point?", "fin_budget", "Break-even point"], ["What is the STAR method?", "ess_interview", "STAR"], ["What is the bullwhip effect?", "ops_scm", "Bullwhip effect"]];
$("#n-guides").textContent = Object.keys(H.ROLES).length; $("#n-topics").textContent = Object.keys(H.TOPICS).length;
// Some sources serve more than one topic, so each is counted once.
const library = Object.values(H.TOPICS), kinds = f => new Set(library.map(f)).size;
$("#n-more").textContent = kinds(t => t.read.url) + kinds(t => t.watch.id) + kinds(t => t.listen.url || t.listen.show + "/" + t.listen.episode);
$("#dip-asks").innerHTML = DIPS.map(([q]) => `<button type="button">${q}</button>`).join("");
const asks = $$("#dip-asks button");
const dip = i => {
  const [, id, word] = DIPS[i], t = H.TOPICS[id];
  asks.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  $("#dip-answer").innerHTML = `<div><p>${esc(t.terms.find(([w]) => w === word)[1])}</p>
    <ul>${[["Read", t.read], ["Watch", t.watch], ["Listen", t.listen]].map(([k, m]) => `<li><b>${k}</b><span>${esc(m.title)}</span></li>`).join("")}</ul>
    <a href="wellspring.html#topic-${id}">Open this topic</a></div>`;
};
asks.forEach((b, i) => b.addEventListener("click", () => dip(i)));
dip(0);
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
})();
