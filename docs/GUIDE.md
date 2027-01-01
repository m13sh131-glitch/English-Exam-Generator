# Teacher and family guide

[دليل المعلم والطالب باللغة العربية](GUIDE-AR.md)

Use **العربية** or **English** to change the teacher controls. Questions, answer options, exported instructional text and learner codes keep their original values. Some longer explanations, validation messages and reports are still in English.

## Prepare a lesson

1. Choose a grade, then **Exam Studio**. For an illustrated paper select **Illustrated**, choose a question count and generate. Grade 9 keeps the V6 preference for editorial material when enough items are available under All categories.
2. Expand **Edit questions and pictures**. Edit the stem, choices and correct radio button. Remove ambiguous items. The same answer index is used in the key and classroom activity. Verify that the image still supports the answer after any edit or replacement.
3. Choose **Edit picture** to search by word or category, including “animals” or “school”. Select a library drawing or upload an authorized JPEG or PNG up to 5 MB and 20 megapixels. Zoom and pan to crop uploads. Choose a height from 45 to 180 px and write a useful alternative description. Replacing the picture can change the answer. Some descriptions identify the object directly. Use an equivalent task for students who need a description when naming the picture is the skill.
4. Save before switching grade. Export a PDF or DOCX and its separate answer key. Non-ASCII text may open the browser print dialog. Choose Save as PDF there. Print pagination varies with fonts, margins and printer. Review the entire output before copying. Flashcards / slides shows one item at a time with an answer reveal.
5. Use **Share teacher content** for a portable exam or worksheet JSON with pictures and solutions. Enter a content author or pseudonym and only choose an open license if you have the necessary rights. Import under Exam Studio. The portable format carries instructional material and audio text. Re-enter print header settings after import.

## From a document

Paste a passage in Source Lab or select a text PDF, DOCX, Markdown or TXT up to 16 MB. For PDF enter a range such as `1-3, 7` before choosing the file. Check the chapter menu and correct the text. Extraction stops at 100 pages or 60,000 characters. For scanned pages start the [local OCR service](INSTALL.md), choose the OCR language and set **PDF OCR** before opening the PDF. **Scan pages without text** retains selectable text. **Scan every selected page** replaces even selectable text with OCR. Confirm the local processing prompt. If you lack the language data, paste a transcript. Check the extracted passage, especially column order. Select **Open text in Listening** for passages up to 4,000 characters. A local English voice must be installed for speech. Adjust speed, stop or replay. Record locally only with permission. Stop, play and discard. Leaving the screen also discards audio.

Draft gap fills using local rules or enter manual questions. The rule removes a word and samples alternatives from the text. It cannot evaluate ambiguity. Change distractors, add pictures and confirm the review before moving on. From Exam Studio present slides for revision, print a worksheet and key, generate a game or use the class workflow.

## In class

1. Choose **Use in class → Use current exam** to freeze a copy. Changing a saved exam later does not change existing activities.
2. Send the **student task** JSON only. Give students the matching version of the `?student` page or a prepared offline installation. A local or desktop copy displays the existing public student link. Check that it serves a compatible build before using it. V6 readers can ignore the additional image field.
3. Open the task in Student, enter a short assigned code, answer and download responses. Send the file to the teacher through an approved private channel. The script can be inspected. Do not rely on secrecy for formal assessment.
4. In the original teacher browser choose the matching activity and import files. Codes are case insensitive. Remove an existing result under Analytics before replacing it. Blank responses score zero. A workbook has Scores and Questions sheets. Keep it private.
5. Under **Classroom → Activity roster** enter the expected student codes separated by spaces, commas or new lines. A code is 1–32 English letters, digits, hyphens or underscores. Check missing and unexpected codes under Analytics. Other students can still submit. If another tab changed the gradebook, reload before retrying.
6. For paper responses, use Scanner for 1–100 questions. For a paper created elsewhere, open **Grade an external paper**, set the number of choices (2–5) and enter the correct letters. Check the sequence and print the matching Grid 2 sheet up to 40 questions. Longer papers use Grid 3. Select and download each sheet page. Keep them together by student code. Check the activity, orientation and page number. Confirm each page in order before saving the full response. Leaving the scanner loses incomplete sets. The external key supports grading only. Keep the original questions for revision. Earlier V8 four-choice activities keep their original format.
7. Choose **Download blank sheet**. Print the blank PNG upright on A4 without cropping. Fill circles completely. Photograph the flat page in even light. For live capture select **Start live camera**, fit all four squares in view and select **Capture for review**. This stops the camera. If camera access fails, choose a JPEG or PNG. Use a newly printed V8 sheet. If alignment fails, reset and tap the four square centers clockwise from the top left. A mismatched or obscured code blocks grading. Verify the activity identifier, every selected answer and the code before confirming. Resolve orange rows including blanks. Even a confident mark can be wrong.

