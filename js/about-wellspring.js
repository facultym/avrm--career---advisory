/* ProvenPath — explains The Wellspring (about-wellspring.html). The topics come from js/help-data.js.
   The library is described in words, not counts, as Dr. Mahadev asked. */
(function () {
  const D = PP.D, H = window.PP_HELP, esc = PP.esc, all = Object.entries(H.TOPICS);
  const nameOf = id => H.TOPICS[id].name || D.SKILLS[id];

  // Each topic is listed once, under the career area where most jobs need it. Topics that every job needs come first.
  const uses = (id, area) => D.PATHS.filter(p => p.domain === area && H.ROLES[p.id].includes(id)).length;
  const groups = [{ title: "For every job", ids: [] }, ...D.DOMAINS.map(d => ({ title: d.title, id: d.id, ids: [] }))];
  all.forEach(([id]) => {
    if (D.PATHS.every(p => H.ROLES[p.id].includes(id))) return groups[0].ids.push(id);
    const top = D.DOMAINS.map(d => [d.id, uses(id, d.id)]).sort((a, b) => b[1] - a[1])[0][0];
    groups.find(g => g.id === top).ids.push(id);
  });

  const wide = matchMedia("(min-width: 761px)").matches; // on a phone the lists start closed, to keep the page short

  const sampleId = "mkt_brand", s = H.TOPICS[sampleId];
  const spring = `<svg class="hd-spring" viewBox="0 0 64 64" aria-hidden="true"><path class="drop" d="M32 4c7 9 11 14 11 20a11 11 0 0 1-22 0c0-6 4-11 11-20z"/><ellipse cx="32" cy="48" rx="9" ry="3"/><ellipse class="r2" cx="32" cy="48" rx="19" ry="7"/><ellipse class="r3" cx="32" cy="48" rx="30" ry="12"/></svg>`;

  PP.$("#app").innerHTML = `
  <section class="hero hd-hero"><div class="wrap ws-hero">
    <div>
      <div class="eyebrow" style="color:var(--gold-light)">A ProvenPath service</div>
      <div class="hd-name">${spring}<h1>What is The Wellspring?</h1></div>
      <p class="lead">A wellspring is a source that keeps flowing. Ours is guided learning for the job you want: it leads you through each topic, one step at a time, so you walk into the interview already understanding the work.</p>
      <a class="btn accent lg" href="wellspring.html">Visit The Wellspring</a>
    </div>
    <dl class="ws-count">
      <div><dt>study guides, articles, videos and podcasts for every job</dt><dd>Vast</dd></div>
      <div><dt>plain words, on any device, at your own pace</dt><dd>Accessible</dd></div>
      <div><dt>included with your free ProvenPath account</dt><dd>Free</dd></div>
    </dl>
  </div></section>

  <section class="section"><div class="wrap">
    <h2>See what one topic gives you</h2>
    <p class="muted ws-intro">Every topic starts with questions that lead you to the idea. Once you have worked it out, the explanation opens, like this one.</p>
    <article class="ws-sample">
      <div>
        <h3>${esc(nameOf(sampleId))}</h3>
        <p>${esc(s.idea)}</p>
        <dl class="hd-terms">${s.terms.map(([w, m]) => `<div><dt>${esc(w)}</dt><dd>${esc(m)}</dd></div>`).join("")}</dl>
        <div class="hd-test"><b>It begins with a question.</b> ${esc(window.PP_SOCRATIC[sampleId].steps[0].q)}</div>
      </div>
      <div class="ws-deeper">
        <h4>Then go deeper</h4>
        ${[["Read", s.read.title, s.read.source], ["Watch", s.watch.title, "YouTube"], ["Listen", s.listen.title, s.listen.source]].map(([k, t, from]) => `<p><b>${k}</b><span>${esc(t)}<small>${esc(from)}</small></span></p>`).join("")}
        <a class="btn" href="wellspring.html#topic-${sampleId}">Open this topic</a>
      </div>
    </article>
  </div></section>

  <section class="section alt"><div class="wrap">
    <h2>Everything you can learn here</h2>
    <p class="muted ws-intro">Choose a career area, then any topic to open it.</p>
    <div class="ws-map">${groups.map(g => `<details${wide || !g.id ? " open" : ""}><summary><h3>${esc(g.title)}</h3></summary><ul>${g.ids.map(id => `<li><a href="wellspring.html#topic-${id}">${esc(nameOf(id))}</a></li>`).join("")}</ul></details>`).join("")}</div>
  </div></section>

  <section class="section"><div class="wrap ws-two">
    <div>
      <h2>How to use it</h2>
      <ol class="ws-steps">
        <li><b>Choose the job you want.</b> Its guide takes you through the topics in the order to learn them.</li>
        <li><b>Think before you read.</b> Each topic asks you questions, one leading to the next. If an answer has a gap, you get another question, not a correction.</li>
        <li><b>Then open the explanation.</b> Compare it with your own answer, and read an article, watch a video or listen to a podcast.</li>
        <li><b>Mark what you understand.</b> Your guide shows how far you have come and takes you to the next topic.</li>
        <li><b>Write to a mentor when you are stuck.</b> Tell us the job and the topic.</li>
      </ol>
    </div>
    <div>
      <h2>Where the material comes from</h2>
      <p>The explanations are ProvenPath's own. The articles, videos and podcasts come from outside experts, among them OpenStax university textbooks, Harvard's career centre, SEBI's financial education booklet, HubSpot, Shopify and the Corporate Finance Institute.</p>
      <p>The outside material belongs to its owners and opens on their own sites, where it is free unless we mark it as paid. ProvenPath is not connected with them. What we provide is the guidance: the questions, the explanations, and the choice and order of what to study.</p>
      <p>The Wellspring comes with your ProvenPath account, which is free to create. You can try the first topic of any guide without one.</p>
    </div>
  </div></section>

  <section class="cta-band crew-stand"><div class="wrap"><div>
    <h2>Which job are you preparing for?</h2>
    <a class="btn accent lg" href="wellspring.html">Find its study guide</a>
    <p class="cta-links">Not sure yet? <a href="assessment.html" style="color:var(--gold-light)">Take the free career-fit assessment</a>.</p></div>
    <figure class="crew"><img src="assets/students/ready.jpg?v=202612261700" alt="Five young women in formal blue shirts working together on a laptop" width="960" height="640" loading="lazy"></figure>
  </div></section>`;
  PP.renderChrome("wellspring");
})();
