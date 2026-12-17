# Minimum-cost binary identification with unknown polarity

Optimal probe pairs and the value of adaptation under adversarial errors

Aron Homberg · 17 December 2026 · Research preprint

- [Binary-Probes-Preprint-6f985e77ad.pdf](Binary-Probes-Preprint-6f985e77ad.pdf) is the print edition. The attachments panel includes the proofs and data.
- [Binary-Probes-Preprint-20d6566ac1.html](Binary-Probes-Preprint-20d6566ac1.html) opens directly in a modern browser, with interactive examples. Its content, styles, scripts, fonts and downloads are embedded. No server or build step is needed.
- [supplement/README.md](supplement/README.md) describes the scope, prerequisites, source files and expected results.
- [citation.bib](citation.bib) cites this paper. [references.bib](references.bib) lists the works it cites.

## Reproduce the results

Install the tools listed in the supplement instructions. From the directory containing this file, run

```sh
cd supplement
python3 replay.py
```

The one-block Lean proof starts with the recursion on vote counts. The paper derives this recursion from raw probes. The exact adaptive result with errors applies to one shared polarity. The fixed-list formula permits many blocks.

The supplement directory matches the archive embedded in both editions. Downloading the attachment separately is optional. File annotations may be hidden in browser PDF viewers.

## Integrity

On a system with GNU coreutils, run `sha256sum -c SHA256SUMS` from the directory containing this file. This checks file integrity. Replaying the mathematics requires the command above.
