# V7.0.0-beta.1 · Next Generation Interactive Learning Edition

## Baseline and constraints

The branch feature/v7-next-generation starts at e9f91a7, matching origin/main at inspection. Inspected tracked files, workflow definitions, static entry points, licenses, vendor headers, bank data and storage paths. On Linux with Node 24.22.3 and @napi-rs/canvas 0.1.100, npm test passed 5/5, npm run integration passed (PDF.js legacy build and standard font warnings), and the Python workflow's generator and distribution assertions passed. No Windows build was run.

The static V6 app has 6,048 bank entries. Distinct exact prompts per grade before filtering are 410, 410, 289, 289, 295, 295, 301, 301, 341, 301, 301 and 301. Many spelling questions repeat a stem, reading and grammar templates recur across grades and grade labels do not establish curriculum alignment. The legacy grade-01.json contains JavaScript and is not an import format. PDF is ASCII only. Word export is text only. Offline coverage is student-only, optional cloud drafting can incur charges, and speech fallback may be remote. Student tasks are unsigned. Browser storage is origin-bound and quota-limited.

Retain the static root, generator.html, ?student, original bank, Python CLI, V6 task and result formats, eth5 and eth.classes. Remove the optional paid endpoint to honor the absolute no-billing constraint. Keep default changes on the feature branch and submit only for owner review.

## Milestones and acceptance gates

1. Establish pinned development inputs, provenance, local assets, a responsive shell and safer content selection. Verify assets have distinct subjects, working references, attribution and category metadata. Check KG and grades 1–12, original tests, contrast and narrow screens.
2. Carry one question representation through editor, source review, quiz, saved papers, student tasks, answer keys and exports. Require unique choices, bounded local media and validated packages. Inspect generated PDF and DOCX contents. Test a rejected import and that student tasks omit solutions.
3. Build bilingual worlds, keyboard and touch activities, local rules and progress, handwriting, parent reports and game authoring. Count only activities with playable rounds and learning objectives. Check every engine with correct and incorrect actions, RTL, restart, progress persistence and reset.
4. Make static routes available offline, harden desktop packaging, review privacy and license boundaries. Test offline reload, screen widths, local-only network use, task round trips and build configuration. Retest V6. Capture live screenshots and document reproducible checks.
5. Reconcile actual inventories against the 100 activity, 1,000 illustration and 400 questions per grade targets. Record unverified platforms, content review work and continuation instructions. Submit a PR to main. No release, deployment, merge or paid service.
