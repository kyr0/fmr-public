import Cyclic

/-!
## The geometric specialization of Theorem 2, §§2–3, “A sequence of cyclic difference sets” and “Disjointness under multiplication”

Start at `build`. Its premise `BaseSinger s j` supplies the algebraic identities
used here and the size and perfect differences of the base trace set D.
The paper obtains those facts from a finite field and intersecting kernels.
Lean does not construct the field or prove the base difference-set theorem.

Lean derives that 0 is absent and pD ⊆ D. With these facts, `Cyclic.cyclic`
proves disjointness and perfect differences. The conclusion `Family` adds
the image sizes and bijectivity of each multiplier on all residues.
-/
namespace Singer
set_option autoImplicit false
open Cyclic

section Field
variable {K : Type} [Mul K] [Add K] [OfNat K 0] [OfNat K 1]

/-- Exactly the elementary identities we use in the extension field. -/
class Laws (K : Type) [Mul K] [Add K] [OfNat K 0] [OfNat K 1] : Prop where
  assoc (x y z : K) : x * y * z = x * (y * z)
  comm (x y : K) : x * y = y * x
  oneMul (x : K) : 1 * x = x
  zeroMul (x : K) : 0 * x = 0
  dist (x y z : K) : (x + y) * z = x * z + y * z
  oneNe : (1 : K) ≠ 0
  unit (x : K) : x ≠ 0 → ∃ y, x * y = 1

/-- Natural powers and the three-term Frobenius sum. -/
def power (x : K) : Nat → K
| 0 => 1
| n+1 => power x n * x

def trace3 (q : Nat) (x : K) := x + power x q + power x (q*q)

omit [Add K] [OfNat K 0] in
theorem pZero (x : K) : power x 0 = 1 := rfl
omit [Add K] [OfNat K 0] in
theorem pSucc (x : K) (m : Nat) : power x (m+1) = power x m * x := rfl

variable [Laws K]
open Laws

theorem mulOne (x : K) : x * 1 = x := by rw [comm, oneMul]

theorem times_ne {x y : K} (hx : x ≠ 0) (hy : y ≠ 0) : x*y ≠ 0 := by
  obtain ⟨z,hz⟩ := unit y hy
  intro h
  have eq := congrArg (fun t : K => t*z) h
  exact hx (by simpa only [assoc, hz, mulOne, zeroMul] using eq)

theorem drop_factor {x y : K} (hy : y ≠ 0) : x*y = 0 ↔ x = 0 := by
  constructor
  · intro h
    exact Classical.byContradiction (fun nx => times_ne nx hy h)
  · intro h
    rw [h, zeroMul]

theorem pOne (x : K) : power x 1 = x := by rw [power, power, oneMul]

theorem pNonzero {x : K} (hx : x ≠ 0) (i : Nat) : power x i ≠ 0 := by
  induction i with
  | zero => exact oneNe
  | succ i ih => exact times_ne ih hx

theorem pAdd (x : K) (m n : Nat) : power x (m+n) = power x m * power x n := by
  induction n with
  | zero => rw [Nat.add_zero, pZero, mulOne]
  | succ n ih => rw [Nat.add_succ, power, ih, pSucc x n, assoc]

theorem pMul (x : K) (m n : Nat) : power x (m*n) = power (power x m) n := by
  induction n with
  | zero => rw [Nat.mul_zero, power, power]
  | succ n ih => rw [Nat.mul_succ, pAdd, ih, pSucc (power x m) n]

theorem pSwap (x : K) (m n : Nat) :
    power (power x m) n = power (power x n) m := by
  rw [← pMul, Nat.mul_comm, pMul]

theorem pProd (x y : K) (m : Nat) :
    power (x*y) m = power x m * power y m := by
  induction m with
  | zero => rw [power, power, power, oneMul]
  | succ m ih =>
    rw [power, ih, pSucc x m, pSucc y m]
    rw [assoc, ← assoc (power y m) x y, comm (power y m) x, assoc, assoc]

-- Equation (6). A scalar fixed by q-th powering factors out of all
-- three trace terms. Here s is a field element local to this lemma.
theorem trace_scale {q : Nat} {s : K} (hs : power s q = s) (x : K) :
    trace3 q (x*s) = trace3 q x * s := by
  have hs2 : power s (q*q) = s := by rw [pMul, hs, hs]
  unfold trace3
  rw [pProd, pProd, hs, hs2, dist, dist]
theorem one_pow (n : Nat) : power (1 : K) n = 1 := by
  induction n with
  | zero => rfl
  | succ n ih => rw [pSucc, ih, oneMul]

