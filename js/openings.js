/* ProvenPath: real openings on Naukri and LinkedIn for each role. Loaded after js/app.js on jobs.html and the career pages.
   Both sites' terms bar deep links without their prior permission (https://www.naukri.com/termsconditions and
   https://www.linkedin.com/legal/user-agreement, December 2026), and bar copying their adverts. So each button copies the role's
   search words and opens the site's home page. Don't link to their search or job pages, or show their adverts here, without written permission. */
(function () {
  // Switched off on 28 December 2026 at Dr. Mahadev's request, until Naukri answers the permission request.
  // To switch on: set to true, bump this file's ?v= on jobs.html and the career pages, and mention it again in faq.html.
  const ON = false;
  const esc = PP.esc;
  const SITES = {
    naukri: { name: "Naukri", home: "https://www.naukri.com/", next: 'choose "Fresher" for experience' },
    linkedin: { name: "LinkedIn", home: "https://www.linkedin.com/", next: 'choose "Jobs". You need to be signed in to LinkedIn' }
  };
  // Search words for each role (ids from PATHS), pitched at the starting job an MBA fresher would apply for.
  const WORDS = {
    bd: "business development executive", fmcg: "FMCG sales officer", retail: "store manager trainee", sdr: "sales development representative",
    channel: "channel sales executive", presales: "presales consultant", kam: "key account executive", fss: "loan sales officer", bank: "bank relationship manager",
    pmm: "product marketing associate", brand: "brand executive", category: "category executive", mstrat: "marketing strategy associate", mr: "market research analyst",
    mktana: "marketing analyst", adv: "media planning executive", pr: "corporate communications executive", trade: "trade marketing executive", apm: "associate product manager",
    digital: "digital marketing executive", perf: "performance marketing executive", growth: "growth marketing associate", content: "content marketing executive",
    crm: "CRM marketing executive", ecom: "ecommerce executive", social: "social media executive", seo: "SEO executive",
    fa: "financial analyst", cf: "corporate finance analyst", er: "equity research associate", pm: "investment analyst", risk: "risk analyst",
    ca: "credit rating analyst", acct: "accounts executive", audit: "audit associate", credit: "credit analyst",
    hrbp: "HR generalist", ta: "talent acquisition executive", ld: "learning and development executive", cb: "compensation and benefits analyst",
    od: "organisation development executive", pa: "HR analytics", emprel: "industrial relations officer",
    scm: "supply chain executive", ops: "operations executive", proc: "procurement executive", demand: "demand planner", logi: "logistics executive",
    pgm: "project coordinator", qa: "quality executive",
    ba: "business analyst", da: "data analyst", mc: "management consultant", bi: "BI analyst", opsana: "supply chain analyst", riskana: "credit risk analyst", custana: "customer analytics"
  };

  function openingsBox(roleId) {
    const w = ON && WORDS[roleId]; if (!w) return "";
    return `<div class="note" data-plain><b>Find real openings</b><br>Search words for this role: <b>${esc(w)}</b>
      <div class="row" style="margin-top:8px">${Object.entries(SITES).map(([id, s]) => `<a class="btn small primary" href="${s.home}" target="_blank" rel="noopener" data-openings="${id}" data-role="${esc(roleId)}">Copy words and open ${s.name}</a>`).join("")}</div>
      <small class="muted" role="status">Paste the words into the site's search box. You apply there: Naukri and LinkedIn are separate websites.</small></div>`;
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-openings]"); if (!a) return;
    const site = SITES[a.dataset.openings], words = WORDS[a.dataset.role], said = a.closest(".note").querySelector("[role=status]");
    PP.track("openings_open", { site: a.dataset.openings, role: a.dataset.role });
    // The link opens by itself; if copying is refused, the words are still on the page to type.
    const failed = () => { said.textContent = `Your browser didn't copy the words. Type "${words}" into ${site.name}'s search box, then ${site.next}.`; };
    if (!navigator.clipboard) return failed();
    navigator.clipboard.writeText(words).then(() => { said.textContent = `Copied. Paste "${words}" into ${site.name}'s search box, then ${site.next}.`; }, failed);
  });
  PP.openingsBox = openingsBox;
})();
