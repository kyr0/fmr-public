import Trace59

/-! Paper · The Singer construction

The input D is Trace59.zeros, derived from the trace recurrence. All finite
computations below reduce in the kernel. A union of masks shows coverage.
The equal list lengths then force a permutation, ruling out repetitions.
-/

namespace Difference59
open Trace59
set_option autoImplicit false
set_option exponentiation.threshold 3541

/- A bit at index r records membership of r. Nested unions allow one small
   block per first coordinate without materializing the list of differences. -/
private def unionBits (f : Nat → Nat) : List Nat → Nat
  | [] => 0
  | a :: xs => f a ||| unionBits f xs

private theorem bit_union (r : Nat) (f : Nat → Nat) (xs : List Nat) :
    (unionBits f xs).testBit r = true ↔ ∃ a ∈ xs, (f a).testBit r = true := by
  induction xs with
  | nil => simp [unionBits, Nat.zero_testBit]
  | cons a xs ih => simp [unionBits, Nat.testBit_or, ih]

private theorem bit_image (r : Nat) (f : Nat → Nat) (xs : List Nat) :
    (unionBits (fun a => 1 <<< f a) xs).testBit r = true ↔ r ∈ xs.map f := by
  rw [bit_union, List.mem_map]
  simp only [Nat.one_shiftLeft, Nat.testBit_two_pow, decide_eq_true_eq]

/-- Every residue in [1, 3540] occurs once in this list. -/
def residues : List Nat := List.range' 1 3540

theorem mem_residues (r : Nat) : r ∈ residues ↔ 0 < r ∧ r < 3541 :=
  List.mem_range'_1

private theorem full_bit {r : Nat} (hr : r ∈ residues) :
    (((2 : Nat)^3540 - 1) <<< 1).testBit r = true := by
  rw [Nat.testBit_shiftLeft, Nat.testBit_two_pow_sub_one, Bool.and_eq_true,
      decide_eq_true_eq, decide_eq_true_eq]
  rw [mem_residues] at hr
  omega

