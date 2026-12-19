import Bridge

/-!
Minimum-cost binary identification with unknown polarity
§2 The exact noiseless cost, A cyclic instrument · §3 Polarity blocks and
corrupted replies · §11 Verification and reproduction, Tables 1 and 2

The only input to the cyclic response is the list (5). No packing or
difference-set property is assumed. The proof bounds whole classes by cost
and checks a few low-cost probes. Separately, `replay.py data` scans every
probe and compares the literal mark lists in Lean, SMT-LIB and instance.json.
-/
namespace Orientation.Circle
set_option autoImplicit false
set_option maxHeartbeats 600000

abbrev Cell := Fin 1180
abbrev Probe := Cell × Cell

def marks : List Nat := [0, 52, 141, 247, 301, 323, 351, 384, 434, 485,
  643, 670, 730, 839, 861, 896, 932, 1048, 1072, 1154]

theorem marks_valid : marks.length = 20 ∧ marks.Nodup ∧ ∀ t ∈ marks, t < 1180 := by
  decide +kernel

/-- Probe coordinates are (shift b, cell t). True means forward translation.
Adding 1180 before subtracting b avoids truncation in natural arithmetic. -/
def raw (s : Bool) (x : Probe) : Bool :=
  if s then decide ((x.2.val + 1180 - x.1.val) % 1180 ∈ marks)
  else decide ((x.2.val + x.1.val) % 1180 ∈ marks)

-- Forward shifts a mark z to z+b. Inverse shifts it to z−b. Solving each
-- congruence for z gives the two lookups in raw. Bounds from Fin and
-- marks_valid select the unique representative in 0 through 1179.
theorem forward (x : Probe) :
    raw true x = true ↔ ∃ z ∈ marks, (z + x.1.val) % 1180 = x.2.val := by
  simp only [raw,if_true,decide_eq_true_eq]
  have := x.1.isLt
  have := x.2.isLt
  constructor
  · intro h
    exact ⟨_,h,by omega⟩
  · rintro ⟨z,hz,e⟩
    have := marks_valid.2.2 z hz
    have eq : (x.2.val + 1180 - x.1.val) % 1180 = z := by omega
    rwa [eq]

theorem inverse (x : Probe) :
    raw false x = true ↔ ∃ z ∈ marks, (z + 1180 - x.1.val) % 1180 = x.2.val := by
  simp only [raw,Bool.false_eq_true,if_false,decide_eq_true_eq]
  have := x.1.isLt
  have := x.2.isLt
  constructor
  · intro h
    exact ⟨_,h,by omega⟩
  · rintro ⟨z,hz,e⟩
    have := marks_valid.2.2 z hz
    have eq : (x.2.val + x.1.val) % 1180 = z := by omega
    rwa [eq]

def fee (x : Probe) := 1 + x.1.val + x.2.val

-- Preserve the raw functions and prices. Change only which probes have
-- to share a polarity. Unit has one label. Prod.snd selects the cell,
-- Prod.fst selects the shift and id labels each distinct probe separately.
def shared : Model Probe Unit := ⟨raw,fun _ => (),fee⟩
def perCell : Model Probe Cell := ⟨raw,Prod.snd,fee⟩
def perShift : Model Probe Cell := ⟨raw,Prod.fst,fee⟩
def perProbe : Model Probe Probe := ⟨raw,id,fee⟩

/-- There are only three probes below cost three. All are agreements. -/
theorem split_floor (x : Probe) (h : (raw false x ^^ raw true x) = true) :
    3 ≤ fee x := by
  apply Nat.le_of_not_gt
  intro small
  unfold fee at small
  have opts : (x.1.val = 0 ∧ x.2.val = 0) ∨ (x.1.val = 1 ∧ x.2.val = 0) ∨
      (x.1.val = 0 ∧ x.2.val = 1) := by omega
  rcases opts with ⟨a,b⟩|⟨a,b⟩|⟨a,b⟩ <;> unfold raw at h <;> rw [a,b] at h <;>
    exact absurd h (by decide +kernel)

/-- At cell zero, every probe of cost three also agrees. -/
theorem zero_floor (x : Probe) (z : x.2.val = 0)
    (h : (raw false x ^^ raw true x) = true) : 4 ≤ fee x := by
  have := split_floor x h
  apply Nat.le_of_not_gt
  intro small
  unfold fee at *
  have a : x.1.val = 2 := by omega
  unfold raw at h
  rw [z,a] at h
  exact absurd h (by decide +kernel)

-- §2. Every reference costs at least 1, every disagreement at least 3.
-- The second branch verifies the Table 1 witnesses by kernel reduction.
theorem shared_minimum : shared.Minimum 4 := by
  constructor
  · intro x y m
    have := split_floor y m.2.2
    change 4 ≤ fee x + fee y
    unfold fee at *
    omega
  · exact ⟨(0,0),(1,1),⟨rfl,by decide +kernel,by decide +kernel⟩,by decide +kernel⟩

-- §3. Cell zero forces a disagreement price of at least 4. Every other
-- cell forces a reference price of at least 2. Either way the sum is ≥ 5.
theorem cell_minimum : perCell.Minimum 5 := by
  constructor
  · intro x y m
    have same : x.2.val = y.2.val := congrArg Fin.val m.1
    have := split_floor y m.2.2
    change 5 ≤ fee x + fee y
    by_cases z : y.2.val = 0
    · have := zero_floor y z m.2.2
      unfold fee at *
      omega
    · unfold fee at *
      omega
  · exact ⟨(0,1),(1,1),⟨rfl,by decide +kernel,by decide +kernel⟩,by decide +kernel⟩

