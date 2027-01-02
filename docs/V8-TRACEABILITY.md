# V8 requirement traceability

The beta.3 table below records the baseline. Beta.4 uses B01–B24 in the change record below. The additional brief uses a separate [Arabic Phonics World matrix](ARABIC-PHONICS-TRACEABILITY.md).

The identifiers follow the beta.3 brief. Lettered rows split requirements with different evidence. Scope includes the inherited V8 priorities and the beta.2 roadmap. The baseline is `49b1c1f`. Results from the [beta.2 report](V8-BETA2-REPORT.md) remain historical evidence until the corresponding suite runs on beta.3. A verified row covers only the stated behavior. See [checkpoints](V8-CONTINUATION.md) for exact revisions and failures.

| ID | Requirement | Status | Implementation | Evidence | Limitation or next check |
|---|---|---|---|---|---|
| 01 | Recover existing V8 work and compare the full brief against implementation | Implemented and verified | docs/V8-PROGRESS.md, docs/V8-CONTINUATION.md | Remote beta.2 49b1c1f, resumed beta.3 d15e237, draft #2 and run history | No separate unsaved session state available |
| 02a | Transactional IndexedDB, revision checks, concurrent edits, stale saves and deletes | Implemented and verified | shared/vault.js, shared/storage.js, teacher/planner.js | tests/recovery.py, tests/offline.py | IDB guards cover planner, design, template, deck and resources. Simultaneous legacy localStorage writes lack an atomic compare-and-swap |
| 02b | Journal, interrupted restore, quota rollback, offline recovery | Partially implemented | shared/vault.js, teacher/start.js | tests/recovery.py interrupted rollback, tests/offline.py quota, tests/restore_guard.py two offline tabs, tests/renderer_recovery.py renderer termination, CI 53125684415 | Partial writes observed before a verified cold offline restart. Marker blocks cooperating legacy writers. Whole-process failure and power loss remain |
| 02c | Migrations, checksums, larger backups, resource limits | Implemented and verified | shared/archive.js, teacher/workspace.js | tests/recovery.py 12,643,084 bytes and three damaged inputs, tests/upgrade.py V7 | 16–128 MB aggregate setting, 12 MB individual document, current state only. Hashes do not authenticate authors |
| 02d | History, autosave, undo, redo and damaged document recovery | Partially implemented | shared/vault.js, teacher/design.js, teacher/workspace.js | tests/studio.py, tests/recovery.py | Five revisions for IDB tools. Designer autosaves with undo. Extend to other editors |
| 03a | Duplicate prompts, consistency, missing keys, multiple answers, ambiguity, grammar, spelling, distractors and validation reports | Partially implemented | teacher/quality.js, engine.js, app.js | tests/v8.mjs and tests/assessment.py | Rule-based review cannot verify semantic uniqueness |
| 03b | Skills, level, objectives, provenance and approval | Partially implemented | teacher/lesson.js, teacher/quality.js, app.js | tests/studio.py | Review inferred labels and source evidence |
| 03c | Grammar, vocabulary, reading, spelling, listening, illustrated multiple choice and gap fills | Partially implemented | bank.js, teacher/quality.js, shared/content.js | tests/core.mjs, tests/browser.py | Digital tasks currently require four choices |
| 03d | Guided writing, matching, true/false and short answer assessment | Implemented and verified | teacher/written.js, shared/written.js, teacher/design.js, teacher/exports.js, app.js | tests/written.py, tests/v8.mjs | Separate paper workflow. Teacher marks all responses. No online free text submission or automatic grading |
| 04a | Grade, subject, semester, units, lessons, skills, objectives, types, levels, questions, duration, marks and specification | Implemented and verified | teacher/design.js, shared/assessment.js | tests/v8.mjs, tests/assessment.py | Grade from Studio. Group fields and quotas are edited against a reviewed selection. Imported metadata may be incomplete |
| 04d | Independent target distributions and equivalent difficulty | Partially implemented | teacher/design.js, teacher/quality.js | tests/assessment.py checks totals. tests/v8.mjs checks permutations | Add independent cross-cutting constraints and infeasibility reports. No calibrated item difficulties |
| 04b | Seeded A–D forms, shuffled keys and equivalent metadata | Implemented and verified | teacher/quality.js | tests/v8.mjs sizes 1–100 | Same items shuffled. No statistical equivalence claim |
| 04c | Weighted gradebook and partial credit | Implemented and verified | shared/assessment.js, teacher/insights.js, app.js | tests/assessment.py and tests/v8.mjs | Half marks manually assigned by the teacher. Legacy questions default to one mark |
| 05a | Audit KG and grades 1–12, term, unit, lesson, topic, skill, difficulty, type, source and teacher review | Partially implemented | bank.js, shared/content.js, scripts/audit-bank.mjs, teacher/lesson.js | docs/BANK-AUDIT.md, tests/core.mjs, tests/studio.py | Preserves English material, missing labels and inferred classification require review. 1,661 flagged assignments need triage |
| 05b | At least 400 independently meaningful reviewed questions per grade | Not implemented | bank.js, docs/BANK-AUDIT.md | Zero explicit bank approvals in the audit | Author and validate diverse items. Template changes and image reuses do not count as new reviewed questions |
| 05c | Age suitability, Saudi curriculum evidence and academic validation | Blocked by external requirements | teacher/quality.js, docs/CONTENT.md | Automated structural audit only | Need qualified reviewers and verified licensed sources. No official endorsement |
| 06a | Sheet IDs, student codes, forms, 2–5 choices and up to 100 rows on multiple sheets | Implemented and verified | teacher/omr.js, app.js | tests/scanner.mjs, tests/multipage.py | Grid 3 uses 2–3 pages over 40. Partial sets stay in memory until confirmed |
| 06b | Camera preview, imports, batch, projection, rotation, lighting, uncertain responses, corrections and confirmation | Implemented and verified | teacher/camera.js, teacher/omr.js | tests/offline.py synthetic tracks and tests/scanner.mjs | Coarse automatic registration, full-resolution ID and marks, fallback on failure. Teacher reviews blanks, erasures and multiple marks |
| 06c | Synthetic distortion corpus, ambiguous marks, false accepts, false rejects and uncertainty | Implemented and verified | scripts/omr-benchmark.mjs | docs/OMR-STUDY.md, 1,000 generated Grid 2 sheets with 40,000 rows | Controlled ranges and fixed sheet geometry. Erasures represented by faint marks. Extend to wider conditions |
| 06d | Physical camera, erased marks, page printing and device accuracy | Blocked by external requirements | teacher/camera.js, teacher/omr.js | docs/OMR-PHYSICAL.md is a protocol only | Requires real paper, printers, approved devices and independently labelled examples |
| 07a | HTML, browser print, visual PDF, editable DOCX, keys and student editions, marks, headers, logos, columns, bilingual tables and pictures | Implemented and verified | teacher/design.js, teacher/folio.js, teacher/exports.js | tests/studio.py PyMuPDF and python-docx | Native Word may reflow. Check real printers |
| 07b | Searchable direct PDF, fonts, bidi and selectable mixed-language text | Partially implemented | teacher/folio.js | tests/studio.py inspects searchable terms, Arabic, pages and edition separation | Browser-shaped image with invisible Unicode words. Bidi copy order and wrapped word alignment depend on viewer. No tagged PDF |
| 08a | Measured question blocks, tables, headers, answer areas, templates, drag and keyboard movement, undo, 50–200% zoom and preview | Implemented and verified | teacher/design.js | tests/studio.py | Oversized blocks require editing |
| 08b | Free positioning, resizing, guides, snapping, layers, shapes, page duplication | Partially implemented | teacher/sheets.js, teacher/design.js, teacher/exports.js | tests/sheets.py, tests/v8.mjs | Up to 12 student writing pages, 20 layers each. Word reflows in reading order. Question blocks remain semantic |
| 09a | PDF, DOCX, text, Markdown, PNG, JPEG, scanned PDF, page ranges, extraction limits and cancellation | Implemented and verified | teacher/source.js, scripts/ocr.mjs | tests/studio.py with English Tesseract | Word XML and basic tables only |
| 09b | English and Arabic mixed OCR, progressive previews, images, reading order, confidence and source evidence | Partially implemented | teacher/source.js, teacher/quality.js | tests/bilingual.py and tests/studio.py with local Tesseract 5.5, previews and low-score warnings | Complex columns and embedded media extraction remain. Language data installed separately |
| 10a | Join code, QR, timers, teams, reconnect, server deadlines, cleanup, results, CSV, validation and rate limits | Implemented and verified | live/host.mjs, teacher/live.js, live/student.js | tests/live.mjs 60 virtual seats, tests/live.py loopback | Trusted private HTTP, memory only |
| 10b | WebSocket, separate rooms, authenticated teacher actions, recoverable rooms and fallback | Partially implemented | live/host.mjs | tests/live.mjs, tests/live.py with and without sockets | Up to 8 rooms, separate bearer secrets, teacher-tab reload. Local room creation trusts loopback. No host-crash recovery or TLS |
| 11a | Anonymous student IDs, multiple classes, roster copies, progress, missing work, history, deletion and export | Implemented and verified | shared/progress.js, teacher/groups.js, teacher/backup.js | tests/groups.py, tests/offline.py | Roster copies are snapshots. Ungrouped legacy history still matches by code |
| 11b | Weighted scores, item difficulty, discrimination, skill and learner reports and targeted remediation | Partially implemented | teacher/insights.js, app.js | integration.mjs, tests/offline.py, tests/assessment.py, tests/written.py | Correlation hidden for fewer than 10 or no variance. Revision reuses weak choice items. No fresh validated parallel exercises or automatic written remediation |
| 12a | Preserve 100 configurations, offline progress, adaptive levels, rewards, touch, keyboard, bilingual instructions and teacher-created games | Implemented and verified | kids/activities.js, kids/progress.js, kids/zone.js, teacher/creator.js | tests/activities.js, tests/browser.py, tests/core.mjs, tests/studio.py | All configurations exercised. Input coverage sampled. Educator and motor accessibility review pending |
| 12b | Ten genuinely different mechanics, story depth and optional rewards | Partially implemented | kids/engine.js, kids/tracing.js | tests/browser.py, tests/tracing.py, docs/ACTIVITIES.md | See interaction inventory below. Shared choice handlers are counted once. Extend branching stories and per-reward controls |
| 13a | Device speech, listening, dictation, recording, playback, permissions and fallback | Partially implemented | shared/voice.js, app.js | tests/browser.py fake media, tests/studio.py fallback | Test installed voices |
| 13b | Local recognition and editable transcripts | Partially implemented | shared/voice.js, shared/transcript.js, scripts/speech.mjs | tests/speech.py real FFmpeg PocketSphinx, synthetic Flite and fake microphone | Optional external engine and acoustic data. Twenty English practice words only. Test live voices separately |
| 13c | Letter guides, stroke replay, undo, redo, lowercase, connected Arabic, stylus and geometric feedback | Partially implemented | kids/tracing.js | tests/core.mjs, tests/browser.py, tests/tracing.py | All uppercase and lowercase letters plus five connected Arabic examples. No physical stylus or educator validation. No handwriting recognition claim |
| 14a | English, Arabic, RTL, mixed text, content retention, localized menus, help and missing-label checks | Partially implemented | teacher/arabic.js, live/student.js, kids/zone.js, desktop/main.cjs, docs/GUIDE-AR.md | tests/offline.py, tests/live.py, tests/portability.py, tests/v8.mjs, tests/accessibility.py | Selected controls and blueprint inventory only. Native linguistic review pending |
| 14b | Translate all dynamic reports, notifications, empty states, errors, settings, scanner, backup and accessible labels | Partially implemented | teacher/arabic.js, teacher/insights.js, app.js | tests/portability.py, tests/offline.py | English remains in generated notices, reports and errors. Extend extractable string coverage and use qualified native review |
| 15 | Thirty original resources across twelve grades, metadata, kinds, preview, filtering, offline exchange, integrity and open format | Implemented and verified | assets/collection.js, teacher/resources.js, docs/EXTENSIONS.md | tests/v8.mjs and tests/offline.py | 30 sets plus The garden. Teacher review needed. Authorship and license self-declared |
| 16a | Local AI opt-in, discovery, structured validation, abort, timeout, bounds, streaming and deterministic fallback | Implemented and verified | scripts/inference.mjs, teacher/ai.js | tests/v8.mjs, tests/studio.py simulated stream | Adapter behavior only |
| 16b | Real local inference and quality evaluation | Blocked by external requirements | scripts/inference.mjs | No compatible installed model | Use an approved offline model without automatic download |
| 17 | Contracts, diagram, examples and tutorials for questions, validators, exporters, activities, resources and AI | Partially implemented | docs/EXTENSIONS.md, shared/packages.js, teacher/resources.js | tests/core.mjs, tests/v8.mjs, tests/studio.py | Validated data exchange. Extend independent conformance fixtures for all six interfaces. No arbitrary script loading |
| 18 | Navigation, search, shortcuts, feedback, recent documents, favorites, onboarding and synthetic demo | Partially implemented | teacher/start.js, teacher/shell.js | tests/portability.py, docs/screens/demo.png | Volatile 14-code sample, two weeks, favorites and Ctrl K. No full first-run tour |
| 19a | Keyboard, focus, contrast, responsive, zoom, reduced motion, touch and WCAG 2.2 AA | Partially implemented | style.css, teacher/shell.css | tests/accessibility.py, tests/browser.py, tests/studio.py, tests/offline.py | Ten bilingual axe states. Physical assistive technology and high zoom review remain per docs/ACCESSIBILITY.md |
| 19b | Chromium, Firefox, WebKit and Edge checks | Implemented and verified | tests/portability.py | Chromium 156 locally, Firefox and WebKit hosted run 53122495355, Edge 159 run 53125216731 | Selected keyboard, offline and RTL flows. Full suite uses Chromium |
| 20a | CSP, safe text, input validation, prototype rejection, document paths, bounded decompression and quotas | Partially implemented | server.mjs, shared/vault.js, teacher/source.js | tests/core.mjs, tests/v8.mjs, tests/studio.py, tests/bilingual.py | Decoder resource pressure, legacy inline scripts and same-origin storage remain risks |
| 20b | Renderer sandbox, IPC, consent, private processing, room controls and network abuse protections | Partially implemented | desktop/main.cjs, desktop/preload.cjs, live/host.mjs, SECURITY.md | tests/windows.py, tests/core.mjs, tests/live.mjs | Plain LAN traffic and loopback trust. Media prompt on physical Windows pending |
| 20c | Advisory audit, license notices, software bill of materials, disclosure and privacy reports | Implemented and verified | SECURITY.md, docs/PRIVACY.md, docs/LICENSES.md, two package locks | npm audit, CycloneDX inventories in evidence ZIP | Declared package scope only. Deprecated transitive build tools and independent security review outstanding |
| 21 | Comparable timing, memory, variability and budgets across twelve workloads | Implemented and verified | tests/perf.py, tests/compare.py, tests/compare_services.py | docs/PERFORMANCE.md, five alternating pairs plus 60-seat live and segmented recovery tests | Local synthetic workloads. No real WLAN timings, device capacity or broad speedup claim |
| 22a | Original icon, NSIS x64, metadata, native menus, save and print | Partially implemented | desktop, scripts/windows.mjs | tests/core.mjs, scripts/windows.mjs, 7-Zip, run 53125216731 | Seven icon sizes and Save verified. Unsigned. Print dialog, SmartScreen, media and menu usability require physical checks |
| 22b | Native installation, launch, offline, export, upgrade, retention and uninstall | Implemented and verified | .github/workflows/windows-desktop.yml | tests/windows.py, run 53125216731 installed V7, saved 4 questions, upgraded offline, retained data, saved DOCX through native dialog, uninstalled and retained isolated profile | GitHub Windows runner only. Earlier file dialog automation failure resolved. A separate cross-build is available locally |
| 23 | Separate shared engines and platform adapters, touch and future Apple compatibility | Partially implemented | shared, kids, teacher, desktop, docs/ARCHITECTURE.md | Chromium narrow layouts, WebKit Playwright | Browser bindings remain. No native Apple work or device claims |
| 24 | README, screenshots, demo, status, architecture, setup, teacher and contribution guides, security, licenses, conduct, issue and PR templates, changelog and CI | Implemented and verified | README.md, docs, .github, CONTRIBUTING.md, CODE_OF_CONDUCT.md, LICENSE | Repository link check, PR workflow, docs/screens/demo.png and blueprint-ar.png | Owner review remains. Platform matrix lists untested devices |
| 25 | Regression, migration, security, visual, failure, performance, accessibility, offline and integration fixtures | Partially implemented | tests, integration.mjs | 39 Node tests, full local regression, tests/visual.py student and teacher ink distribution, bilingual axe, native Windows and hosted checks | Representative visual checks, no physical hardware or comprehensive independent review |
| 26 | Incremental development, reuse, targeted tests and final regression | Implemented and verified | tests, docs/V8-CONTINUATION.md | Paired commits and regression logs | Re-run impacted checks after every product change |
| 27 | Zero additional cost | Implemented and verified | package locks, .github/workflows, docs/LICENSES.md | Local tools and standard public runners only | Model and device availability limited. No billing, paid services or store activity |
| 28 | Persistent recovery checkpoints and requirement status on the existing PR head | Implemented and verified | docs/V8-CONTINUATION.md, docs/V8-TRACEABILITY.md | Paired commit history and remote branch | Check latest remote head before continuing |
| 29a | Installer, web, staged desktop, complete source, checksums, test logs and reports | Implemented and verified | scripts/package.py, scripts/windows.mjs, docs/V8-BETA3-REPORT.md | Independent archive and SHA-256 checks in the review workspace | Native Actions artifacts expire. Local installer is a separate cross-build |
| 29b | Entire engineering and educational scope completed | Partially implemented | docs/ROADMAP.md | This matrix and beta.3 report | Partial, missing and blocked items above remain in scope |
| 30 | Preserve main, Pages, project identity and release control | Implemented and verified | feature/v8-intelligent-education | Draft #2 | No merge, deployment or release |

