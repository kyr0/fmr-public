import Std

/-!
## §3, “Disjointness under multiplication”, proof of invertibility in (7)

The paper uses the order of p modulo each prime divisor. Here we reason
directly about one residue x. In `Sidon.no_short`, P n means pⁿx = x.
With e = 3^s, the full period 3e comes from q³ ≡ 1 modulo N(q).

The key step is `collapse`. A shorter positive period forces period e,
so qx = x. The separate lemma `Cyclic.third` then forces x = 0.
Only closure under addition and removal of a known period are needed here.
-/
namespace Orbit
set_option autoImplicit false

/-- Closure of additive periods under multiplication by natural numbers. -/
theorem multiple {P : Nat → Prop} (z : P 0) (add : ∀ a b, P a → P b → P (a+b))
    {n : Nat} (h : P n) (k : Nat) : P (k*n) := by
  induction k with
  | zero => simpa
  | succ k ih => rw [Nat.succ_mul]; exact add _ _ ih h

/-- Any positive period below 3^(s+1) forces period 3^s when 3^(s+1) is a period. -/
theorem collapse (s : Nat) (P : Nat → Prop) (z : P 0)
    (add : ∀ a b, P a → P b → P (a+b))
    (strip : ∀ a b, P (a+b) → P a → P b)
    (full : P (3^s*3)) (n : Nat) (pos : n>0) (lt : n<3^s*3) (hit : P n) :
    P (3^s) := by
  induction s generalizing P n with
  | zero =>
    -- The full period is 3. If 2 is a period then so is 4, leaving 4 − 3 = 1.
    simp only [Nat.pow_zero] at *
    rcases (show n = 1 ∨ n = 2 by omega) with rfl|rfl
    · exact hit
    · exact strip 3 1 (add 2 2 hit hit) full
  | succ s ih =>
    rw [Nat.pow_succ] at full lt ⊢
    let u := 3^s*3
    change P (u*3) at full
    change P u
    by_cases h : n%3 = 0
    -- In units of three the periods are now u and n/3. Apply induction.
    · have eq : n/3*3 = n := by omega
      exact ih (fun i => P (i*3)) (by simpa) (fun a b ha hb => by
        dsimp only; rw [Nat.add_mul]; exact add _ _ ha hb) (fun a b hab ha => by
        dsimp only at hab; rw [Nat.add_mul] at hab; exact strip _ _ hab ha) full (n/3)
        (by omega) (by omega) (by dsimp only; rwa [eq])
    -- Otherwise n or 2n equals 3k+1. Multiply by u, then remove k full
    -- periods from (3k+1)u to obtain the desired period u.
    · obtain ⟨k,t,eq⟩ : ∃ k t, t*n=k*3+1 := by
        by_cases e : n%3=1
        · exact ⟨n/3,1,by omega⟩
        · exact ⟨(2*n)/3,2,by omega⟩
      have tmp := multiple z add (multiple z add hit t) u
      rw [eq,Nat.mul_add,Nat.mul_one,Nat.mul_left_comm u k 3] at tmp
      exact strip _ _ tmp (multiple z add full k)

end Orbit
