"""Reproduce the order-59 checks in temporary build directories."""
import argparse
import re, json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent
PYTHON = [sys.executable, "-B"]
DEFAULT = ("derive", "examples", "enumerate", "independent", "python", "last", "z3", "history", "smaller", "bounds", "structure", "singer")
OPTIONS = DEFAULT + ("sweep", "conditional", "comparisons", "native", "lean", "field", "baseline", "scan", "score")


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
    elif mode in {"singer", "field"}:
        run([*PYTHON, "kernel/derived.py", mode])
    elif mode == "score":
        # Separate arithmetic comparison. It is not a dependency of the maximum.
        src = ROOT/"multiplier"/"Score59.lean"
        tile = re.search(r'def tile : List Nat :=\s*(\[[0-9,\s]+\])', src.read_text())
        if not tile or json.loads(tile[1]) != json.loads((ROOT/"data/derivation.json").read_text())["C59"]:
            raise ValueError("Score tile mismatch")
        with tempfile.TemporaryDirectory() as tmp:
            dst = Path(tmp)/src.name
            dst.write_bytes(src.read_bytes())
            text = subprocess.check_output(["lean", "-j1", "-DElab.async=false",
                                            "-DwarningAsError=true", dst.name],
                                           cwd=tmp, env=dict(os.environ,LEAN_PATH=tmp), text=True)
        reported = set()
        for line in text.splitlines():
            m = re.fullmatch(r"'C59Score\.(\w+)' depends on axioms: \[(.*)\]", line)
            if not m or not set(m[2].split(', ')) <= {"propext","Quot.sound","Classical.choice"}:
                raise ValueError(line)
            reported.add(m[1])
        if reported != {"distance_eq","sizes","ranking"}:
            raise ValueError("Incomplete audit")
        print(text)
    elif mode == "smaller":
        compare(run([*PYTHON, "smaller/smaller_orders.py"], capture=True), "smaller/smaller_orders.jsonl")
        run([*PYTHON, "smaller/verify_sweep.py"])
        run([*PYTHON, "smaller/crosscheck.py"])
    elif mode == "sweep":
        # Rebuild both multiplier traversals and audit each saved level.
        with tempfile.TemporaryDirectory() as tmp:
            for name in ("sweep", "independent"):
                binary = Path(tmp) / name
                run([os.environ.get("CXX", "c++"), "-std=c++20", "-O3",
                     "-Wall", "-Wextra", "-pedantic", "smaller/"+name+".cpp", "-o", binary])
                for suffix in (["17", "41"] if name=="sweep" else [""]):
                    compare(run([binary]+([suffix] if suffix else []), capture=True),
                            "smaller/"+name+suffix+".csv")
        run([*PYTHON, "smaller/verify_sweep.py", "--all"])
        run([*PYTHON, "smaller/crosscheck.py"])
    elif mode == "bounds":
        run([*PYTHON, "-I", "-S", "bounds/check.py"])
    elif mode == "baseline":
        run([*PYTHON, "baseline/verify.py"])
    elif mode == "structure":
        compare(run([*PYTHON, "multiplier/structure.py"], capture=True), "multiplier/structure.json")
        run([*PYTHON, "multiplier/verify.py"])
    elif mode == "scan":
        with tempfile.TemporaryDirectory() as tmp:
            binary = Path(tmp).resolve()/"scan"
            run([os.environ.get("CXX", "c++"), "-std=c++20", "-O3", "-march=native",
                 "multiplier/scan.cpp", "-o", binary])
            compare(run([binary], capture=True), "multiplier/scan.txt")
    elif mode in {"native", "conditional"}:
        args = ["--conditional"] if mode == "conditional" else []
        run([*PYTHON, "historical/replay.py", *args])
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