## How to read the evidence

- **Interaction inventory for 12.** The implementation includes visible pairing, hidden memory pairs, ordered selection, a path maze, jigsaw reconstruction, pen tracing, selectable answer tiles, typed recall, self-rated flip cards and direct choice. Dictation uses recall. Race, clock, quiz, balloon and goal reuse choice logic. Tile building and ordered selection share a learning objective. Mode counts alone do not establish ten independent educational engines.
- **Inherited scope.** The beta.2 document and visual engine maps to 07–08, camera to 06, native Windows to 22, source intelligence to 09, LAN sessions to 10, learner history to 11, games to 12–13, localization to 14, local AI and speech to 13 and 16, workspace to 02, resources to 15 and hardening to 19–21. Earlier verification is retained in [the beta.2 record](V8-BETA2-REPORT.md).
- **Known omissions.** Comprehensive embedded image extraction and column ordering (09b), durable live host crash recovery (10b), native tagged PDF output (07b) and full teacher review of the legacy bank (05b) remain unfinished. Real acoustic field trials, model quality and device validation require resources outside this environment.
- **Review evidence.** See the [beta.3 report](V8-BETA3-REPORT.md), [performance comparison](PERFORMANCE.md), [accessibility review](ACCESSIBILITY.md), [privacy review](PRIVACY.md) and [security review](../SECURITY.md).

