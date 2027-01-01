# Audio status

[Clip manifest](evidence/beta.4/audio-manifest.json) lists pausal IPA targets, phoneme inputs, locations, provenance and status. All 418 built-in references are synthetic and unverified. **Zero** have qualified human approval. The count includes 28 names, 196 lessons, 140 words and 54 additional closed syllables.

The offline build used espeakng-loader 0.2.4 with the Arabic voice, phoneme input and FFmpeg. Rebuild with `python scripts/phonics-audio.py` in an environment with those tools. No synthesis libraries or models ship in the app. Noto Naskh Arabic 700 is from @fontsource/noto-naskh-arabic 6.0.1 under the bundled SIL OFL. The generator uses explicit segments because reading the text directly produced letter names for some inputs. It time-scales short and long samples. Duration and decoding tests cannot establish phonetic quality.

Before instructional reliance, have a qualified Saudi Arabic educator compare each clip against its target, especially ج, ظ, emphatic consonants, vowel quantity, shadda, final consonants, hamza, glide sequences and pausal endings. Replace unclear clips with authorized local recordings. Record the source, license and reviewer. A local teacher decision belongs to that workspace only.
