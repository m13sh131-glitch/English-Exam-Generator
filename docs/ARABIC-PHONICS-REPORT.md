# Arabic Phonics World · 8.0.0-beta.4

[دليل المعلّم](ARABIC-PHONICS-GUIDE.md) · [Audio audit](ARABIC-PHONICS-AUDIO-AUDIT.md) · [Requirements P01–P30](ARABIC-PHONICS-TRACEABILITY.md) · [Hub report](V8-BETA4-REPORT.md)

## What a learner can do

Open عالم الحروف العربية in Library or Kids Zone, or use `?phonics`. Choose any island. The owl Noura gives short instructions. Tap the scene and the vocabulary cards, listen to individual sounds or a sequence, compare a temporary take and try the games. Display options include reduced motion, contrast, volume and optional rewards. Stars do not control access. The default guest shares local progress. Teachers can switch to existing anonymous codes.

![Map](screens/phonics-map.png)
![Duck pond and seven cards](screens/phonics-pond.png)
[Phone layout](screens/phonics-phone.png) · [Activities](screens/phonics-games.png) · [Guided writing](screens/phonics-pen.png) · [Teacher tools](screens/phonics-tools.png)

The 49.08-second demo, `Arabic-Phonics-World-beta.4.mp4`, uses actual Chromium frames. The audio was reconstructed from the exact files and timing of 16 observed playback events. It shows the joining example حَبْل and contains no learner recordings. The [playback event list](evidence/beta.4/demo.txt) gives the local reference IDs and timing. The [offline playback log](evidence/beta.4/playback.txt) covers every unique lesson reference in a separate test.

## Coverage and acceptance

The inventory has 28 lessons, 196 explicit patterns, 54 additional closed syllables and 140 distinct vocalized dictionary entries. Each world uses five illustrations, seven colored buttons and four contextual positions. Letter forms reflect non-joining letters. Hamza has its own written forms including آ and رَأْ. The lesson distinguishes glide and long-vowel uses. These choices remain subject to independent linguistic review.

**All 418 built-in sound references are synthetic. Zero have qualified human approval.** The [manifest](evidence/beta.5/audio-manifest.json) links each token to its intended IPA, synthesis input, license and clip. Decoding, nonzero audio and 84 duration comparisons passed. The studio allows an authorized local recording or upload for every reference. The teacher must save, listen and enter a reviewer code before approving locally. A human must still decide whether to use the audio. Fourteen optional Noura prompts play from the offline bank. They offer short contextual cues alongside the detailed written instructions.

Environments use original layered SVG compositions. Some words share symbolic parts or motion. Specific effects include a hinged door, flapping wings, swimming and a moving trunk. More custom animation, finer articulation of mascot poses and word-by-word art review are open. No background soundtrack or external asset API is required.

## Interaction matrix

The test `python tests/phonics_games.py` completes each numbered round, reopens it and checks persistence in a deterministic offline Chromium session. Related activities share interaction code. The families below distinguish a new task from a new control scheme. Legacy coverage remains in [the original inventory](ACTIVITIES.md).

