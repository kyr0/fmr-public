# Minimum-cost binary identification with unknown polarity

The paper asks how cheaply an experiment can identify a binary state when
all readings in a block share a fixed, unknown reversal. Theorem 1 covers
noiseless experiments. Theorem 2 allows substitutions on fixed lists.
Theorem 3 gives the adaptive cost with substitutions for **one block**.

## Paper and proof map

Lean names below omit the common `Orientation.` prefix. Start with the
theorem in the middle column, then read the supporting steps on the right.

| Paper | Formal statement or check | What to inspect |
|---|---|---|
| §1 The observation model, (1)–(4) | [Orientation.lean](Orientation.lean), `Model.decode_pair` | `law` applies the block mask. `delta` and `Mixed` record which responses agree. |
| §2 The exact noiseless cost, Theorem 1 | [Orientation.lean](Orientation.lean), `Model.adaptive_iff`, `Model.static_iff` | `Model.imitate` and `Tree.same_run` imply `Model.path_pair`. `Model.pair_price` charges the pair. |
| §§2–3 A cyclic instrument, (5)–(6), Table 1 | [Example.lean](Example.lean), `Circle.shared_budget`, `Circle.cell_budget`, `Circle.independent_impossible` | `forward` and `inverse` prove the geometry. `split_floor` and `zero_floor` exclude cheap disagreements. |
| §3 The distance between states, (7) | [Errors.lean](Errors.lean), `Model.corrects_iff_score` | `distance_counts`, `distance_lower`, `distance_attained` compute D. `midpoint` and `triangle` decide when the two states can share a received word. |
| §4 The price of adversarial errors, Theorem 2 | [Errors.lean](Errors.lean), `Model.robust_static_iff`, `Model.honest_lower` | `score_price` gives the cost bound. `repeat_corrects` attains it for fixed lists. `Follows` keeps an adaptive path intact. |
| §§4–5 Two unknown bits, Theorem 3, (8)–(9) | [OneBlock.lean](OneBlock.lean), `Game.votes_iff` | The reduction below supplies the starting game. `delay` and `last` give lower bounds. `first` and `finish` give the strategy. |
| §5 One error in the cyclic example, (10) | Arithmetic in the paper | Subtract (8) from the fixed budget. The two differences are 2eV and eU. |
| §6 Verification and reproduction, (11) | [OneBlock.lean](OneBlock.lean), `Game.terminal`, `Game.compress`, `Game.expand` | A bit is certified when its lead exceeds the residual allowance. The deficit representation preserves the existence of a strategy. |
| §6 Table 2 and independent checks | [Example.lean](Example.lean), `Circle.shared_errors`, `Circle.cell_errors`, [checks.smt2](checks.smt2), [replay.py](replay.py) | Lean specializes the fixed budgets. The adaptive column substitutes U=3, V=1 into (8). Z3 checks the noiseless example. Python also tests the adaptive formula. |

[Errors.lean](Errors.lean) imports [Orientation.lean](Orientation.lean).
[Example.lean](Example.lean) imports [Errors.lean](Errors.lean).
[OneBlock.lean](OneBlock.lean) depends only on Lean's bundled standard
library. [Audit.lean](Audit.lean) imports Example and OneBlock and lists
the declarations whose axiom dependencies are checked. Neither the solver
answers nor the Python results enter a Lean proof.

## Reproduction

Run from the extracted supplement with Python 3, Lean 4.19.0 and the Z3
executable on the command search path. The tested versions are Python
3.12.16 and Z3 5.5.0. Lean uses its bundled standard library. Python uses
only its standard library. No package installation or download is part of
the replay. If using a Lean version manager, install the pinned toolchain
before running offline.

```sh
python3 replay.py all
```

The optional argument `lean`, `z3` or `data` runs one component alone.
The replay copies the sources and data to a fresh temporary directory,
compiles the four proof modules there, checks the axiom audit and removes
the temporary files on exit. Existing compiled files in the distribution
directory are ignored. A failed check exits with a nonzero status.

| Component | Expected result |
|---|---|
| Lean | 70 named theorems audited. Only `propext`, `Classical.choice` and `Quot.sound` occur. |
| Z3 | 8 queries, including 2 satisfiable witnesses and 6 unsatisfiable counterexample searches. |
| Python | 1,392,400 probes enumerated. Shared minimum 4, cell minimum 5. |
| Python | 60 normalized optima and four raw cyclic optima tested at the proposed budget and at one unit less. |

## From probe lists to distances

For a query x the known response under orientation s is rₛ(x). The
observation is rₛ(x) XOR p(g(x)), where g labels blocks. The unknown mask
p is fixed for the experiment and every assignment of bits to labels is
allowed. A decision tree is finite and deterministic. It must return s for
every admissible history. Prices are nonnegative integers. Each occurrence
of a probe incurs its own price, including repetitions. The model permits
infinitely many available probes and labels.

