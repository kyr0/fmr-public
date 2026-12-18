import Init

/-! Paper · The Singer construction

The concrete presentation uses triples of residues in the basis 1, θ, θ².
Multiplication reduces θ³ to θ + 8. We prove the field laws for these
operations directly. In particular, existence of inverses follows from the
projective enumeration and does not assume irreducibility.

Two descriptions of the trace are proved equal for every triple. The
recurrence computes the exponent list. Read `trace_zero_iff` for its meaning
in terms of powers, `projective_period` for the modulus, and `zeros_literal`
for the list passed to the difference and quotient proofs.
-/

namespace Trace59
set_option autoImplicit false
set_option maxRecDepth 8192
set_option maxHeartbeats 600000

abbrev F := Fin 59
structure E where
  a : F
  b : F
  c : F
deriving DecidableEq

theorem fAssoc (x y z : F) : x+y+z = x+(y+z) := by
  apply Fin.ext
  simp only [Fin.val_add, Nat.mod_add_mod, Nat.add_mod_mod, Nat.add_assoc]

theorem fComm (x y : F) : x+y = y+x := by
  apply Fin.ext
  simp only [Fin.val_add, Nat.add_comm]

local instance : Std.Associative (α := F) (· + ·) := ⟨fAssoc⟩
local instance : Std.Commutative (α := F) (· + ·) := ⟨fComm⟩

theorem distrib (x y z : F) : x * (y+z) = x*y + x*z := by
  apply Fin.ext
  simp only [Fin.val_add, Fin.val_mul, Nat.mul_mod_mod, Nat.mod_add_mod,
    Nat.add_mod_mod, Nat.left_distrib]

theorem distrib_right (x y z : F) : (x+y)*z = x*z + y*z := by
  rw [Fin.mul_comm, distrib, Fin.mul_comm z, Fin.mul_comm z]

def fpow (x : F) : Nat → F
  | 0 => 1
  | n+1 => fpow x n * x

theorem baseUnits : ∀ a : F, a = 0 ∨ fpow a 57 * a = 1 := by decide +kernel

theorem fpow_fermat (x : F) : fpow x 59 = x := by
  rcases baseUnits x with h | h
  · subst x; decide +kernel
  · change fpow x 57 * x * x = x
    rw [h,Fin.one_mul]

theorem baseInverse (a : F) (h : a ≠ 0) : ∃ b : F, b*a = 1 := by
  exact ⟨fpow a 57,(baseUnits a).resolve_left h⟩

theorem fCancel {k a b : F} (h : k ≠ 0) (e : k*a = k*b) : a = b := by
  obtain ⟨j,hj⟩ := baseInverse k h
  have t := congrArg (j * ·) e
  simpa only [← Fin.mul_assoc, hj, Fin.one_mul] using t

def add (x y : E) : E := ⟨x.a+y.a, x.b+y.b, x.c+y.c⟩
def scale (k : F) (x : E) : E := ⟨k*x.a, k*x.b, k*x.c⟩

/-- θ(a + bθ + cθ²) has coefficients (8c, a+c, b). -/
def step (x : E) : E := ⟨8*x.c, x.a+x.c, x.b⟩
def zero : E := ⟨0,0,0⟩
def one : E := ⟨1,0,0⟩
def theta : E := ⟨0,1,0⟩

/-- Evaluation of the first factor on the second via the linear map θ·. -/
def mul (x y : E) : E :=
  add (scale x.a y) (add (scale x.b (step y)) (scale x.c (step (step y))))

theorem add_comm (x y : E) : add x y = add y x := by simp [add,fComm]
theorem add_assoc (x y z : E) : add (add x y) z = add x (add y z) := by simp [add,fAssoc]
theorem add_zero (x : E) : add x zero = x := by simp [add, zero]
theorem add_inverse (x : E) : add x (scale 58 x) = zero := by
  have m : ∀ k : F, k + 58*k = 0 := by decide +kernel
  simp [add, scale, zero, m]

theorem scale_add (k : F) (x y : E) : scale k (add x y) = add (scale k x) (scale k y) := by
  simp [scale, add, distrib]

