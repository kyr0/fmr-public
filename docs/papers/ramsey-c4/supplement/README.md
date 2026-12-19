# Disjoint Singer sets and Ramsey co-critical graphs

Supplement to *The minimum maximum degree of multicolor Ramsey co-critical
graphs for the four-cycle*. Section, theorem and equation numbers below refer
to that paper. Theorem 2 supplies the blocks for the upper bound in Theorem 1.
The lower bound is independent of the construction.

## From the paper to the proofs

| Paper | Source and entry points | What to check |
| --- | --- | --- |
| §1 The degree problem, Theorem 1, (1)–(2) | [Blocks.lean](Blocks.lean) · `obstruction`, `reach`, `lower` | Failed insertion with the old colors fixed gives a three-edge walk. Counting endpoints gives (2). |
| §1 Color-specific count following (2) | [Paths.lean](Paths.lean) · `nonbacktracking`, `lower` | Require failed insertion in every color. Count first steps by their unique color and exclude immediate reversals at the next two steps. |
| §2 A sequence of cyclic difference sets, Theorem 2, (3)–(6) | [Singer.lean](Singer.lean) · `BaseSinger`, `reduce_exp`, `stable`, `avoids`, `fixed_ratio` | For the powers of five, given the base set and trace laws, exponent reduction preserves trace zero, multiplication by p preserves membership and the zero label is absent. The ratio (5) is proved separately. |
| §3 Disjointness under multiplication, (7)–(8) | [Orbit.lean](Orbit.lean) · `collapse`, [Cyclic.lean](Cyclic.lean) · `third`, [Sidon.lean](Sidon.lean) · `transport`, `disjoint`, [Singer.lean](Singer.lean) · `build`, `unbounded_packing` | Each multiplier is a bijection. The images preserve size and perfect differences. A shared mark contradicts uniqueness in the base set. |
| §4 From cyclic sets to colored blocks, (9) | [Blocks.lean](Blocks.lean) · `sumGraph`, `sum_free`, `seed` | The sum rule gives one admissibly colored block. The count (9) is proved on paper. |
| §4 Eight colors at order 125, Table 1 | [example.py](example.py) · `trace_set`, `check_perfect`, `check_z3`, `run` | The field calculation checks the images. Z3 separately tests the 36 coefficients for this modulus. |
| §5 Degree control under recoloring, (10) | [Blocks.lean](Blocks.lean) · `Full`, `tight`, `cross`, `degree` | Given the block totals, individual bounds and equality implications, each outside vertex has at most two neighbors per block per color. |
| §6 Two block sizes for every large graph, (11)–(14) | [Bounds.lean](Bounds.lean) · `bracket`, `greedy`, `scale_bound`, `available` | Choose two orders and bound the degree expression for every integer $n\ge q_0^6$. The paper concludes eventual incompleteness and (1). |
| §7 A linear coefficient in the number of colors | Equations (15)–(17) | The paper uses prime distribution and three block sizes. The two-size Lean bound is separate. |
| §8 A weighted count of three-step walks | [verify_weight.py](verify_weight.py) | Check the finite inequalities by exact integer arithmetic. The universal proof is on paper. |
| §9 Four-cycles versus a star | [star.py](star.py), [example.py](example.py) | Check the constructions at orders 8 and 125. The upper bound uses the extremal inequality quoted in §9. |

The namespace matches the filename without `.lean`. For example, search for
`theorem cross` in [Blocks.lean](Blocks.lean) to read `Blocks.cross`.
[Cover.lean](Cover.lean) supports two different counts. In §§1 and 5,
`Cover.cover` bounds a list of distinct vertices by a covering list that
may repeat vertices. In §3, `Cover.onto` turns injectivity on a finite
enumerated set into surjectivity.

## Replay

The tested versions are Lean 4.19.0 with its standard library, Python 3.12.16 and
the Python package `z3-solver==5.5.0.0` (Z3 5.5.0). With Lean 4.19.0 on the
executable search path, run the following from this directory.

```sh
python3 -m pip install z3-solver==5.5.0.0
python3 replay.py
```

The second command compiles all eight Lean files in a fresh temporary directory,
treats warnings as errors, checks the axiom reports for fourteen named results and
runs the separate finite examples and walk tests. It requires no network access. The only permitted axiom
dependencies are `propext`, `Classical.choice` and `Quot.sound`. Run
`python3 example.py` to check the numerical instance alone.

