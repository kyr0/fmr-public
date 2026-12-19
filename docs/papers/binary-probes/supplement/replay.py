#!/usr/bin/env python3
"""§11 Verification and reproduction. Replay Lean, Z3 and finite checks offline."""
from __future__ import annotations

import argparse
import functools
import json
import os
from pathlib import Path
import re
import shutil
import sys
import subprocess
import tempfile


ROOT = Path(__file__).resolve().parent
MODULES = ("Orientation", "Errors", "OneBlock", "Bridge", "Example", "Audit")
ALLOWED = {"propext", "Classical.choice", "Quot.sound"}


def require(test, message):
    if not test:
        raise RuntimeError(message)


def execute(directory, *args):
    env = dict(os.environ, LEAN_PATH=str(directory))
    env.pop("LEAN_SRC_PATH", None)
    env.pop("LEAN_SYSROOT", None)
    result = subprocess.run(args, cwd=directory, env=env, text=True,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    require(result.returncode == 0, f"{args} failed\n{result.stdout}")
    return result.stdout.strip()


def check_lean(directory):
    version = execute(directory, "lean", "--version")
    print(version, flush=True)
    require(re.search(r"version 4\.19\.0\b", version), "Lean 4.19.0 required")
    for mod in MODULES[:-1]:
        out = execute(directory, "lean", "-DwarningAsError=true", "-o", mod + ".olean", mod + ".lean")
        require(not out, f"Unexpected compiler diagnostics\n{out}")
        print(f"Compiled {mod}.lean", flush=True)
    report = execute(directory, "lean", "Audit.lean")
    source = (directory / "Audit.lean").read_text(encoding="utf-8")
    names = re.findall(r"^#print axioms ([\w.]+)$", source, re.MULTILINE)
    found = re.findall(r"'([\w.]+)' (?:does not depend on any axioms|depends on axioms: "
                       r"\[([^\]]*)\])", report)
    require([name for name, _ in found] == names and len(names) == len(set(names)) > 0,
            f"Missing or duplicated audit entries\n{report}")
    used = {a.strip() for _, deps in found for a in deps.split(",") if a.strip()}
    require(used <= ALLOWED, f"Unexpected dependencies {used - ALLOWED}")
    print(f"Audited {len(names)} theorems. Dependencies {sorted(used)}")


def check_z3(directory):
    # §§2–3. Witnesses must succeed, cheaper pairs and decoder failures
    # must be excluded. Reject missing, reordered or unknown answers.
    print(execute(directory, "z3", "-version"))
    out = execute(directory, "z3", "checks.smt2")
    expected = {
        "shared-below": "unsat", "shared-witness": "sat",
        "cell-below": "unsat", "cell-witness": "sat",
        "shift-below": "unsat", "shift-witness": "sat",
        "singleton-block": "unsat", "shared-decode": "unsat",
        "cell-decode": "unsat", "shift-decode": "unsat", "arbitrary-pair-decode": "unsat",
    }
    require(out.split() == [word for item in expected.items() for word in item],
            f"Unexpected solver report\n{out}")
    print(f"Validated {len(expected)} SMT queries")


def feasible(u, v, errors, budget):
    """Direct bounded tree search over the four normalized worlds.

    Track mismatches to all four candidates, without vote deficits or
    symmetry reductions. Impossibility for a world is permanent. The
    positive prices in this finite test make money strictly decrease.
    """
    worlds = ((0, 0), (0, 1), (1, 0), (1, 1))

    @functools.lru_cache(None)
    def win(losses, money):
        possible = {a ^ b for (a, b), d in zip(worlds, losses) if d <= errors}
        # A unique parity is enough. An empty set is an impossible branch.
        if len(possible) <= 1:
            return True
        for bit, fee in enumerate((u, v)):
            if fee > money:
                continue
            for reply in (0, 1):
                updated = tuple(min(errors + 1, d + (world[bit] != reply))
                                for d, world in zip(losses, worlds))
                if not win(updated, money - fee):
                    break
            else:
                # This same query wins for both replies at the lower budget.
                return True
        return False

    return win((0, 0, 0, 0), budget)


def cyclic_feasible(n, marks, errors, budget):
    """§11, Table 2. Search the raw shared-polarity problem directly.

    Move each mark, then read the requested cell. A world is a direction
    and a persistent mask. Only the direction must be determined at a leaf.
    No pair bound, vote normalization or cheapest-class pruning is used.
    """
    worlds = [(direction, mask) for direction in (-1, 1) for mask in (0, 1)]
    probes = []
    for b in range(min(n, budget)):
        occupied = [{(z + direction*b) % n for z in marks} for direction, _ in worlds]
        for t in range(min(n, budget-b)):
            answers = tuple((t in cells) ^ mask
                            for cells, (_, mask) in zip(occupied, worlds))
            probes.append((1 + b + t, answers))
    probes.sort()

    @functools.lru_cache(None)
    def win(money, remaining):
        # A negative allowance rules out one world. Worlds never reenter.
        if max(remaining[:2]) < 0 or max(remaining[2:]) < 0:
            return True
        for fee, answers in probes:
            if fee > money:
                break
            if all(win(money-fee, tuple(max(-1, r-(answer != received))
                                        for r, answer in zip(remaining, answers)))
                   for received in (0, 1)):
                return True
        return False

    return win(budget, (errors,)*4)


def check_data(directory):
    data = json.loads((directory / "instance.json").read_text(encoding="utf-8"))
    n, marks = data["modulus"], set(data["marks"])
    require(n == 1180 and len(marks) == len(data["marks"]) == 20
            and all(0 <= z < n for z in marks), "Invalid pattern")
    # Ensure literal inputs to the two formalizations match the data file.
    lean = (directory / "Example.lean").read_text(encoding="utf-8")
    raw_marks = re.search(r"def marks : List Nat := (\[[^\]]+\])", lean)
    smt = (directory / "checks.smt2").read_text(encoding="utf-8")
    require(raw_marks and json.loads(raw_marks[1]) == data["marks"]
            and list(map(int, re.findall(r"\(= z (\d+)\)", smt))) == data["marks"],
            "Mismatched mark lists")

    def raw(b, t):
        return int((t + b) % n in marks), int((t - b) % n in marks)

    for row in data["probes"]:
        b, t = row["shift"], row["cell"]
        require(raw(b, t) == (row["inverse"], row["forward"])
                and 1 + b + t == row["price"], f"Wrong probe {row}")
    # Exhaust all n² probes. Compute minima independently within each cell and shift.
    cheapest = [[2*n, 2*n] for _ in range(n)]
    by_shift = [[2*n, 2*n] for _ in range(n)]
    for t, best in enumerate(cheapest):
        for b in range(n):
            inverse, forward = raw(b, t)
            d = inverse ^ forward
            best[d] = min(best[d], 1 + b + t)
            by_shift[b][d] = min(by_shift[b][d], 1 + b + t)
    # For one polarity minimize each class separately. For per-cell
    # polarities sum within each cell before minimizing over cells.
    shared = sum(min(col) for col in zip(*cheapest))
    cell = min(map(sum, cheapest))
    shift = min(map(sum, by_shift))
    require((shared, cell, shift) == (4, 5, 5), f"Unexpected minima {shared}, {cell}, {shift}")
    for label, floor in (("shared", shared), ("per_cell", cell), ("per_shift", shift)):
        pair = data["attaining_pairs"][label]
        b, t = pair["agreement"]
        a, w = pair["disagreement"]
        require((label == "shared" or (t == w if label == "per_cell" else b == a))
                and len(set(raw(b, t))) == 1 and len(set(raw(a, w))) == 2
                and 2 + b + t + a + w == pair["price"] == floor, f"Wrong {label} pair")
    print(f"Enumerated {n*n} probes. Shared minimum {shared}. Cell minimum {cell}. Shift minimum {shift}")
    require([row["errors"] for row in data["budgets"]] == list(range(4)),
            "Expected the four error allowances of Table 2")
    for row in data["budgets"]:
        e = row["errors"]
        require(row["shared_static"] == (2*e+1)*shared and
                row["cell_static"] == (2*e+1)*cell and
                row["shift_static"] == (2*e+1)*shift and
                row["shared_adaptive"] == 6*e+4, f"Wrong budget {row}")
        k = row["shared_adaptive"]
        require(cyclic_feasible(n, marks, e, k) and
                not cyclic_feasible(n, marks, e, k-1), f"Raw cyclic search failed {row}")
    print("Checked all four shared adaptive budgets directly from shifted marks and masks")
    # §5, (8). Each claimed optimum must win. One unit less must fail.
    # The formula supplies test budgets only. It never prunes the search.
    tested = 0
    for u in range(1, 6):
        for v in range(1, u+1):
            for e in range(4):
                optimum = max((2*e+1)*u + v, (e+1)*u + (2*e+1)*v)
                require(feasible(u, v, e, optimum) and not feasible(u, v, e, optimum-1),
                        f"Tree search mismatch {u, v, e}")
                tested += 1
    print(f"Checked {tested} one-block optima at the claimed budget and one below")


    # §§6–10 and 12. These standalone tests use Python, never an assertion
    # introduced into a Lean proof. Each runs in a fresh interpreter.
    for name in EXTRA:
        print(execute(directory, sys.executable, "-I", name))


EXTRA = ["multiblock.py", "batches.py", "weighted.py", "parity.py"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("part", choices=("all", "lean", "z3", "data"),
                        default="all", nargs="?")
    part = parser.parse_args().part
    with tempfile.TemporaryDirectory(prefix="orientation-") as tmp:
        directory = Path(tmp)
        for name in [m + ".lean" for m in MODULES] + ["lean-toolchain", "checks.smt2",
                                                     "instance.json"] + EXTRA:
            shutil.copyfile(ROOT / name, directory / name)
        for label, check in (("lean", check_lean), ("z3", check_z3), ("data", check_data)):
            if part in ("all", label):
                check(directory)
    print("All requested checks passed")


if __name__ == "__main__":
    main()
