import Branch

/-! Paper · Formal verification and reproduction

A generated parent proof uses split once, then push once per eligible child and done on
the empty remainder. Each push requires a proof of the chosen child and of the rest. A
missing child leaves an obligation. The masks and child indices are compared by
reduction, so a Python list of children is never a premise.
-/

namespace CyclicPacking.Kernel539
set_option autoImplicit false
set_option maxRecDepth 8192

/-- All four tie coordinates are affordable at the projection deadline. -/
def budget (i : Nat) := (1 <<< (4 * (1 + 295*i/25))) - 1
noncomputable def branch (n i m d : Nat) := closed n (i+1) (m &&& adj d)

theorem split (n i m : Nat) (ok : visit (branch n i m) 1180 (m &&& budget i) = true) :
    closed (n+1) i m = true := ok

private theorem combine (a b c : Bool) :
    Bool.rec (motive := fun _ => Bool)
      (Bool.rec (motive := fun _ => Bool) false c b) true a = (a || (b && c)) := by
  cases a <;> cases b <;> rfl

theorem visit_step (f : Nat → Bool) (k m : Nat) :
    visit f (k+1) m = ((Nat.beq m 0) || (f (guess m) &&
       visit f k (m ^^^ (1 <<< guess m)))) :=
  combine (Nat.beq m 0) (f (guess m)) (visit f k (m ^^^ (1 <<< guess m)))

/-- The subgoals explicitly follow both the selected child and the residual mask. -/
theorem push (f : Nat → Bool) (k m : Nat)
    (yes : f (guess m) = true)
    (rest : visit f k (m ^^^ (1 <<< guess m)) = true) :
    visit f (k+1) m = true := by
  rw [visit_step, yes, rest]
  simp

theorem done (f : Nat → Bool) (k : Nat) : visit f k 0 = true := by
  cases k with
  | zero => rfl
  | succ k => rw [visit_step]; rfl

end CyclicPacking.Kernel539
