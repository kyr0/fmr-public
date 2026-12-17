"""Check the enumeration using actual tiles and explicit group actions."""
from collections import Counter
from pathlib import Path
import json
import sys

DATA = Path(__file__).resolve().parents[1] / "data"

N, M = 1180, 295
MARKS = {0, 52, 141, 247, 301, 323, 351, 384, 434, 485,
         643, 670, 730, 839, 861, 896, 932, 1048, 1072, 1154}
PROFILE = {
    25: (1, 28, 624, 9326, 82077, 472274, 1431225, 2520444, 3129773, 3091135,
         3658424, 3983940, 4653225, 4752161, 3873480, 2427851, 1340209,
         439074, 87850, 12562, 1488, 254, 32, 3, 0),
    24: (1, 30, 726, 10617, 104881, 633785, 1900476, 3763963, 5276121, 6834931,
         9559037, 15599215, 20840212, 23905796, 22586926, 18126060, 10507220,
         3142570, 598416, 55605, 5051, 567, 86, 11),
}


def require(test, reason):
    if not test:
        raise ValueError(reason)


def normalized(shifts, k=24):
    order = sorted((11*x % M, x) for x in shifts)
    return (order[0] == (0, 0) and
            all(k*p <= i*M for i, (p, x) in enumerate(order)))


def read_search(path):
    paths = {25: set(), 24: set()}
    profiles = {}
    with open(path, encoding="ascii") as f:
        for line in f:
            kind, raw_k, *fields = line.split()
            k = int(raw_k)
            row = tuple(map(int, fields))
            require(k in paths, "target")
            if kind == "counts":
                require(k not in profiles, "duplicate profile")
                profiles[k] = row
            else:
                require(kind == "path" and len(row) == 24, "unexpected path")
                require(all(0 <= x < N for x in row) and len(set(row)) == 24, "invalid set")
                require(row == tuple(sorted(row, key=lambda x: (11*x % M, x))), "order")
                require(normalized(row, k) and row not in paths[k], "normalization or duplicate")
                paths[k].add(row)
    require(profiles == PROFILE, "search profiles")
    transcript = (DATA / "enumeration.jsonl").read_text(encoding="utf-8").splitlines()
    for i, k in enumerate((25, 24)):
        ref = json.loads(transcript[i])
        require((ref["k"], ref["m"], ref["nodes"]) == (k, 44, sum(profiles[k])), "identity")
        require(tuple(ref["levels"]) == profiles[k], "different counts")
        require(len(paths[k]) == profiles[k][23] == len(ref["paths24"]), "path count")
        require(paths[k] == set(map(tuple, ref["paths24"])), "different lists")
        print("target", k, "prefixes", sum(profiles[k]), "paths of size 24", len(paths[k]))
    return {tuple(sorted(path)) for path in paths[24]}


def translate(s, t):
    return tuple(sorted((x+t) % N for x in s))


def verify_orbits(leaves):
    # All translations. The class identifier is the least sorted tuple.
    owner = {}
    for leaf in sorted(leaves):
        orbit = {translate(leaf, t) for t in range(N)}
        rep = min(orbit)
        for s in orbit:
            require(owner.setdefault(s, rep) == rep, "overlapping classes")
    require({s for s in owner if normalized(s)} == leaves, "normalized leaves")
    for s in owner:
        occupied = {(x+c) % N for x in s for c in MARKS}
        require(len(occupied) == 480, "tile collision")
    sizes = Counter(owner.values())
    require(len(owner) == 8260 and sorted(sizes.values()) == [295]*2+[590]+[1180]*6,
            "translation orbit sizes")
    classes = sorted(sizes)
    ids = {s: i for i, s in enumerate(classes)}
    reference = json.loads((DATA / "orbits.json").read_text(encoding="utf-8"))
    require(len(classes) == len(reference["orbits"]), "orbit count")
    path_counts = Counter(owner[s] for s in leaves)
    dihedral = set()
    for rep in classes:
        reflected = tuple(sorted(-x % N for x in rep))
        other = owner[reflected]
        dihedral.add(min(rep, other))
        expected = {"representative": list(rep), "size": sizes[rep],
                    "inversion_index": ids[other], "paths": path_counts[rep]}
        require(reference["orbits"][ids[rep]] == expected, "different orbit data")
        print("class", ids[rep], "size", sizes[rep], "inverse class", ids[other],
              "representative", *rep)
    require(len(dihedral) == 8, "dihedral count")
    print("verified sets", len(owner), "translation classes", len(classes),
          "dihedral classes", len(dihedral))
    return owner


def verify_lifts(owner):
    # Independent exhaustive enumeration of all sets invariant under +295.
    # Work with projected tile images, direct occupancy and ordinary integer order.
    tiles = [{(x+c) % M for c in MARKS} for x in range(M)]
    require(len(tiles[0]) == 20, "marks coalesce mod 295")
    lifts = set()
    counts = Counter()

    def extend(path, used):
        counts[len(path)] += 1
        require(len(path) <= 6, "larger quotient packing")
        if len(path) == 6:
            lifts.add(tuple(x+j*M for j in range(4) for x in path))
        for x in range(path[-1]+1, M):
            if tiles[x].isdisjoint(used):
                extend(path + (x,), used | tiles[x])

    extend((0,), tiles[0])
    periodic = {s for s in owner if s[0] == 0 and translate(s, M) == s}
    require(lifts == periodic and len(lifts) == 12, "quotient lifts")
    bases = {owner[s][:6] for s in lifts}
    require(bases == {(0, 10, 31, 44, 65, 75), (0, 14, 29, 43, 58, 72)}, "bases")
    print("quotient counts", *(counts[i] for i in range(1, 8)))
    print("periodic representatives modulo 295", sorted(bases))


if __name__ == "__main__":
    verify_lifts(verify_orbits(read_search(sys.argv[1])))
