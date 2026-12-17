import Join
import Rows
import Rank

/-! Paper · Exhaustion and the extremal classes

Work by contradiction. A packing of size 25 supplies a list with 24 remaining shifts by
rerank. The live-mask hypothesis in walk keeps all these shifts available. fits supplies
the next deadline, visited selects the next branch, and row_mem preserves the rest. A
completed path would return false.
-/

namespace CyclicPacking.Kernel539
set_option autoImplicit false
set_option maxHeartbeats 1500000
set_option exponentiation.threshold 1200
set_option maxRecDepth 8192

/-- Acceptance visits every live bit. No correctness assumption on guess:
    toggling any other bit leaves the bit under consideration unchanged. -/
theorem visited {fuel m : Nat} {f : Nat → Bool} (pass : visit f fuel m = true)
    {d : Nat} (live : m.testBit d = true) : f d = true := by
  have nz : m ≠ 0 := by
    intro h
    simp [h] at live
  induction fuel generalizing m with
  | zero =>
    change Nat.beq m 0 = true at pass
    exact False.elim (nz (Nat.beq_eq.mp pass))
  | succ k ih =>
    rw [visit_step] at pass
    rcases (Bool.or_eq_true _ _).mp pass with stop | more
    · exact False.elim (nz (Nat.beq_eq.mp stop))
    have step := (Bool.and_eq_true _ _).mp more
    by_cases h : guess m = d
    · exact h ▸ step.1
    · have kept : (m ^^^ (1 <<< guess m)).testBit d = true := by
        simp [Nat.testBit_xor, Nat.shiftLeft_eq, Nat.testBit_two_pow, h, live]
      exact ih step.2 kept (fun e => by simp [e] at kept)

theorem fits {i x : Nat} (bound : 25 * ((44*x)%1180) ≤ 1180*i) :
    (budget i).testBit (rk x) = true := by
  simp only [budget, Nat.shiftLeft_eq, Nat.one_mul, Nat.testBit_two_pow_sub_one,
    decide_eq_true_eq, rk]
  have h := WindowSearch.scale x
  unfold WindowSearch.raw WindowSearch.proj at h
  omega

/-- Any legal remaining list survives the mask and deadline tests. -/
theorem walk {n i m : Nat} {xs : List Nat}
    (len : xs.length = n)
    (small : ∀ x ∈ xs, x < 1180)
    (pairs : xs.Pairwise (fun x y => rk x < rk y ∧
        ¬ Forbidden 1180 C59 (gap 1180 y x)))
    (due : ∀ (j : Nat) (hj : j < xs.length),
        25 * ((44*xs[j])%1180) ≤ 1180*(i+j))
    (live : ∀ x ∈ xs, m.testBit (rk x) = true)
    (cl : closed n i m = true) : False := by
  induction n generalizing i m xs with
  | zero =>
    change false = true at cl
    contradiction
  | succ n ih =>
    cases xs with
    | nil => simp at len
    | cons x ys =>
      obtain ⟨head,tail⟩ := List.pairwise_cons.mp pairs
      have hx := small x (by simp)
      have cap := fits (x := x) (i := i) (due 0 (by simp))
      change visit (branch n i m) 1180 (m &&& budget i) = true at cl
      -- Apply the success of the parent to the next shift in the hypothetical packing.
      have step := visited cl (d := rk x)
        (by rw [Nat.testBit_and, live x (by simp), cap]; rfl)
      refine ih (xs := ys) (m := m &&& adj (rk x)) (i := i+1)
        (by simpa using len) (fun y hy => small y (List.mem_cons_of_mem _ hy))
        tail ?_ ?_ step
      · intro j hj
        have h := due (j+1) (by simpa using hj)
        rw [List.getElem_cons_succ] at h
        rwa [show i+1+j = i+(j+1) by omega]
      · intro y hy
        have hm := List.mem_cons_of_mem x hy
        have h := head y hy
        rw [Nat.testBit_and, live y hm, row_mem hx (small y hm) h.1 h.2]
        rfl

theorem upperIf (exhaust : closed 24 1 (adj 0 &&& (2^1180 - 1)) = true) :
    ¬ ExistsPacking 25 := by
  intro pack
  obtain ⟨xs,len,small,pairs,due⟩ := rerank pack
  obtain ⟨first,tail⟩ := List.pairwise_cons.mp pairs
  refine walk len (fun x hx => small x (List.mem_cons_of_mem _ hx)) tail due ?_ exhaust
  intro x hx
  have h := first x hx
  have here := row_mem (x := 0) (by decide)
    (small x (List.mem_cons_of_mem _ hx)) h.1 h.2
  have limit : rk x < 1180 := by
    have e := WindowSearch.scale x
    unfold WindowSearch.raw WindowSearch.proj at e
    unfold rk
    omega
  change (adj 0).testBit (rk x) = true at here
  rw [Nat.testBit_and, here, Nat.testBit_two_pow_sub_one, decide_eq_true limit]
  rfl

theorem maximumIf (none : ¬ ExistsPacking 25) :
    ExistsPacking 24 ∧ ∀ k : Nat, ExistsPacking k → k ≤ 24 := by
  refine ⟨lower,?_⟩
  rintro k ⟨B,len,can,pack⟩
  apply Nat.le_of_not_gt
  intro h
  -- Taking the first 25 distinct shifts preserves both the range and disjointness conditions.
  have sub := List.take_sublist 25 B
  exact none ⟨B.take 25, by rw [List.length_take]; omega,
    ⟨sub.nodup can.1,fun x hx => can.2 x (sub.subset hx)⟩,
    fun x hx y hy => pack x (sub.subset hx) y (sub.subset hy)⟩

#print axioms upperIf
#print axioms maximumIf
end CyclicPacking.Kernel539