Next step · Add a two-tab simultaneous gradebook submission test in tests/restore_guard.py. Submit two different codes from a shared starting gradebook. Require both results or an explicit retriable conflict. Serialize cooperating legacy writers in app.js and shared/storage.js without changing saved keys.

## Beta.4 implementation and verification

### B01–02, B16, B21 · Serialize workspace writes and reconcile concurrent student submissions

Restored all interrupted local edits. Added origin-scoped locking around legacy writes, transactional editors, snapshots and restores. Rebase only distinct append-only results. Gradebook edits and duplicate codes keep the rejected draft.

Checks · npm test 39 passed, npm run integration, tests/writers.py, restore_guard.py, recovery.py and groups.py passed. The baseline ignored the lock. An initial Node lock callback hung on synchronous exceptions. Wrapped it in an async callback and reran successfully.

Open · Concurrent writes from older clients or browsers without Web Locks still depend on comparison and IDB transactions. Extend draft history and browser termination testing.

Next · Adjudicate all 1661 original flags and publish an ID-level review queue with machine evidence and no inferred approvals.

### B03, B10 · Resolve the beta.3 machine flags and retain an educator queue for every decision

Audited the frozen 8090-row baseline. Corrected 1584 repeated grammar prompts with tense and verb context and 77 option or wording clues, preserving stable identifiers. Added twelve independently written reading drafts. The CSV records both versions and rationale for every flagged item.

