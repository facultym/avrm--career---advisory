# ProvenPath

Career-fit learning and job readiness for MBA careers across nine domains: sales, marketing, finance, banking and financial services, HR, operations, business analytics, consulting and product management. Built on AVRM Career Advisory's courses, following the *AVRM Sales Academy Platform Overview* (December 2026).

ProvenPath takes each subscriber from "which career is right for me?" to "I've applied for it, with proof of skill".

## Run it

It is a static site with no build step. Serve the folder and open `index.html`:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

On the sign-in page, **Demo learner (Priya)** and **Demo creator (Dr Mahadev)** let you explore without creating an account. During the assessment, the demo learner has a **Fill demo answers** button.

## Pages and the subscriber flow

Each subscriber has their own account. The site sends them to the next step they haven't done yet:

| Step | Page | What happens |
|---|---|---|
| 0 | `index.html` | Public home page: the offer with a quick question, Dr. Mahadev (experience, figures and the honest promise), the five steps, the career areas, The Wellspring, the students' videos, questions |
| | `dr-mahadev.html` | Public page about Dr. Mahadev: beliefs beside students' words, career story, how the mentoring becomes ProvenPath, the students' videos (`css/mahadev.css`) |
| 1 | `login.html` | Create an account as a learner or a course creator, or sign in |
| 2 | `tour.html` | Six-slide welcome tour on the first visit |
| 3 | `assessment.html` | Consent, then interests (18), aptitude (6 timed), how you work (40 paired situations) and other people (16 ranking sets, both in `js/personal.js`), work situations (5 ranked), what you know (6), goals |
| 4 | `fit-report.html` | Strengths, a fit score for each of 5 paths with the full breakdown, a plan preview and the job the path leads to. **Make this my target job** builds the plan |
| 5 | `dashboard.html` | Live job readiness (50% job skills, 30% progress, 20% certificate), next lesson, week-by-week plan, skill scores and a "What changed" feed |
| 6 | `catalogue.html` | Courses grouped by career domain: Selling Skills (12 lessons), a 3-lesson foundation course for each other domain, Career Essentials, and "coming soon" courses for the studio |
| 7 | `lesson.html?id=…` | Three-scene presenter lessons with slides, captions, transcript, scrubbing, ±10s, voice; **Ask a doubt** and **Talk to the avatar** (3-minute session); a 5-question check-in that updates skills and adds a catch-up lesson after a weak result |
| 8 | `certificate.html?id=…` | Module and course certificates, checked against the learner's course records; anyone can verify by ID |
| 9 | `resume.html` | Resume that updates itself from course records, every field editable, live readiness, Download PDF (print) |
| 10 | `jobs.html` | Jobs ranked 60% skills, 25% path, 15% location, with the matched job pinned; **Close a skill gap**; resume tailoring with before and after for each change; apply; tracker (Saved, Applied, Interview, Offer) |
| — | `wellspring.html` | The Wellspring (study service): ask about a term, topic or job, or open a study guide for any role, with outside material to read, watch and hear. See [docs/WELLSPRING.md](docs/WELLSPRING.md) |
| — | `studio.html` | Creators: Course → Syllabus (PDF read in the browser) → AI outline → Presenter → Generate → Publish. Publishing adds the lesson to the catalogue and to matching learners' plans |
| — | `about.html` | AVRM Career Advisory: founder story, philosophy, objectives, the three pillars, experience timeline, expertise, FAQ, contact |
| — | `students.html` | Only for people in the `admins` table: everyone with an account, with contact details, progress and plan, and an Excel download. Read through the `students-list` function; assessment answers are not sent |
| — | `details.html` | Asks a student who registered earlier for the details missing from their account (every one is compulsory at sign-up) |
| — | `account.html`, `privacy.html` | Profile, retake assessment, download my data, delete my profile (DPDP Act) |

Code: `css/style.css`, `js/data.js` (course, assessment and job content), `js/app.js` (accounts, scoring, plan, readiness, certificates), `js/lesson.js`, `js/studio.js`, `js/config.js` (service connections).

## One site, each device

`js/app.js` marks the page with `data-device` (phone, tablet, computer) and `data-os` (ios, android, other); the "Devices" part at the end of `css/style.css` does the rest. A computer keeps the full layout. Touch screens get larger buttons and 16px fields. Tablets, and phones on their side, show text and picture side by side. Phones get a bar at the foot of the screen, in the iPhone or the Android manner. On every device, links inside a page that lead to another page open in a new tab, and the menu, footer and bottom bar stay in the same one, as do the steps of one task such as signing in, paying or a lesson (`opensNewTab` in `js/app.js`).

## What is real and what is a stand-in in this build

This build runs entirely in the browser so the whole flow can be reviewed now. Before launch:

