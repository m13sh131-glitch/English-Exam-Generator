# English Teacher Hub 8.0.0-beta.4

Development build on feature/v8-intelligent-education. The beta.3 HEAD was 13c3bfef5304. Both subsequent instructions and the interrupted working tree were recovered. No record establishes whether the prior process also held unsaved editor buffers. See [continuation](V8-CONTINUATION.md) and [traceability](V8-TRACEABILITY.md) for the incremental history.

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
| Verification | 39 Node checks | 54 passing Node tests, mixed and offline browser tests, actual Chromium zoom, full-browser interruption and Windows rebuild |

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

Library and Kids Zone open a free-choice RTL map. There are 28 lessons, 196 explicit core patterns, 54 extra sukun contexts, 140 distinct illustrated words and 20 additional tasks. Noura gives prompts for play and repetition. The studio supports local clip replacement and listening challenges, plans, per-code reports, spreadsheet export and 14 printable material types. Save a **separate private phonics backup**. The older general workspace format excludes these records.

All 418 built-in files decoded and the 84 short/long pairs had the intended duration order. All 418 are synthetic and awaiting human review. A teacher can replace them with consented recordings. No pronunciation score or approval follows from speech recognition. The silent browser recording and [screenshots](screens/phonics-map.png) show real interactions with test data.

## Verification and failures resolved

