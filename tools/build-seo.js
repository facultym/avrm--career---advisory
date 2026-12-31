#!/usr/bin/env node
/* ProvenPath: makes the public pages readable by search engines and AI assistants.

   Most AI crawlers don't run JavaScript, so text that js/ writes into a page is invisible to them.
   This opens each public page in a browser as a signed-out visitor and saves what the page wrote back into
   its HTML, between <!--pre--> markers. It also writes the share-preview tags, structured data, sitemap.xml
   and llms.txt. In a visitor's browser the page's own scripts still run and replace the saved text.

   Run after changing js/data.js, js/domains.js or any public page:  node tools/build-seo.js
   Needs Playwright with Chromium. */
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), SITE = "https://provenpath.co.in/";
const TODAY = new Date().toISOString().slice(0, 10);

const CAREERS = ["sales", "marketing", "digital", "finance", "hr", "operations", "analytics"].map(d => `career-${d}.html`);
// Public pages, and the elements their scripts fill in.
const PAGES = { "index.html": ["steps", "track-list", "testimonial-list"], "dr-mahadev.html": ["testimonial-list"], "about.html": ["testimonial-list", "faq-list"], "assessment.html": [], "courses.html": ["app"], "faq.html": ["faq"], "wellspring.html": ["app"], "about-wellspring.html": ["app"],
  ...Object.fromEntries(CAREERS.map(c => [c, ["app"]])), "privacy.html": [], "terms.html": [], "refund.html": [] };

const ORG = SITE + "#organization", PERSON = SITE + "dr-mahadev.html#dr-avr-mahadev";
const organization = {
  "@type": "EducationalOrganization", "@id": ORG, name: "ProvenPath", alternateName: "ProvenPath by AVRM Career Advisory", url: SITE,
  logo: SITE + "assets/provenpath-logo.png", image: SITE + "assets/og-provenpath-career-courses.jpg",
  description: "A career-development programme for MBA students and early-career professionals in India: a career-fit assessment, The Wellspring guided learning service, courses and job preparation.",
  parentOrganization: { "@type": "Organization", name: "AVRM Career Advisory" }, founder: { "@id": PERSON },
  email: "handhold@provenpath.co.in", telephone: "+91-98860-40649",
  address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressRegion: "Karnataka", addressCountry: "IN" }, areaServed: "IN",
  sameAs: ["https://www.linkedin.com/company/provenpath-india/"]
};
const person = {
  "@type": "Person", "@id": PERSON, name: "Dr. AVR Mahadev", honorificPrefix: "Dr.", sameAs: ["https://www.linkedin.com/in/dr-mahadev"], jobTitle: "Founder Director", worksFor: { "@type": "Organization", name: "AVRM Career Advisory" },
  image: SITE + "assets/dr-avr-mahadev.jpg", url: SITE + "dr-mahadev.html", knowsLanguage: ["en", "hi", "kn", "ta", "te"],
  knowsAbout: ["Sales", "Marketing", "Career development", "MBA placements", "Psychometric career profiling"]
};
const url = p => SITE + (p === "index.html" ? "" : p);

function structuredData(file, info) {
  const page = { "@type": "WebPage", "@id": url(file), url: url(file), name: info.title, description: info.description, inLanguage: "en-IN", isPartOf: { "@id": SITE + "#website" }, publisher: { "@id": ORG } };
  const crumbs = name => ({ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE }, { "@type": "ListItem", position: 2, name, item: url(file) }] });
  const graph = [page];
  if (file === "index.html") graph.push({ "@type": "WebSite", "@id": SITE + "#website", url: SITE, name: "ProvenPath", inLanguage: "en-IN", publisher: { "@id": ORG } }, organization, person);
  if (file === "about.html") { page["@type"] = "AboutPage"; graph.push(organization, person); }
  if (file === "dr-mahadev.html") { page["@type"] = "ProfilePage"; page.mainEntity = { "@id": PERSON }; graph.push(organization, person); }
  if (file === "faq.html") page["@type"] = "FAQPage", page.mainEntity = info.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }));
  if (file === "courses.html") graph.push({ "@type": "ItemList", itemListElement: info.courses.map((c, i) => ({ "@type": "ListItem", position: i + 1,
    item: { "@type": "Course", url: `${url(file)}#${c.id}`, name: c.title, description: c.blurb, provider: { "@type": "Organization", name: "ProvenPath", url: SITE } } })) });
  if (file !== "index.html") graph.push(crumbs(info.title.split(" · ")[0]));
  // Sample jobs are illustrative, so they are never marked up as JobPosting.
  return { "@context": "https://schema.org", "@graph": graph };
}

const attr = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const unattr = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8"), write = (f, s) => fs.writeFileSync(path.join(ROOT, f), s);

// The card LinkedIn and WhatsApp show when a page is shared, where it should differ from the search title.
// LinkedIn keeps a copy of the picture by its address: give a new picture a new file name.
const SHARE = { "index.html": { title: "Discover your career. Etch the path to your dream start.", description: "Take a 20-minute career-fit assessment, see which jobs suit you and why, and follow a learning plan for the job you choose." } };

function setHead(html, file, info) {
  const share = SHARE[file] || { title: info.title.replace(/^ProvenPath · /, ""), description: info.description };
  const block = `  <!-- seo:start (written by tools/build-seo.js) -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="ProvenPath">
  <meta property="og:locale" content="en_IN">
  <meta property="og:title" content="${attr(share.title)}">
  <meta property="og:description" content="${attr(share.description)}">
  <meta property="og:url" content="${url(file)}">
  <meta property="og:image" content="${SITE}assets/og-provenpath-career-courses.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="ProvenPath: Discover your career. Etch the path to your dream start.">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${JSON.stringify(structuredData(file, info)).replace(/</g, "\\u003c")}</script>
  <!-- seo:end -->
`;
  html = html.replace(/ *<!-- seo:start[\s\S]*?<!-- seo:end -->\n/, "");
  return html.replace("</head>", () => block + "</head>");
}