| # | Activity | Learner decision and feedback | Interaction family |
|---|---|---|---|
| 1 | أين الحرف؟ | Hear a name and identify its symbol among distractors | Auditory choice |
| 2 | صوت الحركة | Match one short vowel to the played syllable | Auditory choice |
| 3 | قصير أم طويل؟ | Classify two sounds without seeing spellings | Length discrimination |
| 4 | ضع الحركة | Supply the missing diacritic on a displayed base | Gap completion |
| 5 | أكمل المدّ | Select the extension of a given vowel | Gap completion |
| 6 | صائد السكون | Find the closed syllable among vowel-bearing forms | Contrast selection |
| 7 | طابق الصوت | Locate a spoken pattern among seven written forms | Auditory choice |
| 8 | بالونات الحروف | Pop three target symbols among moving alternatives | Moving targets |
| 9 | قطار الأبجدية | Select successive carriages in alphabet order | Sequencing |
| 10 | الصورة والحرف | Match a picture to the target letter | Picture matching |
| 11 | ذاكرة الأصوات | Retain hidden locations and pair the sounds and symbols | Memory |
| 12 | مرسم الحروف | Follow guided strokes, step the path or draw and replay | Geometric tracing |
| 13 | ركّب الكلمة | Order movable clusters into the illustrated word | Word assembly |
| 14 | كنز الأصوات | Collect the requested sounds in order to finish | Sequence collection |
| 15 | متاهة نورة | Navigate by arrows or buttons to the correct letter | Spatial navigation |
| 16 | سلّتا المدّ | Sort six visible tokens and hear their length | Basket sorting |
| 17 | الحرف الساكن | Identify the glyph with sukun inside an illustrated word | In-word analysis |
| 18 | لغز الصورة | Infer the missing grapheme from the picture and written neighbours | Gap completion |
| 19 | استمع وقارن | Play the reference, optionally record and compare, then self-report | Self-comparison |
| 20 | اكتشف العالم | Find all five picture targets and reveal their words | Exploration |

Choice errors allow retry. Writing feedback measures path geometry. Activity completion cannot establish mastery or validate pronunciation. Deterministic rounds test a reproducible path through each activity, leaving random decks, all letter combinations, child usability, tracing ergonomics and real microphones for further checks.

## Teaching, privacy and evidence

The nine levels guide the teacher's choice of lesson. Under المعلّم, configure the grade, class, start, ordered letters, teaching days, review, assessment and duration. The default is four letters a week and a final review week. The fixture creates 40 plans with ten stages each and rejects duplicate insertion in Planner. Reports include per-code and group views, recent assessment history, confused items, recommendations, print and spreadsheet export. These are device-local summaries. Assignment and settings are shared workspace choices. There is no authenticated teacher role or automatic cross-device aggregation.

The studio supports reviewed picture/word cards and listening challenges. It is limited to these activity patterns. A teaching pack omits profiles and plans. Both the separate private JSON backup and new private workspace files include saved profiles and plans. Inspect the profile and recording counts before confirming a download. Content-only imports revoke clip and card approvals. Review rights, source and consent before sharing any media. Checksums detect changes but cannot authenticate a sender. See [retention](PRIVACY.md).

Print tools produce posters, seven-pattern charts, individual worksheets, short vowels, long vowels, sukun, handwriting, illustrated vocabulary, matching, word construction, flashcards, weekly review, keys and certificates. The Baa smoke test alternated color and monochrome across 14 materials. Each yielded a single tagged A4 page with extractable text in bounds and an editable bidirectional Word document. The [complete print test](evidence/beta.4/print_samples.py) exercised 28 letters × 14 materials × two modes. All 784 PDFs had one A4 page, a document structure tree, text within page bounds and no replacement character in extracted text. All 784 DOCX files reopened with bidirectional formatting and every expected text row. These are export combinations. Some sheets, for example the alphabet chart, intentionally repeat across letters. The [run log](evidence/beta.4/print-matrix.txt) lists each case. Native Word layout, individual glyph appearance and physical printing need separate review.

The [joining guide](screens/phonics-joining.png) traces the first two marked letters for each of 88 models. The writing game also offers 72 contextual letter paths in addition to the isolated alphabet. The six letters that cannot connect to a following letter have no outgoing join. The [sukun workshop](screens/phonics-sukun.png) offers comparison playback, three timed reading stages, silent building tiles and freehand practice. Lesson buttons play the full syllable or word. Noura uses a separate opt-in switch. The [audio report](ARABIC-AUDIO-QUALITY-REPORT.md) explains the uncertainty around emphatic consonants and dialect.

Reproduce with `node --test tests/phonics.mjs` and the `tests/phonics*.py` scripts and `tests/sukun.py` on the local server. [Performance](PERFORMANCE.md) and [accessibility](ACCESSIBILITY.md) specify the measured conditions. No claims of Saudi curriculum accreditation, certified accessibility, validated handwriting recognition or physical-device testing are made.
