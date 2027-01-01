# Browser performance comparison

Chromium 156.0.8078.79, Linux loopback, 5 alternating pairs. Commits `13c3bfef5304` and `bafe7d86d86e`. Each sample uses a new browser context at 1440 × 960. Run `python tests/compare.py`. Values are medians [lower, upper quartile] in milliseconds unless indicated. Budgets are local investigation thresholds, not user-facing promises.

| Workload | beta.3 | beta.4 | Budget | Result |
|---|---|---|---|---|
| Library | 484.00 [469.20, 609.70] | 508.90 [495.90, 515.60] | 1200 | within |
| Offline reload | 138.80 [136.60, 181.70] | 135.40 [130.20, 140.00] | 900 | within |
| 20 bank filters | 12.00 [10.70, 21.70] | 12.10 [12.00, 15.10] | 350 | within |
| Generate 100 | 44.60 [42.60, 50.00] | 47.20 [42.80, 53.80] | 1500 | within |
| Designed PDF | 196.61 [165.93, 312.81] | 223.11 [206.76, 259.36] | 4000 | within |
| Editable DOCX | 51.25 [47.62, 58.14] | 35.26 [32.06, 36.31] | 2500 | within |
| Open game | 17.60 [17.50, 19.80] | 26.30 [26.10, 26.60] | 1000 | within |
| OMR sheet | 76.60 [68.20, 81.80] | 64.10 [63.00, 69.20] | 120 | within |
| Subresources (KiB) | 125.62 [125.62, 125.62] | 126.11 [126.11, 126.11] | 160 | within |
| Heap (MiB) | 2.70 [2.70, 2.70] | 2.70 [2.70, 2.70] | 8 | within |

Library and offline reload measure navigation load events. Offline reload follows service worker control. Encoded subresources and approximate JavaScript heap are sampled on the initial library. Filter and generation timings cover synchronous UI work. Export timings include a browser download of a 12-question designed paper. OMR measures full-size Grid 2 recognition without camera or decoding. Game opening includes the first board layout. Small differences can reflect scheduling, cache warmth, fonts or garbage collection.

## Services and large workspace

Run `python tests/compare_services.py` with Tesseract English data. The local host sample measures 60 simulated subscribers. The backup uses 150 synthetic plans. Medians and inclusive quartiles are reported in ms unless the row says bytes. The raw [browser](evidence/beta.4/performance.json) and [service](evidence/beta.4/performance-services.json) samples preserve both revisions. Tooling and the audit ran during part of the service series, so compare small differences cautiously.

| Workload | beta.3 | beta.4 | Budget | Result |
|---|---|---|---|---|
| Host 60 seats | 1.94 [1.17, 3.20] | 1.06 [1.03, 1.14] | 100 | within |
| JSON bytes | 13980.00 [13980.00, 13980.00] | 13980.00 [13980.00, 13980.00] | — | size |
| English OCR | 381.67 [314.36, 419.11] | 372.98 [326.25, 485.60] | 2000 | within |
| Save 150 plans | 755.50 [531.20, 782.80] | 580.70 [556.70, 639.50] | 3000 | within |
| Restore 150 plans | 324.30 [298.70, 337.90] | 357.40 [336.00, 447.10] | 5000 | within |
| File bytes | 10524426.00 [10524426.00, 10524426.00] | 10524426.00 [10524426.00, 10524426.00] | — | size |

The library and generation medians increased 24.9 and 2.6 ms. The designed visual PDF increased 26.5 ms and game opening increased 8.7 ms. Median OMR and Word times fell 12.5 and 15.99 ms. Filtering was near parity and the cold library heap estimate was unchanged. Grade indexing and reuse of normalized tokens avoid repeating work, but these measurements cannot isolate their effect. All medians met the local thresholds. The slower cases remain optimization targets. Profile first-open module parsing, layout and image encoding separately before changing caches. Preserve the validation, revision and accessibility checks.

## Phonics

[Script](evidence/beta.4/animation.py) · [Output](evidence/beta.4/animation.txt). Chromium 156 on Linux, two disposable contexts with motion enabled. The map appeared in 1467 ms at 1366 × 960 and 1345 ms at 390 × 844. After selecting the door, both samples had 90 frame intervals with 16.7 ms median, 16.8 ms p95 and zero intervals above 50 ms. Approximate JS heap was 7.44 MB and encoded subresources were 2,281,628 bytes per sample. The service worker also caches the allowlist. Frame callbacks do not measure presentation quality on real phones, energy use, GPU load or long-session memory growth.
