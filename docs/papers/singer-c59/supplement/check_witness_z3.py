"""Check 480 distinct occupied residues for the fixed witness using Z3 integers."""
import json
from pathlib import Path
import z3

ROOT = Path(__file__).resolve().parent


# Paper · “The packing problem” and “A local check with Z3”.
# Each variable is fixed to a supplied shift. SAT confirms this particular
# packing. A failed trial with different fixed values rejects only that trial.
# The upper bound needs a separate search over all possible choices.
def check(tile, shifts, status, label):
    b = [z3.Int(f"b{i}") for i in range(24)]
    solver = z3.Solver()
    # Strict pairing binds every variable exactly once. Bounds distinguish
    # the canonical residue 0 from its congruent representative 1180.
    solver.add([x == value for x, value in zip(b, shifts, strict=True)])
    solver.add([z3.And(0 <= x, x < 1180) for x in b])
    solver.add(z3.Distinct(*b))
    # Create one integer term per (shift, mark). For positive modulus Z3
    # returns the residue in 0…1179. One Distinct over all 24 × 20 terms
    # detects even a single shared cell between different translates.
    cells = [(x+c) % 1180 for x in b for c in tile]
    solver.add(z3.Distinct(*cells))
    result = solver.check()
    if result != status:
        raise ValueError(f"{label} gave {result}, expected {status}")
    if result == z3.sat:
        model = solver.model()
        # Evaluate the terms once more and count the distinct results in Python.
        occupied = {model.eval(cell).as_long() for cell in cells}
        if len(occupied) != 480:
            raise ValueError("occupied cells")
    print(label, result)


if __name__ == "__main__":
    print("Z3", z3.get_version_string())
    # Read the same literals that Lean uses for its lower bound. Compare
    # them with the field derivation before passing any data to the solver.
    source = (ROOT / "lean/Singer.lean").read_text(encoding="utf-8")
    decoder = json.JSONDecoder()
    tile, witness = [decoder.raw_decode(source.split(f"def {name} : List Nat :=")[1].lstrip())[0]
                     for name in ("C59", "B24")]
    record = json.loads((ROOT / "data/derivation.json").read_text(encoding="utf-8"))
    if record["C59"] != tile or record["B24"] != witness or len(set(tile)) != len(tile) or len(tile) != 20:
        raise ValueError("input mismatch")
    check(tile, witness, z3.sat, "literal B24, 480 distinct occupied cells")
    # Controls separate repetition, overlap and range. The middle trial
    # places mark 52 at shift 0 and mark 0 at shift 52 in the same cell.
    # The last trial preserves the occupied residues but violates the bounds.
    check(tile, [0, 0] + witness[2:], z3.unsat, "repeated shift")
    check(tile, [0, 52] + witness[2:], z3.unsat, "distinct shifts colliding at cell 52")
    check(tile, [1180] + witness[1:], z3.unsat, "noncanonical representative of 0")
