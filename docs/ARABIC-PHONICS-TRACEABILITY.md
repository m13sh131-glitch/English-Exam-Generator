# Arabic Phonics World traceability

The supplemental brief is tracked as P01–P30 separately from [beta.4](V8-TRACEABILITY.md). Human pronunciation and field validation require independent evidence.

### P01, P03, P04, P06, P15, P25 · Author Arabic phonics inventory and bundle explicit local pronunciation references

28 letter lessons, 196 explicit core patterns, 54 advanced contexts, 140 vocalized words, IPA, local synthetic clips, per-clip audit and licensed Arabic typography.

Checks · node --test tests/phonics.mjs passed inventory, special cases, identity and duration ordering for all pairs.

Open · No human verification. Synthetic phonemes need review and teacher replacement.

Next · Draw interactive scenes and wire the adventure map, guided listening and teacher recordings.

### P09, P10, P11, P12 · Illustrate 28 environments and the Arabic vocabulary with original SVG parts

Created local vector animal, landscape, object, fruit and mascot parts, including joint groups for a wing, trunk and hinge. No external art calls.

Checks · Three phonics tests passed including all 140 dictionary renders and 28 distinct scene compositions.

Open · Some words use symbolic illustrations and environments share components.

Next · Connect the map, responsive cards, guided sound player, microphone and progress store.

### P02, P05, P07–P13, P17, P23, P25 · Launch a responsive Arabic adventure map with guided listening and local tracking

Both launch points, Noura owl, interactive pictures, seven shaped cards, per-code progress, configurable sequences, local guidance, comparison recordings and display preferences.

Checks · Chromium phonics.py visited all worlds, decoded 418 clips, compared 84 durations, tested missing audio, denial, mock recording, deletion, offline playback and widths 320–1366. Inspected the map, pond and phone captures.

Open · Activity and teacher launchers await the two following modules. Audio is unverified and device checks are simulated.

Next · Implement twenty activities in kids/phonics-games.js then teacher tools in kids/phonics-teacher.js.

### P14–P18, B11–B12 · Play twenty offline Arabic activities and expand handwriting practice

Audio selection, mark and length exercises, sequential memory and matching, ordered construction, sorting, spatial play, contextual sukun, scene discovery and comparison. Shared guided tracing now includes eight Arabic words plus freehand forms, stroke replay and undo.

Checks · Chromium tracing.py and phonics_games.py passed, completing all 20 through the UI while offline, retrying, replaying and checking persistence.

Open · Deterministic decks in automation. Handwriting is geometric. Freehand forms are examples and tracing focuses on isolated shapes and eight connected words.

Next · Build schedule, class dashboard, educational studio, imports and printable materials.

### P22, B05, B19 · Share Office writers and render fourteen Arabic print activities

Split the existing ZIP and workbook writers out of the application. Added a bidirectional editable DOCX path using the existing Word image packer, shared print pages and A4 worksheets.

Checks · Integration and written browser regressions passed. phonics_print.py rendered each of 14 Baa materials to one tagged A4 page, checked bounds, parsed all DOCX files including inline pictures.

Open · Native Word may repaginate. Other fonts and physical printers require manual checking.

Next · Attach materials to the teacher console with scheduling, class reports and replaceable audio.

### P19–P22, P25–P26 · Plan daily lessons, publish local cards and report learner practice

Local anonymous roster selection and skill reports with CSV, XLSX and print. Editable eight-week schedule links to Planner. Review-gated recordings, custom pictures, private backup and separate educational packs. Wait for async storage before reading game saves in CI.

Checks · phonics_teacher.py passed duplicate schedule import prevention, 40 daily plans, audio review gate, mock recording, custom art, reports, recovery and damaged checksum. npm run e2e passed all 100 older activities.

Open · The console is for supervised devices. Content packages require local reapproval. Dedicated backup uses the Hub vault separately from older whole-workspace formats.

Next · Verify recovery, accessibility, browser matrix, Windows and full regression. Improve remaining phonics edge cases discovered by testing.

### P12, P14, P18, P20, P21, P23–P26 · Add teacher listening challenges, collection rewards and accessible phonics navigation

Improved grapheme and long-vowel highlighting, selectable levels, reviewed listening cards, bonus stickers, lesson labels and named media. Fixed the custom challenge reward path. Extended browser and Windows coverage.

Checks · Chromium portable, all lesson and teacher tests including a new listening card passed. Five axe scans pass after naming the large picture. CI exposed a roster deletion race in the test, now synchronized and rerun.

Open · Cross-engine and native verification pending. Human review and physical assistive technology remain external.

Next · Run Windows and browser CI, local packaging and paired performance comparisons.

