import Core539
import Transfer

/-! Paper · A common origin for all prefix bounds

The projection has four preimages. We break a tie using the shift modulo four. The
reconstruction identity below shows that this orders the four preimages uniquely.
Projected values and all deadlines are unchanged by this new order.
-/

namespace CyclicPacking.Kernel539
open WindowSearch
set_option autoImplicit false

/- The original projection is a multiple of four. The residue modulo four
   refines each tie without moving an entry between projection groups. -/
private theorem raw_mono {x y : Nat} (h : rk x ≤ rk y) : raw x ≤ raw y := by
  change raw x + x%4 ≤ raw y + y%4 at h
  rw [scale, scale] at *
  omega

/- 114 * 44 + 885 = 1 modulo 1180 and 4 * 885 = 0 modulo 1180. -/
private theorem restore (x : Nat) (hx : x < 1180) :
    (114*raw x + 885*(x%4))%1180 = x := by
  unfold raw
  omega

private theorem rk_inj {x y : Nat} (hx : x < 1180) (hy : y < 1180)
    (e : rk x = rk y) : x = y := by
  have h : raw x = raw y :=
    Nat.le_antisymm (raw_mono (Nat.le_of_eq e)) (raw_mono (Nat.le_of_eq e.symm))
  change raw x + x%4 = raw y + y%4 at e
  have he : x%4 = y%4 := by omega
  exact (restore x hx).symm.trans (by rw [h, he, restore y hy])

private theorem rev_clear {x y : Nat} (hx : x < 1180) (hy : y < 1180)
    (h : Later y x) : ¬ Forbidden 1180 C59 (gap 1180 y x) := by
  rintro ⟨e, he, c, hc, eq⟩
  have := tile.1.2 c hc
  have := tile.1.2 e he
  exact h.2 ⟨c, hc, e, he, by unfold gap at *; omega⟩

/-- Hold zero fixed and sort the remaining shifts by rank. The old and new
    raw projection lists coincide, so every prefix inequality still holds. -/
theorem rerank (h : ExistsPacking 25) :
    ∃ xs : List Nat, xs.length = 24 ∧ (∀ x ∈ 0 :: xs, x < 1180) ∧
      (0 :: xs).Pairwise (fun x y => rk x < rk y ∧
        ¬ Forbidden 1180 C59 (gap 1180 y x)) ∧
      ∀ (i : Nat) (hi : i < xs.length),
        25 * ((44 * xs[i]) % 1180) ≤ 1180 * (1+i) := by
  obtain ⟨zs, len, small, later, due⟩ := depth24.mp h
  let le (x y : Nat) : Bool := decide (rk x ≤ rk y)
  have trans : ∀ x y z, le x y = true → le y z = true → le x z = true := by
    simp only [le, decide_eq_true_eq]
    exact fun _ _ _ => Nat.le_trans
  have total : ∀ x y, (le x y || le y x) = true := by
    simp only [le, Bool.or_eq_true, decide_eq_true_eq]
    exact fun _ _ => Nat.le_total _ _
  let xs := zs.mergeSort le
  have p : xs.Perm zs := List.mergeSort_perm zs le
  have q := p.cons 0
  have bound : ∀ x ∈ 0 :: xs, x < 1180 := fun x hx => small x (q.subset hx)
  have ordered : xs.Pairwise (fun x y => rk x ≤ rk y) := by
    simpa only [le, decide_eq_true_eq] using List.sorted_mergeSort trans total zs
  have all_ord : (0 :: xs).Pairwise (fun x y => rk x ≤ rk y) :=
    List.pairwise_cons.mpr ⟨fun _ _ => Nat.zero_le _, ordered⟩
  have sym : (0 :: zs).Pairwise (fun x y => Later x y ∨ Later y x) :=
    later.imp (fun h => Or.inl h)
  have compat := q.symm.pairwise sym (fun h => h.symm)
  refine ⟨xs, by rw [p.length_eq]; simpa using len, bound, ?_, ?_⟩
  · apply List.Pairwise.imp_of_mem _ (all_ord.and compat)
    intro x y hx hy pair
    have bx := bound x hx
    have by' := bound y hy
    refine ⟨Nat.lt_of_le_of_ne pair.1 ?_, ?_⟩
    · intro eq
      have e := rk_inj bx by' eq
      subst y
      have hh := (Or.elim pair.2 id id).1
      omega
    · exact pair.2.elim (fun h => h.2) (rev_clear bx by')
  · have old : (zs.map raw).Pairwise (· ≤ ·) := by
      apply List.pairwise_map.mpr
      exact (List.pairwise_cons.mp later).2.imp
        (fun h => h.1.elim Nat.le_of_lt (fun e => Nat.le_of_eq e.1))
    have new : (xs.map raw).Pairwise (· ≤ ·) :=
      List.pairwise_map.mpr (ordered.imp (fun h => raw_mono h))
    have same : xs.map raw = zs.map raw :=
      List.Perm.eq_of_sorted (fun _ _ _ _ => Nat.le_antisymm) new old (p.map raw)
    intro i hi
    have hz : i < zs.length := p.length_eq ▸ hi
    have e := congrArg (fun l : List Nat => l[i]!) same
    dsimp at e
    rw [getElem!_pos _ i (by simpa using hi : i < (xs.map raw).length),
        getElem!_pos _ i (by simpa using hz : i < (zs.map raw).length),
        List.getElem_map, List.getElem_map] at e
    have d := due (i+1) (by simpa using hz)
    rw [List.getElem_cons_succ, ← e, Nat.add_comm i] at d
    exact d

#print axioms rerank
end CyclicPacking.Kernel539
