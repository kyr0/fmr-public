import Sidon

/-!
## §§2–3, “A sequence of cyclic difference sets” and “Disjointness under multiplication”

`Fin n` represents the n residues by integers from 0 through n−1. The
definitions `diff` and `scale` implement modular subtraction and scalar
multiplication. In (3)–(5) the modulus n is N(q) and q = Q p s = p^(3^s).

The destination is `action`, which supplies every law used by `Sidon.family`.
The proof of (7) works directly modulo N(q) and needs only p ≡ 2 modulo 3.
`Singer.lean` later specializes p and supplies the hypotheses about D.
-/
namespace Cyclic
set_option autoImplicit false

section Residues
variable {n : Nat}

-- Cover.onto needs an exhaustive enumeration without duplicates.
theorem roster (n : Nat) : (List.finRange n).Nodup := by
  apply List.pairwise_iff_getElem.mpr
  intro i j hi hj lt eq
  rw [List.getElem_finRange, List.getElem_finRange] at eq
  exact (Nat.ne_of_lt lt) (congrArg Fin.val eq)

theorem covered (x : Fin n) : x ∈ List.finRange n := by
  have h : x.val < (List.finRange n).length := by simp
  have t := List.getElem_mem h
  rw [List.getElem_finRange] at t
  exact t

theorem ac (x y : Fin n) : x+y=y+x := by
  apply Fin.ext
  rw [Fin.val_add, Fin.val_add, Nat.add_comm]

theorem aa (x y z : Fin n) : x+y+z=x+(y+z) := by
  apply Fin.ext
  simp only [Fin.val_add, Nat.mod_add_mod, Nat.add_mod_mod, Nat.add_assoc]

theorem addcases (x y : Fin n) :
    (x+y).val = if x.val + y.val < n then x.val+y.val else x.val+y.val-n := by
  rw [Fin.val_add]
  split
  · exact Nat.mod_eq_of_lt (by omega)
  · rw [Nat.mod_eq_sub_mod (by omega), Nat.mod_eq_of_lt (by omega)]

theorem cancel (z : Fin n) {x y : Fin n} (e : x+z=y+z) : x=y := by
  have h := congrArg Fin.val e
  rw [addcases, addcases] at h
  apply Fin.ext
  split at h <;> split at h <;> omega

/-- Canonical representative in [0,n) of x-y modulo n. -/
def diff (x y : Fin n) : Fin n :=
  ⟨if x.val < y.val then x.val + n - y.val else x.val - y.val, by split <;> omega⟩

theorem recover (x y : Fin n) : diff x y + y = x := by
  apply Fin.ext
  rw [addcases]
  simp only [diff]
  split <;> split <;> omega

theorem deq (x y z : Fin n) : diff x y = z ↔ x = z+y := by
  constructor
  · intro h
    rw [← h, recover]
  · intro h
    apply cancel y
    rw [recover, h]

theorem chain (x y z : Fin n) : diff x y + diff y z = diff x z := by
  apply cancel z
  rw [aa, recover, recover, recover]

-- Regrouping (a − b) − (c − d) proves that x ↦ x − pⁱx preserves
-- differences once linearity of the action of pⁱ is known.
theorem exchange (a b c d : Fin n) :
    diff (diff a b) (diff c d) = diff (diff a c) (diff b d) := by
  rw [deq]
  apply cancel (diff b d)
  rw [aa, ac (diff c d), ← aa, recover, chain, chain]

def scale (a : Nat) (x : Fin n) : Fin n :=
  ⟨(a*x.val)%n, Nat.mod_lt _ (Nat.zero_lt_of_lt x.isLt)⟩

theorem compose (a b : Nat) (x : Fin n) :
    scale (a*b) x = scale a (scale b x) := by
  apply Fin.ext
  simp only [scale, Nat.mul_mod_mod, Nat.mul_assoc]

theorem distribute (a b : Nat) (x : Fin n) :
    scale (a+b) x = scale a x + scale b x := by
  apply Fin.ext
  simp only [scale, Fin.val_add, Nat.mod_add_mod, Nat.add_mod_mod, Nat.add_mul]

theorem linear (a : Nat) (x y : Fin n) :
    scale a (diff x y) = diff (scale a x) (scale a y) := by
  symm
  rw [deq]
  have add (u v : Fin n) : scale a (u+v) = scale a u + scale a v := by
    apply Fin.ext
    simp only [scale, Fin.val_add, Nat.mul_mod_mod, Nat.mod_add_mod, Nat.add_mod_mod, Nat.mul_add]
  rw [← add, recover]

theorem ident (x : Fin n) : scale 1 x = x := by
  apply Fin.ext
  simp only [scale, Nat.one_mul, Nat.mod_eq_of_lt x.isLt]

variable [NeZero n]

theorem annihilate (x : Fin n) : scale n x = 0 := by
  apply Fin.ext
  simp only [scale, Nat.mul_mod_right, Fin.val_zero]

theorem zero (n : Nat) [NeZero n] (a : Nat) : scale a (0 : Fin n) = 0 := by
  apply Fin.ext
  simp only [scale, Fin.val_zero, Nat.mul_zero, Nat.zero_mod]

theorem unit (x : Fin n) : 0 + x = x := by
  apply Fin.ext
  simp only [Fin.val_add, Fin.val_zero, Nat.zero_add, Nat.mod_eq_of_lt x.isLt]

