#!/usr/bin/env python3
"""Check all bounds for the literal tile with integer and rational arithmetic."""

from fractions import Fraction as Q
import json
from math import ceil, factorial, floor
from pathlib import Path

HERE = Path(__file__).resolve().parent
N = 1180
C = (0, 52, 141, 247, 301, 323, 351, 384, 434, 485,
     643, 670, 730, 839, 861, 896, 932, 1048, 1072, 1154)
F = {(x-y) % N for x in C for y in C} - {0}
A = set(range(1, N)) - F
HALF = N // 2
SCALE = 10**32  # units per 1 in the cosine interval table


def require(test, message):
    if not test:
        raise ValueError(message)


def atan_bounds(d):
    """The alternating series for arctan(1/d) after 32 and 33 terms."""
    lo = sum(Q((-1)**k, (2*k+1)*d**(2*k+1)) for k in range(32))
    return lo, lo + Q(1, 65*d**65)


def cosine_table():
    """Each pair (l, h) encloses SCALE * cos(2 pi k / N)."""
    a, b = atan_bounds(5)
    c, d = atan_bounds(239)
    lo, hi = 16*a - 4*d, 16*b - 4*c  # Machin's identity
    table = []
    for k in range(N//4 + 1):
        # Approximate the angle from below, then use |cos'| <= 1.
        x = Q(floor(2*k*lo*SCALE/N), SCALE)
        err = (2*k*hi/N - x) + x**41/factorial(41)
        p = sum((-1)**i*x**(2*i)/factorial(2*i) for i in range(21))
        table.append((floor((p-err)*SCALE), ceil((p+err)*SCALE)))
    # cos(pi - x) = -cos(x), cos(2 pi - x) = cos(x)
    table += [(-h, -l) for l, h in table[-2::-1]]
    table += table[-2:0:-1]
    require(len(table) == N and table[0] == (SCALE, SCALE), "cosine table")
    return table


def spectrum(v, table):
    """Unnormalized real DFT on 0..N/2, in SCALE units, for even v."""
    terms = [(d, a if d in (0, HALF) else 2*a)
             for d, a in enumerate(v) if a]
    for j in range(HALF+1):
        lo = hi = 0
        for d, a in terms:
            l, h = table[(j*d) % N]
            lo += a*(l if a > 0 else h)
            hi += a*(h if a > 0 else l)
        yield lo, hi


def interval(lo, hi, places=16):
    """Decimal endpoints rounded outward with integer arithmetic."""
    m = 10**places

    def fmt(a):
        return ('-' if a < 0 else '') + f'{abs(a)//m}.{abs(a)%m:0{places}d}'

    require(lo <= hi and hi-lo < Q(1, m), "invalid or too wide an interval")
    return [fmt(floor(m*lo)), fmt(ceil(m*hi))]


def hoffman(edges, table):
    eig = list(spectrum([int(x in edges) for x in range(HALF+1)], table))
    degree = len(edges)
    require(eig[0] == (degree*SCALE, degree*SCALE), "degree")
    j = min(range(1, HALF+1), key=eig.__getitem__)
    low, high = eig[j]
    require(high < 0 and all(high < l for i, (l, _) in enumerate(eig) if i != j),
            "minimum frequency not separated")
    lo, hi = Q(low, SCALE), Q(high, SCALE)
    # t -> -N*t/(degree-t) is decreasing on t < 0.
    return {"degree": degree, "min_frequencies": sorted({j, N-j}),
            "least_eigenvalue": interval(lo, hi),
            "Hoffman": interval(-N*hi/(degree-hi), -N*lo/(degree-lo))}


def value(v, table, zero=(), nonpositive=(), nonnegative=False):
    """Check v/v[0], returning the exact sum of its entries."""
    require(type(v) is list and len(v) == HALF+1 and all(type(x) is int for x in v)
            and v[0] > 0, "expected integer half-vector with positive diagonal")
    require(all(v[x] == 0 for x in zero if x <= HALF), "nonzero on an edge")
    require(all(v[x] <= 0 for x in nonpositive if x <= HALF), "wrong dual sign")
    require(not nonnegative or min(v) >= 0, "negative primal entry")
    require(all(l >= 0 for l, h in spectrum(v, table)), "DFT positivity failed")
    s = Q(v[0] + v[HALF] + 2*sum(v[1:HALF]), v[0])
    require(s > 0, "nonpositive mass")
    return s


def verify(cert):
    require(len(F) == 326 and len(A) == 853, "connection sets")
    table = cosine_table()
    g = hoffman(F, table)
    h = hoffman(A, table)
    f = value(cert["f"], table, zero=F)
    r = value(cert["r"], table, zero=A, nonnegative=True)
    p = value(cert["p"], table, zero=F, nonnegative=True)
    q = value(cert["q"], table, nonpositive=A)
    # Parseval gives upper bounds from the paired vector on the other graph.
    g["theta"] = interval(f, N/r)
    g["theta_prime"] = interval(p, N/q)
    h["theta"] = interval(r, N/f)
    h["theta_prime"] = interval(r, N/f)  # r is entrywise nonnegative
    return {"order": N, "conflict": g, "compatibility": h}


if __name__ == "__main__":
    result = verify(json.loads((HERE / "certificate.json").read_text()))
    require(result == json.loads((HERE / "bounds.json").read_text()), "report mismatch")
    print(json.dumps(result, indent=2))