### P26, P28 · Cold restart and hosted Chrome checks

Recovered at 682cd3d8d44d. The Chromium checks now poll via direct browser evaluation so the shipped security policy stays active. Replayed all 28 worlds and 20 offline games and confirmed persistence. Firefox 153, WebKit 26.5 and Edge 159 passed offline launch, the seven-card lesson, game menu and tracing. Physical devices and human pronunciation review remain open. Next run the updated Chromium CI, benchmark and verify the installer evidence.

## Current acceptance record

P01 continues the interrupted Hub. P02–P26 had no separate Arabic module at the beta.3 baseline. Existing engines are identified below. P27–P30 carry forward project controls. The earlier entries above record each step in order. For the current engineering backlog use [Roadmap](ROADMAP.md). The [report](ARABIC-PHONICS-REPORT.md) provides the interaction matrix and [audit](ARABIC-PHONICS-AUDIO-AUDIT.md) separates audio checks from approval.

Run the Node file with `node --test tests/phonics.mjs`. Python filenames below use `python tests/NAME.py` with the local server on port 8137. In the source column, module basenames resolve under kids/ unless qualified. “Passed” identifies the specified fixture only.

| ID | Previous → current | Source | Verification and result | Remaining requirement or blocker |
|---|---|---|---|---|
| P01 | Interrupted → recovered | V8-CONTINUATION, V8-TRACEABILITY | Branch, git history and local briefs checked | No evidence of unsaved editor buffers. Retain open B rows |
| P02 | Kids Zone → both launch points | teacher/start.js, teacher/shell.js, phonics.js | phonics, phonics_games passed | Premium design judgement requires observation with learners |
| P03 | Alphabet tracing → interactive lessons | phonics-data.js, phonics.js | phonics opened 28 × 7, five pictures and four positions per lesson | Check ligatures on physical devices |
| P04 | No inventory → 196 core and 54 extra | phonics-data.js | Node passed hamza, joins, sukun and inventory | Qualified language review open |
| P05 | New → RTL cards | phonics.js, phonics.css | phonics passed card geometry and Baa playback | Inspect diacritics across fonts and devices |
| P06 | No references → playable, pending review | assets/phonics-audio.js, scripts/phonics-audio.py, phonics-player.js | 418 offline playback IDs and hashes, 14 cues decoded, 84 length pairs | 0 human approvals. Verified MSA voices needed |
| P07 | Generic microphone → guided repetition | phonics-player.js, phonics.js | phonics passed prompts, permission denial, fake device and discard | Real microphones and voice availability vary |
| P08 | New → timed highlights and motion | phonics.js, phonics.css | phonics and demo show selected patterns | Only selected constructions observed. More detailed transitions open |
| P09 | General child theme → dedicated art | phonics-art.js, phonics.css | Six browser captures inspected | Limited ambient interactions and character poses |
| P10 | New → 28 scene configurations | phonics-art.js, phonics-data.js | Node rendered distinct scenes, phonics opened all | Shared landscape components. More scene-specific objects open |
| P11 | No dictionary → 140 illustrated words | phonics-art.js, phonics-data.js | Node renders and UI picture counts passed | Symbolic art and shared motion remain. Check meaning individually |
| P12 | New → Noura and guidance | phonics-art.js, phonics-player.js | Demo and offline lesson showed owl and written cues | Optional offline prompts and beak movement. No precise lip sync or human approval |
| P13 | New → open progress map | phonics.js, phonics-teacher.js | phonics, phonics_teacher passed | Path arranged in groups. Assignments apply to the workspace |
| P14 | 100 legacy settings → 20 additional activities | phonics-games.js | phonics_games completed, replayed and saved all 20 | Related choice games share controls. Random decks not exhaustive |
| P15 | New → contextual sukun | phonics-data.js, phonics-games.js | Node checked six examples, games 6 and 17 passed | Workshop includes 88 models, assembly and writing. Human review and timing checks remain |
| P16 | Isolated guides → 72 additional forms, eight words and 88 sukun guides | tracing.js, phonics-games.js | tracing, phonics_games passed replay, undo and keyboard | Guide geometry requires educator review. Physical pen untested |
| P17 | New → nine selectable levels | phonics.js, phonics-school.js | Browser lesson and saved settings checked | Teacher controls sequence. Adaptive pacing unvalidated |
| P18 | Stars → optional collection and certificate | phonics.js, phonics-games.js, phonics-print.js | Game success, collection and certificate fixtures passed | Review appeal and badge variety with teachers |
| P19 | Generic planner → configurable phonics plans | phonics-school.js, phonics-teacher.js | phonics_teacher passed 40 plans and duplicate protection | Local class and planner integration. No automatic remote assignment |
| P20 | Class codes → phonics dashboard | shared/progress.js, phonics-school.js | phonics_teacher passed per-code view and CSV/XLSX | History capped. Multiple devices require reconciliation |
| P21 | New → recording, picture and listening studio | phonics-teacher.js, phonics-player.js | phonics_teacher passed preview gate, imports, mock capture and activity | Limited activity types. Self-attested local approval |
| P22 | Shared exports → 14 Arabic materials | phonics-print.js, teacher/exports.js, shared/office.js | phonics_print parsed 14 A4 PDFs and 14 editable DOCX files | All 784 combinations passed print_samples.py. Native Word and printer inspection open |
| P23 | Existing responsive shell → RTL child controls | phonics.css, phonics.js | phonics, phonics_accessibility, browser_zoom passed five axe states, widths and zoom | Screen reader, phone, tablet and pen trials open |
| P24 | New → local reusable assets | phonics-art.js, phonics.css, student-sw.js | python docs/evidence/beta.4/animation.py measured 90 intervals per width | Headless timing only. Battery and GPU use unmeasured |
| P25 | Hub vault → private and teaching files | shared/vault.js, phonics-teacher.js, student-sw.js | Offline playback, corrupt file rejection and restoration passed | Private backup now integrated. Prior versions and exports may retain data |
| P26 | Older suites → Node, browser suites and exhaustive reference playback | tests/phonics*.py, tests/portability.py | Chromium detailed, Firefox, WebKit and Edge offline smoke passed | No full matrix of devices, words and activities |
| P27 | Existing → maintained | docs/LICENSES.md, lockfiles | Local assets, public standard runners and free tools | No paid speech, inference, deployment or signing |
| P28 | Existing log → two matrices | docs/V8-CONTINUATION.md | git log and branch checkpoints | Next step in final log |
| P29 | Earlier deliverables → review package | scripts/package.py, docs/evidence/beta.4 | Local ZIP checks, demo decode and Windows runner | Temporary native artifact. Pending education and field checks above |
| P30 | Draft → held | PR #2 | Check head and main with git ls-remote | Owner controls release. No publication or native iOS work |

