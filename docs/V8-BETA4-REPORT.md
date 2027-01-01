# English Teacher Hub 8.0.0-beta.4

Development build on feature/v8-intelligent-education. The beta.3 HEAD was 13c3bfef5304. Both subsequent instructions and the interrupted working tree were recovered. No record establishes whether the prior process also held unsaved editor buffers. See [continuation](V8-CONTINUATION.md) and [traceability](V8-TRACEABILITY.md) for the incremental history.

## Phase one

* Concurrent updates serialize across the origin. Distinct learner submissions can rebase on an unchanged prefix. Review conflicts before retrying. Browser eviction, storage loss, private browsing and closed tabs still require external backups.
* [Bank audit](BANK-AUDIT.md) and [editorial queue](evidence/beta.4/educator-queue.csv) retain the 1,661 original flags and decisions. The structural checks cannot confer teacher approval. The shortfall is 4,800 independently approved questions.
* Exam Studio can solve intersecting targets and require distinct approved forms. Mixed tasks export without rubrics. Written work remains teacher scored. No statistical equivalence claim.
* In Designer select Print / native text PDF or export HTML and run `python scripts/text_pdf.py exam.html paper.pdf` using the Chromium and Playwright test environment. This produces visible selectable text, structure tags and vector borders. Use trusted Hub documents. The explicit image fallback retains its text layer. Drawing boards can occupy a reserved region on an ordinary page. Word reflows content. Free positioning cannot cover flowing question text.
* [Grid 3 study](OMR-GRID3.md) measures generated data. Confirm every row. Reload the scanner in the same tab to resume. Physical print and camera checks are separate.
* Source Lab offers limited raster previews with file and page references. Review rights and reading order. Complex layouts and scanned tables can require manual transcription. The local Tesseract service is opt-in.
* See [security notes](SECURITY.md) for teacher-controlled classroom recovery and optional TLS. Prefer an isolated trusted network. Live simulation does not establish capacity on school hardware.
* Revision can select unused prompts matching missed skills, preferring approved material from related activities. Drafts need review.
* For general dictation set ETH_WHISPER_MODEL and ETH_WHISPER_CLI to absolute paths of an existing multilingual whisper.cpp model and executable. Run `npm run speech`. The decoder takes mono WAV on stdin with language ar or en, two threads, a 30 second deadline and bounded output. The operator controls model size. General transcription is unverified without a compatible model. The limited FFmpeg English recognizer remains available. Neither engine grades pronunciation.