theorem scale_scale (k l : F) (x : E) : scale k (scale l x) = scale (k*l) x := by
  simp [scale, Fin.mul_assoc]

theorem scale_one (x : E) : scale 1 x = x := by simp [scale, Fin.one_mul]
theorem scale_zero (x : E) : scale 0 x = zero := by simp [scale, zero, Fin.zero_mul]

theorem step_scale (k : F) (x : E) : step (scale k x) = scale k (step x) := by
  simp only [step, scale, E.mk.injEq, distrib]
  exact ⟨by ac_rfl, trivial, trivial⟩

theorem step_add (x y : E) : step (add x y) = add (step x) (step y) := by
  simp only [step, add, E.mk.injEq, distrib]
  exact ⟨trivial, by ac_rfl, trivial⟩

theorem mul_comm (x y : E) : mul x y = mul y x := by
  simp only [mul, add, scale, step, E.mk.injEq, distrib, distrib_right]
  exact ⟨by ac_rfl, by ac_rfl, by ac_rfl⟩

theorem mul_one (x : E) : mul x one = x := by
  rw [mul_comm]
  simp [mul, one, scale_one, scale_zero, add_zero]

theorem mul_theta (x : E) : mul theta x = step x := by
  simp [mul, theta, scale_one, scale_zero, add_zero, add_comm zero]

theorem mul_step (x y : E) : mul x (step y) = step (mul x y) := by
  simp only [mul,step_add,step_scale]

theorem mul_scale (x y : E) (k : F) : mul x (scale k y) = scale k (mul x y) := by
  simp only [mul,step_scale,scale_add,scale_scale]
  rw [Fin.mul_comm k, Fin.mul_comm k, Fin.mul_comm k]

theorem mul_add (x y z : E) : mul x (add y z) = add (mul x y) (mul x z) := by
  rw [mul_comm, mul_comm x y, mul_comm x z]
  simp only [mul,add,scale,distrib_right,E.mk.injEq]
  exact ⟨by ac_rfl, by ac_rfl, by ac_rfl⟩

theorem mul_assoc (x y z : E) : mul (mul x y) z = mul x (mul y z) := by
  rw [mul_comm _ z,mul_comm y z]
  conv => lhs; arg 2; unfold mul
  conv => rhs; unfold mul
  simp only [mul_add,mul_scale,mul_step]
  rfl

theorem noRoot : ∀ a : F, a*a*a ≠ a + 8 := by decide +kernel

theorem cubic : mul theta (mul theta theta) = add theta (scale 8 one) := by decide +kernel

theorem one_ne_zero : one ≠ zero := by decide +kernel

theorem coordinates (a b c : F) :
    add (scale a one) (add (scale b theta) (scale c (mul theta theta))) = ⟨a,b,c⟩ := by
  change add _ (add _ (scale c ⟨0,0,1⟩)) = _
  simp [add,scale,one,theta,Fin.mul_one,Fin.mul_zero]

/-- The diagonal sum of the matrix whose columns are x, xθ, xθ². -/
def tr (x : E) : F := (mul x one).a + (mul x theta).b + (mul x (step theta)).c

theorem tr_eq (x : E) : tr x = x.a + (x.a+x.c) + (x.a+x.c) := by
  unfold tr
  rw [mul_one,mul_comm _ theta,mul_theta,mul_step,mul_comm _ theta,mul_theta]
  rfl

theorem tr_add (x y : E) : tr (add x y) = tr x + tr y := by
  simp only [tr_eq,add]
  ac_rfl

theorem tr_initial : tr one = 3 ∧ tr theta = 0 ∧ tr (mul theta theta) = 2 := by decide +kernel

theorem tr_step (x : E) : tr (step (step (step x))) = tr (step x) + 8*tr x := by
  simp only [tr_eq,step,distrib]
  ac_rfl

/-! ## Recovering the zero labels

At index j, the three registers of `traceStep` are the traces of θ to
powers j, j+1 and j+2. The same list traversal tests the coefficient
vectors themselves for scalar powers in the projective-period proof.
-/