## Create and share a game

In Game Creator enter a title, objective and grade (zero means KG). Add four-option questions and pictures, or use at least four distinct lines such as `Opposite of hot = cold`. Choose quiz, car race, football, typed recall, flashcards, **Build the answer** or **Listen and type**. Select and undo tiles to spell an answer. Dictation requires a local voice for audio and offers a written fallback. Difficulty changes the number of displayed alternatives for choice games. Preview, return, edit and save. Existing exams convert through Create game. Export a game JSON and import it under Game Creator. Review all content on the adult screen before opening Preview game. Teacher files contain solutions. Custom previews never affect child progress.

## Families

Choose Kids Zone or `?kids`. Pip the fox introduces ten worlds. Choose the language, age band, sound and motion settings. The closest activities appear first. Try the recommended level or an unlocked level. Choose Hint for support. Earn two stars to open the next level. There is no time limit, advertising, payment or streak penalty.

In Writing Academy, choose a specific letter to practice it three times or leave Mixed selected. Follow each green starting point and direction mark. For keyboard practice use Show direction and Keyboard step. These guides demonstrate isolated strokes, with contextual Arabic forms for reference. The checks measure path proximity. They cannot assess handwriting quality. Voice exercises provide a text alternative on devices without an installed voice.

Use **Grown-ups** to return to the teacher interface, then **Parents** for a JSON report, reset of one skill or deletion of all progress. The record combines learners on one browser profile. Separate profiles keep siblings independent. Adult confirmation is a navigation prompt. It does not secure stored results against other device users.

## A lesson from planning to revision

1. In **Planner** choose a week and date, enter a class label, unit, objective, activity, homework and assessment. Paste a short passage, then save. Use a lesson as a template to make an independent copy. Use **Draft revision pack** for a matching word list, gaps and text-based true/false statements. Check every substitution. The text export contains teacher material until you remove it.
2. Open the passage in **Source Lab**. Edit any extracted text before drafting. Use the learning objective field and review each source excerpt and answer. For a longer explanation or story see [optional drafting](LOCAL-AI.md). Opening a different tool can discard unsaved text.
3. In **Exam Studio → Edit questions and pictures**, open Review and metadata to tag skills, level, lesson and review status. Review & versions sets counts for each existing skill, level and type combination. Enter a seed and select Prepare versions. Open A, B, C or D, then save the paper and its corresponding key. Switching versions restores that generated version. Save edits first. Reusing the same seed requires the same input set and order.
4. **Design pages** controls paper, orientation, columns, fit, margin, header, logo and footer. Select a prompt to edit it. Drag a question onto another or use Move up/down. A section runs from a heading to the next heading. Use Move section to move its questions together. Enter table cells separated by a vertical bar. Check the preview and resolve fit warnings. Choose Show key for the other layout. Print / PDF uses the browser. Disable automatic headers and use the selected paper at actual size. Confirm the blueprint total before publishing. Weighted activities retain their marks. Analytics supports teacher adjustments in half marks. Export project to keep settings and answers. Choose **Visual PDF** for fixed page images with a searchable word layer or **Editable DOCX** for Word text, pictures and tables. Check page breaks in Word. Select **Apply to exam** to use the design in Studio and export both the paper and key. Without a design, Studio keeps the original export templates.
5. **Presentations** opens the current questions. Select a slide and edit the layout, notes, answer and artwork. Inside the preview use left and right arrows or the navigation buttons. Full screen shows the player only. HTML includes solutions but omits notes. To make editable PowerPoint slides export the teacher deck, install python-pptx 1.0.2, then run `python scripts/slides.py deck.eth.json lesson.pptx` from the repository. Use a new output name. Notes contain solutions. Inspect long text, images and reading order before class.
6. In **Resources**, search by topic, grade or type and preview a built-in resource or a JSON file, inspect contents and attribution, then install. A hash detects damage and duplicate packages. The author and license are supplied by the creator. Never share a private textbook. V7 exams, worksheets and games are converted on import. Re-export to get a V8 resource envelope.
7. For a live quiz see [Classroom Live](CLASSROOM.md). For file-based or scanned submissions, **Classroom → Private gradebook backup** saves a sensitive JSON file with frozen exams, keys and student codes. Restoring replaces the whole activity list after validation and confirmation. Keep an earlier copy private. The planner has a separate backup control. See [data retention](PRIVACY.md).
8. In **Analytics** choose a student code or the class. A missing response means the same code was absent from that activity. It does not prove an assigned task was missed. Ensure codes are consistent across classes before interpreting history. Choose **Build revision paper** for items below 80% correct, then edit them into new examples and distribute after review.

