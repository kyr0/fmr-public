import Blocks

/-!
## §6, “Two block sizes for every large graph”, equations (11)–(14)

`available` is the arithmetic part of Theorem 1. For fixed s the sequence
is `order s j` with common ratio `ratio s` from (5). The witnesses t, a, b
are the integer cube root and the indices giving q and h. All divisions
are natural-number quotients, so the remainders count actual vertices.

The paper chooses s to fit r, constructs the blocks, and applies (10)
from `Blocks.degree`. No graph or extremal hypothesis enters this file.
The eventual comparison with n−1 and the conclusion (1) are in the paper.
-/
namespace Bounds
set_option autoImplicit false
open Singer Cyclic

/-- A crossing exists without any search or logarithm oracle. -/
theorem crossing (f : Nat → Nat) (t : Nat) (start : f 0 ≤ t) (b : Nat) (big : t < f b) :
    ∃ a, f a ≤ t ∧ t < f (a+1) := by
  induction b with
  | zero => omega
  | succ b ih =>
    rcases Nat.lt_or_ge t (f b) with h|h
    · exact ih h
    · exact ⟨b,h,big⟩

theorem cube_root (n : Nat) : ∃ t, t^3 ≤ n ∧ n < (t+1)^3 := by
  refine crossing (fun x => x^3) n (by simp) (n+1) ?_
  have h := Nat.le_mul_of_pos_left (n+1) (show 0 < (n+1)^2 from Nat.pow_pos (by omega))
  change n < (n+1)^3
  rw [Nat.pow_succ]
  omega

theorem sq_ge {x : Nat} (hx : 0 < x) : x ≤ x^2 := by
  rw [Nat.pow_succ,Nat.pow_one]
  exact Nat.le_mul_of_pos_left x hx

-- Apply crossing to the orders and again to their squares. Singer.large
-- supplies an index beyond t in each case. The successor formula now
-- gives both strict upper inequalities in (11).
theorem bracket (s t : Nat) (start : (order s 0)^2 ≤ t) :
    ∃ a b, order s a ≤ t ∧ t < order s a * ratio s ∧
      (order s b)^2 ≤ t ∧ t < (order s b * ratio s)^2 := by
  have g : 0 < order s t := Nat.lt_of_le_of_lt (Nat.zero_le _) (large _ _)
  obtain ⟨a,ha,ca⟩ := crossing (order s) t
    (Nat.le_trans (sq_ge (large _ _)) start) t (large _ _)
  obtain ⟨b,hb,cb⟩ := crossing (fun k => (order s k)^2) t start t
    (Nat.lt_of_lt_of_le (large _ _) (sq_ge g))
  rw [fixed_ratio] at ca cb
  exact ⟨a,b,ha,ca,hb,cb⟩

theorem upperN {q t : Nat} (h : q ≤ t) : N q ≤ (t+1)*(t+1) := by
  have := Nat.mul_le_mul h h
  unfold N
  rw [Nat.add_mul, Nat.mul_add, Nat.mul_one, Nat.one_mul]
  omega

theorem lowerN (q R : Nat) : (q*R)^2 ≤ R^2*N q := by
  rw [Nat.mul_pow, Nat.mul_comm]
  apply Nat.mul_le_mul_left
  rw [Nat.pow_succ, Nat.pow_one]
  unfold N
  omega

-- count is k and leftover is L in (13). Only the first remainder
-- enters the second division, even if the two chosen orders coincide.
def count (n q h : Nat) := n / N q + n % N q / N h
def leftover (n q h : Nat) := n % N q % N h
def constant (r R : Nat) := 2*(r*(1 + 4*R^2)+2)