private theorem perm_of_cover {xs ys : List Nat} (nd : xs.Nodup)
    (len : ys.length = xs.length) (cover : xs ⊆ ys) : ys.Perm xs := by
  induction xs generalizing ys with
  | nil =>
    rw [List.length_nil, List.length_eq_zero_iff] at len
    exact len ▸ List.Perm.refl _
  | cons a xs ih =>
    obtain ⟨ha, sub⟩ := List.cons_subset.mp cover
    obtain ⟨na, nd'⟩ := List.nodup_cons.mp nd
    apply (List.perm_cons_erase ha).trans
    apply List.Perm.cons _ (ih nd' _ _)
    · rw [List.length_erase_of_mem ha, len, List.length_cons, Nat.add_sub_cancel]
    · intro b hb
      have ne : b ≠ a := fun e => na (e ▸ hb)
      exact (List.mem_erase_of_ne ne).mpr (sub hb)

private theorem unique_preimage {α : Type} {xs : List α} {f : α → Nat}
    (nd : (xs.map f).Nodup) {a b : α} (ha : a ∈ xs) (hb : b ∈ xs)
    (eq : f a = f b) : a = b := by
  induction xs with
  | nil => contradiction
  | cons x xs ih =>
    rw [List.map_cons, List.nodup_cons] at nd
    rcases List.mem_cons.mp ha with rfl | ha' <;>
      rcases List.mem_cons.mp hb with rfl | hb'
    · rfl
    · exact (nd.1 (List.mem_map.mpr ⟨b, hb', eq.symm⟩)).elim
    · exact (nd.1 (List.mem_map.mpr ⟨a, ha', eq⟩)).elim
    · exact ih nd.2 ha' hb'

theorem zeros_info : zeros.length = 60 ∧ zeros.Nodup ∧ (∀ x ∈ zeros, x ∈ residues) ∧
    zeros.sum % 3541 = 0 := by
  rw [zeros_literal]
  refine ⟨by decide +kernel, by decide +kernel, ?_, by decide +kernel⟩
  simp only [mem_residues]
  decide +kernel

/-- All ordered pairs of distinct trace-zero labels. -/
def pairs : List (Nat × Nat) :=
  zeros.flatMap fun a => (zeros.filter (· != a)).map (fun b => (a, b))

theorem mem_pairs (p : Nat × Nat) :
    p ∈ pairs ↔ p.1 ∈ zeros ∧ p.2 ∈ zeros ∧ p.1 ≠ p.2 := by
  rcases p with ⟨a,b⟩
  simp [pairs, List.mem_flatMap, ne_comm]

/-- The extra 3541 before subtraction avoids truncated subtraction on ℕ. -/
def difference (p : Nat × Nat) : Nat := (p.1 + 3541 - p.2) % 3541

private theorem pair_count : pairs.length = 3540 := by
  rw [pairs, List.length_flatMap]
  simp only [List.length_map]
  have h : zeros.map (fun a => (zeros.filter (· != a)).length) =
      zeros.map (fun _ => 59) := by
    apply List.map_inj_left.mpr
    intro a ha
    rw [← zeros_info.2.1.erase_eq_filter a, List.length_erase_of_mem ha, zeros_info.1]
  rw [h, List.map_const', List.sum_replicate_nat, zeros_info.1]

private def differenceBits (xs : List Nat) :=
  unionBits (fun a =>
    unionBits (fun b => 1 <<< ((a + 3541 - b) % 3541)) (xs.filter (· != a))) xs

private theorem difference_check : differenceBits zeros = (2^3540 - 1) <<< 1 := by
  rw [zeros_literal]
  decide +kernel

/-- The directed differences of D cover each nonzero residue exactly once. -/
theorem directed_differences : (pairs.map difference).Perm residues := by
  apply perm_of_cover (List.nodup_range' 1)
  · rw [List.length_map, pair_count, List.length_range']
  · intro r hr
    have h := full_bit hr
    rw [← difference_check, differenceBits, bit_union] at h
    obtain ⟨a, ha, hb⟩ := h
    rw [bit_image, List.mem_map] at hb
    obtain ⟨b, hb, he⟩ := hb
    exact List.mem_map.mpr ⟨(a,b), List.mem_flatMap.mpr
      ⟨a, ha, List.mem_map.mpr ⟨b, hb, rfl⟩⟩, he⟩

theorem difference_unique {r : Nat} (hr : 0 < r) (lt : r < 3541) :
    ∃ p ∈ pairs, difference p = r ∧ ∀ q ∈ pairs, difference q = r → q = p := by
  obtain ⟨p,hp,e⟩ := List.mem_map.mp
    (directed_differences.mem_iff.mpr ((mem_residues r).mpr ⟨hr,lt⟩))
  exact ⟨p,hp,e,fun _ hq d => unique_preimage
    (directed_differences.symm.nodup (List.nodup_range' 1)) hq hp (d.trans e.symm)⟩

/-- The nonzero residue indexed by exponent i. -/
def power (i : Nat) : Nat := 7 ^ i % 3541

private theorem powers_check :
    unionBits (fun i => 1 <<< power i) (List.range' 0 3540) = (2^3540 - 1) <<< 1 := by
  decide +kernel

/-- 7 is a generator. The exponents in [0, 3540) enumerate all units once. -/
theorem generator : ((List.range 3540).map power).Perm residues := by
  apply perm_of_cover (List.nodup_range' 1)
  · rw [List.length_map, List.length_range, List.length_range']
  · intro r hr
    have h := full_bit hr
    rw [← powers_check, bit_image, ← List.range_eq_range'] at h
    exact h

theorem power_injective {i j : Nat} (hi : i < 3540) (hj : j < 3540)
    (e : power i = power j) : i = j :=
  unique_preimage (generator.symm.nodup (List.nodup_range' 1))
    (List.mem_range.mpr hi) (List.mem_range.mpr hj) e

theorem generator_unique {r : Nat} (hr : 0 < r) (lt : r < 3541) :
    ∃ i < 3540, power i = r ∧ ∀ j < 3540, power j = r → j = i := by
  obtain ⟨i,hi,e⟩ := List.mem_map.mp
    (generator.mem_iff.mpr ((mem_residues r).mpr ⟨hr,lt⟩))
  exact ⟨i,List.mem_range.mp hi,e,fun _ hj d =>
    power_injective hj (List.mem_range.mp hi) (d.trans e.symm)⟩

theorem power_add (i j : Nat) : power (i + j) = power i * power j % 3541 := by
  unfold power
  rw [Nat.pow_add, ← Nat.mul_mod]

/-- Every third of the exponent cycle advances by multiplication by 59. -/
theorem subgroup : power 1180 = 59 ∧ power 2360 = 59^2 % 3541 ∧
    power 3540 = 1 ∧ 59^3 % 3541 = 1 ∧
    ((List.range 3).map fun j => power (j*1180)) = [1,59,3481] := by
  decide +kernel

theorem power_mod (i : Nat) : power (i % 3540) = power i := by
  suffices h : ∀ a b, power (a + 3540*b) = power a by
    exact ((congrArg power (Nat.mod_add_div i 3540)).symm.trans (h _ _)).symm
  intro a b
  induction b with
  | zero => simp
  | succ b ih =>
    rw [Nat.mul_succ, ← Nat.add_assoc, power_add, ih, subgroup.2.2.1, Nat.mul_one]
    exact Nat.mod_mod _ _

theorem power_eq_iff (i j : Nat) : power i = power j ↔ i % 3540 = j % 3540 := by
  rw [← power_mod i, ← power_mod j]
  exact ⟨power_injective (Nat.mod_lt _ (by decide)) (Nat.mod_lt _ (by decide)), congrArg power⟩

/-- The order-59 tile is computed in increasing exponent order. Membership
    tests are evaluated on a single mask of D rather than sixty comparisons. -/
def tile : List Nat :=
  (List.range' 0 1180).filter fun c => (unionBits (fun a => 1 <<< a) zeros).testBit (power c)

theorem mem_tile (c : Nat) : c ∈ tile ↔ c < 1180 ∧ power c ∈ zeros := by
  rw [tile, List.mem_filter, ← List.range_eq_range', List.mem_range,
      bit_image _ (fun x => x), List.map_id']

theorem tile_literal : tile =
    [0,52,141,247,301,323,351,384,434,485,643,670,730,839,861,896,932,1048,1072,1154] := by
  rw [tile, zeros_literal]
  decide +kernel

private theorem perm_of_zero_bits {xs : List Nat} (hlen : xs.length = 60)
    (bits : unionBits (fun a => 1 <<< a) xs = unionBits (fun a => 1 <<< a) zeros) :
    xs.Perm zeros := by
  apply perm_of_cover zeros_info.2.1 (hlen.trans zeros_info.1.symm)
  intro r hr
  have h := (bit_image r (fun x => x) zeros).mpr (by rw [List.map_id']; exact hr)
  rw [← bits, bit_image _ (fun x => x), List.map_id'] at h
  exact h

/-- Each of the twenty orbits contributes its three elements, without overlap. -/
theorem orbit_partition :
    (tile.flatMap fun c => [power c, power (c+1180), power (c+2360)]).Perm zeros := by
  apply perm_of_zero_bits
  · rw [tile_literal]
    decide +kernel
  · rw [tile_literal, zeros_literal]
    decide +kernel

private theorem orbit_arithmetic (i c : Nat) (hc : c < 1180) :
    (i % 3540 = c % 3540 ∨ i % 3540 = (c+1180) % 3540 ∨
      i % 3540 = (c+2360) % 3540) ↔ i % 1180 = c := by
  rw [← Nat.mod_mul_right_mod i 1180 3]
  change (_ ↔ i % 3540 % 1180 = c)
  omega

/-- The quotient of D is exactly the computed tile, for all exponents. -/
theorem quotient (i : Nat) : i % 1180 ∈ tile ↔ power i ∈ zeros := by
  rw [← orbit_partition.mem_iff, List.mem_flatMap]
  simp only [List.mem_cons, List.not_mem_nil, or_false, power_eq_iff]
  constructor
  · intro h
    exact ⟨_,h,(orbit_arithmetic _ _ ((mem_tile _).mp h).1).mpr rfl⟩
  · rintro ⟨c,hc,he⟩
    rw [(orbit_arithmetic _ _ ((mem_tile _).mp hc).1).mp he]
    exact hc

/-- Multiplication by 59 permutes D. -/
theorem frobenius : (zeros.map fun x => 59*x%3541).Perm zeros := by
  apply perm_of_zero_bits
  · rw [List.length_map, zeros_info.1]
  · rw [zeros_literal]
    decide +kernel

/-- Zero is the unique normalizing offset modulo 3541, since 59·60 + 1 = 3541. -/
theorem normalization (t : Nat) :
    (zeros.sum + zeros.length * t) % 3541 = 0 ↔ t % 3541 = 0 := by
  rw [zeros_info.1, Nat.add_mod, zeros_info.2.2.2, Nat.zero_add, Nat.mod_mod]
  constructor
  · intro h
    have d : 3541 ∣ 59*(60*t) := Nat.dvd_mul_left_of_dvd (Nat.dvd_of_mod_eq_zero h) _
    apply Nat.mod_eq_zero_of_dvd
    apply (Nat.dvd_add_iff_right d).mpr
    rw [← Nat.mul_assoc, ← Nat.succ_mul]
    exact Nat.dvd_mul_right _ _
  · intro h
    exact Nat.mod_eq_zero_of_dvd (Nat.dvd_mul_left_of_dvd (Nat.dvd_of_mod_eq_zero h) _)

private theorem mod_projection {i j : Nat} (e : i % 3540 = j % 3540) :
    i % 1180 = j % 1180 := by
  simpa only [Nat.mod_mul_right_mod _ 1180 3] using
    (congrArg (fun x => x % 1180) e : i % (1180 * 3) % 1180 = j % (1180 * 3) % 1180)

private theorem shift_back {i b c : Nat} (hc : c < 1180)
    (e : (c+b)%1180 = i%1180) :
    (i + 3540 - b % 3540) % 1180 = c ∧
    (b + (i + 3540 - b % 3540)) % 3540 = i % 3540 := by
  have h : (b + (i + 3540 - b % 3540)) % 3540 = i % 3540 := by
    rw [← Nat.mod_add_mod]
    have lt := Nat.mod_lt b (by decide : 0 < 3540)
    rw [Nat.add_sub_of_le (by omega : b % 3540 ≤ i + 3540), Nat.add_mod_right]
  refine ⟨?_, h⟩
  have he := (mod_projection h).trans e.symm
  omega

/-- A scaled copy of D is exactly the lift of the corresponding translated
    quotient tile. This holds pointwise for all exponents of 7. -/
theorem scale_action (i b : Nat) :
    power i ∈ zeros.map (fun x => power b*x%3541) ↔
      i%1180 ∈ tile.map (fun c => (c+b)%1180) := by
  rw [List.mem_map, List.mem_map]
  constructor
  · rintro ⟨x,hx,e⟩
    obtain ⟨h0,hlt⟩ := (mem_residues _).mp (zeros_info.2.2.1 _ hx)
    obtain ⟨j,_,rfl,_⟩ := generator_unique h0 hlt
    rw [← power_add, power_eq_iff] at e
    refine ⟨j%1180, (quotient j).mpr hx, ?_⟩
    rw [Nat.mod_add_mod, Nat.add_comm]
    exact mod_projection e
  · rintro ⟨c,hc,e⟩
    obtain ⟨hc',hi⟩ := shift_back ((mem_tile _).mp hc).1 e
    refine ⟨power (i + 3540 - b % 3540), (quotient _).mp (hc'.symm ▸ hc), ?_⟩
    rw [← power_add, power_eq_iff]
    exact hi

#print axioms directed_differences
#print axioms difference_unique
#print axioms generator
#print axioms generator_unique
#print axioms power_eq_iff
#print axioms subgroup
#print axioms tile_literal
#print axioms orbit_partition
#print axioms quotient
#print axioms frobenius
#print axioms normalization
#print axioms scale_action

end Difference59