## Recover a workspace

Save edits and close the other tabs using this workspace. If an exam or game has changed in another tab, export your current draft before reloading. Reopen Saved Exams to see the most recent list. Open **Backups → Download private backup**. Keep the file private and check the download. **Inspect backup** validates a file and lists the saved material. **Replace saved workspace** replaces current records. A replaced record can remain in local history. Removing a record during replacement also clears its history. If a restore is pending, keep open drafts and finish recovery in another tab before retrying. Save and verify the additional copy offered before the final confirmation. Larger workspaces use a segmented .ethbackup file. The overall limit defaults to 96 MB and can be set from 16 to 128 MB. Individual document and storage quota limits still apply. Preferences and older revisions are excluded. See [recovery and retention](PRIVACY.md).

## Students

Open the teacher-provided Student page. Use **العربية** or **English** before or during an assignment. The live page has its own switch. You can change the controls without losing a selected answer. Choose your task file, enter the assigned code, answer, then download and privately return your response file. For a live game use the teacher's student link or QR and enter a nickname. Stay in the same browser tab if reconnecting. Use Forget session after the round. Never share your code, other people's answers or pictures of classmates.

## Parents and caregivers

Use separate browser profiles for siblings when possible. Pick a postcard mission or a world. A best result of at least two stars on each mission advances the route. Adjust effects volume, reduced motion or contrast as needed. Choose path tolerance before tracing. Replay a stroke during practice to compare it to the guide. In Listening keep a take for comparison, make another recording, play them by ear and discard both. No pronunciation score is calculated.

### Bilingual Source Lab

For local image recognition install Tesseract with the English and Arabic language files on the teacher computer. Verify that `tesseract --list-langs` lists both `eng` and `ara`, run `npm run ocr` and open http://127.0.0.1:8137/. Choose English + Arabic before importing. The app asks before processing. For PDFs, select the pages and choose whether to scan every selected page or just those without text. Only the last six previews stay visible. The confidence value is the mean of Tesseract's recognized word scores. The warning counts words scoring below 70. Missing words may have no score. Check columns, tables, punctuation, mixed scripts and all draft answers against the source. OCR is unavailable on hosted Pages. Use manual text there.

للجمع بين اللغتين في مختبر المصادر، ثبّت بيانات اللغتين الإنجليزية والعربية محليًا واختر «الإنجليزية والعربية». حدّد الصفحات قبل فتح الملف. راجع الكلمات المنخفضة الثقة وترتيب الأعمدة والأرقام يدويًا، فقد يسقط المحرّك كلمات كاملة. لا تُشارك نصوصًا محمية دون إذن.

