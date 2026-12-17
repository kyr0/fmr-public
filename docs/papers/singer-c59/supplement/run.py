"""Reproduce the order-59 checks in temporary build directories."""
import argparse
import os
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent
PYTHON = [sys.executable, "-B"]
DEFAULT = ("derive", "examples", "enumerate", "independent", "python", "last", "z3", "history", "lean")
OPTIONS = DEFAULT + ("conditional", "comparisons", "native")


def run(argv, capture=False):
    return subprocess.run(argv, check=True, cwd=ROOT, stdout=subprocess.PIPE if capture else None).stdout


def compare(output, target):
    if output != (ROOT / target).read_bytes():
        raise ValueError(f"Recomputed bytes differ from {target}")
    print("Matched", target, flush=True)


def cpp(directory, mode):
    implementation = "independent" if mode == "independent" else "enumeration"
    binary = directory / "enumerate"
    compiler = os.environ.get("CXX", "c++")
    run([compiler, "-std=c++20", "-O3", "-Wall", "-Wextra", "-pedantic",
         implementation + "/enumerate.cpp", "-o", binary])
    if mode == "comparisons":
        compare(run([binary, "--comparisons"], capture=True), "data/comparisons.txt")
        return
    output = run([binary], capture=True)
    transcript = directory / "search.txt"
    transcript.write_bytes(output)
    if mode == "independent":
        run([*PYTHON, "independent/verify.py", transcript])
    else:
        compare(output, "data/enumeration.jsonl")
        compare(run([*PYTHON, "enumeration/audit.py", transcript], capture=True), "data/orbits.json")


def check(mode):
    print(f"\n[{mode}]", flush=True)
    if mode == "lean":
        run([*PYTHON, "kernel/verify.py"])
    elif mode in {"native", "conditional"}:
        args = ["--conditional"] if mode == "conditional" else []
        run([*PYTHON, "lean/replay.py", *args])
    elif mode in {"enumerate", "independent", "comparisons"}:
        with tempfile.TemporaryDirectory(prefix="c59-build-") as temp:
            cpp(Path(temp).resolve(), mode)
    elif mode == "python":
        run([*PYTHON, "enumeration/relative.py"])
    elif mode == "history":
        run([*PYTHON, "history/replay.py"])
    elif mode == "derive":
        compare(run([*PYTHON, "derive_tile.py"], capture=True), "data/derivation.json")
    elif mode == "examples":
        compare(run([*PYTHON, "examples.py"], capture=True), "data/examples.json")
    elif mode == "last":
        compare(run([*PYTHON, "last/last.py"], capture=True), "last/certificate.json")
    elif mode == "z3":
        run([*PYTHON, "check_witness_z3.py"])
        run([*PYTHON, "last/check_z3.py"])
    else:
        raise ValueError(mode)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, epilog="Default order is " + ", ".join(DEFAULT))
    parser.add_argument("checks", nargs="*", metavar="CHECK", help="Choose from " + ", ".join(OPTIONS))
    selected = parser.parse_args().checks or DEFAULT
    if set(selected) - set(OPTIONS):
        parser.error("Unknown check. Choose from " + ", ".join(OPTIONS))
    for mode in selected:
        check(mode)
    print("\nPassed", ", ".join(selected))
