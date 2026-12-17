import Std

/-! Paper · The packing problem

Two translates meet exactly when their shift difference is a difference of two tile
marks. Start with packing_iff_avoids for the mathematics. Next, nodup_iff_packing turns
geometry into a duplicate check on the list of occupied cells. The final check_iff joins
this with size and range tests.
-/
/- Cyclic packing in canonical natural representatives, using Lean core and Std. -/
namespace CyclicPacking
set_option autoImplicit false

def Canonical (n : Nat) (xs : List Nat) : Prop :=
  xs.Nodup ∧ ∀ x ∈ xs, x < n

def translate (n : Nat) (C : List Nat) (b : Nat) : List Nat :=
  C.map (fun c => (c+b)%n)

def cells (n : Nat) (C B : List Nat) : List Nat :=
  B.flatMap (translate n C)

/-- Distinct shifts share no cell. This uses value inequality of shifts, so
    a separate no-duplicate requirement applies to their representation. -/
def Packing (n : Nat) (C B : List Nat) : Prop :=
  ∀ b ∈ B, ∀ d ∈ B, b ≠ d → ∀ x ∈ translate n C b, ∀ y ∈ translate n C d, x ≠ y

def gap (n x y : Nat) := (x+n-y)%n

def Forbidden (n : Nat) (C : List Nat) (t : Nat) : Prop :=
  ∃ e ∈ C, ∃ c ∈ C, t = gap n e c

def Avoids (n : Nat) (C B : List Nat) : Prop :=
  ∀ b ∈ B, ∀ d ∈ B, b ≠ d → ¬Forbidden n C (gap n b d)

variable {n : Nat} {C B : List Nat}

theorem size (n : Nat) (C B : List Nat) : (cells n C B).length = B.length * C.length := by
  induction B with
  | nil => simp [cells]
  | cons b B ih =>
    unfold cells at *
    rw [List.flatMap_cons, List.length_append, ih, List.length_cons, Nat.succ_mul, Nat.add_comm]
    simp [translate]

theorem range (pos : 0 < n) (C B : List Nat) :
    ∀ x ∈ cells n C B, x < n := by
  intro x hx
  obtain ⟨b,_,h⟩ := List.mem_flatMap.mp hx
  obtain ⟨c,_,rfl⟩ := List.mem_map.mp h
  exact Nat.mod_lt _ pos

theorem cancel (pos : 0 < n) (a b t : Nat) :
    (a+t)%n = (b+t)%n ↔ a%n = b%n := by
  constructor
  · intro h
    have := Nat.mod_lt t pos
    rw [← Nat.add_mod_mod a, ← Nat.add_mod_mod b] at h
    have e := congrArg (fun x => (x + (n-t%n)) % n) h
    dsimp at e
    rw [Nat.mod_add_mod, Nat.mod_add_mod, Nat.add_assoc, Nat.add_assoc b, Nat.add_sub_of_le (by omega),
        Nat.add_mod_right, Nat.add_mod_right] at e
    exact e
  · intro h
    rw [← Nat.mod_add_mod a, ← Nat.mod_add_mod b, h]

theorem gap_add (x y z : Nat) (hy : y < n) :
    (gap n x y + (y+z)) % n = (x+z)%n := by
  rw [gap, Nat.mod_add_mod, ← Nat.add_assoc, Nat.sub_add_cancel (by omega),
      Nat.add_right_comm, Nat.add_mod_right]

-- Rearrange equality of the occupied cells modulo n, with the two differences in matching directions.
theorem collision (pos : 0 < n) (b d c e : Nat) (hd : d < n) (hc : c < n) :
    (c+b)%n = (e+d)%n ↔ gap n b d = gap n e c := by
  have h := cancel pos (gap n b d) (gap n e c) (d+c)
  rw [gap_add b d c hd, Nat.add_comm d c, gap_add e c d hc, Nat.add_comm b c] at h
  simpa only [gap, Nat.mod_mod] using h

theorem packing_iff_avoids (pos : 0 < n) (cs : Canonical n C) (bs : Canonical n B) :
    Packing n C B ↔ Avoids n C B := by
  constructor
  · intro pack b hb d hd ne f
    obtain ⟨e,he,c,hc,h⟩ := f
    exact pack b hb d hd ne _ (List.mem_map.mpr ⟨c,hc,rfl⟩) _ (List.mem_map.mpr ⟨e,he,rfl⟩)
       ((collision pos b d c e (bs.2 d hd) (cs.2 c hc)).mpr h)
  · intro ok b hb d hd ne x hx y hy eq
    obtain ⟨c,hc,rfl⟩ := List.mem_map.mp hx
    obtain ⟨e,he,rfl⟩ := List.mem_map.mp hy
    exact ok b hb d hd ne ⟨e,he,c,hc,(collision pos b d c e (bs.2 d hd) (cs.2 c hc)).mp eq⟩

theorem translate_nodup (pos : 0 < n) (cs : Canonical n C) (b : Nat) :
    (translate n C b).Nodup := by
  apply List.pairwise_map.mpr
  refine List.Pairwise.imp_of_mem ?_ cs.1
  intro x y hx hy ne eq
  have e := (cancel pos x y b).mp eq
  rw [Nat.mod_eq_of_lt (cs.2 x hx), Nat.mod_eq_of_lt (cs.2 y hy)] at e
  exact ne e

