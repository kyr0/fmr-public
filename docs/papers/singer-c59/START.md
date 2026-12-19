# Revision 6 · Aron Homberg · 19 December 2026

Open [paper.pdf](paper.pdf) for the archival text or [paper.html](paper.html) for the interactive examples. Both work offline. The PDF carries attachments. A PDF reader that hides attachments can be used alongside the unpacked files.

**Main proof** · [Current axiom audit](supplement/axioms.json) · [Lean statement](supplement/kernel/SingerMaximum.lean) · [Representative theorem](supplement/kernel/Lift59.lean) · [Full replay log](supplement/benchmarks/r4/singer.log)

**Multiplier study** · [Orders 2 to 41](supplement/smaller/smaller_orders.md) · [Order 59](supplement/multiplier/README.md) · [Order-41 witness](supplement/smaller/smaller_orders.jsonl)

Start with the [proof map and replay instructions](supplement/README.md). Run the commands from the supplement directory. The paper distinguishes deductive arguments, machine-checked statements and independent computations. The files require no private research software.

The [open questions](open-questions.json) reproduce the research questions in a machine-readable form. Run `sha256sum -c SHA256SUMS` from the extracted archive root to check its contents.

The optional [historical comparison](supplement/historical/README.md) has a separate audit. It is outside the current proof.

The expanded directory contains all Lean modules for inspection. The replay builds them from the compact sources in the supplement.
