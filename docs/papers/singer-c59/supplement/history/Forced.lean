import Singer

/-! A cover of possible obstructions, independent of any previous exclusion schedule.
    This file proves coverage. The unrestricted proof uses a separate search. -/

-- Paper · “The limits of short-gap arguments”, Table 1, first row.
-- Since 1180 = 59 · 20, equal remainders modulo 20 have the same image
-- under multiplication by 59 modulo 1180. The pigeonhole argument needs
-- only 21 shifts. It therefore applies to the proposed packing of 25.
namespace CyclicPacking.Forced
set_option autoImplicit false
set_option maxHeartbeats 2500000
set_option maxRecDepth 8192

/-- Each object goes in a listed bin. If there are more distinct objects than
    bins, some pair of distinct objects shares a bin. -/
theorem collisionIn {α β : Type} [DecidableEq β] (f : α → β)
    (xs : List α) (bins : List β) (nd : xs.Nodup)
    (maps : ∀ x ∈ xs, f x ∈ bins) (large : bins.length < xs.length) :
    ∃ x ∈ xs, ∃ y ∈ xs, x ≠ y ∧ f x = f y := by
  induction xs generalizing bins with
  | nil => simp at large
  | cons x xs ih =>
    obtain ⟨fresh, tail⟩ := List.nodup_cons.mp nd
    by_cases h : ∃ y ∈ xs, f x = f y
    · obtain ⟨y,hy,eq⟩ := h
      exact ⟨x,by simp,y,List.mem_cons_of_mem x hy,
        fun e => fresh (e.symm ▸ hy),eq⟩
    -- The head occupies a bin unused by the tail. Removing the head and
    -- one occurrence of its bin preserves the strict count inequality.
    · have hmem := maps x (by simp)
      have fits : ∀ y ∈ xs, f y ∈ bins.erase (f x) := by
        intro y hy
        have ne : f y ≠ f x := fun e => h ⟨y,hy,e.symm⟩
        exact (List.mem_erase_of_ne ne).mpr (maps y (List.mem_cons_of_mem x hy))
      have shorter : (bins.erase (f x)).length < xs.length := by
        rw [List.length_erase_of_mem hmem]
        have := List.length_pos_of_mem hmem
        rw [List.length_cons] at large
        omega
      obtain ⟨y,hy,z,hz,p⟩ := ih _ tail fits shorter
      exact ⟨y,List.mem_cons_of_mem x hy,z,List.mem_cons_of_mem x hz,p⟩

theorem collisionMod {α : Type} (m : Nat) (f : α → Nat) (xs : List α)
    (nd : xs.Nodup) (maps : ∀ x ∈ xs, f x < m) (large : m < xs.length) :
    ∃ x ∈ xs, ∃ y ∈ xs, x ≠ y ∧ f x = f y :=
  collisionIn f xs (List.range m) nd
    (fun x hx => List.mem_range.mpr (maps x hx)) (by simpa)

def allowed (d : Nat) : Bool :=
  !(C59.any fun e => C59.any fun c => d == gap 1180 e c)

theorem allowed_iff (d : Nat) : allowed d = true ↔ ¬Forbidden 1180 C59 d := by
  simp [allowed,Forbidden,List.any_eq_true]

def gaps : List Nat :=
  [20,40,80,100,120,180,200,220,240,260,280,340,360,380,400,420,440,480,500,520,540,580]

/-- Every positive multiple of 20 up to half a turn, filtered against the
    literal tile's directed differences. There are exactly 29 to test. -/
theorem roster :
    ((List.range 29).map (fun i => (i + 1) * 20)).filter allowed = gaps := by
  decide +kernel

theorem exactGaps (d : Nat) :
    d ∈ gaps ↔ 0 < d ∧ d ≤ 590 ∧ d % 20 = 0 ∧ ¬Forbidden 1180 C59 d := by
  rw [← roster, List.mem_filter, List.mem_map, allowed_iff]
  constructor
  · rintro ⟨⟨i,hi,e⟩,ok⟩
    have := List.mem_range.mp hi
    exact ⟨by omega,by omega,by omega,ok⟩
  · rintro ⟨pos,le,res,ok⟩
    exact ⟨⟨d / 20 - 1,List.mem_range.mpr (by omega),by omega⟩,ok⟩

-- A label represents the shorter circular distance. The ordered pair in
-- hit records its direction. In cover we can swap the witnesses to obtain
-- a positive representative at most 590, including the half-turn case.
def hit (B : List Nat) (d : Nat) : Prop :=
  ∃ x ∈ B, ∃ y ∈ B, x ≠ y ∧ gap 1180 x y = d

theorem cover {B : List Nat} (can : Canonical 1180 B) (pack : Packing 1180 C59 B)
    (large : 20 < B.length) : ∃ d ∈ gaps, hit B d := by
  obtain ⟨x,hx,y,hy,ne,eq⟩ :=
    collisionMod 20 (fun x => x % 20) B can.1 (fun _ _ => Nat.mod_lt _ (by decide)) large
  have avoid := (packing_iff_avoids (by decide) tile.1 can).mp pack
  change x % 20 = y % 20 at eq
  have := can.2 x hx
  have := can.2 y hy
  by_cases h : gap 1180 x y ≤ 590
  · refine ⟨gap 1180 x y,(exactGaps _).mpr ⟨?_,h,?_,avoid x hx y hy ne⟩,
      x,hx,y,hy,ne,rfl⟩ <;> unfold gap at * <;> omega
  · refine ⟨gap 1180 y x,(exactGaps _).mpr ⟨?_,?_,?_,avoid y hy x hx ne.symm⟩,
      y,hy,x,hx,ne.symm,rfl⟩ <;> unfold gap at * <;> omega

/-- No exclusions from earlier schedules are assumed. -/
def excludes (d : Nat) : Prop :=
  ∀ B : List Nat, B.length = 25 → Canonical 1180 B → Packing 1180 C59 B → ¬hit B d

-- Coverage supplies one of the 22 labels in any hypothetical solution.
-- To conclude impossibility by this route each of those alternatives
-- would still have to be ruled out.
theorem reduction : (¬ExistsPacking 25) ↔ ∀ d ∈ gaps, excludes d := by
  constructor
  · intro no _ _ B len can pack _
    exact no ⟨B,len,can,pack⟩
  · rintro all ⟨B,len,can,pack⟩
    obtain ⟨d,hd,h⟩ := cover can pack (by omega)
    exact all d hd B len can pack h

#print axioms collisionIn
#print axioms collisionMod
#print axioms roster
#print axioms exactGaps
#print axioms cover
#print axioms reduction
end CyclicPacking.Forced
