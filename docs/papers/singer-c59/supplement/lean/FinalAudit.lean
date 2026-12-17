import Audit
import Result

/-! Paper · Formal verification and reproduction

These type checks concern the earlier compiled proof. They identify the conclusion with
the explicit problem but do not change its dependencies. Use kernel/Literal.lean for the
proof checked by reduction in the kernel.
-/

open CyclicPacking
open CyclicPacking.WindowSearch
set_option autoImplicit false

/- The complete literal optimum uses native evaluation through finite. -/
example : literal 24 ∧ ∀ k : Nat, literal k → k ≤ 24 := optimum
example : exhausted = true := @CyclicPacking.WindowSearch.finite
example : ¬ ExistsPacking 25 := @no25
example : ExistsPacking 24 ∧ ∀ k : Nat, ExistsPacking k → k ≤ 24 := @optimum
