"""Generate and kernel-check a projected C59 cover from numeric data only."""
import argparse
import json
import os
from pathlib import Path
import re
import shutil
from string import Template
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
COMMON = HERE.parent / "lean"
C59 = [0, 52, 141, 247, 301, 323, 351, 384, 434, 485,
       643, 670, 730, 839, 861, 896, 932, 1048, 1072, 1154]
N = 1180
ALLOWED = {"propext", "Classical.choice", "Quot.sound"}


def need(test, message):
    if not test:
        raise ValueError(message)


# Paper · “Successive spacings”, Table 1. Each JSON file supplies a
# projection and gap labels whose absence is assumed. The plan proposes
# a depth, a deepest witness and tables for this one conditional search.
# Lean checks the resulting statements. The numerical prefix counts are
# compared independently with absolute coordinates in replay.py.
def plan(config):
    need(type(config) is dict and config.keys() == {"multiplier", "modulus", "labels"},
         "Expected multiplier, modulus, labels")
    a, q, labels = (config[k] for k in ("multiplier", "modulus", "labels"))
    need(type(a) is int and type(q) is int and 0 < a < q and N % q == 0,
         "Use 0 < multiplier < modulus dividing 1180")
    need(type(labels) is list and all(type(d) is int and 0 < d <= N//2 for d in labels)
         and labels == sorted(set(labels)), "Expected increasing canonical gap labels")
    # Independent of the Lean difference predicate. Translate the literal tile.
    allowed = {d for d in range(N) if set(C59).isdisjoint((x+d) % N for x in C59)}
    need(set(labels) <= allowed, "A label would collide in C59")
    permitted = {d for d in allowed if min(d, N-d) not in labels}
    proj = [a*d % q for d in range(N)]
    # Strict projection order is justified only after removing every
    # surviving coincidence. The unrestricted case needs tie handling.
    need(permitted and min(proj[d] for d in permitted) > 0, "Projection must separate surviving shifts")
    lower = min(proj[d] for d in permitted)
    base = sum(1 << d for d in permitted)
    masks = [0]*q
    for d in permitted:
        masks[proj[d]] |= 1 << d
    for i in range(1, q):
        masks[i] |= masks[i-1]

    # Find the first empty level. Retain the longest witness, and subtree sizes
    # for cutting large kernel evaluations into independent proof obligations.
    counts = [0]*25
    longest = []
    sizes = {}
    # w is the position from the pivot. Bit d in m denotes an offset
    # from the most recent shift. Test the next deadline on live only,
    # then rotate the original m before intersecting with base. An offset
    # that is too costly now may still fit at a later index.
    def children(level, w, m):
        live = m & masks[(level+1)*q//25-w]
        while live:
            d = (live & -live).bit_length()-1
            yield d, w + proj[d], base & ((m >> d) | (m << (N-d)))
            live &= live-1

    def search(path, w, m):
        nonlocal longest
        level = len(path)-1
        need(level < 24, "A complete packing survives")
        counts[level] += 1
        need(sum(counts) <= 500000, "Prefix search exceeded generator resource limit")
        if len(path) > len(longest):
            longest = path
        size = 1
        for d, v, b in children(level, w, m):
            size += search(path + [(path[-1]+d) % N], v, b)
        if size > 6500:
            sizes[tuple(path)] = size
        return size

    search([0], 0, base)
    depth = counts.index(0)
    # Before step i the previous i−1 steps cost at least (i−1)·lower.
    # Subtract that from the prefix deadline to bound the largest possible
    # table access. Each entry occupies exactly N bits in catalogue.
    upper = max(i*q//25 - (i-1)*lower for i in range(1, depth+1))
    catalogue = sum(masks[i] << (N*i) for i in range(upper+1))
    # If the lowest set bit is d, m XOR (m−1) is 2^(d+1)−1. Store d in
    # an 11-bit slot selected by the remainder. The proof of visited
    # requires only that every initially live bit passes its callback
    # before the mask can be reported empty.
    residues = [(pow(2, d+1, 1187)-1) % 1187 for d in range(N)]
    need(len(set(residues)) == N, "Hash collision")
    index = sum(d << (11*r) for d, r in enumerate(residues))
    blocks = []

    # Small subtrees reduce in the kernel directly. For a larger one,
    # generate each child proof first. visit_imp requires the kernel to
    # verify that every visited offset is in the proposed child list.
    # An omitted live child cannot produce a successful proof.
    def certify(path, w, m, name):
        level = len(path)-1
        header = f'theorem {name} : closed {depth-level} {w} {m if level else "base"} = true := by'
        if tuple(path) not in sizes:
            blocks.append(header + " decide +kernel")
            return
        branches = list(children(level, w, m))
        for d, v, b in branches:
            certify(path + [(path[-1]+d) % N], v, b, name + "_" + str(d))
        ds = [d for d, _, _ in branches]
        blocks.append(header + f"""
  rw [closed]
  apply visit_imp (f := fun d => decide (d ∈ {ds}))
  · decide +kernel
  · intro d hd
    simp only [decide_eq_true_eq,List.mem_cons,List.not_mem_nil,or_false] at hd
    rcases hd with {" | ".join(["rfl"]*len(ds))}
""" + "\n".join(f"    · exact {name}_{d}" for d in ds))

    certify([0], 0, base, "finite")
    return dict(a=a, q=q, labels=labels, count=len(labels), base=base, depth=depth,
                lower=lower, upper=upper, previous=depth-1, tail=longest[1:],
                catalogue=hex(catalogue), index=hex(index), proof="\n\n".join(blocks),
                counts=counts[:depth+1])


def generate(p):
    modules = {k: (COMMON / (k + ".lean")).read_text(encoding="utf-8")
               for k in ("Packing", "Singer")}
    modules["Forced"] = (HERE / "Forced.lean").read_text(encoding="utf-8")
    for k in ("Window", "Deeper", "Prefix", "Cycle", "Connect"):
        template = (HERE / (k + ".lean.in")).read_text(encoding="utf-8")
        modules[k] = Template(template).substitute(p)
    names = set()
    printed = {}
    for module, text in modules.items():
        namespace, = re.findall(r"^namespace ([\w.]+)$", text, re.M)
        names.update(namespace + "." + t for t in re.findall(r"^theorem (\w+)", text, re.M))
        printed[module] = {namespace + "." + t for t in re.findall(r"^#print axioms (\w+)$", text, re.M)}
    # The generated Audit module restates the concrete input and results.
    # The last equivalence spells out the prefix conditions, so a change
    # to the definition of Prefix cannot silently relax this check.
    audit = Template("""import Connect
import Prefix
open CyclicPacking
open CyclicPacking.Projected
set_option autoImplicit false
example : C59 = $tile := rfl
example : Forced.gaps = [20,40,80,100,120,180,200,220,240,260,280,340,360,380,400,420,440,480,500,520,540,580] := rfl
example : (¬ExistsPacking 25) ↔ ∀ d ∈ Forced.gaps, Forced.excludes d := @Forced.reduction
example : labels = $labels := rfl
example (t : Nat) : proj t = ($a*t)%$q := rfl
example : witness = $tail := rfl
example : labels.length = $count ∧ labels.Nodup ∧ labels.all Forced.allowed = true ∧
    labels.all (fun d => decide (0 < d ∧ d ≤ 590)) = true := @CyclicPacking.Projected.roster
example : closed $depth 0 base = true := @CyclicPacking.Projected.finite
example : ∀ (ys : List Nat), ys.length = 25 → (∀ x ∈ ys, x < $q) → ys.Pairwise (· < ·) →
    ∃ a : Nat, a < 25 ∧ (∀ i : Nat, i < 25 → Cycle.pos ys a i ≤ $q * i / 25) ∧
    (∀ i j : Nat, i < j → j < 25 → Cycle.pos ys a i < Cycle.pos ys a j) := @Cycle.pivot
example : ∀ {B : List Nat}, B.length = 25 → Canonical 1180 B → Packing 1180 C59 B →
    ∃ d ∈ labels, Forced.hit B d := @CyclicPacking.Projected.cover
example : (¬ExistsPacking 25) ↔ ∀ d ∈ labels, Forced.excludes d := @CyclicPacking.Projected.reduction
example : Prefix 0 witness := @CyclicPacking.Projected.survives
example : ∀ n : Nat, (∃ (a : Nat) (xs : List Nat), xs.length = n ∧
    Canonical 1180 (a :: xs) ∧ Packing 1180 C59 (a :: xs) ∧
    (¬∃ d ∈ labels, Forced.hit (a :: xs) d) ∧
    ((a :: xs).map (fun x => proj (gap 1180 x a))).Pairwise (· < ·) ∧
    (∀ (i : Nat) (h : i < xs.length), proj (gap 1180 xs[i] a) ≤ (i+1)*$q/25)) ↔ n < $depth :=
  @CyclicPacking.Projected.firstEmpty
""").substitute(p, tile=C59)
    modules["Audit"] = audit + "".join("#print axioms " + t + "\n" for t in sorted(names))
    printed["Audit"] = names
    for module, text in modules.items():
        need(not re.search(r"\b(sorry|sorryAx|admit|native_decide|axiom|unsafe|partial)\b", text),
             "Forbidden source in " + module)
    return modules, printed


def audit_reports(stdout, expected):
    reports = {}
    for line in stdout.splitlines():
        m = re.fullmatch(r"'([^']+)' (?:does not depend on any axioms|depends on axioms: \[(.+)\])", line)
        need(m and m[1] not in reports, "Unexpected Lean output " + line)
        axioms = set(m[2].split(", ")) if m[2] else set()
        need(axioms <= ALLOWED, f"Unapproved axioms for {m[1]}: {axioms - ALLOWED}")
        reports[m[1]] = sorted(axioms)
    need(reports.keys() == expected, f"Unexpected or missing reports {reports.keys() ^ expected}")
    return reports


def replay(modules, printed):
    lean = shutil.which("lean")
    need(lean, "Lean 4.19.0 required on PATH")
    lean = os.path.abspath(lean)
    with tempfile.TemporaryDirectory() as td:
        folder = Path(td).resolve()
        # Retain HOME and any elan toolchain settings. Only our temporary
        # modules can satisfy project imports during this build.
        env = dict(os.environ, LEAN_PATH=str(folder))
        version = subprocess.check_output([lean, "--version"], env=env, cwd=folder, text=True)
        need("version 4.19.0," in version, "Lean 4.19.0 required")
        for module, text in modules.items():
            print("Checking", module, flush=True)
            (folder / (module + ".lean")).write_bytes(text.encode())
            proc = subprocess.run(
                [lean, "-j1", "-DElab.async=false", "-DwarningAsError=true", "-o", module+".olean", module+".lean"],
                env=env, cwd=folder, capture_output=True, text=True, timeout=900)
            if proc.returncode or proc.stderr:
                raise RuntimeError(f"{module} exited {proc.returncode}\n{proc.stdout}{proc.stderr}")
            reports = audit_reports(proc.stdout, printed[module])
    return reports


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("config", type=Path, nargs="?", default=HERE / "fourteen.json")
    parser.add_argument("--emit", type=Path, help="Export replayed Lean sources to a fresh directory")
    args = parser.parse_args()
    p = plan(json.loads(args.config.read_text(encoding="utf-8")))
    modules, printed = generate(p)
    print("Planning data", {k: p[k] for k in ("a", "q", "labels", "lower", "upper", "depth", "tail", "counts")})
    reports = replay(modules, printed)
    if args.emit:
        args.emit.mkdir()
        for module, text in modules.items():
            (args.emit / (module+".lean")).write_bytes(text.encode())
    print("Lean 4.19.0 verified", len(reports), "named theorems")
    for theorem in ("reduction", "firstEmpty"):
        name = "CyclicPacking.Projected." + theorem
        print(name, "axioms =", ", ".join(reports[name]))


if __name__ == "__main__":
    main()
