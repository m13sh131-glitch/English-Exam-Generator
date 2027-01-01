# Audio status

[Clip manifest](evidence/beta.4/audio-manifest.json) lists pausal IPA targets, phoneme inputs, locations, provenance and status. All 418 built-in references are synthetic and unverified. **Zero** have qualified human approval. The count includes 28 names, 196 lessons, 140 words and 54 additional closed syllables.

The offline build used espeakng-loader 0.2.4 with the Arabic voice, phoneme input and FFmpeg. Rebuild with `python scripts/phonics-audio.py` in an environment with those tools. No synthesis libraries or models ship in the app. Noto Naskh Arabic 700 is from @fontsource/noto-naskh-arabic 6.0.1 under the bundled SIL OFL. The generator uses explicit segments because reading the text directly produced letter names for some inputs. It time-scales short and long samples. Duration and decoding tests cannot establish phonetic quality.

Before instructional reliance, have a qualified Saudi Arabic educator compare each clip against its target, especially ج, ظ, emphatic consonants, vowel quantity, shadda, final consonants, hamza, glide sequences and pausal endings. Replace unclear clips with authorized local recordings. Record the source, license and reviewer. A local teacher decision belongs to that workspace only.

## Measured coverage

| Check | Result | What still needs review |
|---|---|---|
| `node --test tests/phonics.mjs` | Unique references and manifest entries matched. All 28 lessons had seven entries and five distinct words. | Check dialect, articulation, vowel quality, diphthongs, case endings and age suitability individually. |
| `python tests/phonics.py` | Chromium decoded all 418 MP3 buffers. Each had a sample above 0.02 in magnitude. In all 84 pairs the short file ended before its long partner. Offline playback, one removed clip, denied permission and a mock take passed. | Whole-file timing includes silence. A signal threshold cannot detect the wrong sound. |
| `python tests/phonics_teacher.py` | Synthetic test recording, upload, required preview and review, custom activity and damaged-backup rejection passed. | An operator can self-attest. No authenticated reviewer identity or independent recording library is bundled. |

Review each ID in the manifest with an independent qualified listener. Log the speaker's permission, source, license, reference, reviewed file digest, result, correction and date in a private record. Use the [Arabic guide](ARABIC-PHONICS-GUIDE.md) to replace a clip. Recheck normal and slow playback and compare each short/long pair in random order. Leave a disputed item pending and model it live. The device's optional spoken instructions use a separate local voice.
