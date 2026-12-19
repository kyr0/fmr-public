# From compulsory gaps to an unrestricted search

A **cover** is a set of shorter circular distances such that every packing of 25 shifts realizes at least one of them. A cover of size 19 leaves 19 distinct exclusion questions. Only the unrestricted search excludes all packings of size 25 directly. Changing projections can replace the entire list. The 19- and 14-element covers below are disjoint.

## Reproduction

Run these commands here with Python 3.10+ and the Lean 4.19.0 binary on PATH. The first performs the numerical checks alone. The second includes them and rebuilds all conditional proofs in fresh directories.

```sh
python3 -IB replay.py --python-only
python3 -IB replay.py
```

[results.json](results.json) records the projections, search levels, deepest paths, rejection counts and two limitations of earlier methods. [replay.py](replay.py) reconstructs the conditional results. It checks the three final paths and their next-step failures against [the unrestricted transcript](../data/enumeration.jsonl). Reproducing the completeness of that transcript requires the [separate enumeration](../enumeration/enumerate.cpp).

## One short gap

Write \(N=1180\). A directed difference is allowed if it lies outside \(C59-C59\) modulo \(N\). The 853 allowed residues correspond to 427 unsigned distances, counting 590 once. For \(p_m(x)=mx\bmod N\), the 25 cyclic spacings of the projected shifts sum to \(N\), even with ties. One is at most 47. Thus the allowed distances \(d\) with \(\min(p_m(d),p_m(-d))\le47\) form a cover.

The minimum in this one-step test for \(1\le m\le590\) is 22, attained at 59, 177, 270, 413, 455 and 531. Negating the multiplier preserves the test. At \(m=59\) the small spacing must vanish. This is pigeonhole modulo 20. Of the 29 positive multiples of 20 through 590, seven are forbidden, namely 60, 140, 160, 300, 320, 460 and 560. [Forced.lean](Forced.lean) proves coverage for the remaining 22.

At \(m=455\), divide the projected coordinates by five to obtain \(p(x)=91x\bmod236\). This gives a **different** 22-element cover. Remove 39 from it. Avoiding the remaining [21 distances](twentyone.json) leaves only one allowed directed step projecting to at most 9, namely 39, projecting to 9. Two consecutive such steps are impossible since \(78\equiv52-1154\pmod{1180}\) is forbidden. Adjacent projected spacings would sum to at least 19, forcing \(25\cdot19\le2\cdot236\), a contradiction.

## One start for all bounds

For projection \(p(x)=ax\bmod q\), cyclically rotate the sorted projections \(y_i\) at a maximum of \(25y_i-qi\). This score repeats after one turn. Translating the starting shift to zero gives the bounds \(25p(x_j)\le qj\) for all \(j\) at once. The root is the single shift zero. Depth counts additional shifts.

| Assumed absent | Projection | Least step | Step bound | Eligible directed steps | First empty depth | Prefixes incl. root |
|---|---|---:|---:|---:|---:|---:|
| [21](twentyone.json) | 91x mod 236 | 9 | 9 | 1 | 2 | 2 |
| [19](nineteen.json) | 91x mod 236 | 9 | 16 | 27 | 16 | 2,640 |
| [14](fourteen.json) | 11x mod 295 | 3 | 196 | 587 | 22 | 50,093 |
| None | 11x mod 295 | 0 | — | — | 24 | 35,967,460 |

For a least step \(L>0\), column four maximizes \(\lfloor qj/25\rfloor-(j-1)L\) over steps through the first empty depth. Column five counts allowed directed offsets outside the excluded labels within that bound. The actual remaining budget depends on the path. For example, the only surviving depth-21 path in the 14-gap search is \((0,1,\ldots,21)\).

The 19-gap cover drops 197 and 275 from the 21-gap cover. Its labels have projected unsigned distance strictly below 9. The 14-gap list changes projection. At \(m=44\), equivalently \(11x\bmod295\) after division by four, the single-step test yields 27 labels. A retrospective screen removed the first 16 by increasing projected distance, breaking ties by original distance. That search visits 31,978 prefixes. The 14-gap list omits 80, 81, 107, 188, 375 and 536 from those 16 and adds 135, 242, 269 and 564. No optimality claim applies to this choice.

The three conditional lists exclude every projected coincidence, so strict projection order is valid. Without these exclusions the directed differences 295, 590 and 885 allow coincident images. The unrestricted search orders by the pair \((p(x),x)\) and allows ties in the first component.

## Why the last additions fail

For each deepest path, discard used shifts, then those failing the order test, then those above the next bound. Test the remaining shifts for literal tile overlap first and for an excluded label second.

| Excluded labels | Candidates per path | Tile collisions | Excluded label only |
|---|---:|---:|---:|
| 21 | 45 | 32 | 13 |
| 19 | 55, 55 | 55, 54 | 0, 1 |
| 14 | 112 | 112 | 0 |
| None | 208, 376, 313 | 208, 376, 313 | 0, 0, 0 |

For example, the second path in the 19-gap case ends at 1000. Adding 235 fits the order and deadline and is disjoint from all earlier tiles. Its distance from 1000 is the excluded 415.

## What the proof checks

[generate.py](generate.py) instantiates the Lean templates from each JSON input. To inspect the expanded files, run `python3 -IB generate.py nineteen.json --emit proof19` with a fresh output directory. The generator shares [Packing.lean](../lean/Packing.lean) and [Singer.lean](../lean/Singer.lean) with the unrestricted proof. Each instance has its own build to keep the module names local.

- `CyclicPacking.Forced.reduction` and `CyclicPacking.Projected.reduction` equate nonexistence at 25 with exclusion for every distance in the respective cover.
- `CyclicPacking.Projected.firstEmpty` establishes the exact cutoff for legal prefixes by proving failure at the claimed depth and supplying a witness one step earlier.
- The kernel checks the rotation, lookup bounds, preservation of every eligible continuation under mask updates, and exhaustion of all branches. Each successful traversal must visit every set bit even if the bit lookup were to make a wrong suggestion. The audit accepts only `propext`, `Quot.sound` and `Classical.choice`. The [historical native comparison](../historical/README.md) uses compiler evaluation. The [unrestricted proof](../kernel/SingerMaximum.lean) checks every branch by kernel reduction.

The generator rejects tied surviving projections, malformed inputs and searches exceeding 500,000 prefixes. Rejection yields no mathematical conclusion. The numerical level counts come from independent absolute-coordinate and relative-offset traversals. They supply no proof premise.

## Two limits of earlier methods

**Anchored branches.** Fix shifts 0 and d, forbid all earlier labels throughout the packing and count unordered compatible triples of additional shifts. The specified 22-, 21- and 19-branch orders give totals of 247,061,214, 232,954,978 and 213,688,570. The last two have the same peak of 12,032,126. These are counts of partial choices. A full branch requires 23 additional shifts.

**Discarding position.** The two 13-shift packings recorded under `homometric` have identical pair-distance histograms. They each permit 8, 15 and 7 unordered extensions of sizes 1, 2 and 3. Only the second permits a fourth-order extension, uniquely \(\{381,418,683,712\}\). The replay tests every shift and all subsets of the eight single extensions through size four by direct tile occupancy. The shared summaries therefore cannot determine four-step extendibility.
