import Difference59

/-! Paper · The Singer construction

Any residue in a scaled copy is a power of seven. Conversely a cell shared
by two translates lifts to a shared power of seven. The unique directed
step of length 52 in the tile distinguishes its translated copies.
-/

namespace Lift59
open Trace59 Difference59
set_option autoImplicit false

/-- Multiply D by 7^b modulo 3541. All nonzero scalars occur by generator_unique. -/
def scaled (b : Nat) : List Nat := zeros.map (fun x => power b*x%3541)

private theorem zero_as_power {x : Nat} (hx : x ∈ zeros) : ∃ i, power i = x := by
  obtain ⟨h0,hlt⟩ := (mem_residues _).mp (zeros_info.2.2.1 _ hx)
  obtain ⟨i,_,hi,_⟩ := generator_unique h0 hlt
  exact ⟨i,hi⟩

theorem scaled_as_power {x b : Nat} (hx : x ∈ scaled b) : ∃ i, power i = x := by
  obtain ⟨y,hy,rfl⟩ := List.mem_map.mp hx
  obtain ⟨i,rfl⟩ := zero_as_power hy
  exact ⟨b+i, power_add _ _⟩

theorem scaled_nodup (b : Nat) : (scaled b).Nodup := by
  apply List.pairwise_map.mpr
  refine List.Pairwise.imp_of_mem ?_ zeros_info.2.1
  intro x y hx hy ne eq
  obtain ⟨i,rfl⟩ := zero_as_power hx
  obtain ⟨j,rfl⟩ := zero_as_power hy
  rw [← power_add, ← power_add, power_eq_iff] at eq
  apply ne
  rw [power_eq_iff]
  omega

theorem scaled_length (b : Nat) : (scaled b).length = 60 := by
  rw [scaled, List.length_map, zeros_info.1]

/-- Joint occupancy in one space implies joint occupancy in the other. -/
theorem disjoint_iff (b d : Nat) :
    (∀ x ∈ scaled b, ∀ y ∈ scaled d, x ≠ y) ↔
      (∀ x ∈ tile.map (fun c => (c+b)%1180),
        ∀ y ∈ tile.map (fun c => (c+d)%1180), x ≠ y) := by
  constructor
  · intro h x hx y hy e
    subst y
    have lt : x < 1180 := by
      obtain ⟨c,_,rfl⟩ := List.mem_map.mp hx
      exact Nat.mod_lt _ (by decide)
    have h₁ := (scale_action x b).mpr (by rw [Nat.mod_eq_of_lt lt]; exact hx)
    have h₂ := (scale_action x d).mpr (by rw [Nat.mod_eq_of_lt lt]; exact hy)
    exact h _ h₁ _ h₂ rfl
  · intro h x hx y hy e
    subst y
    obtain ⟨i,rfl⟩ := scaled_as_power hx
    exact h _ ((scale_action i b).mp hx) _ ((scale_action i d).mp hy) rfl

/-- There is exactly one directed step of length 52 in the original tile. -/
private theorem step52 : ∀ a ∈ tile, (a+52)%1180 ∈ tile → a = 0 := by
  rw [tile_literal]
  decide +kernel

/-- The multiplicative copies of D have precisely 1180 distinct supports.
    This proof only needs the direction from containment to equal labels. -/
private theorem same_label {b d : Nat} (sub : scaled b ⊆ scaled d) :
    b % 1180 = d % 1180 := by
  have move (c : Nat) (hc : c ∈ tile) : ∃ a ∈ tile, (a+d)%1180 = (c+b)%1180 := by
    have h : power (c+b) ∈ scaled b :=
      (scale_action (c+b) b).mpr (List.mem_map.mpr ⟨c,hc,rfl⟩)
    exact List.mem_map.mp ((scale_action (c+b) d).mp (sub h))
  obtain ⟨a,ha,ea⟩ := move 0 (by rw [tile_literal]; decide +kernel)
  obtain ⟨f,hf,ef⟩ := move 52 (by rw [tile_literal]; decide +kernel)
  have lt := ((mem_tile f).mp hf).1
  have fe : (a+52)%1180 = f := by omega
  have h := step52 a ha (fe.symm ▸ hf)
  rw [h, Nat.zero_add, Nat.zero_add] at ea
  exact ea.symm

theorem same_iff (b d : Nat) :
    (∀ x, x ∈ scaled b ↔ x ∈ scaled d) ↔ b % 1180 = d % 1180 := by
  refine ⟨fun h => same_label (fun {x} => (h x).mp), ?_⟩
  intro e x
  have sub (j k : Nat) (eq : j % 1180 = k % 1180) : scaled j ⊆ scaled k := by
    intro y hy
    obtain ⟨i,rfl⟩ := scaled_as_power hy
    apply (scale_action _ _).mpr
    obtain ⟨c,hc,ce⟩ := List.mem_map.mp ((scale_action _ _).mp hy)
    exact List.mem_map.mpr ⟨c,hc,by rw [← Nat.add_mod_mod, ← eq, Nat.add_mod_mod, ce]⟩
  exact ⟨fun h => sub b d e h, fun h => sub d b e.symm h⟩

