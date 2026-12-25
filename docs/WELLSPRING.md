# The Wellspring (study resources)

`wellspring.html` answers questions and gives every role a study guide. The library is `js/help-data.js`; the page is `js/wellspring.js`.

## How it works

- Each **topic** has a plain explanation, three terms, one question to test yourself, and one outside source each to read, watch and hear.
- Each **role** lists its topics in study order. The three Career Essentials topics are added to every role.
- A question is matched against the library's words in the browser. Nothing is generated, so an answer is always text that someone can review. A question with no match can be emailed to a mentor.
- "I understand this" is saved with the learner's account, or in the browser for a visitor.

## Changing the material

Edit the topic in `js/help-data.js`, then run:

```bash
node tools/check-help.js          # every role covered, nothing missing
node tools/check-help.js --links  # also opens each link; needs open internet access
node tools/build-seo.js
```

A new role in `js/domains.js` needs an entry in `ROLES`. Run the link check about once a month: outside pages move.

## Rules for outside material

- **Link or embed, never copy.** Many free textbooks, OpenStax and NPTEL among them, are licensed for non-commercial use only (CC BY-NC-SA), so their text can't be reproduced on a site that charges.
- **Keep videos outside any paid plan.** YouTube's developer policies (III.F.3) don't allow charging people to watch an embedded video. Keep this page open to everyone, or charge only for ProvenPath's own lessons.
- Don't download videos, pull out their sound, or cover the player.
- Players load only after a press, as `privacy.html` says.
