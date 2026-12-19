"""§4, “Eight colors at order 125”, Table 1, equation (9) and the §9 star.

Python constructs D and checks its eight images directly. Z3 independently
tests the arithmetic behind (7) for this modulus. Neither result is used
as an assumption by Lean. Run directly or through replay.py.
"""

from collections import Counter
from itertools import product
from math import prod

import z3

Q = 125
N = Q * Q + Q + 1
COLORS = 8  # The paper uses r for this count and R for a ratio.
C = 12  # 2 + 2u in the encoding a + 5b + 25c for a + bu + cu^2


def check(ok, message):
    if not ok:
        raise RuntimeError(message)


def digits(x):
    # The three base-5 digits are coefficients in the basis 1, u, u².
    return x % 5, x // 5 % 5, x // 25


def elt(a, b, c):
    return a % 5 + 5 * (b % 5) + 25 * (c % 5)


def add(a, b):
    x, y, z = digits(a)
    u, v, w = digits(b)
    return elt(x + u, y + v, z + w)


def mul(a, b):
    """In F_125 reduce u^3 to -u-1 and u^4 to -u^2-u."""
    x, y, z = digits(a)
    u, v, w = digits(b)
    k, m = y * w + z * v, z * w
    return elt(x * u - k, x * v + y * u - k - m, x * w + y * v + z * u - m)


def extension_mul(a, b):
    """In the cubic extension reduce w^3 to w+C and w^4 to w^2+Cw."""
    v = [0] * 5
    for i, x in enumerate(a):
        for j, y in enumerate(b):
            v[i + j] = add(v[i + j], mul(x, y))
    for k in (4, 3):
        v[k - 3] = add(v[k - 3], mul(v[k], C))
        v[k - 2] = add(v[k - 2], v[k])
    return tuple(v[:3])


def power_w(n):
    v, a = (1, 0, 0), (0, 1, 0)
    while n:
        if n % 2:
            v = extension_mul(v, a)
        n //= 2
        a = extension_mul(a, a)
    return v


def trace_set():
    # §2, “The base set”. Build F_125 and then F_(125³). Each
    # power of the generator represents a projective point modulo scalars.
    # A cubic over a field is irreducible iff it has no root in the field.
    check(all((u**3 + u + 1) % 5 for u in range(5)), "base cubic reducible")
    check(all(mul(mul(x, x), x) != add(x, C) for x in range(Q)), "extension cubic reducible")
    # A proper divisor of the group order divides order/p for some
    # prime factor p. Test each such exponent to certify that w generates.
    factors = [2, 2, 19, 31, 829]
    order = Q**3 - 1
    check(prod(factors) == order, "bad factorization")
    check(all(all(p % k for k in range(2, p)) for p in factors), "non-prime factor")
    check(power_w(order) == (1, 0, 0), "failed group order")
    check(all(power_w(order // p) != (1, 0, 0) for p in set(factors)), "nonprimitive w")
    # Equation (6). The conjugates of w are the roots of X³−X−C.
    # Their power sums at exponents 0,1,2 are 3,0,2. Multiplying the
    # cubic identity by w^k and taking traces gives S[k+3] = S[k+1]+C S[k].
    # Exponents 0 through N−1 represent every projective point once.
    t = [3, 0, 2]
    for k in range(N - 3):
        t.append(add(t[k + 1], mul(C, t[k])))
    return {i for i, trace in enumerate(t) if trace == 0}


def check_perfect(d):
    # Count ordered pairs. At size q+1 there are exactly q(q+1) = N−1
    # off-diagonal pairs. Every nonzero residue must occur exactly once.
    check(len(d) == Q + 1, "wrong cardinality")
    counts = Counter((x - y) % N for x in d for y in d if x != y)
    check(all(counts[k] == 1 for k in range(1, N)), "non-unique or missing difference")


def check_recoloring():
    # §1, “The degree problem”. In cyclic edge order, closing the red
    # three-edge path in red fails. Test whether any coloring of the four
    # edges works once we can change colors. This is a distinction between
    # quantifiers, not an instance of the asymptotic construction.
    admissible = [edges for edges in product(("red", "blue"), repeat=4)
                  if len(set(edges)) > 1]
    check(("red",) * 4 not in admissible, "monochromatic cycle admitted")
    check(len(admissible) == 14 and ("blue", "red", "red", "red") in admissible,
          "incorrect enumeration of two-color cycles")
    print("C4   14 of 16 colorings admissible   all-red insertion fails")


def check_z3():
    # §3, “Invertibility”. A residue a is a unit modulo N iff there is
    # no nonzero x with ax = 0. For a nonunit take x = N/gcd(a,N).
    # Ask for a counterexample over exact integers, one representative
    # per nonzero residue. Including x = 0 would make every test trivial.
    x = z3.Int("x")
    solver = z3.Solver()
    solver.add(0 < x, x < N)
    # Each coefficient is fixed before solving. For j = 0 it is −m_i
    # (8 cases). For j > 0 it is m_j − m_i (28 cases). One disjunction
    # suffices because the question is whether *any* pair has a witness.
    solver.add(z3.Or([(5**i - 5**j) * x % N == 0
                      for i in range(1, COLORS + 1) for j in range(i)]))
    # Only unsat excludes witnesses for all 36 pairs. This query has no
    # trace set or graph. The Python checks below test the actual images.
    check(solver.check() == z3.unsat, "multiplier collision test failed")
    print(f"Z3 {z3.get_version_string()}   multiplier collision unsat   36 exponent pairs")
    # Keep the domain and change the exponent range. At 3e = 9,
    # p^9 = 1 (mod N), so even the residue 1 witnesses a collision.
    # This checks the strict endpoint in (4), not optimality among all sets.
    boundary = z3.Solver()
    boundary.add(0 < x, x < N, x == 1, (5**(COLORS + 1) - 1) * x % N == 0)
    check(boundary.check() == z3.sat, "expected collision at exponent 9")
    print("Z3   boundary pair (9,0) sat   x=1")


def run():
    check_recoloring()
    check_z3()
    d = trace_set()
    check_perfect(d)
    # These are the two additional hypotheses of Sidon.disjoint.
    check(0 not in d and {5 * x % N for x in d} == d, "base conditions failed")
    used = set()
    factors = [(1 - 5**i) % N for i in range(1, COLORS + 1)]
    # Equation (9). Bijective doubling gives exactly one loop among
    # the N ordered pairs of each sum. The final print uses this identity.
    check(len({2 * x % N for x in range(N)}) == N, "doubling is not bijective")
    for factor in factors:
        # used is the union of earlier images. Disjointness from this
        # union checks every pair of distinct colors exactly when needed.
        image = {factor * x % N for x in d}
        check_perfect(image)
        check(image.isdisjoint(used), "shared residue")
        used.update(image)
    print(f"q={Q}   N={N}   r={COLORS}   multipliers={factors}")
    print(f"{COLORS} disjoint images   {Q+1} marks per image   {N-1} differences each")
    print(f"{(Q+1)*(N-1)//2} undirected edges per color by the sum rule")

    # §9. At a vertex v, the potential neighbor with sum c is c - v.
    # It is lost exactly for c = 2v. Distinct sums give distinct neighbors.
    leaves = (Q-COLORS)*(Q+1)+2
    degrees = Counter(N-1-len(used)+int(2*v % N in used) for v in range(N))
    check(max(degrees) == leaves-1, "wrong maximum degree in the last color")
    check((leaves, N+1) == (14744, 15752), "wrong star example")
    print(f"Complement degrees {dict(degrees)}   star threshold {leaves}   target order {N+1}")


if __name__ == "__main__":
    run()
