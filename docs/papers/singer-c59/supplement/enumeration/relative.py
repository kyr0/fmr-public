"""Optional upper-bound replay in shift coordinates, with no sorted rank table."""
import json
from pathlib import Path

N = 1180
C59 = {0, 52, 141, 247, 301, 323, 351, 384, 434, 485,
       643, 670, 730, 839, 861, 896, 932, 1048, 1072, 1154}


def project(x):
    return 11*x % 295


def verify(test, message):
    if not test:
        raise ValueError(message)



def check():
    # Compute the base mask from literal occupied cells without a difference table.
    base = sum(1 << d for d in range(N)
               if C59.isdisjoint((d+c) % N for c in C59))
    # live bit d means that a shift d beyond the last shift remains disjoint
    # from every chosen tile. Positive projection advances the group. For
    # projection zero, x+d must stay below N to increase the translated shift.
    positive = sum(1 << d for d in range(N) if project(d) > 0)
    ordered = [positive | ((1 << (N-x))-1) for x in range(N)]
    step = [sum(1 << d for d in range(N) if project(d) <= t) for t in range(295)]
    budget = [295*i//25 for i in range(25)]
    p = list(map(project, range(N)))
    levels = [0]*25
    path = [0]*24
    survivors = []

    def walk(i, x, y, live):
        levels[i] += 1
        if i == 24:
            raise ValueError(f"25 shifts found: {path + [x]}")
        path[i] = x
        if i == 23:
            survivors.append(tuple(path))
        choices = live & ordered[x] & step[budget[i+1]-y]
        while choices:
            bit = choices & -choices
            choices ^= bit
            d = bit.bit_length()-1
            moved = (live >> d) | (live << (N-d))
            walk(i+1, (x+d) % N, y+p[d], base & moved)

    walk(0, 0, 0, base)
    source = Path(__file__).resolve().parents[1] / "data" / "enumeration.jsonl"
    reference = json.loads(source.read_text(encoding="utf-8").splitlines()[0])
    verify((reference["k"], reference["m"], reference["nodes"]) == (25, 44, sum(levels)), "target")
    verify(levels == reference["levels"], "prefix counts disagree")
    verify(sorted(survivors) == sorted(map(tuple, reference["paths24"])), "survivors disagree")
    print("Relative masks agree at all levels.", sum(levels), "prefixes and", len(survivors), "survivors.")


if __name__ == "__main__":
    check()
