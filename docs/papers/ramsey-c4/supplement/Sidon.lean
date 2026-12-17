import Cover
import Orbit

/-!
## §3, “Disjointness under multiplication”, equations (7) and (8)

In the application `A` is the group of labels modulo N(q), `M.f i x`
is pⁱx, and `Scale M i x` is the product mᵢx = x − pⁱx.
`Cyclic.action` supplies the arithmetic laws. This file separates two
questions. Does each image still represent every nonzero difference once?
Can two images contain the same mark? Only the second argument uses the
omission of zero and stability of D under multiplication by p.
-/
namespace Sidon
set_option autoImplicit false

/-- Finite difference calculus. Intended instance is subtraction on a finite cyclic group.
    f n is the nth iterate of a group endomorphism. -/
structure Action (A : Type) (s : Nat) where
  elems : List A
  nd : elems.Nodup
  all : ∀ a, a ∈ elems
  zero : A
  sub : A → A → A
  eq : ∀ x y, sub x y = zero ↔ x = y
  exchange : ∀ a b c d, sub (sub a b) (sub c d) = sub (sub a c) (sub b d)
  f : Nat → A → A
  first : ∀ x, f 0 x = x
  step : ∀ i j x, f (i+j) x = f i (f j x)
  linear : ∀ n x y, f n (sub x y) = sub (f n x) (f n y)
  period : ∀ x, f (3^s*3) x = x
  /-- In the cyclic application q^2+q+1 is prime to q-1. -/
  third : ∀ x, f (3^s) x = x → x = zero

variable {A : Type} {s : Nat} (M : Action A s)
-- D x means x is a mark. The last quantifier identifies both entries of
-- every competing ordered pair. Singer.DifferenceSet also records the size.
def Perfect (D : A → Prop) : Prop :=
  ∀ z, z ≠ M.zero → ∃ x y, D x ∧ D y ∧ M.sub x y = z ∧
    ∀ a b, D a → D b → M.sub a b = z → a=x ∧ b=y
def Scale (i : Nat) (x : A) := M.sub x (M.f i x)
def Copy (D : A → Prop) (i : Nat) (z : A) := ∃ x, D x ∧ Scale M i x = z
def Valid (s i : Nat) := 0 < i ∧ i < 3^s*3

-- A fixed point at exponent 0 < i < 3e is fixed at e by Orbit.collapse.
-- The "third" field of Action excludes all such points except zero.
theorem no_short (x : A) {i : Nat} (hi : Valid s i) (h : M.f i x = x) : x = M.zero := by
  apply M.third
  refine Orbit.collapse s (fun n => M.f n x = x) (M.first x) ?_ ?_ (M.period x) i hi.1 hi.2 h
  · intro a b ha hb
    change M.f b x = x at hb
    rw [M.step, hb]; exact ha
  · intro a b hab ha
    change M.f (a+b) x = x at hab
    change M.f a x = x at ha
    rw [Nat.add_comm, M.step, ha] at hab; exact hab

-- If pⁱx = pʲx, advance both sides by 3e minus the smaller exponent.
-- One side becomes x and the other gives the forbidden period |i − j|.
theorem distinct {i j : Nat} (hi : Valid s i) (hj : Valid s j) (ne : i ≠ j)
    (x : A) (h : M.f i x = M.f j x) : x = M.zero := by
  unfold Valid at hi hj
  rcases Nat.lt_or_gt_of_ne ne with a|a
  · apply no_short M x (i:=j-i) (by unfold Valid; omega)
    have t := congrArg (M.f (3^s*3-i)) h
    rw [← M.step, ← M.step, Nat.sub_add_cancel (by omega), M.period,
      show 3^s*3-i+j = (j-i) + (3^s*3) by omega, M.step, M.period] at t
    exact t.symm
  · apply no_short M x (i:=i-j) (by unfold Valid; omega)
    have t := congrArg (M.f (3^s*3-j)) h
    rw [← M.step, ← M.step, Nat.sub_add_cancel (by omega), M.period,
      show 3^s*3-j+i = (i-j) + (3^s*3) by omega, M.step, M.period] at t
    exact t

theorem nonzero {i : Nat} (hi : Valid s i) (x : A) (ne : x ≠ M.zero) :
    Scale M i x ≠ M.zero :=
  fun h => ne (no_short M x hi ((M.eq _ _).mp h).symm)