-- §3. A zero shift leaves every cell unchanged in both directions. A
-- disagreement therefore forces a positive shift for the whole pair.
-- The reference then costs at least 2 and the disagreement at least 3.
theorem shift_minimum : perShift.Minimum 5 := by
  constructor
  · intro x y m
    have same : x.1.val = y.1.val := congrArg Fin.val m.1
    have positive : y.1.val ≠ 0 := by
      intro z
      have h : (raw false y ^^ raw true y) = true := m.2.2
      simp [raw, z, Nat.add_mod_right] at h
    have := split_floor y m.2.2
    change 5 ≤ fee x + fee y
    unfold fee at *
    omega
  · exact ⟨(1,0),(1,1),⟨rfl,by decide +kernel,by decide +kernel⟩,by decide +kernel⟩

-- Apply Theorem 1 to an attained minimum. This step uses no cyclic data.
theorem budget {X B : Type} (M : Model X B) {c : Nat} (h : M.Minimum c) (k : Nat) :
    (M.Adaptive k ↔ c ≤ k) ∧ (M.Static k ↔ c ≤ k) := by
  rw [M.adaptive_iff,M.static_iff]
  apply and_self_iff.mpr
  constructor
  · rintro ⟨x,y,m,cheap⟩
    exact Nat.le_trans (h.1 x y m) cheap
  · intro hk
    obtain ⟨x,y,m,cheap⟩ := h.2
    exact ⟨x,y,m,Nat.le_trans cheap hk⟩

theorem shared_budget (k : Nat) :
    (shared.Adaptive k ↔ 4 ≤ k) ∧ (shared.Static k ↔ 4 ≤ k) :=
  budget shared shared_minimum k

theorem cell_budget (k : Nat) :
    (perCell.Adaptive k ↔ 5 ≤ k) ∧ (perCell.Static k ↔ 5 ≤ k) :=
  budget perCell cell_minimum k

theorem shift_budget (k : Nat) :
    (perShift.Adaptive k ↔ 5 ≤ k) ∧ (perShift.Static k ↔ 5 ≤ k) :=
  budget perShift shift_minimum k

-- Fixed polarity per distinct probe already prevents identification.
-- The extension to fresh arbitrary flips in §3 follows by inclusion of
-- these fixed assignments among the allowed histories.
theorem independent_impossible (k : Nat) :
    ¬ perProbe.Adaptive k ∧ ¬ perProbe.Static k := by
  rw [← perProbe.no_adaptive_gain]
  exact and_self_iff.mpr (perProbe.singleton_blocks (fun _ _ h => h) k)

-- At (1,1) forward sees mark 0 and inverse sees unmarked cell 2.
-- The shared reference (0,0) reads one before masking. The cell reference
-- (0,1) and the shift reference (1,0) both read zero. Consequently equality
-- means forward for the shared pair and inequality for the other two.
theorem shared_decode (s p : Bool) :
    ((raw s (0,0) ^^ p) = (raw s (1,1) ^^ p)) ↔ s = true := by
  cases s <;> cases p <;> decide +kernel

theorem cell_decode (s p : Bool) :
    ((raw s (0,1) ^^ p) ≠ (raw s (1,1) ^^ p)) ↔ s = true := by
  cases s <;> cases p <;> decide +kernel

theorem shift_decode (s p : Bool) :
    ((raw s (1,0) ^^ p) ≠ (raw s (1,1) ^^ p)) ↔ s = true := by
  cases s <;> cases p <;> decide +kernel

-- Table 2. Theorem 2 certifies the fixed-list prices for every e.
-- The corresponding per-shift cost also follows from its pair minimum.
theorem shared_errors (e k : Nat) :
    shared.RobustStatic e k ↔ 4 * (2 * e + 1) ≤ k :=
  shared.robust_static_iff shared_minimum e k

theorem cell_errors (e k : Nat) :
    perCell.RobustStatic e k ↔ 5 * (2 * e + 1) ≤ k :=
  perCell.robust_static_iff cell_minimum e k

theorem shift_errors (e k : Nat) :
    perShift.RobustStatic e k ↔ 5 * (2 * e + 1) ≤ k :=
  perShift.robust_static_iff shift_minimum e k

/-- Table 2, shared adaptive column. The disagreement (1,1) costs three
and the agreement (0,0) costs one. Theorem 3 applies directly to the
cyclic instrument, including adaptive paths containing corrupted replies.
Its two lower bounds are 6e+4 and 5e+4, so the first always attains the
maximum. In particular at e=1 the sharp budget is ten. -/
theorem shared_adaptive_errors (e k : Nat) :
    shared.RobustAdaptive e k ↔ 6 * e + 4 ≤ k := by
  have hu : shared.ClassMin true 3 := ⟨⟨(1,1),by decide +kernel,rfl⟩,split_floor⟩
  have hv : shared.ClassMin false 1 := by
    refine ⟨⟨(0,0),by decide +kernel,rfl⟩,?_⟩
    intro x _
    change 1 ≤ fee x
    unfold fee
    omega
  rw [shared.robust_adaptive_iff hu hv (by decide) e k]
  omega

end Orientation.Circle
