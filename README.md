# English Teacher Hub · V7.0.0-beta.1

**Next Generation Interactive Learning Edition**

Build an English assessment, create a game from the same material or give learners a bilingual practice space. The app runs from static files. There are no user accounts, ads, subscriptions, analytics services, API keys or paid inference calls.

![Teacher workspace with a grade library](docs/screens/library.png)

## Run locally

With Node 24, run `npm start` in this directory and open [the teacher workspace](http://127.0.0.1:8137/), [student assignments](http://127.0.0.1:8137/?student) or [Kids Zone](http://127.0.0.1:8137/?kids). No package installation is required for these pages. Opening index.html directly in a browser can block module imports. The standalone [Arabic generator](generator.html) and Python CLI remain available.

For a family tablet, open the site over HTTPS, let installation finish, test reopening offline, then use the browser's **Install** or **Add to Home Screen** action. See [installation, Windows packaging and reproducible checks](docs/INSTALL.md).

## What you can use

- **Exam Studio** builds papers and keys with local pictures and cropped uploads. KG and grades 1–12 have illustrated practice. Export PDF and DOCX, print, save, present flashcards or turn questions into a game.
- **Source Lab and Listening** extract selectable PDF or TXT text, draft gap fills locally, and support manual review. Listening uses installed voices. Optional browser recording provides a local replay.
- **Classroom** exchanges offline files. Grade student responses, check A4 answer sheets and export a two-sheet workbook. Keep the same teacher browser profile.
- **Game Creator** turns clues, words, pictures or edited exam questions into four practice formats. Portable teacher files include solutions.
- **Kids Zone** offers ten worlds and [100 activities](docs/ACTIVITIES.md) using 15 modes, English and Arabic navigation, keyboard and touch play, handwriting guides and local practice suggestions. Parents can export or reset progress.
- **The bank** retains all 6,048 V6 rows. There are 2,042 new illustrated grade assignments, with 862 distinct picture and prompt combinations across grades. [Grade counts and editorial caveats](docs/CONTENT.md) explain repeated material.
- **The picture library** contains 1,163 selected Twemoji illustrations and three original teaching diagrams. [Manifest](assets/manifest.json) · [Credits and licenses](docs/LICENSES.md)

![Kids Zone with ten worlds](docs/screens/worlds.png)

## Before using with a class

This is a review build. Back up returned responses and exported material before upgrades. Existing `eth5` exams and `eth.classes` activities remain on their original origin and profile. The paid V6 drafting route has been removed. No official curriculum mapping, pronunciation assessment or handwriting recognition is claimed. Review every paper and pilot the scanner before relying on marks. Files do not authenticate the learner and the child screen is a navigation aid. Supervise shared devices.

[Teacher and family guide](docs/GUIDE.md) · [Actual screenshots](docs/VERIFY.md) · [Architecture and cost](docs/ARCHITECTURE.md) · [Security](SECURITY.md) · [Roadmap](docs/ROADMAP.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md)

Original code remains under [MIT](LICENSE). Twemoji graphics © Twitter and contributors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), optimized and resized. Preserve attribution on shared materials.
