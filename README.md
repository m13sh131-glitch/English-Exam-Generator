# English Teacher Hub · 8.0.0-beta.3

Prepare an English lesson, edit an illustrated exam, run a private classroom round and turn reviewed results into targeted practice. The static app works without an account, paid API, subscription or model.

**Review build** · [Draft PR #2](https://github.com/m13sh131-glitch/English-Exam-Generator/pull/2) · [Verification and limitations](docs/V8-BETA2-REPORT.md) · [Remaining work](docs/ROADMAP.md)

![The V8 teacher library](docs/screens/workspace.png)

## Run a local copy

Use Node 24 from the repository directory. Run `npm start` and open [Teacher workspace](http://127.0.0.1:8137/), [Student](http://127.0.0.1:8137/?student) or [Kids Zone](http://127.0.0.1:8137/?kids). The standard server needs no package installation. Keep the same origin and browser profile for saved work. The [Arabic generator](generator.html) and Python CLI remain available.

Select **العربية** for Arabic controls and right-to-left navigation. Some detailed instructions and reports remain in English. File assignments, live students and Kids Zone each have a separate language setting. Use Search or Ctrl/Cmd+K to find tools, grades and saved exams. Choose **Import lesson** to start with text, or **My week** to plan. Wait for Offline ready and reopen in airplane mode before taking a device to class. See [setup, archives, troubleshooting and Windows](docs/INSTALL.md).

## Teaching workflows

- **Source Lab and Planner** read PDF selections, DOCX paragraphs and simple tables, Markdown and text. Check the source before generating drafts, a weekly lesson or a revision pack. Opt into local Tesseract for images and selected scanned PDF pages.
- **Exam Studio** edits prompts, keys, metadata and pictures. Build four seeded variants from one blueprint. Choose Design pages to lay out sections, columns, marks and writing space. Use Apply to exam to reuse the design in Studio. Export HTML, a visual PDF or editable Word pages. The visual PDF preserves page images. Use Print for selectable text. Word may reflow.
- **Classroom and Analytics** exchange offline files. Check participation against a roster of anonymous codes. Match the printed sheet to its activity, capture a photo and review every mark. Grid 2 supports external keys with two to five choices. Back up results privately. Review learner skills and open a targeted practice paper.
- **Classroom Live** optionally hosts a private-network competition from Node. The static alternative is single-device projection. See the [network guide](docs/CLASSROOM.md).
- **Presentations and Resources** support editable lessons with notes, offline HTML, a PowerPoint conversion script and previewed teacher packages. Search seven local examples by topic, grade or type. Review images, answers, license and authorship before sharing.
- **Practice** has 100 configurations across 15 named modes, ten bilingual worlds, a postcard mission route, guided strokes, family progress and seven creator formats including answer tiles and local dictation. The [activity inventory](docs/ACTIVITIES.md) separates activities from mechanics.
- **Optional local AI** sends only a selected passage through a loopback adapter to a separately installed engine. [Setup and limits](docs/LOCAL-AI.md). Review vocabulary pairs in Game Creator before play. The default tools use deterministic rules.
- **Content** retains 6,048 legacy items and 2,042 illustrated grade assignments. There are 862 distinct picture and prompt combinations across grades, 1,163 Twemoji pictures and three original teaching diagrams. [Content caveats](docs/CONTENT.md) · [Illustration manifest](assets/manifest.json)

![Measured page design](docs/screens/designer.png)

![Arabic teacher workspace](docs/screens/teacher-ar.png)

## Before class

Save edits and close other tabs. **Backups** exports the current teaching workspace, including private scores and answer keys. Keep a copy outside the browser and inspect the contents before a restore. [What is included](docs/PRIVACY.md).

Review drafts, grade suitability, layouts and every key. This project claims no official curriculum alignment, validated handwriting or pronunciation recognition, or real-world scanner accuracy. Reprint answer sheets for V8. Files do not authenticate learners. Supervise shared devices and use anonymous codes.

[Teacher, student and family guide](docs/GUIDE.md) · [Architecture](docs/ARCHITECTURE.md) · [Security](SECURITY.md) · [Privacy](docs/PRIVACY.md) · [Changes](CHANGELOG.md) · [Contribute](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md)

Original code remains [MIT](LICENSE). Twemoji graphics © Twitter and contributors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), optimized and resized. Preserve attribution in shared materials. [All notices](docs/LICENSES.md)
