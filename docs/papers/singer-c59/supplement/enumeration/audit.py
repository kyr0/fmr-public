"""Audit the C++ transcript and enumerate the full translation orbits."""
from collections import Counter
from itertools import combinations
import json
from pathlib import Path
import sys

N = 1180
C59 = {0, 52, 141, 247, 301, 323, 351, 384, 434, 485,
       643, 670, 730, 839, 861, 896, 932, 1048, 1072, 1154}
B24 = [0, 13, 34, 44, 264, 274, 295, 308, 329, 339, 559, 569,
       590, 603, 624, 634, 854, 864, 885, 898, 919, 929, 1149, 1159]


def verify(test, message):
    if not test:
        raise ValueError(message)


def project(x):
    return 11*x % 295


def translate(xs, d, n=N):
    return tuple(sorted((x+d) % n for x in xs))


def normal(xs):
    return min(translate(xs, -x) for x in xs)


def reflected(xs):
    return normal([-x for x in xs])


def disjoint(xs):
    return len({(x+c) % N for x in xs for c in C59}) == len(xs)*len(C59)


def passes(path, k):
    return (len(path) == 24 and path[0] == 0 and
            all(0 <= x < N and k*project(x) <= 295*i for i, x in enumerate(path)) and
            list(path) == sorted(path, key=lambda x: (project(x), x)) and disjoint(path))


def audit_pivot():
    # Exhaust all distinct subsets for these small cycles, with all multipliers.
    # This tests the maximum argument even when every projection is zero.
    cases = 0
    for n in range(2, 12):
        for m in range(n):
            for k in range(2, n+1):
                for shifts in combinations(range(n), k):
                    pairs = sorted((m*x % n, x) for x in shifts)
                    a = max(range(k), key=lambda i: k*pairs[i][0] - n*i)
                    verify(not a or pairs[a-1][0] < pairs[a][0], "pivot splits a tie")
                    r = translate(shifts, -pairs[a][1], n)
                    new = sorted((m*x % n, x) for x in r)
                    verify(new[0] == (0, 0), "pivot origin")
                    for i, (p, _) in enumerate(new):
                        q = pairs[(a+i) % k][0] - pairs[a][0] + n*((a+i)//k)
                        verify(p == q and k*p <= n*i, "rotation")
                    cases += 1
    return cases


def audit_screen(hit, totals):
    verify(totals == {"screened": 590, "truncated": 589, "limit": 32000}, "screen")
    ok = [d for d in range(1, N//2+1) if disjoint([0, d])]
    labels = sorted(ok, key=lambda d: (min(project(d), project(-d)), d))[:16]
    verify(len(ok) == 427 and hit["m"] == 44 and labels == hit["labels"], "screen order")
    # Independent depth check for the screened roster by literal tile intersections.
    allowed = [x for x in range(1, N) if min(x, N-x) not in labels and disjoint([0, x])]
    ranks = sorted((project(x), x) for x in allowed)
    fits = {x: {(x+c) % N for c in C59} for x in allowed}
    counts = [0]*25
    def visit(path, cells, begin):
        i = len(path)
        counts[i-1] += 1
        if i == 25:
            return
        for j in range(begin, len(ranks)):
            p, x = ranks[j]
            if 25*p > 295*i:
                break
            if (cells.isdisjoint(fits[x]) and
                    all(min(abs(x-y), N-abs(x-y)) not in labels for y in path)):
                visit(path + [x], cells | fits[x], j+1)
    visit([0], C59.copy(), 0)
    verify(counts == hit["levels"] and sum(counts) == 31978, "screen replay")


def audit(rows):
    upper, lower, selected, totals = rows
    for row, k, nodes, expected in [(upper, 25, 35967460, 3), (lower, 24, 143452303, 11)]:
        levels, paths = row["levels"], row["paths24"]
        verify((row["k"], row["m"], row["nodes"]) == (k, 44, nodes), "search identity")
        verify(len(levels) == k and levels[0] == 1 and sum(levels) == nodes, "counts")
        verify(levels[23] == len(paths) == len(set(map(tuple, paths))) == expected, "path count")
        verify(all(passes(path, k) for path in paths), "path validation")
    verify(upper["levels"][24] == 0, "25-packing")
    # Each surviving size-24 prefix is globally maximal, even if its order is forgotten.
    for path in upper["paths24"]:
        verify(all(not disjoint(path+[x]) for x in range(N)), "survivor can be extended")
    counts = Counter(map(normal, lower["paths24"]))
    reps = sorted(counts)
    verify(normal(B24) in reps and disjoint(B24), "Lean witness")
    verify(all(reflected(r) in reps for r in reps), "inverse missing")
    verify(not disjoint(B24+[0]) and not disjoint(B24+[52]), "overlap controls")
    all_sets = set()
    orbits = []
    for r in reps:
        orbit = {translate(r, d) for d in range(N)}
        verify(not all_sets.intersection(orbit), "orbit overlap")
        verify(all(disjoint(xs) for xs in orbit), "invalid orbit member")
        all_sets.update(orbit)
        orbits.append({"representative": r, "size": len(orbit), "paths": counts[r],
                       "inversion_index": reps.index(reflected(r))})
    verify(sorted(o["size"] for o in orbits) == [295]*2 + [590] + [1180]*6, "orbit sizes")
    # Check that every leading-zero order admitted by the bound is present.
    rooted = {tuple(sorted(xs, key=lambda x: (project(x), x))) for xs in all_sets if 0 in xs}
    for row in (upper, lower):
        valid = {xs for xs in rooted if passes(xs, row["k"])}
        verify(valid == set(map(tuple, row["paths24"])), "rooted path reconstruction")
    dihedral = {min(r, reflected(r)) for r in reps}
    strict = {normal(p) for p in lower["paths24"] if len(set(map(project, p))) == 24}
    verify(len(dihedral) == 8 and len(all_sets) == 8260, "orbits")
    verify(len(strict) == 4 and normal(B24) not in strict, "ties")
    audit_screen(selected, totals)
    return {"sets": len(all_sets), "translation_classes": len(reps),
            "translation_and_inversion_classes": len(dihedral),
            "translation_classes_if_ties_rejected": len(strict),
            "B24_index": reps.index(normal(B24)), "small_pivot_tests": audit_pivot(),
            "orbits": orbits}


if __name__ == "__main__":
    with Path(sys.argv[1]).open(encoding="utf-8") as source:
        result = audit([json.loads(line) for line in source])
    print(json.dumps(result, indent=2))
