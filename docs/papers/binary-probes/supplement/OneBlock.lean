import Std

/-!
Minimum-cost binary identification with unknown polarity
§4 The price of adversarial errors, Theorem 3 and (8)
§5 Optimal adaptive testing in one block · §11 Verification and reproduction

The paper reduces one shared polarity with both probe classes available
to two bits, p and p XOR s. All four assignments are possible. The aim
is their XOR. This module starts with the resulting game on absolute vote
leads. Its only import is Std. Bridge.lean proves equivalence to actual raw trees, including
the cost of every feasible path. Example.lean applies it to Table 2.

Read `votes_iff` first. The prices u,v are U,V with v ≤ u. The remaining
money is k. Absolute leads a,b are the two values of H in §11. The residual
allowance r is L after paying both minority counts. Natural subtraction
truncates at zero, so n = deficit r a and m = deficit r b implement (19).
`compress` and `expand` relate the lead game Votes to the deficit game Can.
`budget_iff` solves Can by the lower bounds delay and last, and the upper
bound first. Induction uses finite strategies, even when a price is zero.
-/
namespace Orientation.Game
set_option autoImplicit false

/-- i,j indicate deviations from the two leading values, with ties broken
arbitrarily. Reversing a leader exchanges minority and majority counts,
so it adds exactly the absolute lead to the mismatch cost. -/
def viable (r a b : Nat) (i j : Bool) : Prop :=
  (if i then a else 0) + (if j then b else 0) ≤ r

def deficit (r a : Nat) := r+1-a

-- The two leaders are always feasible (i=j=false). The XOR is determined
-- precisely when every feasible pair has the same parity as the leaders.
-- Either single reversal changes parity, so each lead must exceed r.
theorem terminal (r a b : Nat) :
    (∀ i j, viable r a b i j → (i ^^ j) = false) ↔
      deficit r a = 0 ∧ deficit r b = 0 := by
  constructor
  · intro h
    have x : ¬ viable r a b true false := fun hz => by have := h _ _ hz; contradiction
    have y : ¬ viable r a b false true := fun hz => by have := h _ _ hz; contradiction
    simp [viable,deficit] at *
    omega
  · intro h i j v
    unfold deficit at h
    cases i <;> cases j <;> simp [viable] at * <;> omega

-- §11, (19). A vote for a leader decreases its deficit by one, down to
-- zero. A dissent decreases both r and that lead by one, so only the
-- other deficit decreases. At a tie both replies are lead updates.
theorem lead_update (r a : Nat) :
    deficit r (a+1) = deficit r a - 1 := by unfold deficit; omega

theorem dissent_update (r a b : Nat) (positive : 0 < a) (possible : 0 < r) :
    deficit (r-1) (a-1) = deficit r a ∧
      deficit (r-1) b = deficit r b - 1 := by unfold deficit; omega

-- For an uncertified bit, a deficit of r+1 means a tie. A smaller
-- positive deficit means dissent against a strict lead is feasible.
theorem dissent_legal (r a : Nat) (uncertified : 0 < deficit r a) :
    (0 < a ∧ 0 < r) ↔ deficit r a ≤ r := by unfold deficit at *; omega

-- Can u v n m r k witnesses a finite strategy. A constructor chooses the
-- query and must handle each required reply within the remaining budget.
-- With zero deficit the lead branch can leave the state unchanged. This
-- makes a query to a certified bit dispensable, as proved in expand.
inductive Can (u v : Nat) : Nat → Nat → Nat → Nat → Prop where
  | done (r k : Nat) : Can u v 0 0 r k
  | left {n m r k : Nat} (pay : u ≤ k)
      (lead : Can u v (n-1) m r (k-u))
      (dissent : 0 < n → n ≤ r → Can u v n (m-1) (r-1) (k-u)) :
      Can u v n m r k
  | right {n m r k : Nat} (pay : v ≤ k)
      (lead : Can u v n (m-1) r (k-v))
      (dissent : 0 < m → m ≤ r → Can u v (n-1) m (r-1) (k-v)) :
      Can u v n m r k