def traceStep (x : E) : E := ⟨x.b,x.c,x.b + 8*x.a⟩
def seed : E := ⟨3,0,2⟩

def select (next : E → E) (p : E → Bool) : Nat → Nat → E → List Nat
  | 0, _, _ => []
  | n+1, i, x =>
    let tail := select next p n (i+1) (next x)
    if p x then i :: tail else tail

def zeros : List Nat := select traceStep (fun x => x.a == 0) 3541 0 seed

theorem zeros_literal : zeros = [1, 29, 59, 129, 174, 183, 276, 296, 370, 393, 419, 504,
    529, 584, 869, 975, 1076, 1135, 1145, 1207, 1253, 1303, 1408, 1429, 1629, 1664,
    1680, 1697, 1711, 1801, 1849, 1889, 1941, 2120, 2198, 2206, 2372, 2516, 2569, 2587,
    2678, 2719, 2720, 2722, 2785, 2849, 2861, 2868, 2883, 3107, 3184, 3188, 3227, 3263,
    3287, 3300, 3475, 3481, 3486, 3513] := by decide +kernel

theorem zeros_count : zeros.length = 60 ∧ zeros.Nodup ∧ 0 ∉ zeros := by
  rw [zeros_literal]
  decide +kernel

def scalars : List Nat := select step (fun x => x.b == 0 && x.c == 0) 3542 0 one

theorem scalars_literal : scalars = [0,3541] := by decide +kernel

/-- The j-th power of θ by repeated multiplication in the basis. -/
def pow : Nat → E
  | 0 => one
  | n+1 => step (pow n)

/-! ## Powers and the three conjugates of θ -/

def raised (x : E) : Nat → E
  | 0 => one
  | n+1 => mul (raised x n) x

theorem raised_add (x : E) (i j : Nat) :
    raised x (i+j) = mul (raised x i) (raised x j) := by
  induction j with
  | zero => simp [raised,mul_one]
  | succ j ih => rw [Nat.add_succ,raised,ih,raised,mul_assoc]

theorem raised_mul (x : E) (i j : Nat) : raised x (i*j) = raised (raised x i) j := by
  induction j with
  | zero => simp [raised]
  | succ j ih => rw [Nat.mul_succ,raised_add,ih,raised]

theorem raised_theta (i : Nat) : raised theta i = pow i := by
  induction i with
  | zero => rfl
  | succ i ih => rw [raised,ih,mul_comm,mul_theta,pow]

def frobenius (x : E) : E := raised x 59

def theta' : E := ⟨53,39,9⟩
def theta'' : E := ⟨6,19,50⟩

theorem frob_theta : frobenius theta = theta' := by
  unfold frobenius
  rw [raised_theta]
  decide +kernel

theorem frob_second : frobenius theta' = theta'' := by decide +kernel
theorem frob_third : frobenius theta'' = theta := by decide +kernel

theorem pow_add (i j : Nat) : pow (i+j) = mul (pow i) (pow j) := by
  induction j with
  | zero => simp [pow,mul_one]
  | succ j ih => rw [Nat.add_succ,pow,ih,pow,mul_step]

/-- The projective return scalar is the product of the three conjugates. -/
theorem period : pow 3541 = ⟨8,0,0⟩ := by
  have t : pow 59 = theta' := (raised_theta 59).symm.trans frob_theta
  have u : pow (59*59) = theta'' := by
    rw [← raised_theta,raised_mul,raised_theta,t]
    exact frob_second
  rw [show (3541 : Nat) = 1 + (59 + 59*59) by decide,pow_add,pow_add,t,u]
  decide +kernel

theorem tr_recurrence (j : Nat) :
    tr (pow (j+3)) = tr (pow (j+1)) + 8*tr (pow j) := tr_step (pow j)

theorem pow_period (j : Nat) : pow (3541+j) = scale 8 (pow j) := by
  rw [pow_add,period,mul_comm]
  change mul (pow j) (scale 8 one) = _
  rw [mul_scale,mul_one]

/-! ## Relating the list traversal to the two mathematical sequences -/

