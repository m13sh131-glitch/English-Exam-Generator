# English Teacher Hub 8.0.0-beta.1 · Owner review

[Draft pull request #2](https://github.com/m13sh131-glitch/English-Exam-Generator/pull/2) · [Successful GitHub run](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53020053458) · [Milestone record](V8-PROGRESS.md) · [Continuation plan](ROADMAP.md)

**Status** · A working beta for evaluation. Several parts of the full V8 specification remain experimental or partial. No merge, production deployment, release, native app publication or code signing was performed. The base is the verified V7 merge e63f151 on main. Feature work is isolated on feature/v8-intelligent-education. The previous public release found in the repository was v5.1.0-beta.1. Pages was serving main from the root with HTTPS.

This historical report covers beta.1. The [beta.2 review](V8-BETA2-REPORT.md) and [continuation log](V8-CONTINUATION.md) track subsequent work.

## 1 · Implemented workflows

| Area | Where to try it |
|---|---|
| Lessons | Source Lab reads selected PDF pages, DOCX paragraphs and basic tables, Markdown, TXT or pasted text. It provides chapter or page choice, cancellation, correction and source-linked gap-fill and vocabulary drafts. The explicit local OCR mode accepts PNG and JPEG. |
| Preparation | Planner saves weekly class lessons, objectives, strategies, homework and assessments. Reuse a lesson, print, export and recover. Editable revision text includes matching, cloze and true/false exercises. |
| Assessment | Exam Studio supports editing and review flags. Select quotas by skill, difficulty and type. Generate four deterministic permutations with a shared selection and exact keys. Use metadata to inspect evidence and explanations. |
| Page design | Design pages measures rendered content, places whole questions into columns, accepts section headings, drag and button movement, picture crop and sizing, page breaks, marks, answer lines, logo, header, footer, simple table, margins, compact spacing, grayscale, orientation and A4 or Letter paper. Save settings, undo, redo, recover and export. |
| Grading | Classroom saves original keys and exchanges student files. Scanner checks projected activity bits, samples rows, flags ambiguity and requires review. Private gradebook backup validates all records before replacement. |
| Analysis | Analytics displays bands, mean, median, population standard deviation, choice counts, skill cards, learner history, missing codes and item-rest correlations. Print the current report, export CSV or XLSX or build a revision exam. |
| Live competition | Separate Node teacher and student interfaces, opt-in IPv4 binding, code and QR, nickname and team choice, server timing and scoring, polling, reconnection, duplicate rejection, reveal and CSV. The static version supports one-device projection. |
| Learning | 100 existing configurations in 15 named modes, ten bilingual worlds and a new postcard route. The creator now offers five formats including typed recall. Tracing, local voice choice, repetition, recording comparison and waveform display are available with compatible devices. |
| Optional model | Fixed-loopback Ollama adapter with discovery, capability checks, bounded streaming, cancellation and validation. Eight task choices. Questions go through Source Lab review. |
| Teaching resources | Edit, present and export interactive HTML. A separate Python converter writes PPTX with editable text. Resources checks version, author, license, digest, bounds and duplicates before installation. One original example is bundled. |
| Foundation | Generated lightweight library, keyboard search and theme controls, scoped static cache migration, IndexedDB snapshots, preserved legacy storage, review archives, PR workflow and manual Windows workflow. |

## 2 · Partially implemented features

- Source extraction limits each import to 16 MB, 100 pages and 60,000 characters. DOCX reads the main part, with basic tables only. PDF reading is sequential. Image OCR requires the separately installed loopback service. The chapter list uses headings. Rules detect some structural and language problems. They do not validate factual correctness, infer calibrated difficulty or resolve semantic ambiguity. The review workflow depends on teachers. Sections and keys need review after shuffling.
- The page designer uses block layout. Custom formatting is preserved in HTML, browser print and the project file. The simplified direct PDF and DOCX renderers retain independent pagination. Custom paper marks do not weight digital grading. Template and autosave slots are local. Very long blocks can require an edit before export.
- The experimental scanner supports 1–40 four-choice rows. V8 requires a fresh sheet, including when using an existing activity. The identifier is the first 32 bits of an activity UUID with framing marks. It matches versions only through separately frozen activities. Collisions are possible. The fill gap is a contrast measure, not a calibrated probability. Phone capture is browser-dependent.
- Analytics uses recorded codes across activities. It has no authoritative class roster, statistical test of version equivalence or longitudinal enrollment tracking. It reuses missed items. Skill colors and 80% suggestions are descriptive. Blanks count as incorrect. Discrimination is the correlation of item success with total correct on the other items. It is hidden below ten submissions and when either variance is zero.
- Live mode polls HTTP. A single room holds at most 60 seats and expires after two hours. This is an unencrypted, low-stakes activity on a trusted network. A minimal single-device reveal mode remains on static hosts. Live results are separate from gradebook records.
- The adventure route uses the existing world map and skill games. Guided stroke feedback measures proximity, traversal and backward movement. Replay covers a recent stroke during practice. The recording waveform depends on browser decoding. Arabic support is concentrated in Kids Zone, letter forms and compatible input and voice tools. Teacher navigation remains English.
- The model client consumes streaming output and displays progress, then exposes validated drafts. Non-question tasks return reviewable plain text. Static hosting and Electron have no direct adapter. A trusted local runtime with cloud services disabled is essential.
- Package authoring differs by type. The reader accepts exams, worksheets, games, flashcards, lessons, illustrations and presentations. The catalog has a single lesson. Hashes provide integrity checks, with no identity or copyright guarantee. Backups are per feature. Saved records remain subject to browser quotas and simultaneous edits.

## 3 · Missing or unverified

No native Windows installer was built in this Linux environment. There is no native iOS or Android app, embedded Electron LAN host, direct continuous camera preview, variable-choice sheet layout, automated scanned-PDF OCR, validated handwriting or speech recognition, all-in-one workspace migration, complete teacher RTL localization, freely positioned design canvas, curated multi-package catalog or automatic semantic answer verification. Native PPTX layout fidelity, local model inference, curriculum alignment and full WCAG 2.2 AA conformance remain unverified. See [ordered next steps](ROADMAP.md).

## 4 · Actual checks

The baseline passed 12 Node tests, integration, Python assertions, Chromium regression and desktop staging before edits. The application at c680bd6 passed local tests and the [GitHub PR job](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53020053458). An earlier PR job exposed the scanner controller initialization regression. It was fixed and the failed path rerun. The local environment used Linux, Node 24.22.3, Python 3.12 and system Chromium 156.0.8078.79.

| Test | Observed result |
|---|---|
| npm test | 21/21. Includes seeded sizes 1–100, content, invalid files, storage corruption, class data, statistics, local model validation, live state, HTTP controls and synthetic OMR. |
| npm run integration | Passed file round trip, 40 JPEG marks, duplicates, Excel export and PDF extraction. PDF.js emitted standard-font and Node legacy warnings. An independent openpyxl read found Scores with three rows and Questions with 41 including headings. |
| Python CLI | Generated exam and answer key. Workflow asserted 12 answers and three of each key letter. |
| tests/browser.py | All 1,166 pictures decoded. All 100 activity configurations completed and restarted. Passed game previews, typed recall, pause, synthetic microphone, recording discard, touch tracing, Arabic direction, axe samples, task grading, image-aware PDF and Word downloads, persistence, layout sweep, offline routes and network boundary assertions. |
| tests/studio.py | Passed Word table and PDF selection, Markdown, review, A–D switching, edit history, saved project and nonempty Letter PDF pages. The local run also read a synthetic image with installed English Tesseract. Planner restore and axe, absent AI engine, catalog duplicate, HTML interaction, deck reinstall, editable 25-slide PPTX with JPEG and teacher notes all passed. |
| tests/offline.py | Preserved unrelated cache on migration. Passed offline worker registration, wrong ID rejection, unresolved mark blocking, gradebook restore, learner filter, CSV, revision selection, offline catalog and seven routes at 320, 768 and 1,280 px. |
| tests/live.py | Two Chromium contexts on loopback joined, answered, reloaded, reconnected, revealed, exported and closed. No physical network claim. |
| tests/archive.py | A separate extracted-ZIP test caught the missing worker script in earlier artifacts. After the packaging fix both ZIPs contained the worker. The extracted web ZIP passed first installation, offline teacher, student, Kids Zone and Arabic generator routes and the empty designer recovery entry from a nested Pages-style path. |
| Synthetic scanner | Six generated sheets covering base, rotated, sideways, blur, lighting gradient and perspective. 222/222 intentional single marks matched. All 18 intentionally blank, faint or multiple rows flagged. Wrong ID and obscured corner rejected. These controlled fixtures cannot estimate field accuracy. |

Firefox and WebKit binaries were unavailable. Automated touch and microphone tests used synthetic input. Remaining checks include real printers, shadows, erasures, camera orientation, phones, pens, tablets, local Arabic OCR data, actual voices and microphones, native installers, full keyboard and screen reader audits, high zoom, LAN concurrency and a real offline model. No physical or classroom pilot was run.

## 5 · Builds and review artifacts

Pinned root install, asset and catalog regeneration, desktop staging, desktop dependency installation with lifecycle scripts disabled, Electron main syntax, electron-builder 26.18.0 availability and archive integrity passed. Use only the latest build containing tests/archive.py. Earlier CI artifacts omit the service worker script even though repository-based tests passed. The corrected archives include 64 web and 67 desktop-source files. The web ZIP is the static application. The desktop-source ZIP needs Electron installation and packaging on a compatible host. Neither contains a native installer or private data. Use [installation and build instructions](INSTALL.md).

## 6 · Local performance

Seven clean Chromium contexts per revision, loopback HTTP, same machine, service worker blocked. Medians from tests/perf.py.

| Measurement | V7 | V8 |
|---|---:|---:|
| Navigation loadEventEnd | 359.2 ms | 198.2 ms |
| Encoded subresources excluding main HTML | 3,464,931 bytes | 112,215 bytes |
| Browser-reported JS heap at sample | 10,761,716 bytes | 2,812,769 bytes |

The V8 first page loads a generated cover subset. Most code and data move to first tool use, and the full offline cache is still populated separately. These numbers describe initial library load only. They do not establish total downloaded bytes, a hardware-independent speedup or a memory ceiling. No reliable per-operation performance budget was measured for every pipeline.

## 7–9 · Security, licenses and cost

[Threat model](../SECURITY.md) · [Retention](PRIVACY.md) · [License inventory](LICENSES.md) · [Architecture](ARCHITECTURE.md)

Both root and desktop npm audits reported zero known vulnerabilities. This excludes vendored PDF.js, Python dependencies, native runtime components and user data. The desktop install still warned about deprecated rimraf, inflight, glob and boolean packages. Original work remains MIT. The QR helper is MIT. Original and third-party notices travel with the archives. Standalone HTML and exported teaching content require rights review. No legal or independent security certification is implied.

No payment method, API key, paid hosting, paid authentication, signing subscription, advertising, telemetry or paid inference is required. The project uses local execution, optional user-installed tools and a standard GitHub-hosted Linux runner for this public repository. No paid resources, store accounts, billable services, signing certificates or development credit purchases were activated. Device, connectivity, storage and electricity costs remain external.

## 10–15 · Review and handoff

[Workspace](screens/workspace.png) · [Designer](screens/designer.png) · [Live lobby on loopback](screens/live.png) · [Learner report with synthetic codes](screens/insights.png) · [Presentation](screens/presentation.png)

[Draft #2](https://github.com/m13sh131-glitch/English-Exam-Generator/pull/2) · [Setup](INSTALL.md) · [Teacher, learner and parent guide](GUIDE.md) · [Network](CLASSROOM.md) · [Local AI](LOCAL-AI.md) · [Remaining work and physical verification](ROADMAP.md)

For review use a clean checkout, run `npm start` and visit http://127.0.0.1:8137/. Try Import lesson, then Review & versions, Design pages, Classroom and Analytics with synthetic data before using real material.
