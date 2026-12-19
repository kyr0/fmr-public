# Revision 7 · Aron Homberg · 19 December 2026

Open [paper.pdf](paper.pdf) for the archival text or [paper.html](paper.html) for the interactive examples. Both work offline. The PDF carries attachments. A PDF reader that hides attachments can be used alongside the unpacked files.

Start with the [proof map and replay instructions](supplement/README.md). Run the commands from the supplement directory. The paper distinguishes deductive arguments, machine-checked statements and independent computations. The files require no private research software.

The [open questions](open-questions.json) reproduce the research questions in a machine-readable form. Run `sha256sum -c SHA256SUMS` from the extracted archive root to check its contents.

## Reading guide

- §§1–5 give the original model and its three main theorems. [Bridge.lean](supplement/Bridge.lean) connects raw experiments to the game. [Example.lean](supplement/Example.lean) proves all cyclic prices in Table 2.
- §§6–10 answer both questions from revision 3 and give a weighted extension. These are written proofs, accompanied by independent finite checks. The two illustrations are [the adaptive policy](supplement/decision.svg) and [the batch counts](supplement/batches.svg).
- §11 describes the formal scope and reproduction commands. [replay.log](supplement/replay.log) records the measured run. §12 gives further questions.
