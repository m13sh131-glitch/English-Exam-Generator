# English Teacher Hub 8.0.0-beta.2

[Draft pull request #2](https://github.com/m13sh131-glitch/English-Exam-Generator/pull/2) · [Checkpoint log](V8-CONTINUATION.md) · [Remaining work](ROADMAP.md) · [Installation](INSTALL.md)

The feature branch resumed at verified beta.1 commit `de1f78f`. The initial beta.1 recovery found no uncommitted changes. A later workspace restart retained the review files and test logs. The last application change in this review is `0b137cb`. [GitHub validation 53094867843](https://github.com/m13sh131-glitch/English-Exam-Generator/actions/runs/53094867843) passed at `579dec2`. These changes are for owner review. Main, production and releases remain unchanged.

## What to try

| Workflow | Implemented and checked | Remaining validation |
|---|---|---|
| Page design | Apply a measured layout in Studio. Export the paper and key to HTML, print, visual PDF and editable DOCX. Tests reopened files with bilingual text, tables and artwork. | Direct PDF uses raster pages. Use Print for selectable text. Check long sections and reflow in native Word. |
| Paper assessment | Use the original V8 four-choice form or enter an external key for Grid 2 with 2–5 choices and 1–40 rows. Capture a frame or select a photo. Confirm every answer. Tests covered mismatches, ambiguous marks and camera cleanup. | Synthetic images and video tracks cannot predict real scan accuracy. Measure false accepts on physical sheets. External keys lack question text for digital tasks. |
| Windows | Single-instance focus, native save dialogs, print requests and a restricted renderer bridge. A Linux cross-build produced an unsigned x64 NSIS installer. | Test install, offline launch, file dialogs, printing, camera permissions, upgrade and uninstall on Windows. The app uses the default Electron icon. SmartScreen may warn. |
| Document import | Choose PDF pages and scan only those missing selectable text or force OCR on the selection. English Tesseract read the scanned page in a mixed fixture. | Arabic OCR data was unavailable. Check complex tables, handwriting, reading order and scans manually. |
| Live classroom | Authenticated student long polls, local countdown, reconnect and seat cleanup. Tested 60 simulated seats and two browser contexts on loopback. | Use trusted private HTTP only. No encrypted transport or real classroom capacity measurement. |
| Learners | Optional code rosters, missing and additional codes, learner-specific history, revision practice and gradebook conflict checks. | Codes cannot establish identity. Independent tabs cannot merge simultaneous writes. |
| Games and speech | Two more creator modes support grapheme tiles and local dictation. Validated vocabulary can open in an editable draft. | Tests used a simulated model stream and voice fallback. Real model performance and device voices need testing. No pronunciation score. |
| Arabic | Teacher controls, file assignments and the live student page switch language without changing question content, selected values or team identifiers. Scanner and recovery warnings include Arabic. | Some prose, dynamic errors, reports and native menus still use English. Obtain native-speaker, keyboard and screen-reader review. |
| Recovery | Inspect and restore nine current records. Tests rejected a damaged file, rolled back a simulated quota error, retained an unrelated key and prevented stale exam and game edits or deletes in two offline tabs. | The 12 MB cap excludes larger workspaces. Settings and older revisions are separate. A crash between the two storage APIs can interrupt restoration. Keep a private copy. |
| Resources | Six new original teaching sets accompany The garden. Search by topic, grade or resource type and inspect a package before installing it offline. | The grade suggestions need educator review. No official alignment is claimed. |

## Check results

Linux, Node 24.22.3, Python 3.12.14, Chromium 156.0.8078.79 and Tesseract 5.5.0 with English data. See [reproduction steps](INSTALL.md).

- The Python CLI generated 12 answers with three of each letter. All 28 Node tests passed. Integration checked 40 JPEG marks, duplicate rejection, student exchange, spreadsheet export and PDF text. Openpyxl independently reopened the 3-row and 41-row sheets. PDF.js still prints its Node legacy build and standard-font warnings.
- The Chromium suite decoded all 1,166 illustrations in a separate context, completed all 100 activity configurations and passed media, storage, offline, touch, keyboard, RTL, accessibility and network checks. The separate context avoids a local delay after bulk SVG decoding. The interaction timeout is unchanged. Axe found no violations in sampled Arabic Library, Exam Studio, Backups and Resources views.
- Studio passed with OCR enabled, including Word import, selected mixed PDF pages, editable Word output, PDF pagination, planner restore, mock vocabulary, voice fallback, HTML and PPTX. Live, offline and nested-path archive checks passed. Fifteen Arabic view and width combinations fit without horizontal overflow. Automated checks cannot establish full accessibility.
- Both npm audits reported zero known vulnerabilities. Regenerating the art and catalog produced no tracked differences. Seven fresh loopback browser contexts with the service worker blocked had median load event time 590.6 ms, 115,084 bytes of encoded subresources and 2,816,674 bytes of reported JavaScript heap. This measures the initial library only. Host load and browser estimates vary.
- The local unsigned installer was cross-built with publishing disabled. Both the NSIS wrapper and its embedded x64 archive passed 7-Zip integrity tests. The embedded application archive matched the checked unpacked archive byte for byte. Windows execution remains unverified. The installer is a local review artifact and is excluded from version control.

### SHA-256 of this review build

Build metadata and timestamps can change the installer digest on another machine. Verify the files before use. These checksums do not authenticate the publisher.

```text
f1b5eea8dee3c988b4c8577e5935516859268c3cbac6233784c2f4aa4d4fc4e8  English-Teacher-Hub-8.0.0-beta.2-desktop-source.zip
f9edaca76b180f03c3d0ecfdffd63fb00615a642eda24215ff575636bad14fd8  English-Teacher-Hub-8.0.0-beta.2-web.zip
af77f2513ce11afed4ab2a32865d486551560f46e1e663182074be591eda3d67  English-Teacher-Hub-Setup-8.0.0-beta.2.exe
```

## Upgrade rehearsal

`tests/upgrade.py` served the actual V7 merge `e63f151` and the packaged web build on the same temporary loopback origin. It created an illustrated exam, a game, a student task, a graded response and practice history with the original application. The replacement worker activated and retired the V7 cache. All four local storage values were identical after launch and after clearing the test data and restoring the workspace offline. The student task JSON and the 100% score also matched. Only synthetic records in an isolated Chromium context were tested.

## Follow-up fixes

The first GitHub run after adding the upgrade rehearsal reached an older Planner assertion before deletion and restoration had settled. The updated planner blocks competing edits during writes, orders removals after pending saves and switches to the restored week. Studio now checks deletion, field values, the agenda and a delayed-save sequence. The final run passed.

Separate offline tabs attempted to save and delete stale copies of exams and games. The latest records survived, and the unsaved game could still be exported. Missing data and an unreadable list now have different handling. These checks do not serialize simultaneous writes across processes. Keep one active editing tab, especially for planner and design work.
