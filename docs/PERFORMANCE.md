# Browser performance comparison

Chromium 156.0.8078.79, Linux loopback, 5 alternating pairs. Commits `49b1c1f18105` and `670d11e94939`. Each sample uses a new browser context at 1440 × 960. Run `python tests/compare.py`. Values are medians [lower, upper quartile] in milliseconds unless indicated. Budgets are local investigation thresholds, not user-facing promises.

| Workload | beta.2 | beta.3 | Budget | Result |
|---|---|---|---|---|
| Library | 1022.60 [905.50, 1061.80] | 668.60 [641.20, 738.60] | 1200 | within |
| Offline reload | 252.10 [249.70, 431.20] | 267.60 [226.50, 278.00] | 900 | within |
| 20 bank filters | 48.90 [45.70, 50.50] | 28.70 [21.70, 31.10] | 350 | within |
| Generate 100 | 71.70 [63.30, 73.50] | 112.30 [106.00, 152.40] | 1500 | within |
| Designed PDF | 360.03 [351.49, 379.86] | 407.95 [321.46, 456.36] | 4000 | within |
| Editable DOCX | 70.59 [67.10, 86.15] | 86.59 [64.72, 86.91] | 2500 | within |
| Open game | 41.90 [41.40, 49.00] | 31.30 [30.60, 41.30] | 1000 | within |
| OMR sheet | 190.60 [170.20, 233.20] | 249.40 [205.60, 286.40] | 120 | investigate |
| Subresources (KiB) | 112.39 [112.39, 112.39] | 125.28 [125.28, 125.28] | 160 | within |
| Heap (MiB) | 2.69 [2.69, 2.69] | 2.70 [2.70, 2.70] | 8 | within |

Library and offline reload measure navigation load events. Offline reload follows service worker control. Encoded subresources and approximate JavaScript heap are sampled on the initial library. Filter and generation timings cover synchronous UI work. Export timings include a browser download of a 12-question designed paper. OMR measures full-size Grid 2 recognition without camera or decoding. Game opening includes the first board layout. Small differences can reflect scheduling, cache warmth, fonts or garbage collection.