theorem respects (i : Nat) (x y : A) :
    M.sub (Scale M i x) (Scale M i y) = Scale M i (M.sub x y) := by
  unfold Scale
  rw [M.exchange,M.linear]

-- A collision of mᵢ on x and y would make x − y a fixed point of pⁱ.
theorem injective {i : Nat} (hi : Valid s i) (x y : A)
    (h : Scale M i x = Scale M i y) : x = y := by
  have t := (M.eq _ _).mpr h
  rw [respects] at t
  exact (M.eq _ _).mp (no_short M _ hi ((M.eq _ _).mp t).symm)

variable (D : A → Prop) (perfect : Perfect M D)
include perfect
-- Pull z back to w under the bijection mᵢ. Push the unique pair for w
-- forward and use injectivity on differences to exclude a second pair.
theorem transport [DecidableEq A] {i : Nat} (hi : Valid s i) :
    Perfect M (Copy M D i) := by
  intro z nz
  obtain ⟨w, hw⟩ := Cover.onto M.elems M.nd M.all (Scale M i) (injective M hi) z
  have nw : w ≠ M.zero := by
    intro w0
    apply nz
    rw [← hw,w0,←(M.eq M.zero M.zero).mpr rfl,←respects]
    rw [(M.eq M.zero M.zero).mpr rfl]; exact (M.eq _ _).mpr rfl
  obtain ⟨x,y,hx,hy,e,uniq⟩ := perfect w nw
  refine ⟨_,_,⟨x,hx,rfl⟩,⟨y,hy,rfl⟩,by rw [respects,e,hw],?_⟩
  rintro _ _ ⟨a,ha,rfl⟩ ⟨b,hb,rfl⟩ eq
  rw [respects, ← hw] at eq
  obtain ⟨rfl,rfl⟩ := uniq a b ha hb (injective M hi _ _ eq)
  exact ⟨rfl,rfl⟩

theorem disjoint (avoid : ¬ D M.zero) (stable : ∀ x, D x → D (M.f 1 x))
    {i j : Nat} (hi : Valid s i) (hj : Valid s j) (ne : i ≠ j)
    (z : A) (hz : Copy M D i z) (hz' : Copy M D j z) : False := by
  -- Equation (8) needs both entries of each ordered pair to lie in D.
  have inv : ∀ n x, D x → D (M.f n x) := by
    intro n x dx
    induction n with
    | zero => rwa [M.first]
    | succ k ih => rw [Nat.add_comm, M.step]; exact stable _ ih
  obtain ⟨x,hx,tx⟩ := hz
  obtain ⟨y,hy,ty⟩ := hz'
  -- z = mᵢx is nonzero. Apply uniqueness twice to this same z, obtaining
  -- (x, pⁱx) = (a,b) = (y, pʲy), then use distinct on the common x.
  have nx : x ≠ M.zero := by rintro rfl; exact avoid hx
  obtain ⟨a,b,_,_,_,uniq⟩ := perfect z (tx ▸ nonzero M hi x nx)
  obtain ⟨e,f⟩ := uniq _ _ hx (inv i x hx) tx
  obtain ⟨g,k⟩ := uniq _ _ hy (inv j y hy) ty
  have xy := e.trans g.symm
  have same : M.f i x = M.f j x := f.trans (k.symm.trans (congrArg (M.f j) xy.symm))
  exact nx (distinct M hi hj ne x same)

-- Lean indexes colors from 0. Adding one recovers the paper's 1,…,r,
-- avoiding the zero multiplier at exponent 0.
theorem family [DecidableEq A] (avoid : ¬ D M.zero) (stable : ∀ x, D x → D (M.f 1 x))
    (r : Nat) (bound : r < 3^s*3) :
    (∀ i : Fin r, Perfect M (Copy M D (i.val+1))) ∧
    (∀ i j : Fin r, i ≠ j → ∀ z, Copy M D (i.val+1) z → Copy M D (j.val+1) z → False) := by
  constructor
  · intro i; exact transport M D perfect (by unfold Valid; omega)
  · intro i j ne
    exact disjoint M D perfect avoid stable (by unfold Valid; omega) (by unfold Valid; omega)
      (by intro h; exact ne (Fin.ext (by omega)))

end Sidon
