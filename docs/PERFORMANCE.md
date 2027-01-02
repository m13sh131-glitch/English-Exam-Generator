# Browser performance comparison

Chromium 156.0.8078.79, Linux loopback, 5 alternating pairs. Commits `13c3bfef5304` and `0fd929d2a8c1`. Each sample uses a new browser context at 1440 × 960. Run `python tests/compare.py`. Values are medians [lower, upper quartile] in milliseconds unless indicated. Budgets are local investigation thresholds, not user-facing promises.

| Workload | beta.3 | beta.4 | Budget | Result |
|---|---|---|---|---|
| Library | 451.50 [430.70, 506.60] | 435.80 [400.50, 502.70] | 1200 | within |
| Offline reload | 111.10 [106.20, 112.10] | 117.70 [99.10, 119.60] | 900 | within |
| 20 bank filters | 9.20 [9.10, 10.20] | 10.30 [9.50, 10.70] | 350 | within |
| Generate 100 | 44.30 [35.00, 45.30] | 38.40 [36.80, 39.80] | 1500 | within |
| Designed PDF | 164.99 [159.10, 234.22] | 186.71 [172.80, 190.29] | 4000 | within |
| Editable DOCX | 35.83 [34.63, 36.42] | 27.94 [26.20, 28.35] | 2500 | within |
| Open game | 15.00 [14.40, 15.50] | 14.20 [14.10, 19.40] | 1000 | within |
| OMR sheet | 50.20 [48.10, 58.80] | 53.40 [45.30, 58.20] | 120 | within |
| Subresources (KiB) | 125.62 [125.62, 125.62] | 126.11 [126.11, 126.11] | 160 | within |
| Heap (MiB) | 2.70 [2.70, 2.70] | 2.70 [2.70, 2.70] | 8 | within |

Library and offline reload measure navigation load events. Offline reload follows service worker control. Encoded subresources and approximate JavaScript heap are sampled on the initial library. Filter and generation timings cover synchronous UI work. Export timings include a browser download of a 12-question designed paper. OMR measures full-size Grid 2 recognition without camera or decoding. Game opening includes the first board layout. Small differences can reflect scheduling, cache warmth, fonts or garbage collection.

## Review conditions

The table above is a repeat after local regression browsers and archive checks exited. The median designed PDF rose by 21.72 ms. Offline reload, filtering and full-grid recognition rose by 6.6, 1.1 and 3.2 ms. All isolated medians met the investigation thresholds. [Isolated samples](evidence/beta.4/performance.json).

The earlier [loaded samples](evidence/beta.4/performance-busy.json) overlapped regression tests and the offline game sweep. The OMR median was 126.2 ms for beta.4 and 173 ms for beta.3, both over 120 ms. Designed PDF hit 521.76 ms in beta.4 and 298.02 ms in beta.3. This warrants checking responsiveness on slower teacher hardware. Neither result establishes a cause. Measure page encoding time and the transfer to the scanner worker separately in subsequent tests.

## Services and large workspace

Run `python tests/compare_services.py` with Tesseract English data. The [service series](evidence/beta.4/performance-services.json) covers 60 simulated subscribers and 150 synthetic plans. It overlapped other local tests. The host and restore medians increased. All medians remained within the local budgets.

| Workload | beta.3 | beta.4 | Budget | Result |
|---|---|---|---|---|
| Host 60 seats | 1.32 [1.31, 1.56] | 2.38 [1.86, 2.69] | 100 | within |
| JSON bytes | 13980.00 [13980.00, 13980.00] | 13980.00 [13980.00, 13980.00] | — | size |
| English OCR | 340.19 [335.77, 412.07] | 315.58 [281.70, 319.25] | 2000 | within |
| Save 150 plans | 769.40 [556.50, 889.70] | 590.40 [463.10, 647.40] | 3000 | within |
| Restore 150 plans | 409.10 [331.70, 593.80] | 412.40 [306.20, 575.60] | 5000 | within |
| File bytes | 10524426.00 [10524426.00, 10524426.00] | 10524426.00 [10524426.00, 10524426.00] | — | size |

## Arabic Phonics World

The [animation probe](evidence/beta.4/animation.py) used the local server on port 8137. At widths 1366 and 390, the [headless Chromium sample](evidence/beta.4/animation.txt) reached the map in 1991 and 1387 ms. Each sample measured 90 frame intervals. Both had a median of 16.7 ms, with 95th percentiles of 16.7 and 16.8 ms and one interval above 50 ms per width. Approximate heap was 9.8 MB. Encoded subresources reached 3,447,380 bytes.

The earlier [normal-speed sweep](evidence/beta.4/playback.txt) ran with the same 418 lesson reference files. Median click to playing event took 17.7 ms and the 95th percentile took 103.7 ms. Navigation released every observed playback URL. Repeat with `python -u docs/evidence/beta.4/playback.py`. The [packaged run](evidence/beta.4/offline-games.txt) repeated 560 games under the new save indicator. These samples do not measure physical speaker latency, battery use or sustained GPU load.