### P01–P30, B11, B17 · Document Arabic lessons, activity mechanics, measured performance and review gates

Added the Arabic teacher walkthrough, 30-row acceptance record, 20-activity comparison, audio review evidence, six screenshot links, motion timing and paired Hub workload results.

Checks · Three phonics Node tests passed. MP4 decoded end to end. Two 90-interval animation samples and five benchmark pairs completed. Browser regression continues from the verified online and offline checks.

Open · 418 synthetic references need human review. No independently approved curriculum items. Gradebook fingerprint protects cooperating writers only. Performance changes are mixed.

Next · Complete the remaining regression, public runner evidence and original B01–B24 acceptance record.

### P25 and P26 · Private backups

tests/phonics_backup.py passed offline. Learner and recording counts appear before private download and on inspection. A changed revision rejects a stale restore. Both JSON and segmented archives without the optional final record preserve the current school. Temporary child takes remain outside the vault. A dedicated lesson export still strips profiles and plans.

Next · Check the illustrated exam save race in B02, then P06 and P12. Compare local neural speech with the inventory and maintain separate qualified review status.

### P06, P12 and P26 · Reference replacement

All 418 references were regenerated locally and 14 guidance prompts added. See [signal measurements and review gaps](ARABIC-AUDIO-QUALITY-REPORT.md). No human approval, Saudi dialect or precise emphatic articulation is asserted. No older audio fallback.

Next · Connect the 14 coach phrases to offline listening, practice and feedback. Cancel speech during recordings and on navigation. Keep separate user controls and test real decoding.

### P07, P08, P12, P18 and P25 · Offline Noura

The same player handles Noura, local reference overrides, playback and recording exclusion. Narration and a short nonmusical reward effect have separate opt-in controls. A beak motion follows the speaking state and a lean indicates listening. Both respect reduced motion. The offline coach test verified captions, changing praise, replay interruption, mute and capture exclusion. The 20-game, five-state axe and teaching studio tests passed.

Next · B07 changed and partially erased marks, then P15 and P16 animated sukun assembly and contextual writing.

### P08, P15, P16 and P23 · Sukun workshop

Every island now has a comparison, guided building with silent tiles, optional writing, undo, replay and a complete spoken syllable or word. tests/sukun.py exercised 28 launch points and 88 distinct examples, including six illustrated words, the first vowel, the closed consonant, joining, error feedback, narrow offline view and axe. The original 20 games and lessons passed. The animation divides playback into three teaching phases. It does not align individual phonemes. The writing model offers free practice without recognition or handwriting grading.

