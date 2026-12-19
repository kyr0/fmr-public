"""§9. Construct the nine-color witness on 73 vertices.

This small finite check covers only the lower side of the Ramsey equality.
The upper side uses the published extremal bound at 74 vertices.
"""
from itertools import combinations
from collections import Counter

def verify():
    N = 73
    marks = {pow(2, i, N) for i in range(9)}
    assert len(marks) == 9
    assert Counter((x-y) % N for x in marks for y in marks if x != y) == Counter(range(1, N))
    sets = [{(1-2**i)*x % N for x in marks} for i in range(1, 9)]
    assert sum(map(len, sets)) == len(set.union(*sets)) == N-1
    assert set.union(*sets) == set(range(1, N))
    by_sum = {s: i for i, block in enumerate(sets) for s in block}
    # Rebuild every edge rather than assuming the sum graph has the right degree.
    nb = [[set() for _ in range(N)] for _ in range(9)]
    for x, y in combinations(range(N), 2):
        color = by_sum.get((x+y) % N, 8)
        nb[color][x].add(y)
        nb[color][y].add(x)
    for graph in nb[:8]:
        assert max(len(graph[x] & graph[y]) for x, y in combinations(range(N), 2)) <= 1
        assert sum(map(len, graph)) == 2*324
    assert max(map(len, nb[8])) == 1 and sum(map(len, nb[8])) == 72
    print("Order 8   8 x 324 edges, 36 matching edges, all 2628 pairs checked")

if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O so the assertions are active")
    verify()