Checks · npm run audit:bank verified 1661 corrections against the original IDs, 8102 valid assignments, zero duplicate grade signatures. 27 targeted Node tests passed including 1728 agreement and tense checks.

Open · 75 unverified editorial candidates across grades. Zero independent educator approvals. All 4800 reviewed items remain a human-review and authorship gap. Corrections to drills do not increase that count.

Next · Solve independent assessment quotas, extend digital choices and private teacher-marked responses, then improve document rendering.

### B04 · Solve simultaneous blueprint targets and exchange mixed written and choice tasks

Bounded exact specification search, optional disjoint approved forms, illustrated and listening prompts, private written keys, two to five choices, task8 and response8 import with manual half credit.

Checks · npm test, integration, mixed, assessment, written and portability passed in Chromium. A failing five-choice import exposed a fixed four-option uniqueness check, now corrected.

Open · Online typed work, educator review and psychometric equivalence remain open.

Next · Attach free-position layers to ordinary exam pages and verify native text PDF.

### B05, B06, B18 · Render tagged native PDFs and reserve ordinary exam space for movable objects

Selectable print path with font readiness, offline tagged Chromium conversion of exported HTML, explicit image fallback, docked boards with overlap warnings and ordered editable Word paragraphs. Added Windows PDF save regression.

Checks · sheets, written, portability and studio passed. PyMuPDF verified visible text operators, vector lines, font use, in-page word bounds and tag tree. Windows test compiles.

Open · Word reflows drawings. Ordinary pages reserve the lower 35 percent. Windows verification pending.

Next · Run multi-page batch recovery with the Grid 3 synthetic corpus.

### B07 · Resume checked scan pages and measure Grid 3 across 1000 synthetic pages

Bounded confirmation recovery per tab and activity, explicit discard and resume. Form B corpus over 40/40/20 rows.

Checks · node --test tests/scanner.mjs and multipage.py including reload passed. npm run bench:omr -- 1000 grid3 found 3000 deferrals, no unsafe accepts, uncertain singles or rejected pages.

Open · Tab close can remove drafts. Physical paper, camera and erased-ink accuracy unverified.

Next · Extract bounded PDF and DOCX image previews and preserve source references.

### B08 · Extract bounded Word and PDF media with local attribution

Limit internal raster previews to eight per import, validate expanded Word data and CRC, retain filenames, page or media identifiers and export small PNGs. Detect clear two-column reading order.

Checks · 17 V8 tests, studio.py with local OCR and PNG-bearing Word and PDF fixtures passed.

Open · Complex nested tables, vectors, unusual color spaces and ambiguous page layouts need manual review.

Next · Restore live sessions after host restart behind their teacher capabilities.

### B09, B16 · Lock restored classrooms to returning teachers and support managed TLS

Optional private atomic room snapshots, expiry and deletion, original seat recovery and server-side duplicate protection, optional HTTPS and WSS.

Checks · Six live tests passed including two rooms, restart, expiry, 60 student readers and invalid messages.

Open · No managed school certificate or physical classroom. Snapshot is private plaintext and depends on tab capabilities.

