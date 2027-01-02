# English Teacher Hub 8.0.0-beta.4

Development build on feature/v8-intelligent-education. The beta.3 HEAD was 13c3bfef5304. Both subsequent instructions and the interrupted working tree were recovered. No record establishes whether the prior process also held unsaved editor buffers. See [continuation](V8-CONTINUATION.md) and [traceability](V8-TRACEABILITY.md) for the incremental history.

## Resumed from the verified branch

The local checkout, feature ref and draft PR agreed at `0936de559e4c`. No uncommitted code was found there. The prior saved work included the beta.4 acceptance record and the small Arabic voice license investigation. Any unsaved editor state outside the checkout is unavailable. The latest request resumed beta.4 and its Arabic supplement. The app stays on beta.4 and Apple-specific work is deferred.

- Backups can now inspect a conflicting older gradebook edit, validate the record, compare the exact downloaded copy and recheck both stores before accepting a new revision. Other tools stay untouched. A save finishing after navigation refreshes Saved Exams.
- Private workspace files include saved Arabic school records with a learner and recording preview. Legacy JSON and segmented backups preserve omitted phonics data. Keep exported copies private.
- The [independent review packets](EDUCATOR-REVIEW.md) cover 1,735 items, the union of the 1,661 corrections and 75 candidates. A single candidate belongs to both sets. Two matching reviewer codes cannot establish real identity. No real reviews have been supplied.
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
| Verification | 39 Node checks | 57 passing Node tests, mixed and offline browser tests, actual Chromium zoom, full-browser interruption and Windows rebuild |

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

All 418 references were replaced with local MSA neural renders. Noura has 14 additional offline prompts. The [signal report](ARABIC-AUDIO-QUALITY-REPORT.md) covers all 432 distinct MP3s and 84 short/long pairs. The [offline playback sweep](evidence/beta.4/playback.txt) matched all 418 unique lesson buttons to the displayed ID and MP3 digest. All voices remain synthetic and unverified. Seventy references use an approximation for emphatic consonants. The teacher studio supports recording replacements. The demo combines actual browser frames with the MP3s matched to 15 observed playback events. No learner recordings were used.

## Verification and failures resolved

The last packaged application change was `a9e791c2c2c9`. The [native Windows build](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53237620590) used `185776440c52`. Later changes covered the independent offline review kit, regression fixtures, evidence and documentation. See [local regression](evidence/beta.4/regression.txt), [hosted excerpts](evidence/beta.4/hosted.txt) and the [print matrix](evidence/beta.4/print-matrix.txt).

