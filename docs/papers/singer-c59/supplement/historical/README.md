# Historical Lean comparison

The [current maximum proof](../kernel/SingerMaximum.lean) and its [axiom audit](../axioms.json) are separate from this comparison. To verify the current theorem, run `python3 run.py singer` from the supplement directory.

The earlier search lives in the `CyclicPacking.WindowSearch` namespace. Its [exhaustion theorem](Exhaust.lean) uses `native_decide`. This introduces `Lean.ofReduceBool` into three entries in the [historical axiom audit](axioms.json). The current proof establishes exhaustion in the `CyclicPacking.Kernel539` namespace by kernel reduction.

## Replaying the comparison

Run either command from the supplement directory with Python 3.10+ and Lean 4.19.0 on PATH.

| Command | Scope |
|---|---|
| `python3 run.py conditional` | Verify the implications, leaving exhaustion and completeness of the prefix list as separate hypotheses. |
| `python3 run.py native` | Also evaluate the earlier search with the compiler and check both consequences in [Result.lean](Result.lean). |

Both commands build in an empty temporary directory. They read five shared modules from [lean](../lean/) and the remaining modules from this directory. The source hashes cover both locations. No current maximum theorem imports a module from this directory. Two auxiliary checks, [examples.py](../examples.py) and [check_z3.py](../last/check_z3.py), read the literal prefix list in [Leaves.lean](Leaves.lean).

The archived Lean files retain their original source hashes. References to `kernel/` in their comments start at the supplement directory. The generated root mentioned in [Exhaust.lean](Exhaust.lean) is available as [Root.lean](../../expanded/Root.lean).

## Statements and dependencies

[Audit.lean](Audit.lean) checks definitional equality with the literal packing statement, the witness, rotation with ties, the prefix conditions and the masked search implication. [FinalAudit.lean](FinalAudit.lean) checks the earlier unconditional conclusion against the same expanded proposition.

[Search.lean](Search.lean) constructs compatibility masks in Lean. Bit \(y\) in row \(x\) means that \(y\) follows \(x\) and the two tiles are disjoint. The live mask intersects all chosen rows. Only the next choice must satisfy the current index bound. The child receives the live mask intersected with the selected row, so a later choice can use its larger budget.

[Soundness.lean](Soundness.lean) proves that a successful traversal processes every initially set bit. Fuel exhaustion with a nonempty mask fails, as does reaching a full path. [Controls.lean](Controls.lean) checks both failure modes. [Bridge.lean](Bridge.lean) uses the first 25 shifts of any larger packing. The key statements in namespace `CyclicPacking.WindowSearch` are

```lean
maximumIf : exhausted = true → ExistsPacking 24 ∧ ∀ k : Nat, ExistsPacking k → k ≤ 24
finite    : exhausted = true
no25      : ¬ ExistsPacking 25
optimum   : ExistsPacking 24 ∧ ∀ k : Nat, ExistsPacking k → k ≤ 24
```

[Leaves.lean](Leaves.lean) independently checks the three length-24 prefixes at target 25. Each is legal and blocks every residue, even with no final order or budget restriction. Its theorem `conditional` assumes that these three exhaust all such rooted prefixes. The full proof of `optimum` uses its own Boolean search and requires no prefix list.

[replay.py](replay.py) checks [source hashes](sources.json), treats warnings as errors, and compares each named theorem's axiom set with [axioms.json](axioms.json). The conditional run covers 54 theorems and 30 statement checks, allowing only `propext`, `Quot.sound` and `Classical.choice`. The optional native run covers 57 theorems and 34 checks. Exactly `finite`, `no25` and `optimum` additionally depend on `Lean.ofReduceBool`.
