# Historical V7 verification record

For the current branch see [V8 verification](V8-BETA2-REPORT.md).

Baseline e9f91a7 passed all five original Node tests, the mock-DOM integration harness and the local equivalent of the Python workflow. See [plan and acceptance gates](PLAN.md).

## Checks performed for the beta

The local test environment used Linux, Node 24.22.3, Python 3.12 and headless Chromium 156 with Playwright. No release automation or hosted build was run.

| Check | Observed result |
|---|---|
| npm test | 12/12 passed including the five original tests. Additional coverage includes media provenance, shuffled keys, arithmetic and elapsed-time solutions, bilingual data, mastery, validation, staging references and security settings. |
| npm run integration | Passed task projection, simulated 40-mark JPEG scan, duplicate rejection, XLSX creation and PDF extraction. PDF.js prints Node legacy build and standard font warnings. |
| Browser media | Chromium decoded all 1,166 local illustrations. An eight-item exercise used a cropped uploaded image and local library art. The test reopened it from saved exams and checked images, page bounds and answer text in PDFs, inline images and description in both DOCX files and nonempty browser print output. |
| Browser classroom | A student task omitted key fields. A matching response graded at 100%. A remote image reference was rejected. A synthetic microphone verified record, stop, playback URL creation and discard. Exercise text moved into Listening. |
| Browser learning | All 100 activities restarted, reached completion and persisted a record in a deterministic run. Choice and ordering checks exercised error feedback. Tracing used keyboard steps and one separately injected touch path. All four custom formats opened and advanced through a round. |
| Accessibility and layouts | The selected WCAG 2 A/AA axe rules returned no violations in seven sampled states. Checked the library, Exam Studio, creator, both map languages, Arabic world and balloon play. Checked horizontal overflow at 320, 390, 768, 1024 and 1440 px in the teacher and child screens. |
| Offline | After installation the library, student, Kids Zone and legacy pages reopened offline. Saved media persisted. The harness observed no application requests to other HTTP hosts. |
| Deployment | Desktop staging and syntax check passed. A script-disabled clean desktop dependency install completed and electron-builder reported 26.18.0. Both npm audits reported zero known vulnerabilities. |

The browser run uses synthetic data, deterministic play choices, a local loopback server and simulated touch. This verifies representative paths and structural correctness. It does not evaluate whether every question is instructionally sound or whether a child can use it independently. The number of activities is distinct from the number of game modes. There is no empirical model of learning ability.

## Captures from the running app

[Library](screens/library.png) · [Illustrated paper](screens/illustrated.png) · [Worlds](screens/worlds.png) · [Arabic](screens/arabic.png) · [Phone width](screens/phone.png) · [Handwriting](screens/handwriting.png) · [Parent report with synthetic results](screens/parents.png)

![Arabic Kids Zone](screens/arabic.png)

## Outstanding verification

No native installer, GitHub Pages deployment, physical printout, real camera sheet, real microphone, installed speech voice, screen reader or physical iOS/Android device was validated. No claim of full WCAG conformance, formal curriculum compliance, complete pedagogical review, cross-browser parity, signing or production readiness is made.
