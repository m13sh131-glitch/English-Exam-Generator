# English Teacher Hub 8.0.0-beta.4

Development build on feature/v8-intelligent-education. The beta.3 HEAD was 13c3bfef5304. Both subsequent instructions and the interrupted working tree were recovered. No record establishes whether the prior process also held unsaved editor buffers. See [continuation](V8-CONTINUATION.md) and [traceability](V8-TRACEABILITY.md) for the incremental history.

## Current checkpoint

Resumed from a clean local and remote `f308da8728e6` with successful PR run 53239228927. A recovered test log showed that the last offline game had not finished saving at reload. The dialog now waits for the queue on exit. It signals pending writes and requests a warning before closing a tab. Browser termination can still interrupt uncommitted writes.

- Classroom stores private written drafts by activity. Review or discard a draft before editing. Recover partial fields and one previous revision. Undo or redo 30 edits within a session. Drafts are separate from marks and workspace exports. If a write fails, download a private text copy before leaving. A changed choice paper must be attached again.
- The [spelling audit](evidence/beta.4/spelling-review.csv) records 648 assignments with explicit context, including 640 drills. The [reading audit](evidence/beta.4/reading-review.csv) records 1,920 former single-number drills. Four relevant facts now compete for each answer. Every grade uses each numeric rank and evidence position 40 times. The 72 spelling targets and twelve reading formats remain practice material pending educational review. IDs and keys are stable.
- The Arabic module adds [joining guidance](screens/phonics-joining.png) for the first two marked letters of every sukun model and 72 contextual forms. The [packaged test](evidence/beta.4/offline-games.txt) checks all 560 fixed-order combinations after an offline restart. The natural shuffle test covers three additional runs per world, including interrupted listening and late callbacks.

## Previous recovery

The local checkout, feature ref and draft PR agreed at `0936de559e4c`. No uncommitted code was found there. The prior saved work included the beta.4 acceptance record and the small Arabic voice license investigation. Any unsaved editor state outside the checkout is unavailable. The latest request resumed beta.4 and its Arabic supplement. The app stays on beta.4 and Apple-specific work is deferred.

- Backups can now inspect a conflicting older gradebook edit, validate the record, compare the exact downloaded copy and recheck both stores before accepting a new revision. Other tools stay untouched. A save finishing after navigation refreshes Saved Exams.
- Private workspace files include saved Arabic school records with a learner and recording preview. Legacy JSON and segmented backups preserve omitted phonics data. Keep exported copies private.
- The [blind packets](EDUCATOR-REVIEW.md) cover 4,295 distinct records in 149 files. The union includes 1,661 original corrections, 75 editorial candidates, 648 spelling and 1,920 reading assignments. One candidate is an original correction and eight are spelling assignments. Reviewer codes cannot prove identity. No real reviews have been supplied.
- The scanner checks partial erasures and changed choices, shows estimated shading, jumps to unresolved rows and requires renewed confirmation after a correction.

## Phase one

