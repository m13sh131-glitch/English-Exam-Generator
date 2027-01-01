# Extending Teacher Hub

## Share a lesson or activity

Create an activity in Game Creator or export an installed resource. A teacher can preview it under Resources, inspect the JSON, install a local copy, open it in the corresponding tool and export it again. These files may contain keys, teacher notes and personal information. Check rights and remove identifiers before exchange.

```mermaid
flowchart LR
  JSON --> safeJSON --> verify --> resource --> preview
  resource --> parsePack
  resource --> validatePlans
  resource --> checkSlides
  preview -->|teacher installs| IndexedDB --> editor
  editor --> review --> layout --> exporters
```

The open interchange format is UTF-8 JSON. The outer fields are `version` (8), `data` (an object) and `sha256` (lowercase hex of the UTF-8 bytes of JavaScript `JSON.stringify(data)` in insertion order). Reordering fields requires resealing. A digest detects damage. Independently verify authorship. See [the complete garden example](../assets/garden.json).

Within data, use `format` = `eth-resource/8`, `requires` = 8, nonblank title and author (each up to 120 characters), license, kind, credit and content. Choose MIT, CC0 1.0, CC BY 4.0, CC BY-SA 4.0 or Private classroom use. The last grants no general redistribution permission. Preserve original image credits. Imports have a 12 MB file cap. The normalized activity subset has a 6 MB cap. V7 eth/7 teacher packages can still be imported. A workspace can install 50 packs.

| kind | content contract |
|---|---|
| exam, worksheet, flashcards, game | Grade 0–12, audio script up to 4,000 characters, 1–100 distinct items. Each item has question (400), four distinct options (140 each), exact correct string, optional image. Flashcards use the worksheet schema. Games add objective (200), difficulty 1–3 and mode quiz, race, goal, cards, recall, tiles or dictation. |
| lesson | All fields in teacher/planner.js including ISO date, title and teaching notes. Limit 400 characters per field except text (60,000). Dates in examples are editable. |
| presentation | 1–105 slides with kind Title, Reading, Vocabulary, Illustration, Quiz or Listening, title, body, notes, answer and options. See checkSlides. |
| illustration | Picture with alt (1–240), size (45–180), either an existing catalog id or embedded JPEG data under 400,000 characters and up to 800 × 800. No remote references. |

Run this example from the repository root with Node 24. It writes only the specified new example file.

```sh
node --input-type=module <<'JS'
import {writeFile} from 'node:fs/promises'
import {collection} from './assets/collection.js'
import {resource, unpack} from './teacher/resources.js'
const candidate = await resource(collection.find(row => row.title === 'Fruit basket'))
await unpack(candidate)
await writeFile('fruit.eth.json', JSON.stringify(candidate), {flag:'wx'})
JS
```

Change one item and its key in the original source, rebuild with resource(), then exercise preview and reimport. Add both accepted and malformed examples in tests/v8.mjs. Do not add a plugin loader, imported scripts, URLs or HTML.

## Trusted source contributions

These interfaces are reviewed source changes. Data packages cannot execute them.

| Extension | Entry point and contract | Verification |
|---|---|---|
| Question | engine.js validate(q) and shared/packages.js review(items) enforce the four-choice contract. Add category metadata in shared/content.js. Preserve the option key under shuffle. A free-response type needs separate grading and export formats. | tests.mjs, tests/assessment.py |
| Validator | teacher/quality.js validationReport(items) returns per-item flags. Keep it deterministic, side-effect free and advisory for ambiguous language. | tests/v8.mjs |
| Exporter | teacher/design.js output dispatches to a trusted renderer. Consume snapshot pages, sanitized node and column indices. Use only the authorized edition and return a Blob. | tests/studio.py, independent parsers |
| Activity | kids/activities.js defines mode and rounds. kids/engine.js prepare(game,level) selects rounds. Add keyboard and pointer controls and an Arabic label. Update the browser driver in tests/activities.js. | npm run e2e |
| Resource | teacher/resources.js resource(input) validates and seals. unpack(packet) verifies before normalizing. | node --test tests/v8.mjs |
| Local AI | scripts/inference.mjs requestFor accepts allowlisted task, local model name and a passage up to 4,000 characters. teacher/ai.js validates output. Retain loopback, limits, abort and explicit opt-in. | tests/v8.mjs, simulated stream in tests/studio.py |

For each new browser module add the exact file path to student-sw.js and bump the cache version. Run npm test, npm run package and offline checks in [VERIFY](VERIFY.md). Keep domain calculations in shared modules with storage, audio, networking, printing, file and camera access at the boundary. A future native client needs platform permission prompts, cancellation, storage migrations, bidirectional text layout, VoiceOver, touch and physical-device checks. No native Apple target is shipped.

## Independent examples

Run `node --test tests/contracts.mjs` for six standalone examples of these contracts. They run locally without connecting to a model or loading plugins. See the full browser and parser tests for actual rendered output and interactions.
