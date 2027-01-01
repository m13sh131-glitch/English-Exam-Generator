# Privacy and retention

The app has no telemetry, advertising identifiers, accounts, billing or automatic cloud synchronization. A static hosting provider can receive standard HTTP requests for application files. Offline operation follows successful cache installation. External education and repository links leave the app.

| Data | Location and removal |
|---|---|
| Exams and activities | The existing eth5 and eth.classes local storage keys remain in the current browser profile. Delete saved exams individually. Classroom → Manage activity deletes that activity and results. Analytics can remove one response. |
| Games and family progress | eth.games and eth.v7.progress remain local. Use Game Creator deletion and Parents reset. Settings persist separately. Child navigation and pseudonyms provide no authentication. |
| Planner, layout, resources and deck | The eth.workspace IndexedDB database stores current and previous snapshots. Use the corresponding delete or clear control to erase both copies. Removing a single entry can leave it in the recovery revision. Clear site data to erase all local settings, templates and cache after backing up. This can affect other projects on a shared origin. |
| Documents and images | Read locally. Approved items, images and passages can become part of saved projects. Local OCR sends a re-rendered image only to the explicitly enabled loopback process. |
| Audio | Recording takes stay in memory and are discarded when leaving the tool, discarding or closing. Speech synthesis requires a device voice flagged as local. Microphone permission is controlled by the browser or OS. |
| Local models | Only the passage and task you submit go to the optional teacher-machine adapter. The independently installed model service may log requests. See [model instructions](LOCAL-AI.md). |
| Live classroom | The voluntary private listener receives nicknames, teams, tokens and answers and returns question content and standings. The access token stays in the student tab's session storage. Use Forget session, close the session and stop Node. See [network precautions](CLASSROOM.md). |
| Camera and languages | The scanner sends a still image to the local review flow. It stops camera tracks after capture, hiding the page or leaving the tool. Teacher and file assignment language preferences are local. Live student language stays in that tab. |
| Downloads | Backups, slides, teacher packages and games can include solutions, notes or codes. Files remain until deleted by their recipient. Use approved private channels and restrict device access. |

Choose a dedicated browser profile or local installation on a school-managed device. Use arbitrary codes and avoid names, contact details, diagnoses and sensitive content. Follow local retention, consent and safeguarding rules. Deleting data in the app cannot recall files shared with others.

## Private workspace recovery

Open Backups to download a single private file containing current exams, gradebook and optional code rosters, games, practice progress, planner, page design, template, slides and installed resources. Keep it outside shared folders. The digest catches accidental changes only. Import only trusted files. Neither settings nor older revisions are included. For a workspace larger than 12 MB use the individual exports.

Save edits and close other tabs before restoring. Inspect the counts, then save the offered pre-restore copy and verify it before confirming. The app checks for changes since inspection, replaces the listed IndexedDB records in one transaction and rolls back the four legacy storage keys on a reported failure. The two browser storage APIs cannot share an atomic commit across a process crash. Keep the pre-restore file for recovery. Unrelated keys are left alone.
