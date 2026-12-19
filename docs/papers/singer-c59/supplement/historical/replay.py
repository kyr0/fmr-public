"""Rebuild the historical comparison and audit each named theorem.

Use the supplement's run.py singer for the current kernel proof.
"""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
SHARED = ("Packing", "Singer", "Rotation", "Window", "Transfer")
BASE = SHARED + ("Leaves",
        "Search", "Controls", "Soundness", "Bridge", "Audit")
FULL = ("Exhaust", "Result", "FinalAudit")
ORDINARY = {"Classical.choice", "propext", "Quot.sound"}
NAMESPACE = "CyclicPacking.WindowSearch."
NATIVE = {NAMESPACE + t for t in ("finite", "no25", "optimum")}


def require(test, message):
    if not test:
        raise ValueError(message)


def load_sources(conditional):
    pins = json.loads((HERE / "sources.json").read_text(encoding="utf-8"))
    require(set(pins) == set(BASE + FULL), "Missing or unexpected module")
    source, printed, names = {}, {}, set()
    for module in BASE if conditional else BASE + FULL:
        folder = HERE.parent / "lean" if module in SHARED else HERE
        raw = (folder / (module + ".lean")).read_bytes()
        require(sha256(raw).hexdigest() == pins[module], f"SHA-256 mismatch in {module}")
        text = raw.decode("utf-8")
        require(not re.search(r"\b(axiom|unsafe|partial|sorry|sorryAx|admit|ofReduceBool)\b", text),
                f"Unexpected declaration in {module}")
        require(text.count("native_decide") == int(module == "Exhaust"), "Unexpected native call")
        source[module] = raw
        if module in {"Audit", "FinalAudit"}:
            printed[module] = set()
            continue
        namespace, = re.findall(r"^namespace ([\w.]+)$", text, re.M)
        names.update(namespace + "." + t for t in re.findall(r"^theorem (\w+)", text, re.M))
        printed[module] = {namespace + "." + t for t in re.findall(r"^#print axioms (\w+)$", text, re.M)}
    require(names & NATIVE == (set() if conditional else NATIVE), "Wrong compiler boundary")
    expected = json.loads((HERE / "axioms.json").read_text(encoding="utf-8"))
    require(set(expected) == names | NATIVE, "Axiom index differs from the theorem list")
    audit = "import Audit\n" if conditional else "import FinalAudit\n"
    audit += "".join("#print axioms " + n + "\n" for n in sorted(names))
    source["AxiomAudit"] = audit.encode("utf-8")
    printed["AxiomAudit"] = names
    return source, printed, expected


def check_dependencies(stdout, names, expected):
    reports = {}
    for line in stdout.splitlines():
        m = re.fullmatch(r"'([^']+)' (?:does not depend on any axioms|depends on axioms: \[(.+)\])", line)
        require(m and m[1] not in reports, "Unexpected Lean output " + line)
        name = m[1]
        axioms = set(m[2].split(", ")) if m[2] else set()
        require(("Lean.ofReduceBool" in axioms) == (name in NATIVE), "Wrong compiler dependency " + name)
        require(axioms <= ORDINARY | {"Lean.ofReduceBool"}, f"Unexpected axioms {name} {axioms}")
        require(sorted(axioms) == expected[name], f"Changed axiom dependency {name} {axioms}")
        reports[name] = sorted(axioms)
    require(set(reports) == names, f"Unexpected or missing reports {set(reports) ^ names}")
    return reports


def replay(conditional):
    print("Historical comparison only. Use run.py singer for the current kernel proof.", flush=True)
    modules, printed, expected = load_sources(conditional)
    lean = shutil.which("lean")
    require(lean, "Lean 4.19.0 required on PATH")
    lean = os.path.abspath(lean)
    with tempfile.TemporaryDirectory(prefix="c59-lean-") as td:
        folder = Path(td).resolve()
        env = dict(os.environ, LEAN_PATH=str(folder))
        version = subprocess.check_output([lean, "--version"], env=env, cwd=folder, text=True)
        require("version 4.19.0," in version, "Lean 4.19.0 required")
        for module, data in modules.items():
            print("Checking", module, flush=True)
            (folder / (module + ".lean")).write_bytes(data)
            proc = subprocess.run(
                [lean, "-j1", "-DwarningAsError=true", "-o", module+".olean", module+".lean"],
                env=env, cwd=folder, capture_output=True, text=True)
            if proc.returncode or proc.stderr:
                raise RuntimeError(f"{module} exited {proc.returncode}\n{proc.stdout}{proc.stderr}")
            reports = check_dependencies(proc.stdout, printed[module], expected)
    checks = sum(data.count(b"example ") for data in modules.values())
    print("Lean 4.19.0 verified", len(reports), "named theorems and", checks, "statement checks.")
    focus = {"CyclicPacking.lower", NAMESPACE+"reduction", NAMESPACE+"conditional", NAMESPACE+"maximumIf"}
    for name in sorted(focus | (reports.keys() & NATIVE)):
        print(name, "axioms =", ", ".join(reports[name]))
    if conditional:
        print("Conditional upper bound. Exhaustion and prefix completeness remain hypotheses.")
    else:
        print("The historical WindowSearch.optimum depends on Lean.ofReduceBool.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--conditional", action="store_true", help="Omit the native computation and consequences")
    replay(parser.parse_args().conditional)
