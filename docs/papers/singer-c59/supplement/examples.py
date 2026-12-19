"""Recompute the witness, a tied normalization, collision controls and class indices."""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
N = 1180


def require(test, message):
    if not test:
        raise ValueError(message)


def lean_list(source, declaration):
    text = (ROOT / source).read_text(encoding="utf-8")
    _, suffix = text.split(declaration)
    return json.JSONDecoder().raw_decode(suffix.lstrip())[0]


def example():
    derived = json.loads((DATA / "derivation.json").read_text(encoding="utf-8"))
    tile = lean_list("lean/Singer.lean", "def C59 : List Nat :=")
    witness = lean_list("lean/Singer.lean", "def B24 : List Nat :=")
    leaves = lean_list("historical/Leaves.lean", "def leaves : List (List Nat) :=")
    upper, lower, _, _ = map(json.loads, (DATA / "enumeration.jsonl").read_text(encoding="utf-8").splitlines())
    catalog = json.loads((DATA / "orbits.json").read_text(encoding="utf-8"))
    require(tile == derived["C59"] and witness == derived["B24"], "different literals")
    require(leaves == upper["paths24"], "different prefixes")
    require(len(witness) == len(set(witness)) == 24 and all(0 <= b < N for b in witness), "shifts")

    def cells(b):
        return {(b+c) % N for c in tile}

    taken = set().union(*(cells(b) for b in witness))
    require(len(taken) == 480, "witness collision")
    overlap = sorted(cells(52) & taken)
    require(52 not in witness and 52 in overlap, "collision control")
    require(all(taken & cells(x) for x in range(N)), "extension of witness")

    def key(x):
        return (11*x % 295, x)

    ordered = sorted(map(key, witness))
    scores = [24*p - 295*i for i, (p, _) in enumerate(ordered)]
    a = scores.index(max(scores))
    t = ordered[a][1]
    rotated = sorted(((x-t) % N for x in witness), key=key)
    require(rotated == leaves[0], "pivot")
    require(all(25*key(x)[0] <= 295*i for i, x in enumerate(rotated)), "prefix bound")
    require(len({key(x)[0] for x in rotated}) == 6, "ties")

    def index(path):
        rep = min(sorted((x-t) % N for x in path) for t in range(N))
        return [r["representative"] for r in catalog["orbits"]].index(rep)

    upper_ids = list(map(index, leaves))
    lower_ids = list(map(index, lower["paths24"]))
    require(upper_ids == [4, 5, 8] and catalog["B24_index"] == index(witness) == 4, "orbits")
    require(lower_ids == [4, 5, 6, 6, 8, 7, 7, 1, 0, 3, 2], "path indices")
    separate = next(p for p in lower["paths24"] if p not in leaves)
    fails = [i for i, x in enumerate(separate) if 25*key(x)[0] > 295*i]
    require(fails and all(24*key(x)[0] <= 295*i for i, x in enumerate(separate)), "target size")
    return {
        "C59": tile, "B24": witness, "occupied_cells": len(taken),
        "overlap_if_52_added": overlap, "pivot_index": a, "pivot_shift": t,
        "max_score": scores[a], "ordered_projection_shift_pairs": ordered,
        "normalized_B24": rotated, "normalized_projections": [key(x)[0] for x in rotated],
        "target25_prefix_orbits": upper_ids, "target24_path_orbits": lower_ids,
        "target24_only_path": separate, "positions_failing_target25": fails,
    }


if __name__ == "__main__":
    print(json.dumps(example(), indent=2))
