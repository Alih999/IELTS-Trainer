# IELTS trainer

Practice for IELTS Academic and General Training: phrases to read aloud, writing lessons with model answers, listening and reading drills, spaced review and progress by skill. All tasks and texts are original.

There are two versions of one app.

| | Online, inside Claude | Phone app (this site) |
|---|---|---|
| Works without internet | No | Yes |
| Lessons, phrase review, starter tests, model answers | Yes | Yes |
| New tests, marking, tutor | Directly | Through your Claude app: copy a request, paste the answer back |

**Install:** open the site in Chrome on Android and choose **Install app**. Progress moves between the versions under **Progress**, **Move my progress**.

## Files

No framework. `app.js` holds the screens, `phone.js` what only the phone app needs, `coach.js` the tutor prompt, `vis.js` the charts. The lessons are in `topics.js`, `writing.js`, `skills.js` and `data.js`. Keep existing ids and the order of phrases, because saved reviews point to them.

- `node --test tests/data.test.js` checks the lessons.
- `node tools/build-pwa.js` makes the phone app in `pwa/`. GitHub Actions does this on every push to `main`.
- `node tests/phone.js` installs the built app in Chrome and tests it without a network. It needs Playwright.

This repository is public. Never add personal data, book pages or book audio.

Fonts: Lexend and Figtree, SIL Open Font License.
