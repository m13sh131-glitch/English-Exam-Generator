# Synthetic OMR study

Seed `Grid 3 / beta 3`. Each generated Grid 2 sheet contains 37 unambiguous marks, one double, one faint mark and one blank. Angled cases include small rotations. Perspective uses progressively narrower scan lines. Mixed cases combine blur, JPEG compression, noise and a shadow. A rejected sheet has no row classifications. False accepts include wrong definite choices and ambiguous rows given a single answer. Uncertain counts are unambiguous rows sent for review. Review counts are ambiguity correctly deferred. All results require teacher review.

| Distortion | Sheets | Rejected sheets | Correct singles | Wrong singles | Uncertain | Unsafe accepts | Review |
|---|---|---|---|---|---|---|---|
| angle | 125 | 0 | 4625 | 0 | 0 | 0 | 375 |
| rotation | 125 | 0 | 4625 | 0 | 0 | 0 | 375 |
| noise | 125 | 0 | 4625 | 0 | 0 | 0 | 375 |
| shadow | 125 | 0 | 4625 | 0 | 0 | 0 | 375 |
| blur | 125 | 0 | 4625 | 0 | 0 | 0 | 375 |
| perspective | 125 | 0 | 4625 | 0 | 0 | 0 | 375 |
| compression | 125 | 0 | 4625 | 0 | 0 | 0 | 375 |
| mixed | 125 | 0 | 4625 | 0 | 0 | 0 | 375 |

1000 sheets. False accepts 0. False rejects at the sheet level 0. Uncertain singles 0. Recognition median 19.37 ms, interquartile range 17.54–22.18 ms. Image construction and decoding excluded.

These are synthetic 540 × 760 images. They do not estimate physical scanner accuracy. Reproduce with `npm run bench:omr`.