// Puts saved markup into the element with this id. Works on an empty element, on plain text, or on earlier saved markup.
function setInner(html, id, inner) {
  const open = new RegExp(`<(\\w+)[^>]*\\bid="${id}"[^>]*>`).exec(html);
  if (!open) throw new Error(`No element #${id}`);
  const from = open.index + open[0].length, rest = html.slice(from), end = "<!--/pre-->";
  const len = rest.startsWith("<!--pre-->") ? rest.indexOf(end) + end.length : rest.indexOf(`</${open[1]}>`);
  if (!rest.startsWith("<!--pre-->") && /</.test(rest.slice(0, len))) throw new Error(`#${id} already holds hand-written markup`);
  return html.slice(0, from) + "<!--pre-->" + inner + end + rest.slice(len);
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "text/plain" }); r.end(fs.readFileSync(f));
});

(async () => {
  await new Promise(ok => server.listen(0, "127.0.0.1", ok));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch(), results = {};
  for (const [file, ids] of Object.entries(PAGES)) {
    const page = await browser.newPage(), errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.route(u => !u.href.startsWith(base), r => r.abort());
    await page.goto(base + file, { waitUntil: "load" });
    results[file] = await page.evaluate(ids => {
      // The saved pages keep the plain word ProvenPath; js/app.js turns it into the logo in the browser.
      document.querySelectorAll(".pp-word").forEach(w => w.replaceWith("ProvenPath"));
      const PPD = window.PP && PP.D, text = el => el.textContent.replace(/\s+/g, " ").trim();
      return {
        inner: Object.fromEntries(ids.filter(id => id !== "faq").map(id => [id, document.getElementById(id).innerHTML.replace(/<!--\/?pre-->/g, "")])),
        jobs: (document.querySelector("[data-jobs]") || {}).innerHTML,
        areas: (document.querySelector("[data-areas]") || {}).innerHTML,
        footer: (document.getElementById("footer") || {}).innerHTML,
        faq: [...document.querySelectorAll("#faq h3")].map(h => [text(h), text(h.nextElementSibling)]),
        courses: [...document.querySelectorAll("article.card[id]")].map(c => ({ id: c.id, title: text(c.querySelector("h3")), blurb: text(c.querySelector("p")) })),
        domains: PPD && PPD.DOMAINS.map(d => ({ id: d.id, title: d.title, blurb: d.blurb, roles: PPD.PATHS.filter(p => p.domain === d.id).map(p => p.title) }))
      };
    }, ids);
    if (errors.length) throw new Error(`${file}: ${errors.join("; ")}`);
    await page.close();
  }
  await browser.close(); server.close();

  for (const [file, ids] of Object.entries(PAGES)) {
    let html = read(file); const r = results[file], before = html;
    r.title = unattr(/<title>(.*?)<\/title>/.exec(html)[1]);
    r.description = unattr(/<meta name="description" content="(.*?)">/.exec(html)[1]);
    for (const id of ids) if (id !== "faq") html = setInner(html, id, r.inner[id]);
    if (file === "faq.html") for (const k of ["areas", "jobs"]) html = html.replace(new RegExp(`(<span data-${k}>)[\\s\\S]*?(</span>)`), (m, a, b) => a + r[k] + b);
    if (r.footer) html = setInner(html, "footer", r.footer.replace(/<!--\/?pre-->/g, ""));
    html = setHead(html, file, r);
    if (html !== before) write(file, html);
    r.changed = html !== before;
  }

  // Keep a page's date in the sitemap unless the page changed.
  const old = fs.existsSync(path.join(ROOT, "sitemap.xml")) ? read("sitemap.xml") : "";
  const was = f => (new RegExp(`<loc>${url(f).replace(/[.]/g, "\\.")}</loc><lastmod>([\\d-]+)`).exec(old) || [])[1];
  write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    Object.keys(PAGES).map(f => `  <url><loc>${url(f)}</loc><lastmod>${results[f].changed ? TODAY : was(f) || TODAY}</lastmod></url>\n`).join("") + `</urlset>\n`);

  const home = results["index.html"];
  write("llms.txt", `# ProvenPath

> ${home.description}

ProvenPath (provenpath.co.in) is for MBA students and early-career professionals in India. The founder is Dr. AVR Mahadev of AVRM Career Advisory, Bengaluru. It is not a placement agency and does not guarantee jobs. Jobs shown on the site are samples with illustrative company names.

## Main pages

${["dr-mahadev.html", "about.html", "faq.html", "assessment.html", "courses.html", "wellspring.html", "about-wellspring.html"].map(f => `- [${results[f].title.split(" · ")[0]}](${url(f)}): ${results[f].description}`).join("\n")}

## Career areas and roles

${home.domains.map(d => `- [${d.title}](${url(`career-${d.id}.html`)}): ${d.blurb} Roles: ${d.roles.join("; ")}.`).join("\n")}

## Contact

- Email: handhold@provenpath.co.in
`);
  console.log(Object.entries(results).map(([f, r]) => `${r.changed ? "updated  " : "unchanged"} ${f}`).join("\n"));
})().catch(e => { console.error(e); process.exit(1); });
