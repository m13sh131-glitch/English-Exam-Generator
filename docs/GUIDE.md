# Teacher and family guide

## Prepare a lesson

1. Choose a grade, then **Exam Studio**. For an illustrated paper select **Illustrated**, choose a question count and generate. Grade 9 keeps the V6 preference for editorial material when enough items are available under All categories.
2. Expand **Edit questions and pictures**. Edit the stem, choices and correct radio button. Remove ambiguous items. The same answer index is used in the key and classroom activity. Verify that the image still supports the answer after any edit or replacement.
3. Choose **Edit picture** to search by word or category, including “animals” or “school”. Select a library drawing or upload an authorized JPEG or PNG up to 5 MB and 20 megapixels. Zoom and pan to crop uploads. Choose a height from 45 to 180 px and write a useful alternative description. Replacing the picture can change the answer. Some descriptions identify the object directly. Use an equivalent task for students who need a description when naming the picture is the skill.
4. Save before switching grade. Export a PDF or DOCX and its separate answer key. Non-ASCII text may open the browser print dialog. Choose Save as PDF there. Print pagination varies with fonts, margins and printer. Review the entire output before copying. Flashcards / slides shows one item at a time with an answer reveal.
5. Use **Share teacher content** for a portable exam or worksheet JSON with pictures and solutions. Enter a content author or pseudonym and only choose an open license if you have the necessary rights. Import under Exam Studio. The portable format carries instructional material and audio text. Re-enter print header settings after import.

## From a document

Paste a passage in Source Lab or select a text PDF, DOCX, Markdown or TXT up to 16 MB. For PDF enter a range such as `1-3, 7` before choosing the file. Check the chapter menu and correct the text. For OCR on images see [installation](INSTALL.md). Extraction stops at 100 pages or 60,000 characters. Image-only PDFs need a manually supplied transcript. Check the extracted passage, especially column order. Select **Open text in Listening** for passages up to 4,000 characters. A local English voice must be installed for speech. Adjust speed, stop or replay. Record locally only with permission. Stop, play and discard. Leaving the screen also discards audio.

Draft gap fills using local rules or enter manual questions. The rule removes a word and samples alternatives from the text. It cannot evaluate ambiguity. Change distractors, add pictures and confirm the review before moving on. From Exam Studio present slides for revision, print a worksheet and key, generate a game or use the class workflow.

## In class

1. Choose **Use in class → Use current exam** to freeze a copy. Changing a saved exam later does not change existing activities.
2. Send the **student task** JSON only. Give students the matching version of the `?student` page or a prepared offline installation. A local or desktop copy displays the existing public student link. Check that it serves a compatible build before using it. V6 readers can ignore the additional image field.
3. Open the task in Student, enter a short assigned code, answer and download responses. Send the file to the teacher through an approved private channel. The script can be inspected. Do not rely on secrecy for formal assessment.
4. In the original teacher browser choose the matching activity and import files. Codes are case insensitive. Remove an existing result under Analytics before replacing it. Blank responses score zero. A workbook has Scores and Questions sheets. Keep it private.
5. For paper responses, use Scanner for 1–40 questions. Print the blank PNG upright on A4 without cropping. Fill circles completely. Photograph the flat page in even light. Use a newly printed V8 sheet. If alignment fails, reset and tap the four square centers clockwise from the top left. A mismatched or obscured code blocks grading. Verify the activity identifier, every selected answer and the code before confirming. Resolve orange rows including blanks. Even a confident mark can be wrong.

## Create and share a game

In Game Creator enter a title, objective and grade (zero means KG). Add four-option questions and pictures, or use at least four distinct lines such as `Opposite of hot = cold`. Choose quiz, car race, football, typed recall or flashcards. Difficulty changes the number of displayed alternatives for choice games. Preview, return, edit and save. Existing exams convert through Create game. Export a game JSON and import it under Game Creator. Review all content on the adult screen before opening Preview game. Teacher files contain solutions. Custom previews never affect child progress.

## Families

Choose Kids Zone or `?kids`. Pip the fox introduces ten worlds. Choose the language, age band, sound and motion settings. The closest activities appear first. Try the recommended level or an unlocked level. Choose Hint for support. Earn two stars to open the next level. There is no time limit, advertising, payment or streak penalty.

