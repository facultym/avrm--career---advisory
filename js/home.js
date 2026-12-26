/* ProvenPath — home page: the quick question, the path that draws itself, and the career areas. */
(function () {
const $ = PP.$, $$ = PP.$$, esc = PP.esc, D = PP.D;
PP.renderChrome("index");
PP.renderTestimonials($("#testimonial-list"));

const STEPS = [
  ["assess", "Discover yourself", "See what you enjoy and what you're good at. It takes about 20 minutes"],
  ["target", "Choose your target job", "Pick one job to aim for. You can change your mind"],
  ["plan", "Plan", "Get a week-by-week plan that fits the time you have"],
  ["learn", "Learn", "Take short lessons, with a quiz to check yourself"],
  ["hired", "Get hired", "Apply with a certificate and a resume that show what you can do"]
];
$("#steps").innerHTML = STEPS.map(([k, t, d], i) => `<div class="step"><div class="step-icon">${PP.icon(k)}<span>${i + 1}</span></div><h3>${t}</h3><p>${d}</p></div>`).join("");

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

// ---------- the path draws itself ----------
const path = $("#path"), steps = $$(".step", path);
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let queued = false;
  const draw = () => {
    queued = false;
    const r = path.getBoundingClientRect(), h = innerHeight;
    // It starts as the path comes into view, and is complete once all of it can be seen.
    const go = PP.clamp((h * .85 - r.top) / (wide.matches ? r.height + h * .15 : r.height), 0, 1);
    path.style.setProperty("--go", go);
    steps.forEach((s, i) => s.classList.toggle("ahead", go < (wide.matches ? i * .2 + .1 : i * .22)));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener("scroll", queue, { passive: true }); addEventListener("resize", queue); draw();
}
})();
