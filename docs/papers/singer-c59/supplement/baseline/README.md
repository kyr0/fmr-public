# Computational comparisons

The question is whether 25 disjoint translates exist. In the compatibility graph two distinct shifts are adjacent exactly when their tiles are disjoint. The graph has 1,180 vertices and 503,270 edges. Any nonempty clique translates to one containing 0. Deleting that fixed vertex reduces the question to a **24-clique among its 853 neighbors**. They induce 259,728 edges. The clique solver uses no projection, deadline, gap exclusions or orbit list.

## Bit-parallel maximum clique

[bbmc.cpp](bbmc.cpp) implements BBMC2 in C++20 as a decision procedure. We follow [Prosser (2012), §2.4.1, Listings 10–12 and §4.3](https://doi.org/10.3390/a5040545), based on [San Segundo et al. (2011)](https://doi.org/10.1016/j.cor.2010.07.019). The decision threshold supplies the same pruning bound as starting with a 23-clique in this neighborhood. The search stops on reaching 24. A cap interrupts the search with `UNKNOWN`.

1. Order the induced graph once by repeatedly deleting a vertex of minimum remaining degree, breaking ties by smallest shift. Reverse this sequence for the bit positions.
2. At each expansion, greedily extract independent sets in this fixed order to form color classes. Each candidate receives its class number, starting at one.
3. Branch in reverse order of assignment. For each vertex, intersect its neighborhood with the remaining candidates and decrease the required size by one. Remove the vertex from further branches at that level. Once a class number is below the required size, the remaining candidates use too few colors to contain the required clique.

## Recorded run

The default cap matches the number of prefixes in the complete target-25 run of [the projected search](../enumeration/enumerate.cpp). We count a BBMC2 expansion on each entry that colors a candidate set, including the root. A branch is counted when a candidate is selected, even if the child then hits the cap.

| Search | Work observed | Outcome |
|---|---:|---|
| Multiplier 44, target 25 | 35,967,460 prefixes | Exhausted, no packing |
| BBMC2 on the neighborhood of 0 | 35,967,460 expansions | Capped, first root branch still open |

The root coloring used 129 colors. BBMC2 attempted 35,967,460 branches and made 1,874,116,957 candidate-color assignments. [expected.txt](expected.txt) records every reported counter. The cap matches the numerical visit count only. Coloring a candidate set and extending a projected prefix have different costs. This one run neither estimates the time to exhaust BBMC2 nor assesses other solvers. It supplies no proof of nonexistence.

## Reproduction

From this directory run `python3 verify.py`. The script checks the tile against [derivation.json](../data/derivation.json), reconstructs graph counts by literal cell intersections, builds the solver, runs the controls and compares the full capped output. Set `CXX` to choose another C++20 compiler.

The controls compare all six positive target sizes through six against subset enumeration for all 32,768 labeled simple graphs on six vertices. They also check target 24 on complete multipartite graphs with 853 vertices in 23 and 24 nonempty parts, verify every returned witness and check that a one-expansion cap propagates `UNKNOWN` on the positive case.

To time the single-threaded comparator alone, compile once and time the last command, including graph construction and ordering. The following Linux example uses logical CPU 7. Adjust the affinity to the machine.

```sh
"${CXX:-c++}" -std=c++20 -O3 bbmc.cpp -o bbmc
./bbmc --test
time taskset -c 7 ./bbmc
```

A positive integer argument replaces the default cap. Zero requests an unlimited run, whose duration is unknown.