The reports in [replay.py](replay.py) describe logical dependencies.
Hypotheses such as `Singer.BaseSinger` are arguments of theorems and will
not appear in an axiom report. Python and Z3 run after Lean and supply
no assumptions to it.

### Measured replay

One clean replay of the commands after installation succeeded in **7.85 s**
on Linux 6.18.64 x86-64, AMD EPYC 9V74, with nine logical CPUs visible
and 9.73 GiB of reported RAM. Lean reported release commit
`6caaee842e94`. All eight modules and fourteen axiom checks passed, followed
by the [finite tests](replay.log). Linux reported **507,748 KiB** (about 496 MiB)
as the largest child peak resident set size. This is a per-process high
water mark, not a simultaneous total. The run used fresh module outputs,
without flushing the operating system cache. Timing excludes installation.

To measure wall time and peak child memory on Linux from this directory, run

```sh
python3 - <<'PYTHON'
import resource
import subprocess
import time
start = time.perf_counter()
subprocess.run(["python3", "replay.py"], check=True)
print("elapsed seconds", time.perf_counter() - start)
print("peak KiB", resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss)
PYTHON
```

## How the proofs fit together

### Theorem 2 and the two invertibility arguments

Theorem 2 permits every prime power $p\equiv2\pmod3$. The theorem
`Cyclic.cyclic` proves conditional disjointness and perfect differences
for arbitrary $p$ with this residue, given omission of zero, stability
and perfect differences in the base. The field step is mathematical.
The specialization used by the Lean field interface is as follows.

Fix $e=3^s$, $p_j=5^{2j+1}$, $q_j=p_j^e$ and $N(q)=q^2+q+1$.
In Lean, $i$ in `Fin r` ranges from $0$ to $r-1$. Its multiplier is
$1-p_j^{i+1}$. The integer $p_j$ can be composite.

Set $p=p_j$, $q=q_j$ and $N=N(q)$. The paper computes the order of $p$
modulo each prime divisor of $N$. Lean works with the orbit of a residue
$x$ modulo $N$ itself.
By `Cyclic.period`, $p^{3e}x=x$. If $p^i x=x$ for some $0<i<3e$,
`Orbit.collapse` gives $p^e x=x$. Then $qx=x$ implies $Nx=3x=0$.
Since $N$ has remainder one modulo three, this forces $x=0$
(`Cyclic.third`). Thus a multiplier can kill only zero.

For (8), stability places both ordered pairs in the base set. Their common
difference is nonzero, so uniqueness identifies the first entries and
the second entries. A repeated value of $p^i x$ at distinct valid exponents
would yield the forbidden short period (`Sidon.distinct`). This last step
needs no assumption that the mark $x$ is a unit.

`Singer.build` works at one index $j$ for $r<3e$. Under the family of
base hypotheses, `Singer.unbounded_packing` chooses $s$ once for each $r$
before any lower threshold on the order is specified. The fixed ratio
$5^{2e}$ in `Singer.fixed_ratio` therefore remains constant as $n$ varies.

### Inputs supplied by the paper

- `Singer.BaseSinger` assumes operations satisfying `Singer.Laws`, a nonzero
  $w$ with $w^{q^3}=w$, nonvanishing $1+1+1$, additivity of fifth powers and the
  size and perfect-difference property of the base trace-zero set. The proofs
  derive omission of zero and stability under multiplication by $p_j$. The
  construction of the finite field and the base Singer theorem are external.
