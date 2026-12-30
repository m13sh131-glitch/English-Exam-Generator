# English Teacher Hub — v5

A static, dependency-free English assessment workspace for grades 1–12. Serve this directory over HTTP or deploy to GitHub Pages. Run `npm test` with Node 22 or later.

## Architecture
- `index.html`: application shell
- `style.css`: responsive and print styles
- `app.js`: views, local persistence and OOXML export
- `engine.js`: pure assessment generation and validation
- `bank.js`: practice data, with provenance labels
- `tests.mjs`: automated engine tests

## Content and limitations
6,008 items: 5,984 inherited template exercises and 24 editorial starter items. Repeated patterns are present; grade placement and Saudi curriculum alignment require educator review. Book covers are illustrative, not official. PDF uses browser printing. DOCX is a minimal native OOXML package, not an exact replica of the print layout. Saved exams are device-local. No analytics or accounts. Do not upload student personal data to this public repository.

## Deployment
Upload the source files to the existing repository root, preserving LICENSE and existing history. GitHub Pages can serve the main branch root without a build step.
