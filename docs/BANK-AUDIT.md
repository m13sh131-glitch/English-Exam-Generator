# Question bank audit · beta.4

The beta.3 baseline contained 8,090 assignments. All 1,661 original flags have an ID, prior choices and key, correction, reason, explanation, source and pending decision in the [educator queue](evidence/beta.4/educator-queue.csv). Compare [original flags](evidence/beta.4/original-flags.json). Run `npm run audit:bank` for the same queue in JSON. The [independent educator workflow](EDUCATOR-REVIEW.md) prepares offline packets and compares returned decisions without applying approvals.

Machine dispositions are 1,661 corrected, 0 replaced, 0 removed and 0 unchanged. All 1,661 still need educator review. The 1,584 duplicated grammar stems now have verb-specific contexts and explicit tense instructions. They remain templates. We standardized 54 picture choice sets for capitalization, clarified 16 length clues and revised seven prompts containing distractor words. Twelve new reading passages are original drafts.

A separate [spelling review](evidence/beta.4/spelling-review.csv) covers 648 assignments across grades 3–12. The additional checks detected 640 context-free prompts and a question that gave away “ability”. The other seven were revised for consistency. Each of 72 spelling targets now has a sentence, specific distractors and an explanation. The 640 legacy rows reuse 64 targets and remain drills. The eight editorial items are already included in the candidate count. No prior approval carries over to a revised question.

The [reading audit](evidence/beta.4/reading-review.csv) identified 1,920 single-number drills. The only number in each original prompt was the key and was always the lowest choice. Each grade now uses a distinct setting with four relevant facts. In each grade all four ranks and all four evidence positions supply exactly 40 answers each. Among the 160 drills per grade, early readers locate details and advanced readers link a paraphrase to a source. These twelve formats do not supply 1,920 independent passages. The original IDs and numeric keys remain stable. Check difficulty and inference with educators.

| Grade | Assignments | Flags corrected | Unreviewed editorial candidates | Verified independent | Gap to 400 | Remaining machine flags |
|---|---|---|---|---|---|---|
| KG | 44 | 0 | 0 | 0 | — | 0 |
| 1 | 575 | 4 | 3 | 0 | 400 | 0 |
| 2 | 575 | 1 | 3 | 0 | 400 | 0 |
| 3 | 586 | 70 | 3 | 0 | 400 | 0 |
| 4 | 586 | 67 | 3 | 0 | 400 | 0 |
| 5 | 658 | 136 | 3 | 0 | 400 | 0 |
| 6 | 658 | 134 | 3 | 0 | 400 | 0 |
| 7 | 730 | 202 | 3 | 0 | 400 | 0 |
| 8 | 730 | 199 | 3 | 0 | 400 | 0 |
| 9 | 770 | 217 | 42 | 0 | 400 | 0 |
| 10 | 730 | 207 | 3 | 0 | 400 | 0 |
| 11 | 730 | 217 | 3 | 0 | 400 | 0 |
| 12 | 730 | 207 | 3 | 0 | 400 | 0 |

Editorial candidates exclude templates, illustrations and repeated signatures across grades. They are candidates only. Independent educator-approved items and curriculum-verified items are both zero. The reviewed gap remains 4,800. No content added by a teacher to a personal exam changes the baseline inventory.

For every item verify the stem and key blind, grammar, spelling, distractors, alternative readings, passage support, age, vocabulary, level, skill, provenance and permission. Record a qualified decision separately from a curriculum edition and page citation. Automatic checks cannot settle these questions. New warnings appear in [remaining flags](evidence/beta.4/remaining-flags.json).
