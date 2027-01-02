# Installation and verification

## Browser and PWA

1. Use Node 24 in the project root and run `npm start`. The server accepts loopback requests at `http://127.0.0.1:8137/`. Stop it with Ctrl+C. Plain HTTP outside loopback usually disables service workers, secure random identifiers and microphone access.
2. For an existing GitHub Pages installation, an owner-approved revision can be served from the repository root under the existing project subpath. Keep folders, relative paths, notices and the filenames intact. The web build needs no Node modules. Do not upload build outputs, local data or credentials. Check the repository's Pages settings before any rollout. This beta does not change Pages settings.
3. Load the root once with connectivity. The desktop teacher header displays **Offline ready** after worker readiness. Reload offline to verify installation. The worker also caches `?student`, `?kids`, and `generator.html`. The first download includes the art library, question bank and PDF reader. Browser storage can be evicted. Keep private backups outside the app.
4. In Chrome or Edge use **Install app** from the browser menu. On iPhone or iPad, open the HTTPS site in Safari, use **Share → Add to Home Screen**, then open the installed app while connected and repeat the offline check there. On Android use Chrome's install or home-screen menu. Installation UI and storage sharing vary by browser. The student route selects the student manifest. If the main app opens instead, choose Student. Keep a bookmark for the exact route.
5. To update, close all app tabs and reopen online. A waiting service worker activates after old clients close. Clear storage only after exporting data. Different origins, desktop installs and profiles have separate stores.

## Review archives and upgrades

For the static web ZIP, extract all files to an empty directory, run `python -m http.server 8137 --bind 127.0.0.1` there and open http://127.0.0.1:8137/. The archive has no Node services. Serve it from a dedicated folder with no private material. The desktop-source ZIP contains an unpackaged Electron project. Extract it separately and follow the install and build steps below starting at the desktop-stage dependency installation. The full repository is required for the optional Node services, development tests and PowerPoint script.

Keep the same profile and origin for the existing exams, activities, games and family progress. Back up before upgrading. Save edits in all tabs before selecting Update ready, or close all old tabs. If a tab has stale files, reconnect, close other copies and reload. Back up local records before clearing site data. Reprint V7 blank answer sheets. V7 cannot play the new recall format. Keep teacher files off learner devices.

## Reproduce the checks

