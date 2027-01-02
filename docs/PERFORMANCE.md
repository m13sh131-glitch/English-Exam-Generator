# Browser performance comparison

Chromium 156.0.8078.79, Linux loopback, 5 alternating pairs. Commits `13c3bfef5304` and `a9866b31f59b`. Each sample uses a new browser context at 1440 × 960. Run `python tests/compare.py`. Values are medians [lower, upper quartile] in milliseconds unless indicated. Budgets are local investigation thresholds, not user-facing promises.

| Workload | beta.3 | beta.4 | Budget | Result |
|---|---|---|---|---|
| Library | 603.10 [535.80, 734.50] | 581.70 [575.90, 603.50] | 1200 | within |
| Offline reload | 146.40 [138.80, 149.80] | 130.50 [119.70, 132.00] | 900 | within |
| 20 bank filters | 10.80 [10.50, 12.10] | 12.30 [11.10, 12.50] | 350 | within |
| Generate 100 | 42.60 [42.60, 43.00] | 35.30 [34.40, 39.40] | 1500 | within |
| Designed PDF | 165.96 [161.84, 233.26] | 233.75 [177.97, 239.53] | 4000 | within |
| Editable DOCX | 41.89 [39.22, 48.31] | 29.14 [23.55, 30.48] | 2500 | within |
| Open game | 19.90 [18.90, 24.60] | 16.70 [14.80, 17.00] | 1000 | within |
| OMR sheet | 72.50 [53.00, 72.90] | 66.20 [58.50, 70.90] | 120 | within |
| Subresources (KiB) | 125.62 [125.62, 125.62] | 126.11 [126.11, 126.11] | 160 | within |
| Heap (MiB) | 2.70 [2.70, 2.70] | 2.70 [2.70, 2.70] | 8 | within |

Library and offline reload measure navigation load events. Offline reload follows service worker control. Encoded subresources and approximate JavaScript heap are sampled on the initial library. Filter and generation timings cover synchronous UI work. Export timings include a browser download of a 12-question designed paper. OMR measures full-size Grid 2 recognition without camera or decoding. Game opening includes the first board layout. Small differences can reflect scheduling, cache warmth, fonts or garbage collection.

## Services and large workspace

Run `python tests/compare_services.py` with Tesseract English data. The local host sample measures 60 simulated subscribers. The backup uses 150 synthetic plans. Medians and inclusive quartiles are reported in ms unless the row says bytes. The raw [browser](evidence/beta.4/performance.json) and [service](evidence/beta.4/performance-services.json) samples preserve both revisions. A separate offline playback sweep overlapped browser and service measurements, so compare small differences cautiously.

| Workload | beta.3 | beta.4 | Budget | Result |
|---|---|---|---|---|
| Host 60 seats | 1.54 [1.13, 1.68] | 0.97 [0.86, 1.17] | 100 | within |
| JSON bytes | 13980.00 [13980.00, 13980.00] | 13980.00 [13980.00, 13980.00] | — | size |
| English OCR | 259.26 [250.16, 277.97] | 249.61 [242.51, 264.54] | 2000 | within |
| Save 150 plans | 538.70 [517.30, 609.10] | 461.10 [422.80, 528.80] | 3000 | within |
| Restore 150 plans | 302.70 [284.60, 316.80] | 324.80 [259.50, 341.50] | 5000 | within |
| File bytes | 10524426.00 [10524426.00, 10524426.00] | 10524426.00 [10524426.00, 10524426.00] | — | size |

Every timed workload was within its local budget. Median designed PDF export increased by 67.79 ms, 20 filters by 1.5 ms and restoring 150 plans by 22.1 ms. The quartiles overlap. Repeat isolated trials before attributing a cause. Profile font and page encoding separately from download latency and measure restore validation separately from the transaction.

## Arabic Phonics World

Run the [animation probe](evidence/beta.4/animation.py) against the local server on port 8137. At widths 1366 and 390, the [headless Chromium sample](evidence/beta.4/animation.txt) reached the map in 1663 and 1287 ms. Each sample measured 90 frame intervals. Both had a median of 16.7 ms, with 95th percentiles of 16.7 and 16.8 ms and zero intervals above 50 ms. Approximate heap was 9.8 MB. Encoded subresources reached 3,445,356 bytes, up from 2,281,628 in the earlier beta.4 sample.

Run `python -u docs/evidence/beta.4/playback.py` with that server available. Once offline caching completed the [playback test](evidence/beta.4/playback.txt) disabled the network and played the 418 unique references at normal speed in 333.28 s. Median click to playing event took 17.7 ms and the 95th percentile took 103.7 ms. Every file digest matched its displayed reference. No player blob URLs remained on return to the map. The largest end-of-world heap sample was 10,673,765 bytes. These samples do not measure physical speaker latency, battery use or sustained GPU load.
