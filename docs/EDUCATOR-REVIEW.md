# Independent question review

The [bank audit](BANK-AUDIT.md) lists 1,661 corrected assignments and 75 distinct editorial candidates. One corrected question also qualifies as a candidate. All 648 spelling assignments are now included. Eight of these were already editorial candidates. The queue also contains 1,920 revised reading drills. There are 4,295 unique review records in 149 grade-specific HTML packets. Treat each grade assignment separately when checking reading level. Do not count the 640 repeated spelling drills as independent. Rebuild the packets before distributing updated material. Previously returned tokens for revised items require a new reading. An editorial candidate is a possible starting point for review. Repeated practice and illustration variants cannot fill the 4,800-question gap.

## For the coordinator

1. Run `node scripts/educator-review.mjs` from the source root. The process builds local packets with up to 30 items per file in `artifacts/reviews/`. Each contains its own illustrations. The item fingerprint covers the current question, key, options, source, skill and artwork.
2. Give identical packets to independent qualified reviewers. Assign different private reviewer codes. Keep the code-to-reviewer register and any identity or qualification evidence outside the repository. Withhold the correction CSV, bank, proposed key and other decisions during the first reading.
3. Keep all returned files privately. Combine files from the same bank version using the command below. Each input needs a distinct reviewer for each question. A reviewer may submit several nonoverlapping files. Retain the original returns to resolve corrections. The output contains the proposed key.

```sh
node scripts/educator-review.mjs first.json second.json > private-review-results.json
```

The import rejects unknown or stale questions, duplicate codes on an item, invalid choices and incomplete evidence. An optional curriculum citation needs edition, page and objective together. Each run accepts up to 400 files and 12 MB combined. The results preserve the evidence and report unseen questions against the whole queue. Use this local tool with trusted files.

## For the reviewer

Open a packet in a browser. No connection is needed. Use your reviewer code and select a defensible answer, or indicate that no single answer exists. Check grammar, spelling, alternate readings, passage support, age and level, distractor quality, vocabulary, skill and source permission. Explain your decision and give the evidence you used. Skip undecided items. Save the file and check it before closing. No answers are saved automatically. Provide the result privately to the coordinator.

## Decisions

| Result | Coordinator action |
|---|---|
| Second review required | Obtain another independent reading of the same revision. |
| Disputed | Keep all answers and reasons. Seek qualified adjudication before revising. |
| Editorial action required | Address the agreed concern or remove the item after review. |
| Check key | Both reviewers support a different answer. Inspect the question and its source. |
| Owner verification required | Verify the reviewers, rights, source and explanation before any approval. |

Reviewer codes cannot authenticate identities. Hashes identify content versions. The importer cannot establish independence or formal approval. Curriculum evidence requires a separate comparison with an authorized source. No decision changes the application bank, teacher records or approval counts.
