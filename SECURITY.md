# Security policy and beta review

Report a suspected issue privately to the repository owner through GitHub private vulnerability reporting when available. Otherwise request a private contact in an issue without disclosing details. Include the version, browser and a synthetic example. Never attach student files, recordings or secrets. V7 is under review. No guaranteed support window is offered.

## Reviewed boundaries

- The loopback server accepts GET on a limited set of static paths and checks the Host header. No proxy or upload endpoint exists. The main page restricts scripts, embedded objects, network requests and media sources with a content security policy. The separate legacy generator retains its original inline scripts.
- Imported lesson text and custom fields are escaped or rendered as text. Portable content uses structured JSON, bounded size and explicit fields. V7 checks grade, format, rights metadata, unique choices, correct answers and picture references. SVG markup, paths and remote image URLs from imported content are rejected. Custom pictures use browser decoding and canvas re-encoding. Image-only PDFs have no OCR. PDF.js evaluation is disabled for extraction.
- Teacher packages, returned responses and task files are limited to 6 MB each. Development tests reject malformed images, unexpected IDs and duplicate responses. Active files remain untrusted even if structurally valid. Inspect authorship, descriptions, rights and educational content before presenting. A license selection is a claim by its author.
- Electron uses sandboxing, context isolation and web security with Node integration off. It denies permission requests, webviews, arbitrary navigation and new windows. The external link allowlist is limited to HTTPS on github.com and ien.edu.sa. Do not run desktop builds with sandboxing disabled.
- No microphone access is requested until Record locally is pressed. Recordings use temporary object URLs, stop after 60 seconds and are released on discard or leaving the view. A media permission belongs to the browser and may persist. No voice upload, recognition, pronunciation scoring or cloud voice fallback is implemented.

## Remaining risks

This is an offline practice tool. Files have no signatures or identity guarantees. Use assigned codes instead of names. A learner can inspect questions, transcripts, alternative text and local state. Keep teacher data on a separate trusted browser profile. Other scripts sharing the same web origin may access local storage, including unrelated Pages projects under the same hostname. Avoid sensitive data. Student codes and scores can be personal data. Follow school retention requirements and keep exports private. Removing an activity does not erase previously downloaded files. Clearing a browser profile destroys unsaved work.

Browser decoders can use substantial resources before dimensions are known. Browser and PDF reader updates are important. Do not open unknown documents on shared school hardware. Test import limits with safe fixtures. Storage quota, interrupted writes, simultaneous tabs or browser eviction can affect persistence. The local gradebook and family screen have no authentication. The child exit confirmation is only a navigation prompt. This review covers source inspection and functional tests, with no independent security certification.
