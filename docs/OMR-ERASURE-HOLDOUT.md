# Synthetic OMR study · Grid 3 with erasure fixtures · second seed

Seed `Grid 3 / independent erasures 01`. Each generated Grid 3 page (form B, cycling 40/40/20 rows) contains 34 or 14 unambiguous marks, one double, one faint mark, one blank and three erasure fixtures. Angled cases include small rotations. Perspective uses progressively narrower scan lines. Mixed cases combine blur, JPEG compression, noise and a shadow. A rejected sheet has no row classifications. False accepts include wrong definite choices and ambiguous rows given a single answer. Uncertain counts are unambiguous rows sent for review. Review counts are ambiguity correctly deferred. All results require teacher review.

| Distortion | Sheets | Rejected sheets | Correct singles | Wrong singles | Uncertain | Unsafe accepts | Review |
|---|---|---|---|---|---|---|---|
| angle | 125 | 0 | 3410 | 0 | 0 | 0 | 750 |
| rotation | 125 | 0 | 3430 | 0 | 0 | 0 | 750 |
| noise | 125 | 0 | 3410 | 0 | 0 | 0 | 750 |
| shadow | 125 | 0 | 3410 | 0 | 0 | 0 | 750 |
| blur | 125 | 0 | 3430 | 0 | 0 | 0 | 750 |
| perspective | 125 | 0 | 3410 | 0 | 0 | 0 | 750 |
| compression | 125 | 0 | 3410 | 0 | 0 | 0 | 750 |
| mixed | 125 | 0 | 3420 | 0 | 10 | 0 | 750 |

1000 sheets. False accepts 0. False rejects at the sheet level 0. Uncertain singles 10. Recognition median 13.29 ms, interquartile range 12.18–14.39 ms. Image construction and decoding excluded.

These are synthetic 540 × 760 images. They do not estimate physical scanner accuracy. Reproduce with `npm run bench:omr -- 1000 erasure-holdout`.

## Residual mark cases

Each accepted sheet contributes one of each. Erased means light grey residue. Partial removes a vertical slice of a dark mark. Changed combines light grey residue with a second dark choice. All three require explicit review. A faint trace may be indistinguishable from a blank in a real image.

| Case | Sent for review | Unsafe accepts |
|---|---|---|
| erased | 1000 | 0 |
| partial | 1000 | 0 |
| changed | 1000 | 0 |
