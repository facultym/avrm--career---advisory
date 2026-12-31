/* ProvenPath — home page: the quick question, the demo film, the career areas, the prices and the student videos. */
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
})();
