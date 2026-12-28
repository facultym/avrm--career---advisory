/* ProvenPath: real openings on Naukri for each role. Loaded after js/app.js on jobs.html and the career pages.
   Naukri's terms (https://www.naukri.com/termsconditions, read 2026-12-28) bar deep links without prior permission from its owner,
   Info Edge, and bar copying its adverts. So the button copies the role's search words and opens Naukri's home page.
   Don't link to its search or job pages, or show its adverts here, without written permission. */
(function () {
  const esc = PP.esc, HOME = "https://www.naukri.com/";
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

  function naukriLink(roleId) {
    const w = WORDS[roleId]; if (!w) return "";
    return `<div class="note" data-plain><b>Real openings on Naukri</b><br>Search words for this role: <b>${esc(w)}</b>
      <div class="row" style="margin-top:8px"><a class="btn small primary" href="${HOME}" target="_blank" rel="noopener" data-naukri="${esc(roleId)}">Copy words and open Naukri</a></div>
      <small class="muted" role="status">Paste the words into Naukri's search box and choose "Fresher" for experience. You apply on Naukri, which is a separate website.</small></div>`;
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-naukri]"); if (!a) return;
    const words = WORDS[a.dataset.naukri], said = a.closest(".note").querySelector("[role=status]");
    PP.track("naukri_open", { role: a.dataset.naukri });
    // The link opens by itself; if copying is refused, the words are still on the page to type.
    const failed = () => { said.textContent = `Your browser didn't copy the words. Type "${words}" into Naukri's search box.`; };
    if (!navigator.clipboard) return failed();
    navigator.clipboard.writeText(words).then(() => { said.textContent = `Copied. Paste "${words}" into Naukri's search box and choose "Fresher" for experience.`; }, failed);
  });
  PP.naukriLink = naukriLink;
})();