**Orientation.lean** proves the noiseless result. Write δ(x) = r₀(x) XOR
r₁(x). A mixed pair consists of an agreement x with δ(x) = 0 and a
disagreement y with δ(y) = 1 in the same block. In a history with no such
pair the opposite orientation can imitate the transcript by changing the
mask on exactly the visited disagreement blocks. This works even if the
next query depends on previous answers. Each unchanged reply selects the
same subtree. A budget suffices exactly when it pays for a mixed pair.
The XOR of the two replies and the two baseline bits r₀(x), r₀(y) recovers s.

**Errors.lean** adds at most e adversarial substitutions after masking.
These can affect different occurrences of the same probe independently.
For a fixed query list let n(b,d) count occurrences with block b and δ = d.
The nearest opposite-orientation word, for any starting mask, has distance

```text
D = sum over visited b of min(n(b,0), n(b,1)).
```

`distance_lower` and `distance_attained` prove this identity. The
`Cover` argument is a duplicate-free list containing every visited block.
Unused labels contribute zero. `corrects_iff_score` proves that a decoder
exists exactly when D ≥ 2e+1 by characterizing the intersection of Hamming
balls. Every use of Hamming distance in the decoding problem compares
equal-length words. Different masks of the **same** state need never be
distinguished.

The paper matches opposite classes within each block. Lean proves the
same price bound arithmetically. If C is the cheapest mixed-pair price and
a block has a cheapest agreement of price f, set u = min(f,C) and v = C−u.
Each agreement costs at least u. Each disagreement costs at least v since
it pairs with that agreement. A block with no agreement contributes zero
to D. Summing the resulting bounds gives price ≥ CD in `score_price`.

Repeating an optimal pair 2e+1 times attains C(2e+1). Lean proves decoder
existence through distance. The paper gives a concrete decoder by majority
of pair values, since each bad pair needs at least one substitution.
For adaptive trees `honest_lower` gives C(e+1) on every corruption-free
execution. Reproducing that very word preserves the path. Switching to a
midpoint word might change later questions. The adaptive optimum for
several blocks remains outside this result.

## From probes to the vote game

**The mathematical reduction in §§4 and 6.** Assume one block and both
δ classes. With error bit z on the current occurrence, XOR the received
reply with r₀(x). Equation (1) gives p XOR z on agreements and p XOR s XOR z
on disagreements. The underlying bits p and p XOR s admit all four
assignments. Their XOR recovers s.

To simulate a query x by a cheapest representative y of the same class,
XOR the reply to y with r₀(y) XOR r₀(x) and use the original branch for
that result. For every error pattern this reproduces the original replies
one node at a time without increasing the cost. Conversely, the cheapest
representatives implement the normalized queries exactly. Order their
prices as U ≥ V, exchanging labels if needed.

For each bit take a leading value, breaking ties arbitrarily. The least
number of substitutions consistent with the history is the sum of the two
minority counts. Subtract that sum from e to obtain the residual allowance
r. Choosing the other value of a bit costs its absolute vote lead on top of
this minimum. Only feasible histories are considered. At a tie either reply
creates a lead of one. Otherwise a vote for the leader increases its lead.
A vote against the leader decreases both the lead and r by one and is
possible only if r is positive. This r is the paper's L.

Why can we price a strategy without knowing which values lead? The
leaders themselves are feasible. If reversing just one fits within r,
the opposite parity is also feasible. Otherwise each bit is fixed. The
test for stopping and the possible successor leads therefore depend only
on the two absolute leads and r. At a tie either reply gives the same
successor leads. By induction on tree height, a winning tree supplies the
stop or query choice and a winning subtree for each feasible successor.
Conversely, implement those choices while tracking the actual leaders
for the final output. Infeasible branches can end immediately. This
justifies the recursion even when queries are free.

**The Lean proof begins with `Game.Votes`.** Its terminal test uses
deviations from the leaders. Here parity `false` means the same parity
as the leaders, so the final answer itself can be either bit.

`Game.terminal` checks when the parity is determined. `Game.compress`
and `Game.expand` prove equivalence with a recursion on truncated deficits
max(0,r+1−lead). `Game.votes_iff` proves the exact worst-case budget

```text
max((2e+1)U + V, (e+1)U + (2e+1)V).
```

The attaining strategy asks the expensive bit until one value occurs e+1
times. If i votes dissent, ask the cheaper bit until one value occurs
e−i+1 times. At most e−i substitutions remain. This gives the maximum of
the endpoint costs for i = 0 and i = e. In `Game.delay` the adversary
postpones the final vote needed for the expensive bit. In `Game.last` it
postpones the final vote for whichever bit is last. The first strategy
forces 2e+1 expensive readings and one cheap reading. The second forces
at least e+1 readings of each type and e extra readings at price at least V.

## Cyclic instrument

