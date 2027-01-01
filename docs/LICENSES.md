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

## V8 additions

- qrcode-generator 2.0.4 by Kazuhiko Arase is MIT. Installed from the pinned development lock for the optional live host. It does not ship in either static ZIP. Preserve its package notices if redistributing the Node host with dependencies.
- python-pptx 1.0.2 (MIT) and its Pillow dependency are user-installed for local conversion and QA. The source converter does not embed either tool. Tesseract OCR (Apache-2.0) and chosen language files are separately installed. Check the terms of any added language data or model. No model weights, executable OCR runtime or service client SDK is bundled.
- assets/shelves.js contains 13 optimized previews from the same licensed graphics, excluded from unique counts. The garden text is original MIT material. No curriculum textbook or third-party worksheet is included.
- The web and unpackaged desktop review ZIPs carry LICENSE, PDFJS-LICENSE.txt, assets/NOTICE.txt, the catalog and attribution files. Preserve them when redistributing. Verify notices from Electron itself during native packaging. Runtime source remains MIT subject to the separate notices and CC BY obligations. This inventory does not constitute legal certification.

## Beta.3 dependency audit

Both pinned npm trees returned zero known vulnerabilities during the review. The web development lock lists 21 entries, the desktop build lock 280. The desktop lock includes deprecated boolean, glob, inflight and rimraf packages. Replace them through tested upstream updates. No entry outside the root lacks an npm license declaration. Declarations and advisory results do not prove license compatibility or runtime safety.

The evidence archive contains package-lock-only CycloneDX inventories with 21 and 266 components respectively. npm can combine duplicate package identities. Preserve the locks for the physical dependency paths. The inventories exclude manually vendored code, operating system packages, downloaded binaries, fonts outside npm, Python tools and optional model data. Inspect bundled Electron and Chromium notices before redistributing a binary.

- ws 8.23.4 (MIT) is used by the optional Node host. The static client uses browser WebSocket support.
- Local speech uses a separately installed FFmpeg with PocketSphinx support. Check the exact FFmpeg build and model terms, including any enabled codecs. The practice vocabulary and recognition grammar are original project files. No acoustic model or FFmpeg binary is distributed here.
- The app icon and teaching collection are original project assets. Reused graphics within the activities retain the notices above. Review third-party package licenses and author permissions before exchange.
