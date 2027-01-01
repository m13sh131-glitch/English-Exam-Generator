# English Teacher Hub · beta.5 development

## Recovery

The two beta.4 phases ended at 3ba4af0150dd on feature/v8-intelligent-education. Both the remote ref and draft PR #2 matched. The working tree was clean, with no comments on the PR and green CI 53197666739. Main remained at e63f151cce6b. The owner rejected the 418 synthetic references and authorized universal iOS and iPadOS development. The [beta.4 acceptance record](V8-BETA4-REPORT.md), [phonics report](ARABIC-PHONICS-REPORT.md), original matrices and [roadmap](ROADMAP.md) remain the baseline.

## Order of work

1. Check small voice inputs and usage rights. No speech service, paid APIs, billing, automatic large model downloads or signing secrets.
2. Replace the references, verify playback and improve Noura and child interactions.
3. Bundle the shared app locally and build native Apple adapters. Verify the device archive and simulator targets separately.
4. Verify Windows upgrade, PWA, backups and the regression suite. Keep any unverified work explicit. No merge, public deployment or release.

### 01–04, 30–31 · Recover beta.4 and gate compact Arabic voice evaluation on the published license

Recovered both matrices and the matching draft head. Added an isolated public-runner input check with a strict size ceiling and license check.

Verified · Read both workflow pins, parsed YAML and Python, confirmed clean saved head and public GitHub standard-runner eligibility.

Open · No suitable audio approved. Saudi Miro V2 has a restrictive noncommercial license. Microsoft cloud redistribution terms and free access unconfirmed.

Next · Inspect compact MSA metadata and test generated speech and phonetic contrasts before choosing replacements.
