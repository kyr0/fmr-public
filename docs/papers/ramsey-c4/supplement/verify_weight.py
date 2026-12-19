"""§8. Finite exact checks for the weighted three-step walk inequalities.

Run with Python 3.9+ (standard library only). The checks use integer arithmetic
including the comparison with phi^(-5) = (5 sqrt(5)-11)/2. A colored graph
needs only the nonedge path property here, without the stronger condition of
co-criticality. Independent walk counting includes backtracking and triangles.
"""
from itertools import combinations
from math import lcm


def le_phi_minus_five(x, y):
    """Return whether x <= phi^(-5) y for nonnegative integers x,y."""
    assert min(x, y) >= 0
    return (2*x + 11*y)**2 <= 125*y*y


def check_graph(n, edges, mask, D, scale):
    adj = [[] for _ in range(n)]
    for j, (u, v) in enumerate(edges):
        if mask >> j & 1:
            adj[u].append(v)
            adj[v].append(u)
    d = list(map(len, adj))
    assert 0 < D and max(d) <= D
    w = [D - k for k in d]  # D times the paper weight
    A = [sum(w[v] for v in ns) for ns in adj]
    direct = 0
    reach = [0] * n
    for x in range(n):
        for u in adj[x]:
            for v in adj[u]:
                for y in adj[v]:
                    direct += w[x] * w[y]
                    reach[x] |= 1 << y
    # direct = D^2 W. Multiply by scale to clear every remaining denominator.
    assert direct == sum(A[u]*A[v] for u, v in edges if v in adj[u]) * 2
    amgm = sum((scale // k)*a*a*(D*k-a) for k, a in zip(d, A) if k)
    scalar = scale * D**2 * sum(k*(D*k+a) for k, a in zip(d, A))
    assert scale*direct <= amgm
    assert le_phi_minus_five(amgm, scalar)
    assert scalar <= scale * D**4 * sum(d)
    covered = sum(1 << j for j, (x, y) in enumerate(edges) if reach[x] >> y & 1)
    return direct, w, covered


def single_color(n=6):
    edges = list(combinations(range(n), 2))
    scale = lcm(*range(1, n))
    count = 0
    for mask in range(1 << len(edges)):
        degrees = [0]*n
        for j, (u, v) in enumerate(edges):
            if mask >> j & 1:
                degrees[u] += 1
                degrees[v] += 1
        for D in {max(1, max(degrees)), n-1}:
            check_graph(n, edges, mask, D, scale)
            count += 1
    print(f'{count} graph/degree-cap pairs checked on {n} vertices')


def two_colors(n=5):
    edges = list(combinations(range(n), 2))
    full = (1 << len(edges)) - 1
    scale = lcm(*range(1, n))
    tested = saturated = 0
    cache = {}
    for graph in range(1, full):
        d = [0]*n
        missing = []
        for j, (u, v) in enumerate(edges):
            if graph >> j & 1:
                d[u] += 1
                d[v] += 1
            else:
                missing.append((u, v))
        D = max(d)
        red = graph
        while True:
            tested += 1
            for mask in (red, graph ^ red):
                if (mask, D) not in cache:
                    cache[mask, D] = check_graph(n, edges, mask, D, scale)
            a, b = cache[red, D], cache[graph ^ red, D]
            if ((a[2] & b[2]) | graph) == full:
                saturated += 1
                # A nonedge joins distinct vertices, so a three-step walk
                # between them is necessarily a path in a simple graph.
                W = a[0] + b[0]
                lower = 2*sum(w[x]*w[y] for _, w, _ in (a, b) for x, y in missing)
                B = sum(a[1]) + sum(b[1])
                assert W >= lower
                assert B >= D*n
                assert 2*lower >= B*(B-2*D*(D+1)) >= D**2*n*(n-2*(D+1))
                assert le_phi_minus_five(W, D**5*n)
            if not red:
                break
            red = (red-1) & graph
    assert tested == 3**len(edges) - 2**len(edges) - 1
    assert saturated > 0
    print(f'{tested} nonempty noncomplete two-color cases checked on {n} vertices, '
          f'{saturated} with all required paths')


if __name__ == '__main__':
    single_color()
    two_colors()