In Writing Academy, choose a specific letter to practice it three times or leave Mixed selected. Follow each green starting point and direction mark. For keyboard practice use Show direction and Keyboard step. These guides demonstrate isolated strokes, with contextual Arabic forms for reference. The checks measure path proximity. They cannot assess handwriting quality. Voice exercises provide a text alternative on devices without an installed voice.

Use **Grown-ups** to return to the teacher interface, then **Parents** for a JSON report, reset of one skill or deletion of all progress. The record combines learners on one browser profile. Separate profiles keep siblings independent. Adult confirmation is a navigation prompt. It does not secure stored results against other device users.

## A lesson from planning to revision

1. In **Planner** choose a week and date, enter a class label, unit, objective, activity, homework and assessment. Paste a short passage, then save. Use a lesson as a template to make an independent copy. Use **Draft revision pack** for a matching word list, gaps and text-based true/false statements. Check every substitution. The text export contains teacher material until you remove it.
2. Open the passage in **Source Lab**. Edit any extracted text before drafting. Use the learning objective field and review each source excerpt and answer. For a longer explanation or story see [optional drafting](LOCAL-AI.md). Opening a different tool can discard unsaved text.
3. In **Exam Studio → Edit questions and pictures**, open Review and metadata to tag skills, level, lesson and review status. Review & versions sets counts for each existing skill, level and type combination. Enter a seed and select Prepare versions. Open A, B, C or D, then save the paper and its corresponding key. Switching versions restores that generated version. Save edits first. Reusing the same seed requires the same input set and order.
4. **Design pages** controls paper, orientation, columns, fit, margin, header, logo and footer. Select a prompt to edit it. Drag a question onto another or use Move up/down. A section runs from a heading to the next heading. Use Move section to move its questions together. Enter table cells separated by a vertical bar. Check the preview and resolve fit warnings. Choose Show key for the other layout. Print / PDF uses the browser. Disable automatic headers and use the selected paper at actual size. Custom marks apply to this printed paper. Digital scores count correct responses. Export project to keep settings and answers. The direct PDF and DOCX buttons in Exam Studio use simpler templates.
5. **Presentations** opens the current questions. Select a slide and edit the layout, notes, answer and artwork. Inside the preview use left and right arrows or the navigation buttons. Full screen shows the player only. HTML includes solutions but omits notes. To make editable PowerPoint slides export the teacher deck, install python-pptx 1.0.2, then run `python scripts/slides.py deck.eth.json lesson.pptx` from the repository. Use a new output name. Notes contain solutions. Inspect long text, images and reading order before class.
6. In **Resources**, preview the built-in lesson or a JSON file, inspect contents and attribution, then install. A hash detects damage and duplicate packages. The author and license are supplied by the creator. Never share a private textbook. V7 exams, worksheets and games are converted on import. Re-export to get a V8 resource envelope.
7. For a live quiz see [Classroom Live](CLASSROOM.md). For file-based or scanned submissions, **Classroom → Private gradebook backup** saves a sensitive JSON file with frozen exams, keys and student codes. Restoring replaces the whole activity list after validation and confirmation. Keep an earlier copy private. The planner has a separate backup control. See [data retention](PRIVACY.md).
8. In **Analytics** choose a student code or the class. A missing response means the same code was absent from that activity. It does not prove an assigned task was missed. Ensure codes are consistent across classes before interpreting history. Choose **Build revision paper** for items below 80% correct, then edit them into new examples and distribute after review.

## Students

Open the teacher-provided Student page. Choose your task file, enter the assigned code, answer, then download and privately return your response file. For a live game use the teacher's student link or QR and enter a nickname. Stay in the same browser tab if reconnecting. Use Forget session after the round. Never share your code, other people's answers or pictures of classmates.

## Parents and caregivers

Use separate browser profiles for siblings when possible. Pick a postcard mission or a world. A best result of at least two stars on each mission advances the route. Adjust effects volume, reduced motion or contrast as needed. Choose path tolerance before tracing. Replay a stroke during practice to compare it to the guide. In Listening keep a take for comparison, make another recording, play them by ear and discard both. No pronunciation score is calculated.
