# Packing the order-59 Singer tile

The maximum number of disjoint translates of the specified 20-element tile in the cyclic group of order 1,180 is **24**. At the maximum, exhaustive enumeration finds **8,260 shift sets**, forming **nine translation classes** or **eight classes under translation and inversion**.

The [maximum theorem](kernel/Maximum.lean) is checked in the Lean kernel, including the finite search. Its [independent formulation](kernel/Literal.lean) uses just the twenty residues, ordinary lists, addition and reduction modulo 1,180. The field derivation, classification and last-step optimization have separate checks.

## Reading the proof

| Paper section | Start here | What establishes the claim |
|---|---|---|
| The packing problem | [Literal.lean](kernel/Literal.lean), [Packing.lean](lean/Packing.lean), [Singer.lean](lean/Singer.lean) | Unfold `possible`. A tile collision is a forbidden difference. The exhibited shifts occupy 480 distinct cells. |
| The order-59 construction | [derive_tile.py](derive_tile.py) | Compare the trace recurrence to field multiplication and lifting. This supplies the input to the mathematical problem. |
| The limits of short-gap arguments | [History](history/README.md) | These earlier searches require extra distance assumptions. They explain the change of method. The final proof does not import them. |
| A common origin for all prefix bounds | [Rotation.lean](lean/Rotation.lean), [Transfer.lean](lean/Transfer.lean), [Rank.lean](kernel/Rank.lean) | Rotate at maximum excess, translate the pivot to zero and sort equal coordinates. All deadlines still hold. |
| Exhaustion and the extremal classes | [Rows.lean](kernel/Rows.lean), [Coverage.lean](kernel/Coverage.lean), [enumerate.cpp](enumeration/enumerate.cpp) | A hypothetical packing must survive every step of the search. The target-24 enumeration separately counts the classes. |
| Formal verification and reproduction | [Join.lean](kernel/Join.lean), [Maximum.lean](kernel/Maximum.lean), [check_witness_z3.py](check_witness_z3.py), [check_z3.py](last/check_z3.py) | Inspect the joins and final axiom list. The solver checks concrete cells and an auxiliary hitting-set problem. |

### Why the certificate covers every branch

Read `closed n i m` in [Branch.lean](kernel/Branch.lean) as “there is no legal continuation of length `n` starting at index `i` with candidates in mask `m`.” Only the implication from a successful check to nonexistence is needed. A path reaching zero remaining choices disproves exclusion, so the recursion returns false there. With choices left and no eligible successor the branch closes.

For example, the four shifts 0, 295, 590 and 885 project to zero. Their remainders modulo four are 0, 3, 2 and 1. The certificate orders them as 0, 885, 590, 295. Sorting by shift instead gives the order used in the published enumeration data. The same subsets qualify because ties have the same projected value. The Z3 index sets use **enumeration order**.

The rank is four times the projection plus that remainder. To understand the two packed integers in [Core539.lean](kernel/Core539.lean), read `row_mem` and `visited` first. The row table is checked against every offset and every possible remainder. The bit-selection table is a hint. If it picks a wrong bit, the visit still has to clear every live bit and prove every selected branch. A nonempty mask when the traversal runs out of steps fails the check.

[plan.py](kernel/plan.py) partitions the finite search. [split.py](kernel/split.py) emits 49,096 terminal theorems in 480 batches with at most 4,600 search nodes per theorem. [merge.py](kernel/merge.py) emits 4,432 internal joins. Each join must consume all the required children with the exact next masks. The generated Root module establishes exhaustion starting from the actual row of zero. The reduction from this root to the mathematical statement is in [Coverage.lean](kernel/Coverage.lean). Neither a generator's count nor an external solver verdict is a proof premise.

## Reproduction

Run these commands from this directory. The first uses only the Python standard library. The second runs the full verification, including the first group. The optional third command runs the projection sensitivity experiment.

```sh
python3 run.py derive examples python last
python3 run.py
python3 run.py comparisons
```

[run.py](run.py) accepts one or more check names, creates fresh temporary builds and stops on a discrepancy. No generated proof object or executable is required. Use Python 3.10 or later. A full run also needs Lean 4.19.0 with its bundled Std library, a GCC- or Clang-compatible C++20 compiler and the Python package `z3-solver`. Set `CXX` to a compiler executable if `c++` is unavailable. The checks were tested on Linux with Python 3.12.16, GCC 14.2.0 and Z3 5.5.0. Keep the text files in their original UTF-8 encoding with LF line endings.