Next · Connect fresh revision selection, reduce repeated validation and enable a local general speech decoder.

### B10, B12, B13, B17, B19 · Select fresh revision prompts and support opt-in multilingual transcription

Reviewed-first grade and skill matching, draft status, bounded WAV adapter for an owner-provided whisper.cpp model, grade index, cheaper token similarity and equivalent beta.3 benchmark inputs.

Checks · 44 Node tests, local FFmpeg speech, groups, assessment and live browser tests passed.

Open · Real general speech and AI inference require supplied models. Performance comparison follows final code.

Next · Enable online submission of mixed response files before starting the supplemental module.

### B04, B09 · Accept local written submissions through a teacher-controlled inbox

On the loopback Live host open a written inbox. Students submit the saved response8 file with a separate inbox code on the student link. Teacher refreshes, reviews and confirms. Drop forged scores and reject duplicates.

Checks · Seven live tests, WITH_LIVE=1 mixed.py and two-browser live.py passed.

Open · Trusted group only. Limit 60 files, 125 KB each, four MB total per inbox and two hours in memory. A shared PIN does not authenticate a learner. Keep original files.

Next · Build explicit phonics data and a local audio inventory. Remaining beta.4 verification and packaging follow integration.

### B14, B20 · Exercise six extension contracts independently

Add executable examples for question, validator, snapshot exporter, activity, sealed resource and local AI boundaries.

Checks · All six tests passed with node --test tests/contracts.mjs. Chromium renderer termination and cold offline recovery also passed.

Open · No approved local AI model is present. Real inference remains unverified.

Next · Verify Windows native installation and paired performance, then archive the regression evidence.

### B02, B15, B16, B18, B20, B21 · Wait for durable writes without relying on page eval

Recovered engineering head 682cd3d8d44d with the local unsigned build and TLS evidence intact. Chrome 159 refused a Playwright eval helper. Use bounded direct state probes and handle a pending initial exam save. Kept the application CSP unchanged.

Checks · groups, phonics, phonics_games and offline passed in Chromium. Node TLS evidence passed for trusted HTTPS and WSS, rejected wrong Origin and rejected default-untrusted fixture. Native Windows 53162901504 passed including Edge, V7 upgrade and both native save dialogs.

Open · Hosted Chrome rerun pending. Native artifact redirect forbidden from shell. Local unsigned installer was cross-built and verified separately.

Next · Collect CI and full regression outputs. Compare beta.3 and beta.4 and deliver the remaining reports.

### B04, B20 · Verify the imported student before entering partial credit

Hosted run 53194879923 exposed a test race. Use different codes for the inbox and subsequent file, wait for the imported identity and check the saved student alongside the score.

Checks · Three Chromium passes of tests/mixed.py, twice WITH_LIVE=1 and once with file only. This includes a five-choice item and forged credit fields.

Open · Hosted Chrome rerun pending. Score entry still requires teacher confirmation.

Next · Exercise a disposable full browser termination and finish the final regression and evidence records.

### B02, B16, B20 · Guard legacy updates against stale renderer caches after a lock handoff

Run 53195343348 and a local reproduction showed two success messages for one case-insensitive code. Keep the four legacy storage keys, compare fingerprints inside an IndexedDB write transaction, wait for prior appends to become visible and refresh fingerprints with workspace restores. Added deterministic stale reads to the offline writer race.

Checks · All 54 Node checks, writers with real and injected lag, restore_guard, recovery including the segmented archive, mixed file and live responses passed.

Open · Older clients do not participate. A mismatch after manual editing, abrupt storage loss or legacy app use can require exporting the profile and an explicit reviewed restore. Web storage and IDB cannot be committed as a single transaction.

Next · Repeat the disposable process crash test, high zoom checks, paired benchmarks, full browser suites and both installer builds.

### B02, B15, B20, P23 · Exercise whole-browser termination during restore and real browser zoom

Test isolated renderer and entire browser crashes with a pending restore transaction. Added actual Chromium zoom through disposable preferences. Recorded geometry for the library, RTL blueprint, map and lesson.

Checks · Both crash modes passed with an interrupted legacy value and marker on disk and original planner recovered offline. browser_zoom.py passed at ratios 2 and 4 with 640 and 320 CSS pixels respectively.

Open · The browser may flush the marker before other keys. Early crash runs observed both states. Hardware power loss and assistive technology trials remain open.

Next · Build the new Windows installer, run the final suite and compare the new storage guard with beta.3.

### B02, B16, B20 · Cover IndexedDB revision conflicts in the Node integration harness

The data-URL Node harness failed to resolve relative dynamic imports in run 53196107775. Resolve local imports against the checkout and use a pinned, test-only IndexedDB implementation. Check rejection even with Web Locks absent and the stale value presented twice.

Checks · npm run integration passed the additional conflict case plus scanning, workbook, duplicate and PDF checks. npm audit found zero known vulnerabilities.

Open · The simulated Node adapter supplements real Chromium fixtures. No runtime libraries changed.

Next · Finish cross-browser, installer, performance and regression verification and record results in both matrices.

### B04, B07, B15, B20 · Wait for completed classroom actions and verify keyboard access to mixed scripts

The local offline test read an absent record while creation was pending. Hosted 53196306354 expected Tab to skip the new script field. Check durable activity state before scanning or importing and assert each relevant keyboard stop.

Checks · Chromium multipage, offline, archive and V7 upgrade passed. tests/accessibility.py passed five English and five Arabic axe states with keyboard assertions.

Open · Physical scanner, high contrast OS and assistive technology checks remain open.

Next · Watch the new PR checks and finish the phonics guide and verification package.

## Beta.4 acceptance matrix

Original brief B01–B24. The [Arabic supplement](ARABIC-PHONICS-TRACEABILITY.md) has its own P01–P30 record. Previous state is the saved beta.3 baseline. Earlier checkpoint notes above document the changes and failed attempts. The table below describes acceptance after integration. For Python filenames run `python tests/NAME.py` unless a path is specified. For .mjs suites run `node --test tests/NAME.mjs`. The [installation guide](INSTALL.md) lists service prerequisites. See [local log](evidence/beta.4/regression.txt), [hosted log](evidence/beta.4/hosted.txt) and [next work](ROADMAP.md).

