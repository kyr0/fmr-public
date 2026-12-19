"""Audit the smaller-order projection comparisons using literal cell intersections."""
import argparse
import csv
import json
from math import gcd
from pathlib import Path

from smaller_orders import exhaust, require, tile

HERE = Path(__file__).resolve().parent
LIMIT = 2_000_000


def levels(n, cells, m, k, depth):
    """Count through 'depth' using k's unchanged deadlines, including ties."""
    order = sorted(range(n), key=lambda x: (m*x % n, x))
    # Bits are indexed by the original shifts, not by their sorted ranks.
    future = [0]*n
    due = [0]*depth
    seen = 0
    for x in reversed(order):
        future[x] = seen & cells[x]
        seen |= 1 << x
        for i in range(1, depth):
            if k*(m*x % n) <= n*i:
                due[i] |= 1 << x

    result = [1] + [0]*(depth-1)

    def visit(live, i):
        choices = live & due[i]
        result[i] += choices.bit_count()
        if i+1 < depth:
            while choices:
                x = choices.bit_length()-1
                choices ^= 1 << x
                visit(live & future[x], i+1)

    visit(future[0], 1)
    return result


def audit(record, full):
    q = record["q"]
    n, C = tile(q, record["c"], record["g"])
    k = record["maximum"]+1
    require(n == record["n"] and C == record["C"])
    F = {(x-y) % n for x in C for y in C if x != y}
    masks = [sum(1 << ((x+c) % n) for c in C) for x in range(n)]
    cells = [sum(1 << j for j, b in enumerate(masks) if not a & b) for a in masks]
    require(F == {x for x in range(1, n) if masks[x] & masks[0]})

    costs, scores = {}, {}
    if q >= 17:
        with (HERE / f"sweep{q}.csv").open(newline="") as stream:
            header, *rows = csv.reader(stream)
        require(header == ["q", "m", "gcd", "L", "through_size", "prefixes", "status"]
                + [f"size{i}" for i in range(1, k+1)])
        require(len(rows) == n//2)
    for m in range(1, n//2+1):
        scores[m] = sum(min((m*d) % n, (-m*d) % n) for d in F)
        if q < 17:
            counts = exhaust(n, C, m, k)[0]
            require(counts[-1] == 0)
            costs[m] = sum(counts)
            continue
        row = rows[m-1]
        require(len(row) == len(header))
        require(list(map(int, row[:4])) == [q, m, gcd(m, n), scores[m]])
        depth, costs[m] = map(int, row[4:6])
        require(4 <= depth <= k)
        counts = list(map(int, row[7:7+depth]))
        require(row[7+depth:] == [""]*(k-depth))
        require(sum(counts) == costs[m] and min(counts) >= 0)
        if depth == k:
            require(row[6] == "exact" and counts[-1] == 0)
        else:
            require(q == 41 and row[6] == "lower" and costs[m] >= LIMIT)
        require(q == 17 or sum(counts[:-1]) < LIMIT)
        if m == record["m"]:
            require(counts == record["prefixes_k_plus_1"])
        through = depth if full or depth == k else 4
        require(levels(n, cells, m, k, through) == counts[:through])

    def winners(values):
        return [m for m, v in values.items() if v == min(values.values())]

    best = {2: [1], 5: [3], 8: [3, 9], 17: [41], 41: [83]}[q]
    require(winners(costs) == best)
    require(winners(scores) == ([3, 6, 9, 12] if q == 8 else best))
    if q == 8:
        require([costs[m] for m in winners(scores)] == [1, 4, 1, 64])
    if q == 17:
        require(sorted((v, m) for m, v in costs.items())[:2] == [(8, 41), (33, 21)])
        require(sorted((v, m) for m, v in scores.items())[:2] == [(478, 41), (576, 42)])
        require(costs[42] == 170 and scores[21] == 654)
        require(sum(v < costs[42] for v in costs.values()) == 6)
        require(sum(v < scores[21] for v in scores.values()) == 7)
    if q == 41:
        for values, expected in [(scores, [18226, 18266, 18786]),
                                 (costs, [182933, 386715, 1146699])]:
            first = sorted((v, m) for m, v in values.items())
            require(first[:3] == list(zip(expected, [83, 257, 15])))
            require(first[3][0] > first[2][0])
        require(sum(v >= LIMIT for v in costs.values()) == 284)
    print(f"q={q}  classes={n//2}  score minimizers={winners(scores)}  "
          f"prefix minimizers={best}  minimum={min(costs.values())}", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--all", action="store_true", help="recount all lower bounds to their last supplied size")
    args = parser.parse_args()
    records = [json.loads(line) for line in (HERE / "smaller_orders.jsonl").read_text().splitlines()]
    require([r["q"] for r in records] == [2, 5, 8, 17, 41])
    for record in records:
        audit(record, args.all)
    print("Recounted all supplied levels." if args.all else
          "Recounted exact rows and sizes 1–4 of lower bounds. Use --all for every level.")