theorem mem_select (next : E → E) (p : E → Bool) (x : Nat → E)
    (h : ∀ i, x (i+1) = next (x i)) (n i j : Nat) :
    j ∈ select next p n i (x i) ↔ i ≤ j ∧ j < i+n ∧ p (x j) = true := by
  induction n generalizing i with
  | zero => simp only [select,List.not_mem_nil,Nat.add_zero,false_iff]; intro t; omega
  | succ n ih =>
    rw [select,← h]
    split <;> rename_i hp
    · rw [List.mem_cons,ih]
      by_cases ji : j = i
      · subst j; simp [hp]
      · simp [ji,show i+1 ≤ j ↔ i ≤ j by omega, show i+1+n = i+(n+1) by omega]
    · rw [ih]
      by_cases ji : j = i
      · subst j; simp [hp]
      · simp [show i+1 ≤ j ↔ i ≤ j by omega, show i+1+n = i+(n+1) by omega]

def triple (j : Nat) : E := ⟨tr (pow j),tr (pow (j+1)),tr (pow (j+2))⟩

theorem triple_step (j : Nat) : triple (j+1) = traceStep (triple j) := by
  change E.mk _ _ (tr (step (step (step (pow j))))) = _
  rw [tr_step]
  rfl

theorem zeros_iff (j : Nat) : j ∈ zeros ↔ j < 3541 ∧ tr (pow j) = 0 := by
  have t := mem_select traceStep (fun x => x.a == 0) triple triple_step 3541 0 j
  change j ∈ zeros ↔ 0 ≤ j ∧ j < 3541 ∧ (tr (pow j) == 0) = true at t
  simpa using t

/-! ## Uniqueness of projective labels

The only powers with both higher coefficients zero over the closed range
0 through 3541 are its two endpoints. Cancelling common steps therefore
separates all scaled powers in the half-open range.
-/

theorem non_scalar {j : Nat} (lo : 0 < j) (hi : j < 3541)
    (hb : (pow j).b = 0) (hc : (pow j).c = 0) : False := by
  have t := (mem_select step (fun x => x.b == 0 && x.c == 0)
    pow (fun _ => rfl) 3542 0 j).mpr ⟨Nat.zero_le _, by omega, by simp [hb,hc]⟩
  change j ∈ scalars at t
  rw [scalars_literal] at t
  simp at t
  omega

theorem pow_ne_zero {j : Nat} (hi : j < 3541) : pow j ≠ zero := by
  intro h
  by_cases hj : j = 0
  · subst j; contradiction
  · exact non_scalar (by omega : 0 < j) hi (by rw [h]; rfl) (by rw [h]; rfl)

theorem step_inj {x y : E} (h : step x = step y) : x = y := by
  cases x; cases y
  simp only [step,E.mk.injEq] at h
  obtain ⟨c,a,b⟩ := h
  have ec := fCancel (by decide : (8 : F) ≠ 0) c
  simp only [E.mk.injEq]
  refine ⟨?_,b,ec⟩
  rw [ec] at a
  simp only [Fin.ext_iff,Fin.val_add] at a ⊢
  omega

theorem cancel_steps (i j : Nat) (k l : F)
    (h : scale k (pow (i+j)) = scale l (pow j)) : scale k (pow i) = scale l one := by
  induction j with
  | zero => exact h
  | succ j ih =>
    rw [Nat.add_succ,pow,pow,← step_scale,← step_scale] at h
    exact ih (step_inj h)

theorem projective_le {i j : Nat} {k l : F} (hi : i < 3541) (hk : k ≠ 0)
    (h : scale k (pow i) = scale l (pow j)) : i ≤ j := by
  apply Nat.le_of_not_gt
  intro hlt
  have e := cancel_steps (i-j) j k l (by rw [Nat.sub_add_cancel (by omega)]; exact h)
  simp only [one,scale,Fin.mul_zero,E.mk.injEq] at e
  apply non_scalar (by omega : 0 < i-j) (by omega)
  · exact fCancel hk (by rw [e.2.1, Fin.mul_zero])
  · exact fCancel hk (by rw [e.2.2, Fin.mul_zero])

