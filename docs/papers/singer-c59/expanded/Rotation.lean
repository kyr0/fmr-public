import Std

/-! Paper · A common origin for all prefix bounds

If the mean gap is 295/k, subtracting it from each successive gap gives a total of zero
around a turn. In pivot we choose the largest cumulative excess, scaled by k to avoid
fractions. Relative to that starting point every subsequent cumulative excess is
nonpositive. This is one origin that meets every deadline.
-/

/-! Rotating a weakly increasing projection list. The argument includes repeated coordinates. -/
namespace Rotation
set_option autoImplicit false

def turn (xs : List Nat) (a : Nat) := xs.drop a ++ xs.take a

def shift (ys : List Nat) (a : Nat) :=
  (turn ys a).map (fun y => (y + 295 - ys[a]!) % 295)

theorem perm (xs : List Nat) (a : Nat) : (turn xs a).Perm xs := by
  have p : (turn xs a).Perm (xs.take a ++ xs.drop a) := List.perm_append_comm
  rwa [List.take_append_drop] at p

theorem maximum (f : Nat → Int) (n : Nat) : ∃ a ≤ n, ∀ i ≤ n, f i ≤ f a := by
  induction n with
  | zero =>
    refine ⟨0, by omega, ?_⟩
    intro i hi
    have := Nat.eq_zero_of_le_zero hi
    subst i
    omega
  | succ n ih =>
    obtain ⟨a, ha, peak⟩ := ih
    by_cases h : f (n+1) ≤ f a
    · refine ⟨a, by omega, ?_⟩
      intro i hi
      by_cases last : i = n + 1
      · subst i; exact h
      · exact peak i (by omega)
    · refine ⟨n+1, by omega, ?_⟩
      intro i hi
      by_cases last : i = n + 1
      · subst i; omega
      · have := peak i (by omega)
        omega

-- The earliest occurrence of a maximum starts a group of equal positions. The wrapped case adds exactly one period.
theorem pivot (ys : List Nat) (k : Nat) (hk : 0 < k) (len : ys.length = k)
    (small : ∀ x ∈ ys, x < 295) (sorted : ys.Pairwise (· ≤ ·)) :
    ∃ a : Nat, a < k ∧ (∀ j : Nat, j < a → ys[j]! < ys[a]!) ∧
    (shift ys a).Pairwise (· ≤ ·) ∧
    ∀ (i : Nat) (h : i < (shift ys a).length), (shift ys a)[i] ≤ 295 * i / k := by
  have bound (i : Nat) (hi : i < k) : ys[i]! < 295 := by
    have h : i < ys.length := by omega
    rw [getElem!_pos ys i h]
    exact small _ (List.getElem_mem h)
  have asc (i j : Nat) (lt : i ≤ j) (hj : j < k) : ys[i]! ≤ ys[j]! := by
    by_cases e : i = j
    · simp [e]
    have h : i < ys.length := by omega
    have k : j < ys.length := by omega
    rw [getElem!_pos ys i h, getElem!_pos ys j k]
    exact List.pairwise_iff_getElem.mp sorted i j h k (by omega)
  obtain ⟨a, ha, peak⟩ :=
    maximum (fun i => ((ys[i]! * k : Nat) : Int) - 295 * (i : Int)) (k-1)
  have before (j : Nat) (hj : j < a) : ys[j]! < ys[a]! := by
    have le := asc j a (by omega) (by omega)
    have h := peak j (by omega)
    by_cases e : ys[j]! = ys[a]!
    · rw [e] at h
      omega
    · omega
  have ba := bound a (by omega)
  have size : (shift ys a).length = k := by
    rw [shift, List.length_map, (perm ys a).length_eq, len]
  have atPos (i : Nat) (hi : i < (shift ys a).length) :
      (shift ys a)[i] =
        if a+i < k then ys[a+i]! - ys[a]! else ys[a+i-k]! + 295 - ys[a]! := by
    simp only [shift, List.getElem_map, turn]
    split
    · rename_i h
      have drop : i < (ys.drop a).length := by rw [List.length_drop]; omega
      rw [List.getElem_append_left drop, List.getElem_drop,
        getElem!_pos ys (a+i) (by omega : a+i < ys.length)]
      have b := bound (a+i) h
      have le := asc a (a+i) (by omega) h
      rw [getElem!_pos ys (a+i) (by omega : a+i < ys.length)] at b le
      omega
    · have drop : (ys.drop a).length ≤ i := by rw [List.length_drop]; omega
      rw [List.getElem_append_right drop, List.getElem_take]
      have eq : i - (ys.drop a).length = a+i-k := by rw [List.length_drop]; omega
      have idx : i - (ys.drop a).length < ys.length := by omega
      rw [← getElem!_pos ys _ idx, eq]
      have lt := before (a+i-k) (by omega)
      omega
  refine ⟨a, by omega, before, ?_, ?_⟩
  · apply List.pairwise_iff_getElem.mpr
    intro i j hi hj lt
    rw [atPos i hi, atPos j hj]
    split <;> split
    · have := asc (a+i) (a+j) (by omega) (by omega)
      omega
    · have := bound (a+i) (by omega)
      omega
    · omega
    · have := asc (a+i-k) (a+j-k) (by omega) (by omega)
      omega
  · intro i hi
    rw [atPos i hi, Nat.le_div_iff_mul_le hk]
    split
    · have := peak (a+i) (by omega)
      rw [Nat.sub_mul]
      omega
    · have := peak (a+i-k) (by omega)
      rw [Nat.sub_mul, Nat.add_mul]
      omega

end Rotation
