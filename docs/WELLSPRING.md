# The Wellspring (guided learning, a ProvenPath service)

`wellspring.html` answers questions and gives every role a study guide. The library is `js/help-data.js`, the guiding questions are `js/socratic-data.js` and the page is `js/wellspring.js`.

## How it works

- Each **topic** has a plain explanation, three terms, one question to test yourself, and one outside source each to read, watch and hear.
- Each topic is taught **by asking**. Two questions with choices lead to the idea, then the student answers the topic's own question in writing and checks it against three points. Only then does the explanation open. "Skip the questions" is always there.
- The page calls this **guided learning** (Dr. Mahadev, 2026-12-29). Each topic has four steps: Think, Understand, Go deeper, Next topic. After "I understand this" the guide offers the next topic for that job.
- A choice with a gap gets a question back, never "wrong" and never the right answer.
- What a student writes stays on the page. It is not saved or sent, unless they press "Ask a mentor", which puts it in their own email.
- Each **role** lists its topics in study order. The three Career Essentials topics are added to every role.
- A question is matched against the library's words in the browser. Nothing is generated, so an answer is always text that someone can review. A question with no match can be emailed to a mentor.
- **Access** (Dr. Mahadev, 2026-12-29): a ProvenPath account opens everything. A visitor sees every guide and can take the first topic of each (`TASTE` in `js/wellspring.js`). The check is in the browser only.
- `js/wellspring-link.js` connects it to the rest of the site: the dashboard card, lesson topics and saved progress. Marks here never change skill or readiness scores.
- "I understand this" is saved with the learner's account, or in the browser for a visitor.

## Changing the material

Edit the topic in `js/help-data.js`, then run:

```bash
node tools/check-help.js          # every role covered, nothing missing
node tools/check-help.js --links  # also opens each link; needs open internet access
node tools/build-seo.js
```

A new role in `js/domains.js` needs an entry in `ROLES`. Run the link check about once a month: outside pages move.

### Writing guiding questions

- Start from a situation the student can picture, not from a definition.
- The best answer is written first in the file; the page mixes the order. Keep the three choices alike in length and tone, and each one something a sensible student might say.
- The reply to another choice must ask something that shows the gap (the check fails without a question mark).
- The three points to look for answer `ask` in `js/help-data.js`. Change them together, and check the arithmetic.

## Rules for outside material

- **Link or embed, never copy.** Many free textbooks, OpenStax and NPTEL among them, are licensed for non-commercial use only (CC BY-NC-SA), so their text can't be reproduced on a site that charges.
- **Keep videos outside any paid plan.** YouTube's developer policies (III.F.3) don't allow charging people to watch an embedded video. A free ProvenPath account opens The Wellspring; never make it need a paid plan. Charge only for ProvenPath's own lessons.
- Don't download videos, pull out their sound, or cover the player.
- Players load only after a press, as `privacy.html` says.
