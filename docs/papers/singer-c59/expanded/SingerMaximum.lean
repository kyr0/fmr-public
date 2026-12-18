import Literal
import Lift59

/-! Paper §§2–3, 8–9. The maximum for the trace tile and its lifted blocks.

The packing proposition below mentions no bit table, search order, concrete
list of marks, or certificate generator. The trace is the trace of the linear
map "multiply by x" in the cubic field of Trace59. One only needs to rewrite
the tile once to apply the independent statement checked by the root proof.
-/
namespace SingerMaximum
open Trace59 Difference59
set_option autoImplicit false

/-- Equation (1) obtained from the field, before evaluating its elements. -/
def traceTile : List Nat :=
  (List.range 1180).filter fun c => tr (pow (7^c % 3541)) == 0

/-- Compute the same label test by the recurrence and its 60 zero indices. -/
theorem bridge : traceTile = tile := by
  rw [traceTile, tile, ← List.range_eq_range']
  apply List.filter_congr
  intro c hc
  apply Bool.eq_iff_iff.mpr
  rw [beq_iff_eq]
  have right := mem_tile c
  rw [tile, ← List.range_eq_range', List.mem_filter, List.mem_range] at right
  have bound := List.mem_range.mp hc
  rw [zeros_iff, and_iff_right bound, and_iff_right bound,
      and_iff_right (show power c < 3541 from Nat.mod_lt _ (by decide))] at right
  exact right.symm

/-- No shared position for any two distinct translates (Theorem 1). -/
def possible (k : Nat) : Prop :=
  ∃ B : List Nat, B.length = k ∧ (B.Nodup ∧ ∀ x ∈ B, x < 1180) ∧
    ∀ b ∈ B, ∀ d ∈ B, b ≠ d →
      ∀ x ∈ traceTile.map (fun c => (c+b)%1180),
      ∀ y ∈ traceTile.map (fun c => (c+d)%1180), x ≠ y

theorem literal : traceTile = IndependentStatement.marks := bridge.trans tile_literal

theorem maximum : possible 24 ∧ ∀ k : Nat, possible k → k ≤ 24 := by
  unfold possible
  rw [literal]
  exact IndependentStatement.maximum

/-- The same question for normalized multiples of the projective difference
set. The parameter b stands for multiplication by 7^b. One representative per
coset suffices by generator_unique and Lift59.same_iff. -/
def projective (k : Nat) : Prop :=
  ∃ B : List Nat, B.length = k ∧ (B.Nodup ∧ ∀ x ∈ B, x < 1180) ∧
    ∀ b ∈ B, ∀ d ∈ B, b ≠ d →
      ∀ x ∈ Lift59.scaled b, ∀ y ∈ Lift59.scaled d, x ≠ y

theorem lift_iff (k : Nat) : projective k ↔ possible k := by
  unfold projective possible
  rw [bridge]
  constructor
  · rintro ⟨B,hk,hB,h⟩
    exact ⟨B,hk,hB,fun b hb d hd ne => (Lift59.disjoint_iff b d).mp (h b hb d hd ne)⟩
  · rintro ⟨B,hk,hB,h⟩
    exact ⟨B,hk,hB,fun b hb d hd ne => (Lift59.disjoint_iff b d).mpr (h b hb d hd ne)⟩

theorem projective_maximum : projective 24 ∧ ∀ k : Nat, projective k → k ≤ 24 :=
  ⟨(lift_iff _).mpr maximum.1, fun k h => maximum.2 k ((lift_iff k).mp h)⟩

/-- The lifted witness occupies exactly 1,440 distinct projective positions. -/
theorem lifted_size : ∃ B : List Nat, B.length = 24 ∧
    (B.flatMap Lift59.scaled).Nodup ∧ (B.flatMap Lift59.scaled).length = 1440 := by
  obtain ⟨B,hk,hB,h⟩ := projective_maximum.1
  obtain ⟨nd,len⟩ := Lift59.occupied B hB.1 h
  rw [hk] at len
  exact ⟨B,hk,nd,len⟩

#print axioms lifted_size
#print axioms bridge
#print axioms maximum
#print axioms projective_maximum
end SingerMaximum