private theorem sum_affine (xs : List Nat) (a t : Nat) :
    (xs.map (fun x => (a*x + t)%3541)).sum % 3541 =
      (a * xs.sum + xs.length * t) % 3541 := by
  induction xs with
  | nil => simp
  | cons x xs ih =>
    rw [List.map_cons, List.sum_cons, Nat.mod_add_mod, Nat.add_mod, ih, ← Nat.add_mod,
      List.sum_cons, List.length_cons, Nat.mul_add, Nat.succ_mul]
    omega

/-- An arbitrary scaling keeps sum zero. Its translate has sum zero if and
    only if the translation vanishes. The statement even holds for scalar zero. -/
theorem affine_normalization (a t : Nat) :
    (zeros.map (fun x => (a*x + t)%3541)).sum % 3541 = 0 ↔ t % 3541 = 0 := by
  rw [sum_affine, ← normalization t, Nat.add_mod, Nat.mul_mod, zeros_info.2.2.2,
    Nat.mul_zero, Nat.zero_mod, Nat.zero_add, Nat.mod_mod]
  rw [Nat.add_mod, zeros_info.2.2.2, Nat.zero_add, Nat.mod_mod]

/-- Counting without multiplicity after lifting a packing. -/
theorem occupied (B : List Nat) (nd : B.Nodup)
    (h : ∀ b ∈ B, ∀ d ∈ B, b ≠ d → ∀ x ∈ scaled b, ∀ y ∈ scaled d, x ≠ y) :
    (B.flatMap scaled).Nodup ∧ (B.flatMap scaled).length = B.length * 60 := by
  constructor
  · apply List.pairwise_flatMap.mpr
    exact ⟨fun b _ => scaled_nodup b, List.Pairwise.imp_of_mem
      (fun {b d} hb hd ne => h b hb d hd ne) nd⟩
  · simp only [List.length_flatMap, scaled_length, List.map_const', List.sum_replicate_nat]

#print axioms occupied
#print axioms scaled_nodup
#print axioms disjoint_iff
#print axioms same_iff
#print axioms affine_normalization
end Lift59

namespace Lift59
open Trace59 Difference59
set_option autoImplicit false

/-- Each nonzero residue u gives a block uD with exactly one label in [0,1180). -/
theorem representative {u : Nat} (hu : 0 < u) (hlt : u < 3541) :
    ∃ b < 1180, (∀ x, x ∈ zeros.map (fun y => u*y%3541) ↔ x ∈ scaled b) ∧
      ∀ d < 1180, (∀ x, x ∈ zeros.map (fun y => u*y%3541) ↔ x ∈ scaled d) → d = b := by
  obtain ⟨i,_,rfl,_⟩ := generator_unique hu hlt
  refine ⟨i % 1180, Nat.mod_lt _ (by decide), (same_iff i _).mpr (Nat.mod_mod _ _).symm, ?_⟩
  intro d hd h
  exact (Nat.mod_eq_of_lt hd).symm.trans ((same_iff i d).mp h).symm

/-- A support is the normalized affine image of D by a unit if and only if
    it is represented by a unique exponent in [0,1180). Scalars and offsets
    may be arbitrary natural representatives of their residues. -/
theorem normalized_iff (S : Nat → Prop) :
    (∃ u t : Nat, (∃ v : Nat, u*v%3541 = 1) ∧
      (zeros.map (fun y => (u*y+t)%3541)).sum % 3541 = 0 ∧
      ∀ x, S x ↔ x ∈ zeros.map (fun y => (u*y+t)%3541)) ↔
    (∃ b < 1180, (∀ x, S x ↔ x ∈ scaled b) ∧
      ∀ d < 1180, (∀ x, S x ↔ x ∈ scaled d) → d = b) := by
  constructor
  · rintro ⟨u,t,⟨v,hv⟩,hs,h⟩
    have hu : 0 < u%3541 := by
      apply Nat.pos_of_ne_zero
      intro hz
      rw [Nat.mul_mod, hz, Nat.zero_mul, Nat.zero_mod] at hv
      contradiction
    have ht := (affine_normalization u t).mp hs
    have he (y : Nat) : (u*y+t)%3541 = (u%3541)*y%3541 := by
      rw [Nat.add_mod, ht, Nat.add_zero, Nat.mod_mod, Nat.mod_mul_mod]
    simp only [he] at h
    obtain ⟨b,hb,hb',uniq⟩ := representative hu (Nat.mod_lt _ (by decide))
    exact ⟨b,hb,fun x => (h x).trans (hb' x),
      fun d hd hd' => uniq d hd (fun x => (h x).symm.trans (hd' x))⟩
  · rintro ⟨b,hb,h,_⟩
    refine ⟨power b,0,⟨power (3540-b),?_⟩,(affine_normalization _ _).mpr rfl,h⟩
    rw [← power_add, Nat.add_sub_of_le (by omega : b ≤ 3540)]
    exact subgroup.2.2.1

#print axioms representative
#print axioms normalized_iff
end Lift59
