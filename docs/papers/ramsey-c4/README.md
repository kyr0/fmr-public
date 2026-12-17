# The minimum maximum degree of multicolor Ramsey co-critical graphs for the four-cycle

Disjoint Singer sets and a cube-root bound for every fixed number of colors

Aron Homberg · 17 December 2026 · Research preprint

- [Ramsey-C4-Preprint-878a90320d.pdf](Ramsey-C4-Preprint-878a90320d.pdf) is the print edition. The attachments panel includes the proofs and data.
- [Ramsey-C4-Preprint-eb3d3755d6.html](Ramsey-C4-Preprint-eb3d3755d6.html) opens directly in a modern browser, with interactive examples. Its content, styles, scripts, fonts and downloads are embedded. No server or build step is needed.
- [supplement/README.md](supplement/README.md) describes the scope, prerequisites, source files and expected results.
- [citation.bib](citation.bib) cites this paper. [references.bib](references.bib) lists the works it cites.

## Reproduce the results

Install the tools listed in the supplement instructions. From the directory containing this file, run

```sh
cd supplement
python3 replay.py
```

The paper supplies the complete mathematical argument. The Lean modules check the stated steps, including the multiplier construction from a base Singer set, conditional degree estimates and the arithmetic for two block sizes. Field existence, the extremal theorem and the assembly of the graph proof are external inputs.

The supplement directory matches the archive embedded in both editions. Downloading the attachment separately is optional. File annotations may be hidden in browser PDF viewers.

## Integrity

On a system with GNU coreutils, run `sha256sum -c SHA256SUMS` from the directory containing this file. This checks file integrity. Replaying the mathematics requires the command above.
