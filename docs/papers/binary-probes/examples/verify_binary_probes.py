#!/usr/bin/env python3
"""Exhaust the one-error circle example in Homberg, Binary probes, rev. 3,
§§2 and 5. Run with Python 3.8+ or add --paths to print every possible run.
The two optimum searches use the raw circle and no cost formula.
"""
from collections import Counter
from functools import lru_cache
from itertools import product
import argparse

N = 1180
MARKS = {0, 52, 141, 247, 301, 323, 351, 384, 434, 485,
         643, 670, 730, 839, 861, 896, 932, 1048, 1072, 1154}
WORLDS = tuple(product((0, 1), repeat=2))  # (forward, sensor inverted)
R, D = (0, 0), (1, 1)  # reference and direction-sensitive reading


def signal(probe, forward, inverted):
    shift, cell = probe
    source = cell - shift if forward else cell + shift
    return (source % N in MARKS) ^ inverted


def fixed(read):
    return sum(read(R) == read(D) for _ in range(3)) >= 2


def adaptive(read):
    a, b = read(D), read(D)
    if a != b:
        # The next direction reading breaks the tie. Both readings are honest.
        return read(D) == read(R)
    x, y = read(R), read(R)
    return a == (x if x == y else read(R))


def exhaust(policy, verbose):
    costs = Counter()
    for forward, inverted in WORLDS:
        # Until the first error the run follows the honest path. Thus each
        # possible error occurs at one node of that path. Recompute the suffix.
        def run(flip):
            log = []

            def read(probe):
                bit = signal(probe, forward, inverted) ^ (len(log) == flip)
                log.append((probe, bit))
                return bit

            if policy(read) != forward:
                raise RuntimeError((policy.__name__, forward, inverted, flip, log))
            cost = sum(1 + b + t for (b, t), _ in log)
            costs[cost] += 1
            if verbose:
                path = ' '.join(('R' if p == R else 'D') + str(v) for p, v in log)
                print(policy.__name__, 'forward', forward, 'inverted', inverted,
                      'error at', '-' if flip is None else flip + 1, path, 'cost', cost)
            return len(log)

        for pos in range(run(None)):
            run(pos)
    print(policy.__name__, sum(costs.values()), 'runs, counts by cost', dict(sorted(costs.items())))
    return costs


# The exhibited fixed list costs 12. Every probe in any cheaper or equal
# experiment satisfies 1+b+t <= 12. Retain all of them for the adaptive test.
PROBES = [(1 + b + t, tuple(signal((b, t), *w) for w in WORLDS))
          for b in range(12) for t in range(12 - b)]


def fixed_min():
    # A permutation of a fixed list permutes every received word equally.
    # Probes with identical reply vectors can use their cheapest representative.
    price = {}
    for fee, vector in sorted(PROBES):
        price.setdefault(vector, fee)
    best = None
    for counts in product(*(range(12 // c + 1) for c in price.values())):
        cost = sum(n * c for n, c in zip(counts, price.values()))
        if cost > 12:
            continue
        received = [set(), set()]
        for i, (direction, _) in enumerate(WORLDS):
            word = tuple(v[i] for v, n in zip(price, counts) for _ in range(n))
            received[direction].add(word)
            for k, bit in enumerate(word):
                received[direction].add(word[:k] + (1 - bit,) + word[k + 1:])
        if received[0].isdisjoint(received[1]):
            best = cost if best is None else min(cost, best)
    return best


@lru_cache(None)
def possible(budget, candidates):
    """A candidate is a world index and its remaining error allowance."""
    if len({WORLDS[i][0] for i, _ in candidates}) <= 1:
        return True
    for fee, bits in PROBES:
        if fee > budget:
            continue
        # Choose a single probe before the adversary replies. Its two
        # subtrees can differ. Empty branches are vacuously successful.
        for reply in (0, 1):
            after = tuple((i, left - (bits[i] != reply)) for i, left in candidates
                          if left or bits[i] == reply)
            if not possible(budget - fee, after):
                break
        else:
            return True
    return False


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--paths', action='store_true', help='print each run, with 1-based error positions')
    verbose = parser.parse_args().paths
    observed = exhaust(fixed, verbose), exhaust(adaptive, verbose)
    if observed != ({12: 28}, {8: 4, 9: 8, 10: 8}):
        raise SystemExit('Unexpected path distribution')
    initial = tuple((i, 1) for i in range(len(WORLDS)))
    results = fixed_min(), next((b for b in range(13) if possible(b, initial)), None)
    if results != (12, 10):
        raise SystemExit('Unexpected minima ' + repr(results))
    print('Minimum budgets verified: fixed 12, adaptive 10.')
