import Bridge
import Exhaust

/-! Paper · Formal verification and reproduction

Historical route only. Both conclusions inherit the compiled computation through finite.
The current result has the same mathematical statement in kernel/Maximum.lean, with a
different namespace and proof.
-/
namespace CyclicPacking.WindowSearch
set_option autoImplicit false

theorem no25 : ¬ ExistsPacking 25 := upperIf finite
theorem optimum : ExistsPacking 24 ∧ ∀ k : Nat, ExistsPacking k → k ≤ 24 := maximumIf finite

#print axioms no25
#print axioms optimum
end CyclicPacking.WindowSearch
