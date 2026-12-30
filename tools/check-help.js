#!/usr/bin/env node
/* Checks The Wellspring's library (js/help-data.js) and guiding questions (js/socratic-data.js) against the site's roles and skills.   node tools/check-help.js
   With --links it also opens every outside link once and lists the ones that fail (needs open internet access). */
const fs = require("fs"), path = require("path"), vm = require("vm");
const win = {}; win.window = win; vm.createContext(win);
for (const f of ["data.js", "domains.js", "help-data.js", "socratic-data.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "../js", f), "utf8"), win);
const D = win.PP_DATA, { TOPICS, ROLES } = win.PP_HELP, bad = [];
for (const p of D.PATHS) if (!ROLES[p.id]) bad.push(`role ${p.id} has no topics`);
for (const [id, list] of Object.entries(ROLES)) {
  if (!D.PATHS.some(p => p.id === id)) bad.push(`role ${id} is not on the site`);
  if (new Set(list).size !== list.length) bad.push(`role ${id} repeats a topic`);
  list.filter(t => !TOPICS[t]).forEach(t => bad.push(`role ${id} names unknown topic ${t}`));
}
for (const id in win.PP_HELP.ALSO) if (!TOPICS[id]) bad.push(`ALSO names unknown topic ${id}`);
const urls = new Map();
for (const [id, t] of Object.entries(TOPICS)) {
  if (!t.name && !D.SKILLS[id]) bad.push(`topic ${id} has no name`);
  if (!Object.values(ROLES).some(l => l.includes(id))) bad.push(`topic ${id} is not used by any role`);
  if (t.terms.length < 3 || !t.idea || !t.ask) bad.push(`topic ${id} is incomplete`);
  if (!/^https:\/\//.test(t.read.url)) bad.push(`topic ${id}: reading link`);
  if (!/^[\w-]{11}$/.test(t.watch.id)) bad.push(`topic ${id}: video id`);
  if (!t.listen.url && !t.listen.show) bad.push(`topic ${id}: audio`);
  urls.set(t.read.url, id);
  urls.set(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${t.watch.id}`, id); // refuses videos that can't be embedded
  urls.set(t.listen.url || `https://podcasts.apple.com/in/podcast/id${t.listen.show}${t.listen.episode ? "?i=" + t.listen.episode : ""}`, id);
}
for (const k in D.SKILLS) if (!TOPICS[k]) bad.push(`skill ${k} has no topic`);
const SOC = win.PP_SOCRATIC;
for (const id in SOC) if (!TOPICS[id]) bad.push(`questions for unknown topic ${id}`);
for (const id in TOPICS) {
  const s = SOC[id];
  if (!s) { bad.push(`topic ${id} has no guiding questions`); continue; }
  if (s.steps.length !== 2 || s.look.length !== 3 || s.look.some(x => !x)) bad.push(`topic ${id}: needs 2 questions and 3 points to look for`);
  s.steps.forEach((q, i) => {
    if (!q.q || q.options.some(o => !o.text || !o.reply)) bad.push(`topic ${id}, question ${i + 1} is incomplete`);
    q.options.filter(o => !o.best && !o.reply.includes("?")).forEach(o => bad.push(`topic ${id}, question ${i + 1}: the reply to "${o.text}" must ask something`));
  });
}
(async () => {
  if (process.argv.includes("--links")) {
    const todo = [...urls];
    await Promise.all(Array.from({ length: 6 }, async () => {
      while (todo.length) {
        const [u, id] = todo.shift();
        try { const r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(20000) }); if (!r.ok) bad.push(`${id}: ${r.status} ${u}`); } catch (e) { bad.push(`${id}: no answer from ${u}`); }
      }
    }));
  }
  console.log(`${D.PATHS.length} roles, ${Object.keys(TOPICS).length} topics, ${urls.size} links`);
  if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
  console.log("All good.");
})();