### Local speech practice

In Listening, allow the microphone only when you intend to record. Record, stop and listen. The editable transcript works manually without a model on devices supporting recording. Choose **Transcribe locally** and confirm only if you want the last take sent to the optional process on this computer. Edit the draft before use. Discard removes the current audio, comparison take and draft. Navigation ends the session. Do not use recognition for grading or identification.

For this optional feature, install a local FFmpeg build with the PocketSphinx `asr` filter. Create a private directory **outside the repository**. Copy `scripts/speech/practice.arpa` and `scripts/speech/words.dict` there. Place the files from [this small English acoustic directory](https://github.com/cmusphinx/pocketsphinx/tree/f20ff1b7a5db64c5e892a798479e20df86e79a35/model/en-us/en-us) in an `acoustic` subdirectory, including its license. Set `ETH_SPEECH_DIR` to the absolute path of the private directory before starting `npm run speech`. Open http://127.0.0.1:8137/. The server never downloads a model. It accepts a single mono 16 kHz PCM take up to 60 seconds with a 30-second process timeout. No audio files are saved by the adapter.

The supplied practice vocabulary is limited to one through ten and black, blue, brown, green, orange, pink, purple, red, white and yellow. Unrecognized speech may be mapped to a similar-sounding word. The included word list and small language model are original. This is not general dictation or Arabic recognition. Whisper would require a separate model and has not been tested here. For the real-engine test use a build with `flite` as well and run `python tests/speech.py`. Microphone input is simulated in this test.

### Extra writing pages

Open Designer with an exam and expand **Extra writing pages** at the end of the inspector. Add a writing page, then choose an object type. Select a layer to edit its text or percentages, resize it or change its stacking order. The origin is the top left of the printable content between the header and footer. Drag to move with a 5% guide grid or use the numeric controls. The inspector rejects out-of-bounds coordinates. Check for intentional overlaps and shorten text if it cannot fit. Tables use a vertical bar between cells and a new line between rows. The limit is 12 pages with 20 objects each, subject to project size.

Duplicate a page for another exercise. Undo and redo apply to the entire design. Save an editable project or template before distributing. Student HTML, browser print and designed PDF preserve object placement. The editable Word version follows reading order, represents shapes as symbols and can reflow. The answer key omits the writing pages.

### Class progress and code privacy

In Classroom open **Activity roster**. Enter a private class code and short student codes. Save the roster on each assignment. For later assignments copy the most recent roster for that class, inspect changes and save. Copies preserve enrollment as of that assignment. Class codes are case insensitive. Student task files exclude both the class code and the roster.

Select a student for marks earned, marks possible, skills and missing assignments. Missing work is separate from submitted marks. The class CSV includes all codes. Activity history groups unassigned older activities together, so assign explicit class codes before comparing reused student identifiers. Deleting a code affects all activities in the named class, including earlier submissions. It leaves other classes, downloaded files and older backups alone.

### Handwriting practice

In Kids Zone open the handwriting activities and use **Practice form** to try a lowercase version of the current English letter or a joined Arabic example. A dot marks the start of the next stroke. Choose **Show direction**, trace it with a mouse, pen or finger, or use **Keyboard step**. Undo and redo change completed strokes during practice. Return to the assigned form to finish the round. Coverage measures proximity to a model path, without assessing handwriting quality or identity.

## Mark a written paper

In Classroom, expand **Written assessment**. Name the paper and add up to 40 prompts, each with its own skill, marking guide and 1–100 marks. For matching, enter two to six pairs such as `cat|animal` and `red|colour` on separate lines. For a statement, use True or False as its key. For composition, record your rubric. Review the wording before saving.

Choose **Student** for copies with writing space. **Marking guide** includes the private key. Check pagination in the target viewer before printing. Enter a private student code and marks for every response in half-point increments. Confirm the total. Use Analytics to correct marks and export a gradebook. Keep teacher files and the gradebook private. These papers are marked by the teacher on paper and cannot be submitted to the camera or mobile grader.
