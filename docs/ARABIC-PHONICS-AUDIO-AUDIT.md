# Audio status

[Clip manifest](evidence/beta.5/audio-manifest.json) lists pausal IPA targets, phoneme inputs, locations, provenance and status. All 418 built-in references and 14 guidance prompts are synthetic and unverified. **Zero** have qualified human approval. The count includes 28 names, 196 lessons, 140 words and 54 additional closed syllables.

[Signal results](ARABIC-AUDIO-QUALITY-REPORT.md) and [license record](ARABIC-AUDIO-LICENSES.md) cover the new offline voice. The app ships MP3s only. Optional authoring requires NumPy, ONNX Runtime 1.22.1, Node and FFmpeg. From the repository root, explicitly fetch the small verified inputs with `python scripts/voice-inputs.py /tmp/nabra` or supply a local folder. Then run `python scripts/phonics-audio.py /tmp/nabra` only to replace the whole bank. New renders can differ due to stochastic excitation. Repeat signal measurement and review. Do not transfer approvals between digests.

Before instructional reliance, have a qualified Saudi Arabic educator compare each clip against its target, especially ج, ظ, emphatic consonants, vowel quantity, shadda, final consonants, hamza, glide sequences and pausal endings. Replace unclear clips with authorized local recordings. Record the source, license and reviewer. A local teacher decision belongs to that workspace only.

## Measured coverage

| Check | Result | What still needs review |
|---|---|---|
| `node --test tests/phonics.mjs` | Unique references and manifest entries matched. All 28 lessons had seven entries and five distinct words. | Check dialect, articulation, vowel quality, diphthongs, case endings and age suitability individually. |
| `python tests/phonics.py` | Chromium decoded all 418 MP3 buffers. Each had a sample above 0.02 in magnitude. In all 84 pairs the short file ended before its long partner. Offline playback, one removed clip, denied permission and a mock take passed. | Whole-file timing includes silence. A signal threshold cannot detect the wrong sound. |
| `python tests/phonics_teacher.py` | Synthetic test recording, upload, required preview and review, custom activity and damaged-backup rejection passed. | An operator can self-attest. No authenticated reviewer identity or independent recording library is bundled. |

Review each ID in the manifest with an independent qualified listener. Log the speaker's permission, source, license, reference, reviewed file digest, result, correction and date in a private record. Use the [Arabic guide](ARABIC-PHONICS-GUIDE.md) to replace a clip. Recheck normal and slow playback and compare each short/long pair in random order. Leave a disputed item pending and model it live.
