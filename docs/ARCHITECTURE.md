# Architecture and zero-cost report

## Browser modules

| Area | Responsibilities |
|---|---|
| index.html, app.js, style.css | Static entry, navigation, V6 controller, teacher state, scanner, grading and spreadsheet ZIP |
| teacher/shell.js, shell.css | Responsive grade library, grouped navigation and theme |
| teacher/lesson.js, pictures.js, exports.js | Field editing and review, slide deck, safe local crop, raster conversion, DOCX |
| student/task.js | Task projection without answer fields, structural checks and image decode |
| shared/content.js, media.js, scenes.js | Grade vocabulary sets, questions, library references, original diagrams |
| engine.js, pdf.js | Option and key validation, sampling, page layout, image streams |
| shared/packages.js, storage.js, voice.js | Portable file checks, local storage and downloads, recording lifecycle |
| kids/activities.js, engine.js, tracing.js | Bilingual curriculum, reusable round components, geometry |
| kids/zone.js, tutor.js, progress.js, play.css | Map, language and motion, practice rules, family reports |
| student-sw.js, manifests | Versioned static cache with relative paths, offline entry points |
| scripts, desktop | Regeneration, review inventories, staging, native wrappers |

The app intentionally retains parts of the V6 controller. All distributed JavaScript is local. PDF.js is imported when reading PDF text. The initial web payload includes the SVG dictionary so the library works offline without thousands of requests. Search renders 16 thumbnails at a time. The service worker preloads the PDF reader and allowlisted resources and never caches a learner's files. Increment the cache revision when changing deployed resources. The previous worker may control already-open tabs until they close.

## State and practice

An exam item holds a prompt, exactly four options, the exact correct option and an optional image. The image carries a local library ID or bounded JPEG, height and alternative text. Editing an option retains its selected key position. Task creation copies only the prompt, options and picture. Responses contain the activity ID, assigned code and answer indices. Regrade against the original frozen questions. Keep private backups of activities before replacing devices.

Teacher packages use format eth/7 and one of exam, worksheet or game. Title, grade, author, license, script, items and bundled attribution travel together. Game packages add objective, mode and difficulty. The student exchange keeps task6 and response6. A worksheet is an editable assessment set using the same print engine. A slide deck runs in the browser.

Kids Zone stores only settings and per-activity aggregates. Age preference controls ordering. Levels sample up to three, four or five rounds and normally two, three or four options. Pair layouts increase in size instead. The rule-based coach draws on the skill and current expected answer. Hints or mistakes mark a round as assisted. Eventually reaching the solution advances the game. The star scale is one for completion, two from 60% unaided and three for all unaided. Two stars unlock the next level. A perfect run raises suggested difficulty and below 60% lowers it, within levels 1–3. The parent report uses cumulative unaided rounds divided by completed rounds, with an 80% strength threshold. Matching boards count as single rounds. Keyboard tracing, assistance outside the app and shared profiles affect these numbers. No diagnostic interpretation is supported.

## Cost and privacy boundary

| Feature | Free execution | Limit |
|---|---|---|
| Lessons and games | Local JavaScript, SVG, Canvas, Web Audio | CPU, memory and installed fonts |
| Drafts and recommendations | Gap-fill extraction and explicit rules | No model inference, teacher review required |
| Speech and replay | Device voices flagged local, optional MediaRecorder | Browser permissions and installed language packs |
| Sharing | User-selected files and downloads | No server backup or synchronization |
| Browser installation | Local Node server or existing static Pages site | Connectivity on first load and updates, storage eviction |
| Packaging | Local open-source build tools, manual optional workflow | Downloads, hardware, normal free-tier limits |

No payment method, cloud key, subscription, inference call, telemetry SDK, advertising, store registration or signing service is required. V6's optional paid draft proxy was removed. No third-party requests occur during the tested learning flows. Opening external teacher resource links, downloading development packages and visiting a static host use the network. Hosting providers can log ordinary web requests. Device, data and electricity costs are outside the application. Do not enable paid hosting, exceed free-tier quotas or run hosted builds without checking the available free allowance.
