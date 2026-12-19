import Transfer
import Soundness

/-! Paper · Formal verification and reproduction

In this earlier argument upperIf uses the assumed Boolean result to rule out exactly 25
shifts. If more were possible, the first 25 would remain a packing. The separate kernel
proof discharges its own exhaustion step and imports no file from this comparison
search.
-/

namespace CyclicPacking.WindowSearch
set_option autoImplicit false

theorem upperIf (exhaust : exhausted = true) : ¬ ExistsPacking 25 := by
  intro pack
  obtain ⟨_,win⟩ := depth24.mp pack
  exact obstruction exhaust win

theorem maximumIf (exhaust : exhausted = true) :
    ExistsPacking 24 ∧ ∀ k : Nat, ExistsPacking k → k ≤ 24 := by
  refine ⟨lower,?_⟩
  rintro k ⟨B,len,can,pack⟩
  apply Nat.le_of_not_gt
  intro h
  have sub := List.take_sublist 25 B
  exact upperIf exhaust ⟨B.take 25, by rw [List.length_take]; omega,
    ⟨sub.nodup can.1,fun x hx => can.2 x (sub.subset hx)⟩,
    fun x hx y hy => pack x (sub.subset hx) y (sub.subset hy)⟩

#print axioms upperIf
#print axioms maximumIf
end CyclicPacking.WindowSearch
