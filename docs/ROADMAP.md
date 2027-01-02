# Remaining work after 8.0.0-beta.4

Use [draft #2](https://github.com/m13sh131-glitch/English-Exam-Generator/pull/2), the [last checkpoint](V8-CONTINUATION.md), [original matrix](V8-TRACEABILITY.md) and [Arabic matrix](ARABIC-PHONICS-TRACEABILITY.md). Keep the same origins, Git branch, Windows identity and data keys. Preserve the existing workflows, zero additional cost and owner release controls. The following list carries forward the remaining work in both briefs.

## Next engineering change

B02 · Add recoverable, per-activity drafts to teacher/written.js. Start with the prompt editor and a two-tab test in tests/written.py. Store draft revisions separately from submitted marks. Restore only after explicit review, reject stale writes, allow discard and test quota, cancellation, offline restart and unsaved fields. Keep P16 contextual stroke work separate.

## Independent engineering backlog

1. **B02, B16** · Extend autosave and bounded undo to unsaved written prompts, roster edits and the remaining editors. Exercise quota and conflicting older profiles. Limit decoding pressure in image and document workers, test maliciously large inputs with inert fixtures and upgrade the four deprecated build dependencies through compatible packager releases.
2. **B03, B04, B10** · Develop original reviewed question sets grade by grade. Start with the [75 editorial candidates and the correction queue](BANK-AUDIT.md). Use the [blind review packets](EDUCATOR-REVIEW.md) and verify identity, disputes and curriculum citations independently. Add owner-reviewed adjudication history without self-approval. Improve listening and matching structure, marking explanations, infeasibility suggestions, form variation and review of revision suggestions. Preserve grade-scoped reporting.
3. **B05–B08** · Move remaining direct visual shortcuts onto the native layout path. Compare reading order and vector tables on mixed 100-item exams. Extend object placement with text reflow around drawings. Improve multi-column tables, source-page linkage, OCR cancellation and limits. Expand beyond the two simulated residue sets and add opt-in protected batch recovery beyond the current tab.
4. **B09–B12, B14, B19** · Add bounded restart fault injection, roster reconciliation and new parallel exercises. Extend branching and difficulty in existing activities. Separate camera, file, network and speech UI from the remaining engine interfaces. Verify approved optional speech and AI models only if installed. Keep all manual routes.
5. **B13, B15, P23** · Review the [control inventory](evidence/beta.4/teacher-controls.json), following the Search questions placeholder fix. Include dynamic dialogs, empty states, errors, reports, help, accessible names and native menus across both languages. Preserve educational text. Expand axe beyond the sampled states and check focus after failures.
6. **P03–P18** · Extend scene-specific animal and object motion, Noura's gestures, animated phoneme construction and contextual writing guides. Differentiate assisted and independent practice. Add random-deck and all-letter replay coverage, sukun transfer to unfamiliar words and per-student lesson progression. Keep free choice and optional rewards.
7. **P19–P26** · Extend the card studio with multi-step lesson authoring and conflict-aware pack merges. Check the new private backups under physical disk pressure. Inspect the 784 print combinations in native Word and compare longer sessions on physical devices.
8. **B17, B18, B20–B24, P27–P30** · Profile initial load, first game, generation, print encoding and large restores. Maintain regression history, refresh checksums after any build change, and preserve the two matrices and continuation record. Keep PR #2 in review. No new platform development or deployment.

## Independent evidence still needed

- Qualified reviewers for question quality, curriculum sources, Arabic instruction, letter forms and all 418 recording targets and the 14 new Noura cues. A locally approved teacher replacement applies only to that device.
- [Physical OMR trials](OMR-PHYSICAL.md), real cameras, consented microphones, physical keyboards, touchscreens and styluses, older hardware CPU and battery measurements, NVDA, TalkBack and VoiceOver sessions.
- A school-approved private classroom with managed certificates, 30–60 physical clients and an actual access point. Test packet loss, reconnects and device isolation. Keep secrets and personal data out of fixtures.
- Native Word and PDF readers, printer output, school Windows permissions, SmartScreen, native printing, installation policy and owner-device upgrades. No paid signing or paid service.
- An already provisioned, approved local model for real inference and multilingual transcription. Measure latency, memory, output quality, cancellation and fallback without downloading a model automatically.