variable {u v n m r k : Nat}

-- The all-leading branch must pay for at least n left and m right queries.
theorem leaders (h : Can u v n m r k) : n*u + m*v ≤ k := by
  induction h with
  | done => simp
  | @left n m r k pay _ _ ih _ =>
    cases n <;> simp only [Nat.succ_sub_one,Nat.succ_mul,Nat.zero_mul] at * <;> omega
  | @right n m r k pay _ _ ih _ =>
    cases m <;> simp only [Nat.succ_sub_one,Nat.succ_mul,Nat.zero_mul] at * <;> omega

theorem swap (h : Can u v n m r k) : Can v u m n r k := by
  induction h with
  | done => exact .done _ _
  | left pay _ _ ih idis => exact .right pay ih idis
  | right pay _ _ ih idis => exact .left pay ih idis

-- §5, first lower bound. Keep the left bit unresolved as long as possible.
-- Follow its leader to n=1, then dissent while r>0. Answer right queries
-- with the leader. Each left dissent also reduces m, saving at most r
-- right queries. From n=m=e+1, r=e this forces (2e+1)u+v.
theorem delay (h : Can u v n m r k) (p : 0 < n) :
    (n+r)*u + (m-r)*v ≤ k := by
  induction h with
  | done => contradiction
  | @left n m r k pay lead _ ih idis =>
    cases n with
    | zero => contradiction
    | succ n =>
      cases n with
      | zero =>
        cases r with
        | zero =>
          have := leaders lead
          simp only [Nat.reduceSub,Nat.zero_mul,Nat.add_zero,Nat.one_mul,Nat.sub_zero] at *
          omega
        | succ r =>
          have z := idis p (by omega) p
          simp only [Nat.succ_sub_one,Nat.zero_add] at z
          rw [show m-1-r=m-(r+1) by omega] at z
          rw [show 1+(r+1)=(1+r)+1 by omega,Nat.succ_mul]
          omega
      | succ n =>
        have z := ih (by omega)
        rw [show n+1+1+r=(n+1+r)+1 by omega,Nat.succ_mul]
        simp only [Nat.succ_sub_one] at z
        omega
  | @right n m r k pay _ _ ih _ =>
    have z := ih p
    have low : (m-r)*v ≤ (m-1-r)*v + v := by
      rw [← Nat.succ_mul]
      exact Nat.mul_le_mul_right v (by omega)
    omega

-- §5, second lower bound. Follow leaders until the next leading reply
-- would finish the game. One deficit is then 1 and the other 0.
-- Apply delay to the last unresolved bit, using swap if needed.
-- Its r extra queries cost at least r·v, whichever bit remains.
theorem last (h : Can u v n m r k) (order : v ≤ u) (p : 0 < n+m) :
    n*u + m*v + r*v ≤ k := by
  induction h with
  | done => contradiction
  | @left n m r k pay lead dissent ih _ =>
    by_cases still : 0 < n-1+m
    · have z := ih still
      have low : n*u ≤ (n-1)*u + u := by
        rw [← Nat.succ_mul]
        exact Nat.mul_le_mul_right u (by omega)
      omega
    · have z := delay (Can.left pay lead dissent) (by omega)
      have := Nat.mul_le_mul_left r order
      rw [Nat.add_mul] at z
      have hm : m = 0 := by omega
      subst m
      simp only [Nat.zero_sub,Nat.zero_mul] at *
      omega
  | @right n m r k pay lead dissent ih _ =>
    by_cases still : 0 < n+(m-1)
    · have z := ih still
      have low : m*v ≤ (m-1)*v + v := by
        rw [← Nat.succ_mul]
        exact Nat.mul_le_mul_right v (by omega)
      omega
    · have z := delay (swap (Can.right pay lead dissent)) (by omega)
      rw [Nat.add_mul] at z
      have hn : n = 0 := by omega
      subst n
      simp only [Nat.zero_sub,Nat.zero_mul] at *
      omega

