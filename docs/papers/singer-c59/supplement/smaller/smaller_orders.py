"""Reproduce the smaller normalized classical Singer packing maxima in Python 3."""
import json
from math import isqrt


def require(condition):
    if not condition:
        raise ArithmeticError("verification failed")


def prime(v):
    return v >= 2 and all(v % d for d in range(2, isqrt(v) + 1))


def mul8(a, b):
    # Bits encode coefficients in F2[X]/(X^3 + X^2 + 1).
    product = 0
    while b:
        if b & 1:
            product ^= a
        b >>= 1
        a <<= 1
        if a & 8:
            a ^= 0b1101
    return product


def tile(q, c, g):
    """Trace-zero exponents for theta^3 = theta + c. Then quotient by <q>."""
    v = q*q + q + 1
    n = (v - 1) // 3
    require(q % 3 == 2 and prime(v))
    require({pow(g, i, v) for i in range(v - 1)} == set(range(1, v)))
    require(pow(g, n, v) in (q, q*q))
    if q == 8:
        require(all((mul8(x, mul8(x, x)) ^ x ^ c) != 0 for x in range(q)))
        traces = [1, 0, 0]
        for j in range(v - 3):
            traces.append(traces[j+1] ^ mul8(c, traces[j]))
    else:
        require(prime(q) and all((x**3 - x - c) % q for x in range(q)))
        traces = [3 % q, 0, 2 % q]
        for j in range(v - 3):
            traces.append((traces[j+1] + c * traces[j]) % q)
    D = {i for i, t in enumerate(traces) if t == 0}
    require(len(D) == q+1 and 0 not in D and sum(D) % v == 0)
    require(len({(x-y) % v for x in D for y in D}) == v)
    C = [i for i in range(n) if pow(g, i, v) in D]
    require({pow(g, i+j*n, v) for i in C for j in range(3)} == D)
    return n, C


def exhaust(n, C, m, k):
    """Count all ordered prefixes through size k, testing overlap on actual cells."""
    xs = sorted(range(n), key=lambda x: (m*x % n, x))
    cells = [sum(1 << ((x+c) % n) for c in C) for x in xs]
    later = [sum(1 << j for j in range(i+1, n) if not cells[i] & cells[j])
             for i in range(n)]
    due = [sum(1 << j for j, x in enumerate(xs) if k*(m*x % n) <= n*i)
           for i in range(k)]
    levels = [0]*k
    example = []
    path = [0]

    def visit(live):
        i = len(path)
        levels[i-1] += 1
        if i == k:
            if not example:
                example.extend(path)
            return
        choices = live & due[i]
        while choices:
            bit = choices & -choices
            choices ^= bit
            j = bit.bit_length() - 1
            path.append(xs[j])
            visit(live & later[j])
            path.pop()

    visit(later[0])
    return levels, example


def verify(q, c, g, m, k):
    n, C = tile(q, c, g)
    if q == 17:
        require(sorted((x+37) % n for x in C) == [0, 10, 30, 35, 37, 59])
    levels, B = exhaust(n, C, m, k)
    require(len(B) == len(set(B)) == k)
    require(len({(x+b) % n for x in C for b in B}) == k*len(C))
    failed, extra = exhaust(n, C, m, k+1)
    require(not extra and failed[-1] == 0)
    return dict(q=q, v=q*q+q+1, c=c, g=g, n=n, C=C, m=m, maximum=k,
                witness=B, prefixes_k=levels, prefixes_k_plus_1=failed,
                nodes_k=sum(levels), nodes_k_plus_1=sum(failed))


if __name__ == "__main__":
    # Order, cubic constant, primitive residue, ordering multiplier, claimed maximum.
    for case in [(2, 1, 3, 1, 2), (5, 2, 3, 1, 5), (8, 5, 5, 1, 8),
                 (17, 2, 5, 1, 14), (41, 1, 3, 83, 20)]:
        print(json.dumps(verify(*case)))
