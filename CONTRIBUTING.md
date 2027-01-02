# Contributing

Start from an up-to-date development branch. Work on a topic branch, keep changes reviewable and describe the learning goal, affected age group and any privacy impact. Keep official URLs and V6 file readers compatible. Follow [setup and checks](docs/INSTALL.md). Run the Node tests, integration and browser harness, then report untested environments explicitly.

- Add an objective in kids/activities.js with stable ID, bilingual name and instructions, an appropriate age recommendation, carefully checked answers and meaningful distractors. Reuse a round mode when possible. Add automated play coverage in tests/activities.js. A new palette, level or translation does not add a game.
- Add curriculum sources and teacher rationale in shared/content.js. A second teacher should independently solve and check ambiguity before class use. Never claim official alignment without a verifiable mapping.
- Add art through scripts/assets.mjs or shared/scenes.js, including provenance and compatible rights. Run `npm run assets` and `npm run catalog`. Inspect the manifest, localized labels, keyboard flow and contrast. Update the service-worker list and cache version for changed deployable resources.
- Do not add telemetry, keys, paid services, proprietary textbooks, generated answers presented as facts, or any learner data to the repository.

## Share approved teacher material

Export a teacher package, inspect every question and embedded image, remove identifiers and confirm ownership or redistribution rights. Private classroom material stays private. Use an appropriate open license for your contributions and keep bundled credit. Test a clean import and preview. Offer one clearly named JSON file under community/ with a short description of objectives, grade, provenance, changes and reviewer notes in a pull request. Never submit task files, responses or reports. Maintainers check licensing, accessibility, package validation, distractors and suitability before approval. No repository content is automatically fetched into Kids Zone.

Report sensitive issues privately as described in [Security](SECURITY.md). Follow the [Code of conduct](CODE_OF_CONDUCT.md).

## V8 review checks

Run `npm run package` and the [V8 browser checks](docs/INSTALL.md). Include migration and malformed-input cases for storage changes. The public workflow exercises one Linux runner. Native packaging remains manual. The lesson in assets/garden.json illustrates a versioned resource. For catalog changes include provenance, rights, sample files, expected answers and the outcome of a trial install. Teacher review and maintainer approval precede inclusion.
