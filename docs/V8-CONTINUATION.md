# V8 development continuation

**Current target · 8.0.0-beta.5.** Read the last checkpoint first. Verify the live head of draft #2 against Git and read [the matrix](V8-TRACEABILITY.md), [beta.3 baseline](V8-BETA3-REPORT.md) and [roadmap](ROADMAP.md). A checkpoint records its immediately preceding implementation commit. Run `git rev-parse HEAD` for the checkpoint commit itself. The earlier history is retained below.

## 8.0.0-beta.2 continuation

Work only on `feature/v8-intelligent-education` in [draft #2](https://github.com/m13sh131-glitch/English-Exam-Generator/pull/2). Keep main, production and releases unchanged. Use only free local tools and the public repository's standard validation. Preserve profiles and keys. Use synthetic test data. Do not enable billing, paid APIs or publication.

## Recovery

Remote head `de1f78f36efe5bebaa1688550fef31c98f0b62e9` matched draft #2, 12 commits ahead of V7 merge `e63f151`. [Run 53020936979](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53020936979) passed including the fixed archived worker. No PR discussion, saved task attachments, dirty files, stashes or unreachable Git objects were available. Prior unsaved changes could not be recovered. The beta.1 report, [milestones](V8-PROGRESS.md), [roadmap](ROADMAP.md) and code were the baseline.

Already working at recovery were local lesson imports, seeded exams, measured HTML, manual-reviewed four-option OMR, gradebook backups, revision reports, polling LAN quizzes, 100 game configurations, guided tracing, bilingual Kids Zone, recordings, opt-in loopback inference, planner, decks, resource validation and offline archives. Keep these paths covered. See [beta.1 evidence](V8-REPORT.md).

## How to resume

Fetch the named branch, compare its head with PR #2, inspect status and recent history, then read the last entry below. Each entry identifies the tested engineering commit. A following documentation commit records its SHA. Run Node 24 and the [regression commands](INSTALL.md) with `node server.mjs --live 127.0.0.1 --ocr` and `WITH_OCR=1` when English Tesseract is available. This workspace uses `npm_config_cache=/workspace/.npm-cache`. Archive checks require a fresh `npm run package`.

## Initial open work

1. Carry measured pages into custom direct PDF, Word and applied previews. Check mixed scripts, tables, keys and long questions.
2. Add camera preview and versioned configurable OMR. Keep explicit review. Physical phone, paper and lighting tests still required.
3. Extend and verify native integration, produce the unsigned x64 installer and test install, upgrade, permissions and uninstall in Windows.
4. Add scanned-PDF OCR and safer document handling. Validate languages and local model and speech behavior.
5. Improve classroom reconnects and load coverage, roster management and learner analytics. Verify a physical LAN independently.
6. Extend game mechanics, teacher Arabic and accessibility. Test with educators, assistive technologies and additional browsers.
7. Protect workspace revisions, backups and cross-tab writes. Expand licensed resources. Check security, packaging and performance at every step.

## Checkpoints

### Resume beta.2 from verified beta.1 archives

Latest engineering commit `e2870c13b703` · Aligned root, desktop, installer docs and cache version.

Modified files · README.md desktop/package-lock.json desktop/package.json docs/INSTALL.md package-lock.json package.json student-sw.js and this log.

Tests · Node 24 baseline 21/21 and integration passed with existing PDF.js font warnings. Beta.2 packaging and extracted nested-path archive regression passed.

Remaining work and limitations · All initial open work above. No prior beta.2 worktree found.

Next step · Share the Designer pagination result with custom downloads in teacher/design.js and teacher/exports.js.

### Share measured designer pages across visual PDF, editable DOCX, print and Studio

Latest engineering commit `debec438b97d` · Custom layouts preserve paper dimensions, columns, question order, images, marks, table and key selection. Existing non-designed exams retain their exporters.

Modified files · app.js student-sw.js teacher/design.js teacher/exports.js teacher/folio.js tests/studio.py and this log.

Tests · 21/21 Node, integration and WITH_OCR=1 studio passed. PyMuPDF reopened Letter pages, python-docx checked editable bilingual content, 24 illustrations, margins and page breaks, and Chromium checked applied previews and key exports.

Remaining work and limitations · Visual PDFs are images. Use Print for selectable text. Native Word may repaginate. Long blocks still need manual edits. Open items 2–7 remain.

Next step · Connect explicit camera preview and capture to the existing scanner worker. Version the grid and keep beta.1 four-choice scans compatible.

### Capture live sheets locally and grade versioned two to five choice papers

Latest engineering commit `66142bb1cec9` · External paper keys use Grid 2 with two ID bands and frozen answer counts. Existing four-choice sheets still work. Reviewed results round-trip through gradebook validation, analytics and exports. Camera capture stops on use, exit or activity switch.

Modified files · app.js student-sw.js teacher/backup.js teacher/camera.js teacher/insights.js teacher/omr.js tests/offline.py tests/scanner.mjs and this log.

Tests · Both scanner tests, JPEG integration and offline Chromium passed, including a simulated five-choice video track, mismatches, rejected permission and a late grant after navigation. The camera fixture needed continuous canvas frames.

Remaining work and limitations · No physical accuracy claim. External keys have no question text for revision or student task export. Reprint pre-V8 sheets. Open items 3–7 remain.

Next step · Wire desktop export dialogs and native print shortcuts, verify staging and build the unsigned installer on the local machine.

### Read selected scanned PDF pages with opt-in local OCR

Latest engineering commit `d5a3f6b8a0e5` · Source Lab defaults to selectable text. Automatic and forced modes reuse loopback Tesseract with a single explicit confirmation, bounded sequential rendering, cancellation and cited page labels. Hardened PNG checks.

Modified files · app.js scripts/ocr.mjs student-sw.js teacher/source.js tests/studio.py and this log.

Tests · WITH_OCR=1 studio passed against a restarted Node service with installed English Tesseract. A mixed fixture retained selectable text on page 1 and transcribed only page 2.

Remaining work and limitations · No Arabic Tesseract data installed. Complex columns, layout reconstruction and real classroom documents need validation. Native packaging and items 5–7 remain.

Next step · Finish the local Linux NSIS cross-build and verify the x64 payload against the latest source.

### Wake classroom clients on phase changes and release closed seats

Latest engineering commit `38ef8d0554c3` · Authenticated long polling wakes on a phase change or submission. Unchanged replies omit question images. An answer can interrupt a wait and session closure clears a stale token.

Modified files · docs/CLASSROOM.md live/host.mjs live/student.js tests/live.mjs tests/live.py and this log.

Tests · All three live tests including 60 simultaneous synthetic seats passed. Two Chromium contexts passed join, answer, reconnect, reveal, CSV, close and stale-seat removal on loopback.

Remaining work and limitations · Trusted private HTTP only. No physical LAN capacity or latency measurement. Remaining native, roster, storage, localization, resource, game and speech work is tracked above.

Next step · Verify the built NSIS payload and document the Linux cross-build, then add roster reconciliation to gradebook backup and analytics.

### Build and verify an unsigned Windows x64 installer with native export and print controls

Latest engineering commit `206d0fd183a2` · Added single-instance focus, app ID, save dialogs and a one-way print menu. Disabled publishing and differential packaging. Added a Linux cross-build and executable, ASAR and checksum checks. Installer remains a local artifact.

Modified files · desktop/main.cjs desktop/native.cjs desktop/package.json desktop/preload.cjs docs/INSTALL.md package.json scripts/cross-windows.mjs scripts/desktop.mjs scripts/package.py scripts/windows.mjs tests/archive.py tests/core.mjs and this log.

Tests · 8 core tests and syntax, both archives and offline extraction passed. npm run cross:windows succeeded with ELECTRON_BUILDER_COMPRESSION_LEVEL=1. Verified x64 executable, ASAR file equality and NSIS archive including app-64.7z and uninstaller via 7-Zip.

Remaining work and limitations · No system Wine. Downloaded Wine failed to start and builder update metadata failed until publishing was disabled. Cross-build uses the pinned NSIS reader. No Windows launch, install, print, camera, upgrade or uninstall test. Rebuild after any app edits.

Next step · Add validated activity rosters and stale-tab protection to the existing gradebook. Then cover workspace restore, resources, practice, speech and localization.

### Track roster participation and prevent stale gradebook overwrites

Latest engineering commit `81a1ff1dafc8` · Optional activity rosters reconcile private codes, missing responses and extra codes. Class-only reporting protects individual printouts. New backups validate rosters. Stale gradebook writes fail before replacement and history skips unnecessary item analysis.

Modified files · app.js integration.mjs student-sw.js teacher/backup.js teacher/insights.js tests/offline.py tests/v8.mjs and this log.

Tests · Seven V8 tests, integration and Chromium offline tests passed, including restore, private report scope and conflicting second-tab changes. The integration harness now retains writes in memory to model storage accurately.

Remaining work and limitations · No student identity service. A localStorage comparison cannot guarantee simultaneous writes across processes. Other stores still need recovery. Native field checks remain open.

Next step · Implement validated workspace backup, rollback and transactional IndexedDB restore. Verify with synthetic data and quota failures.

### Back up and restore the teaching workspace with validation and quota rollback

Latest engineering commit `00e224213bce` · Backups now covers nine current data sets across IndexedDB and legacy storage. Schema and digest checks precede a replacement preview, backup of existing data and explicit confirmation. A single IndexedDB transaction guards scoped writes and detects concurrent changes.

Modified files · app.js docs/PRIVACY.md shared/vault.js student-sw.js teacher/design.js teacher/shell.js teacher/workspace.js tests/offline.py and this log.

Tests · Chromium offline round trip passed with existing exams, activities, code rosters and resources. Tampered files rejected, a forced quota failure rolled back both stores, and an unrelated origin key survived.

Remaining work and limitations · 12 MB overall cap. Settings and previous revisions are excluded. Recovery compensates for reported failures but cannot be crash-atomic across browser storage APIs. Close other tabs and retain a backup.

Next step · Add local dictation and answer tiles to Game Creator, typed vocabulary validation for the optional model and offline teaching sets. Then extend teacher Arabic and rerun full regression and packaging.

### Turn reviewed vocabulary into answer tiles and local dictation games

Latest engineering commit `42e5561ba43c` · Game Creator gained answer tiles for words and phrases, undo and correction, and dictation using local speech with a transcript fallback. The optional vocabulary task validates distinct clues and words before opening an editable draft. Truncated responses are rejected.

Modified files · app.js docs/LOCAL-AI.md kids/engine.js scripts/inference.mjs shared/packages.js student-sw.js teacher/ai.js teacher/creator.js tests/studio.py tests/v8.mjs and this log.

Tests · Eight V8 tests passed including Arabic combining marks. Chromium studio passed with simulated streamed vocabulary, keyboard-accessible tiles, undo, a remote-only voice list and dictation fallback. English OCR also passed.

Remaining work and limitations · No installed model or physical speech device tested. Vocabulary and activities need teacher review. No recognition or pronunciation scoring.

Next step · Add searchable grade and format filters and validated original resource sets. Then localize teacher navigation, verify access and rebuild all artifacts.

### Expand the searchable offline library with original teaching sets

Latest engineering commit `b04e6e242e32` · Six new MIT practice sets join The garden. Search by skill or title and filter by suggested grade and type. Existing package review and installation handle games, flashcards, a worksheet, exam and interactive presentation.

Modified files · assets/collection.js student-sw.js teacher/resources.js tests/offline.py tests/v8.mjs and this log.

Tests · Nine V8 tests and Chromium offline suite passed. Each new packet round-tripped with its license and digest. Offline search installed At the library and reopened the editable tile game.

Remaining work and limitations · Examples need teacher review. No official alignment, licensed textbook imports or external catalog. Physical and model checks remain open.

Next step · Implement Arabic teacher navigation, safe localized controls and RTL layout. Test language switching with stored content, review performance and run complete regression.

### Localize teacher navigation and controls with offline Arabic and RTL layouts

Latest engineering commit `73c719ff45d5` · On-demand Arabic labels, accessible language toggle, mirrored library and search, persistent teacher selection, independent Kids Zone preferences and reduced-motion UI. Paper content and option values stay unchanged.

Modified files · docs/screens/teacher-ar.png student-sw.js teacher/arabic.js teacher/shell.css teacher/start.js tests/offline.py and this log.

Tests · Offline Chromium checked both directions, retained a mixed-content title, Arabic keyboard search, Kids Zone return and 15 responsive states. Axe found no violations in sampled Arabic Library, Exam Studio, Backups or Resources. Both npm audits returned zero advisories.

Remaining work and limitations · Some detailed prose, validation messages, report and network strings remain English. Native speakers and assistive technology users should review. First full browser pass timed out at the theme button after image decoding, isolated rerun in progress.

Next step · Resolve any browser regression. Run Node, integration, Python, browser, artifact, catalog and performance checks, rebuild and inspect final Windows x64 installer and refresh draft #2.

### Separate the full SVG decode workload from timed classroom interactions

Latest engineering commit `667b07692b27` · Chromium needed 44.8 seconds to resume interaction after the bulk SVG check. A disposable context now exercises every illustration and reports page errors and unexpected requests to the same assertions.

Modified files · tests/browser.py and this log.

Tests · npm run e2e passed locally with the original interaction timeout, all 1,166 pictures and 100 activity completions. The previous push also passed GitHub run 53058046291.

Remaining work and limitations · Other browser engines and physical devices still need testing. Detailed student and live prompts still need Arabic coverage.

Next step · Provide an independent language switch on file and live student screens and check answers survive a switch.

### Support independent Arabic controls for live students and file assignments

Latest engineering commit `9dd5fc344fc6` · File assignments have an independent stored language and accessible progress label. Live students switch during a question without replacing the answer buttons or changing team IDs. Live teacher buttons and timing also follow Arabic mode.

Modified files · app.js live/student.html live/student.js student-sw.js style.css teacher/arabic.js teacher/live.js teacher/shell.css teacher/start.js tests/browser.py tests/live.py and this log.

Tests · npm run e2e passed including an eight-answer switch and successful grading. tests/live.py passed with localized teams, lobby, in-progress answer, reload, reveal, CSV and seat removal.

Remaining work and limitations · Long instructions, scanner and backup warnings, and parts of printed reports remain English. Browser language does not translate uploaded text. Physical tests remain open.

Next step · Cover scanner and private backup safety instructions and rerun tests/offline.py with a language change during review.

### Translate safety prompts for camera review, networking and workspace recovery

Latest engineering commit `4892ec1f4fd2` · Added Arabic live network precautions, capture status and corner guidance, row confidence and review labels, backup scope, damaged file warnings and destructive confirmations.

Modified files · app.js student-sw.js teacher/arabic.js teacher/camera.js teacher/workspace.js tests/offline.py and this log.

Tests · tests/offline.py passed including synthetic live capture switched into Arabic, a return to English with choice E intact, damaged backup messages in both languages, rollback on quota failure and all 15 responsive checks.

Remaining work and limitations · Some instructions, dynamic validation messages, analytics and exported reports remain English. Native linguistic review, real cameras, real models, LAN and Windows testing remain outstanding.

Next step · Run the complete local regression suite, rebuild both archives and the Windows installer from this revision, verify their payloads and update review documentation and draft #2.

### Document beta.2 verification, upgrade guidance and local package checksums

Latest engineering commit `c65b62979ff7` · Recovered the complete review documents, full-suite logs, cross-built installer and both ZIPs after a workspace restart. Remote and PR #2 matched 05161c5. See the beta.2 report for evidence, artifacts and unresolved work.

Modified files · CHANGELOG.md README.md docs/ARCHITECTURE.md docs/CLASSROOM.md docs/GUIDE.md docs/INSTALL.md docs/LOCAL-AI.md docs/PRIVACY.md docs/ROADMAP.md docs/V8-BETA2-REPORT.md docs/V8-PROGRESS.md docs/V8-REPORT.md docs/VERIFY.md and this log.

Tests · GitHub run 53058901307 passed. Local CLI, 27 Node tests, integration, workbook, catalog, browser, OCR Studio, live, offline, archives, performance and both audits passed. Validated local document links, both installer archives, x64 executable and embedded app bytes. Rechecked the three file digests after restart.

Remaining work and limitations · Unsigned Windows build with a default icon. Only package contents were verified. PDF.js font and legacy warnings persist. Physical Windows, camera, LAN, voice, model, Arabic OCR and language review remain open.

Next step · Build a disposable same-origin Playwright fixture from e63f151 and the beta.2 web ZIP. Check all four populated legacy stores across worker upgrade, backup and restore.

### Rehearse an offline upgrade from the original V7 web application

Latest engineering commit `d39ae8e45fdf` · Added a temporary same-origin upgrade fixture. The original V7 application creates a saved illustrated exam, game, graded student submission and practice record. The beta.2 worker replaces the old cache before a complete offline backup restore.

Modified files · docs/INSTALL.md docs/ROADMAP.md docs/V8-BETA2-REPORT.md docs/V8-PROGRESS.md tests/upgrade.py and this log.

Tests · Two clean Chromium runs of python tests/upgrade.py passed. All four stores were byte-identical at launch and after restore. Task JSON, images and the 100% score matched. The test server now selects the active release on each request to handle connections opened in advance.

Remaining work and limitations · Synthetic Chromium profile only. The test requires local history containing e63f151 and a freshly packaged web ZIP. Existing stale saves or deletes in other tabs can still overwrite exams and games.

Next step · Protect exam and game saves and deletions against stale or unreadable storage, then reproduce conflicts with two offline tabs.

### Protect saved exams and games against stale writes and damaged local data

Latest engineering commit `f13907307d77` · Exam and game saves and deletes compare the stored bytes to the last loaded list. A failed write keeps the draft and original library. Unreadable lists stay intact. Search no longer opens a different paper when another tab changes a list. English and Arabic warnings explain how to keep a draft.

Modified files · app.js shared/storage.js student-sw.js teacher/arabic.js teacher/creator.js teacher/start.js tests/offline.py tests/v8.mjs and this log.

Tests · All 10 tests in tests/v8.mjs passed. Chromium tests/offline.py passed with two offline tabs, stale save and delete attempts for both libraries and export of an unsaved game, plus the existing camera, backup, quota, responsive and Arabic checks.

Remaining work and limitations · The comparison cannot guarantee simultaneous cross-process writes. GitHub run 53094401393 failed at tests/studio.py line 137 while planner restore and deletion overlapped. The new upgrade test passed locally and runs separately with full history.

Next step · Serialize planner mutations and make Studio wait for deletion and actual field restoration. Retest, then regenerate all packages and hashes.

### Order planner deletion and restore and wait for committed lesson fields

Latest engineering commit `0b137cb2a3e5` · Queued vault removals behind pending saves. Planner locks competing edits during writes, ignores late results after navigation, clears the file input for retries and displays the restored week even with a stale class filter. Added Arabic status and destructive confirmations.

Modified files · shared/vault.js student-sw.js teacher/arabic.js teacher/planner.js tests/studio.py and this log.

Tests · Two OCR-enabled Studio runs passed with exact deletion and restoration states. The second also verified immediate save followed by deletion leaves neither a current nor a previous record. Prior push passed GitHub run 53094637130.

Remaining work and limitations · The planner lock is per view. Independent tabs can still edit the same planner. Physical hardware, native language and model checks remain outstanding.

Next step · Run the final regression, V7 upgrade rehearsal and x64 cross-build. Verify current hashes, synchronize the report and update draft PR #2.

### Record the final beta.2 regression and fresh installer verification

Latest engineering commit `aeb68b18f5e1` · The last application commit is 0b137cb2a3e5. Rebuilt both ZIPs and the unsigned x64 NSIS setup. Updated the release report, checksums, guide, progress and draft PR #2. No merge, release, paid service or deployment. The files are in the ignored artifacts directory of this workspace. Rebuild with docs/INSTALL.md if a new workspace lacks them.

Modified files · CHANGELOG.md docs/ARCHITECTURE.md docs/GUIDE.md docs/ROADMAP.md docs/V8-BETA2-REPORT.md docs/V8-PROGRESS.md and this log.

Tests · GitHub 53094867843 passed on 579dec2. Local full regression passed with 28 Node tests, CLI, integration, workbook, catalogs, browser, real English OCR Studio, live, offline, ZIP and V7 upgrade. Both audits returned zero known advisories. Four sampled Arabic axe checks passed. Median library load event 590.6 ms in seven contexts. Verified both ZIPs against source and checked all three SHA-256 values, the x64 PE and NSIS payload including its embedded ASAR.

Remaining work and limitations · Windows execution and upgrade, physical paper and cameras, classroom networking, real model and device voices, Arabic OCR and complete translation review remain open. Visual PDFs are rasterized, Word may reflow, private HTTP is unencrypted and workspace restoration cannot be crash-atomic across the two storage APIs. PDF.js still prints Node font and legacy build warnings. See docs/V8-BETA2-REPORT.md and docs/ROADMAP.md.

Next step · Open two independent Planner tabs on the same origin. Save a synthetic week in both, reproduce a stale overwrite and add a revision comparison inside the shared/vault.js IndexedDB write transaction. Exercise save, delete, import and recovery in tests/offline.py before applying the pattern to other editors. Rebuild archives after changing app code.

## 8.0.0-beta.3

Resumed at 49b1c1f on the existing feature branch and draft #2. See [requirement status](V8-TRACEABILITY.md). Each paired checkpoint names the preceding tested commit. Only standard public repository runners and free local tools are in scope. Do not merge, change Pages or publish. Reproduce on Node 24 with a fresh browser profile.

### Guard editor revisions and recover interrupted segmented workspace restores

Latest engineering commit `2bb34ecc29c4` · 02 and 28. Reproduced a lost lesson on beta.2. Added revision-checked writes and deletes across five IndexedDB editors, five-entry history, a durable restore journal and segmented checksummed archives. Kept the version 8 reader. Added the baseline requirement matrix.

Modified files · README.md desktop/package-lock.json desktop/package.json docs/INSTALL.md docs/V8-TRACEABILITY.md package-lock.json package.json shared/archive.js shared/vault.js student-sw.js teacher/arabic.js teacher/deck.js teacher/design.js teacher/planner.js teacher/resources.js teacher/start.js teacher/workspace.js tests/recovery.py and this log.

Tests · 10 V8 tests, offline.py and recovery.py passed. The latter covered competing editors, delete and re-create, interrupted rollback on reload, tampered segments and restoring a 12,643,084-byte workspace containing 150 lessons and 30 resources.

Remaining work and limitations · The interruption was simulated. No physical power-loss guarantee. Per-document limits and separate legacy storage remain. Current-only portable backup. See the matrix for outstanding work.

Next step · Add evidence-backed exam quality diagnostics, a specification table and deterministic bank audit. Run the assessment and Studio tests.

### Validate assessment specifications and apply weighted teacher grading

Latest engineering commit `b68c70e8c926` · 03–05 and 11. Added per-exam review reports and export, near-duplicate, ambiguity and spelling rules, suggested skills, objectives and difficulty, metadata search, deterministic bank audit, blueprint table with checked forms, configurable marks, half-credit overrides, adjusted history and grade exports.

Modified files · app.js docs/BANK-AUDIT.md docs/V8-TRACEABILITY.md engine.js package.json pdf.js scripts/audit-bank.mjs shared/assessment.js student-sw.js teacher/backup.js teacher/design.js teacher/exports.js teacher/insights.js teacher/lesson.js teacher/quality.js tests/assessment.py tests/v8.mjs and this log.

Tests · 12 V8 tests, integration, OCR Studio and tests/assessment.py passed. Exported specs rejected incorrect totals. Student-supplied credit was ignored. Teacher changes retained answers and reached the CSV. Bank audit inspected 8,090 assignments and flagged 1,661.

Remaining work and limitations · Heuristics and grade suggestions need educator review. The repository does not establish 400 independently approved questions per grade. Native digital tasks still use four choices. No statistical form-equivalence claim.

Next step · Extend paper assessment to three uniquely identified pages, keep old sheets readable, test out-of-order and mismatched submissions and run a synthetic scanner benchmark.

### Bind multi-page sheets to forms and assemble 100 reviewed answers

Latest engineering commit `10ec294ef9ad` · 06 · Weighted external keys, page identifiers and ordered submission with earlier sheet compatibility.

Modified files · app.js docs/OMR-PHYSICAL.md docs/OMR-STUDY.md docs/V8-TRACEABILITY.md package.json scripts/omr-benchmark.mjs student-sw.js teacher/arabic.js teacher/backup.js teacher/omr.js tests/multipage.py tests/scanner.mjs and this log.

Tests · Three scanner tests, integration, real browser page sequence 3/3/1/2, wrong student and duplicate rejection, 1,000 Grid 2 synthetic images with zero false accepts, zero sheet rejects and 3,000 deferrals.

Remaining work and limitations · No physical validation. Incomplete page sets are in memory and must be finished before navigation. See the matrix for remaining areas.

Next step · Add text search to direct PDF using only visible paginated words and verify bilingual output with PyMuPDF.

### Make designed PDFs searchable and add keyboard preview zoom

Latest engineering commit `ae27bc80c161` · 07–08 · Measure word positions on rendered pages. Emit a Unicode search layer without changing the image, page breaks or Word export. Fit and six zoom levels.

Modified files · docs/V8-TRACEABILITY.md student-sw.js teacher/arabic.js teacher/design.js teacher/folio.js tests/studio.py and this log.

Tests · WITH_OCR=1 python tests/studio.py passed, including PyMuPDF English search, Arabic text extraction, teacher versus student content, valid page sizes, page count at 150% zoom and independent DOCX parsing.

Remaining work and limitations · Search cells approximate words spanning lines. Viewer bidi selection may vary. Native Word can reflow. Free-position shapes and layers remain.

Next step · Add local bilingual Tesseract recognition with confidence and progressive previews to selected source pages.

### Recognize mixed Arabic and English with local OCR and bounded previews

Latest engineering commit `79a9cef8fc3c` · 09, 20 · Allowlisted bilingual Tesseract, TSV confidence summaries, low-score alerts, cancellable selected page previews and image header limits before decoding.

Modified files · app.js docs/GUIDE.md docs/V8-TRACEABILITY.md scripts/ocr.mjs student-sw.js teacher/arabic.js teacher/source.js tests/bilingual.py tests/studio.py tests/v8.mjs and this log.

Tests · 13 V8 tests, browser bilingual fixture with a real local engine and 95 mean word score on the fixture, oversize header rejected without changing source, full Studio suite with image and scanned PDF OCR.

Remaining work and limitations · No OCR language data bundled. Scores cannot detect omissions. Complex columns, source media extraction and physical scans need more work.

Next step · Expand original resource sets and round-trip validation across all twelve grades.

### Add original grade 1–12 materials and document extension contracts

Latest engineering commit `9aefc56ce46d` · 15, 17, 23 · 24 additional packages, now 30 collection entries plus The garden, with illustrated activities, two teacher guides, revision exercises, metadata and sharing guide.

Modified files · assets/collection.js docs/EXTENSIONS.md docs/V8-TRACEABILITY.md student-sw.js tests/v8.mjs and this log.

Tests · 13 V8 tests including every collection entry round-trip, grades, distinct titles and prompts, tampering and invalid licenses. Offline suite passed with filtered install, opening a game, RTL and recovery.

Remaining work and limitations · Suggested grades require educator review. The open format supports data only. Other extension points require trusted, reviewed source changes.

Next step · Brand the native Windows executable and installer, then validate using the standard public workflow and local archive checks.

### Brand x64 Windows packages and localize native workspace menus

Latest engineering commit `f39eddd1dad1` · 14, 22 · Original vector geometry rendered to PNG and seven ICO sizes, native metadata and menu language switch, workspace shortcuts, PowerPoint save, isolated Windows test harness.

Modified files · desktop/app.ico desktop/main.cjs desktop/native.cjs desktop/package.json desktop/preload.cjs docs/V8-TRACEABILITY.md icon192.png icon512.png scripts/desktop.mjs scripts/icon.mjs scripts/package.py scripts/windows.mjs student-sw.js tests/archive.py tests/core.mjs tests/windows.py and this log.

Tests · Nine core tests and package checks passed. Local unsigned NSIS cross-build succeeded. PE x64, icon bytes, version, product metadata, ASAR source, 7-Zip outer and inner integrity, ASAR equality and SHA-256 passed. Windows fixture syntax compiled.

Remaining work and limitations · No native or physical execution yet. Installer is unsigned and SmartScreen can block it. Rebuild after subsequent web changes.

Next step · Attempt native public Windows workflow with test profile, then isolate classroom sessions and protect controller requests.

### Native and browser CI fixtures

Latest engineering commit `97777a223bd9` · 22, 25. Modified .github/workflows/windows-desktop.yml, .github/workflows/test.yml and this log. Both workflow definitions parsed locally with read-only permissions. Added browser recovery, weighted grading and multipage checks. Dispatched manual standard Windows job 53109889896 on the public feature branch for native V7 comparison. No deployment.

Remaining work and limitations · Native results pending. No physical machine or printer evidence. Next step · protect teacher controls with separate per-room secrets and test multiple isolated rooms.

### Separate classroom rooms and authorize live controls with per-room keys

Latest engineering commit `08ce4832167c` · 10, 11, 20 · Read-only WebSocket watches, HTTP fallback, bearer-bound teacher actions, weighted answers, eight isolated rooms, expiration and tab reload recovery.

Modified files · docs/CLASSROOM.md docs/V8-TRACEABILITY.md live/host.mjs live/student.js package-lock.json package.json student-sw.js teacher/arabic.js teacher/live.js tests/live.mjs tests/live.py and this log.

Tests · Five protocol tests passed, including 60 simultaneous loopback sockets, early answer protection, wrong capabilities, cleanup and weighted results. Two-browser sessions passed with WebSocket traffic and again with sockets disabled. npm audit found zero issues.

Remaining work and limitations · Private trusted networks only. Student links are plaintext. A server restart loses active scores. No physical classroom trial. See traceability matrix for additional gaps.

Next step · Use a bounded opt-in local English speech adapter for recorded takes with editable, review-only results and a manual fallback.

### Transcribe short English practice takes with opt-in local PocketSphinx

Latest engineering commit `d43a7131cef9` · 13, 14, 20 · Bounded in-memory audio adaptation and separate editable transcript. Supplied 20-word English vocabulary. Explicit confirmation, manual fallback and cancellation.

Modified files · docs/GUIDE.md docs/V8-TRACEABILITY.md package.json scripts/speech.mjs scripts/speech/practice.arpa scripts/speech/words.dict server.mjs shared/transcript.js shared/voice.js student-sw.js teacher/arabic.js tests/speech.py and this log.

Tests · tests/speech.py recognized red blue green yellow in three WAV trials plus a simulated microphone recording using actual local FFmpeg ASR. Unavailable-engine edits preserved, discard and HTTP origin and size checks passed.

Remaining work and limitations · No general speech or Arabic model. Synthetic voice only. No automatic downloads. Initial native V7 upgrade preserved data but Chromium print protocol was unavailable. CI assessment selector raced the async blueprint import.

Next step · Wait for the first blueprint field and verify totals. Replace unsupported CDP printing on Windows with application DOCX and native file-dialog checks.

### Wait for loaded blueprint rows and exercise native DOCX save on Windows

Latest engineering commit `564e901488ee` · 22, 25 · Correct asynchronous fixture timing and exercise actual application Save dialog via UI Automation on the disposable Windows runner.

Modified files · .github/workflows/windows-desktop.yml docs/V8-TRACEABILITY.md tests/assessment.py tests/windows.py and this log.

Tests · Assessment test passed twice consecutively with explicit eight-mark assertion. Windows fixture compiles and workflow parsed. Run 53109889896 confirms V7 install, upgrade, offline reload and retained exam up to unavailable CDP print call.

Remaining work and limitations · Native DOCX save and uninstall require the next workflow run. No physical verification. Earlier failing runs remain visible.

Next step · Dispatch the revised Windows test, compare equivalent beta.2 and beta.3 browser workloads, then complete the remaining verification matrix.

### Introduce an isolated sample class, tool favorites and indexed bank search

Latest engineering commit `f033e101d80b` · 14, 18, 19, 21 · Interactive grade 5 demonstration, private synthetic roster, weekly history, revision quizzes, pinned search results, additional Arabic translations, control audit and browser workflow.

Modified files · .github/workflows/test.yml app.js docs/V8-TRACEABILITY.md docs/screens/blueprint-ar.png docs/screens/demo.png student-sw.js teacher/arabic.js teacher/demo.js teacher/shell.css teacher/shell.js teacher/start.js tests/portability.py tests/v8.mjs and this log.

Tests · 14 V8 tests, real Chromium keyboard, offline search, phone and tablet RTL layouts, content preservation and favorites, package archives, workflow syntax passed. Captured real interface screens.

Remaining work and limitations · Firefox and WebKit installation locally returned HTTP 403. Hosted checks pending. Untranslated reports, guided onboarding, physical devices and screen readers require further work.

Next step · Run comparative offline performance tests on both versions and inspect hosted browser and Windows results.

### Wait for actual offline control and retain Electron native file handling under test

Latest engineering commit `89a8c2247b0b` · 19, 22, 25 · Recovered clean d15e237 checkpoint. Delay readiness until this tab is controlled. Preserve default Electron download behavior during CDP automation. Include Edge in native checks.

Modified files · .github/workflows/windows-desktop.yml docs/V8-TRACEABILITY.md student-sw.js teacher/start.js tests/portability.py tests/windows.py and this log.

Tests · Local Chromium 156 offline portability suite passed. Python fixtures compiled and Windows workflow parsed. Previous hosted Firefox 153 passed.

Remaining work and limitations · Earlier WebKit offline demo and native Save dialog timeouts remain under test. Controller readiness verified locally. Hosted evidence must be checked.

Next step · Measure beta.2 versus beta.3 with an alternating benchmark, then check Windows, Firefox and WebKit job logs.

### Measure paired beta workloads and test offline with the origin shut down

Latest engineering commit `3f1f74f58fa5` · 19, 21, 25 · Compare cold and offline startup, search, generation, two exports, game opening, heap, transfer size and OMR on matching browser profiles. Stop the ephemeral origin for offline portability checks.

Modified files · .github/workflows/test.yml .github/workflows/windows-desktop.yml docs/PERFORMANCE.md docs/V8-TRACEABILITY.md tests/compare.py tests/portability.py and this log.

Tests · Five alternating pairs completed. Median bank filtering 48.9 to 28.7 ms. Generation 71.7 to 112.3 ms. Full-size OMR 190.6 to 249.4 ms exceeds the 120 ms budget. Chromium passed with the origin stopped.

Remaining work and limitations · WebKit emulation intercepted the cached module request. Verify with the origin stopped. Benchmarks vary with host load. Open visual and other requirements remain in the matrix.

Next step · Test hosted browser portability and reduce marker-search cost without changing full-resolution mark scoring. Add printable free-layout pages to the existing designer.

### Reduce full-size OMR registration memory and preserve full-resolution scoring

Latest engineering commit `ccee8714b309` · 06, 21 · Use a half-size luminance map to locate large sheet markers and retry original registration on failure. Preserve original ID and answer thresholds and manual coordinates.

Modified files · docs/V8-TRACEABILITY.md student-sw.js teacher/omr.js tests/scanner.mjs and this log.

Tests · All scanner tests, real multipage UI fixture and integration passed. Explicit manual and automatic reads agree. Tested rotation, blur, perspective, shadows, duplicate pages, wrong IDs and 100 weighted responses.

Remaining work and limitations · No physical performance or camera capacity claim. Recheck matched timing after this optimization. Dedicated answer worksheet layouts remain.

Next step · Add bounds-checked printable worksheet pages with a keyboard inspector, snapping, layer order and DOCX fallback.

### Design printable writing pages with bounded objects and accessible layer controls

Latest engineering commit `31f5018a1176` · 07, 08, 14, 19 · Free-position text, pictures, shapes, tables and answer areas on separate student writing pages. Guide grid, coordinates, sizing, layers, duplication, undo, project and template integration. Reset approval after designer content edits.

Modified files · .github/workflows/test.yml docs/GUIDE.md docs/V8-TRACEABILITY.md student-sw.js teacher/arabic.js teacher/design.js teacher/exports.js teacher/folio.js teacher/sheets.js teacher/shell.css teacher/workspace.js tests/sheets.py tests/v8.mjs and this log.

Tests · 15 V8 tests, including 321 coordinate trials and malformed objects. tests/sheets.py passed pointer drag, boundary failure, ordering, undo, project import, independent PyMuPDF and python-docx, HTML and key separation. Full Studio suite with OCR passed. Hosted run 53122495355 passed Firefox and WebKit offline.

Remaining work and limitations · Free positioning is confined to additional writing pages. Overlap can be intentional. Word uses reading order and symbol shapes. Physical printing remains untested.

Next step · Re-run Windows upgrade, DOCX, uninstall and Edge using the native handle identified in the prior failed log.

### Drive the installed application Save dialog by its owned Win32 handle

Latest engineering commit `8d01f4320597` · 22 · The Windows log confirmed the actual native dialog existed while UI Automation timed out. Target the application process, window class and caption with Win32. Read the exported Word archive as before.

Modified files · tests/windows.py and this log.

Tests · Python fixture compiles. Run 53122274512 confirmed V7 install, upgrade and retained data. Native file check still pending.

Remaining work and limitations · No physical device evidence. Do not infer native save or uninstall until the remote runner reports success.

Next step · Dispatch Windows and inspect its results while implementing activity roster reuse and isolated class histories.

### Scope learner history, roster reuse and deletion to a private class

Latest engineering commit `0fafc5847616` · 11, 14, 20, 23 · Class-scoped code directory, enrollment snapshots, separate missing assignments, pooled marks, skill reports, CSV and class-specific erasure. No student task changes.

Modified files · .github/workflows/test.yml app.js docs/GUIDE.md docs/V8-TRACEABILITY.md shared/progress.js student-sw.js teacher/arabic.js teacher/backup.js teacher/groups.js tests/groups.py tests/v8.mjs and this log.

Tests · 16 V8 tests, integration and weighted classroom grading passed. tests/groups.py tested 2 classes, 3 assignments, one reused identifier, refreshed totals after submission, missing work, roster copy, private exports and scoped deletion.

Remaining work and limitations · Legacy activities without a group retain their older history behavior. Progress uses marks on submitted assignments only. Exports and older backups require separate deletion.

Next step · Extend handwriting with lowercase and connected word guides plus stroke undo and redo before running the full suite.

### Add lowercase and connected Arabic practice with reversible pen strokes

Latest engineering commit `b2598fb22a41` · 12, 13, 14, 19 · Added 26 lower-case letter paths and five connected Arabic word examples with keyboard controls and stroke undo and redo. Preserved existing rounds. Optional practice cannot award completion credit.

Modified files · .github/workflows/test.yml docs/GUIDE.md docs/V8-TRACEABILITY.md kids/tracing.js student-sw.js tests/tracing.py and this log.

Tests · Nine core tests and tests/tracing.py passed. Measured every new SVG path, checked boundaries, undo, redo, all practice completions and return to the assigned item.

Remaining work and limitations · Not handwriting recognition. Requires educator and real stylus review. Connected examples are limited to five words.

Next step · Recheck paired timing on the new scanner and search paths. Add missing paper question formats before packaging and full regression.

### Recheck performance budgets and exercise the default Windows Save destination

Latest engineering commit `fc9232243ea6` · 21, 22 · Completed second five-pair benchmark after scanner optimization. Windows runner found the dialog but no redirected file in the test directory. Exercise its own Save button and default downloads folder.

Modified files · docs/PERFORMANCE.md docs/V8-TRACEABILITY.md tests/windows.py and this log.

Tests · All ten local median budgets met. Full-size scanner 87.4 versus 146.9 ms, bank filters 18.3 versus 39.7 ms. Cold load, PDF and 100-question generation slower. Windows fixture compiled.

Remaining work and limitations · Native Windows default file export and uninstall still need execution. Local timings do not imply device or classroom performance.

Next step · Complete the written assessment grading and export path. Dispatch the updated Windows job on that app checkpoint.

### Add private written papers, marking guides and teacher-assigned scores

Latest engineering commit `bb15ae5ad746` · 03d, 07, 11, 14. Four written formats, key separation, half marks, gradebook import, exports, scanner guard and Arabic controls.

Modified files · .github/workflows/test.yml app.js docs/GUIDE.md docs/V8-TRACEABILITY.md shared/written.js student-sw.js teacher/arabic.js teacher/backup.js teacher/design.js teacher/exports.js teacher/insights.js teacher/written.js tests/v8.mjs tests/written.py and this log.

Tests · 17 V8 tests, integration and tests/written.py passed including student and teacher PDF, HTML, DOCX, gradebook restore and analytics CSV.

Remaining work and limitations · Written papers are separate from mobile tasks and choice-based blueprints. Physical review and remaining work in the matrix still apply.

Next step · Run all regressions, verify native Windows Save, then assemble evidence and refresh review archives.

### Compare OCR, classroom and backup performance and check visual and accessible output

Latest engineering commit `dc5af21e32e6` · 07, 19–23, 25. Added paired service timings, independent print and visual PDF comparison and a bilingual keyboard and axe test. Recorded hosted Windows success and isolated test boundaries.

Modified files · .github/workflows/test.yml docs/ACCESSIBILITY.md docs/PERFORMANCE.md docs/V8-TRACEABILITY.md tests/accessibility.py tests/compare_services.py tests/visual.py tests/written.py and this log.

Tests · Full regression passed at 1cdcbe6 including 39 Node tests, both live transports, OCR, ASR, V7 recovery and all 100 configurations. Two additional visual checks passed with similarities 0.998 and 0.999. Ten axe states passed. Two runs of five paired service measurements. Windows 53124056718 and CI 53124064300 passed.

Remaining work and limitations · Native Save fixture fixed on hosted Windows. No actual printer or device test. Installer download from GitHub is restricted in the shell. The local build is separately verified. Physical, educator and model validation remain.

Next step · Write the final reports and Arabic help, check every local link and package the reviewed sources and evidence. Update draft #2.

### Protect open editors from writing through an interrupted workspace restore

Latest engineering commit `09218bf06a98` · 02a, 02b, 20, 25. Reproduced a gradebook write in a second offline tab while rollback was interrupted. Check pending recovery in four legacy writers and before and after workspace reads. Revalidate the baseline after setting the marker.

Modified files · .github/workflows/test.yml app.js docs/V8-TRACEABILITY.md shared/storage.js shared/vault.js student-sw.js teacher/arabic.js tests/restore_guard.py tests/v8.mjs and this log.

Tests · Before fix tests/restore_guard.py reproduced a changed gradebook. After fix the two-tab test passed including draft retry. 17 targeted Node tests, integration and tests/recovery.py including 12,643,084 bytes passed.

Remaining work and limitations · The marker protects cooperating current writers. Web Storage has no atomic compare-and-swap with IndexedDB. Old clients, process failure and simultaneously issued operations need further checks.

Next step · Repeat full regression and the Windows runner at this checkpoint, then publish verification to draft #2 and assemble archives locally.

### Verify interleaved grades and cold offline restart after a real renderer crash

Latest engineering commit `69ca01cdee9e` · 02, 25. Added deterministic injection at marker publication plus Chromium renderer termination during a pending IndexedDB transaction. Inspect partial data before restarting offline on a temporary persistent profile.

Modified files · .github/workflows/test.yml docs/V8-TRACEABILITY.md tests/renderer_recovery.py tests/restore_guard.py and this log.

Tests · tests/restore_guard.py retained a competing gradebook row and cleared the marker. tests/renderer_recovery.py observed the crash, verified partial legacy data and recovered the original planner and legacy state after cold restart.

Remaining work and limitations · Initial probe requested unversioned CSS offline and timed out. Corrected to the exact cached URL. Renderer termination is real. The browser process closes normally before restart. Abrupt browser power loss remains untested.

Next step · Check CI and Windows outcomes, commit documentation and reports, then verify release-free review archives and draft #2.

### Record beta.3 verification, platform limits, Arabic help and the remaining roadmap

Latest engineering commit `d3ed84f04748` · 01–30. See docs/V8-BETA3-REPORT.md and 59 matrix rows. Last application change 09218bf, product builds ee3ad2c, expanded tests 57b6208. Draft #2 remains open. Review artifacts are local and hosted test artifacts expire.

Modified files · CHANGELOG.md README.md SECURITY.md docs/ARCHITECTURE.md docs/GUIDE-AR.md docs/GUIDE.md docs/INSTALL.md docs/LICENSES.md docs/PRIVACY.md docs/ROADMAP.md docs/V8-BETA3-REPORT.md docs/V8-PROGRESS.md docs/V8-TRACEABILITY.md docs/VERIFY.md docs/evidence/beta.3/audit-desktop.json docs/evidence/beta.3/audit-web-tools.json docs/evidence/beta.3/build-checksums.txt docs/evidence/beta.3/hosted.txt docs/evidence/beta.3/installer.txt docs/evidence/beta.3/performance-services-busy.json docs/evidence/beta.3/performance-services.json docs/evidence/beta.3/performance.json docs/evidence/beta.3/regression.txt docs/evidence/beta.3/renderer.txt and this log.

Tests · Full Linux regression passed including 39 Node tests, integration, all 100 activities, two live paths and 12,643,084-byte recovery. Expanded CI 53125684415, Windows 53125216731 and earlier Firefox and WebKit 53122495355 passed. Both npm audits clean. All 157 relative documentation paths resolved. App ZIPs matched 78 and 84 staged files. EXE structure, PE icons, nested archive and ASAR passed.

Remaining work and limitations · Beta.3 is incomplete. No field, educator, physical Windows, assistive technology or real Ollama review. See matrix for partial and missing requirements. Local unsigned EXE is a cross-build. Use the separate runner link and checksum for the native build. Preserve V7 storage and production.

Next step · In tests/restore_guard.py submit distinct student codes from two tabs sharing the same starting gradebook. Require both rows or an explicit retriable conflict. Serialize cooperating legacy writes in app.js and shared/storage.js while preserving older keys, rollback and draft retry. Run targeted recovery and gradebook fixtures before advancing.


## 8.0.0-beta.4

The beta.3 baseline is 13c3bfef530430fab5f8da12a9d66df2a5c1ea29. PR #2 and the remote feature branch matched it on resumption. The original 24 sections and subsequent 30-section Arabic Phonics World brief were available. The interrupted local changes to the writer paths and tests were recovered. Each implementation is followed by a separate commit recording its hash. Keep earlier history and all unfinished work in scope. Check the most recent entry before resuming.

### Serialize workspace writes and reconcile concurrent student submissions

Latest engineering commit `2745cf0d83fe` · B01–02, B16, B21. Restored all interrupted local edits. Added origin-scoped locking around legacy writes, transactional editors, snapshots and restores. Rebase only distinct append-only results. Gradebook edits and duplicate codes keep the rejected draft.

Modified files · .github/workflows/test.yml app.js desktop/package-lock.json desktop/package.json docs/ARABIC-PHONICS-TRACEABILITY.md docs/V8-TRACEABILITY.md integration.mjs kids/progress.js kids/zone.js package-lock.json package.json shared/storage.js shared/vault.js student-sw.js teacher/creator.js teacher/groups.js teacher/written.js tests/activities.js tests/restore_guard.py tests/v8.mjs tests/writers.py and this log.

Tests · npm test 39 passed, npm run integration, tests/writers.py, restore_guard.py, recovery.py and groups.py passed. The baseline ignored the lock. An initial Node lock callback hung on synchronous exceptions. Wrapped it in an async callback and reran successfully.

Remaining work and limitations · Concurrent writes from older clients or browsers without Web Locks still depend on comparison and IDB transactions. Extend draft history and browser termination testing.

Next step · Adjudicate all 1661 original flags and publish an ID-level review queue with machine evidence and no inferred approvals.

### Resolve the beta.3 machine flags and retain an educator queue for every decision

Latest engineering commit `693cfe3ee79b` · B03, B10. Audited the frozen 8090-row baseline. Corrected 1584 repeated grammar prompts with tense and verb context and 77 option or wording clues, preserving stable identifiers. Added twelve independently written reading drafts. The CSV records both versions and rationale for every flagged item.

Modified files · assets/shelves.js docs/BANK-AUDIT.md docs/CONTENT.md docs/V8-TRACEABILITY.md docs/evidence/beta.4/educator-queue.csv docs/evidence/beta.4/original-flags.json docs/evidence/beta.4/remaining-flags.json package.json scripts/audit-bank.mjs scripts/catalog.mjs shared/content.js shared/editorial.js shared/storage.js student-sw.js tests/beta4.mjs and this log.

Tests · npm run audit:bank verified 1661 corrections against the original IDs, 8102 valid assignments, zero duplicate grade signatures. 27 targeted Node tests passed including 1728 agreement and tense checks.

Remaining work and limitations · 75 unverified editorial candidates across grades. Zero independent educator approvals. All 4800 reviewed items remain a human-review and authorship gap. Corrections to drills do not increase that count.

Next step · Solve independent assessment quotas, extend digital choices and private teacher-marked responses, then improve document rendering.

### Solve simultaneous blueprint targets and exchange mixed written and choice tasks

Latest engineering commit `144af5a2ca89` · B04. Bounded exact specification search, optional disjoint approved forms, illustrated and listening prompts, private written keys, two to five choices, task8 and response8 import with manual half credit.

Modified files · .github/workflows/test.yml app.js docs/V8-TRACEABILITY.md shared/constraints.js shared/written.js student-sw.js student/task.js teacher/arabic.js teacher/design.js teacher/exports.js teacher/written.js tests/beta4.mjs tests/mixed.py and this log.

Tests · npm test, integration, mixed, assessment, written and portability passed in Chromium. A failing five-choice import exposed a fixed four-option uniqueness check, now corrected.

Remaining work and limitations · Online typed work, educator review and psychometric equivalence remain open.

Next step · Attach free-position layers to ordinary exam pages and verify native text PDF.

### Render tagged native PDFs and reserve ordinary exam space for movable objects

Latest engineering commit `7f80af7cd5e6` · B05, B06, B18. Selectable print path with font readiness, offline tagged Chromium conversion of exported HTML, explicit image fallback, docked boards with overlap warnings and ordered editable Word paragraphs. Added Windows PDF save regression.

Modified files · docs/V8-TRACEABILITY.md scripts/text_pdf.py student-sw.js teacher/arabic.js teacher/design.js teacher/exports.js teacher/folio.js teacher/sheets.js tests/sheets.py tests/windows.py and this log.

Tests · sheets, written, portability and studio passed. PyMuPDF verified visible text operators, vector lines, font use, in-page word bounds and tag tree. Windows test compiles.

Remaining work and limitations · Word reflows drawings. Ordinary pages reserve the lower 35 percent. Windows verification pending.

Next step · Run multi-page batch recovery with the Grid 3 synthetic corpus.

### Resume checked scan pages and measure Grid 3 across 1000 synthetic pages

Latest engineering commit `791bfc1735b3` · B07. Bounded confirmation recovery per tab and activity, explicit discard and resume. Form B corpus over 40/40/20 rows.

Modified files · app.js docs/OMR-GRID3.md docs/V8-TRACEABILITY.md scripts/omr-benchmark.mjs student-sw.js teacher/arabic.js tests/multipage.py and this log.

Tests · node --test tests/scanner.mjs and multipage.py including reload passed. npm run bench:omr -- 1000 grid3 found 3000 deferrals, no unsafe accepts, uncertain singles or rejected pages.

Remaining work and limitations · Tab close can remove drafts. Physical paper, camera and erased-ink accuracy unverified.

Next step · Extract bounded PDF and DOCX image previews and preserve source references.

### Extract bounded Word and PDF media with local attribution

Latest engineering commit `78d7376ddd66` · B08. Limit internal raster previews to eight per import, validate expanded Word data and CRC, retain filenames, page or media identifiers and export small PNGs. Detect clear two-column reading order.

Modified files · docs/V8-TRACEABILITY.md student-sw.js teacher/source.js tests/studio.py and this log.

Tests · 17 V8 tests, studio.py with local OCR and PNG-bearing Word and PDF fixtures passed.

Remaining work and limitations · Complex nested tables, vectors, unusual color spaces and ambiguous page layouts need manual review.

Next step · Restore live sessions after host restart behind their teacher capabilities.

### Lock restored classrooms to returning teachers and support managed TLS

Latest engineering commit `ce797ce073c4` · B09, B16. Optional private atomic room snapshots, expiry and deletion, original seat recovery and server-side duplicate protection, optional HTTPS and WSS.

Modified files · docs/SECURITY.md docs/V8-TRACEABILITY.md live/host.mjs live/student.js tests/live.mjs and this log.

Tests · Six live tests passed including two rooms, restart, expiry, 60 student readers and invalid messages.

Remaining work and limitations · No managed school certificate or physical classroom. Snapshot is private plaintext and depends on tab capabilities.

Next step · Connect fresh revision selection, reduce repeated validation and enable a local general speech decoder.

### Select fresh revision prompts and support opt-in multilingual transcription

Latest engineering commit `524e55046fda` · B10, B12, B13, B17, B19. Reviewed-first grade and skill matching, draft status, bounded WAV adapter for an owner-provided whisper.cpp model, grade index, cheaper token similarity and equivalent beta.3 benchmark inputs.

Modified files · app.js docs/V8-BETA4-REPORT.md docs/V8-TRACEABILITY.md scripts/speech.mjs shared/transcript.js shared/voice.js student-sw.js teacher/arabic.js teacher/insights.js teacher/quality.js tests/beta4.mjs tests/compare.py tests/compare_services.py and this log.

Tests · 44 Node tests, local FFmpeg speech, groups, assessment and live browser tests passed.

Remaining work and limitations · Real general speech and AI inference require supplied models. Performance comparison follows final code.

Next step · Enable online submission of mixed response files before starting the supplemental module.

### Accept local written submissions through a teacher-controlled inbox

Latest engineering commit `7e8d34e9bebe` · B04, B09. On the loopback Live host open a written inbox. Students submit the saved response8 file with a separate inbox code on the student link. Teacher refreshes, reviews and confirms. Drop forged scores and reject duplicates.

Modified files · docs/V8-TRACEABILITY.md live/host.mjs live/student.html live/student.js student-sw.js teacher/arabic.js teacher/written.js tests/live.mjs tests/mixed.py and this log.

Tests · Seven live tests, WITH_LIVE=1 mixed.py and two-browser live.py passed.

Remaining work and limitations · Trusted group only. Limit 60 files, 125 KB each, four MB total per inbox and two hours in memory. A shared PIN does not authenticate a learner. Keep original files.

Next step · Build explicit phonics data and a local audio inventory. Remaining beta.4 verification and packaging follow integration.

### Author Arabic phonics inventory and bundle explicit local pronunciation references

Latest engineering commit `61a6ea51d666` · P01, P03, P04, P06, P15, P25. 28 letter lessons, 196 explicit core patterns, 54 advanced contexts, 140 vocalized words, IPA, local synthetic clips, per-clip audit and licensed Arabic typography.

Modified files · assets/Naskh.txt assets/naskh.woff2 assets/phonics-audio.js docs/ARABIC-PHONICS-AUDIO-AUDIT.md docs/ARABIC-PHONICS-TRACEABILITY.md docs/evidence/beta.4/audio-manifest.json kids/phonics-data.js package.json scripts/phonics-audio.py student-sw.js tests/phonics.mjs and this log.

Tests · node --test tests/phonics.mjs passed inventory, special cases, identity and duration ordering for all pairs.

Remaining work and limitations · No human verification. Synthetic phonemes need review and teacher replacement.

Next step · Draw interactive scenes and wire the adventure map, guided listening and teacher recordings.

### Illustrate 28 environments and the Arabic vocabulary with original SVG parts

Latest engineering commit `68c9436b9f3e` · P09, P10, P11, P12. Created local vector animal, landscape, object, fruit and mascot parts, including joint groups for a wing, trunk and hinge. No external art calls.

Modified files · docs/ARABIC-PHONICS-TRACEABILITY.md kids/phonics-art.js student-sw.js tests/phonics.mjs and this log.

Tests · Three phonics tests passed including all 140 dictionary renders and 28 distinct scene compositions.

Remaining work and limitations · Some words use symbolic illustrations and environments share components.

Next step · Connect the map, responsive cards, guided sound player, microphone and progress store.

### Launch a responsive Arabic adventure map with guided listening and local tracking

Latest engineering commit `28cf3a75eafc` · P02, P05, P07–P13, P17, P23, P25. Both launch points, Noura owl, interactive pictures, seven shaped cards, per-code progress, configurable sequences, local guidance, comparison recordings and display preferences.

Modified files · .github/workflows/test.yml docs/ARABIC-PHONICS-TRACEABILITY.md docs/screens/phonics-map.png docs/screens/phonics-phone.png docs/screens/phonics-pond.png kids/phonics-player.js kids/phonics.css kids/phonics.js kids/zone.js student-sw.js teacher/shell.js teacher/start.js tests/phonics.py and this log.

Tests · Chromium phonics.py visited all worlds, decoded 418 clips, compared 84 durations, tested missing audio, denial, mock recording, deletion, offline playback and widths 320–1366. Inspected the map, pond and phone captures.

Remaining work and limitations · Activity and teacher launchers await the two following modules. Audio is unverified and device checks are simulated.

Next step · Implement twenty activities in kids/phonics-games.js then teacher tools in kids/phonics-teacher.js.

### Play twenty offline Arabic activities and expand handwriting practice

Latest engineering commit `2dff19de60f0` · P14–P18, B11–B12. Audio selection, mark and length exercises, sequential memory and matching, ordered construction, sorting, spatial play, contextual sukun, scene discovery and comparison. Shared guided tracing now includes eight Arabic words plus freehand forms, stroke replay and undo.

Modified files · .github/workflows/test.yml docs/ARABIC-PHONICS-TRACEABILITY.md kids/phonics-games.js kids/phonics.css kids/tracing.js student-sw.js tests/phonics_games.py tests/tracing.py and this log.

Tests · Chromium tracing.py and phonics_games.py passed, completing all 20 through the UI while offline, retrying, replaying and checking persistence.

Remaining work and limitations · Deterministic decks in automation. Handwriting is geometric. Freehand forms are examples and tracing focuses on isolated shapes and eight connected words.

Next step · Build schedule, class dashboard, educational studio, imports and printable materials.

### Share Office writers and render fourteen Arabic print activities

Latest engineering commit `e80f91df4f02` · P22, B05, B19. Split the existing ZIP and workbook writers out of the application. Added a bidirectional editable DOCX path using the existing Word image packer, shared print pages and A4 worksheets.

Modified files · .github/workflows/test.yml app.js docs/ARABIC-PHONICS-TRACEABILITY.md kids/phonics-print.js shared/office.js student-sw.js teacher/exports.js tests/phonics_print.py and this log.

Tests · Integration and written browser regressions passed. phonics_print.py rendered each of 14 Baa materials to one tagged A4 page, checked bounds, parsed all DOCX files including inline pictures.

Remaining work and limitations · Native Word may repaginate. Other fonts and physical printers require manual checking.

Next step · Attach materials to the teacher console with scheduling, class reports and replaceable audio.

### Plan daily lessons, publish local cards and report learner practice

Latest engineering commit `0a9a55960ddd` · P19–P22, P25–P26. Local anonymous roster selection and skill reports with CSV, XLSX and print. Editable eight-week schedule links to Planner. Review-gated recordings, custom pictures, private backup and separate educational packs. Wait for async storage before reading game saves in CI.

Modified files · .github/workflows/test.yml docs/ARABIC-PHONICS-TRACEABILITY.md kids/phonics-school.js kids/phonics-teacher.js kids/phonics.css student-sw.js tests/browser.py tests/phonics_teacher.py and this log.

Tests · phonics_teacher.py passed duplicate schedule import prevention, 40 daily plans, audio review gate, mock recording, custom art, reports, recovery and damaged checksum. npm run e2e passed all 100 older activities.

Remaining work and limitations · The console is for supervised devices. Content packages require local reapproval. Dedicated backup uses the Hub vault separately from older whole-workspace formats.

Next step · Verify recovery, accessibility, browser matrix, Windows and full regression. Improve remaining phonics edge cases discovered by testing.

### Add teacher listening challenges, collection rewards and accessible phonics navigation

Latest engineering commit `2a6adbd29dc7` · P12, P14, P18, P20, P21, P23–P26. Improved grapheme and long-vowel highlighting, selectable levels, reviewed listening cards, bonus stickers, lesson labels and named media. Fixed the custom challenge reward path. Extended browser and Windows coverage.

Modified files · .github/workflows/test.yml .github/workflows/windows-desktop.yml docs/ARABIC-PHONICS-TRACEABILITY.md docs/screens/phonics-map.png docs/screens/phonics-pond.png kids/phonics-games.js kids/phonics-player.js kids/phonics-school.js kids/phonics-teacher.js kids/phonics.css kids/phonics.js student-sw.js tests/groups.py tests/phonics_accessibility.py tests/phonics_teacher.py tests/portability.py tests/windows.py and this log.

Tests · Chromium portable, all lesson and teacher tests including a new listening card passed. Five axe scans pass after naming the large picture. CI exposed a roster deletion race in the test, now synchronized and rerun.

Remaining work and limitations · Cross-engine and native verification pending. Human review and physical assistive technology remain external.

Next step · Run Windows and browser CI, local packaging and paired performance comparisons.

### Exercise six extension contracts independently

Latest engineering commit `f2d869ec10cc` · B14, B20. Add executable examples for question, validator, snapshot exporter, activity, sealed resource and local AI boundaries.

Modified files · docs/EXTENSIONS.md docs/V8-TRACEABILITY.md package.json tests/contracts.mjs and this log.

Tests · All six tests passed with node --test tests/contracts.mjs. Chromium renderer termination and cold offline recovery also passed.

Remaining work and limitations · No approved local AI model is present. Real inference remains unverified.

Next step · Verify Windows native installation and paired performance, then archive the regression evidence.

### Wait for durable writes without relying on page eval

Latest engineering commit `5f9b1617f654` · B02, B15, B16, B18, B20, B21. Recovered engineering head 682cd3d8d44d with the local unsigned build and TLS evidence intact. Chrome 159 refused a Playwright eval helper. Use bounded direct state probes and handle a pending initial exam save. Kept the application CSP unchanged.

Modified files · docs/ARABIC-PHONICS-TRACEABILITY.md docs/V8-TRACEABILITY.md docs/evidence/beta.4/tls.mjs tests/browser_state.py tests/groups.py tests/offline.py tests/phonics.py tests/phonics_games.py and this log.

Tests · groups, phonics, phonics_games and offline passed in Chromium. Node TLS evidence passed for trusted HTTPS and WSS, rejected wrong Origin and rejected default-untrusted fixture. Native Windows 53162901504 passed including Edge, V7 upgrade and both native save dialogs.

Remaining work and limitations · Hosted Chrome rerun pending. Native artifact redirect forbidden from shell. Local unsigned installer was cross-built and verified separately.

Next step · Collect CI and full regression outputs. Compare beta.3 and beta.4 and deliver the remaining reports.

### Verify the imported student before entering partial credit

Latest engineering commit `56fd756fb063` · B04, B20. Hosted run 53194879923 exposed a test race. Use different codes for the inbox and subsequent file, wait for the imported identity and check the saved student alongside the score.

Modified files · docs/V8-TRACEABILITY.md tests/mixed.py and this log.

Tests · Three Chromium passes of tests/mixed.py, twice WITH_LIVE=1 and once with file only. This includes a five-choice item and forged credit fields.

Remaining work and limitations · Hosted Chrome rerun pending. Score entry still requires teacher confirmation.

Next step · Exercise a disposable full browser termination and finish the final regression and evidence records.

### Guard legacy updates against stale renderer caches after a lock handoff

Latest engineering commit `537d0a74c094` · B02, B16, B20. Run 53195343348 and a local reproduction showed two success messages for one case-insensitive code. Keep the four legacy storage keys, compare fingerprints inside an IndexedDB write transaction, wait for prior appends to become visible and refresh fingerprints with workspace restores. Added deterministic stale reads to the offline writer race.

Modified files · app.js docs/V8-TRACEABILITY.md kids/progress.js shared/storage.js shared/vault.js student-sw.js tests/writers.py and this log.

Tests · All 54 Node checks, writers with real and injected lag, restore_guard, recovery including the segmented archive, mixed file and live responses passed.

Remaining work and limitations · Older clients do not participate. A mismatch after manual editing, abrupt storage loss or legacy app use can require exporting the profile and an explicit reviewed restore. Web storage and IDB cannot be committed as a single transaction.

Next step · Repeat the disposable process crash test, high zoom checks, paired benchmarks, full browser suites and both installer builds.

### Exercise whole-browser termination during restore and real browser zoom

Latest engineering commit `1e076b8656ac` · B02, B15, B20, P23. Test isolated renderer and entire browser crashes with a pending restore transaction. Added actual Chromium zoom through disposable preferences. Recorded geometry for the library, RTL blueprint, map and lesson.

Modified files · docs/ACCESSIBILITY.md docs/V8-TRACEABILITY.md tests/browser_zoom.py tests/renderer_recovery.py and this log.

Tests · Both crash modes passed with an interrupted legacy value and marker on disk and original planner recovered offline. browser_zoom.py passed at ratios 2 and 4 with 640 and 320 CSS pixels respectively.

Remaining work and limitations · The browser may flush the marker before other keys. Early crash runs observed both states. Hardware power loss and assistive technology trials remain open.

Next step · Build the new Windows installer, run the final suite and compare the new storage guard with beta.3.

### Cover IndexedDB revision conflicts in the Node integration harness

Latest engineering commit `f6e8c828c8e7` · B02, B16, B20. The data-URL Node harness failed to resolve relative dynamic imports in run 53196107775. Resolve local imports against the checkout and use a pinned, test-only IndexedDB implementation. Check rejection even with Web Locks absent and the stale value presented twice.

Modified files · docs/V8-TRACEABILITY.md integration.mjs package-lock.json package.json and this log.

Tests · npm run integration passed the additional conflict case plus scanning, workbook, duplicate and PDF checks. npm audit found zero known vulnerabilities.

Remaining work and limitations · The simulated Node adapter supplements real Chromium fixtures. No runtime libraries changed.

Next step · Finish cross-browser, installer, performance and regression verification and record results in both matrices.

### Wait for completed classroom actions and verify keyboard access to mixed scripts

Latest engineering commit `56842d046817` · B04, B07, B15, B20. The local offline test read an absent record while creation was pending. Hosted 53196306354 expected Tab to skip the new script field. Check durable activity state before scanning or importing and assert each relevant keyboard stop.

Modified files · docs/V8-TRACEABILITY.md tests/accessibility.py tests/multipage.py tests/offline.py and this log.

Tests · Chromium multipage, offline, archive and V7 upgrade passed. tests/accessibility.py passed five English and five Arabic axe states with keyboard assertions.

Remaining work and limitations · Physical scanner, high contrast OS and assistive technology checks remain open.

Next step · Watch the new PR checks and finish the phonics guide and verification package.

### Document Arabic lessons, activity mechanics, measured performance and review gates

Latest engineering commit `596746c73ada` · P01–P30, B11, B17. Added the Arabic teacher walkthrough, 30-row acceptance record, 20-activity comparison, audio review evidence, six screenshot links, motion timing and paired Hub workload results.

Modified files · docs/ARABIC-PHONICS-AUDIO-AUDIT.md docs/ARABIC-PHONICS-GUIDE.md docs/ARABIC-PHONICS-REPORT.md docs/ARABIC-PHONICS-TRACEABILITY.md docs/PERFORMANCE.md docs/evidence/beta.4/animation.py docs/evidence/beta.4/animation.txt docs/evidence/beta.4/performance-services.json docs/evidence/beta.4/performance.json docs/screens/phonics-games.png docs/screens/phonics-pen.png docs/screens/phonics-tools.png and this log.

Tests · Three phonics Node tests passed. MP4 decoded end to end. Two 90-interval animation samples and five benchmark pairs completed. Browser regression continues from the verified online and offline checks.

Remaining work and limitations · 418 synthetic references need human review. No independently approved curriculum items. Gradebook fingerprint protects cooperating writers only. Performance changes are mixed.

Next step · Complete the remaining regression, public runner evidence and original B01–B24 acceptance record.

### Record beta.4 acceptance evidence, open requirements and reproducible review packages

Latest engineering commit `395f9a153cfb` · B01–B24, P01–P30. Recorded both briefs, local and hosted regression evidence, the educator and audio gaps, older-client divergence and retry, control inventory, classroom guidance, supply chain and Windows evidence. The application is at 537d0a74c094. The native build is 99f16f41df3f. Later changes cover tests, development dependencies and records.

Modified files · CHANGELOG.md README.md SECURITY.md docs/ARABIC-PHONICS-REPORT.md docs/ARABIC-PHONICS-TRACEABILITY.md docs/CLASSROOM.md docs/INSTALL.md docs/LICENSES.md docs/PRIVACY.md docs/ROADMAP.md docs/V8-BETA4-REPORT.md docs/V8-TRACEABILITY.md docs/evidence/beta.4/audit-desktop-runtime.json docs/evidence/beta.4/audit-desktop.json docs/evidence/beta.4/audit-web-tools.json docs/evidence/beta.4/divergent.py docs/evidence/beta.4/hosted.txt docs/evidence/beta.4/labels.py docs/evidence/beta.4/local-installer.txt docs/evidence/beta.4/print_samples.py docs/evidence/beta.4/regression.txt docs/evidence/beta.4/teacher-controls.json and this log.

Tests · 54/54 Node, integration, local regression resumed at the corrected offline fixture, full PR 53196895712, Firefox and WebKit job 164732540346, Windows and Edge 53196122528 passed. Standalone divergent profile recovery passed. 41 tagged A4 PDFs plus 41 Word samples passed. 24 and 30 ordered matrix rows and relative links checked.

Remaining work and limitations · See ROADMAP and both matrices. Zero approved independent questions and zero qualified audio approvals. General models, physical scanning, devices, native Word, school network and assistive checks need external evidence. Hosted installer expires 2027-01-04. Local installer is a separately verified cross-build. Keep the draft open.

Next step · Recheck git ls-remote and PR #2 checks. Start B02 in teacher/workspace.js using docs/evidence/beta.4/divergent.py. Add a focused legacy gradebook reconciliation preview with verified backup, recheck both revisions and test cancellation, quota, a second writer and offline restart. Preserve independent B and P backlog rows.

### Recover beta.4 and gate compact Arabic voice evaluation on the published license

Latest engineering commit `3141d47ea38d` · 01–04, 30–31. Recovered both matrices and the matching draft head. Added an isolated public-runner input check with a strict size ceiling and license check.

Modified files · .github/workflows/voice-check.yml docs/V8-BETA5-REPORT.md docs/evidence/beta.5/Apache-2.0.txt scripts/voice-inputs.py and this log.

Tests · Read both workflow pins, parsed YAML and Python, confirmed clean saved head and public GitHub standard-runner eligibility.

Remaining work and limitations · No suitable audio approved. Saudi Miro V2 has a restrictive noncommercial license. Microsoft cloud redistribution terms and free access unconfirmed.

Next step · Inspect compact MSA metadata and test generated speech and phonetic contrasts before choosing replacements.

### Reconcile older gradebook edits after verifying a private recovery copy

Latest engineering commit `b4f32f3b4c6e` · B02, B13, B20 and P22. Resume the two beta.4 matrices from 0936de5. Only the validated gradebook fingerprint is acknowledged. Added bilingual review and search placeholder switching. Allowed 30 seconds for hosted document downloads after timeout 53201113413.

Modified files · .github/workflows/test.yml docs/ROADMAP.md docs/V8-TRACEABILITY.md shared/vault.js student-sw.js teacher/arabic.js teacher/workspace.js tests/phonics_print.py tests/reconcile.py and this log.

Tests · Passed tests/reconcile.py (wrong file, cancellation, quota, two revision races, RTL, restart and retry), writers, restore_guard, divergent.py, integration and 14 PDF/DOCX pairs.

Remaining work and limitations · Hashes cannot recover missing rows. Invalid or missing grades require a trusted backup. Native print review, physical storage failure and both matrices remain open.

Next step · P25 and B02. Preserve omitted phonics records on older JSON and segmented restores. Add private backup disclosure and test both formats.

### Include saved phonics profiles and teacher recordings in private workspace backups

Latest engineering commit `ae70d27ef1ac` · B02, P25, P26. Added consent, counts, school validation, stale restore protection and earlier format compatibility. Updated both matrices.

Modified files · .github/workflows/test.yml docs/ARABIC-PHONICS-TRACEABILITY.md docs/PRIVACY.md docs/V8-TRACEABILITY.md shared/archive.js shared/vault.js student-sw.js teacher/arabic.js teacher/workspace.js tests/phonics_backup.py and this log.

Tests · Offline phonics_backup, recovery including a 12,643,084-byte backup, and phonics_teacher passed. The separate gradebook test and labels audit also passed.

Remaining work and limitations · An older Hub cannot read a new archive containing a school. Use trusted private files. A separate hosted E2E failure occurred on immediate navigation after exam save in 53236105455.

Next step · Queue the illustrated exam save behind a lock in tests/browser.py. Verify that Saved Exams shows the newly committed work even on immediate navigation. Then resume P06 and P12.

### Refresh Saved Exams when a queued save finishes after navigation

Latest engineering commit `f760595ed7fb` · B02, B20. Prevent duplicate clicks, update only the active library on commit and retain other open tools after delete.

Modified files · app.js docs/V8-TRACEABILITY.md student-sw.js tests/browser.py and this log.

Tests · npm run e2e forced a lock delay, loaded 1,166 pictures and passed image exports, 100 activities, RTL, axe checks, offline modes and persistence.

Remaining work and limitations · Real power loss and uncooperative clients remain outside the lock. Check the new hosted PR run.

Next step · P06 and P12. Validate all compact MSA voice outputs, link hashes to targets and wire the new Noura cues without relying on browser voices.

### Generate a local MSA bank and record individual pronunciation review targets

Latest engineering commit `aaef3ba2a8ea` · P06, P12, P26, P27. Replaced all 418 references and produced 14 Noura prompts via checked local Nabra inputs. Preserved teacher recordings, added manifests with digests, license analysis and decoded signal measurements.

Modified files · .github/workflows/voice-check.yml assets/phonics-audio.js docs/ARABIC-AUDIO-LICENSES.md docs/ARABIC-AUDIO-QUALITY-REPORT.md docs/ARABIC-PHONICS-AUDIO-AUDIT.md docs/ARABIC-PHONICS-GUIDE.md docs/ARABIC-PHONICS-REPORT.md docs/ARABIC-PHONICS-TRACEABILITY.md docs/LICENSES.md docs/evidence/beta.5/audio-manifest.json docs/evidence/beta.5/audio-signal.json scripts/phonics-audio.py scripts/voice-inputs.py student-sw.js tests/phonics.mjs tests/phonics.py and this log.

Tests · 54 Node checks, phonics.py and phonics_teacher.py passed. All 432 files decoded, no old encoded clips reused. All 84 active span differences were positive, 125–251 ms.

Remaining work and limitations · Zero qualified approvals. Seventy references have approximate emphasis. Voice timbre, Saudi suitability, pauses and every target require listener review. No automatic downloads or paid service.

Next step · Integrate the fourteen prompts with the cancellable player in kids/phonics-player.js. Test offline narration, replay, stop, temporary capture and movement settings.

### Coordinate offline Noura prompts, listening gestures and recording privacy

Latest engineering commit `e822a1d10c41` · P07, P08, P12, P18 and P25. Added preloading, contextual cues, rotating praise, isolated optional effects, listening pose, beak movement and microphone exclusion.

Modified files · .github/workflows/test.yml docs/ARABIC-PHONICS-GUIDE.md docs/ARABIC-PHONICS-REPORT.md docs/ARABIC-PHONICS-TRACEABILITY.md kids/phonics-art.js kids/phonics-games.js kids/phonics-player.js kids/phonics-school.js kids/phonics.css kids/phonics.js student-sw.js tests/phonics_coach.py and this log.

Tests · phonics_coach.py, phonics_games.py, phonics_accessibility.py and phonics_teacher.py passed offline and local checks. All 20 activities and five axe states covered.

Remaining work and limitations · Short cues supplement full written instructions. Speech remains synthetic and unreviewed. Gesture timing follows playback state only.

Next step · B07. The new erasure benchmark exposed 60 unsafe accepts in 120 synthetic pages. Test conservative mark and second-choice thresholds, compare existing clean data, then P15 and P16.

### Route faint second marks and partial erasures to teacher review

Latest engineering commit `3397ab80ac90` · B07, B13, B20. Added two erasure seeds, stricter ink conditions, shading detail and keyboard access to unresolved rows. Answer changes invalidate previous confirmation.

Modified files · app.js docs/OMR-ERASURE-HOLDOUT.md docs/OMR-ERASURES.md docs/OMR-GRID3.md docs/V8-TRACEABILITY.md scripts/omr-benchmark.mjs student-sw.js teacher/arabic.js teacher/omr.js tests/multipage.py tests/scanner.mjs and this log.

Tests · 4 scanner checks, the weighted 100-answer browser fixture and three 1,000-page runs passed. No unsafe accepts or rejected sheets in the final runs. 29 clear singles needed review. 6,000 synthetic erasure cases deferred.

Remaining work and limitations · Physical pencils, camera variation and cross-session batch recovery need further work. See OMR-ERASURES, OMR-ERASURE-HOLDOUT and OMR-PHYSICAL.

Next step · Finish the offline sukun building and writing lab. Run tests/sukun.py plus the original lesson and game suites. Then extend the print matrix.

### Teach sukun through paired listening, silent assembly and handwriting practice

Latest engineering commit `a9e791c2c2c9` · P08, P15, P16, P23. Added a linked workshop in all worlds, three-stage playback highlighting, feedback and reusable freehand tools with single-pointer tracking and dots.

Modified files · .github/workflows/test.yml docs/ARABIC-PHONICS-GUIDE.md docs/ARABIC-PHONICS-TRACEABILITY.md kids/phonics-games.js kids/phonics-player.js kids/phonics.css kids/phonics.js student-sw.js tests/sukun.py and this log.

Tests · tests/sukun.py passed 28 worlds, 88 distinct models, two assembly tasks, narrow offline layout and axe. The existing 20 games and complete reference decode suite passed again.

Remaining work and limitations · Teacher verification of script, audio and stroke direction remains. Highlights show sequence rather than measured phoneme boundaries. No claim of handwriting recognition.

Next step · P22. Verify 28 letters by 14 sheets in two modes using docs/evidence/beta.4/print_samples.py. Run the full regression and package current Windows, PWA and evidence archives.

### Create offline blind review packets and reconcile independent educator evidence

Latest engineering commit `6a1b8f0ce694` · B03, B07, B20. Created a grade-specific local packet generator and a read-only decision importer with source and revision checks. Added a fresh-confirmation assertion in the offline scanner fixture after the first full regression exposed an old expectation.

Modified files · .github/workflows/test.yml docs/BANK-AUDIT.md docs/EDUCATOR-REVIEW.md docs/V8-TRACEABILITY.md package.json scripts/audit-bank.mjs scripts/educator-review.mjs tests/educator.mjs tests/educator.py tests/offline.py and this log.

Tests · 57 Node tests, 8,102-assignment audit, 1,735 unique review records, narrow offline interactive packet and response import passed. Corrected offline scanner, recovery and ZIP upgrade checks passed.

Remaining work and limitations · One overlap between the editorial and correction queues. Zero formal approvals, 4,800 still required. Review codes cannot prove identity. Native, hosted and other local checks are in progress.

Next step · Record all 784 P22 combinations, final regression and Windows evidence. Check the latest remote PR workflow before packaging.

### Verify every Arabic worksheet mode and capture the offline workshop

Latest engineering commit `543ff9a0e293` · P22, P23, P26, P29. Exercised 28 letters by 14 materials by both color modes, updated screenshots, recorded the offline demo with observed playback timings and hardened the workshop test after the fixed delay failed under load.

Modified files · docs/ARABIC-PHONICS-REPORT.md docs/ARABIC-PHONICS-TRACEABILITY.md docs/evidence/beta.4/print-matrix.txt docs/evidence/beta.4/print_samples.py docs/screens/phonics-games.png docs/screens/phonics-map.png docs/screens/phonics-pen.png docs/screens/phonics-phone.png docs/screens/phonics-pond.png docs/screens/phonics-sukun.png docs/screens/phonics-tools.png tests/sukun.py and this log.

Tests · 784 tagged A4 PDFs, 784 editable DOCX files, ZIP integrity, 28 workshop routes and the 639-frame recording with 15 playback events passed. Windows runner 53237620590 passed.

Remaining work and limitations · Native Word geometry, physical printing, human pronunciation and device trials remain open. See both traceability records.

Next step · Check the 418-control offline playback evidence, local and hosted results, then package and checksum the review files. No merge or deployment.

### Record beta.4 offline playback, performance and native acceptance evidence

Latest engineering commit `c450c35170c6` · B01–B24 and P01–P30. Updated the reports, matrices, accessibility, privacy, security, installation, performance and recovery records. Product checkpoint 185776440c52, corrected hosted suite a9866b31f59b.

Modified files · README.md SECURITY.md docs/ACCESSIBILITY.md docs/ARABIC-PHONICS-REPORT.md docs/ARABIC-PHONICS-TRACEABILITY.md docs/INSTALL.md docs/PERFORMANCE.md docs/PRIVACY.md docs/ROADMAP.md docs/V8-BETA4-REPORT.md docs/V8-BETA5-REPORT.md docs/V8-TRACEABILITY.md docs/evidence/beta.4/animation.txt docs/evidence/beta.4/hosted.txt docs/evidence/beta.4/local-installer.txt docs/evidence/beta.4/performance-services.json docs/evidence/beta.4/performance.json docs/evidence/beta.4/playback.py docs/evidence/beta.4/playback.txt docs/evidence/beta.4/regression.txt docs/evidence/beta.4/teacher-controls.json and this log.

Tests · 57/57 Node and integration, local regression with two fixture corrections, hosted 53238497085, Windows 53237620590, Firefox and WebKit job 164865239983, three dependency audits, full-browser recovery, 418 offline lesson playback IDs and digests, 784 PDF and 784 DOCX checks, 54 matrix rows and changed documentation links.

Remaining work and limitations · See ROADMAP.md. Zero independent curriculum or voice approvals. Physical devices, real classrooms, Word, accessibility, real local AI and general speech models, complete editor recovery and remaining fidelity work are open. The hosted installer is temporary and differs from the cross-build.

Next step · B02. Add a two-tab test for unsaved per-activity prompts in tests/written.py and store recoverable revisions separately from marks in teacher/written.js. P16 follows with joined sukun stroke guidance. Keep draft PR #2 under review.

### Wait for phonics progress before exit and verify all 560 offline games

Latest engineering commit `8f547a3e3ee2` · B02, B20, P25 and P26. Recovered f308da8728e6. Surfaced pending saves, protected dialog exit and preserved teacher save errors.

Modified files · docs/ARABIC-PHONICS-TRACEABILITY.md docs/V8-TRACEABILITY.md docs/evidence/beta.4/offline-games.txt docs/evidence/beta.4/offline_games.py kids/phonics.css kids/phonics.js student-sw.js tests/phonics_games.py and this log.

Tests · Packaged Chrome offline 28 × 20 fixed-deck wins and replays survived reload. Held lock delayed exit until commit. Teacher, backup and five-state axe fixtures passed.

Remaining work and limitations · Forced process termination can interrupt pending work. Other decks and physical devices remain open.

Next step · B02. Start the overlapping prompt draft case in tests/written.py. Then P16 joined sukun guidance.

### Recover private written drafts by activity and protect against stale saves

Latest engineering commit `ee496671e8a9` · B02 and B04. Added explicit recovery and discard, a previous revision, 30-edit undo and redo, private conflict export, quota handling and a choice fingerprint. Existing gradebooks and exported workspaces remain separate.

Modified files · app.js docs/PRIVACY.md docs/ROADMAP.md docs/V8-TRACEABILITY.md shared/vault.js student-sw.js teacher/prompt-drafts.js teacher/written.js tests/written.py and this log.

Tests · 21 targeted Node tests, package, written, writers, mixed, reconcile and recovery passed. Offline conflict, partial fields, quota fault, transaction abort and retry passed.

Remaining work and limitations · Downloaded drafts need manual re-entry. A crash between gradebook save and cleanup may retain a draft. Other editor history and physical disk pressure are open.

Next step · P16. Extend the geometric tracer with joining forms and the first two marked letters of the selected sukun model. Check all 88 cases and retain isolated practice.

### Guide Arabic joining and marked sukun pairs with the existing tracer

Latest engineering commit `d99674a009d4` · P15, P16, P23 and P26. 72 contextual pathways, 88 marked pairs, review photo, Arabic guidance, no extra game credit.

Modified files · docs/ARABIC-PHONICS-GUIDE.md docs/ARABIC-PHONICS-REPORT.md docs/ARABIC-PHONICS-TRACEABILITY.md docs/ROADMAP.md docs/screens/phonics-joining.png kids/arabic-paths.js kids/phonics-games.js kids/tracing.js student-sw.js tests/phonics.mjs tests/sukun.py tests/tracing.py and this log.

Tests · Four Node phonics tests, all tracing paths, 88 sukun guides, reduced motion, keyboard, freehand, 20 game rounds, delayed exit and five axe states passed.

Remaining work and limitations · Teaching paths require handwriting review and physical pen trials. Word practice beyond the first closed pair remains freehand.

Next step · P26. Verify comparison playback cannot grant credit to another randomized round after rapid replay. Then B03 semantic quality checks.

### Retry written publication after recovery without bypassing revision checks

Latest engineering commit `e05be98b92fb` · B02 and B20. Fixed the direct save retry blocked after a simulated restore interruption in hosted run 53277368069.

Modified files · docs/V8-TRACEABILITY.md student-sw.js teacher/prompt-drafts.js tests/restore_guard.py tests/written.py and this log.

Tests · restore_guard, written, accessibility passed. Stale writers cannot publish. Draft cleared after successful gradebook save.

Remaining work and limitations · There is no atomic transaction spanning the draft store and the legacy gradebook. Browser eviction and forced shutdown remain risks.

Next step · P26 rapid replay. B03 inspect all spelling keys, context-free prompts and answer cues. Keep assignment IDs and audit old and new wording.

### Check shuffled phonics choices and delayed playback across all worlds

Latest engineering commit `a40f508f4f03` · P06, P13, P20 and P26. Verified interrupted audio cannot complete the next comparison round.

Modified files · docs/ARABIC-PHONICS-TRACEABILITY.md tests/phonics_games.py and this log.

Tests · tests/phonics_games.py passed the established 20 activities, delayed exit, plus 84 naturally shuffled completions and 28 late playback callbacks.

Remaining work and limitations · Three activities sampled with natural shuffle. Fixed coverage covers all 560 combinations, not every permutation.

Next step · B03. Give every spelling target an explicit context and a private explanation. Include the affected records in blind review and preserve the original flag ledger.

### Give 648 spelling assignments explicit sentence clues and private explanations

Latest engineering commit `dd45a794d547` · B03 and B04. Audited 72 spelling targets. Extended quality checks and blind review to all affected assignments. Preserved prior IDs, grades, answer keys, original ledger and candidate count.

Modified files · docs/BANK-AUDIT.md docs/EDUCATOR-REVIEW.md docs/ROADMAP.md docs/V8-TRACEABILITY.md docs/evidence/beta.4/spelling-review.csv scripts/audit-bank.mjs scripts/educator-review.mjs shared/editorial.js shared/spelling.js student-sw.js teacher/quality.js tests/beta4.mjs tests/educator.mjs and this log.

Tests · 59 Node tests, 8102 valid assignments, no outstanding machine warnings, 2375 blind review records in 85 packets. Integration, packaging, educator and assessment browsers passed.

Remaining work and limitations · No actual educator responses. Contextual spelling variants still count as practice. There are zero independently approved questions.

Next step · Verify the updated native and offline builds, then audit legacy reading questions for grade fit and answer cues.

### Replace single-number reading cues with grade-specific evidence and balanced options

Latest engineering commit `f1b5edee32d2` · B03, B04, B20. Revised 1920 reading assignments and audited their sources, contexts, ranks and keys. The full validator now checks every built-in question against the package limits.

Modified files · docs/BANK-AUDIT.md docs/EDUCATOR-REVIEW.md docs/ROADMAP.md docs/V8-TRACEABILITY.md docs/evidence/beta.4/reading-review.csv scripts/audit-bank.mjs scripts/educator-review.mjs shared/editorial.js shared/reading.js student-sw.js teacher/quality.js tests/beta4.mjs tests/educator.mjs tests/educator.py and this log.

Tests · 60/60 Node checks, 8102 assignments, 4295 blind review tokens, 149 packets, integration, packaging and offline educator import passed. Fixed 80 overlong prompts caught during testing.

Remaining work and limitations · Twelve reading formats remain drills. Their grade fit and semantics need review. No independent approvals.

Next step · Check Windows and web at this revision. Then exercise B02 roster draft recovery in tests/groups.py with concurrent tabs.

### Verify cold journal rollback and the integrated beta.4 review build

Latest engineering commit `85d0b470c97d` · B02, B03, B05, B17, B18, B20, B23, P16, P25, P26 and P29. Verified application tree 0fd929d2a8c1, refreshed the two reports and documented known failures. Used a script-free page to prevent an automatically restored tab repairing the workspace before inspection.

Modified files · README.md docs/ACCESSIBILITY.md docs/ARABIC-PHONICS-REPORT.md docs/ARABIC-PHONICS-TRACEABILITY.md docs/INSTALL.md docs/PERFORMANCE.md docs/V8-BETA4-REPORT.md docs/V8-TRACEABILITY.md docs/evidence/beta.4/animation.txt docs/evidence/beta.4/demo.txt docs/evidence/beta.4/hosted.txt docs/evidence/beta.4/local-installer.txt docs/evidence/beta.4/long-paper.txt docs/evidence/beta.4/long_paper.py docs/evidence/beta.4/offline-games.txt docs/evidence/beta.4/performance-busy.json docs/evidence/beta.4/performance-services.json docs/evidence/beta.4/performance.json docs/evidence/beta.4/regression.txt tests/renderer_recovery.py and this log.

Tests · Both crash modes verified the interrupted legacy write, matching journal, offline recovery and journal cleanup. Hosted 60/60, integration, Chromium, Firefox, WebKit and Windows/Edge passed. Local 100-item layouts, 560 durable completions, 84 shuffled completions and all changed document links passed.

Remaining work and limitations · No independent educational approvals. Native artifact access returned HTTP 403 here. Separate local installer statically verified. OMR exceeded 120 ms under load. Keep the roadmap, pronunciation, real-device, network, Word and assistive technology checks open.

Next step · B02/B10. In tests/groups.py add a two-tab stale roster draft fixture, then implement local scoped undo/redo and review before restoration without altering submitted marks. Follow with P21 teaching pack conflict checks.
