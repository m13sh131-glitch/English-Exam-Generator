# English Teacher Hub 6 beta

English assessments for grades 1–12. The existing v5.1 question bank, exam editor and exports are included. The bank contains repeated template items and needs grade and curriculum review. Use a pilot class before relying on scores.

## Publish on the existing site

Unzip and upload the files at the repository root. Preserve LICENSE, history and the existing .github folder. This is a static site. No package install is needed for GitHub Pages. Check for V6 BETA and Classroom. Keep a backup of your existing files. For Windows, separately replace .github/workflows/windows-desktop.yml with the companion workflow and run Build Windows Desktop on main. The workflow builds an unsigned x64 installer and has not been run for this beta. The old workflow omits the PDF reader.

## A first class

1. Open Grade 9, Exam Studio, All categories, 40 questions. Generate, check the questions and export the paper and answer key. Choose Use in class, then Use current exam. This creates a frozen activity. Later changes to the exam require a new activity.
2. Under Classroom download the student task JSON and share it with the student link. Students open the link on mobile, choose the file, enter an assigned code, complete the questions and send back the downloaded response JSON. The student view supports installation from compatible browsers served over HTTPS. Open online before attempting offline use. The voice engine can require connectivity.
3. Choose the matching activity before importing one or more responses. A repeated code is rejected. Remove an earlier response under Analytics before accepting a replacement. Codes are case insensitive.
4. For paper, use Scanner and download the blank PNG. Print portrait on A4 without cropping. Up to 40 questions. Keep pages flat and evenly lit. Upload a clear upright photo with all squares visible. Tap the centers clockwise starting at the top left. Check all responses, confirm the activity code visually and enter the student code. Orange marks require a decision. A blank scores zero. Poor lighting, folds and inaccurate taps can cause errors even on green marks. Verify against the original paper.
5. Analytics exports a real XLSX with Scores and Questions sheets. Protect these files. Paper and returned JSON results share a gradebook.

## Source Lab and Listening

Use a selectable-text PDF or TXT file. Extraction is local, limited to 16 MB, 100 pages and 60,000 characters. No OCR. Review extraction and edit drafts. Offline generation removes words from sentences and uses other words as distractors. Check every item for ambiguity. For a listening activity replace the sample script and its question, edit the choices and select the correct radio. Use reviewed questions, then Use in class. Generate new exam replaces the current lesson. Playback uses English speech synthesis on the device and may depend on platform services. The script is inside the student task. This is for practice.

## Optional AI on the teacher PC

Use Node 24. Supply OPENAI_API_KEY and OPENAI_MODEL as private environment variables in the local server process only. Select a Responses-compatible text model available to your API project. Never commit credentials or paste them into the hosted page. Run node server.mjs in the unpacked folder. Open http://127.0.0.1:8137/ and use Source Lab. Only the explicit AI action sends the selected grade and up to 12,000 characters to OpenAI after confirmation. API charges may apply. Remove personal data first. If the provider returns invalid JSON, use manual editing or retry. The key and AI service are not bundled. The static site and installer support local drafts. The local server uses its own browser storage. Return responses on the same teacher device and origin used to create the activity.

## Data and tests

No live sync, authentication or tamper resistance. Avoid names and personal information. Share task files only, never student data in GitHub. Class keys and results are stored in localStorage. Clearing site data loses activities. Keep a private backup of original responses and export scores. Photos stay in memory. Student files omit the answer key. Scripts and questions can be inspected. Use supervised review for formal grading.

Run npm test. For the Node-based integration harness install @napi-rs/canvas@0.1.100 with npm install --no-save and run npm run integration. It uses mock DOM elements and a generated image, and writes test-results.xlsx. Do not publish test output. Browser and physical device checks are still needed.

PDF.js 5.6.205 by Mozilla contributors is distributed in reader.js and worker.js under Apache 2.0. See PDFJS-LICENSE.txt. Existing application code remains under the repository MIT license.