theorem nodup_iff_packing (pos : 0 < n) (cs : Canonical n C) (bs : Canonical n B) :
    (cells n C B).Nodup ↔ Packing n C B := by
  unfold cells List.Nodup
  rw [List.pairwise_flatMap]
  constructor
  · rintro ⟨_, pw⟩
    let R := fun b d => b ≠ d → ∀ x ∈ translate n C b, ∀ y ∈ translate n C d, x ≠ y
    have f : B.Pairwise R := pw.imp (S:=R) (fun ok _ => ok)
    have g : B.Pairwise (flip R) :=
      pw.imp (fun ok _ x hx y hy e => ok y hy x hx e.symm)
    intro b hb d hd
    exact List.Pairwise.forall_of_forall_of_flip (fun _ _ ne => False.elim (ne rfl)) f g hb hd
  · intro pack
    exact ⟨fun b _ => translate_nodup pos cs b, List.Pairwise.imp_of_mem
      (fun {b d} hb hd ne => pack b hb d hd ne) bs.1⟩

/-- Accumulate a finite set as a bit mask. -/
def mark (seen x : Nat) := seen ||| (1 <<< x)
def fresh : Nat → List Nat → Bool
| _, [] => true
| seen, x :: xs => !(seen.testBit x) && fresh (mark seen x) xs

theorem mark_bit (n a b : Nat) :
    (mark n a).testBit b = true ↔ n.testBit b = true ∨ a = b := by
  simp [mark,Nat.testBit_or,Nat.shiftLeft_eq,Nat.testBit_two_pow]

-- The accumulating mask records previously occupied cells. Each recursive step must add a fresh cell.
theorem fresh_iff (xs : List Nat) (n : Nat) :
    fresh n xs = true ↔ xs.Nodup ∧ (∀ x ∈ xs, n.testBit x ≠ true) := by
  induction xs generalizing n with
  | nil => simp [fresh]
  | cons a xs ih =>
    rw [fresh, Bool.and_eq_true, Bool.not_eq_true', ih, List.nodup_cons]
    simp only [Ne,mark_bit, not_or, List.forall_mem_cons]
    constructor
    · rintro ⟨neg, no, tail⟩
      exact ⟨⟨fun h => (tail a h).2 rfl, no⟩, by simp [neg], fun x hx => (tail x hx).1⟩
    · rintro ⟨⟨out,no⟩, head, tail⟩
      refine ⟨by simpa using head,no,fun x hx => ⟨tail x hx,?_⟩⟩
      exact fun he => out (he.symm ▸ hx)

theorem clean (xs : List Nat) : fresh 0 xs = true ↔ xs.Nodup := by
  simp [fresh_iff]

def bounds (n : Nat) (xs : List Nat) : Bool :=
  xs.all (fun a => decide (a < n)) && fresh 0 xs

theorem bounds_iff (n : Nat) (xs : List Nat) :
    bounds n xs = true ↔ Canonical n xs := by
  simp [bounds, Canonical, clean, List.all_eq_true, and_comm]

/-- Boolean check for exactly k shifts of a tile with exactly m entries. -/
def check (n m k : Nat) (C B : List Nat) : Bool :=
  decide (0 < n) && decide (C.length = m) && decide (B.length = k) &&
  bounds n C && bounds n B && fresh 0 (cells n C B)

theorem check_iff (n m k : Nat) (C B : List Nat) :
    check n m k C B = true ↔
    0 < n ∧ C.length = m ∧ B.length = k ∧ Canonical n C ∧ Canonical n B ∧ Packing n C B := by
  simp only [check, Bool.and_eq_true, decide_eq_true_eq, bounds_iff, clean, and_assoc]
  constructor
  · rintro ⟨pos, tile, count, cs, bs, clean_sums⟩
    exact ⟨pos, tile, count, cs, bs, (nodup_iff_packing pos cs bs).mp clean_sums⟩
  · rintro ⟨pos, tile, count, cs, bs, pack⟩
    exact ⟨pos, tile, count, cs, bs, (nodup_iff_packing pos cs bs).mpr pack⟩

theorem checked {m k : Nat} (ok : check n m k C B = true) :
    C.length = m ∧ B.length = k ∧ Canonical n C ∧ Canonical n B ∧
    Packing n C B ∧ Avoids n C B ∧ Canonical n (cells n C B) ∧
    (cells n C B).length = k * m := by
  obtain ⟨pos, rfl, rfl, cs, bs, pack⟩ := (check_iff n m k C B).mp ok
  exact ⟨rfl,rfl,cs,bs,pack,(packing_iff_avoids pos cs bs).mp pack,
     ⟨(nodup_iff_packing pos cs bs).mpr pack, range pos C B⟩, size n C B⟩

#print axioms size
#print axioms range
#print axioms cancel
#print axioms gap_add
#print axioms collision
#print axioms packing_iff_avoids
#print axioms translate_nodup
#print axioms nodup_iff_packing
#print axioms mark_bit
#print axioms fresh_iff
#print axioms clean
#print axioms bounds_iff
#print axioms check_iff
#print axioms checked

end CyclicPacking
