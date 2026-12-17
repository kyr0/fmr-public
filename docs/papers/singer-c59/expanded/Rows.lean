import Core539

/-! Paper · Exhaustion and the extremal classes

Suppose shift y follows x and is disjoint from it. We need the bit for y in the row for
x. Subtract the projection of x from both ranks. Only its tie coordinate remains, so
four templates suffice. checkTemplate verifies the implication for every directed
offset. transferBit translates it back to the original ranks.
-/

namespace CyclicPacking.Kernel539
set_option autoImplicit false
set_option maxHeartbeats 6000000
set_option maxRecDepth 8192

/-- All 400 ordered differences of the literal tile, with repetitions. -/
private def differences : List Nat :=
  C59.flatMap (fun e => C59.map (gap 1180 e))

private def marked (ds : List Nat) := ds.foldr (fun d m => mark m d) 0

private theorem marked_mem (ds : List Nat) (i : Nat) :
    (marked ds).testBit i = true ↔ i ∈ ds := by
  induction ds with
  | nil => simp [marked]
  | cons d ds ih =>
    change (mark (marked ds) d).testBit i = true ↔ i ∈ d :: ds
    rw [mark_bit, ih, List.mem_cons, or_comm, eq_comm]

private theorem marked_forbidden {d : Nat} (h : (marked differences).testBit d = true) :
    Forbidden 1180 C59 d := by
  obtain ⟨e, he, z⟩ := List.mem_flatMap.mp ((marked_mem _ _).mp h)
  obtain ⟨c, hc, eq⟩ := List.mem_map.mp z
  exact ⟨e, he, c, hc, eq.symm⟩

/-- In a template with initial tie coordinate t, advancing by d changes
    the projection by 44d modulo 1180 and the tie coordinate by d modulo 4. -/
private def offset (t d : Nat) := (44*d)%1180 + (d+t)%4

private def checkTemplate (t : Nat) : Bool :=
  (List.range 1180).all fun d =>
    (marked differences).testBit d || decide (offset t d ≤ t) ||
      (adj t).testBit (offset t d)

-- For each of four ties, check all 1,180 offsets against the mask of actual differences.
private theorem templates {t : Nat} (ht : t < 4) : checkTemplate t = true := by
  have t4 : t = 0 ∨ t = 1 ∨ t = 2 ∨ t = 3 := by omega
  rcases t4 with rfl|rfl|rfl|rfl <;> decide +kernel

private def start (i : Nat) := 1180 + 2361 * (i % 4) - i

private theorem transferBit (x y t b : Nat) (eq : start x + y = start t + b)
    (h : (adj t).testBit b = true) : (adj x).testBit y = true := by
  have shift (m a b : Nat) : (Nat.shiftRight m a).testBit b = m.testBit (a+b) :=
    Nat.testBit_shiftRight m
  unfold adj at *
  rw [shift] at h ⊢
  unfold start at eq
  exact Eq.trans (congrArg (fun i => Nat.testBit _ i) eq) h

/-- Every later compatible actual shift appears in its predecessor's packed row.
    Values outside the valid rank range play no role in this implication. -/
theorem row_mem {x y : Nat} (hx : x < 1180) (hy : y < 1180)
    (lt : rk x < rk y) (ok : ¬ Forbidden 1180 C59 (gap 1180 y x)) :
    (adj (rk x)).testBit (rk y) = true := by
  have rel : x%4 < offset (x%4) (gap 1180 y x) ∧
      start (rk x) + rk y = start (x%4) + offset (x%4) (gap 1180 y x) := by
    have diff : (gap 1180 y x + x)%1180 = y := by
      simpa only [Nat.add_zero, Nat.mod_eq_of_lt hy] using gap_add y x 0 hx
    have tie : (gap 1180 y x + x%4)%4 = y%4 := by
      rw [Nat.add_mod_mod, ← Nat.mod_mod_of_dvd _ (show 4 ∣ 1180 by decide), diff]
    have le : (44*x)%1180 ≤ (44*y)%1180 := by
      unfold rk at lt
      omega
    have step : (44 * gap 1180 y x)%1180 + (44*x)%1180 = (44*y)%1180 := by
      have wrap : ((44 * gap 1180 y x)%1180 + (44*x)%1180)%1180 = (44*y)%1180 := by
        rw [Nat.add_mod_mod, Nat.mod_add_mod, ← Nat.mul_add,
          ← Nat.mul_mod_mod, diff]
      omega
    unfold offset
    rw [tie]
    unfold start rk at *
    omega
  have h := List.all_eq_true.mp (templates (Nat.mod_lt x (by decide : 0 < 4))) (gap 1180 y x)
    (List.mem_range.mpr (Nat.mod_lt _ (by decide)))
  apply transferBit _ _ _ _ rel.2
  rcases (Bool.or_eq_true _ _).mp h with early|hit
  · rcases (Bool.or_eq_true _ _).mp early with bad|small
    · exact False.elim (ok (marked_forbidden bad))
    · exact False.elim ((Nat.not_le_of_lt rel.1) (of_decide_eq_true small))
  · exact hit

#print axioms row_mem

end CyclicPacking.Kernel539