theorem test (x y : Fin n) : diff x y = 0 ↔ x=y := by rw [deq, unit]

end Residues
abbrev N (q : Nat) := q*q + q + 1
abbrev Q (p s : Nat) := p^(3^s)
abbrev C (p s : Nat) := Fin (N (Q p s))

-- Equation (3) gives q³ − 1 = (q − 1)N(q). Rearrange without subtraction
-- in Nat and let both sides act on x. This gives period 3e below.
theorem cube (q : Nat) (x : Fin (N q)) : scale (q^3) x = x := by
  have idx : q^3 + N q = N q*q + 1 := by
    unfold N
    simp only [Nat.add_mul, Nat.one_mul, Nat.pow_succ, Nat.pow_zero]
    omega
  have e := congrArg (fun n => scale n x) idx
  change scale (q^3 + N q) x = scale (N q * q + 1) x at e
  rw [distribute, distribute (N q*q) 1, compose (N q) q, annihilate, annihilate,
      ac (scale (q^3) x), unit, ident, unit] at e
  exact e

theorem period (p s : Nat) (x : C p s) : scale (p^(3^s*3)) x = x := by
  rw [Nat.pow_mul]
  exact cube (Q p s) x

theorem cube_residue {q : Nat} (h : q%3=2) : q^3%3=2 := by
  rw [Nat.pow_succ, Nat.mul_mod, Nat.pow_succ, Nat.mul_mod (q^1) q 3, Nat.pow_one, h]

theorem residue {p : Nat} (h : p%3=2) (s : Nat) : Q p s % 3 = 2 := by
  induction s with
  | zero => simpa [Q]
  | succ s ih =>
    unfold Q
    rw [Nat.pow_succ, Nat.pow_mul]
    exact cube_residue ih

theorem N_residue {q : Nat} (h : q%3=2) : N q % 3 = 1 := by
  unfold N
  rw [Nat.add_mod, Nat.add_mod (q*q) q 3, Nat.mul_mod q q 3, h]

-- A period e would give qx = x. Then 0 = N(q)x = q²x + qx + x = 3x.
-- Since N(q) = 3k+1, the same N(q)x equals k(3x) + x = x.
-- This rules out the shorter periods detected by Orbit.collapse.
theorem third {q : Nat} (h : q%3=2) (x : Fin (N q)) (fixed : scale q x = x) : x=0 := by
  have killed : scale 3 x = 0 := by
    have e := annihilate x
    change scale (q*q+q+1) x = 0 at e
    rw [distribute, distribute, compose, fixed, fixed, ident] at e
    rw [show 3 = 1+1+1 by rfl, distribute, distribute, ident]
    exact e
  have e := annihilate x
  have rem := N_residue h
  have idx : N q = (N q/3)*3+1 := by omega
  have congr := congrArg (fun n => scale n x) idx
  change scale (N q) x = scale ((N q/3)*3+1) x at congr
  rw [e, distribute, compose, killed, zero, ident, unit] at congr
  exact congr.symm

/-- p^i acting by ordinary multiplication on residues.
    The integer p need not be prime. -/
def action (p s : Nat) (hp : p%3=2) : Sidon.Action (C p s) s where
  elems := List.finRange _
  nd := roster _
  all := covered
  zero := 0
  sub := diff
  eq := test
  exchange := exchange
  f i := scale (p^i)
  first := by intro x; rw [Nat.pow_zero, ident]
  step := by intro i j x; rw [Nat.pow_add, compose]
  linear i := linear (p^i)
  period := period p s
  third := third (residue hp s)

-- Equation (8). Given perfect differences, omission of zero and stability,
-- the images have perfect differences and are pairwise disjoint.
theorem cyclic (p s : Nat) (hp : p%3=2) (D : C p s → Prop)
    (base : Sidon.Perfect (action p s hp) D)
    (avoid : ¬ D 0) (stable : ∀ x, D x → D (scale p x))
    (r : Nat) (bound : r < 3^s*3) :
    (∀ i : Fin r, Sidon.Perfect (action p s hp) (Sidon.Copy (action p s hp) D (i.val+1))) ∧
    (∀ i j : Fin r, i ≠ j → ∀ z, Sidon.Copy (action p s hp) D (i.val+1) z →
      Sidon.Copy (action p s hp) D (j.val+1) z → False) := by
  have st : ∀ x, D x → D ((action p s hp).f 1 x) := by
    change ∀ x, D x → D (scale (p^1) x)
    rw [Nat.pow_one]
    exact stable
  exact Sidon.family (action p s hp) D base avoid st r bound


theorem grows {a : Nat} (h : 2 ≤ a) (n : Nat) : n+1 ≤ a^n := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [Nat.pow_succ]
    have big := Nat.mul_le_mul_right (a^n) h
    rw [Nat.mul_comm a] at big
    omega

/-- Here s may depend on b. For the fixed s and varying j needed in §6,
    use Singer.large and Singer.fixed_ratio instead. -/
theorem unbounded {p : Nat} (h : 2 ≤ p) (r b : Nat) :
    ∃ s, r < 3^s*3 ∧ b < Q p s := by
  refine ⟨r+b, ?_⟩
  have x := grows (a:=3) (by decide) (r+b)
  have y := grows h (3^(r+b))
  unfold Q
  omega

end Cyclic