**Example.lean** uses the literal 20 marks in `instance.json` on a circle
of size 1180. The order of probe coordinates is (shift b, cell t), with
0 ≤ b,t < 1180. Price is 1+b+t. Forward reads membership of t−b modulo
1180 and inverse reads membership of t+b modulo 1180. `forward` and
`inverse` prove the translation identities. `shared_budget` and
`cell_budget` establish the two noiseless thresholds. `independent_impossible`
covers a fixed independent mask per distinct probe. Allowing a fresh flip
on each occurrence also permits every such fixed mask, so impossibility
continues to hold.

| Mask | Agreement | Disagreement | Price | Forward when |
|---|---|---|---:|---|
| Shared | (0,0) | (1,1) | 4 | replies match |
| By cell | (0,1) | (1,1) | 5 | replies differ |

| Substitutions e | Shared static | Shared adaptive | By-cell static |
|---:|---:|---:|---:|
| 0 | 4 | 4 | 5 |
| 1 | 12 | 10 | 15 |
| 2 | 20 | 16 | 25 |
| 3 | 28 | 22 | 35 |

The shared case has U = 3 and V = 1. Its adaptive threshold is 6e+4.

## Independent finite checks

`checks.smt2` expresses cyclic membership, price, block compatibility and
decoding in quantifier-free linear integer arithmetic with constant
modulus. Each query inherits valid coordinates, an agreement and a
disagreement. Each local query is discarded before the next begins.

| Z3 query | Expected | Meaning for this instance |
|---|---|---|
| `shared-below`, `cell-below` | `unsat` | No legal pair costs less than 4 or 5, respectively. |
| `shared-witness`, `cell-witness` | `sat` | The stated coordinates attain those prices. The common assumptions are consistent. |
| `singleton-block` | `unsat` | No single probe has both disagreement values. |
| `shared-decode`, `cell-decode` | `unsat` | Neither stated decoder fails for any state and shared pair polarity. |
| `arbitrary-pair-decode` | `unsat` | Equation (4) has no counterexample among mixed pairs with common polarity. |

`replay.py data` checks the literal mark lists against each other, scans
every shift and cell, and checks the worked data. Its bounded decision-tree
search keeps four separate mismatch counts, one per possible pair of hidden
bits. It tries both query types and requires success on both replies at the
remaining budget. The search uses neither the deficit recurrence nor a
prescribed query order. It tests all 1 ≤ V ≤ U ≤ 5 with 0 ≤ e ≤ 3.
Each predicted budget must win and one unit less must fail. This normalized search
shares the two-bit reduction with the theorem. The paper and the Lean
proof cover zero prices. The search requires strictly decreasing budgets.
The Lean axiom audit checks dependencies of the listed declarations.
Interpreting those statements in the probe model requires the reductions
above.

## Direct search on the marked circle

For each shared adaptive budget in Table 2, `cyclic_feasible` tries the
claimed cost and one unit less. It moves the marks themselves by the
commanded signed shift and tests the designated cell. This uses a different
calculation from tracing the target cell back to its source. For each of
the four possible combinations of direction and shared polarity, the
search tracks the remaining number of errors. A mismatch spends one error
for that combination. A negative allowance excludes it permanently.

A leaf is safe when at most one direction remains possible. Otherwise
each affordable probe is tried, requiring success for both replies. Since
every cyclic probe costs at least one, induction on the remaining money
justifies the recursion. The search uses the supplied marks, fees and
adversarial error model. It does not use either bit normalization or the
vote recursion. For zero through three errors it accepts 4, 10, 16 and
22 and rejects 3, 9, 15 and 21, respectively. These finite checks test the
reduction on this instance. They do not prove it for other inputs.

Table 1 also permits a polarity per shift. The shift-one pair (1,0) and
(1,1) costs five. A cheaper mixed pair would require the price-one
reference (0,0), but shift zero never distinguishes the directions. This
additional example follows by hand from Theorem 1 and the price bound
`Circle.split_floor`. The per-shift minimum is not a separate Lean or Z3
claim. Nor does the search compute a multi-block adaptive optimum.

## Measured replay

One clean replay used Linux 6.18.64 x86-64 on a virtual machine reporting
an AMD EPYC 9V45 processor, nine available logical CPUs and 10,206,448 KiB
of total memory. The executables were Python 3.12.16, Lean 4.19.0 (commit
6caaee842e94, release build) and 64-bit Z3 5.5.0. Run the following in a
clean copy of the supplement with those executables on the search path.

```sh
python3 - <<'PY'
import resource, subprocess, time
start = time.perf_counter()
subprocess.run(["python3", "replay.py", "all"], check=True)
print(time.perf_counter() - start, "s",
      resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss, "KiB")
PY
```

All checks passed in 10.32 seconds of elapsed time. Linux reported
538,988 KiB of peak resident memory for the largest process in the child
tree. This is a single measurement, without installation time or a
controlled cache state. The memory figure does not sum concurrent peaks.