To install the tested solver in a fresh Python environment and check tool versions, run

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install z3-solver==5.5.0.0
lean --version
"${CXX:-c++}" --version
```

| Check name | Extra dependency | Result checked |
|---|---|---|
| `derive` | None | Trace sequence, normalized set, quotient and lifted witness |
| `examples` | None | Agreement of literal inputs and prefixes, worked examples |
| `lean` | Lean | Full kernel proof of the literal maximum |
| `native` | Lean | Earlier compiler-dependent comparison proof |
| `conditional` | Lean | Earlier comparison proof with exhaustion assumed |
| `enumerate` | C++20 | Both searches, orbit classification and retrospective multiplier screen |
| `independent` | C++20 | Second enumeration, orbit expansion and a quotient search |
| `python` | None | Full target-25 search in relative coordinates |
| `history` | Lean | Earlier gap covers and their finite proofs |
| `last` | None | Complete final-step histograms by two methods |
| `z3` | Z3 for Python | Literal witness and all minimum final-step index sets |
| `comparisons` | C++20 | Optional capped runs for 21 multipliers |

The default run omits `conditional`, `native` and `comparisons`. To check **only the theorem** run `python3 run.py lean`. No C++ compiler, Z3 package, network access or external proof library is needed for that command. The first verification takes time because it checks the entire search. The default is two parallel jobs. For a machine with less memory use `python3 kernel/verify.py --jobs 1`. For a copy of the complete expanded proof use `python3 kernel/verify.py --jobs 4 --emit expanded` with a fresh destination. The expanded directory contains 507 Lean source files. Each build starts clean.

Look for `IndependentStatement.maximum` at the end of the run. Its transitive dependencies must be exactly `propext`, `Classical.choice` and `Quot.sound`. An interrupted or failed run does not count as verification.

## From the cubic to 20 residues

[derive_tile.py](derive_tile.py) uses trial division to verify primality of 59 and 3,541, then checks that the cubic \(t^3-t-8\) has no root modulo 59. In the resulting field, write \(\theta\) for the residue of \(t\). Two computations agree at every index \(0\le j<3541\).

1. Start with \(S_0=3, S_1=0, S_2=2\) and iterate \(S_j=S_{j-2}+8S_{j-3}\) modulo 59.
2. Compute \(x=\theta^j\) by multiplication in the basis \(1,\theta,\theta^2\). Sum \(x+x^{59}+x^{59^2}\) by repeated squaring and compare all three coefficients with \((S_j,0,0)\).

Dividing each nonzero coefficient vector by its first nonzero entry gives 3,541 different projective representatives before \(\theta^{3541}=8\). The 60 trace-zero labels form \(D\). The program checks that each nonzero difference occurs once, multiplication by 59 preserves \(D\), and the sum of its elements vanishes modulo 3,541. Adding an offset \(a\) changes the sum by \(60a\), so only zero preserves normalization.

The powers of 7 visit all 3,540 units, with \(7^{1180}\equiv59\pmod{3541}\). Taking the base-7 logarithm modulo 1,180 identifies each orbit under multiplication by 59. The [derivation data](data/derivation.json) give \(D\), its 20 triples in tile order, and the resulting list `C59`. Every one of the 3,540 scalings agrees with the lift of the corresponding translate. There are 1,180 distinct scaled sets. The 24-copy witness occupies 480 quotient cells and lifts to 1,440 distinct labels. These finite checks concern this particular construction.

## What Lean proves

[Packing.lean](lean/Packing.lean) equates disjointness with avoidance of all differences of tile marks. [Singer.lean](lean/Singer.lean) checks the literal tile and the witness

\[
B=\{0,13,34,44,264,274\}+\{0,295,590,885\}.
\]

The lower bound uses kernel reduction. [Audit.lean](lean/Audit.lean) expands the target into a list of distinct residues in range whose translated lists have no cell in common. It checks definitional equality with `CyclicPacking.ExistsPacking`, both literal lists, the rotation with ties, the prefix conditions and the masked search implication. [FinalAudit.lean](lean/FinalAudit.lean) checks the unconditional conclusion against the same expanded proposition.

### Ordering with ties

Put \(p(x)=11x\bmod295\) and \(r(x)=44x\bmod1180=4p(x)\). For a nonempty packing, sort the projections with multiplicity as \(y_i\). Extend by \(y_{i+k}=y_i+295\). The score \(ky_i-295i\) is periodic. Its maximum occurs at the first member of some equality group, since the score strictly decreases inside that group. From a maximizing index \(a\), the differences satisfy

\[
0\le y_{a+i}-y_a\le \lfloor295i/k\rfloor \qquad(0\le i<k).
\]

[Rotation.lean](lean/Rotation.lean) proves this bound through the wrap. [Transfer.lean](lean/Transfer.lean) subtracts the pivot shift and sorts tied projections by the translated shift. The projection values are unchanged by this last sort, and zero comes first. The resulting [window](lean/Window.lean) orders shifts by \((r(x),x)\) and imposes \(kr(x_i)\le1180i\). The converse recovers a packing. Requiring strict projection increase alone would discard five maximum classes.

For example, the witness above has a maximizing pivot at index 4, shift 274. Its normalized list has projections \(0,15,79,125,185,231\), each four times. It is the first of the three target-25 prefixes of length 24. [Examples](data/examples.json) also give a target-24 solution that violates the target-25 bound only at index 23. [examples.py](examples.py) checks these identities against the Lean lists and the enumeration.

### Earlier comparison proof and audit

[Search.lean](lean/Search.lean) constructs compatibility masks in Lean. Bit \(y\) in row \(x\) means that \(y\) follows \(x\) and the two tiles are disjoint. The live mask intersects all chosen rows. Only the next choice must satisfy the current index bound. The child receives the live mask intersected with the selected row, so a later choice can use its larger budget.

[Soundness.lean](lean/Soundness.lean) proves that a successful traversal processes every initially set bit. Fuel exhaustion with a nonempty mask fails, as does reaching a full path. [Controls.lean](lean/Controls.lean) checks both failure modes. [Bridge.lean](lean/Bridge.lean) uses the first 25 shifts of any larger packing. The key statements in namespace `CyclicPacking.WindowSearch` are

```lean
maximumIf : exhausted = true → ExistsPacking 24 ∧ ∀ k : Nat, ExistsPacking k → k ≤ 24
finite    : exhausted = true
no25      : ¬ ExistsPacking 25
optimum   : ExistsPacking 24 ∧ ∀ k : Nat, ExistsPacking k → k ≤ 24
```

[Leaves.lean](lean/Leaves.lean) independently checks the three length-24 prefixes at target 25. Each is legal and blocks every residue, even with no final order or budget restriction. Its theorem `conditional` assumes that these three exhaust all such rooted prefixes. The full proof of `optimum` uses its own Boolean search and requires no prefix list.

[replay.py](lean/replay.py) checks [source hashes](lean/sources.json), treats warnings as errors, and compares each named theorem's axiom set with [axioms.json](lean/axioms.json). The conditional run covers 54 theorems and 30 statement checks, allowing only `propext`, `Quot.sound` and `Classical.choice`. The optional native run covers 57 theorems and 34 checks. Exactly `finite`, `no25` and `optimum` additionally depend on `Lean.ofReduceBool`.

## Enumeration and classification

The first two lines of [enumeration.jsonl](data/enumeration.jsonl) record all level counts and every path of length 24. The root counts as one shift and has depth zero. Different target sizes impose different bounds.

| Target | Prefixes including root | Length 24 | Length 25 |
|---|---:|---:|---:|
| 25 | 35,967,460 | 3 | 0 |
| 24 | 143,452,303 | 11 | — |

The [first C++ program](enumeration/enumerate.cpp) uses forbidden differences and explicit deadline masks. The [second C++ program](independent/enumerate.cpp) intersects occupied cells directly and bounds ranks by \(4(\lfloor295i/k\rfloor+1)\), exclusive. Both traverse later compatible ranks. The [second verifier](independent/verify.py) compares every count and every ordered path. It also finds the two fourfold-periodic classes by searching directly modulo 295.

The [Python search](enumeration/relative.py) instead records offsets from the latest shift. Taking offset \(d\) rotates the mask by \(d\) and intersects it with the original permissions. A positive projected step must fit the remaining budget without wrapping. A zero step in projection must increase the actual shift. This check covers the entire target-25 traversal.

[Orbit verification](enumeration/audit.py) chooses the least sorted translate of each solution and expands it through all 1,180 translations. The nine orbits are disjoint, with sizes \(295,295,590\) and six times \(1180\). Every set occupies 480 distinct cells. Inversion preserves compatibility because the forbidden differences are symmetric. It exchanges classes 0 and 1 and fixes the other seven. [orbits.json](data/orbits.json) uses zero-based indices throughout. The enumeration establishes completeness of this classification. Checking just the listed sets establishes their validity.

## Why multiplier 44 was tested

The last two lines of [enumeration.jsonl](data/enumeration.jsonl) describe a retrospective screen. For each multiplier 1 through 590, rank allowed unsigned gaps by projected circular distance, breaking ties by the gap. Exclude the first 16 and stop after 32,000 prefixes. Only 44 finishes, at 31,978. The Python audit repeats that restricted search using literal tile intersections.

The two exact runs above use neither exclusions nor a cap. The [optional comparison](data/comparisons.txt) uses no exclusions and caps each of 21 multipliers at 35,967,460 prefixes. Only 44 finishes within this allowance. A truncated run gives no existence conclusion. The [gap-cover calculations](history/README.md) document earlier conditional searches.

## The last extension

The [last-step analysis](last/README.md) asks how many common prefix positions suffice to reject every surviving candidate. Its minimum of 11 applies to the fixed three prefixes with the search order imposed. [check_witness_z3.py](check_witness_z3.py) separately verifies the 24-shift lower bound by constraining 480 integer residues to be distinct. Neither Z3 calculation supplies a premise to Lean.