* Concurrent updates serialize across the origin. Distinct learner submissions can rebase on an unchanged prefix. Review conflicts before retrying. Browser eviction, storage loss, private browsing and closed tabs still require external backups.
* [Bank audit](BANK-AUDIT.md) and [editorial queue](evidence/beta.4/educator-queue.csv) retain the 1,661 original flags and decisions. The structural checks cannot confer teacher approval. The shortfall is 4,800 independently approved questions.
* Exam Studio can solve intersecting targets and require distinct approved forms. Mixed tasks export without rubrics. Written work remains teacher scored. No statistical equivalence claim.
* In Designer select Print / native text PDF or export HTML and run `python scripts/text_pdf.py exam.html paper.pdf` using the Chromium and Playwright test environment. This produces visible selectable text, structure tags and vector borders. Use trusted Hub documents. The explicit image fallback retains its text layer. Drawing boards can occupy a reserved region on an ordinary page. Word reflows content. Free positioning cannot cover flowing question text.
* [Grid 3 study](OMR-GRID3.md) measures generated data. Confirm every row. Reload the scanner in the same tab to resume. Physical print and camera checks are separate.
* Source Lab offers limited raster previews with file and page references. Review rights and reading order. Complex layouts and scanned tables can require manual transcription. The local Tesseract service is opt-in.
* See [security notes](SECURITY.md) for teacher-controlled classroom recovery and optional TLS. Prefer an isolated trusted network. Live simulation does not establish capacity on school hardware.
* Revision can select unused prompts matching missed skills, preferring approved material from related activities. Drafts need review.
* For general dictation set ETH_WHISPER_MODEL and ETH_WHISPER_CLI to absolute paths of an existing multilingual whisper.cpp model and executable. Run `npm run speech`. The decoder takes mono WAV on stdin with language ar or en, two threads, a 30 second deadline and bounded output. The operator controls model size. General transcription is unverified without a compatible model. The limited FFmpeg English recognizer remains available. Neither engine grades pronunciation.

## What changed since beta.3

| Area | beta.3 | beta.4 review build |
|---|---|---|
| Storage | Revision history and restore journal | Origin lock and IDB digest checks for four legacy stores. Distinct grade submissions can merge. Duplicates retain drafts |
| Content | 8,090 assignments, 1,661 flagged | 8,102 assignments, 1,661 corrected, zero remaining flags under these checks. Formal approvals still zero |
| Assessment | Separate paper and choice flows | Simultaneous quotas, mixed tasks, 2–5 choices, voluntary local hand-in, private marking and half credit |
| Documents | Designed visual PDF, additional-object pages | Native selectable print path and offline converter, Word reflow, movable objects in reserved space |
| Scanner and import | Grid 2 study, basic import | Grid 3 study, reload recovery, bounded embedded image review, column heuristics |
| Classroom | Volatile live sessions | Optional protected-by-account snapshot and administrator-provided TLS. Separate short-lived inbox |
| Learning | 100 configurations and five connected Arabic words | Preserved 100 configurations, eight connected examples, fresh revision drafts and a separate 28-world phonics module |
| Verification | 39 Node checks | 60 passing Node tests, mixed and offline browser tests, actual Chromium zoom, full-browser interruption and Windows rebuild |

## Content gate

The [machine audit](BANK-AUDIT.md) records new and prior stems, options, keys, rationale, provenance and pending decision in the [CSV](evidence/beta.4/educator-queue.csv). Corrections cover 1,584 repeated grammar stems, 54 picture choice sets, 16 length clues and seven prompts with distractor words. The grammar groups remain drills. The twelve added reading drafts have no approval. Structural checks cover IDs, valid keys, options, agreement, signatures and warnings. They cannot settle ambiguity, educational value, level or alignment.

| Saudi grade | Assignments | Corrected | Unreviewed candidates | Independently approved | Remaining to 400 |
|---|---|---|---|---|---|
| 1 | 575 | 4 | 3 | 0 | 400 |
| 2 | 575 | 1 | 3 | 0 | 400 |
| 3 | 586 | 70 | 3 | 0 | 400 |
| 4 | 586 | 67 | 3 | 0 | 400 |
| 5 | 658 | 136 | 3 | 0 | 400 |
| 6 | 658 | 134 | 3 | 0 | 400 |
| 7 | 730 | 202 | 3 | 0 | 400 |
| 8 | 730 | 199 | 3 | 0 | 400 |
| 9 | 770 | 217 | 42 | 0 | 400 |
| 10 | 730 | 207 | 3 | 0 | 400 |
| 11 | 730 | 217 | 3 | 0 | 400 |
| 12 | 730 | 207 | 3 | 0 | 400 |

The 44 KG assignments sit outside the twelve grades. The candidate count is 75. Teacher approval and curriculum verification each remain at zero. The full deficit is 4,800. Do not use template totals, synthetic substitutions, rotated answer options or repeated pictures to reduce that deficit.

