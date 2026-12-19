"""Reproduce the revision 4 axiom inventory from the output of the main checker.

Usage in supplement/:
    python3 run.py singer > fresh.log
    python3 audit.py fresh.log
The checker itself rejects unexpected dependencies. This script reconciles
the printed theorem names and dependencies with the distributed inventory.
A matching transcript alone is not a proof of execution.
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
HEADLINES = ["SingerMaximum.maximum", "SingerMaximum.projective_maximum",
             "Lift59.representative", "Lift59.normalized_iff",
             "SingerMaximum.bridge", "SingerMaximum.lifted_size"]
ALLOWED = {"propext", "Classical.choice", "Quot.sound"}

def inventory(path):
    log = path.read_text(encoding="utf-8")
    if not (log.strip().startswith("[singer]") and log.strip().endswith("Passed singer")
            and "480/480 terminal batches checked" in log and "Lean (version 4.19.0," in log):
        raise ValueError("Expected complete standalone 'python3 run.py singer' transcript")
    table = {}
    pattern = r"'([^']+)' (?:depends on axioms: \[([^\]]*)\]|does not depend on any axioms)"
    for line in log.splitlines():
        if line.startswith("'") or "axiom" in line:
            if "Verified the literal maximum using only the three standard axioms." == line:
                continue
            match = re.fullmatch(pattern, line)
            if not match:
                raise ValueError("Unparsed axiom report: "+line)
            name, deps = match.groups()
            values = sorted(deps.split(", ")) if deps else []
            if not set(values) <= ALLOWED or table.setdefault(name,values) != values:
                raise ValueError("Unexpected dependencies: "+line)
    if not all(name in table for name in HEADLINES):
        raise ValueError("Missing a headline or representative theorem")
    return {"main":{k:table[k] for k in HEADLINES},
            "lean":"4.19.0","modules":511,
            "replay":"python3 run.py singer",
            "source":"kernel/SingerMaximum.lean",
            "representatives":"kernel/Lift59.lean",
            "log":"benchmarks/r4/singer.log",
            "other_printed_declarations":{k:table[k] for k in sorted(table) if k not in HEADLINES}}

if __name__ == "__main__":
    if len(sys.argv)>2:
        raise SystemExit("usage: python3 audit.py [singer.log]")
    path = Path(sys.argv[1]) if len(sys.argv)==2 else HERE/"benchmarks/r4/singer.log"
    observed = inventory(path)
    if observed != json.loads((HERE/"axioms.json").read_text(encoding="utf-8")):
        raise SystemExit("Axiom inventory mismatch")
    print("Matched", len(observed["main"])+len(observed["other_printed_declarations"]),
          "distinct declarations. Only the three standard axioms occur.")

