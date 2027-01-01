# V8 beta implementation log

For the current review see [beta.3 results](V8-BETA3-REPORT.md), [requirement status](V8-TRACEABILITY.md) and the latest [checkpoint](V8-CONTINUATION.md). Earlier entries below describe the environment available at the time.

## 1 · Baseline and data layer

The public repository's default branch and local origin/main were e63f151, the merge of #1 (V7). No open PRs at inspection. The GitHub API reported Pages built from main at / with HTTPS enforcement and one published release v5.1.0-beta.1. The V7 push workflow checked only Python. The other workflow is a manual Windows installer. This branch does not deploy.

Linux, Node 24.22.3, system Chromium 156.0.8078.79. Before modifications, npm test passed 12/12, integration passed with PDF.js font and legacy warnings, Python CLI passed the workflow assertions, npm run desktop staged resources and npm run e2e passed. No native build. Both npm audit commands returned zero known advisories. Seven cold browser contexts, service worker blocked on loopback, gave median loadEventEnd 359.2 ms, 3,464,931 bytes of subresources and reported heap 10,761,716 bytes. Timings and browser heap estimates vary. Reproduce with tests/perf.py.

Counted 8,090 items (6,048 legacy plus 2,042 illustrated assignments), 1,166 decoded illustrations, 100 completed activity configurations in 15 named modes across ten worlds and four creator formats. Modes share components and the activities reuse content. The legacy bank, paper editor, quiz, family progress, game creator, task exchange, voice recorder, answer sheets and local exports are retained. See VERIFY.md for historical coverage.

Audit findings include duplicate download helpers, eager bank and SVG loading, a monolithic controller, case-sensitive distractor selection, manual corner dependence and no machine-checked sheet ID. Existing manual print pages count questions regardless of height. Local storage errors can be silent, classroom files do not authenticate submitters and Electron denies all media. The iEN portal does not verify book editions. Original exam, game and classroom stores keep their keys. V8 records use transactional IndexedDB writes with integrity checks and a previous revision. Hashes detect accidental damage only.


## 2 · Source, quality and paper design

Added limited DOCX and PDF extraction, chapter and page selection, Markdown, local Tesseract via explicit loopback mode, passage-linked rule drafts, editable metadata, advice, quotas, four seeded permutations and a measured paper designer. The browser print and HTML paths carry custom layout. Legacy download formats retain their own layouts. 15 Node tests and integration passed. Chromium read real synthetic DOCX including a table, selected PDF pages, Markdown and a PNG via English Tesseract, edited and recovered a paper, and rendered the exported Letter HTML into nonempty PDF pages. The property test verifies keys for sizes 1–100. Arabic OCR data is absent locally.

## 3 · Paper and evidence

The scanner worker uses adaptive local thresholds, connected regions, quadrilateral registration, rotational checks, 32 activity bits and sampled fill contrast. Manual correction and confirmation remain mandatory. 1–40 items with four choices. V7 blank sheets lack the identifier and must be reprinted. Six generated inputs (original, slight and quarter rotation, blur, lighting gradient and perspective) matched 222/222 marked rows and flagged all 18 intentionally blank, faint or double rows. Mismatched and corner-occluded inputs were rejected. These are synthetic fixtures, not a field accuracy estimate. Integration passed manual correction on JPEG. Analytics adds median, spread, item-rest correlation with safeguards, distractors, learner and class filters, history, CSV, print and revision papers. The statistics test covers small groups and blanks.

## 4 · Classroom Live

Added opt-in private-interface HTTP host with separate loopback teacher routes, join QR, teams, server timer, fixed scoring, status polling, reconnect tokens, review and summary download. Player views omit keys until review. Real local HTTP tests verified origin and size rejection and throttling. Unit tests verified late state, duplicates and expiry. Separate Chromium contexts passed join, submit, reload, reveal, CSV and close on loopback. No physical LAN tested. Plain HTTP requires a trusted isolated network. The static fallback uses the existing flashcard display.

## 5 · Practice

The bilingual postcard route uses existing best-star evidence across ten worlds. Added pause, volume, high contrast and typed recall in the creator (five formats). Tracing interpolates pointer samples and reports guided coverage and backward movement, with tolerance selection and replay of a recent stroke. Added installed voice selection, repetition, two in-memory takes and a waveform where decoding succeeds. Chromium passed all 100 activity regressions, simulated touch, recall, pause, comparison retention and discard, axe samples, responsive sweeps and offline routes. No speech recognition, handwriting classification or diagnostic scores.

## 6 · Weekly planner and optional inference

Added a local weekly calendar, class filtering, lesson templates, editable rule-based revision packs and recovery. Source Lab and Planner exchange text and objectives. An opt-in Node adapter limits requests to a fixed local Ollama endpoint and installed non-cloud completion models, streams draft output, and validates it before review. Tests cover bounded inputs and malformed output. Chromium passed the planner round trip, backup, deletion, restore, revision pack, axe check and absent-engine path. Increased small disclosure targets after an axe failure. No local model is installed here. No inference quality or device speed claims.

## 7 · Presentations and resource exchange