- **Accounts and data** are kept in the browser's `localStorage`, so each subscriber's data lives on the device they used. Passwords are hashed but this is not production authentication. For launch, move accounts and records to a backend (the overview plans DynamoDB and S3 in AWS Mumbai, ap-south-1).
- **Certificate verification** works only in the same browser until records move to the server.
- **AI outline** in the studio uses a local outliner unless `aiOutlineEndpoint` in `js/config.js` points to an AI service (for example Amazon Bedrock behind an API).
- **Lesson doubts** answer by quoting the most relevant parts of the lesson. Connect an AI tutor to answer in full sentences.
- **Avatar video and live avatar** are shown as presenter + slide with the browser's voice. Connect the avatar video service to render real presenter video and live sessions.
- **Jobs** are samples with fictional company names, and applying to them is practice. `js/openings.js` holds a feature for real openings, switched off for now (`ON`): it gives search words for each role and opens the Naukri or LinkedIn home page. Their terms bar deep links and copied adverts without permission. Add search words there when you add a role.
- **Content** (lesson scripts, quizzes, situations) is draft and should be reviewed by AVRM before learners see it. The "How you work" questions and descriptions are original and not yet validated with learners. The 40 pairs count towards the fit score; the 16 ranking sets only shape the written description. Personality is shown in words, never as a score.

## Adding student testimonials

The home and About pages have a testimonials section. It stays hidden while there are no entries. To add one, edit `TESTIMONIALS` in `js/data.js`, then run `node tools/build-seo.js`:

```js
const TESTIMONIALS = [
  { name: "Full name", batch: "MBA 2019–21, CMS Business School", role: "Area Sales Manager, Company", quote: "In their own words…", linkedin: "https://www.linkedin.com/in/full-name", photo: "assets/testimonials/full-name.jpg" }
];
```

Use only real quotes, with each student's written permission (and separate permission for a photo). `linkedin` and `photo` are optional.

For a video, add `video`, `poster` (a still), `length` ("0:42") and, if you have the words, `captions` (a `.vtt` file). `quote` is then optional. The About page shows the still, and one sentence (`line`, or the `quote` if there is none) instead of the video. Never attach the `.vtt` to the video with `<track>`: an iPhone refused to play such videos. Prepare each phone video first, so it is small, evenly loud and carries no location data:

```sh
python3 tools/make-testimonial.py in.mov assets/testimonials/full-name.vtt assets/testimonials/full-name.mp4   # puts the subtitles in the picture
ffmpeg -ss 5 -i in.mov -frames:v 1 -q:v 3 full-name.jpg
```

This repository is public: get the student's permission before pushing their video.

## Hosting at provenpath.co.in

The site is static, so GitHub Pages can host it for free from this public repository. The `CNAME` file already names `provenpath.co.in`.

1. Merge the pull request into `main`.
2. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then branch `main` and folder `/ (root)`, and save.
3. At your domain registrar's DNS settings for `provenpath.co.in`, add:
   - Four `A` records for `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`
   - One `CNAME` record for `www` pointing to `facultym.github.io`
4. Back in **Settings → Pages**, enter `provenpath.co.in` as the custom domain if it isn't already shown. Once DNS has spread (minutes to a few hours), tick **Enforce HTTPS**.

## Search engines and AI assistants

Most AI crawlers don't run JavaScript, so `tools/build-seo.js` saves what each public page's scripts write into the page's own HTML. It also writes the share-preview tags, structured data, `sitemap.xml` and `llms.txt`.

After changing `js/data.js`, `js/domains.js` or any public page, run `node tools/build-seo.js` and commit the result. Don't edit anything between `<!--pre-->` or `<!-- seo:start -->` markers by hand. After a merge conflict inside those markers, take either side and run it again. A new public page has to be added to `PAGES` in that file. Pages that need sign-in stay `noindex`.

`courses.html` is the public list of courses (`catalogue.html` is for signed-in learners). `faq.html` answers common questions: keep its answers true when prices, courses or hiring partners change.

## Career domains

`js/domains.js` (loaded after `js/data.js`) holds the domain layer: 9 domains, 21 roles (paths) with fit weights, the skills for each domain, a foundation course per domain plus Career Essentials (resume, interviews, communication), 24 sample jobs with fictional companies, and the broader assessment (18 interests, 6 knowledge questions). A learner's plan is their domain's foundation course, then Career Essentials, plus one lesson for any skill their matched job asks for that those courses don't teach. All lesson and quiz text in it is a draft for review before launch.

## Accounts and subscriptions

`pricing.html` and `js/cloud.js` add plans, a paywall and subscription management. The server side is in `supabase/`: a database schema and Edge Functions for Razorpay Subscriptions, including webhooks. Until `supabaseUrl` is set in `js/config.js`, the site keeps accounts in the browser and runs a demo checkout. The paywall stays off until `payments.paywall` is set to `true`. Each payment gets a GST invoice (`js/invoice.js`, `invoice.html`, and `invoices.html` for the owner). Setup steps are in [docs/PAYMENTS.md](docs/PAYMENTS.md).

## The trail (assessment and fit report)

`js/assessment.js` presents the career-fit assessment one question at a time, as a walk from night to sunrise. `js/scene.js` draws the landscape and `css/trail.css` styles it, the sign-up step after it and the fit report. Questions stay in `data.js` and `personal.js`, and scoring in `app.js`. Three "discoveries" (after interests, how you work, and other people) are worded from the learner's own answers and never show a score.