/-- Finish the cheaper bit once the other is certified. Each feasible
reply lowers m+r by one, so (m+r)v suffices. -/
theorem finish {u v m r k : Nat} (h : (m+r)*v ≤ k) : Can u v 0 m r k := by
  cases m with
  | zero => exact .done _ _
  | succ m =>
    rw [show m+1+r=(m+r)+1 by omega,Nat.succ_mul] at h
    apply Can.right (by omega)
    · apply finish
      simp only [Nat.succ_sub_one]
      omega
    · intro _ allowed
      apply finish
      rw [show m+1+(r-1)=m+r by omega]
      omega
termination_by m+r
decreasing_by all_goals omega

/-- §5, (9). While asking only the expensive bit, the untouched bit stays
tied, with m=r+1. A leading reply consumes one unit of n, a dissent one
unit of r. The reserve per unit of r covers either an extra expensive
query now or two cheaper ones in finish. -/
theorem first {u v n r k : Nat} (h : n*u + v + r*max u (2*v) ≤ k) : Can u v n (r+1) r k := by
  cases n with
  | zero =>
    apply finish
    have := Nat.mul_le_mul_left r (Nat.le_max_right u (2*v))
    rw [show r+1+r=r*2+1 by omega,Nat.succ_mul,Nat.mul_assoc]
    omega
  | succ n =>
    rw [Nat.succ_mul] at h
    apply Can.left (by omega)
    · apply first
      simp only [Nat.succ_sub_one]
      omega
    · intro _ allowed
      cases r with
      | zero => omega
      | succ r =>
        apply first
        rw [Nat.succ_mul r] at h
        have := Nat.le_max_left u (2*v)
        simp only [Nat.succ_sub_one,Nat.succ_mul n u]
        omega
termination_by n+r
decreasing_by all_goals omega

-- With no observations, n=m=e+1. Expanding the reserve in first gives
-- (e+1)u+v+e·max(u,2v), the maximum of the two lower bounds in (8).
theorem budget_iff (e : Nat) (order : v ≤ u) :
    Can u v (e+1) (e+1) e k ↔
      max ((2*e+1)*u + v) ((e+1)*u + (2*e+1)*v) ≤ k := by
  constructor
  · intro win
    have a := delay win (by omega)
    have b := last win order (by omega)
    rw [show e+1+e=2*e+1 by omega,show e+1-e=1 by omega,Nat.one_mul] at a
    rw [show 2*e+1=e+1+e by omega,Nat.add_mul (e+1) e u,Nat.add_mul (e+1) e v]
    rw [show 2*e+1=e+1+e by omega,Nat.add_mul] at a
    omega
  · intro h
    apply first
    rw [show 2*e+1=e+1+e by omega,Nat.add_mul (e+1) e u,Nat.add_mul (e+1) e v] at h
    by_cases le : 2*v ≤ u
    · rw [Nat.max_eq_left le]
      omega
    · rw [Nat.max_eq_right (by omega),← Nat.mul_assoc,Nat.mul_two,Nat.add_mul e e v]
      rw [Nat.succ_mul e v] at h
      omega


/-- The unreduced vote-lead recursion. Keep both absolute leads a,b, the
remaining allowance r and budget k. Dissent is included even at a certified
bit. At a tie either reply has the same absolute-lead successor. -/
inductive Votes (u v : Nat) : Nat → Nat → Nat → Nat → Prop where
  | done {a b r k : Nat} (ok : ∀ i j, viable r a b i j → (i ^^ j) = false) :
      Votes u v a b r k
  | left {a b r k : Nat} (pay : u ≤ k)
      (lead : Votes u v (a+1) b r (k-u))
      (dissent : 0 < a → 0 < r → Votes u v (a-1) b (r-1) (k-u)) :
      Votes u v a b r k
  | right {a b r k : Nat} (pay : v ≤ k)
      (lead : Votes u v a (b+1) r (k-v))
      (dissent : 0 < b → 0 < r → Votes u v a (b-1) (r-1) (k-v)) :
      Votes u v a b r k

