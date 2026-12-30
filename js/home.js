/* ProvenPath — home page: the student videos, the demo film, the quick question, the career areas and The Wellspring. */
(function () {
const $ = PP.$, $$ = PP.$$, esc = PP.esc, D = PP.D;
PP.renderChrome("index");
PP.renderTestimonials($("#testimonial-list"), { strip: true });

// The demo film downloads only when played. One video plays at a time on the page.
const film = $("#demo-film"), filmVideo = film.querySelector("video");
film.querySelector(".tv-play").onclick = () => { filmVideo.controls = true; filmVideo.focus(); filmVideo.play().catch(() => {}); };
PP.retryVideo(filmVideo, film);
filmVideo.addEventListener("play", () => film.classList.add("started"));
filmVideo.addEventListener("ended", () => { filmVideo.controls = false; filmVideo.load(); film.classList.remove("started"); });
$$("video").forEach(v => v.addEventListener("play", () => $$("video").forEach(o => { if (o !== v) o.pause(); })));

$("#track-list").innerHTML = PP.areaTiles({ newTab: true });

// ---------- one quick question ----------
// Each answer points to the areas where that kind of work is common. Nothing is saved or scored.
const wide = matchMedia("(min-width: 801px)");
const spot = () => wide.matches ? { x: .8, y: .84 } : { x: .3, y: .92 };
const LAMP = .86, scene = PPScene($("#trail"), { p: .5, ...spot(), lamps: [LAMP] });
wide.addEventListener("change", () => scene.to(spot(), 200));
const ask = $("#ask"), reply = $("#reply");
const mark = areas => $$(".domain-tile[data-area]").forEach(t => t.classList.toggle("yours", areas.includes(t.dataset.area)));
const answer = (b, back) => {
  const areas = b.dataset.areas.split(" ");
  b.classList.add("on");
  scene.to({ p: LAMP + .001 }, back ? 1 : 2200).then(() => scene.light(LAMP));
  const say = () => {
    $("#reply-title").textContent = b.dataset.say;
    $("#places").innerHTML = areas.map(a => D.DOMAINS.find(d => d.id === a)).map(d => `<a href="career-${d.id}.html"${PP.newTabFor(d.title)}>${esc(d.title)}</a>`).join("");
    ask.hidden = true; reply.hidden = false; mark(areas);
    if (!back) $("#reply-title").focus({ preventScroll: true });
  };
  if (back) say(); else setTimeout(say, 350);
};
$$(".pick").forEach(b => b.onclick = () => answer(b));
$("#again").onclick = () => {
  $$(".pick").forEach(b => b.classList.remove("on"));
  reply.hidden = true; ask.hidden = false; mark([]); scene.to({ p: .5 }, 1200);
  $("#ask-title").focus({ preventScroll: true });
};

// ---------- The Wellspring: a taste of what it answers, taken from its own library ----------
const H = window.PP_HELP;
const DIPS = [["What is ROAS?", "dm_paid", "ROAS"], ["What is a break-even point?", "fin_budget", "Break-even point"], ["What is the STAR method?", "ess_interview", "STAR"], ["What is the bullwhip effect?", "ops_scm", "Bullwhip effect"]];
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

// ---------- on a phone: keep the student's place while they read about a career area ----------
if (PP.onPhone()) document.addEventListener("click", e => {
  if (e.target.closest('a[href^="career-"]')) PP.homeSpot.save($$(".pick").findIndex(b => b.classList.contains("on")));
});
{
  const spot = PP.homeSpot.read(), viaLink = PP.params().get("back") === "1";
  const nav = performance.getEntriesByType("navigation")[0];
  if (viaLink) history.replaceState(null, "", location.pathname);
  if (spot && (viaLink || (nav && nav.type === "back_forward"))) {
    if (spot.pick >= 0) answer($$(".pick")[spot.pick], true);
    if (viaLink) { const go = () => scrollTo({ top: spot.y, behavior: "instant" }); go(); addEventListener("load", go, { once: true }); }
  }
  PP.homeSpot.clear();
}
})();
