# Accessibility review for beta.4

The target is WCAG 2.2 AA. Automated results are limited to the pages, states and rules exercised. They cannot establish conformance.

## Using the controls

Use Tab and Shift+Tab to move between controls. Use Ctrl or Command with K to find a tool. Escape closes the search and sample class dialogs. **العربية** changes the direction and labels of the teacher workspace. Student, Kids Zone and Live have separate language preferences. Exam content stays in its original language.

Use movement buttons instead of dragging questions and percentage fields to move or resize writing objects. In Kids Zone, try reduced motion, contrast, sound controls and keyboard stepping for strokes. A teacher can choose a file or adjust scanner results manually. If speech or recording is unavailable, use typed text. For accessible distribution prefer structured HTML and review editable Word headings, picture descriptions and reading order. Visual PDF text is provided for search. Its page images lack semantic document tags.

## Evidence and limits

| Fixture | Coverage |
|---|---|
| tests/accessibility.py | Chromium, 1280 × 960, reduced motion. Library, Exam Studio, Backups, Resources and expanded Classroom written form in English and Arabic. No violations returned by axe-core 4.10.3 in the selected A and AA rule sets. Enter and Tab moved focus through summary, title and question type |
| tests/browser.py, tests/studio.py | Selected axe checks, tracing, report controls, touch simulation, layout widths, offline practice and document review |
| tests/portability.py | Offline sample dialog, keyboard activation and Escape, shortcut, favorites, RTL blueprint and unchanged English prompts at 320, 360, 768 and 1440 CSS pixels |
| tests/offline.py, tests/live.py | Language switching, saved preferences, classroom responses and responsive views |

Repeat with a hardware keyboard, real mobile touch and a pen. At 200% and 400% browser zoom check dialogs, tables, editing and focus visibility. Test NVDA with Windows, TalkBack with Android and VoiceOver on available Apple devices with English and Arabic voices. Check names, announcements, logical order and error recovery. Validate contrast in high-contrast themes. Narrow layouts and canvas geometry tests cannot assess motor effort, mixed-script pronunciation or legibility. Native dialogs, media, reports and every game still need assistive technology trials.

Report barriers with the route, browser and device version, input method, language, zoom, expected result and a synthetic example. Exclude learner information and real classroom files.

## Beta.4 review

Run `python tests/browser_zoom.py` with local Chromium and the server on port 8137. Disposable profiles set Chromium's default page zoom to 200% and 400%. At a 1280-pixel starting width the measured ratios were 2 and 4. The document, respectively 640 and 320 CSS pixels wide, had no horizontal page overflow in Library, the Arabic exam blueprint, letter map or Baa lesson. Enter opened the lesson with seven cards. This checks four routes. It does not assess the visibility of every child inside a scroll region.

`python tests/phonics_accessibility.py` ran axe A/AA rules with reduced motion on the map, Baa, activity menu, tracing and teacher console in Chromium. All five returned zero violations in the tested states. The game test uses arrow keys in the maze and keyboard stepping for writing. Actual drawing requires a pointer. Stop audio before switching sounds if needed. In الإعدادات, adjust motion, contrast, instructions, volume and rewards. The Arabic display uses a local font and letter marks alongside color. Synthetic phonics references and the 14 optional offline Noura cues remain subject to review.

Prefer Print / native text PDF or the offline Chromium converter for selectable teacher papers. The visual fallback still needs an accessible alternative. Tagged output does not guarantee correct reading order or PDF/UA. Verify the target printer and screen reader separately.

The resumed review includes a 360-pixel offline sukun workshop with writing controls open and zero axe violations in the tested state. tests/phonics_coach.py checks reduced motion during reference playback. tests/multipage.py verifies that a teacher can focus the first unresolved row and must reconfirm after editing. tests/reconcile.py switches the question search placeholder without changing the query. The revised inventory covers 207 strings in 20 routes. Three unmapped examples are teaching content. Dynamic help, reports and native menus need further coverage.

The latest offline workshop test checked the new joining panel at 360 px, keyboard stepping, undo and redo, no motion under reduced-motion settings and freehand controls. tests/tracing.py measured the 72 additional position paths and kept practice separate from round credit. Written drafts expose local save status and conflict recovery. The ten existing bilingual axe states and the five phonics states were rerun. Errors and every dynamic dialog still need broader manual coverage.
