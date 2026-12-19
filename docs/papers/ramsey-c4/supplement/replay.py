"""§6, “Verification scope”. Rebuild the modules and run the finite example.

The axiom audit reports the dependencies of the named Lean declarations.
Premises such as Singer.BaseSinger and Blocks.Full are parameters of the
theorems. They remain mathematical obligations even after a successful run.
"""

import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
MODULES = ("Cover", "Orbit", "Sidon", "Cyclic", "Singer", "Blocks", "Paths", "Bounds")
THEOREMS = (
    # §§2–3, Theorem 2 and the fixed ratio (5).
    "Cyclic.cyclic", "Singer.build", "Singer.fixed_ratio", "Singer.unbounded_packing",
    # §§4–5, block construction and conditional degree bound (10).
    "Blocks.seed", "Blocks.tight", "Blocks.cross", "Blocks.degree",
    # §1, insertion obstruction and walk bound (2).
    "Blocks.reach", "Blocks.obstruction", "Blocks.lower", "Paths.nonbacktracking", "Paths.lower",
    # §6, integer choices and bound (14).
    "Bounds.available",
)


def replay():
    if not __debug__:
        raise RuntimeError("Run without -O so the finite assertions are active")
    version = subprocess.check_output(["lean", "--version"], text=True).strip()
    if not version.startswith("Lean (version 4.19.0,"):
        raise RuntimeError(f"Expected Lean 4.19.0, found {version}")
    print(version, flush=True)
    with tempfile.TemporaryDirectory() as tmp:
        env = dict(os.environ, LEAN_PATH=tmp)
        lean = ["lean", "-DwarningAsError=true"]
        for name in MODULES:
            source = name + ".lean"
            shutil.copyfile(HERE / source, Path(tmp) / source)
            subprocess.run([*lean, "-o", name + ".olean", source], cwd=tmp, env=env, check=True)
            print(f"checked {source}", flush=True)
        # Import both terminal modules and check
        # the named axiom reports in order, rejecting any unexpected entry.
        audit = "import Bounds\nimport Paths\n" + "".join(f"#print axioms {name}\n" for name in THEOREMS)
        (Path(tmp) / "Audit.lean").write_text(audit, encoding="utf-8")
        report = subprocess.check_output([*lean, "Audit.lean"], cwd=tmp, env=env, text=True)
        print(report, end="", flush=True)
        lines = report.splitlines()
        allowed = {"propext", "Classical.choice", "Quot.sound"}
        if len(lines) != len(THEOREMS):
            raise RuntimeError("incomplete axiom report")
        for name, line in zip(THEOREMS, lines):
            prefix = f"'{name}' depends on axioms: ["
            if not line.startswith(prefix) or not line.endswith("]"):
                raise RuntimeError(f"unrecognized axiom report for {name}")
            if not set(line[len(prefix):-1].split(", ")) <= allowed:
                raise RuntimeError(f"unexpected proof dependency for {name}")
    # §4, Table 1 and §9, star example. This separate process contributes no Lean premises.
    subprocess.run([sys.executable, "-B", str(HERE / "example.py")], check=True)
    subprocess.run([sys.executable, "-B", str(HERE / "star.py")], check=True)
    # §8. Exact finite tests of the walk identities, separate from the proof.
    subprocess.run([sys.executable, "-B", str(HERE / "verify_weight.py")], check=True)


if __name__ == "__main__":
    replay()
