import Rotation
import Window

/-! Paper · A common origin for all prefix bounds

The pivot lemma acts on projected positions. Here we transport it to actual shifts.
Sorting after translation may permute ties. The sorted projected lists still agree term
by term, so every deadline survives. Theorem depth24 concerns 25 shifts because the
initial zero is already chosen.
-/

namespace CyclicPacking.WindowSearch
set_option autoImplicit false
set_option maxHeartbeats 1500000

def proj (x : Nat) := (11*x)%295

def keyLT (x y : Nat) : Prop := proj x < proj y ∨ (proj x = proj y ∧ x < y)

theorem scale (x : Nat) : raw x = 4 * proj x := by unfold raw proj; omega

theorem proj_gap {x y : Nat} (hx : x < 1180) (hy : y < 1180) :
    proj (gap 1180 x y) = (proj x + 295 - proj y) % 295 := by
  unfold proj gap
  omega

theorem order (xs : List Nat) (nd : xs.Nodup) :
    ∃ ys : List Nat, ys.Perm xs ∧ ys.Pairwise keyLT ∧ (ys.map proj).Pairwise (· ≤ ·) := by
  let le (x y : Nat) : Bool := decide (proj x < proj y ∨ (proj x = proj y ∧ x ≤ y))
  have trans : ∀ x y z, le x y = true → le y z = true → le x z = true := by
    simp only [le, decide_eq_true_eq]
    intro x y z
    omega
  have total : ∀ x y, (le x y || le y x) = true := by
    simp only [le, Bool.or_eq_true, decide_eq_true_eq]
    intro x y
    omega
  have perm := List.mergeSort_perm xs le
  have both := (List.sorted_mergeSort trans total xs).and (perm.symm.nodup nd)
  refine ⟨_, perm, List.Pairwise.imp ?_ both, List.pairwise_map.mpr (List.Pairwise.imp ?_ both)⟩
  · intro x y h
    simp only [le, decide_eq_true_eq] at h
    unfold keyLT
    omega
  · intro x y h
    simp only [le, decide_eq_true_eq] at h
    omega

/-- A common translation is injective and preserves all directed differences. -/
theorem translated {B : List Nat} (can : Canonical 1180 B) (ok : Avoids 1180 C59 B)
    {t : Nat} (ht : t < 1180) :
    Canonical 1180 (B.map (fun x => gap 1180 x t)) ∧
    Avoids 1180 C59 (B.map (fun x => gap 1180 x t)) := by
  refine ⟨⟨List.pairwise_map.mpr ?_, ?_⟩, ?_⟩
  · apply List.Pairwise.imp_of_mem _ can.1
    intro x y hx hy ne eq
    have := can.2 x hx
    have := can.2 y hy
    unfold gap at eq
    omega
  · intro x hx
    obtain ⟨y, _, rfl⟩ := List.mem_map.mp hx
    exact Nat.mod_lt _ (by decide)
  · intro x hx y hy ne
    obtain ⟨u, hu, rfl⟩ := List.mem_map.mp hx
    obtain ⟨v, hv, rfl⟩ := List.mem_map.mp hy
    have := can.2 u hu
    have := can.2 v hv
    have eq : gap 1180 (gap 1180 u t) (gap 1180 v t) = gap 1180 u v := by
      unfold gap
      omega
    rw [eq]
    exact ok u hu v hv (fun h => ne (by rw [h]))

/-- The order on translated ties may differ from the original cyclic order.
    Sorting them again leaves the entire numerical projection list unchanged. -/
