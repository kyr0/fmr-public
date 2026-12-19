"""§12. Price of batching for the three-bit parity example.

An exact finite calculation, independent of the two-bit threshold formula.
"""
from functools import lru_cache
from itertools import product


def optimum(prices, errors, rounds):
    """Minimum worst cost of parity with independent bits and a batch cap."""
    @lru_cache(None)
    def visit(leads, left, limit):
        # Every assignment to the bits is allowed. Changing the winner on
        # any one coordinate changes parity. If that bit is uncertain,
        # the two worlds use 0 and h errors beyond the minority counts.
        # Thus a final fixed batch needs at least 2*left+1-h more reads
        # there. These counts suffice by taking a majority in each bit.
        caps = tuple(2*left+1-h if h <= left else 0 for h in leads)
        best = sum(x*y for x, y in zip(prices, caps))
        if limit == 1 or not best:
            return best
        # More reads in this batch than a final majority needs are
        # redundant. Simulate them truthfully after the batch returns.
        for counts in product(*(range(c+1) for c in caps)):
            fee = sum(x*y for x, y in zip(prices, counts))
            if fee >= best or not any(counts):
                continue
            # Of the a new answers let j oppose the current leader.
            # The minority increases by min(j,h+a-j), so exactly the
            # integers 0 through min(a,(h+a)//2) can occur. The sum of
            # those increases must respect the remaining error limit.
            choices = [range(min(a, (h+a)//2, left)+1)
                       for h, a in zip(leads, counts)]
            worst = 0
            for extra in product(*choices):
                residual = left - sum(extra)
                if residual < 0:
                    continue
                new = tuple(h+a-2*j for h, a, j in zip(leads, counts, extra))
                worst = max(worst, visit(new, residual, limit-1))
                if fee + worst >= best:
                    break
            best = min(best, fee + worst)
        return best
    return visit((0,) * len(prices), errors, rounds)


if __name__ == "__main__":
    costs = [optimum((4, 2, 1), 2, count) for count in range(1, 5)]
    if costs != [35, 27, 24, 23]:
        raise RuntimeError(costs)
    print("Three-bit parity, prices 4,2,1 and two errors, budgets by round cap", costs)