The slide editor generates editable decks with quiz interaction, answer reveal, local listening, keyboard controls, private notes, HTML playback and a local python-pptx converter. Versioned teacher resources are validated before import, including legacy eth/7 migration, digests, author, license, preview, bounded storage and duplicate detection. One original MIT catalog lesson is bundled. Browser checks exported and replayed interactive HTML without private notes, converted a 25-slide deck, reopened it with python-pptx, verified a picture and speaker notes, reinstalled the deck and rejected a duplicate catalog lesson. Native PowerPoint fidelity remains unverified.

## 8 · Offline, permissions and performance

Split the library entry from the full workspace. Generated 13 licensed covers and counts with scripts/shelves.mjs. Ctrl/Cmd+K searches tools, grades and saved exams. Updated cache recovery and path-scoped migration, update notice, status and desktop staging. Desktop capture checks the packaged top-level context and asks before granting a request. Chromium passed migration with an unrelated cache preserved, a fully offline worker scan including wrong-ID rejection and confirmation, learner CSV and revision, 21 route/width combinations, and offline catalog loading. The main regression caught a race when opening a selected grade quickly during lazy loading. Retained the pending grade and verified the full suite. 20 Node tests, mock integration, staging and both npm audits passed. Native capture is untested.

## 9 · Packaging and final verification

Added a single public-runner PR check and kept Windows packaging manual. The lockfile install, catalog regeneration, staging, desktop dependency install with lifecycle scripts disabled and electron-builder version check (26.18.0) succeeded locally. The Python packaging script compares staged contents to source, checks offline coverage and tests both ZIPs. Web and desktop-source artifacts are distinct from native installers. Windows and Wine are unavailable. See V8-REPORT.md for the final test record.

### Review fixes

The first PR job exposed a lifecycle regression after deferring startup. The standalone integration harness calls the scanner before routing through show(). Initialize its cancellation controller at module load. Reproduced the failure and passed integration after the fix. Added an offline-tested private gradebook backup with validation and atomic replacement and allowed Designer recovery before building a new paper. The 21st Node test checks restored answer sets, IDs and duplicate codes.

### Final review record

All 21 Node tests, integration, the four browser scripts, actual English OCR and independent XLSX reading passed on c680bd6. GitHub run 53020053458 completed successfully and uploaded the review artifacts. Current documentation, license clarification and remaining gates are listed in [V8-REPORT.md](V8-REPORT.md). The documentation link check found no missing local targets.

### Package verification

Testing the ZIP independently exposed an omitted student-sw.js. The cache inventory does not list its own worker. Included the worker explicitly in both archives, then added tests/archive.py to CI. Local verification passed the extracted web app under a nested deployment path and reopened all four original routes offline. Use archives produced after this correction.

## 10 · 8.0.0-beta.2 recovery and review

Recovered the draft branch at `de1f78f` and continued work in place. Previous uncommitted files were unavailable. See [the continuation log](V8-CONTINUATION.md) for the tested commits and modified files, [the beta.2 report](V8-BETA2-REPORT.md) for the evidence and [the roadmap](ROADMAP.md) for field work.

The measured layout now reaches visual PDF, editable Word and applied Studio exports. Additional workflows include external answer keys and camera review, OCR on selected PDF pages, live phase updates, code rosters, private workspace restoration, two creator modes, vocabulary drafts, six resource sets and Arabic teacher and student controls. A local unsigned Windows x64 build passed package inspection. No native Windows execution, publication, merge or production change took place.

All 28 Node tests, integration, Python CLI, independent workbook reading, browser, OCR-enabled Studio, live, offline and archive tests passed. Both audits found zero known vulnerabilities. [PR validation](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53094867843) passed at `579dec2`. A subsequent same-origin rehearsal with the actual V7 application passed. All four populated legacy local storage values were identical across worker upgrade and offline restoration. See `tests/upgrade.py`.

### Recovery and write ordering

The V7 fixture, stale exam and game protections and Planner ordering fixes are on the feature branch. The final suite reran the V7 upgrade with the newly packaged web archive. The new unsigned installer and both ZIP digests are in the [beta.2 report](V8-BETA2-REPORT.md). Draft #2 links the evidence. The next work is tracked in the [continuation log](V8-CONTINUATION.md).


## Beta.3 review

Resumed on the existing draft from the verified beta.2 head 49b1c1f. Beta.3 work was recovered again at d15e237. The original feature branch and app identity remain in use. See the paired checkpoints for all files and tests.

| Area | Tested implementation commits |
|---|---|
| Workspace history, segmented restore and concurrent writes | 2bb34ec, 09218bf, 69ca01c |
| Blueprint, written assessments and class-scoped progress | b68c70e, bb15ae5, 0fafc58 |
| Paged OMR, lower-resolution registration maps and full-resolution grading | 10ec294, ccee871 |
| PDF text, keyboard zoom and writing objects | ae27bc8, 31f5018 |
| OCR, activities, resources, speech, sample data and room isolation | 79a9cef, b2598fb, 9aefc56, d43a713, f033e10, 08ce483 |
| Windows icon, hosted verification and offline browser checks | f39eddd, 97777a2, 89a8c22, 3f1f74f, 8d01f43, fc92322 |
| Visual comparison, accessibility and service timings | dc5af21 |

The bank audit counts assignments and flags candidates for inspection. It does not certify learning quality. Physical testing, independent review and further product changes are listed in the [roadmap](ROADMAP.md).