theorem normalize {B : List Nat} {k : Nat} (hk : 0 < k) (len : B.length = k)
    (can : Canonical 1180 B) (pack : Packing 1180 C59 B) :
    ∃ t ∈ B, ∃ xs : List Nat, (0 :: xs).Perm (B.map (fun x => gap 1180 x t)) ∧
      Window k (0 :: xs) := by
  have ok := (packing_iff_avoids (by decide) tile.1 can).mp pack
  obtain ⟨bs, p, _, sorted⟩ := order B can.1
  have size : (bs.map proj).length = k := by rw [List.length_map, p.length_eq, len]
  have small : ∀ y ∈ bs.map proj, y < 295 := by
    intro y hy
    obtain ⟨x, _, rfl⟩ := List.mem_map.mp hy
    exact Nat.mod_lt _ (by decide)
  obtain ⟨a, ha, _, asc, due⟩ := Rotation.pivot _ k hk size small sorted
  have ai : a < bs.length := by rw [p.length_eq, len]; exact ha
  let t := bs[a]
  have member : t ∈ B := p.subset (List.getElem_mem ai)
  have ht := can.2 t member
  let g (x : Nat) := gap 1180 x t
  obtain ⟨canonical, clear⟩ := translated can ok ht
  obtain ⟨ys, q, strict, weak⟩ := order (B.map g) canonical.1
  have turn := (Rotation.perm bs a).trans p
  have coords : ((Rotation.turn bs a).map g).map proj = Rotation.shift (bs.map proj) a := by
    have atPivot : (bs.map proj)[a]! = proj t := by
      rw [getElem!_pos (bs.map proj) a (by omega : a < (bs.map proj).length), List.getElem_map]
    have eq : Rotation.turn (bs.map proj) a = (Rotation.turn bs a).map proj := by
      simp only [Rotation.turn, List.map_append, List.map_take, List.map_drop]
    rw [Rotation.shift, eq, atPivot, List.map_map, List.map_map]
    exact List.map_congr_left (fun x hx => proj_gap (can.2 x (turn.subset hx)) ht)
  -- A permutation between two sorted lists of numbers is equality, even with repeated numbers.
  have same : ys.map proj = Rotation.shift (bs.map proj) a := by
    apply List.Perm.eq_of_sorted (fun _ _ _ _ => Nat.le_antisymm) weak asc
    rw [← coords]
    exact (q.trans (turn.map g).symm).map proj
  have zero : 0 ∈ ys := q.mem_iff.mpr (List.mem_map.mpr ⟨t,member,by unfold g gap; omega⟩)
  have root : ∃ xs, ys = 0 :: xs := by
    cases ys with
    | nil => simp at zero
    | cons x xs =>
      rcases List.mem_cons.mp zero with eq | tail
      · exact ⟨xs, by rw [eq]⟩
      · have bad := (List.pairwise_cons.mp strict).1 0 tail
        simp [keyLT, proj] at bad
  suffices ready : Window k ys by
    obtain ⟨xs, rfl⟩ := root
    exact ⟨t, member, xs, q, ready⟩
  refine ⟨by rw [q.length_eq, List.length_map, len], fun x hx => canonical.2 _ (q.subset hx),
    List.Pairwise.imp_of_mem ?_ strict, ?_⟩
  · intro x y hx hy ord
    unfold keyLT at ord
    exact ⟨by rw [scale, scale]; omega, clear y (q.subset hy) x (q.subset hx) (by rintro rfl; omega)⟩
  · intro i hi
    rw [← same] at due
    have le := due i (by rw [List.length_map]; exact hi)
    rw [List.getElem_map, Nat.le_div_iff_mul_le hk] at le
    rw [scale, Nat.mul_left_comm, Nat.mul_comm k]
    omega

/-- Later tests one orientation. A forbidden difference in the reverse orientation
    is witnessed by interchanging the two tile entries. -/
theorem recover {k : Nat} {xs : List Nat} (win : Window k xs) : ExistsPacking k := by
  obtain ⟨len, bound, ordered, _⟩ := win
  have nd : xs.Nodup := by
    apply List.Pairwise.imp _ ordered
    rintro x y ⟨lt, _⟩ rfl
    omega
  have can : Canonical 1180 xs := ⟨nd, bound⟩
  refine ⟨xs, len, can, (packing_iff_avoids (by decide) tile.1 can).mpr ?_⟩
  let R (x y : Nat) := x ≠ y → ¬Forbidden 1180 C59 (gap 1180 x y)
  have f : xs.Pairwise R := by
    apply List.Pairwise.imp_of_mem _ ordered
    intro x y hx hy later _ bad
    obtain ⟨e, he, c, hc, eq⟩ := bad
    have := bound x hx
    have := bound y hy
    have := tile.1.2 c hc
    have := tile.1.2 e he
    exact later.2 ⟨c, hc, e, he, by unfold gap at *; omega⟩
  have g : xs.Pairwise (flip R) := ordered.imp (fun h _ => h.2)
  intro x hx y hy
  exact List.Pairwise.forall_of_forall_of_flip (fun _ _ ne => False.elim (ne rfl)) f g hx hy

theorem reduction (k : Nat) (hk : 0 < k) : ExistsPacking k ↔ ∃ xs, Window k (0 :: xs) := by
  constructor
  · rintro ⟨B, len, can, pack⟩
    obtain ⟨_, _, xs, _, win⟩ := normalize hk len can pack
    exact ⟨xs, win⟩
  · rintro ⟨_, win⟩
    exact recover win

theorem depth24 : ExistsPacking 25 ↔ ∃ xs, Window 25 (0 :: xs) := reduction 25 (by decide)

theorem depth23 : ExistsPacking 24 ↔ ∃ xs, Window 24 (0 :: xs) := reduction 24 (by decide)

theorem positiveControl : ∃ xs, Window 24 (0 :: xs) := depth23.mp lower

end CyclicPacking.WindowSearch