theorem projective_inj {i j : Nat} {k l : F} (hi : i < 3541) (hj : j < 3541)
    (hk : k ≠ 0) (hl : l ≠ 0) (h : scale k (pow i) = scale l (pow j)) :
    i = j ∧ k = l := by
  have e := Nat.le_antisymm (projective_le hi hk h) (projective_le hj hl h.symm)
  subst j
  have f := cancel_steps 0 i k l (by rw [Nat.zero_add]; exact h)
  simp only [pow,scale,one,Fin.mul_one,E.mk.injEq] at f
  exact ⟨rfl,f.1⟩

/-! ## Existence of projective labels and field inverses

There are 59³ = 205379 triples. The zero vector and the 58 nonzero multiples
of each of 3541 representatives give that many distinct triples. A general
finite counting argument proves surjectivity without expanding that list.
-/

theorem length_le {xs ys : List Nat} (distinct : xs.Nodup) (sub : xs ⊆ ys) :
    xs.length ≤ ys.length := by
  induction xs generalizing ys with
  | nil => simp
  | cons a xs ih =>
    obtain ⟨fresh,tail⟩ := List.nodup_cons.mp distinct
    have mem : a ∈ ys := sub (by simp)
    have rest : xs ⊆ ys.erase a := by
      intro b hb
      have ne : b ≠ a := by intro e; subst b; exact fresh hb
      exact (List.mem_erase_of_ne ne).mpr (sub (List.mem_cons_of_mem _ hb))
    have h := ih tail rest
    rw [List.length_erase_of_mem mem] at h
    cases ys with
    | nil => contradiction
    | cons => simpa using h

theorem finite_onto {f : Nat → Nat} {n : Nat}
    (bounds : ∀ i, i < n → f i < n)
    (inj : ∀ i j, i < n → j < n → f i = f j → i = j)
    (k : Nat) (hk : k < n) : ∃ i, i < n ∧ f i = k := by
  let ys := (List.range n).map f
  have nd : ys.Nodup := by
    apply List.pairwise_map.mpr
    apply List.Pairwise.imp_of_mem _ List.nodup_range
    intro i j hi hj ne h
    exact ne (inj i j (List.mem_range.mp hi) (List.mem_range.mp hj) h)
  have mem : k ∈ ys := by
    by_cases h : k ∈ ys
    · exact h
    have sub : k :: ys ⊆ List.range n := by
      intro v hv
      rcases List.mem_cons.mp hv with e | e
      · exact List.mem_range.mpr (e ▸ hk)
      · obtain ⟨i,hi,rfl⟩ := List.mem_map.mp e
        exact List.mem_range.mpr (bounds i (List.mem_range.mp hi))
    have t := length_le (List.nodup_cons.mpr ⟨h,nd⟩) sub
    simp [ys] at t
    omega
  simpa [ys] using mem

def code (x : E) : Nat := x.a.val + 59*x.b.val + 3481*x.c.val

theorem code_bound (x : E) : code x < 205379 := by
  unfold code
  omega

theorem code_inj {x y : E} (h : code x = code y) : x = y := by
  cases x; cases y
  simp only [code] at h
  simp only [E.mk.injEq, Fin.ext_iff]
  omega

def coeff (n : Nat) : F := ⟨n % 58 + 1, by omega⟩

theorem coeff_ne (n : Nat) : coeff n ≠ 0 := by
  simp [coeff, Fin.ext_iff]

def enumerate : Nat → E
  | 0 => zero
  | n+1 => scale (coeff n) (pow (n/58))

theorem scale_ne_zero {k : F} {x : E} (hk : k ≠ 0) (hx : x ≠ zero) :
    scale k x ≠ zero := by
  intro h
  obtain ⟨l,hl⟩ := baseInverse k hk
  have e := congrArg (scale l) h
  rw [scale_scale,hl,scale_one] at e
  exact hx (e.trans (by simp [scale,zero,Fin.mul_zero]))

theorem enumerate_ne_zero (n : Nat) (h : n+1 < 205379) : enumerate (n+1) ≠ zero :=
  scale_ne_zero (coeff_ne _) (pow_ne_zero (by omega))

