# Complete Lean sources for the literal maximum

With Lean 4.19.0 on PATH and GNU Make, run `make -j2` from a clean extraction of this directory. This route needs only the supplied Lean sources and Lean's bundled standard library. Use `make -j1` to reduce peak memory. A fresh complete run verifies 507 modules.

Begin with [Literal.lean](Literal.lean) for the statement. In [Maximum.lean](Maximum.lean), follow `upperIf` to [Coverage.lean](Coverage.lean) for the implication and `exhausted` to [Root.lean](Root.lean) for the computation. [Rank.lean](Rank.lean) preserves ties. [Rows.lean](Rows.lean) checks compatibility. [Join.lean](Join.lean) explains why all eligible children must be accounted for. The files named Shard and Cluster contain the machine-generated cases. Reading them in order is unnecessary.

The final audit should print

```text
'IndependentStatement.maximum' depends on axioms: [propext, Classical.choice, Quot.sound]
```

The corresponding compact generator and additional checks are in the sibling supplement directory. The old compiler-dependent comparison proof is not imported here.