-- Every required Can branch comes from a legal Votes branch. For the
-- dissent branches, dissent_legal translates the guard on the deficit.
theorem compress {a b : Nat} (h : Votes u v a b r k) :
    Can u v (deficit r a) (deficit r b) r k := by
  induction h with
  | done ok =>
    obtain ⟨x,y⟩ := (terminal _ _ _).mp ok
    rw [x,y]
    exact .done _ _
  | @left a b r k pay _ _ ih idis =>
    rw [lead_update] at ih
    refine .left pay ih ?_
    intro uncert small
    obtain ⟨ap,rp⟩ := (dissent_legal _ _ uncert).mpr small
    have z := idis ap rp
    obtain ⟨x,y⟩ := dissent_update r a b ap rp
    rwa [x,y] at z
  | @right a b r k pay _ _ ih idis =>
    rw [lead_update] at ih
    refine .right pay ih ?_
    intro uncert small
    obtain ⟨bp,rp⟩ := (dissent_legal _ _ uncert).mpr small
    have z := idis bp rp
    obtain ⟨x,y⟩ := dissent_update r b a bp rp
    rwa [x,y] at z

-- Lift a winning Can strategy to any leads with these deficits and to
-- any budget k' ≥ k. If the chosen bit is certified, skip the query and
-- use its lead subtree on the original state. This handles the dissent
-- case that Can omitted, since skipping the query generates no reply.
theorem expand (h : Can u v n m r k) (a b k' : Nat) (ha : deficit r a = n)
    (hb : deficit r b = m) (hk : k ≤ k') : Votes u v a b r k' := by
  induction h generalizing a b k' with
  | done => exact .done ((terminal _ _ _).mpr ⟨ha,hb⟩)
  | @left n m r k pay _ _ ih idis =>
    by_cases zero : n = 0
    · exact ih a b k' (by omega) hb (by omega)
    refine .left (by omega) (ih (a+1) b (k'-u) (by rw [lead_update,ha]) hb (by omega)) ?_
    intro ap rp
    have active : 0 < deficit r a := by omega
    have small := (dissent_legal _ _ active).mp ⟨ap,rp⟩
    obtain ⟨x,y⟩ := dissent_update r a b ap rp
    exact idis (by omega) (by omega) (a-1) b (k'-u) (by omega) (by omega) (by omega)
  | @right n m r k pay _ _ ih idis =>
    by_cases zero : m = 0
    · exact ih a b k' ha (by omega) (by omega)
    refine .right (by omega) (ih a (b+1) (k'-v) ha (by rw [lead_update,hb]) (by omega)) ?_
    intro bp rp
    have active : 0 < deficit r b := by omega
    have small := (dissent_legal _ _ active).mp ⟨bp,rp⟩
    obtain ⟨x,y⟩ := dissent_update r b a bp rp
    exact idis (by omega) (by omega) a (b-1) (k'-v) (by omega) (by omega) (by omega)

-- Theorem 3 at the normalized starting state. Both leads are zero and
-- the whole error allowance is available. The bound includes u=v and v=0.
theorem votes_iff (e : Nat) (order : v ≤ u) :
    Votes u v 0 0 e k ↔
      max ((2*e+1)*u + v) ((e+1)*u + (2*e+1)*v) ≤ k := by
  rw [← budget_iff e order]
  exact ⟨compress,fun h => expand h 0 0 k rfl rfl (Nat.le_refl _)⟩

end Orientation.Game
