# Architecture and zero-cost report

## V8 decisions

The app remains a static ES module graph without a bundler or mandatory backend. teacher/start.js renders a generated library subset, search, status and navigation. First tool use loads app.js, the original bank, art and controller. Lazy routes import the designer, planner, deck, resources, live controls and model UI on demand. An AbortController scopes delayed view loading, media listeners and scanner cleanup. The first offline installation still downloads the complete allowlist. V8 removes stale caches only for the same scope.

| Module | Contract and reason |
|---|---|
| teacher/source.js and scripts/ocr.mjs | Selection and extraction stay separate from question generation. Word extraction uses browser DecompressionStream and a fixed XML part. Opt-in Tesseract avoids browser language downloads. |
| teacher/quality.js and design.js | JSDoc item shape, runtime review, heuristic advice, explicit quotas, deterministic position permutations, measured DOM pagination and HTML print output. Unstyled exams retain V7 renderers. |
| teacher/omr.js and scan-worker.js | Shared geometry for generation and registration. Original four-choice, Grid 2 and paged Grid 3 forms share registration. Typed arrays, local luminance, connected components, projected bit checks and row densities run off the UI thread where available. |
| teacher/insights.js and backup.js | Frozen class results stay under the V7 key. Group comparisons and revision are derived on demand. File replacement validates IDs and answers before a single storage write. |
| shared/vault.js | A schema-8 envelope carries data and SHA-256. IndexedDB stores current and previous revisions per record. Each replacement is a single transaction. Gradebook, exam and game writes compare the previous local storage value. IndexedDB deletions follow pending saves in the same tab. Workspace recovery spans two browser storage APIs. |
| teacher/planner.js, deck.js and resources.js | Weekly lessons, editable slides and versioned manifests. Legacy packages are wrapped on import. HTML playback shares the same player. Python conversion runs independently. |
| live/host.mjs, live/student.js and teacher/live.js | Two HTTP listeners separate host controls and student actions. A controller key scopes teacher actions. Student subscriptions use read-only WebSockets and fall back to long polling. The optional host needs ws and qrcode-generator. |
| teacher/ai.js and scripts/inference.mjs | A fixed-origin Node adapter avoids arbitrary URLs, renderer privileges and CORS exceptions. Tasks require explicit input. Model text cannot execute actions. |
| scripts/desktop.mjs and scripts/package.py | Stage allowlisted files, check offline inventory and write reproducible ZIPs with relative paths and license files. |

## Beta.3 data paths

- **shared/vault.js** serializes revision checks with IndexedDB updates. A per-editor revision guards stale changes. **shared/archive.js** writes small compatible JSON files or a version 9 manifest followed by hashed segments. Restore journals legacy writes and blocks conflicting recovery. Keep old storage keys and app identity stable.
- **shared/assessment.js** computes weights and partial credit. **shared/written.js** validates a separate teacher-marked item shape. Its keys and class codes stay on the teacher side. **teacher/groups.js** derives longitudinal evidence from matching activity groups without changing mobile response files.
- **teacher/design.js** measures pages. **teacher/sheets.js** handles object bounds, stacking and extra sheets. **teacher/folio.js** adds a word layer to the visual PDF. **teacher/exports.js** serializes editable Word content in reading order.
- **scripts/speech.mjs**, **scripts/ocr.mjs** and **scripts/inference.mjs** are optional teacher-host services. They share no student endpoint. **kids/tracing.js** measures path coverage locally. No platform-specific SDK is required by shared scoring, package validation or game logic.

See [extension contracts and data flow](EXTENSIONS.md) for contribution boundaries. Browser DOM, device storage and media remain adapter work for future platforms. No native Apple project is included.

## Beta.2 additions

- **teacher/folio.js** takes a snapshot of the measured pages for each paper or key. The visual PDF embeds one raster image per page. Native DOCX paragraphs, tables and pictures preserve the measured groupings. Print relies on the browser. The formats have different accessibility and reflow behavior.
- **teacher/camera.js** releases tracks on capture, interruption and navigation. The scanner checks a sheet against the selected activity before accepting rows. An external paper stores its option count and key separately from regular four-choice digital tasks.
- **teacher/workspace.js** validates the nine current records and obtains a pre-restore copy. The IndexedDB transaction checks the baseline and coordinates the legacy writes. A reported failure triggers compensating writes. A process crash between stores can leave partial results.
- **teacher/arabic.js** maps interface labels on demand. Task options, editable material and printed questions are excluded. The separate live student port serves its own labels. Machine-readable option values and API phases stay stable.
- **desktop/main.cjs**, **native.cjs** and **preload.cjs** handle single-instance focus, local export dialogs and print requests. The renderer stays sandboxed. The Linux cross-build pins its NSIS adapter to the installed builder version. **scripts/windows.mjs** verifies the unpacked architecture, archive contents and installer checksum.