theorem enumerate_inj (i j : Nat) (hi : i < 205379) (hj : j < 205379)
    (h : code (enumerate i) = code (enumerate j)) : i = j := by
  have he := code_inj h
  cases i <;> cases j
  · rfl
  · exact False.elim (enumerate_ne_zero _ hj he.symm)
  · exact False.elim (enumerate_ne_zero _ hi he)
  · rename_i i j
    have t := projective_inj (by omega : i/58 < 3541) (by omega : j/58 < 3541)
      (coeff_ne i) (coeff_ne j) he
    simp only [coeff, Fin.mk.injEq] at t
    omega

theorem projective_surj (x : E) (hx : x ≠ zero) :
    ∃ i k, i < 3541 ∧ k ≠ (0 : F) ∧ x = scale k (pow i) := by
  obtain ⟨n,hn,h⟩ := finite_onto (fun i _ => code_bound (enumerate i))
    enumerate_inj (code x) (code_bound x)
  have e := (code_inj h).symm
  cases n with
  | zero => exact False.elim (hx e)
  | succ n => exact ⟨n/58,coeff n,by omega,coeff_ne n,e⟩

/-- For x = kθⁱ take 37 k⁻¹ θ^(3541−i), since 37 · 8 = 1 in F. -/
theorem field_inverse (x : E) (hx : x ≠ zero) : ∃ y, mul x y = one := by
  obtain ⟨i,k,hi,hk,rfl⟩ := projective_surj x hx
  obtain ⟨l,hl⟩ := baseInverse k hk
  refine ⟨scale 37 (scale l (pow (3541-i))), ?_⟩
  rw [mul_scale,mul_scale,mul_comm,mul_scale,mul_comm,← pow_add,
    Nat.add_sub_of_le (by omega),period,scale_scale l,hl,scale_one]
  rfl

/-! ## The sum of conjugates

The three explicit conjugates of θ each satisfy the cubic. Thus their
power sums satisfy the same recurrence and initial values as the matrix
traces. Scaling extends the identity from powers of θ to every element.
-/

local instance : Std.Associative (α := E) add := ⟨add_assoc⟩
local instance : Std.Commutative (α := E) add := ⟨add_comm⟩

theorem raised_comm (x : E) (i j : Nat) :
    raised (raised x i) j = raised (raised x j) i := by
  rw [← raised_mul,Nat.mul_comm,raised_mul]

theorem raised_scale (k : F) (x : E) (n : Nat) :
    raised (scale k x) n = scale (fpow k n) (raised x n) := by
  induction n with
  | zero => simp [raised,fpow,scale_one]
  | succ n ih =>
    rw [raised,ih,raised,fpow,mul_scale,mul_comm,mul_scale,mul_comm,scale_scale,Fin.mul_comm]

def conjugateSum (x : E) : E := add x (add (frobenius x) (frobenius (frobenius x)))

theorem frob_scale (k : F) (x : E) : frobenius (scale k x) = scale k (frobenius x) := by
  unfold frobenius
  rw [raised_scale,fpow_fermat]

theorem tr_scale (k : F) (x : E) : tr (scale k x) = k * tr x := by
  simp only [tr_eq,scale,distrib]

