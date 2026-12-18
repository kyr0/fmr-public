"""Diagnose C59 projection orders using integer counts and rational comparisons."""
from bisect import bisect_left
from fractions import Fraction
from itertools import accumulate
import json
from math import gcd

N = 1180
C = {0, 52, 141, 247, 301, 323, 351, 384, 434, 485,
     643, 670, 730, 839, 861, 896, 932, 1048, 1072, 1154}
F = {(x-y) % N for x in C for y in C} - {0}
A = set(range(1, N)) - F
MULTIPLIERS = range(1, N//2+1)


def profile(m):
    """Sum shorter projected distances and count distinct ordered conflicts."""
    g = gcd(m, N)
    p = sorted(m*d % N for d in F)
    # Keep N as the reverse offset of 0 so a coincident pair counts only once.
    reverse = sorted(N-r for r in p)
    s = list(accumulate(p, initial=0))
    t = list(accumulate(reverse, initial=0))
    distances = sum(min(r, N-r) for r in p)
    counts = {}
    for k in (24, 25):
        row = []
        for i in range(1, k):
            b = g*(1+N*i//(k*g))
            # For each d count (x,x+d) in the window, in both wrap cases.
            left, right = bisect_left(p, b), bisect_left(reverse, b)
            hits = b*(left+right)-s[left]-t[right]
            row.append(Fraction(hits, b*(b-1)))
        counts[k] = row
    return distances, counts


def prefixes(m):
    """Count all size 2–5 prefixes for target 25, starting at shift 0."""
    order = sorted((m*x % N, x) for x in A if 25*(m*x % N) <= 4*N)
    rows = []
    for i, (_, x) in enumerate(order):
        rows.append(sum(1 << j for j in range(i+1, len(order))
                        if (order[j][1]-x) % N in A))
    due = [(1 << sum(25*r <= i*N for r, _ in order))-1 for i in range(1, 5)]
    # Only vertices eligible for the first expansion lie in due[0].
    size2 = due[0].bit_count()
    size3 = size4 = size5 = 0
    for bit1 in range(size2):
        a = rows[bit1]
        x = a & due[1]
        size3 += x.bit_count()
        while x:
            step = x & -x
            x -= step
            b = a & rows[step.bit_length()-1]
            y = b & due[2]
            size4 += y.bit_count()
            while y:
                step = y & -y
                y -= step
                # All rows are restricted to the fourth deadline.
                size5 += (b & rows[step.bit_length()-1]).bit_count()
    return size2, size3, size4, size5


def summary():
    distances, densities = {}, {}
    for m in MULTIPLIERS:
        distances[m], densities[m] = profile(m)
    winners = sorted(MULTIPLIERS, key=distances.get)
    chosen = winners[0]
    if distances[chosen] == distances[winners[1]]:
        raise ValueError("The minimum is not unique")
    result = {
        "n": N, "tested": len(MULTIPLIERS), "nonzero_forbidden": len(F),
        "three_smallest_distance_sums": [[m, distances[m]] for m in winners[:3]],
        "mean_half_circle_conflicts": N//2*len(F)-distances[chosen],
        "density": {},
    }
    for k in (24, 25):
        strict_wins, ranks, ties = [], [], []
        for i in range(1, k):
            get = lambda m: densities[m][k][i-1]
            value = get(chosen)
            ranks.append(1+sum(get(m) > value for m in MULTIPLIERS))
            ties.append(sum(get(m) == value for m in MULTIPLIERS))
            if ranks[-1] == ties[-1] == 1:
                strict_wins.append(i)
        top = sorted(MULTIPLIERS, key=lambda m: densities[m][k][9], reverse=True)
        result["density"][k] = {
            "strict_wins": strict_wins, "rank_by_i": ranks,
            "multiplicity_by_i": ties,
            "top_two_i10": [[m, str(densities[m][k][9])] for m in top[:2]],
        }
    counts = {m: prefixes(m) for m in MULTIPLIERS}
    result["target25_prefixes"] = {}
    for j in range(4):
        get = lambda m: counts[m][j]
        top = sorted(MULTIPLIERS, key=get)
        result["target25_prefixes"][j+2] = {
            "two_smallest": [[m, get(m)] for m in top[:2]],
            "chosen_count": get(chosen),
            "chosen_rank": 1+sum(get(m) < get(chosen) for m in MULTIPLIERS),
            "chosen_multiplicity": sum(get(m) == get(chosen) for m in MULTIPLIERS),
        }
    return result


if __name__ == "__main__":
    print(json.dumps(summary(), indent=2))