## Phase two · عالم الحروف العربية

[Teacher guide in Arabic](ARABIC-PHONICS-GUIDE.md) · [Module report and game matrix](ARABIC-PHONICS-REPORT.md) · [Audio audit](ARABIC-PHONICS-AUDIO-AUDIT.md) · [P01–P30](ARABIC-PHONICS-TRACEABILITY.md)

Library and Kids Zone open a free-choice RTL map. There are 28 lessons, 196 explicit core patterns, 54 extra sukun contexts, 140 distinct illustrated words and 20 additional tasks. Noura gives prompts for play and repetition. The studio supports local clip replacement and listening challenges, plans, per-code reports, spreadsheet export and 14 printable material types. The separate private phonics JSON remains available. A new [sukun workshop](screens/phonics-sukun.png) offers 88 examples, movable selections, comparison audio and handwriting. All 784 worksheet combinations passed structural checks in each of the PDF and Word writers.

All 418 references were replaced with local MSA neural renders. Noura has 14 additional offline prompts. The [signal report](ARABIC-AUDIO-QUALITY-REPORT.md) covers all 432 distinct MP3s and 84 short/long pairs. The [offline playback sweep](evidence/beta.4/playback.txt) matched all 418 unique lesson buttons to the displayed ID and MP3 digest. All voices remain synthetic and unverified. Seventy references use an approximation for emphatic consonants. The teacher studio supports recording replacements. The demo combines actual browser frames with the MP3s matched to 16 observed playback events. No learner recordings were used.

## Verification and failures resolved

The last packaged application change was `f1b5edee32d2`. The [Windows build](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53278520213) used `0fd929d2a8c1`. See the updated [regression transcript](evidence/beta.4/regression.txt), [hosted excerpts](evidence/beta.4/hosted.txt) and [print matrix](evidence/beta.4/print-matrix.txt).

- CLI and key balance, 60/60 Node checks, integration, workbook reopening, packaging, reproducible catalog, 1,166 prior pictures, 100 legacy activities, designer, classroom, resources, both live transports, V7 migration, private archives and the phonics suites passed. Local coverage spanned successive revisions. The [full hosted PR run](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53278525296) used the final product tree. PDF.js emitted its existing Node and standard-font warnings.
- Tests found two independent issues. Reading a pre-existing response before the next file loaded could race the mark entry test. Two actual renderers also reported success for the same code while only one row survived. Run 53195343348 exposed the latter. Revision fingerprints now reject stale changes inside an IDB transaction. Tests force two stale reads, retry the rejected draft and check the saved values. A separate [older-client fixture](evidence/beta.4/divergent.py) verifies an intervening edit survives and an explicit reviewed restore permits retry.
- The Chromium fixture terminates a disposable renderer and, separately, the browser while a restore is held between legacy and IDB writes. Both restarted offline with original state. Two restarts exposed neither marker nor mutation before inspection. Diagnostics showed Chromium can automatically restore the original tab and run recovery ahead of the test. The revised fixture writes from a script-free cached page, verifies the matching IndexedDB journal, checks the initial values after cold restart and confirms cleanup. It still requires a durable partial restore. A markerless aborted restore can leave an inactive journal. The segmented-backup fixture restored 12,643,084 bytes, 150 plans and 30 records. A physical power loss can affect the two storage services differently.
- [Firefox 153 and WebKit 26.5](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53278522632/job/164995704740) and Edge 159 ran smoke tests. Chromium performed the detailed browser scenarios. Earlier run 53277368069 exposed a draft retry failure during an interrupted workspace restore. The corrected direct retry succeeds after recovery and rejects stale revisions. The package validator also caught 80 overly long prompts. The shortened items now pass.
- [Offline 100-item layout test](evidence/beta.4/long-paper.txt) covered all 64 grade 12 spelling items plus 36 long reading drills. Both PDFs retained all 100 stems in 14 pages, and the editable Word file reopened. No private explanations appeared in any student output. Native Word pagination and physical prints require review.
- The [Grid 3 control](OMR-GRID3.md), [residue study](OMR-ERASURES.md) and [second seed](OMR-ERASURE-HOLDOUT.md) covered 3,000 synthetic pages. Across them, all 15,000 ambiguous rows including 6,000 erasure cases were deferred. There were zero unsafe accepts, zero rejected sheets and 29 additional clear answers sent to review. Teacher review remains mandatory. Use the [physical protocol](OMR-PHYSICAL.md) before classroom reliance.
- Tesseract read synthetic English and Arabic lines. The limited English ASR fixture recognized a synthetic four-word sample. There was no authorized provisioned model for whisper.cpp or real local AI inference. Six independent extension examples passed. The classroom fixture exercised 60 simulated subscribers, restart, expiration, invalid requests, separate rooms and untrusted TLS rejection. School capacity remains unmeasured.
- [Accessibility](ACCESSIBILITY.md) includes ten bilingual teacher states, five Arabic child states, the additional sukun workshop and browser zoom. The earlier [control inventory](evidence/beta.4/teacher-controls.json) found 207 strings on 20 routes. The search placeholder now translates and the three unchanged examples are instructional text or an answer sequence. This inventory is partial.
- [Paired performance measurements](PERFORMANCE.md) include the medians, quartiles, measured regressions, and device limitations. Results from this shared headless runner cannot establish performance on school devices.

