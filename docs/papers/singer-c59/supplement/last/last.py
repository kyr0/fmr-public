"""Minimum common collision tests on the final C59 extension attempts."""
import json
import re
from math import comb
from pathlib import Path

N = 1180
C59 = {0, 52, 141, 247, 301, 323, 351, 384, 434, 485,
       643, 670, 730, 839, 861, 896, 932, 1048, 1072, 1154}
PROFILE = Path(__file__).resolve().parents[1] / 'data' / 'enumeration.jsonl'
WIDTH = 24
FULL = (1 << WIDTH) - 1


def need(test, message):
    if not test:
        raise ValueError(message)


def key(x):
    return 11*x % 295, x


# Paper · “Independent checks”, using the three entries of length 24
# in the target-25 row of Table 2. This script uses actual occupied cells.
# check_z3.py independently rebuilds each collision from C−C.
def inputs():
    source = json.loads(PROFILE.read_text(encoding='utf-8').splitlines()[0])
    need((source['k'], source['m'], source['levels'][-2:]) == (25, 44, [3, 0]), 'target')
    paths = source['paths24']
    need(len(set(map(tuple, paths))) == len(paths) == 3, 'prefix count')
    tiles = [{(x+c) % N for c in C59} for x in range(N)]
    for p in paths:
        need(len(p) == WIDTH and p[0] == 0 and p == sorted(p, key=key), 'prefix order')
        need(all(0 <= x < N and 25*key(x)[0] <= i*295 for i,x in enumerate(p)), 'deadline')
        need(len(set.union(*(tiles[x] for x in p))) == 480, 'prefix collision')
    return paths, tiles


# Every surviving pair (prefix j, candidate x) produces one requirement.
# Bit i means that keeping index i in this prefix rejects this candidate.
# A common selection must intersect every requirement across all prefixes.
def attempts(paths, tiles, ordered, deadline):
    for j, p in enumerate(paths):
        for x in range(N):
            if x in p:
                continue
            if ordered and key(x) <= key(p[-1]):
                continue
            if deadline and 25*key(x)[0] > WIDTH*295:
                continue
            hits = sum(1 << i for i, y in enumerate(p) if not tiles[x].isdisjoint(tiles[y]))
            need(hits, 'unblocked candidate')
            yield j, x, hits


# If one row contains another, hitting the smaller row also hits the
# larger one. Only the branching calculation uses this simplification.
def inclusion_minimal(masks):
    keep = []
    for m in sorted(set(masks), key=lambda x: (x.bit_count(), x)):
        if not any((e & m) == e for e in keep):
            keep.append(m)
    return keep


def truth_table(masks):
    # Bit S is 1 iff the collection of indices represented by S misses some row.
    # Start with exactly the complements of the collision masks.
    bitmap = bytearray(1 << (WIDTH-3))
    for m in masks:
        s = FULL ^ m
        bitmap[s // 8] |= 1 << (s % 8)
    # Selection S misses row R exactly when S is a subset of the complement
    # of R. Number the 2^24 selections by their 24-bit masks. Clearing bit i
    # in a selection moves its entry down by 2^i positions in this bitmap.
    bad = int.from_bytes(bitmap, 'little')
    # Propagate down the Boolean lattice, one coordinate at a time.
    high = int.from_bytes(b'\xaa' * len(bitmap), 'little')
    for i in range(WIDTH):
        step = 1 << i
        bad |= (bad & high) >> step
        # The next coordinate takes the value 1 for blocks of twice the length.
        if i+1 < WIDTH:
            # At the first three levels construct one periodic byte.
            if i < 2:
                high = int.from_bytes(bytes([0xcc if i == 0 else 0xf0])*len(bitmap), 'little')
            else:
                block = 1 << (i-2)
                high = int.from_bytes((bytes(block) + b'\xff'*block)*(len(bitmap)//(2*block)), 'little')
    good = ((1 << (1 << WIDTH)) - 1) ^ bad
    return good.to_bytes(len(bitmap), 'little')


def summarize(table):
    # Each 4096-bit chunk fixes the high twelve coordinates. Count intersections
    # with each possible population count of the low twelve.
    low = [0]*13
    for s in range(4096):
        low[s.bit_count()] |= 1 << s
    counts, best, solutions = [0]*25, 25, []
    for top in range(4096):
        block = int.from_bytes(table[top*512:(top+1)*512], 'little')
        for n, weight in enumerate(low):
            size = top.bit_count() + n
            bits = block & weight
            counts[size] += bits.bit_count()
            if size > best or not bits:
                continue
            if size < best:
                best, solutions = size, []
            while bits:
                b = bits & -bits
                solutions.append((top << 12) | (b.bit_length()-1))
                bits ^= b
    return counts, best, solutions


def partition(minimal):
    # Independent exhaustive enumeration. Assign the first hit in a shortest
    # remaining row. Each feasible superset follows exactly one such branch.
    histogram, optima, best = [0]*25, [], 25

    def search(chosen, free, rows):
        nonlocal best, optima
        if not rows:
            size, n = chosen.bit_count(), free.bit_count()
            for extra in range(n+1):
                histogram[size+extra] += comb(n, extra)
            if size < best:
                best, optima = size, []
            if size == best:
                optima.append(chosen)
            return
        # A row with no free index kills this branch. Otherwise, when the
        # loop chooses a bit, it also removes that bit from the free set for
        # every later sibling. A solution hitting this row several times is
        # therefore counted in the branch for its first hit only.
        choices = min((m & free for m in rows), key=int.bit_count)
        while choices:
            bit = choices & -choices
            choices ^= bit
            free ^= bit
            search(chosen | bit, free, [m for m in rows if not m & bit])

    search(0, FULL, minimal)
    return histogram, best, sorted(optima)


def indices(s):
    return [i for i in range(WIDTH) if (s >> i) & 1]


def result(paths, tiles, ordered, deadline):
    raw = list(attempts(paths, tiles, ordered, deadline))
    masks = {m for _, _, m in raw}
    minimal = inclusion_minimal(masks)
    # Demand agreement on all 25 counts, the minimum and every minimizing
    # set. Equal minima alone would miss errors in the list of optima.
    counts, minimum, solutions = summarize(truth_table(masks))
    need((counts, minimum, solutions) == partition(minimal), 'searches disagree')
    need(all(s & m for s in solutions for m in masks), 'solution fails')
    need(counts[-1] == 1 and counts[minimum] == len(solutions), 'histogram')
    first = min(solutions, key=indices)
    # A concrete counterexample to removing each index of this optimum.
    failures = []
    for i in indices(first):
        j, x = next((j, x) for j, x, m in raw if first & m == 1 << i)
        failures.append({'index': i, 'prefix': j, 'shift': x})
    return {
        'attempts_by_prefix': [sum(j == a for j, _, _ in raw) for a in range(3)],
        'distinct_masks': len(masks), 'inclusion_minimal_masks': len(minimal),
        'minimum': minimum, 'feasible_by_size': counts,
        'optima': sorted(map(indices, solutions)), 'first_optimum_deletions': failures
    }


if __name__ == '__main__':
    paths, tiles = inputs()
    data = {
        'order_and_deadline': result(paths, tiles, True, True),
        'order_only': result(paths, tiles, True, False),
        'deadline_only': result(paths, tiles, False, True),
        'neither': result(paths, tiles, False, False),
    }
    # Keep index lists human-readable, one per line.
    text = json.dumps(data, sort_keys=True, indent=2)
    print(re.sub(r'\[[0-9,\s]+\]', lambda m: json.dumps(json.loads(m[0])), text))