def S (i : Nat) := add (raised theta i) (add (raised theta' i) (raised theta'' i))

theorem sum_pow (i : Nat) : conjugateSum (pow i) = S i := by
  have e (x : E) : frobenius (raised x i) = raised (frobenius x) i :=
    raised_comm x i 59
  rw [← raised_theta,conjugateSum,e,frob_theta,e,frob_second]
  rfl

theorem root_recurrence (x : E) (h : raised x 3 = add x (scale 8 one)) (i : Nat) :
    raised x (i+3) = add (raised x (i+1)) (scale 8 (raised x i)) := by
  rw [raised_add,h,mul_add,mul_scale,mul_one,raised]

theorem S_recurrence (i : Nat) : S (i+3) = add (S (i+1)) (scale 8 (S i)) := by
  simp only [S,root_recurrence theta (by decide +kernel) i,
    root_recurrence theta' (by decide +kernel) i,root_recurrence theta'' (by decide +kernel) i,
    scale_add]
  ac_rfl

theorem S_eq_tr (i : Nat) : S i = scale (tr (pow i)) one := by
  let P (n : Nat) := S n = scale (tr (pow n)) one
  have stepP (n : Nat) (hn : P n) (hs : P (n+1)) : P (n+3) := by
    unfold P at *
    rw [S_recurrence,hn,hs,scale_scale]
    change _ = scale (tr (step (step (step (pow n))))) one
    rw [tr_step]
    simp only [add,scale,distrib_right]
    rfl
  suffices P i ∧ P (i+1) ∧ P (i+2) from this.1
  induction i with
  | zero => unfold P; decide +kernel
  | succ n ih => exact ⟨ih.2.1,ih.2.2,stepP n ih.1 ih.2.1⟩

theorem field_trace (x : E) : conjugateSum x = scale (tr x) one := by
  by_cases hx : x = zero
  · subst x; decide +kernel
  obtain ⟨i,k,_,_,rfl⟩ := projective_surj x hx
  rw [conjugateSum,frob_scale,frob_scale,← scale_add,← scale_add,tr_scale,
    ← scale_scale]
  exact congrArg (scale k) ((sum_pow i).trans (S_eq_tr i))

theorem trace_formula (x : E) :
    add x (add (raised x 59) (raised x 3481)) = scale (tr x) one := by
  rw [show (3481 : Nat) = 59*59 by decide, raised_mul]
  exact field_trace x

theorem zeros_frobenius (j : Nat) :
    j ∈ zeros ↔ j < 3541 ∧ conjugateSum (pow j) = zero := by
  rw [zeros_iff,field_trace]
  simp [scale,one,zero,Fin.mul_one,Fin.mul_zero]

/-! ## Reduction modulo 3541 and invariance under multiplication by 59 -/

theorem scalar_product_ne_zero {k l : F} (hk : k ≠ 0) (hl : l ≠ 0) : k*l ≠ 0 :=
  fun h => hl (fCancel hk (by rw [h,Fin.mul_zero]))

theorem pow_mod (j : Nat) :
    ∃ k : F, k ≠ 0 ∧ pow j = scale k (pow (j % 3541)) := by
  have shift (n : Nat) : ∃ k : F, k ≠ 0 ∧
      pow (j % 3541 + 3541 * n) = scale k (pow (j % 3541)) := by
    induction n with
    | zero => exact ⟨1,by decide,by simp [scale_one]⟩
    | succ n ih =>
      obtain ⟨k,hk,h⟩ := ih
      refine ⟨8*k,scalar_product_ne_zero (by decide) hk,?_⟩
      rw [Nat.mul_succ,← Nat.add_assoc,Nat.add_comm _ 3541,pow_period,h,scale_scale]
  simpa only [Nat.mod_add_div] using shift (j / 3541)

/-- Proportional powers of θ are precisely those with congruent exponents. -/
theorem projective_period (i j : Nat) :
    (∃ k : F, k ≠ 0 ∧ pow i = scale k (pow j)) ↔ i % 3541 = j % 3541 := by
  obtain ⟨r,hr,ri⟩ := pow_mod i
  obtain ⟨s,hs,sj⟩ := pow_mod j
  rw [ri,sj]
  constructor
  · rintro ⟨k,hk,h⟩
    rw [scale_scale] at h
    exact (projective_inj (by omega) (by omega) hr (scalar_product_ne_zero hk hs) h).1
  · intro ij
    obtain ⟨t,ht⟩ := baseInverse s hs
    have tn : t ≠ 0 := by intro e; rw [e,Fin.zero_mul] at ht; contradiction
    exact ⟨r*t,scalar_product_ne_zero hr tn,by rw [scale_scale,Fin.mul_assoc,ht,Fin.mul_one,ij]⟩

theorem zeros_mod (j : Nat) : j % 3541 ∈ zeros ↔ tr (pow j) = 0 := by
  obtain ⟨k,hk,h⟩ := pow_mod j
  rw [zeros_iff,and_iff_right (Nat.mod_lt _ (by decide)),h,tr_scale]
  exact ⟨fun e => by rw [e,Fin.mul_zero], fun e => fCancel hk (by rw [e,Fin.mul_zero])⟩

theorem frob_order (x : E) : frobenius (frobenius (frobenius x)) = x := by
  have e (y : E) (i : Nat) : frobenius (raised y i) = raised (frobenius y) i :=
    raised_comm y i 59
  by_cases hx : x = zero
  · subst x; decide +kernel
  obtain ⟨i,k,_,_,rfl⟩ := projective_surj x hx
  rw [← raised_theta,frob_scale,frob_scale,frob_scale,e,frob_theta,e,frob_second,e,frob_third]

theorem tr_frobenius (x : E) : tr (frobenius x) = tr x := by
  have e : conjugateSum (frobenius x) = conjugateSum x := by
    rw [conjugateSum,conjugateSum,frob_order,← add_assoc,add_comm]
  rw [field_trace,field_trace] at e
  exact (by simpa [scale,one,Fin.mul_one,Fin.mul_zero] using e)

theorem zeros_invariant (j : Nat) :
    (59*j) % 3541 ∈ zeros ↔ j % 3541 ∈ zeros := by
  have h : pow (59*j) = frobenius (pow j) := by
    rw [← raised_theta,← raised_theta,Nat.mul_comm,raised_mul]
    rfl
  rw [zeros_mod,zeros_mod,h,tr_frobenius]

/-- The computed residue list is exactly the zero locus of the conjugate sum. -/
theorem trace_zero_iff (j : Nat) :
    j % 3541 ∈ zeros ↔
      add (raised theta j)
        (add (raised (raised theta j) 59) (raised (raised theta j) 3481)) = zero := by
  rw [trace_formula,raised_theta,zeros_mod]
  simp [scale,one,zero,Fin.mul_one,Fin.mul_zero]

#print axioms fAssoc
#print axioms fComm
#print axioms distrib
#print axioms distrib_right
#print axioms baseUnits
#print axioms fpow_fermat
#print axioms baseInverse
#print axioms fCancel
#print axioms add_comm
#print axioms add_assoc
#print axioms add_zero
#print axioms add_inverse
#print axioms scale_add
#print axioms scale_scale
#print axioms scale_one
#print axioms scale_zero
#print axioms step_scale
#print axioms step_add
#print axioms mul_comm
#print axioms mul_one
#print axioms mul_theta
#print axioms mul_step
#print axioms mul_scale
#print axioms mul_add
#print axioms mul_assoc
#print axioms noRoot
#print axioms cubic
#print axioms one_ne_zero
#print axioms coordinates
#print axioms tr_eq
#print axioms tr_add
#print axioms tr_initial
#print axioms tr_step
#print axioms zeros_literal
#print axioms zeros_count
#print axioms scalars_literal
#print axioms raised_add
#print axioms raised_mul
#print axioms raised_theta
#print axioms frob_theta
#print axioms frob_second
#print axioms frob_third
#print axioms pow_add
#print axioms period
#print axioms tr_recurrence
#print axioms pow_period
#print axioms mem_select
#print axioms triple_step
#print axioms zeros_iff
#print axioms non_scalar
#print axioms pow_ne_zero
#print axioms step_inj
#print axioms cancel_steps
#print axioms projective_le
#print axioms projective_inj
#print axioms length_le
#print axioms finite_onto
#print axioms code_bound
#print axioms code_inj
#print axioms coeff_ne
#print axioms scale_ne_zero
#print axioms enumerate_ne_zero
#print axioms enumerate_inj
#print axioms projective_surj
#print axioms field_inverse
#print axioms raised_comm
#print axioms raised_scale
#print axioms frob_scale
#print axioms tr_scale
#print axioms sum_pow
#print axioms root_recurrence
#print axioms S_recurrence
#print axioms S_eq_tr
#print axioms field_trace
#print axioms trace_formula
#print axioms zeros_frobenius
#print axioms scalar_product_ne_zero
#print axioms pow_mod
#print axioms projective_period
#print axioms zeros_mod
#print axioms frob_order
#print axioms tr_frobenius
#print axioms zeros_invariant
#print axioms trace_zero_iff

end Trace59
