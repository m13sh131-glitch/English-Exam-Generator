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