| ID | Previous → current | Implementation | Command and actual observation | Unfinished engineering or verification dependency |
|---|---|---|---|---|
| B01 | Interrupted beta.4 → recovered | V8-CONTINUATION.md, git history | git log, git status, gh pr view 2 and git ls-remote matched the existing branch | Unsaved process memory cannot be established |
| B02 | Journal and conflict checks → serialized writers, prompt recovery, stale-cache detection and crash tests | shared/storage.js, shared/vault.js, app.js, teacher/prompt-drafts.js, kids/progress.js | writers, restore_guard, recovery, upgrade, renderer_recovery with and without CRASH_BROWSER=1 and evidence/beta.4/divergent.py passed. Both codes preserved, duplicate draft retried, 12,643,084-byte segmented backup restored | Cross-store power loss, uncooperative old clients, physical low disk and universal editor history remain open |
| B03 | 8,090 assignments with 1,661 flags → 8,102 with zero machine flags | shared/editorial.js, shared/spelling.js, shared/reading.js, teacher/quality.js, scripts/audit-bank.mjs | npm run audit:bank and beta4.mjs passed. Every flagged ID has a correction | All 1,661 pending teacher review. Zero independently approved per grade. Gap 4,800 |
| B04 | Seeded forms and written papers → simultaneous targets and mixed answers | shared/constraints.js, shared/written.js, teacher/written.js, student/task.js, live/host.mjs | beta4.mjs, assessment, written and WITH_LIVE=1 mixed passed contradictory inputs, private task, five choices, inbox, forged credit and half marks | Bounded search, limited parallel material, no psychometric calibration. Matching and composition are teacher marked |
| B05 | Image download with text overlay → native print and converter plus fallback | teacher/folio.js, teacher/exports.js, scripts/text_pdf.py, shared/office.js | sheets, written, phonics_print and print_samples.py passed content, geometry, vector/Word checks on fixtures | Legacy direct visual paths, all-template reading order, native Word, PDF/UA and physical print remain open |
| B06 | Extra drawing pages → ordinary reserved region | teacher/design.js, teacher/sheets.js, teacher/folio.js | sheets passed drag, layers, bounds, duplicate pages, undo and three exports | Free flow around ordinary positioned objects, arbitrary placement and native Word fidelity remain partial |
| B07 | Grid 2 study → Grid 3 and incomplete-set resume | teacher/omr.js, app.js, scripts/omr-benchmark.mjs | npm run bench:omr -- 1000 grid3, scanner.mjs, multipage, offline passed. 3,000 deliberately ambiguous rows and 10 clear singles deferred. See separate erasure sets. No unsafe accepts in study | Same-tab resume. Erasures tested synthetically. Real cameras and field error rates unverified |
| B08 | Text and OCR → bounded media and column handling | teacher/source.js, scripts/ocr.mjs | WITH_OCR=1 studio, bilingual and v8.mjs passed generated DOCX, PDF media and Arabic/English image fixtures | Complex tables, low-quality scans, full attribution linkage, cancellation and decoder pressure remain partial |
| B09 | In-memory rooms → optional recovery, TLS and hand-in | live/host.mjs, teacher/live.js, server.mjs | live.mjs, live with WS and NO_WS=1 and node docs/evidence/beta.4/tls.mjs passed restart, 60 simulated clients, deadlines, expiry, scoped trust and isolation | Real school network and certificate provisioning external. Snapshots are sensitive plaintext. Inbox expires in memory |
| B10 | Roster analytics and repeated revision → fresh skill drafts | shared/progress.js, teacher/insights.js, app.js | groups, assessment, written and beta4.mjs passed missing work, class separation, weighted results, credit and unused stems | Parallel approved exercises depend on educator review. No automatic identity reconciliation |
| B11 | 100 activity settings → 20 further learning tasks | kids/activities.js, kids/phonics-games.js | npm run e2e completed all 100. phonics_games completed every additional round. See [interaction families](ARABIC-PHONICS-REPORT.md) | Shared families counted separately from activity names. Branching, story depth and educator review remain open |
| B12 | 20-word local dictation and five joined examples → optional general decoder and eight words | scripts/speech.mjs, shared/transcript.js, kids/tracing.js | speech, tracing, phonics_games passed FFmpeg recognition, keyboard and simulated pointer input | No approved multilingual model or physical pen. No pronunciation or handwriting scoring claim |
| B13 | Partial Arabic UI → extended controls, Arabic module and sampled inventory | teacher/arabic.js, teacher/written.js, kids/phonics*.js | portability and offline passed RTL, switching and content isolation. python docs/evidence/beta.4/labels.py scanned 20 routes | Dynamic errors, reports, accessible names and full inventory incomplete. Native review external |
| B14 | Example contracts → six independent examples | tests/contracts.mjs, scripts/inference.mjs, teacher/ai.js | contracts.mjs passed 6 examples. studio exercised unavailable service and simulated results | Approved real inference, cancellation and model memory profile blocked by missing local model |
| B15 | Sample class, tool search and narrow widths → zoom and additional axe | teacher/start.js, teacher/shell.js, kids/phonics.css | accessibility, phonics_accessibility, browser_zoom, portability passed sampled A/AA states, 200% and 400% zoom and portable smoke | Not all screens covered. Assistive technology, physical devices and broader onboarding trials open |
| B16 | Threat model and locks → stronger storage guards and transport tests | SECURITY.md, live/host.mjs, shared/vault.js, desktop/main.cjs | npm audit in both trees plus desktop production-only audit returned zero known advisories. TLS, stale reads and corrupt inputs tested | Four upstream build deprecations, shared origin, decoding limits and desktop prompts remain |
| B17 | Prior regressions → paired budgets and focused changes | shared/content.js, teacher/quality.js, tests/compare*.py | Isolated compare.py browser medians met the thresholds. Loaded OMR exceeded 120 ms. [Results](PERFORMANCE.md) | Offline reload, filters, PDF and OMR medians increased in the isolated comparison |
| B18 | Earlier native build → unsigned x64 beta.4 | desktop/, scripts/windows.mjs, .github/workflows/windows-desktop.yml | npm run cross:windows passed, [Windows run](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53278520213) passed upgrade, offline launch, native saves, Edge and uninstall | Local and hosted binaries have distinct hashes. Native print, policy, signing and owner hardware open |
| B19 | ES modules → reused storage, Office, audio and print boundaries | shared/office.js, shared/storage.js, shared/voice.js, teacher/folio.js | npm run integration, written, phonics_print and contracts.mjs passed | Camera, DOM and networking remain browser-dependent. No Apple build |
| B20 | 39 baseline checks → 60 Node checks and expanded browser coverage | tests/, docs/evidence/beta.4 | npm test passed 60/60. Hosted regression repeated after fixes. See updated evidence below | Automated fixtures and selected engines only. External tests remain listed above |
| B21 | Existing log → incremental dual matrices | V8-CONTINUATION.md, both traceability files | git log and git ls-remote checked pushed checkpoints | Use last log entry and compare remote before editing |
| B22 | Zero-cost policy → maintained | docs/LICENSES.md, package locks | npm ls and npm audit reviewed. Public standard runners and local tools used | No billing, purchases or automatic model downloads |
| B23 | beta.3 packages → review files | scripts/package.py, scripts/windows.mjs, docs/evidence/beta.4 | npm run package checked staged bytes and both ZIPs. Installer verified. [Delivery record](V8-BETA4-REPORT.md) | Native artifact retention limited. Full source and evidence ZIPs assembled from clean review head |
| B24 | Existing draft → owner review held | PR #2, feature/v8-intelligent-education | gh pr view and git ls-remote checked open draft and untouched main | No merge, deployment, release, URL changes or iOS work |

