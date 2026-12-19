#!/usr/bin/env python3
"""Independent arithmetic checks for Homberg, Singer C59, rev. 4, §§1–3, 6, 8.

Run python3 check_singer.py for the construction and the displayed packing.
Add --exhaustive to test all possible 25-copy packings via the paper's
common-origin lemma. This script uses no external files or dependencies.
"""

from argparse import ArgumentParser
from collections import Counter
from itertools import combinations
from math import gcd

P, V, N = 59, 3541, 1180
C = (0, 52, 141, 247, 301, 323, 351, 384, 434, 485,
     643, 670, 730, 839, 861, 896, 932, 1048, 1072, 1154)
B = [a + b for b in range(0, N, 295) for a in (0, 13, 34, 44, 264, 274)]


def check(ok, label):
    if not ok:
        raise ValueError(label)


def construction():
    for n in (P, V):
        check(all(n % i for i in range(2, n) if i*i <= n), "primality")
    check(all((t**3 - t - 8) % P for t in range(P)), "irreducible cubic")
    # Multiply a + bθ + cθ² by θ, where θ³ = θ + 8. The diagonal
    # entries of multiplication by a + bθ + cθ² are a, a+c, a+c.
    a, b, c = 1, 0, 0
    D = set()
    for j in range(V):
        if (3*a + 2*c) % P == 0:
            D.add(j)
        check(j == 0 or b or c, "early scalar power")
        a, b, c = 8*c % P, (a+c) % P, b
    check((a, b, c) == (8, 0, 0), "projective period")
    check(len(D) == 60 and 0 not in D, "trace-zero labels")
    check(sum(D) % V == 0 and gcd(60, V) == 1, "normalization")
    check({(x-y) % V for x in D for y in D if x != y} == set(range(1, V)),
          "60 × 59 directed differences")
    powers = [pow(7, e, V) for e in range(V-1)]
    check(set(powers) == set(range(1, V)) and powers[N] == P, "base seven")
    triples = [powers[e::N] for e in range(N)]
    tile = tuple(e for e, triple in enumerate(triples) if triple[0] in D)
    check(tile == C, "quotient tile")
    blocks = []
    for s in range(N):
        lift = frozenset(j for x in C for j in triples[(x+s) % N])
        for scale in triples[s]:
            check(lift == {scale*j % V for j in D}, "scaled block")
        blocks.append(lift)
    check(len(set(blocks)) == N, "distinct normalized blocks")
    check(len(set().union(*(blocks[s] for s in B))) == 1440, "lifted packing")
    print("60 labels, 3540 directed differences, 1180 distinct blocks, 1440 lifted labels")
    print("Tile", tile)


def witness():
    copies = [{(x+s) % N for x in C} for s in range(N)]
    check(len(B) == len(set(B)) == 24 and set(B) <= set(range(N)), "shifts")
    check(copies[0].isdisjoint(copies[13]), "shift 13")
    check(all(copies[i].isdisjoint(copies[j]) for i, j in combinations(B, 2)),
          "276 pairs")
    occupied = set().union(*(copies[i] for i in B))
    check(len(occupied) == 480, "covered cells")
    check(sum(x % 2 == 0 for x in C) == 11, "11 even and 9 odd marks")
    # Every shift contributes +2 or −2 to the even-minus-odd count.
    # A full cover needs 59 copies, an odd number, so it cannot balance.
    check(N == 59 * len(C) and N % 2 == 0, "parity obstruction")
    hits = [sorted(c & occupied) for c in copies]
    check(hits[52] == [26, 52, 353, 375, 403, 436, 722, 891, 913], "shift 52")
    check(hits[125] == [448, 559, 610], "shift 125")
    freq = Counter(map(len, hits))
    check(min(freq) == 3 and freq[3] == 8 and freq[20] == 24, "collision counts")
    print("Shifts", B)
    print("Covered", len(occupied), "empty", N-len(occupied))
    print("Hits at 52", hits[52], "at 125", hits[125])
    print("Hits -> number of rotations (including existing shifts)", dict(sorted(freq.items())))
    print("Best insertions", [i for i in range(N) if len(hits[i]) == 3])
    return copies


def exclude_25(copies):
    # For sorted projections u_i = 11s_i mod 295 with ties, extend by
    # u_(i+25) = u_i + 295. Start at h maximizing 25u_h - 295h.
    # Then 25(u_(h+i)-u_h) <= 295i for all i. Subtracting s_h preserves
    # disjointness and puts shift 0 first after reordering ties. Thus every
    # packing of size 25 has a translate following these prefix bounds.
    order = sorted(range(N), key=lambda s: (11*s % 295, s))
    masks = [sum(1 << x for x in copies[s]) for s in order]
    rows = [sum(1 << j for j in range(i+1, N) if not m & masks[j])
            for i, m in enumerate(masks)]
    # Four shifts per projected value. Restrict only the next choice.
    limit = [(1 << (4 * (295*i//25 + 1))) - 1 for i in range(25)]
    count = [0] * 26

    def visit(size, possible):
        count[size] += 1
        if size == 25:
            raise ValueError("found a 25-copy packing")
        choices = possible & limit[size]
        while choices:
            bit = choices & -choices
            choices ^= bit
            visit(size+1, possible & rows[bit.bit_length()-1])

    visit(1, rows[0])
    check(sum(count) == 35967460 and count[21:] == [1488, 254, 32, 3, 0],
          "target-25 prefix totals")
    print("Prefixes by size 1 through 25", count[1:])
    print(sum(count), "prefixes including root. No 25-copy packing. Maximum 24.")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--exhaustive", action="store_true", help="also exclude 25 copies")
    args = parser.parse_args()
    construction()
    rotations = witness()
    if args.exhaustive:
        exclude_25(rotations)
    else:
        print("Fixed packing checked. Use --exhaustive for the global upper bound.")
