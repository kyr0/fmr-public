# Comparing projection orders for C59

This is a retrospective computational study. The value 44, the previous
sixteen-label screen and the complete 35,967,460-prefix count for 44 were
known before the distance criterion was formulated. The criterion requires
only the tile. The comparison uses twice the known count to stop more expensive
runs. No multiplier comparison supplies a premise to the packing proof.

## What is compared

Write $P_m(x)=mx\bmod N$, taking residues in $0\le P_m(x)<N$, with $N=1180$.
For $1\le m\le590$, sort shifts by $(P_m(x),x)$. A prefix starts
at zero, has disjoint translates and meets every deadline
$kP_m(x_i)\le Ni$ at indices starting from zero. The cost is the
number of such prefixes, including the root. Ties are retained. The other
nonzero multipliers modulo $N$ have the same counts as their negatives.
Negating shifts preserves disjointness and projected values when $m$
is also negated. Sorting each tie again restores a legal order and gives
a bijection at every size. With the constant projection, every compatible
subset containing zero passes, strictly more than for 44. For example,
the disjoint pair $\{0,13\}$ fails the first deadline for 44 since
$P_{44}(13)=572$.

## A geometric diagnostic

Let $F=(C-C)\setminus\{0\}$ consist of **distinct directed** forbidden
differences. Put $\delta_m(d)=\min(P_m(d),N-P_m(d))$ and
$L(m)=\sum_{d\in F}\delta_m(d)$. For a pair $x,x+d$, exactly
$590-\delta_m(d)$ cyclic intervals of 590 consecutive residues contain
both projections, counting all 1180 starting residues. There are $N$
ordered pairs for each $d$. Averaging over the interval start gives
$590|F|-L(m)$ ordered collisions. This counts shifts even when their
projections coincide.

The three smallest sums are 71,504 at 44, 79,768 at 531 and 81,992 at
134. Thus 44 places the most conflicts inside a projected half-circle
on average. For a check directly tied to the search, let
$W=\{x:kP_m(x)\le Ni\}$. With $g=\gcd(m,N)$, each image point
has $g$ preimages, so $b=|W|=g(1+\lfloor Ni/(kg)\rfloor)$.
On the image circle the window is an interval of $b/g$ consecutive
points. Its overlap with the interval translated by $-P_m(d)/g$
has two possible pieces. Multiplication by $g$ gives the exact
number of shifts $x$ for which $x,x+d\in W$. The fraction of
distinct ordered pairs in the window whose translates collide is

$$
\frac{\sum_{d\in F}\big[(b-P_m(d))_++(b+P_m(d)-N)_+\big]}{b(b-1)},
\qquad t_+=\max(t,0).
$$

For each target $k=24,25$, the density is uniquely highest at 44
precisely for deadlines $i=3,\ldots,21$. At $k=25,i=10$ the two
highest densities are $50/133$ at 44 and $796/2385$ at 531.
The window counts all its pairs, including those outside otherwise legal
prefixes. A high density can suppress branching, but does not determine
the number of larger compatible sets.

At $k=25$, 455 has fewer prefixes of sizes two and three than 44.
At sizes four and five, 44 is uniquely smallest, with 9,326 and 82,077
prefixes against the respective runners-up of 9,667 and 115,723 at 545.
These counts impose all earlier deadlines and all pairwise constraints.

## Reproduction

Run in this directory with Python 3.10 or later and the standard library.
The first command recomputes all rankings. The second independently checks
window counts by testing literal translated cells and accumulating actual
pairs in projection order. It also checks the shape and entries of the
saved comparison transcript.

```sh
python3 -B structure.py > recomputed.json
cmp structure.json recomputed.json
python3 -B verify.py
```

The cost comparison has a separate, slower replay using a C++20 compiler.

```sh
c++ -std=c++20 -O3 -march=native -Wall -Wextra -pedantic scan.cpp -o scan
./scan > recomputed.txt
cmp scan.txt recomputed.txt
```

Omit `-march=native` on compilers without it. For a short test, `./scan 43 45`
runs the inclusive range 43 through 45. Each output row gives the multiplier,
the number of prefixes capped at 71,934,921, and a flag set to 1 only when
the complete count falls below that cap. At each step the program counts
all eligible children in a word before recursing. Each child extends one
parent with a strictly later rank. The parent is recovered by removing
the last rank, so the count cannot include any duplicate. All remaining
shifts, including those due later, survive until an order or collision
test rules them out. A cutoff therefore proves a lower bound.

The only completed row is 44 with 35,967,460 prefixes. All other 589 rows
give a lower bound of 71,934,921. This establishes a unique minimum in
the stated family for target 25, hence precisely $\pm44$ modulo 1180.
The transcript does not rank the remaining
multipliers, measure wall time, or establish the best order at target 24.
The [smaller-order study](../smaller/smaller_orders.md) checks the same criterion
retrospectively for orders 2, 5, 8, 17 and 41. It does not measure prospective
performance on previously unseen instances.

## Arithmetic ranking in Lean

From the supplement directory, use `python3 run.py score`. [Score59.lean](Score59.lean) checks the literal tile's directed difference mask and the table of distinct nonzero forbidden offsets. It then verifies the two smallest scores and a strict bound for all other representatives. The connection between this arithmetic score and the mean conflict count is the double count in §7. The search-tree comparison in scan.cpp remains a separate experiment. In particular, the Lean result by itself says nothing about running times.
