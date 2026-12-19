"""§§7–9, Theorems 5–6. Batch limits in one polarity block. Python 3 only.

For N = 2e+1 the optimum equals N(U+V) minus max min(mU,(N-m)V) over
integers 0 <= m <= e. To check this, for every first batch (a,b) and feasible
reply counts (i,j), compute the least fixed continuation (x,y). Independently
minimize over a,b the maximum of (a+x)U + (b+y)V over these i,j.

The split formula uses only two possible integer roundings. The independent
check enumerates all first batches and computes what a fixed second batch must
distinguish from the four underlying assignments. Prices may include zero.
"""
from functools import lru_cache
from itertools import combinations, product


def two_batches(u, v, errors):
    """Return the minimum worst cost and one optimal first batch (U, V counts)."""
    if not (u >= v >= 0 and errors >= 0):
        raise ValueError("Require U >= V >= 0 and a nonnegative error allowance")
    n = 2 * errors + 1
    # m is the number of cheaper readings. The two savings cross at n*v/(u+v).
    lo = n * v // (u + v) if u else 0
    return min((n * (u + v) - min(m * u, (n - m) * v), (n - m, m))
               for m in {lo, min(lo + 1, errors)})


def continuations(a, b, errors):
    """Every feasible first reply count gives two second-batch requirements."""
    # Order is immaterial within a batch. Enumerate counts of ones, including
    # those above half, without assuming which underlying bit is more likely.
    for i, j in product(range(a + 1), range(b + 1)):
        live = []
        for x, y in product((0, 1), repeat=2):
            used = (a - i if x else i) + (b - j if y else j)
            if used <= errors:
                live.append((x, y, errors - used))
        if not live:
            continue
        need = [0, 0]
        for (x, y, r), (xx, yy, s) in combinations(live, 2):
            if (x ^ y) == (xx ^ yy):
                continue
            # Opposite parities differ in exactly one coordinate. The two
            # residual Hamming balls separate iff that distance exceeds r+s.
            bit = 0 if x != xx else 1
            need[bit] = max(need[bit], r + s + 1)
        yield tuple(need)


def least_batches(u, v, errors, budget):
    """§8, Theorem 6. Return None if no strategy fits the budget."""
    if not (u >= v >= 0 and errors >= 0):
        raise ValueError("Require U >= V >= 0 and a nonnegative error allowance")
    n = 2 * errors + 1
    if budget < max(n * u + v, (errors + 1) * u + n * v):
        return None
    if budget >= n * (u + v):
        return 1
    # In this interval v > 0. Reserve n costly readings and see how many
    # cheap ones still fit. The last batch resolves the remaining bit.
    b = (budget - n * u) // v
    target = max(1, errors + 1 - b)
    t, batches = 0, 1
    while t < target:
        t = min(target, (budget - (n - 2 * t) * v) // u - errors)
        batches += 1
    return batches


def batch_costs(u, v, errors):
    """Independent minimax check. Enumerate batches and possible reply counts."""
    @lru_cache(None)
    def cost(h, k, left, rounds):
        # Absolute leads h,k and errors left after paying both minority counts.
        # An uncertain bit of lead h needs n-h more readings in a fixed batch.
        # This is also a cap for the next batch. After that many readings
        # its value is known and any excess replies can be simulated honestly.
        n = 2 * left + 1
        best = ((n - h) * u if h <= left else 0) + ((n - k) * v if k <= left else 0)
        if rounds == 1 or h > left or k > left:
            # One uncertain bit cannot benefit from adaptation. Keep both
            # values possible by balancing the two residual error allowances.
            return best
        for a, b in product(range(n - h + 1), range(n - k + 1)):
            fee = a * u + b * v
            if a + b == 0 or fee >= best:
                continue
            worst = 0
            # i,j are increments in the minority counts. For a bit of lead h,
            # z opposing replies among a increase its minority by min(z,h+a-z).
            # All increments from 0 to min(a,(h+a)//2) occur.
            for i, j in product(range(min(left, a, (h + a) // 2) + 1),
                                range(min(left, b, (k + b) // 2) + 1)):
                if i + j > left:
                    continue
                rest = cost(h + a - 2*i, k + b - 2*j, left - i - j, rounds - 1)
                worst = max(worst, rest)
                if fee + worst >= best:
                    break
            best = min(best, fee + worst)
        return best

    return [cost(0, 0, errors, r) for r in range(1, errors + 2)]


def check():
    count = 0
    for errors in range(8):
        n = 2 * errors + 1
        # After n reads the bit is known by majority. Extra copies can be
        # omitted and simulated by honest replies without increasing cost.
        menu = {(a, b): set(continuations(a, b, errors))
                for a, b in product(range(n + 1), repeat=2)}
        for u in range(11):
            for v in range(u + 1):
                costs = {first: max((first[0] + x) * u + (first[1] + y) * v
                                    for x, y in rest)
                         for first, rest in menu.items()}
                cost, split = two_batches(u, v, errors)
                unrestricted = max(n * u + v, (errors + 1) * u + n * v)
                equality = errors * u <= (errors + 1) * v or u >= 2 * errors * v
                if not (min(costs.values()) == cost == costs[split] and
                        (cost == unrestricted) == equality and cost >= unrestricted):
                    raise RuntimeError((errors, u, v, split, cost, min(costs.values())))
                count += 1
                if (errors, u, v) == (2, 3, 1):
                    if cost != 17 or costs[4, 0] != 17 or unrestricted != 16:
                        raise RuntimeError("Cyclic example mismatch")
                    print("U=3, V=1, e=2. Two batches 17, unrestricted 16, fixed 20.")
    print(f"Two-batch optimum and equality criterion checked in {count} cases.")


    checked = 0
    for u, v in ((3, 2), (2, 1), (3, 1)):
        minima = []
        for e in range(1, 7):
            costs = batch_costs(u, v, e)
            optimum = max((2*e + 1) * u + v, (e + 1) * u + (2*e + 1) * v)
            if costs[-1] != optimum or costs[1] != two_batches(u, v, e)[0]:
                raise RuntimeError((u, v, e, costs))
            for budget in range(optimum, costs[0] + 1):
                first = next(r for r, c in enumerate(costs, 1) if c <= budget)
                if first != least_batches(u, v, e, budget):
                    raise RuntimeError((u, v, e, budget, first))
                checked += 1
            minima.append(costs.index(optimum) + 1)
        print(f"U={u}, V={v}. Batches for unrestricted optimum, e=1 to 6: {minima}")
    print(f"Batch recurrence checked at {checked} budgets including both endpoints.")


if __name__ == "__main__":
    check()
