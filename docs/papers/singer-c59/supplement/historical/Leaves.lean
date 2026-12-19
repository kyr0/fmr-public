import Transfer

/-! Paper · Formal verification and reproduction

These are the three last prefixes under the original tie order. Each is valid and blocks
all possible extensions. This is a local check. The conditional conclusion would also
need completeness of this list. The kernel proof in Maximum.lean instead covers the tree
from its root.
-/

namespace CyclicPacking.WindowSearch
set_option autoImplicit false
set_option maxHeartbeats 8000000
set_option exponentiation.threshold 1200
set_option maxRecDepth 8192

/-- Literal depth-23 prefixes from the k = 25 search. -/
def leaves : List (List Nat) := [
  [0, 295, 590, 885, 55, 350, 645, 940, 34, 329, 624, 919, 65, 360, 655, 950, 285, 580, 875, 1170, 21, 316, 611, 906],
  [0, 295, 590, 885, 29, 324, 619, 914, 58, 353, 648, 943, 281, 576, 871, 1166, 15, 310, 605, 900, 44, 339, 634, 929],
  [0, 590, 350, 940, 110, 700, 325, 915, 85, 675, 435, 1025, 415, 1005, 175, 765, 525, 1115, 150, 740, 500, 1090, 260, 850]]

def leafMask (xs : List Nat) := xs.foldr (fun i m => mark m i) 0

def collisions (y : Nat) :=
  C59.flatMap (fun e => C59.map (fun c => (y + e + 1180 - c) % 1180))

def blocked (xs : List Nat) :=
  xs.foldr (fun y m => leafMask (collisions y) ||| m) 0

theorem computed : leaves.all (fun xs => check 1180 20 24 C59 xs &&
    (blocked xs == 2^1180 - 1)) = true := by decide +kernel

theorem leafMask_spec (xs : List Nat) (i : Nat) : (leafMask xs).testBit i = true ↔ i ∈ xs := by
  induction xs with
  | nil => simp [leafMask]
  | cons x xs ih =>
    change (mark (leafMask xs) x).testBit i = true ↔ i ∈ x :: xs
    rw [mark_bit, ih, List.mem_cons, or_comm, eq_comm]

theorem blocked_spec (xs : List Nat) (i : Nat) :
    (blocked xs).testBit i = true ↔ ∃ y ∈ xs, i ∈ collisions y := by
  induction xs with
  | nil => simp [blocked]
  | cons y ys ih =>
    change (leafMask (collisions y) ||| blocked ys).testBit i = true ↔ _
    rw [Nat.testBit_or, Bool.or_eq_true, leafMask_spec, ih]
    simp

/-- Each prefix already packs 24 shifts. Every canonical shift, in any order,
    collides with some listed shift, independently of the projection. -/
theorem maximal {xs : List Nat} (mem : xs ∈ leaves) :
    xs.length = 24 ∧ Canonical 1180 xs ∧ Packing 1180 C59 xs ∧
    ∀ x : Nat, x < 1180 → ∃ y ∈ xs, Forbidden 1180 C59 (gap 1180 x y) := by
  obtain ⟨ok, all⟩ := Bool.and_eq_true _ _ |>.mp (List.all_eq_true.mp computed xs mem)
  obtain ⟨_, _, len, _, can, pack⟩ := (check_iff 1180 20 24 C59 xs).mp ok
  have full : blocked xs = 2^1180 - 1 := eq_of_beq all
  refine ⟨len, can, pack, ?_⟩
  intro x hx
  have test : (blocked xs).testBit x = true := by
    rw [full, Nat.testBit_two_pow_sub_one]
    exact decide_eq_true hx
  obtain ⟨y, hy, hit⟩ := (blocked_spec xs x).mp test
  obtain ⟨e, he, z⟩ := List.mem_flatMap.mp hit
  obtain ⟨c, hc, eq⟩ := List.mem_map.mp z
  have := can.2 y hy
  have := tile.1.2 e he
  have := tile.1.2 c hc
  exact ⟨y, hy, e, he, c, hc, by unfold gap; omega⟩

theorem no_extension {xs : List Nat} (mem : xs ∈ leaves) (x : Nat) :
    ¬ Window 25 (xs ++ [x]) := by
  rintro ⟨_, bound, pairs, _⟩
  obtain ⟨y, hy, bad⟩ := (maximal mem).2.2.2 x (bound x (by simp))
  exact ((List.pairwise_append.mp pairs).2.2 y hy x (by simp)).2 bad

/-- A depth-23 prefix of the k = 25 search. The denominator remains 25. -/
def Prefix25 (path : List Nat) : Prop :=
  path.length = 24 ∧ (∀ x ∈ path, x < 1180) ∧ path.Pairwise Later ∧
  ∀ (i : Nat) (hi : i < path.length), 25 * raw path[i] ≤ 1180 * i

def prefixCheck (xs : List Nat) : Bool :=
  decide (xs.head? = some 0 ∧ xs.Pairwise (fun x y => raw x < raw y ∨ raw x = raw y ∧ x < y) ∧
    ∀ i : Fin xs.length, 25 * raw xs[i] ≤ 1180 * i.val)

theorem genuine {xs : List Nat} (mem : xs ∈ leaves) :
    xs.head? = some 0 ∧ Prefix25 xs := by
  have check : leaves.all prefixCheck = true := by decide +kernel
  have info := List.all_eq_true.mp check xs mem
  rw [prefixCheck, decide_eq_true_eq] at info
  obtain ⟨len, can, pack, _⟩ := maximal mem
  have avoid := (packing_iff_avoids (by decide) tile.1 can).mp pack
  refine ⟨info.1, len, can.2, List.Pairwise.imp_of_mem ?_ info.2.1, ?_⟩
  · intro x y hx hy lt
    exact ⟨lt, avoid y hy x hx (by rintro rfl; omega)⟩
  · intro i hi
    exact info.2.2 ⟨i,hi⟩

def Complete : Prop :=
  ∀ xs : List Nat, Prefix25 (0 :: xs) → (0 :: xs) ∈ leaves

theorem take_prefix {ys : List Nat} (win : Window 25 ys) : Prefix25 (ys.take 24) := by
  obtain ⟨len, bound, pairs, due⟩ := win
  refine ⟨by rw [List.length_take, len]; decide,
    fun x hx => bound x (List.mem_of_mem_take hx), pairs.take, ?_⟩
  intro i hi
  rw [List.getElem_take]
  exact due _ _

theorem conditional (complete : Complete) : ¬ ExistsPacking 25 := by
  intro pack
  obtain ⟨xs, win⟩ := depth24.mp pack
  have mem : (0 :: xs).take 24 ∈ leaves := by
    have h := take_prefix win
    rw [List.take_succ_cons] at h ⊢
    exact complete _ h
  have size := win.1
  obtain ⟨x, hx⟩ := List.length_eq_one_iff.mp
    (show ((0 :: xs).drop 24).length = 1 by rw [List.length_drop, size])
  apply no_extension mem x
  rw [← hx, List.take_append_drop]
  exact win

end CyclicPacking.WindowSearch
