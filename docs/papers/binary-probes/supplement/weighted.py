"""§10, Theorem 7. Independent finite checks for the weighted full-sensitivity bound.

For each price vector, the same cost is required for two extreme tasks.
The easier task promises the input is all zero or has one nonzero entry
and asks which of those two situations holds. The harder task requests
all bits of an arbitrary input. Exact search can freely switch coordinates
after each reply. Only the closed-form prediction uses a sorted order.

Run with Python 3.9 or later. No third-party dependencies.
"""

from functools import lru_cache
from itertools import combinations_with_replacement


def exact_cost(prices, errors, words, labels):
    """Minimax over actual words, without a prescribed voting strategy."""
    words = tuple(words)

    @lru_cache(None)
    def visit(remaining):
        # Entry j counts further lies consistent with word j, or -1 if excluded.
        if len({y for r, y in zip(remaining, labels) if r >= 0}) <= 1:
            return 0
        best = float("inf")
        for i, cost in enumerate(prices):
            children = []
            for answer in (0, 1):
                child = tuple(
                    max(-1, r - (((x >> i) & 1) != answer))
                    for r, x in zip(remaining, words)
                )
                # An unchanged child already solves the parent. Its entire
                # subtree can replace this test, even when the test is free.
                if child == remaining:
                    break
                children.append(child)
            else:
                # The sum of remaining allowances strictly falls for each
                # child, so this recursion terminates without a depth cutoff.
                best = min(best, cost + max(visit(v) for v in children))
        if best == float("inf"):
            raise AssertionError("no informative coordinate")
        return best

    return visit((errors,) * len(words))


def predicted(prices, errors):
    w = sorted(prices, reverse=True)
    largest_excess = max(c - sum(w[i + 1:]) for i, c in enumerate(w))
    return (errors + 1) * sum(w) + errors * largest_excess


def main():
    count = 0
    for n, max_errors, max_price in [(1, 5, 4), (2, 5, 5), (3, 3, 4), (4, 2, 2)]:
        for prices in combinations_with_replacement(range(max_price + 1), n):
            for errors in range(max_errors + 1):
                star = exact_cost(prices, errors,
                                  [0] + [1 << i for i in range(n)], [0] + [1] * n)
                all_words = range(1 << n)
                full = exact_cost(prices, errors, all_words, all_words)
                target = predicted(prices, errors)
                if not star == full == target:
                    raise AssertionError((prices, errors, star, full, target))
                count += 1
    print(f"{count} weighted cases passed for both the star promise and full recovery")


    # Also allow every possible assignment on the other four inputs of
    # a three-bit Boolean function sensitive in every coordinate at 000.
    tested = 0
    for pattern in range(16):
        table = [0, 1, 1, 0, 1, 0, 0, 0]
        for j, x in enumerate([3, 5, 6, 7]):
            table[x] = (pattern >> j) & 1
        for prices in combinations_with_replacement(range(4), 3):
            for e in range(2):
                expected = predicted(prices, e)
                actual = exact_cost(prices, e, range(8), table)
                if actual != expected:
                    raise RuntimeError((prices, e, table, actual, expected))
                tested += 1
    print(f"Checked {tested} weighted three-bit cases with a common sensitive input")


if __name__ == "__main__":
    main()
