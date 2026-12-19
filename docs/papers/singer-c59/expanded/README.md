# Complete Lean sources for the Singer maximum

With Lean 4.19.0 on PATH and GNU Make, run `make -j2` from a clean extraction of this directory. The supplied Lean sources and Lean's bundled standard library suffice. Use `make -j1` to reduce peak memory. A complete run checks 511 modules. No Python, C++ or external library is needed.

Begin with [SingerMaximum.lean](SingerMaximum.lean). It defines the trace tile directly and proves a maximum of 24 both there and on the lifted blocks. [Trace59.lean](Trace59.lean) treats the cubic field and its trace, [Difference59.lean](Difference59.lean) the difference property and the quotient, [Lift59.lean](Lift59.lean) the exact correspondence of intersections and the unique representative of each normalized unit image (`normalized_iff`). The bridge identifies this trace tile with the marks in [Literal.lean](Literal.lean).

In [Maximum.lean](Maximum.lean), follow `upperIf` to [Coverage.lean](Coverage.lean) for the implication and `exhausted` to [Root.lean](Root.lean) for the computation. [Rank.lean](Rank.lean) preserves ties. [Rows.lean](Rows.lean) checks compatibility. [Join.lean](Join.lean) explains why all eligible children must be accounted for. The Shard and Cluster modules cover machine-generated cases.

Confirm that `SingerMaximum.maximum` and `SingerMaximum.projective_maximum` report only the standard axioms `propext`, `Classical.choice` and `Quot.sound`. The external solver, optional historical comparisons and the classification are separate from this proof.