## Security and review limits

[Security](../SECURITY.md) · [Data retention](PRIVACY.md) · [Licenses](LICENSES.md) · [Outstanding work](ROADMAP.md)

The three npm audit snapshots returned zero known advisories. Four transitive desktop build dependencies remain deprecated. A checksum cannot prove authorship. A room PIN cannot prove identity. Optional room recovery saves credentials in a private plaintext file, so restrict access to that directory. Public hosting is unnecessary. The local service and installed app have separate origins. Untrusted documents can still strain decoders. There is no independent security or accessibility certification.

Further engineering includes editor history, remaining legacy conflicts, question quality, complex document fidelity, direct PDF shortcuts, physical erasure trials, advanced import, roster and authoring workflows, complete localization, accessibility, device adapters and performance regressions. Independent evidence is still needed for educational quality, recording accuracy, real cameras, classroom networks, mobile devices, assistive technology, native Word, printers, local models and Windows school policies.

## Delivery for owner review

- [Native x64 artifact](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53278520213/artifacts/18458286400) expires 2027-01-05 at 09:33:36 UTC. The unsigned installer inside has SHA-256 `64f778804a922a3b98edcaae0c1864e3c7e996d1fbc93035fbe5fe885f8d155d`. The runner verified x64 files, upgrade from V7, retained synthetic data, offline launch, native PDF and DOCX dialogs, file structures, Edge smoke and uninstall.
- The workspace copy is a separate unsigned Linux cross-build with [PE, archive and embedded ASAR checks](evidence/beta.4/local-installer.txt). SHA-256 `d6ee266f2b7cc1c05745ceb991b90b753b2daab8cc6a6c19633f788afde53f99`. The connector and CLI returned HTTP 403 on the native artifact download. This separately built binary was not installed by the native runner. Respect organizational policy and signing warnings.
- The Cloud checkout’s `artifacts/` folder contains the installer, web/PWA, desktop source, full source, evidence, offline review packets, 100-item layout example, audio bank and sample, print set and MP4. The print archive is separate from the evidence archive. Verify all review files with `sha256sum -c SHA256SUMS-beta.4.txt`.

Keep [PR #2](https://github.com/m13sh131-glitch/English-Exam-Generator/pull/2) in draft for owner review. No paid service, billing activation, publication, deployment, repository move, Pages change, iOS development or merge was performed.
