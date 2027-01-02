# English Teacher Hub · 8.0.0-beta.4

[![Validate Teacher Hub](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/workflows/test.yml/badge.svg?event=pull_request)](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/workflows/test.yml)

Prepare an English lesson, edit an illustrated exam, run a private classroom round and turn reviewed results into targeted practice. The static app works without an account, paid API, subscription or model.

**Review build** · [Draft PR #2](https://github.com/m13sh131-glitch/English-Exam-Generator/pull/2) · [Verification and limitations](docs/V8-BETA4-REPORT.md) · [Remaining work](docs/ROADMAP.md)

![The V8 teacher library](docs/screens/workspace.png)

## Run a local copy

Use Node 24 from the repository directory. Run `npm start` and open [Teacher workspace](http://127.0.0.1:8137/), [Student](http://127.0.0.1:8137/?student) or [Kids Zone](http://127.0.0.1:8137/?kids). The standard server needs no package installation. Keep the same origin and browser profile for saved work. The [Arabic generator](generator.html) and Python CLI remain available.

Select **العربية** for Arabic controls and right-to-left navigation. Some detailed instructions and reports remain in English. File assignments, live students and Kids Zone each have a separate language setting. Use Search or Ctrl/Cmd+K to find tools, grades and saved exams. Choose **Import lesson** to start with text, or **My week** to plan. Wait for Offline ready and reopen in airplane mode before taking a device to class. See [setup, archives, troubleshooting and Windows](docs/INSTALL.md).

## Arabic Phonics World · عالم الحروف العربية

Launch from Library, Kids Zone or [the local map](http://127.0.0.1:8137/?phonics). Choose one of 28 destinations for seven sound cards, illustrated vocabulary, games and tracing. The sukun workshop combines paired listening, building and writing. All 418 bundled references and 14 optional Noura prompts require human review. Use the teacher studio to replace references. New private workspace backups include saved phonics data after confirmation. The separate phonics backup is also available. Keep both private.

[دليل المعلّم](docs/ARABIC-PHONICS-GUIDE.md) · [Activity and print guide](docs/ARABIC-PHONICS-REPORT.md) · [Audio audit](docs/ARABIC-PHONICS-AUDIO-AUDIT.md)

![Baa cards and pond](docs/screens/phonics-pond.png)

## Recover a written draft

Open Classroom and expand Written assessment. A saved draft requires review before editing. Select a different activity slot when needed. Undo and redo are available within this session. Drafts include private rubrics and stay outside workspace backups. Use the private download if a write fails. See [data retention](docs/PRIVACY.md).

## Review teaching materials

[Independent review packets](docs/EDUCATOR-REVIEW.md) support local blind readings and reconciliation. The [question audit](docs/BANK-AUDIT.md) shows the open verification gap. Backups can now reconcile an older gradebook edit after you verify the downloaded copy. See [private data and recovery](docs/PRIVACY.md).

## Try a sample class

Choose **Try a sample class** on the library page. Compare two weeks for 14 fictional codes, select one learner, build a revision paper and answer a question. Press Escape to leave. Demo results stay in memory. No roster, login or textbook is needed.

![Class report with fictional learners and a revision exercise](docs/screens/demo.png)

## Teaching workflows

- **Source Lab and Planner** read PDF selections, DOCX paragraphs and simple tables, Markdown and text. Check the source before generating drafts, a weekly lesson or a revision pack. Opt into local Tesseract for images and selected scanned PDF pages.
- **Exam Studio** edits prompts, keys, metadata and pictures. Build four seeded variants from one blueprint. Choose Design pages to lay out sections, columns, marks and writing space. Use Apply to exam to reuse the design in Studio. Export HTML, a visual PDF or editable Word pages. Designed PDFs preserve page images and include a searchable word layer. Check mixed-language copy order. Word may reflow.
- **Classroom and Analytics** exchange offline files. Check participation against a roster of anonymous codes. Match the printed sheet to its activity, capture a photo and review every mark. Use 1–100 questions with two to five choices on external papers. For writing, matching and short answers, create a teacher-marked paper with a private rubric. Back up results privately. Review learner skills and open a targeted practice paper.
- **Classroom Live** optionally hosts a private-network competition from Node. The static alternative is single-device projection. See the [network guide](docs/CLASSROOM.md).
- **Presentations and Resources** support editable lessons with notes, offline HTML, a PowerPoint conversion script and previewed teacher packages. Search 31 local examples by topic, grade or type. Review images, answers, license and authorship before sharing.
- **Practice** has 100 configurations across 15 named modes, ten bilingual worlds, a postcard mission route, guided strokes, family progress and seven creator formats including answer tiles and local dictation. The [activity inventory](docs/ACTIVITIES.md) separates activities from mechanics.
- **Optional local AI** sends only a selected passage through a loopback adapter to a separately installed engine. [Setup and limits](docs/LOCAL-AI.md). Review vocabulary pairs in Game Creator before play. The default tools use deterministic rules.
- **Content** includes 8,102 [audited assignments](docs/BANK-AUDIT.md) including 12 new reading drafts. Formal educator approvals remain at zero. There are 862 distinct picture and prompt combinations across grades, 1,163 Twemoji pictures and three original teaching diagrams. [Content caveats](docs/CONTENT.md) · [Illustration manifest](assets/manifest.json)

![Measured page design](docs/screens/designer.png)

![Arabic blueprint controls with English questions](docs/screens/blueprint-ar.png)

## Platform checks

| Platform | Evidence and limits |
|---|---|
| Chromium on Linux | Full browser regression, offline archives, migration and loopback services |
| Firefox and WebKit on Linux | Automated offline, RTL, keyboard and sample-class checks. WebKit here does not test Apple hardware |
| Windows x64 | Unsigned Electron NSIS review build. See [native run details](docs/V8-BETA4-REPORT.md) before installing |
| Phones and tablets | Simulated touch and narrow layouts. Physical camera, pen and assistive technology trials pending |
| Linux and macOS desktop packages | Build targets only for this review |

[Requirement and feature status](docs/V8-TRACEABILITY.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Developer guide](docs/EXTENSIONS.md) · [Performance](docs/PERFORMANCE.md) · [Bank audit](docs/BANK-AUDIT.md)

## Before class

Save edits and close other tabs. **Backups** exports the current teaching workspace, including private scores and answer keys. Keep a copy outside the browser and inspect the contents before a restore. [What is included](docs/PRIVACY.md).

Review drafts, grade suitability, layouts and every key. This project claims no official curriculum alignment, validated handwriting or pronunciation recognition, or real-world scanner accuracy. Reprint answer sheets for V8. Files do not authenticate learners. Supervise shared devices and use anonymous codes.

[دليل المعلم والطالب](docs/GUIDE-AR.md) · [Teacher, student and family guide](docs/GUIDE.md) · [Architecture](docs/ARCHITECTURE.md) · [Security](SECURITY.md) · [Privacy](docs/PRIVACY.md) · [Changes](CHANGELOG.md) · [Contribute](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md)

Original code remains [MIT](LICENSE). Twemoji graphics © Twitter and contributors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), optimized and resized. Preserve attribution in shared materials. [All notices](docs/LICENSES.md)