### B01–B24, P01–P30 · Record beta.4 acceptance evidence, open requirements and reproducible review packages

Recorded both briefs, local and hosted regression evidence, the educator and audio gaps, older-client divergence and retry, control inventory, classroom guidance, supply chain and Windows evidence. The application is at 537d0a74c094. The native build is 99f16f41df3f. Later changes cover tests, development dependencies and records.

Checks · 54/54 Node, integration, local regression resumed at the corrected offline fixture, full PR 53196895712, Firefox and WebKit job 164732540346, Windows and Edge 53196122528 passed. Standalone divergent profile recovery passed. 41 tagged A4 PDFs plus 41 Word samples passed. 24 and 30 ordered matrix rows and relative links checked.

Open · See ROADMAP and both matrices. Zero approved independent questions and zero qualified audio approvals. General models, physical scanning, devices, native Word, school network and assistive checks need external evidence. Hosted installer expires 2027-01-04. Local installer is a separately verified cross-build. Keep the draft open.

### B02, B13, B20 and P22 · Resumed review

The Backups tool now checks a sealed gradebook export against a reselected file. After confirmation it compares both the raw local value and IDB revision under the workspace lock. Only the gradebook revision changes. The previous gradebook cannot be recovered from its hash. Preserve earlier exports. For an empty, missing or invalid gradebook use a trusted backup. The independent fault and offline test is tests/reconcile.py. The question search placeholder now switches with the interface.

Run 53201113413 timed out after 6.5 seconds on a DOCX download. Local reproduction produced all 14 one-page A4 PDFs and all 14 editable documents. The test now allows 30 seconds and retains the contents, image and layout checks.

Next · Add a version-compatible private Arabic Phonics World record to both archive formats. Keep older files readable and preserve data omitted in an older file.

### B02 and P25 · Workspace archive

Current phonics records participate in the same IDB transaction and revision checks as the five original tools. Both versions of both archive formats passed tests/phonics_backup.py. The older 12,643,084-byte segmented test and recovery checks still pass.

Next · Resolve the save and immediate navigation race in tests/browser.py exposed by hosted run 53236105455. Defer rendering a stale Saved Exams list or refresh on commit, even with a queued workspace lock.

### B02, B20 · Saving during navigation

tests/browser.py now holds the workspace lock while opening Saved Exams and verifies the saved illustration and alternative text after release. The view refreshes on commit. A later deletion cannot replace another open tool. Local Chromium completed 100 activities, exports, offline routes, RTL and accessibility checks.

Next · P06 and P12. Keep the phonics backup fixtures and the queued navigation test in the full regression run.

### B07 · Erasures and changed answers

The original cutoffs accepted 60 ambiguous rows across the first 120 generated pages (9 partial, 51 changed). The initial adjustment still missed one changed answer with noise on 1,000 pages. Current independent conditions require more than 74% fill and less than 7% in the second choice for a definite answer. All uncertain rows require manual decisions. The review panel explains estimated shading and jumps to unresolved answers. Changing a choice clears confirmation.

- [1,000 Grid 3 pages](OMR-GRID3.md) · 10 clear singles deferred.
- [1,000 pages with erasures](OMR-ERASURES.md) · 9 clear singles deferred.
- [Second seed, 1,000 pages](OMR-ERASURE-HOLDOUT.md) · 10 clear singles deferred.

Zero false accepts and zero rejected pages on these final generated sets. This is a controlled comparison, not a claim about real pencils or cameras. tests/multipage.py also forces a light second choice and requires a correction and renewed confirmation. Continue with the [physical validation protocol](OMR-PHYSICAL.md).

Next · P15 and P16, then the full 28 by 14 by two print matrix.

### B03, B07 and B20 · Independent review evidence

The new [packet workflow](EDUCATOR-REVIEW.md) covers the union of 1,661 corrected assignments and 75 editorial candidates. Tests confirm the 1,735 distinct tokens, withheld keys, second-reader requirement, conflicting returns, changed tokens and optional citations. tests/educator.py exercised a local illustrated packet at 390 px and a synthetic response. No real reviews, approvals or independent counts were added. The offline OMR regression now proves that changing the selection after checking the confirmation box requires fresh confirmation.

