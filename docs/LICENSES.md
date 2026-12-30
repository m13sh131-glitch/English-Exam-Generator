# Dependency and license audit

The [MIT license](../LICENSE) and existing copyright notice remain intact. Original additions, including Pip, the library banner and teaching diagrams, use MIT. Third-party terms stay attached to their respective works.

| Component | Version or source | Terms and treatment |
|---|---|---|
| PDF.js reader.js and worker.js | 5.6.205, existing build | Apache-2.0, retain headers and [notice](../PDFJS-LICENSE.txt) |
| Twemoji art | @twemoji/svg 15.0.0 | Graphics © Twitter and contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), optimized by the package and selected locally. The package code license does not supersede graphic attribution. |
| Emojibase data | 15.3.2 | [MIT](../assets/Emojibase.txt) for package, English labels and groups with local edits. [Unicode data terms](../assets/Unicode.txt) apply to upstream Unicode data. |
| Lucide | lucide-static 0.468.0 | [ISC and Feather attribution](../assets/Lucide.txt) |
| DM Sans | @fontsource-variable/dm-sans 5.2.8 | [SIL OFL 1.1](../assets/DM-Sans.txt) for the unmodified packaged Latin font |
| Native wrapper | Electron 45.8.3, electron-builder 26.18.0 | MIT toolchains, retain Electron and Chromium third-party notices generated with binaries |
| Test and authoring tools | @napi-rs/canvas, Prettier, axe-core, Playwright, python-docx, PyMuPDF | Development only. MIT, MIT, MPL-2.0, Apache-2.0, MIT and AGPL-3.0 respectively. Installed independently. No test tool binaries ship in the web app. |

[Asset notice](../assets/NOTICE.txt) · [Machine-readable manifest](../assets/manifest.json) · [Rebuild script](../scripts/assets.mjs). The manifest maps IDs to subjects, categories, credit, license and upstream source. The local dictionary stores SVG text and the browser renders it through image elements. Graphics may be scaled or rasterized in print. The count excludes UI icons, decorative art, user uploads and color-only duplicates detected by path comparison. Keep creator and source credit when redistributing. A suitable credit for illustrated material follows.

> Twemoji graphics © Twitter and contributors, [source](https://github.com/jdecked/twemoji), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Optimized, scaled and rasterized for teaching use. Original diagrams © English Teacher Hub contributors, MIT.

For the web and desktop build graphs, inspect the two package-lock.json files for exact versions, integrity and declared licenses. Both npm audits returned zero known vulnerabilities after pinning patched build dependencies. The desktop dependency tree still emits deprecation notices for transitive packages including glob, rimraf, inflight and boolean. Verify the overrides on native hosts before release. Registry audits do not scan the vendored reader, platform libraries, user material or the content of illustrations. No legal or security certification is implied.
