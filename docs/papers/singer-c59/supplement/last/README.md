# Eleven fixed positions suffice for the last extension

Fix the three target-25 prefixes of length 24 from line one of [enumeration.jsonl](../data/enumeration.jsonl). Each position costs one and must be used at the same index in all three lists. A candidate is rejected if its tile intersects any tile at a chosen position. The following **11 positions** reject every new shift that respects the search order, even after dropping the final projected bound.

```text
0 2 5 10 11 12 13 14 20 21 23
```

Indices start at zero and include the origin. No ten positions work for the search with the projected bound either. This minimum applies to fixed common index sets. It gives no bound on adaptive tests, running time or arbitrary maximality proofs.

## Constraints and counts

A candidate \(x\) is always a residue outside the chosen prefix \(b\). Write \(p(x)=11x\bmod295\). The order constraint is \((p(x),x)>(p(b_{23}),b_{23})\) in lexicographic order. The deadline is \(25p(x)\le295\cdot24\). The controls vary only the constraints on the last candidate, keeping earlier prefixes fixed.

| Constraints | Attempts by prefix | Total | Distinct masks | Inclusion-minimal masks | Minimum positions | Optimal sets |
|---|---|---:|---:|---:|---:|---:|
| Order and deadline | 208, 376, 313 | 897 | 897 | 464 | 11 | 4 |
| Order only | 252, 420, 357 | 1,029 | 1,027 | 499 | 11 | 1 |
| Deadline only | 1,112 each | 3,336 | 3,330 | 660 | 14 | 223 |
| Neither | 1,156 each | 3,468 | 3,459 | 674 | 14 | 182 |

The order constraint lowers the minimum from 14 to 11 in both comparisons. The deadline changes the number of minimum sets. The four optima for the actual search share positions 0, 11, 12, 20 and 23.

## Three checks

For each candidate and prefix, let \(R\) be the set of prefix indices whose tiles meet the candidate tile. An index set \(S\) suffices precisely if \(S\cap R\ne\varnothing\) for every row. [last.py](last.py) checks prefix legality by literal tile occupancy, constructs the rows and compares two full counts.

1. Mark the complement of every row among the \(2^{24}\) possible choices. Propagating marks to subsets identifies exactly the choices missing some row. Count the unmarked choices by size.
2. Keep the inclusion-minimal rows. For a row with fewest free indices, branch on its first chosen index and forbid earlier choices in that row. This assigns each feasible set to exactly one branch. Once all rows are hit, binomial coefficients count the completions at every size.

The [certificate](certificate.json) records every minimum set and the number of feasible sets at each size 0 through 24. For the lexicographically first optimum in each case, it gives one failed attempt after removing each chosen position. These examples show that the specific optimum is irredundant. Global minimality follows from the exhaustive counts.

[check_z3.py](check_z3.py) reads the [literal marks](../lean/Singer.lean), checks the [three prefixes](../historical/Leaves.lean) against the transcript and reconstructs every row from directed differences. Z3 rules out index sets smaller than the reported minimum, checks and blocks every listed optimum, then rules out any further model at that size. The Z3 check does not recompute the histograms.

Run `python3 ../run.py last z3` from this directory. The scope begins with the three supplied lists. Establishing their completeness requires the separate unrestricted enumeration.