Next · Complete P22 matrix verification and reconcile native packaging and regression results with the draft head.

### B17, B18, B20–B24 · Regression and owner review

The [hosted regression](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53238497085) passed on `a9866b31f59b`, following the scanner and sukun fixture fixes. See [selected output](evidence/beta.4/hosted.txt), [local transcript](evidence/beta.4/regression.txt) and [measurement conditions](PERFORMANCE.md). Three dependency scans found zero known vulnerabilities. Four transitive build dependencies are deprecated. Native Windows and cross-built installer checks have separate hashes in the [owner report](V8-BETA4-REPORT.md). The 784 phonics worksheet combinations in both formats passed structural checks.

Next · B02. Start a two-tab prompt recovery test in tests/written.py. Implement per-activity revisions in teacher/written.js, separate from submitted responses. Require review before recovery, reject stale updates and cover quota, discard, restart and cancellation. See [the remaining work for both phases](ROADMAP.md).

### B02, B20 · Queue drain and offline game progress

Verified the interrupted review head f308da8728e6 against the remote, draft #2 and successful run 53239228927. The [Arabic progress test](evidence/beta.4/offline-games.txt) now checks committed records and the app waits for pending writes before closing the phonics dialog. Browser shutdown can still interrupt uncommitted work. Continue with the per-activity prompt recovery test.

### B02, B04, B15 · Private written drafts

The Classroom editor autosaves title, script, mark fields, prompt type, question, skill, private guide, choice link and row order separately from the gradebook. Each activity has a local slot, including a standalone slot before the first activity. A saved draft blocks new edits until reviewed or explicitly discarded. Review can recover the previous revision. The teacher can undo or redo up to 30 edits per session. A changed choice exam must be attached again. The private copy download after a failed write preserves text for manual recovery.

The offline tests/written.py fixture passed two-tab conflict, reloading partial fields, cancellation, undo and redo, transaction abort, simulated quota exception, retry, save and discard. writers, mixed, reconcile and recovery passed, including segmented backup and stale gradebook handling. See [privacy](PRIVACY.md). A crash between final paper creation and draft cleanup can leave a redundant draft. Confirm the list before saving again. Physical low storage and automatic recovery in the other editors remain open.

Next · P16. Reuse the geometric tracer for joining forms and the first two marked letters of each sukun model. Exercise non-joining shapes, keyboard steps, reduced motion and review credit.

### B02, B20 · Publishing after interrupted restore

Hosted run 53277368069 exposed a retry failure. A teacher who tried to save during a workspace restore could not save again after recovery until another field changed. Review and save now rechecks the exact draft revision on every confirmed attempt. tests/restore_guard.py passed the original two-tab scenario and verified cleanup after publication. tests/written.py verified that a stale draft still cannot publish. Ten English and Arabic axe and classroom keyboard states passed.

Next · P26 rapid replay and B03. The old standalone spelling prompt can present a second valid word, for example “do” next to “dog”. Add semantic clues, specific distractors and blind review coverage without counting repeated templates as independent questions.

### B03, B04, B20 · Spelling in context

The [extension audit](evidence/beta.4/spelling-review.csv) records 648 assignments separately from the original 1,661 corrections. Extra checks flagged 640 context-free questions and one answer in a prompt. Each of the 72 targets has a specific sentence, plausible alternatives and a private spelling note. Reuse across ten grades remains practice. The blind packets cover 2,375 unique IDs. No approved counts changed.

Checks · npm run audit:bank returned 8,102 valid and zero warnings under the current checks. npm test passed 59/59, including the original ledger, key preservation, privacy and exact token coverage. npm run integration, npm run package and the educator and assessment browser suites passed.

Next · Complete integrated Windows, web and regression checks. Then audit the arithmetic reading drills for answer leakage and grade fit. Preserve distinct educator review decisions for each assignment.

### B03, B04 and B20 · Reading evidence and balanced choices

[All 1,920 legacy quantity drills](evidence/beta.4/reading-review.csv) previously echoed the only number in the prompt. It was always the smallest choice. shared/reading.js now gives each grade its own reading context with four relevant facts. Each evidence position and numeric rank is correct 40 times per grade. IDs and numeric keys are unchanged. Twelve practice formats cannot establish an independent count. No additional educator approvals are claimed.

Tests initially found 80 grade 12 prompts exceeding the package limit and an illustration fixture that assumed packet 1. Shortened the grade 12 introduction, located the actual illustrated packet and added the full package validator to scripts/audit-bank.mjs. npm test passed 60/60. npm run audit:bank checked 8,102 items with zero current warnings. Integration, package and the offline educator browser passed with 4,295 records across 149 packets.

Next · Verify the same build in both Windows toolchains and the packaged web archive. Separate generated material from qualified independent reviews. Then add a bounded history for roster edits with a two-tab conflict fixture.

### B02, B05, B17, B18, B20 and B23 · Integrated review at 0fd929d2a8c1

The [hosted checks](evidence/beta.4/hosted.txt) cover the 60 Node tests, integration, Chromium, additional browser smoke tests and Windows upgrade. The [delivery record](V8-BETA4-REPORT.md#delivery-for-owner-review) distinguishes the native binary from the local cross-build. The [100-item proof](evidence/beta.4/long-paper.txt) preserved every question and excluded private explanations in both 14-page PDFs and the editable Word export. The [performance report](PERFORMANCE.md) separates isolated samples from an overloaded OMR run above budget.

Two cold browser trials could not establish the pre-recovery state. Using a cached page without startup scripts in tests/renderer_recovery.py prevents an automatically reopened tab from restoring the workspace ahead of inspection. Both local termination modes now verified a matching journal, interrupted legacy data, restored offline values and journal cleanup. See the [transcript](evidence/beta.4/regression.txt). Power loss and real disk pressure remain separate tests.

Next · B02/B10. In tests/groups.py change the same roster in two offline tabs. Require explicit draft review, bounded undo and redo, scoped conflict handling and preservation of marks and student export privacy. Then P21 teaching pack conflicts.
