import Controls
import Bridge
import Leaves

/-! Paper · Formal verification and reproduction

These examples pin the original route's definitions and intermediate types. In the first
example, Iff.rfl means that unfolding the formal definitions recovers the literal
problem. The corresponding independent statement for the new route is
kernel/Literal.lean.
-/
open CyclicPacking
open CyclicPacking.WindowSearch
set_option autoImplicit false
set_option maxRecDepth 8192

/- The literal proposition makes no reference to the search or its masks. -/
def marks := [0,52,141,247,301,323,351,384,434,485,643,670,730,839,861,896,932,1048,1072,1154]
def literal (k : Nat) := ∃ B : List Nat, B.length = k ∧ (B.Nodup ∧ ∀ x ∈ B, x < 1180) ∧
   ∀ b ∈ B, ∀ d ∈ B, b ≠ d → ∀ x ∈ marks.map (fun c => (c+b)%1180), ∀ y ∈ marks.map (fun c => (c+d)%1180), x ≠ y
example (k : Nat) : literal k ↔ CyclicPacking.ExistsPacking k := Iff.rfl
example : C59 = [0,52,141,247,301,323,351,384,434,485,643,670,730,839,861,896,932,1048,1072,1154] := rfl
example : ExistsPacking 25 ↔ ∃ B, B.length = 25 ∧ Canonical 1180 B ∧ Packing 1180 C59 B := Iff.rfl
example : B24 = [0,13,34,44,264,274,295,308,329,339,559,569,
  590,603,624,634,854,864,885,898,919,929,1149,1159] := rfl
example : literal 24 := lower
example : C59.length = 20 ∧ B24.length = 24 ∧ Canonical 1180 C59 ∧ Canonical 1180 B24 ∧
    Packing 1180 C59 B24 ∧ Avoids 1180 C59 B24 ∧ Canonical 1180 (cells 1180 C59 B24) ∧
    (cells 1180 C59 B24).length = 480 := verified24

/- Translation preserves every shift, including all tied projections. -/
example (x : Nat) : raw x = 44*x % 1180 := rfl
example (x : Nat) : proj x = 11*x % 295 := rfl
example (x y : Nat) : Later x y ↔
    (raw x < raw y ∨ (raw x = raw y ∧ x < y)) ∧ ¬ Forbidden 1180 C59 (gap 1180 y x) := Iff.rfl
example (k : Nat) (path : List Nat) : Window k path ↔
    path.length = k ∧ (∀ x ∈ path, x < 1180) ∧ path.Pairwise Later ∧
    ∀ (i : Nat) (hi : i < path.length), k * raw path[i] ≤ 1180 * i := Iff.rfl
example : ∀ (ys : List Nat) (k : Nat), 0 < k → ys.length = k →
    (∀ x ∈ ys, x < 295) → ys.Pairwise (· ≤ ·) →
    ∃ a : Nat, a < k ∧ (∀ j : Nat, j < a → ys[j]! < ys[a]!) ∧
    (Rotation.shift ys a).Pairwise (· ≤ ·) ∧
    ∀ (i : Nat) (h : i < (Rotation.shift ys a).length), (Rotation.shift ys a)[i] ≤ 295 * i / k :=
  @Rotation.pivot
example : ∀ {B : List Nat} {k : Nat}, 0 < k → B.length = k →
    Canonical 1180 B → Packing 1180 C59 B →
    ∃ t ∈ B, ∃ xs : List Nat, (0 :: xs).Perm (B.map (fun x => gap 1180 x t)) ∧
      Window k (0 :: xs) := @normalize
example : ∀ {k : Nat} {xs : List Nat}, Window k xs → ExistsPacking k := @recover
example : ∀ k : Nat, 0 < k → (ExistsPacking k ↔ ∃ xs, Window k (0 :: xs)) := @reduction
example : ExistsPacking 25 ↔ ∃ xs, Window 25 (0 :: xs) := @depth24
example : ExistsPacking 24 ↔ ∃ xs, Window 24 (0 :: xs) := @depth23
example : ∃ xs, Window 24 (0 :: xs) := @positiveControl

/- All three prefixes use the size-25 bound even though they have 24 entries. -/
example (xs : List Nat) : Prefix25 xs ↔ xs.length = 24 ∧ (∀ x ∈ xs, x < 1180) ∧ xs.Pairwise Later ∧
    ∀ (i : Nat) (hi : i < xs.length), 25 * raw xs[i] ≤ 1180 * i := Iff.rfl
example : leaves.length = 3 ∧ leaves.Nodup := by decide +kernel
example : ∀ {xs : List Nat}, xs ∈ leaves → xs.head? = some 0 ∧ Prefix25 xs := @genuine
example : ∀ {xs : List Nat}, xs ∈ leaves →
    xs.length = 24 ∧ Canonical 1180 xs ∧ Packing 1180 C59 xs ∧
    ∀ x : Nat, x < 1180 → ∃ y ∈ xs, Forbidden 1180 C59 (gap 1180 x y) := @maximal
example : ∀ {xs : List Nat}, xs ∈ leaves → ∀ x, ¬ Window 25 (xs ++ [x]) := @no_extension
example : (∀ xs : List Nat, Prefix25 (0 :: xs) → (0 :: xs) ∈ leaves) → ¬ ExistsPacking 25 := @conditional

/- Soundness of the search with the Boolean exhaustion hypothesis exposed. -/
example : ∀ {fuel m : Nat} {f : Nat → Bool}, visit fuel m f = true →
    ∀ {d : Nat}, m.testBit d = true → f d = true := @visited
example : ∀ {n i m : Nat} {xs : List Nat}, xs.length = n → n+i ≤ 25 →
    (∀ x ∈ xs, x < 1180) → xs.Pairwise Later →
    (∀ (j : Nat) (hj : j < xs.length), 25 * raw xs[j] ≤ 1180 * (i+j)) →
    (∀ x ∈ xs, m.testBit x = true) → closed n i m = true → False := @walk
example : exhausted = closed 24 1 rows[0]! := rfl
example : exhausted = true → ∀ {xs : List Nat}, ¬ Window 25 (0 :: xs) := @obstruction
example : exhausted = true → ¬ ExistsPacking 25 := @upperIf
example : exhausted = true → ExistsPacking 24 ∧ ∀ k : Nat, ExistsPacking k → k ≤ 24 := @maximumIf
example : exhausted = true → literal 24 ∧ ∀ k : Nat, literal k → k ≤ 24 := maximumIf
