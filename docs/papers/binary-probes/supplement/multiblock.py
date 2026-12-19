#!/usr/bin/env python3
"""§6, Theorem 4. Check adaptive identification across independent blocks.

Each price pair (U, V) lists the more expensive bit first. For state s, the
two normalized true replies in a block are p and p XOR s. Every block has
an independent p. Swapping the two bits just renames p for each fixed s.

The finite game below has no switching rule or one-error formula built in.
It keeps the remaining error allowances of *all* hidden worlds. In addition
we replay the proposed strategy against actual masks and substitutions.
Python 3.9+, standard library only. Run with python3 multiblock.py.
"""
from functools import lru_cache
from itertools import combinations_with_replacement, product


def exact_cost(prices, errors):
    """Minimum worst-case cost, allowing a new choice after each reply.

    Intended for small finite instances. For b blocks the number of worlds
    is 2^(b+1). The allowance of a world is -1 once it has been ruled out.
    An unchanged successor cannot help, even when the query costs zero.
    The subtree at that successor solves the original problem by itself.
    Every other query strictly decreases the sum of allowances on both
    branches, so ordinary finite recursion suffices.
    """
    if not prices or errors < 0 or any(not u >= v >= 0 for u, v in prices):
        raise ValueError("Expected at least one pair U >= V >= 0 and e >= 0")
    worlds = [tuple(bit for p in mask for bit in (p, p ^ state))
              for state in (0, 1)
              for mask in product((0, 1), repeat=len(prices))]
    half = len(worlds) // 2
    costs = [cost for pair in prices for cost in pair]
    questions = tuple(zip(costs, zip(*worlds)))

    @lru_cache(None)
    def value(remaining):
        # The first half represents state 0, the second half state 1.
        if max(remaining[:half]) < 0 or max(remaining[half:]) < 0:
            return 0
        alternatives = []
        for cost, answers in questions:
            branches = [tuple(max(-1, left - (true != reply))
                              for left, true in zip(remaining, answers))
                        for reply in (0, 1)]
            if remaining not in branches:
                alternatives.append(cost + max(map(value, branches)))
        return min(alternatives)

    result = value((errors,) * len(worlds))
    value.cache_clear()
    return result


def strategy_cost(prices, chosen, backup):
    """Explicit one-error strategy. Replay all worlds and feasible histories.

    Read the expensive bit twice. On agreement, take three cheap readings.
    On a tie, take a fresh pair in a cheapest block. If the backup equals
    the chosen block, this is a third expensive reading and one cheap one.
    """
    worst = 0
    for state in (0, 1):
        for mask in product((0, 1), repeat=len(prices)):
            # An error can be absent or occur at one of at most five reads.
            for error in range(6):
                transcript = []
                spent = 0

                def read(block, side):
                    nonlocal spent
                    spent += prices[block][side]
                    truth = mask[block] ^ (side & state)
                    answer = truth ^ (len(transcript) + 1 == error)
                    transcript.append((block, side, answer))
                    return answer

                a, b = read(chosen, 0), read(chosen, 0)
                if a == b:
                    decision = a ^ (sum(read(chosen, 1) for _ in range(3)) >= 2)
                else:
                    decision = read(backup, 0) ^ read(backup, 1)
                if decision != state:
                    raise RuntimeError((prices, state, mask, error, transcript))
                worst = max(worst, spent)
    return worst


def check(prices, expected=None):
    """Compare the formula, a concrete strategy and unrestricted tree search."""
    backup = min(range(len(prices)), key=lambda i: sum(prices[i]))
    m = sum(prices[backup])
    bound, chosen = min((2*u + max(m, 3*v), i) for i, (u, v) in enumerate(prices))
    if sum(prices[chosen]) == m:
        backup = chosen
    realized = strategy_cost(prices, chosen, backup)
    optimum = exact_cost(prices, 1)
    if realized != optimum or bound != optimum or expected not in (None, optimum):
        raise RuntimeError((prices, bound, realized, optimum, expected))
    if expected is not None:
        print(f"{prices}   first block {chosen+1}   tie backup {backup+1}"
              f"   one-error optimum {optimum}")


def main():
    check(((8, 1), (7, 3)), 23)
    check(((4, 1), (3, 2)), 12)
    # Extending the formula beyond one error. These finite two-error tests
    # compare the unrestricted optimum with the proposed upper bound.
    # Agreement on these inputs does not establish a general theorem.
    for prices, expected in ((((8, 1), (7, 3)), 37), (((4, 1), (3, 2)), 19)):
        m = min(map(sum, prices))
        candidate = min(2*u + max(m, 3*v) + max(2*u, u + 2*v) for u, v in prices)
        optimum = exact_cost(prices, 2)
        if optimum != candidate or optimum != expected:
            raise RuntimeError((prices, candidate, optimum, expected))
        print(f"{prices}   two-error optimum {optimum}")
    # All unordered pairs of price pairs with 0 <= V <= U <= 4.
    pairs = [(u, v) for u in range(5) for v in range(u + 1)]
    cases = list(combinations_with_replacement(pairs, 2))
    for prices in cases:
        check(prices)
    print(f"Verified {len(cases)} additional two-block cases, including zero prices")


if __name__ == "__main__":
    main()