Use a clean checkout of the review commit. The web app has no bundling step. Development inputs are pinned in package-lock.json. Node 24 and Python 3.12 were used for verification.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run assets
npm run catalog
git diff --exit-code -- assets docs/ACTIVITIES.md docs/CONTENT.md
npm test
npm run integration
npm run package
python exam_generator.py
python -m pip install -r tests/requirements.txt
npm start
```

In a second shell run `npm run e2e` with Chromium available on PATH. Set CHROMIUM to a specific executable path or use `python -m playwright install chromium` when a browser is missing. Set CAPTURE=1 to refresh actual screenshots. Use a private test environment. The harness creates a fresh browser profile, grants a synthetic audio device to the test and runs fixture data. It does not use your microphone. Generated exam.txt, answer_key.txt and test-results.xlsx are ignored. Run `npm audit` in the root and separately in desktop when network access is available.

For V8 checks stop the ordinary server and run `node server.mjs --live 127.0.0.1 --ocr`. In a second terminal run the following.

```sh
python tests/studio.py
python tests/offline.py
python tests/archive.py
python tests/live.py
NO_WS=1 python tests/live.py
python tests/perf.py
python tests/recovery.py
python tests/restore_guard.py
python tests/writers.py
python tests/renderer_recovery.py
CRASH_BROWSER=1 python tests/renderer_recovery.py
python tests/browser_zoom.py
WITH_LIVE=1 python tests/mixed.py
python tests/reconcile.py
python tests/educator.py
python tests/phonics_backup.py
python tests/phonics_coach.py
python tests/sukun.py
python tests/phonics.py
python tests/phonics_games.py
python tests/phonics_teacher.py
python tests/phonics_print.py
python tests/phonics_accessibility.py
node docs/evidence/beta.4/tls.mjs
python tests/assessment.py
python tests/multipage.py
python tests/groups.py
python tests/written.py
python tests/sheets.py
python tests/tracing.py
python tests/accessibility.py
python tests/portability.py
```

After packaging, run `python tests/upgrade.py` from a checkout with V7 commit `e63f151` in local history. It serves V7 and the current web ZIP on the same temporary loopback origin, generates synthetic records and checks an offline backup round trip. It does not use a personal browser profile. This additional check is separate from the shallow PR checkout.

Use `WITH_OCR=1 python tests/studio.py` with Tesseract and English data for image and mixed scanned-PDF tests. On PowerShell set `$env:WITH_OCR='1'` before starting Python. The model-unavailable test expects no active model endpoint. The performance script measures seven clean contexts with service workers blocked. See [results](PERFORMANCE.md).

For OCR alone install Tesseract via the operating system with eng and optionally ara language data. Verify with `tesseract --list-langs`, run `npm run ocr` and choose an image or selected PDF pages in Source Lab. Select the installed language before opening a document. PDF OCR is off by default. After confirmation, the app sends each rendered page image to the local executable. Short page ranges are easier to verify. See [local AI](LOCAL-AI.md) and [classroom hosting](CLASSROOM.md).

For bilingual OCR run `python tests/bilingual.py` with English and Arabic language files. For local speech, follow the [speech setup](GUIDE.md#local-speech-practice), add `--speech` to the loopback command and run `python tests/speech.py`. The synthetic voice fixture requires FFmpeg Flite. No engine or large language model is downloaded by the app.

With full Git history run `python tests/compare.py` and `python tests/compare_services.py` to compare the current commit to beta.3. The former regenerates the browser comparison table. Use a clean checkout to avoid overwriting review notes. The latter needs English Tesseract. Use `npm run bench:omr` for the synthetic scanner study and `npm run audit:bank` to regenerate the item review queue.

## Unsigned Windows x64 installer

Prefer local builds to avoid consuming hosted minutes. On a clean Windows machine with Node 24, run from the repository root in PowerShell.

```powershell
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run desktop
Set-Location desktop-stage
npm ci --no-audit --no-fund
$env:CSC_IDENTITY_AUTO_DISCOVERY = 'false'
npm run win
```

The installer is written to `desktop-stage/dist/English-Teacher-Hub-Setup-8.0.0-beta.4.exe`. Build tools need access to npm and Electron/NSIS distribution files. No publishing step is enabled. The manual Build Windows Desktop workflow uses the same staging script and uploads a short-lived artifact. Run it only when free allowance and owner approval are confirmed. See [the beta.4 report](V8-BETA4-REPORT.md) for the hosted verification and separate local build.

The installer has no signing certificate. Windows SmartScreen or organizational policy can warn or block it. Verify the source and build locally in an isolated profile. Do not disable organizational protections. Check installation, offline cold start, printing, local PDF extraction and an upgrade using a copy of prior data before distribution. Test the native permission prompt. Use a trusted browser if capture is unavailable.

For Linux or macOS, use the same staging and install steps on the corresponding host and run `npm run linux` or `npm run mac` inside desktop-stage. These target AppImage and an unsigned Mac ZIP. Native toolchains, Gatekeeper and distribution downloads can affect builds. There is no store submission or notarization. The lockfiles pin npm dependencies. Platform packaging tools and timestamps may prevent byte-for-byte identical installers.

### Beta.4 native checks and Linux cross-build

After a Windows build, return to the repository root and run `npm run verify:windows`. This checks the unpacked x64 executable, app version, packaged scripts and offline files against source, catches an incomplete NSIS intermediate and writes a SHA-256 file next to Setup. A checksum does not authenticate the publisher.

On Linux with Node 24, run `npm ci --ignore-scripts`, `npm run desktop`, `npm ci --prefix desktop-stage --ignore-scripts` and `npm run cross:windows` from the root. Give npm and the builder writable caches. The cross-build uses the pinned electron-builder 26.18.0 NSIS reader to extract the uninstaller instead of executing it through Wine. Its process-local adapter checks the builder version and expected path. Recheck this code on any builder upgrade. The native Windows build uses the stock builder. Both keep publishing and signing disabled.

Try a second launch, Ctrl+P in Designer, a cancelled download and a local export in an isolated Windows profile. The existing window should regain focus. The File menu also opens Downloads. Keep the app sandbox enabled. Test installation, profile retention and removal on a real Windows host before distribution.

## Additional beta.4 review checks

With the regular test dependencies, run `npm run package` then `python docs/evidence/beta.4/offline_games.py`. The latter serves only the extracted ZIP on loopback, shuts down the origin and verifies the final 560 game records after reload. With the Hub server on port 8137 run `python docs/evidence/beta.4/long_paper.py` to rebuild the 100-item PDF and DOCX proof. Run `python docs/evidence/beta.4/playback.py` to play each reference in the headless offline player at normal speed. None of these checks provides educator approval.
