# The maximum packing of the Singer tile C59 is 24

A proof with coincident projections and a classification of the extremal shift sets

Aron Homberg · 17 December 2026 · Research preprint

- [Singer-C59-Preprint-9878b9d66e.pdf](Singer-C59-Preprint-9878b9d66e.pdf) is the print edition. The attachments panel includes the proofs and data.
- [Singer-C59-Preprint-be0ac02976.html](Singer-C59-Preprint-be0ac02976.html) opens directly in a modern browser, with interactive examples. Its content, styles, scripts, fonts and downloads are embedded. No server or build step is needed.
- [supplement/README.md](supplement/README.md) describes the scope, prerequisites, source files and expected results.
- [citation.bib](citation.bib) cites this paper. [references.bib](references.bib) lists the works it cites.

## Reproduce the results

Install the tools listed in the supplement instructions. From the directory containing this file, run

```sh
cd supplement
python3 run.py
```

For the maximum alone, use `python3 run.py lean` in `supplement`. The kernel checks the statement for the explicit tile. The classification and field-to-tile calculation are separate. The optional historical proof uses native evaluation.

For a source-only alternative, [expanded/](expanded/README.md) contains the same 507 Lean modules emitted during verification. From that directory run `make -j2` with Lean 4.19.0. Begin with [Literal.lean](expanded/Literal.lean) and [Maximum.lean](expanded/Maximum.lean). The compiled comparison proof is not imported.

The supplement directory matches the archive embedded in both editions. Downloading the attachment separately is optional. File annotations may be hidden in browser PDF viewers.

## Integrity

On a system with GNU coreutils, run `sha256sum -c SHA256SUMS` from the directory containing this file. This checks file integrity. Replaying the mathematics requires the command above.
