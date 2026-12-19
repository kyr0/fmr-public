import Search

/-! Paper · Exhaustion and the extremal classes

The original search only needs a one-sided invariant. Every legal continuation must be
represented by a bit. Extra bits cost work but cannot create a false exclusion. Theorem
walk carries this invariant down a hypothetical packing until a successful search
contradicts its length.
-/
namespace CyclicPacking.WindowSearch
set_option autoImplicit false
set_option maxHeartbeats 3000000

theorem bit_of_mem {p : Nat → Bool} {xs : List Nat} {x : Nat}
    (mem : x ∈ xs) (yes : p x = true) : (bits p xs).testBit x = true := by
  induction xs with
  | nil => simp at mem
  | cons y ys ih =>
    rw [bits]
    split
    · rw [mark_bit]
      rcases List.mem_cons.mp mem with e|tail
      · exact Or.inr e.symm
      · exact Or.inl (ih tail)
    · rename_i h
      exact ih ((List.mem_cons.mp mem).resolve_left (fun e => h (e ▸ yes)))

theorem indexed {α : Type} [Inhabited α] (f : Nat → α) {n i : Nat} (hi : i < n) :
    ((List.range n).map f).toArray[i]! = f i := by
  have b : i < ((List.range n).map f).toArray.size := by simpa using hi
  rw [getElem!_pos _ i b, List.getElem_toArray, List.getElem_map, List.getElem_range]

theorem allow {d : Nat} (lt : d < 1180) (ok : ¬Forbidden 1180 C59 d) :
    permissions[d]! = true := by
  rw [permissions, indexed _ lt]
  simpa [List.any_eq_true,
    beq_iff_eq, Forbidden] using ok

theorem row_mem {x y : Nat} (hx : x < 1180) (hy : y < 1180) (h : Later x y) :
    rows[x]!.testBit y = true := by
  rw [rows, indexed _ hx,afterRow]
  apply bit_of_mem (List.mem_range.mpr hy)
  exact Bool.and_eq_true _ _ |>.mpr ⟨decide_eq_true h.1, allow (Nat.mod_lt _ (by decide)) h.2⟩

theorem budget_mem {i y : Nat} (hi : i < 25) (hy : y < 1180)
    (h : 25 * raw y ≤ 1180 * i) : budgets[i]!.testBit y = true := by
  rw [budgets, indexed _ hi,budget]
  exact bit_of_mem (List.mem_range.mpr hy) (decide_eq_true h)

/-- Exhaustion forces the callback to hold on every bit of the incoming mask.
    Correctness of the strategy for choosing a bit is unnecessary here. -/
theorem visited {fuel m : Nat} {f : Nat → Bool} (pass : visit fuel m f = true)
    {d : Nat} (live : m.testBit d = true) : f d = true := by
  have nz : m ≠ 0 := by
    intro h
    simp [h] at live
  induction fuel generalizing m with
  | zero => simp [visit, nz] at pass
  | succ k ih =>
    simp only [visit, Bool.or_eq_true, beq_iff_eq, nz, false_or, Bool.and_eq_true] at pass
    by_cases h : m.log2 = d
    · exact h ▸ pass.1
    · have kept : (m ^^^ (1 <<< m.log2)).testBit d = true := by
        simp [Nat.testBit_xor, Nat.shiftLeft_eq, Nat.testBit_two_pow, h, live]
      exact ih pass.2 kept (fun e => by simp [e] at kept)

theorem walk {n i m : Nat} {xs : List Nat}
    (len : xs.length = n) (room : n+i ≤ 25)
    (small : ∀ x ∈ xs, x < 1180) (order : xs.Pairwise Later)
    (bound : ∀ (j : Nat) (hj : j < xs.length), 25 * raw xs[j] ≤ 1180 * (i+j))
    (live : ∀ x ∈ xs, m.testBit x = true)
    (cl : closed n i m = true) : False := by
  induction n generalizing i m xs with
  | zero => simp [closed] at cl
  | succ n ih =>
    cases xs with
    | nil => simp at len
    | cons x ys =>
      obtain ⟨head,tail⟩ := List.pairwise_cons.mp order
      have hx := small x (by simp)
      have cap := budget_mem (i := i) (by omega) hx (bound 0 (by simp))
      rw [closed] at cl
      have branch := visited cl (d := x)
        (by rw [Nat.testBit_and, live x (by simp), cap]; rfl)
      refine ih (xs := ys) (by simpa using len) (by omega)
        (fun y hy => small y (List.mem_cons_of_mem _ hy)) tail ?_ ?_ branch
      · intro j hj
        have h := bound (j+1) (by simpa using hj)
        rw [List.getElem_cons_succ] at h
        rwa [show i+1+j = i+(j+1) by omega]
      · intro y hy
        have mem := List.mem_cons_of_mem x hy
        rw [Nat.testBit_and, live y mem, row_mem hx (small y mem) (head y hy)]
        rfl

theorem obstruction (h : exhausted = true) {xs : List Nat} :
    ¬ Window 25 (0 :: xs) := by
  rintro ⟨len,small,order,bound⟩
  obtain ⟨head,tail⟩ := List.pairwise_cons.mp order
  refine walk (n := 24) (i := 1) (m := rows[0]!) (by simpa using len) (by decide)
    (fun x hx => small x (List.mem_cons_of_mem _ hx)) tail ?_ ?_ h
  · intro j hj
    have cap := bound (j+1) (by simpa using hj)
    rw [List.getElem_cons_succ] at cap
    rwa [Nat.add_comm 1 j]
  · intro x hx
    exact row_mem (by decide) (small x (List.mem_cons_of_mem _ hx)) (head x hx)

#print axioms obstruction
end CyclicPacking.WindowSearch