## Inherited browser modules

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

The app intentionally retains parts of the V6 controller. All distributed JavaScript is local. PDF.js is imported when reading PDF text. The full SVG dictionary loads with the controller. Search renders 16 thumbnails at a time. The service worker preloads the PDF reader and allowlisted resources and never caches a learner's files. Increment the cache revision when changing deployed resources. The previous worker may control already-open tabs until they close.

## State and practice

A standard choice exam item holds a prompt, exactly four options, the exact correct option and an optional image. The image carries a local library ID or bounded JPEG, height and alternative text. Editing an option retains its selected key position. Task creation copies only the prompt, options and picture. Responses contain the activity ID, assigned code and answer indices. Regrade against the original frozen questions. Keep private backups of activities before replacing devices.

Legacy teacher packages use format eth/7 and one of exam, worksheet or game. Title, grade, author, license, script, items and bundled attribution travel together. Game packages add objective, mode and difficulty. The student exchange keeps task6 and response6. A worksheet is an editable assessment set using the same print engine. A slide deck runs in the browser.

Kids Zone stores only settings and per-activity aggregates. Age preference controls ordering. Levels sample up to three, four or five rounds and normally two, three or four options. Pair layouts increase in size instead. The rule-based coach draws on the skill and current expected answer. Hints or mistakes mark a round as assisted. Eventually reaching the solution advances the game. The star scale is one for completion, two from 60% unaided and three for all unaided. Two stars unlock the next level. A perfect run raises suggested difficulty and below 60% lowers it, within levels 1–3. The parent report uses cumulative unaided rounds divided by completed rounds, with an 80% strength threshold. Matching boards count as single rounds. Keyboard tracing, assistance outside the app and shared profiles affect these numbers. No diagnostic interpretation is supported.

## Cost and privacy boundary

| Feature | Free execution | Limit |
|---|---|---|
| Lessons and games | Local JavaScript, SVG, Canvas, Web Audio | CPU, memory and installed fonts |
| Drafts and recommendations | Gap-fill extraction and explicit rules | Optional loopback inference, teacher review required |
| Speech and replay | Device voices flagged local, optional MediaRecorder | Browser permissions and installed language packs |
| Sharing | User-selected files and downloads | Optional local live rounds, no hosted backup |
| Browser installation | Local Node server or existing static Pages site | Connectivity on first load and updates, storage eviction |
| Packaging | Local open-source build tools, manual optional workflow | Downloads, hardware, normal free-tier limits |

No payment method, cloud key, subscription, inference call, telemetry SDK, advertising, store registration or signing service is required. V6's optional paid draft proxy was removed. No third-party requests occur during the tested learning flows. Opening external teacher resource links, downloading development packages and visiting a static host use the network. Hosting providers can log ordinary web requests. Device, data and electricity costs are outside the application. Do not enable paid hosting, exceed free-tier quotas or run hosted builds without checking the available free allowance.

## Future native adapter boundaries

| Concern | Current seam | Required before a native port |
|---|---|---|
| Education | engine.js, shared/assessment.js, shared/progress.js and shared/written.js | Keep deterministic scoring and written-paper contracts. Share fixtures across clients |
| User interface | teacher, student and kids views | Separate DOM bindings from round state. Support bidirectional labels, text scaling and safe areas |
| Persistence | shared/vault.js, shared/storage.js | Map revision checks, protected files, migrations and recovery to platform storage. Test old archives first |
| Camera | teacher/camera.js and teacher/omr.js | Pass oriented pixel buffers and explicit permission state. Test interruption and rotation |
| Audio | shared/voice.js and shared/transcript.js | Expose voice availability, recording lifecycle, consent and interruption. Keep a manual path |
| File and print | shared/storage.js, teacher/folio.js, desktop/native.cjs | Replace browser downloads and page measurement with native document pickers, print preview and font checks |
| Networking | live/student.js, live/host.mjs | Preserve scoped tokens and deadline rules. Test suspension, reconnect, local-network consent and transport restrictions |

These are engineering boundaries and proposed checks. Some browser-specific calls remain in business modules. No native Apple build was started. Future compatibility trials should include iPhone XS Max on iOS 17.0, iPad Air 13-inch M3 and iPhone 18 Pro Max when available. There is no compatibility claim for those devices.