- `Blocks.Full` concerns one block of an arbitrary admissible coloring.
  It assumes a list of distinct vertices, at most $m$ **oriented** internal
  edges per color and at least $rm$ in total. Equality for a color must imply
  internal degree at most $d$ and an internal common neighbor for every
  distinct nonadjacent pair in that color. The paper supplies these premises
  from the seed count, containment after extending the graph and
  [Füredi (1996), Theorem 1, p. 2](https://www.renyi.hu/~furedi/PUBS3/furedi_148_C4-free_JCTB1996.pdf#page=2)
  for the upper bound and [Füredi (1988), Theorem 3, p. 3](https://www.renyi.hu/~furedi/PUBS3/furedi_148c_C4from1988.pdf#page=3)
  for the classification when $q>25$. This is an unpublished manuscript, revised in 1990. Every block used for degree control has $q\ge125$. The independent order-8 star example uses no rigidity result.
  The common-neighbor implication is [Attwa et al., Proposition 4.2, pp. 17–18](https://arxiv.org/pdf/2612.23273v1#page=17).
  For a block of order $q$, take
  $m=(q+1)(N(q)-1)$ and $d$ at least $q+1$.
- Under these premises Lean proves equality for each color and at most two
  neighbors of any outside vertex per block and color. For $k$ disjoint
  blocks and a residual list of length $l$ covering the remaining vertices,
  the degree bound is $r(d+2k)+l$.
- `Blocks.lower` assumes a four-cycle-free coloring in the monochromatic
  sense, one color in which adding any missing edge fails, and neighbor lists
  of length at most $D$ covering all neighbors. It gives $n\le 1+D+D^2+D^3$.
  Co-criticality implies the required failure even with the old colors fixed.
  To see why the implication is one-way, take a path of three red edges
  with two colors available. Closing it in red fails, but changing one
  old edge to blue gives an admissible coloring. In `example.py`,
  `check_recoloring` enumerates all 16 assignments and finds 14 admissible.
  [Paths.lean](Paths.lean) uses the failed-insertion hypothesis for every
  color. It proves $r(n-1-\Delta)\le\Delta(\Delta-1)^2\le\Delta^3$.
  Natural subtraction in Lean truncates at zero. In the application a
  missing edge forces a path, so $\Delta\ge2$ and no truncation occurs.
  With the starting vertex fixed, paths for different endpoints are distinct,
  and paths to the same endpoint in different colors have different first edges.
- The assembly of a common vertex set, existence of a maximal admissible
  extension, application of the extremal theorem, eventual incompleteness
  and final asymptotic conclusion are arguments in the paper. The Lean files
  verify the indicated steps separately.

### From the two divisions to the degree bound

For $n\ge q_0^6$, put $t=\lfloor n^{1/3}\rfloor$ and $R=5^{2e}$.
The chosen orders satisfy $q\le t<Rq$ and $h^2\le t<(Rh)^2$.
Greedy division by $N(q)$ followed by $N(h)$ gives the block count $k$
and remaining size $l$. The checked estimates are

$$
k\le 2(t+1)R^2,\qquad l\le 2t,\qquad
r(t+1+2k)+l\le 2\bigl[r(1+4R^2)+2\bigr]t.
$$

## Numerical instance

For $q=125$, $N=15751$ and $r=8$, `example.py` constructs
$\mathbb F_{125}=\mathbb F_5[u]/(u^3+u+1)$ and adjoins
$w$ with $w^3=w+2+2u$. It tests irreducibility of the cubics by exhaustive
root checks and tests primitivity using the prime factors of $125^3-1$.
The trace sequence begins with $3,0,2$ and satisfies
$S_{k+3}=S_{k+1}+(2+2u)S_k$.

The eight multipliers are 15747, 15727, 15627, 15127, 12627, 127, 631 and 3151.
Python checks all 15750 nonzero ordered differences for the base and each
image, the 126-element sizes, pairwise disjointness and bijectivity of
doubling. The sum rule then gives 992250 undirected edges per color.

A separate integer query asks whether some $0<x<N$ satisfies
$(5^i-5^j)x\equiv0\pmod N$ for any $0\le j<i\le8$. When $j=0$, the
coefficient is the negative of a multiplier. The other 28 coefficients
are pairwise differences of multipliers. Z3 reports `unsat` for the
disjunction of all 36 pairs. If any coefficient $a$ had a common divisor
$g>1$ with $N$, the query would have the witness $x=N/g$. The query uses
only modular arithmetic at this order. It cannot establish the trace
calculation, disjointness of the images or a result at other orders.

The strict inequality $r<3e$ has a direct check at the boundary.
A separate Z3 query returns `sat` for the pair $(9,0)$ with $x=1$ because
$5^9-1=124\cdot15751$. Thus a ninth multiplier of this form is zero.
This tests the exponent range of this construction and leaves open other
possible choices of nine sets.

## Further checks in revision 4

The 73-vertex example tests each of the 2,628 pairs directly. At order 125,
the sum sets determine degrees without materializing every edge. A forbidden
loop removes one incidence exactly when twice the vertex label is a mark.
These tests exhibit the lower constructions for the star Ramsey numbers.
For the opposite inequality see Chen, Zhang and Zhang (2025), Theorem 6.5,
p. 307, quoting Zhang, Chen and Cheng (2019).

The weighted walk test clears denominators. It compares all 60,217 pairs
of a labeled six-vertex graph and a distinct cap chosen from the maximum
degree (at least one) and five. Among 58,024 nonempty, noncomplete
five-vertex graphs with a specified two-coloring, 840 have a three-edge
path for each nonedge and each color. This test assumes only that path
property. It does not assert co-criticality of those examples.
