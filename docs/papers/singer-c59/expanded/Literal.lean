import Maximum

/-! Paper · The packing problem

This file states the target again without ranks, masks or the search algorithm. Compare
marks with the paper. Each member of B is a different residue and distinct translates
have no common cell. The definitional equality same checks the wording against the
formal theorem. The final listing includes all transitive dependencies.
-/

namespace IndependentStatement
set_option autoImplicit false

/-- Standalone statement of the problem, independent of all search definitions. -/
def marks : List Nat :=
  [0,52,141,247,301,323,351,384,434,485,643,670,730,839,861,896,932,1048,1072,1154]

def possible (k : Nat) : Prop :=
  ∃ B : List Nat, B.length = k ∧ (B.Nodup ∧ ∀ x ∈ B, x < 1180) ∧
    ∀ b ∈ B, ∀ d ∈ B, b ≠ d →
      ∀ x ∈ marks.map (fun c => (c+b)%1180),
      ∀ y ∈ marks.map (fun c => (c+d)%1180), x ≠ y

theorem same (k : Nat) : possible k ↔ CyclicPacking.ExistsPacking k := Iff.rfl

theorem maximum : possible 24 ∧ ∀ k : Nat, possible k → k ≤ 24 :=
  CyclicPacking.Kernel539.optimum

#print axioms CyclicPacking.lower
#print axioms CyclicPacking.Kernel539.row_mem
#print axioms CyclicPacking.Kernel539.rerank
#print axioms CyclicPacking.Kernel539.upperIf
#print axioms CyclicPacking.Kernel539.exhausted
#print axioms CyclicPacking.Kernel539.no25
#print axioms CyclicPacking.Kernel539.optimum
#print axioms maximum
end IndependentStatement