The last packaged application change is `537d0a74c094`. The [Windows build](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53196122528) used `99f16f41df3f`. Subsequent checks changed the test harness, test dependencies, evidence and documentation. See the [local transcript](evidence/beta.4/regression.txt), [hosted excerpts](evidence/beta.4/hosted.txt), [commands](INSTALL.md) and [original requirements](V8-TRACEABILITY.md#beta4-acceptance-matrix).

- CLI and key balance, 54/54 Node tests, integration, workbook reopening, static packaging, generated catalog, all 1,166 prior pictures, 100 legacy completions and restarts, document designer, written assessment, resources, local services, both live transports, offline archives, V7 migration, class history and the phonics suites passed. The final local run resumed at the browser fixtures after a premature storage read. Completed suites are retained in the log. PDF.js emitted its existing Node and standard-font warnings.
- Tests found two independent issues. Reading a pre-existing response before the next file loaded could race the mark entry test. Two actual renderers also reported success for the same code while only one row survived. Run 53195343348 exposed the latter. Revision fingerprints now reject stale changes inside an IDB transaction. Tests force two stale reads, retry the rejected draft and check the saved values. A separate [older-client fixture](evidence/beta.4/divergent.py) verifies an intervening edit survives and an explicit reviewed restore permits retry.
- The Chromium fixture terminates a disposable renderer and, separately, the browser while a restore is held between legacy and IDB writes. Both restarted offline with original state. Run-specific flush order can leave just the marker or also the legacy change. The segmented-backup fixture restored 12,643,084 bytes, 150 plans and 30 records. A physical power loss can affect the two storage services differently.
- Hosted tests previously failed on CSP-incompatible test polling, relative dynamic imports in the Node harness, premature reads and obsolete keyboard order. The fixes keep CSP active, run an IndexedDB emulator in Node, wait for actual UI state and verify each new focus stop. [PR regression 53196895712](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53196895712) passed. Firefox 153 and WebKit 26.5 passed [their separate job](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53196161213/job/164732540346). Its sibling integration job failed before the Node fix. Edge 159 passed in Windows. Only Chromium ran the full browser scenarios.
- [Grid 3](OMR-GRID3.md) classified 30,340 clear marks on 1,000 synthetic pages. All 3,000 intentionally ambiguous rows went to review. There were zero unsafe accepts, rejected sheets or uncertain clear marks in this corpus. The 100-item weighted form B test covered missing, duplicate, out-of-order and mixed-code pages. Keep mandatory teacher review and run the [physical protocol](OMR-PHYSICAL.md).
- Tesseract read synthetic English and Arabic lines. The limited English ASR fixture recognized a synthetic four-word sample. There was no authorized provisioned model for whisper.cpp or real local AI inference. Six independent extension examples passed. The classroom fixture exercised 60 simulated subscribers, restart, expiration, invalid requests, separate rooms and untrusted TLS rejection. School capacity remains unmeasured.
- The [accessibility review](ACCESSIBILITY.md) includes ten bilingual teacher states, five Arabic child states and four actual zoom routes. The [blank-profile control sample](evidence/beta.4/teacher-controls.json) found 200 English strings across 20 routes. Four passed through the lookup unchanged, including the Search questions placeholder. The other three are sample text or an answer sequence. The script checks for new unmapped candidates. This is a partial inventory of controls, excluding many dynamic messages and actual translation quality.
- [Paired benchmarks](PERFORMANCE.md) ran five alternating samples per build. Library load changed from 484.0 to 508.9 ms, generation of 100 items from 44.6 to 47.2 ms, visual PDF from 196.61 to 223.11 ms, DOCX from 51.25 to 35.26 ms and Grid 2 recognition from 76.6 to 64.1 ms. All were within the local budgets. Several medians regressed. The phonics sample had 16.7 ms median frame intervals in two headless viewport sizes.

## Security and review limits

[Security](../SECURITY.md) · [Data retention](PRIVACY.md) · [Licenses](LICENSES.md) · [Outstanding work](ROADMAP.md)

The three npm audit snapshots returned zero known advisories. Four transitive desktop build dependencies remain deprecated. A checksum cannot prove authorship. A room PIN cannot prove identity. Optional room recovery saves credentials in a private plaintext file, so restrict access to that directory. Public hosting is unnecessary. The local service and installed app have separate origins. Untrusted documents can still strain decoders. There is no independent security or accessibility certification.

Further engineering includes editor history, targeted legacy reconciliation, question quality, complex document fidelity, direct PDF shortcuts, erase detection, advanced import, roster and authoring workflows, complete localization, accessibility, device adapters and performance regressions. Independent evidence is still needed for educational quality, recording accuracy, real cameras, classroom networks, mobile devices, assistive technology, native Word, printers, local models and Windows school policies.

## Delivery for owner review

- [Native x64 artifact](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53196122528/artifacts/18423823167) expires 2027-01-04 at 20:40:37 UTC. The runner verified the packaged x64 files, upgrade from V7, retained synthetic record, offline launch, native PDF and DOCX save dialogs, PDF header and DOCX structure, Edge smoke and uninstall. Installer SHA-256 `63b2a75bcfa2016d36eefaf101948cb8428ed963242138b0cfdc4c52fdf5f8eb`. The archive digest is `b4fce561e35d50c85462086fb78440fcb1e3a8e8f4bd054ca871476145174b83`.
- The native artifact redirect returned HTTP 403 here. The local installer is a **separate unsigned Linux cross-build** with [PE, two archive and embedded ASAR checks](evidence/beta.4/local-installer.txt). Its SHA-256 is `5c23f3cfa48eb575c46d59a835de78a0ff7735fe5830bf4e1410e3806766d1a2`. This exact binary has not been installed on the native runner. Do not bypass school installation policies.
- The local handoff is in the Cloud checkout's `artifacts/` directory. Use `English-Teacher-Hub-Setup-8.0.0-beta.4.exe`, the `English-Teacher-Hub-8.0.0-beta.4-` web, desktop-source, source and evidence ZIPs, `Arabic-Phonics-World-beta.4-print.zip`, `Arabic-Phonics-World-beta.4.mp4` and `SHA256SUMS-beta.4.txt`. Run `sha256sum -c SHA256SUMS-beta.4.txt` beside the downloads. The source archive contains the review head. The evidence archive includes tests, both SBOMs and documentation. Generated binaries remain outside Git.

Keep [PR #2](https://github.com/m13sh131-glitch/English-Exam-Generator/pull/2) in draft for owner review. No paid service, billing activation, publication, deployment, repository move, Pages change, iOS development or merge was performed.