-- Advancing an exponent by N(q) multiplies the representative by w^N(q).
-- From w^(q³) = w and qN(q)+1 = N(q)+q³, cancel w to see this factor
-- is fixed by q-th powering.
theorem small_field_factor {q : Nat} {w : K} (hw : w ≠ 0)
    (fermat : power w (q^3) = w) : power (power w (N q)) q = power w (N q) := by
  have idx : N q * q + 1 = N q + q^3 := by
    unfold Cyclic.N
    simp only [Nat.add_mul, Nat.one_mul, Nat.pow_succ, Nat.pow_zero]
    omega
  have eq := congrArg (power w) idx
  rw [pAdd, pOne, pMul, pAdd w (N q) (q^3), fermat] at eq
  obtain ⟨z,hz⟩ := unit w hw
  simpa only [assoc, hz, mulOne] using congrArg (fun y : K => y*z) eq

/-- The projective trace-zero set. -/
def D (q : Nat) (w : K) (a : Fin (N q)) : Prop :=
  trace3 q (power w a.val) = 0

/-- Reduction modulo N changes the representative by a nonzero base-field factor. -/
theorem reduce_exp {q : Nat} {w : K} (hw : w ≠ 0) (fixed : power w (q^3) = w)
    (n : Nat) : trace3 q (power w n) = 0 ↔ trace3 q (power w (n % N q)) = 0 := by
  -- Write n = (n mod N) + N⌊n/N⌋. The quotient contributes a nonzero
  -- factor t, so the trace vanishes exactly when it vanishes at the remainder.
  let t := power (power w (N q)) (n / N q)
  have st : power t q = t := by unfold t; rw [pSwap, small_field_factor hw fixed]
  have ne : t ≠ 0 := pNonzero (pNonzero hw _) _
  have e : power w n = power w (n % N q) * t := by
    unfold t
    rw [← pMul, ← pAdd, Nat.mod_add_div]
  rw [e, trace_scale st, drop_factor ne]

-- §3. Unwrap the residue 5x, commute the powers in (6), and use
-- additivity of fifth powers. Iteration in stable gives p = 5^(2j+1).
theorem frobenius_stable {q : Nat} {w : K} (hw : w ≠ 0) (fixed : power w (q^3) = w)
    (fr : ∀ a b : K, power (a+b) 5 = power a 5 + power b 5)
    (x : Fin (N q)) (h : D q w x) : D q w (scale 5 x) := by
  change trace3 q (power w ((5 * x.val) % N q)) = 0
  rw [← reduce_exp hw fixed, Nat.mul_comm, pMul]
  unfold trace3
  rw [pSwap _ 5 q, pSwap _ 5 (q*q), ← fr, ← fr]
  change power (trace3 q (power w x.val)) 5 = 0
  rw [h, pSucc (0 : K) 4, comm, zeroMul]

theorem stable {q : Nat} {w : K} (hw : w ≠ 0) (fixed : power w (q^3) = w)
    (fr : ∀ a b : K, power (a+b) 5 = power a 5 + power b 5)
    (x : Fin (N q)) (h : D q w x) (m : Nat) : D q w (scale (5^m) x) := by
  induction m with
  | zero => rwa [Nat.pow_zero, ident]
  | succ m ih =>
    rw [Nat.pow_succ, Nat.mul_comm, compose]
    exact frobenius_stable hw fixed fr _ ih

-- Exponent zero represents the field element 1, with trace 3.
theorem avoids {q : Nat} {w : K} (char : (1:K)+1+1 ≠ 0) : ¬ D q w 0 := by
  intro h
  change trace3 q (power w 0) = 0 at h
  unfold trace3 at h
  rw [pZero, one_pow, one_pow] at h
  exact char h
end Field

/-- For fixed s the multiplier base varies with j. -/
def p (j : Nat) := 5^(2*j+1)
def order (s j : Nat) := Q (p j) s
def ratio (s : Nat) := 5^(2*3^s)

theorem residue_p (j : Nat) : p j % 3 = 2 := by
  induction j with
  | zero => decide
  | succ j ih =>
    unfold p at *
    rw [show 2*j.succ+1 = (2*j+1)+2 by omega, Nat.pow_add, Nat.mul_mod, ih]

theorem exponent (s j : Nat) : order s j = 5^(3^s*(2*j+1)) := by
  unfold order Q p
  rw [← Nat.pow_mul, Nat.mul_comm]

-- Equation (5), used by Bounds.bracket in §6. Raising j by one adds 2e
-- to the exponent of 5, so the ratio depends only on the chosen s.
theorem fixed_ratio (s j : Nat) : order s (j+1) = order s j * ratio s := by
  unfold order ratio Q p
  rw [← Nat.pow_mul, ← Nat.pow_mul, ← Nat.pow_add, ← Nat.add_mul,
    show 2*(j+1)+1 = (2*j+1)+2 by omega]

theorem large (s j : Nat) : j < order s j := by
  have x := grows (a:=5) (by decide) (2*j+1)
  have z : p j ≤ order s j := by
    obtain ⟨k, hk⟩ := Nat.exists_eq_add_of_le (show 1 ≤ 3^s from Nat.pow_pos (by decide))
    unfold order Q
    rw [hk, Nat.pow_add, Nat.pow_one]
    exact Nat.le_mul_of_pos_right _ (Nat.pow_pos (by unfold p; omega))
  unfold p at z
  omega