- CLI and key balance, 57/57 Node tests, integration, workbook reopening, static packaging, generated catalog, all 1,166 prior pictures, 100 legacy completions and restarts, document designer, written assessment, resources, local services, both live transports, offline archives, V7 migration, class history and the phonics suites passed. The local run resumed at the corrected scanner confirmation fixture and again at a sukun control readiness assertion. All subsequent cases completed. PDF.js emitted its existing Node and standard-font warnings.
- Tests found two independent issues. Reading a pre-existing response before the next file loaded could race the mark entry test. Two actual renderers also reported success for the same code while only one row survived. Run 53195343348 exposed the latter. Revision fingerprints now reject stale changes inside an IDB transaction. Tests force two stale reads, retry the rejected draft and check the saved values. A separate [older-client fixture](evidence/beta.4/divergent.py) verifies an intervening edit survives and an explicit reviewed restore permits retry.
- The Chromium fixture terminates a disposable renderer and, separately, the browser while a restore is held between legacy and IDB writes. Both restarted offline with original state. Run-specific flush order can leave just the marker or also the legacy change. The segmented-backup fixture restored 12,643,084 bytes, 150 plans and 30 records. A physical power loss can affect the two storage services differently.
- Hosted checks found an exam save race, now covered by a queued writer and immediate navigation. The scanner test now checks that accepting a correction requires fresh consent. Firefox 153 and WebKit 26.5 passed [the separate job](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53237623656/job/164865239983). Its Chromium sibling stopped at the earlier scanner fixture. The [subsequent full PR regression](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53238497085/job/164868098708) passed on `a9866b31f59b` with both corrections. Edge 159 passed Windows smoke checks. Only Chromium ran the complete browser scenarios.
- The [Grid 3 control](OMR-GRID3.md), [residue study](OMR-ERASURES.md) and [second seed](OMR-ERASURE-HOLDOUT.md) covered 3,000 synthetic pages. Across them, all 15,000 ambiguous rows including 6,000 erasure cases were deferred. There were zero unsafe accepts, zero rejected sheets and 29 additional clear answers sent to review. Teacher review remains mandatory. Use the [physical protocol](OMR-PHYSICAL.md) before classroom reliance.
- Tesseract read synthetic English and Arabic lines. The limited English ASR fixture recognized a synthetic four-word sample. There was no authorized provisioned model for whisper.cpp or real local AI inference. Six independent extension examples passed. The classroom fixture exercised 60 simulated subscribers, restart, expiration, invalid requests, separate rooms and untrusted TLS rejection. School capacity remains unmeasured.
- [Accessibility](ACCESSIBILITY.md) includes ten bilingual teacher states, five Arabic child states, the additional sukun workshop and browser zoom. The [control inventory](evidence/beta.4/teacher-controls.json) found 207 strings on 20 routes. The search placeholder now translates and the three unchanged examples are instructional text or an answer sequence. This inventory is partial.
- [Five paired measurements](PERFORMANCE.md) compared beta.3 and this beta.4 build. The designed PDF median increased from 165.96 to 233.75 ms, and filtering 20 times increased from 10.8 to 12.3 ms. Restoring 150 plans increased from 302.7 to 324.8 ms. Cold library load, offline reload, generating 100 items, editable DOCX and OMR had lower medians. The two phonics frame samples had median intervals of 16.7 ms. These are headless tests.

## Security and review limits

[Security](../SECURITY.md) · [Data retention](PRIVACY.md) · [Licenses](LICENSES.md) · [Outstanding work](ROADMAP.md)

The three npm audit snapshots returned zero known advisories. Four transitive desktop build dependencies remain deprecated. A checksum cannot prove authorship. A room PIN cannot prove identity. Optional room recovery saves credentials in a private plaintext file, so restrict access to that directory. Public hosting is unnecessary. The local service and installed app have separate origins. Untrusted documents can still strain decoders. There is no independent security or accessibility certification.

Further engineering includes editor history, remaining legacy conflicts, question quality, complex document fidelity, direct PDF shortcuts, physical erasure trials, advanced import, roster and authoring workflows, complete localization, accessibility, device adapters and performance regressions. Independent evidence is still needed for educational quality, recording accuracy, real cameras, classroom networks, mobile devices, assistive technology, native Word, printers, local models and Windows school policies.

## Delivery for owner review

- [Native x64 artifact](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53237620590/artifacts/18441765220) expires 2027-01-05 at 02:50:48 UTC. The unsigned installer inside has SHA-256 `bc2f37ab8de7e4401e2abd851df42fc4dfa70778885a101a63e5c92595ef69cf`. The runner verified x64 files, upgrade from V7, retained synthetic data, offline launch, native PDF and DOCX dialogs, file structures, Edge smoke and uninstall.
- The durable workspace copy is a separate unsigned Linux cross-build with [PE, archive and embedded ASAR checks](evidence/beta.4/local-installer.txt). SHA-256 `c8b95b1a4c7d9cf66046fed21e203ff026db4bc3cf12453c2464ce9373ca70dc`. This exact binary was not installed by the native runner. Respect organizational policy and signing warnings.
- The Cloud checkout’s `artifacts/` folder contains the installer, web/PWA, desktop source, full source, evidence, offline review packets, audio bank and sample, print set and MP4. The print archive is separate from the evidence archive. Verify all review files with `sha256sum -c SHA256SUMS-beta.4.txt`.

Keep [PR #2](https://github.com/m13sh131-glitch/English-Exam-Generator/pull/2) in draft for owner review. No paid service, billing activation, publication, deployment, repository move, Pages change, iOS development or merge was performed.
