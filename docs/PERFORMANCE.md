# Browser performance comparison

Chromium 156.0.8078.79, Linux loopback, 5 alternating pairs. Commits `49b1c1f18105` and `4f9d0b4762a3`. Each sample uses a new browser context at 1440 × 960. Run `python tests/compare.py`. Values are medians [lower, upper quartile] in milliseconds unless indicated. Budgets are local investigation thresholds, not user-facing promises.

| Workload | beta.2 | beta.3 | Budget | Result |
|---|---|---|---|---|
| Library | 715.90 [582.40, 789.50] | 730.70 [669.00, 752.60] | 1200 | within |
| Offline reload | 259.70 [253.50, 310.70] | 217.10 [215.30, 281.70] | 900 | within |
| 20 bank filters | 39.70 [37.80, 40.40] | 18.30 [16.20, 18.90] | 350 | within |
| Generate 100 | 46.40 [45.80, 66.70] | 75.90 [70.10, 89.00] | 1500 | within |
| Designed PDF | 257.30 [227.06, 309.22] | 339.90 [300.06, 357.19] | 4000 | within |
| Editable DOCX | 59.90 [57.59, 61.68] | 58.50 [51.08, 59.00] | 2500 | within |
| Open game | 34.50 [27.90, 36.10] | 24.40 [23.80, 26.70] | 1000 | within |
| OMR sheet | 146.90 [142.60, 168.00] | 87.40 [75.90, 89.10] | 120 | within |
| Subresources (KiB) | 112.39 [112.39, 112.39] | 125.62 [125.62, 125.62] | 160 | within |
| Heap (MiB) | 2.69 [2.69, 2.69] | 2.70 [2.70, 2.70] | 8 | within |

Library and offline reload measure navigation load events. Offline reload follows service worker control. Encoded subresources and approximate JavaScript heap are sampled on the initial library. Filter and generation timings cover synchronous UI work. Export timings include a browser download of a 12-question designed paper. OMR measures full-size Grid 2 recognition without camera or decoding. Game opening includes the first board layout. Small differences can reflect scheduling, cache warmth, fonts or garbage collection.

## Interpreting the measurements

The initial comparison on 670d11e measured median full-size OMR at 249.4 ms. It exceeded the original 120 ms investigation threshold. After reducing the marker detection grid, the next paired run measured 87.4 ms versus 146.9 ms on beta.2. The original ID and mark samples are still full size. The two independent runs had different host load. Use the within-run comparison in the table.

The library has an additional 13.23 KiB of encoded resources in this comparison. The new larger tab icon accounts for most of the change. No question bank, demonstration dataset, OCR engine or speech model is needed to display the first shelf. The beta.2 historical 590.6 ms figure used a different server with service workers blocked. The paired load times overlap. There is no evidence of a reliable cold-load gain. Filtering is faster after building a normalized per-grade index. The 100-question validation and the PDF Unicode layer add work, with both medians higher than the paired baseline.
