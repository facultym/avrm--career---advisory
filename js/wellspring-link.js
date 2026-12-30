/* ProvenPath — ties The Wellspring to the rest of the learner's journey: the dashboard, lessons, jobs and The Wellspring itself.
   Loaded after js/help-data.js and js/app.js. "Understood" is the learner's own mark, so it never changes skill or readiness scores. */
PP.spring = (function () {
  const H = window.PP_HELP, D = PP.D, esc = PP.esc, KEY = "pp.help.done";
  const nameOf = id => H.TOPICS[id].name || D.SKILLS[id];
  function done() {
    const u = PP.currentUser(), local = PP.read(KEY, {}) || {};
    if (!u) return local;
    // Topics marked before signing up move into the learner's account the first time.
    if (!u.helpDone && Object.keys(local).length) { u.helpDone = local; PP.saveUser(u); PP.write(KEY, {}); }
    return u.helpDone || {};
  }
  function setDone(id, on) {
    const d = { ...done() }, u = PP.currentUser();
    if (on) d[id] = 1; else delete d[id];
    if (u) { u.helpDone = d; PP.saveUser(u); } else PP.write(KEY, d);
  }
  // Where the learner is in one job's guide.
  function guide(roleId) {
    const ids = H.ROLES[roleId] || [], d = done();
    return { total: ids.length, understood: ids.filter(i => d[i]).length, next: ids.find(i => !d[i]) };
  }
  // The dashboard card for the target job.
  function card(role) {
    const g = guide(role.id);
    return `<div class="card spring-card"><div class="eyebrow">The Wellspring · guided learning</div>
      <h3>${esc(role.title)}: your guide</h3>
      <div class="bar green"><span style="width:${g.total ? g.understood / g.total * 100 : 0}%"></span></div>
      <small class="muted">${g.understood} of ${g.total} topics understood</small>
      <p>${g.next ? `Next: <b>${esc(nameOf(g.next))}</b>` : "You have worked through every topic for this job."}</p>
      <a class="btn small" href="wellspring.html#role-${esc(role.id)}">${g.next ? (g.understood ? "Carry on" : "Begin the guide") : "Look back at the guide"}</a></div>`;
  }
  // Links to the topics behind some skills, for a lesson or a skill gap.
  const topics = skills => [...new Set(skills)].filter(k => H.TOPICS[k]).map(k => `<li><a href="wellspring.html#topic-${esc(k)}">${esc(nameOf(k))}</a></li>`).join("");
  return { nameOf, done, setDone, guide, card, topics };
})();
