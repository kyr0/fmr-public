"""Cross-check projection diagnostics in shift coordinates, plus scan log shape."""
from fractions import Fraction
from pathlib import Path
import json

from structure import A, C, F, MULTIPLIERS, N, profile

HERE = Path(__file__).resolve().parent


def require(condition, detail):
    if not condition:
        raise ValueError(detail)


def check_windows():
    # Build conflicts by testing translated cells. Place a bit at the raw
    # shift index, without compressing or reordering the indices.
    bad = {d for d in range(1, N) if not C.isdisjoint((c+d) % N for c in C)}
    require(F == bad and A == set(range(1, N))-bad, "tile intersections")
    edges = [sum(1 << ((x+d) % N) for d in bad) for x in range(N)]
    tested = 0
    for m in MULTIPLIERS:
        distances, densities = profile(m)
        order = sorted((m*x % N, x) for x in range(N))
        # Count half-circle starts by sliding the inclusion mask on a cycle.
        starts = (1 << (N//2))-1
        overlaps = sum((starts & ((starts >> r) | (starts << (N-r)))).bit_count()
                       for r, x in order if x in bad)
        require(overlaps == N//2*len(bad)-distances, (m, "half-circle"))
        # Record the exact number of ordered collisions after each insertion.
        seen, hits = 0, [0]
        for _, x in order:
            hits.append(hits[-1]+2*(seen & edges[x]).bit_count())
            seen |= 1 << x
        for k, row in densities.items():
            size = 0
            for i, density in enumerate(row, start=1):
                while size < N and k*order[size][0] <= N*i:
                    size += 1
                require(Fraction(hits[size], size*(size-1)) == density, (m, k, i))
                tested += 1
    print(f"Checked {tested} deadline windows and {len(MULTIPLIERS)} half-circle sums.")


def check_log():
    rows = (HERE / "scan.txt").read_text(encoding="utf-8").splitlines()
    require(len(rows) == len(MULTIPLIERS), "scan length")
    distances = json.loads((HERE / "structure.json").read_text(encoding="utf-8"))
    best = distances["three_smallest_distance_sums"][0][0]
    for m, raw in zip(MULTIPLIERS, rows):
        expect = [m, 35967460, 1] if m == best else [m, 71934921, 0]
        require(list(map(int, raw.split())) == expect, (m, raw))
    print(f"Log records a unique minimum of 35967460 at {best} and 589 strict lower bounds above twice the minimum.")


if __name__ == "__main__":
    check_windows()
    check_log()
