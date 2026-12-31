# V8 beta implementation log

## 1 · Baseline and data layer

The public repository's default branch and local origin/main were e63f151, the merge of #1 (V7). No open PRs at inspection. The GitHub API reported Pages built from main at / with HTTPS enforcement and one published release v5.1.0-beta.1. The V7 push workflow checked only Python. The other workflow is a manual Windows installer. This branch does not deploy.

Linux, Node 24.22.3, system Chromium 156.0.8078.79. Before modifications, npm test passed 12/12, integration passed with PDF.js font and legacy warnings, Python CLI passed the workflow assertions, npm run desktop staged resources and npm run e2e passed. No native build. Both npm audit commands returned zero known advisories. Seven cold browser contexts, service worker blocked on loopback, gave median loadEventEnd 359.2 ms, 3,464,931 bytes of subresources and reported heap 10,761,716 bytes. Timings and browser heap estimates vary. Reproduce with tests/perf.py.

Counted 8,090 items (6,048 legacy plus 2,042 illustrated assignments), 1,166 decoded illustrations, 100 completed activity configurations in 15 named modes across ten worlds and four creator formats. Modes share components and the activities reuse content. The legacy bank, paper editor, quiz, family progress, game creator, task exchange, voice recorder, answer sheets and local exports are retained. See VERIFY.md for historical coverage.

Audit findings include duplicate download helpers, eager bank and SVG loading, a monolithic controller, case-sensitive distractor selection, manual corner dependence and no machine-checked sheet ID. Existing manual print pages count questions regardless of height. Local storage errors can be silent, classroom files do not authenticate submitters and Electron denies all media. The iEN portal does not verify book editions. Original exam, game and classroom stores keep their keys. V8 records use transactional IndexedDB writes with integrity checks and a previous revision. Hashes detect accidental damage only.


## 2 · Source, quality and paper design

Added limited DOCX and PDF extraction, chapter and page selection, Markdown, local Tesseract via explicit loopback mode, passage-linked rule drafts, editable metadata, advice, quotas, four seeded permutations and a measured paper designer. The browser print and HTML paths carry custom layout. Legacy download formats retain their own layouts. 15 Node tests and integration passed. Chromium read real synthetic DOCX including a table, selected PDF pages, Markdown and a PNG via English Tesseract, edited and recovered a paper, and rendered the exported Letter HTML into nonempty PDF pages. The property test verifies keys for sizes 1–100. Arabic OCR data is absent locally.
