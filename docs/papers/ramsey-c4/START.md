# Revision 6 · Aron Homberg · 19 December 2026

Open [paper.pdf](paper.pdf) for the archival text or [paper.html](paper.html) for the interactive examples. Both work offline. The PDF carries attachments. A PDF reader that hides attachments can be used alongside the unpacked files.

Start with the [proof map and replay instructions](supplement/README.md). Run the commands from the supplement directory. The paper distinguishes deductive arguments, machine-checked statements and independent computations. The files require no private research software.

The [open questions](open-questions.json) reproduce the research questions in a machine-readable form. Run `sha256sum -c SHA256SUMS` from the extracted archive root to check its contents.

## Reading guide

[The illustrated guide](prospect.md) follows the six-point example in §1 and the 31-slot construction in §4. From the archive root, run `python3 examples/six_points.py` and `python3 examples/circle.py` to check both examples using the Python standard library.

## Results and checks from Revision 4

- §1 gives the stronger path count in [Paths.lean](supplement/Paths.lean). See [the replay log](supplement/replay.log).
- §5 illustrates the two possible four-cycles in [Figure 1](supplement/boundary.svg).
- §§7–8 sharpen the upper and lower constants for a fixed number of colors. The proofs are in the paper. [Finite checks](supplement/verify_weight.py) test the weighted count.
- §9 gives a star Ramsey consequence, with [a 73-vertex example](supplement/star.py) and [the order-125 computation](supplement/example.py).