abbrev M (s j : Nat) := action (p j) s (residue_p j)
abbrev V (s j : Nat) := C (p j) s

-- Size k d exhibits an injective enumeration of exactly the marks of d.
-- To count an image, compose this enumeration with its multiplier.
def Size {n : Nat} (k : Nat) (d : Fin n → Prop) : Prop :=
  ∃ e : Fin k → Fin n, (∀ a b, e a = e b → a = b) ∧ (∀ x, d x ↔ ∃ a, e a = x)

def DifferenceSet (s j : Nat) (d : V s j → Prop) : Prop :=
  Size (order s j + 1) d ∧ Sidon.Perfect (M s j) d

theorem sizes {s j k i : Nat} {d : V s j → Prop} (h : Size k d) (v : Sidon.Valid s i) :
    Size k (Sidon.Copy (M s j) d i) := by
  obtain ⟨e,inj,onto⟩ := h
  refine ⟨fun a => Sidon.Scale (M s j) i (e a), ?_, ?_⟩
  · intro a b eq
    exact inj _ _ (Sidon.injective (M s j) v _ _ eq)
  · intro z
    constructor
    · rintro ⟨x,hx,rfl⟩
      obtain ⟨a,rfl⟩ := (onto _).mp hx
      exact ⟨a,rfl⟩
    · rintro ⟨a,rfl⟩
      exact ⟨e a,(onto _).mpr ⟨a,rfl⟩,rfl⟩

/-- The i-th image uses x ↦ x − p^(i+1) x, with zero-based indices. -/
def image {s j r : Nat} (d : V s j → Prop) (i : Fin r) :=
  Sidon.Copy (M s j) d (i.val+1)

def Family (s j r : Nat) (d : V s j → Prop) : Prop :=
  (∀ i : Fin r, DifferenceSet s j (image d i)) ∧
  (∀ i : Fin r, ∀ z, ∃ x, Sidon.Scale (M s j) (i.val+1) x = z ∧
    ∀ y, Sidon.Scale (M s j) (i.val+1) y = z → y = x) ∧
  (∀ i k : Fin r, i ≠ k → ∀ z, image d i z → image d k z → False)

/-- The finite-field model and the base Singer theorem are hypotheses. -/
def BaseSinger (s j : Nat) : Prop :=
  ∃ (K : Type) (_ : Mul K) (_ : Add K) (_ : OfNat K 0) (_ : OfNat K 1)
    (_ : Laws K) (w : K), w ≠ 0 ∧ power w ((order s j)^3) = w ∧ (1:K)+1+1 ≠ 0 ∧
    (∀ a b : K, power (a+b) 5 = power a 5 + power b 5) ∧
    DifferenceSet s j (D (order s j) w)

theorem build {s j : Nat} (base : BaseSinger s j) (r : Nat) (bound : r < 3^s*3) :
    ∃ d, DifferenceSet s j d ∧ Family s j r d := by
  -- db.1 records cardinality, db.2 the unique ordered differences.
  obtain ⟨K,m,a,z,o,l,w,hw,hf,hc,fr,db⟩ := base
  let d : V s j → Prop := D (order s j) w
  have st : ∀ x, d x → d (scale (p j) x) := fun x h => stable hw hf fr x h (2*j+1)
  obtain ⟨good, disjoint⟩ := cyclic (p j) s (residue_p j) d db.2 (avoids hc) st r bound
  refine ⟨d, db, ?_, ?_, disjoint⟩
  · intro i
    exact ⟨sizes db.1 (by unfold Sidon.Valid; omega), good i⟩
  · intro i z
    -- For each target z, finite injectivity supplies existence via
    -- Cover.onto as well as uniqueness of the inverse image.
    have v : Sidon.Valid s (i.val+1) := by unfold Sidon.Valid; omega
    have inj := Sidon.injective (M s j) v
    obtain ⟨x,hx⟩ := Cover.onto (M s j).elems (M s j).nd (M s j).all _ inj z
    exact ⟨x,hx,fun y hy => inj y x (hy.trans hx.symm)⟩

-- The order of quantifiers matters. Choose s once from r. For each
-- threshold b, take j = b and use large to exceed b at that same s.
theorem unbounded_packing (base : ∀ s j, BaseSinger s j) (r : Nat) :
    ∃ s, 1 ≤ s ∧ r < 3^s*3 ∧ ∀ b, ∃ j, b < order s j ∧
      ∃ d, DifferenceSet s j d ∧ Family s j r d := by
  have g := grows (a:=3) (by decide) (r+1)
  refine ⟨r+1, by omega, by omega, fun b => ⟨b, large _ _, build (base _ _) r ?_⟩⟩
  omega

end Singer
