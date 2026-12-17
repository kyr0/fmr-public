import Root
import Coverage

/-! Paper · Formal verification and reproduction

Read this file first. The generated Root module proves exhaustion. Coverage.upperIf
connects it to actual shift sets. The lower bound uses the explicit witness. Any packing
larger than 24 would contain 25 distinct shifts. Classification is a separate
calculation.
-/

namespace CyclicPacking.Kernel539
set_option autoImplicit false

theorem no25 : ¬ ExistsPacking 25 := upperIf exhausted

/-- The maximum size of a packing by translates of the literal tile C59 is 24. -/
theorem optimum : ExistsPacking 24 ∧ ∀ k : Nat, ExistsPacking k → k ≤ 24 :=
  maximumIf no25

#print axioms no25
#print axioms optimum
end CyclicPacking.Kernel539