theorem greedy {n t q h R : Nat} (top : n < (t+1)^3)
    (qle : q ≤ t) (qhi : t < q*R) (hle : h^2 ≤ t) (hhi : t < (h*R)^2) :
    count n q h ≤ 2*((t+1)*R^2) ∧ leftover n q h ≤ 2*t := by
  -- Equation (12). Integrality turns t < qR into t+1 ≤ qR.
  -- After clearing N(q), it suffices that (t+1)² ≤ (qR)² ≤ R²N(q).
  have b1 : n / N q < (t+1)*R^2 := by
    apply (Nat.div_lt_iff_lt_mul (by unfold N; omega)).mpr
    apply Nat.lt_of_lt_of_le top
    rw [Nat.pow_succ _ 2, Nat.mul_comm ((t+1)^2), Nat.mul_assoc]
    exact Nat.mul_le_mul_left _ (Nat.le_trans (Nat.pow_le_pow_left qhi 2) (lowerN q R))
  -- The first remainder is below N(q) ≤ (t+1)². The other bracket
  -- gives t+1 ≤ (hR)² ≤ R²N(h), enough for the same quotient bound.
  have b2 : n % N q / N h < (t+1)*R^2 := by
    apply (Nat.div_lt_iff_lt_mul (by unfold N; omega)).mpr
    apply Nat.lt_of_lt_of_le (Nat.mod_lt n (by unfold N; omega : 0 < N q))
    rw [Nat.mul_assoc]
    exact Nat.le_trans (upperN qle)
      (Nat.mul_le_mul_left _ (Nat.le_trans hhi (lowerN h R)))
  have hh : h ≤ t := by
    by_cases hz : 0 < h
    · exact Nat.le_trans (sq_ge hz) hle
    · omega
  -- The last remainder is at most h²+h ≤ 2t, including the zero case.
  have rem := Nat.mod_lt (n % N q) (by unfold N; omega : 0 < N h)
  rw [Nat.pow_succ, Nat.pow_one] at hle
  unfold count leftover
  change n % N q % N h < h*h+h+1 at rem
  constructor <;> omega

-- Substitute (13) into (10), enlarge 2t to 2(t+1) for a common factor,
-- then use t+1 ≤ 2t to obtain precisely the coefficient in (14).
theorem scale_bound {r d k l t R : Nat} (pos : 0 < t) (hd : d ≤ t+1)
    (hk : k ≤ 2*((t+1)*R^2)) (hl : l ≤ 2*t) : r*(d+2*k)+l ≤ constant r R*t := by
  have inside : d+2*k ≤ (1+4*R^2)*(t+1) := by
    rw [Nat.add_mul, Nat.one_mul, Nat.mul_assoc, Nat.mul_comm (R^2)]
    omega
  calc
    _ ≤ r*((1+4*R^2)*(t+1)) + 2*(t+1) :=
      Nat.add_le_add (Nat.mul_le_mul_left _ inside) (by omega)
    _ = (r*(1+4*R^2)+2)*(t+1) := by rw [Nat.add_mul (r*(1+4*R^2)) 2 (t+1), Nat.mul_assoc r]
    _ ≤ (r*(1+4*R^2)+2)*(2*t) := Nat.mul_le_mul_left _ (by omega)
    _ = constant r R*t := by unfold constant; rw [Nat.mul_left_comm, Nat.mul_assoc]

/-- At every large enough n, choose two orders for which the block degree
    bound is at most an explicit constant times the integer cube root. -/
theorem available (s r n : Nat) (big : ((order s 0)^2)^3 ≤ n) :
    ∃ t a b, t^3 ≤ n ∧ n < (t+1)^3 ∧ order s a ≤ t ∧ (order s b)^2 ≤ t ∧
      r*(t+1+2*count n (order s a) (order s b)) + leftover n (order s a) (order s b)
      ≤ constant r (ratio s)*t := by
  obtain ⟨t,bot,top⟩ := cube_root n
  -- If t were below q₀² then n < (t+1)³ ≤ q₀⁶, contradicting big.
  have start : (order s 0)^2 ≤ t := by
    apply Nat.le_of_not_gt
    intro h
    have : (t+1)^3 ≤ ((order s 0)^2)^3 := Nat.pow_le_pow_left h 3
    omega
  have pos := Nat.lt_of_lt_of_le (Nat.pow_pos (large _ _)) start
  obtain ⟨a,b,qa,qb,ha,hb⟩ := bracket s t start
  obtain ⟨hk,hl⟩ := greedy top qa qb ha hb
  exact ⟨t,a,b,bot,top,qa,ha,scale_bound pos (Nat.le_refl _) hk hl⟩

end Bounds