Next · P22 verify both document writers on 784 combinations. Keep the complete coverage matrix and update the owner review files.

### P22, P23, P26 and P29 · Full print coverage and demonstration

The complete [print log](evidence/beta.4/print-matrix.txt) covers all 784 letter, worksheet and mode combinations in both formats. The local MP4 uses 639 captured browser frames and the exact 15 reference and cue files identified by observed playback events. Their starts are aligned to the recorded event times. It is a reconstructed soundtrack, with no student media. Decoding H.264 and AAC succeeded. The sukun test now waits for the actual workshop controls after a 20 ms assumption failed under load.

Next · Record the 418-control playback sweep, complete the native and local regression report, and attach review archives and checksums.

### P06, P24, P26, P29 · Playback and performance

The [offline run](evidence/beta.4/playback.txt) played every reference at normal speed. All 418 unique lesson button IDs, player IDs and blob digests matched. Navigation released all observed playback URLs. See [measurements and reproduction steps](PERFORMANCE.md). The updated [hosted checks](evidence/beta.4/hosted.txt) include the sukun workshop, new cues and old backups. Human sign-off remains zero. Native Word pagination and sustained device checks are still open.

Next · P16. After B02, add a contextual stroke example for a joined sukun pair to the existing workshop and test isolated, connected, non-joining, keyboard and reduced-motion cases before extending it across letters. Keep the freehand route available.

### P25, P26 · Offline completion and exit

The previous packaged run reached the final reward but reloaded with 19 games recorded on the last letter. The asynchronous test predicate returned too early. kids/phonics.js now marks pending saves, waits for the queue on exit and requests the browser's unsaved-changes warning. Teacher actions receive write errors. tests/phonics_games.py holds the workspace lock and verifies the dialog closes only after the final writing record commits.

Run `npm run package` then `python docs/evidence/beta.4/offline_games.py`. The [packaged run](evidence/beta.4/offline-games.txt) completed and restarted all twenty activities on every letter in a single offline profile. Each durable read and the final reload retained all 560 entries. Fixed ordering checks solvable routes. Random permutations, human input and physical power loss remain separate. A browser can ignore the unload warning.

Next · B02 prompt recovery, then P16 contextual stroke paths.

### P15, P16, P23, P26 · Position and joining

kids/arabic-paths.js and kids/tracing.js add 72 guides beyond the isolated alphabet. tests/tracing.py exercised all 22 dual joiners and six right joiners, plus eight word paths, undo, redo and credit boundaries. tests/sukun.py checked the marked first two letters of 88 examples through their workshop selectors, including the six words where the second letter continues to the third. The 360 px view passed reduced-motion, keyboard, freehand and sampled axe checks. Four Node phonics tests passed. See the [workshop capture](screens/phonics-joining.png).

These are authored practice paths. A qualified handwriting teacher needs to inspect direction, proportions, pen lifts and mark placement. There is no handwriting recognition. Next · P26. Exercise randomized decks and verify that an interrupted listening round cannot credit the next one.

### P06, P13, P20 and P26 · Randomized playback boundaries

Alongside the 560 fixed-order completions, tests/phonics_games.py now uses the natural shuffle on a 390 px offline profile. Each of 28 worlds passed the closed-syllable choice, all six vowel sorts and the listening comparison. Interrupting comparison at the playing event and delivering a late audio event never enabled the replacement round. The normal replay recorded one heard sound and only the three intended game IDs per world. These 84 checks do not exhaust every random permutation.

Next · Continue B03 spelling quality and final review of the integrated build. Retain the per-device and educator gates.

### P16, P25, P26 and P29 · Integrated review at 0fd929d2a8c1

The [offline web test](evidence/beta.4/offline-games.txt) retained all 28 × 20 results after reload. The [hosted run](evidence/beta.4/hosted.txt) also verified 84 shuffled completions, 72 positional forms and the 88 marked sukun examples. Firefox, WebKit and Edge passed selected offline checks. The [new demo](evidence/beta.4/demo.txt) uses 444 Chromium frames over 48.35 seconds and synthetic audio aligned with the 16 observed playback events. Encoded H.264 duration is 49.08 seconds. See the [joining screenshot](screens/phonics-joining.png) and [Windows build and hashes](V8-BETA4-REPORT.md#delivery-for-owner-review).

The recording and geometry gates still require qualified human review. After the B02/B10 roster work, start P21 in tests/phonics_teacher.py with an incoming teaching pack that conflicts with a locally replaced recording. Preserve both sources for explicit review and verify that private learner data stays out of the pack.
