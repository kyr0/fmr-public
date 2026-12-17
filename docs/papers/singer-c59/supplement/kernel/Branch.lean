import Core539

/-! Paper · Exhaustion and the extremal classes

Read closed n i m as the question whether the current mask m rules out n more choices
starting at index i. Zero remaining choices means a packing has already been found,
hence false. With choices left and an empty mask, the branch closes. The raw recursors
below implement Boolean conjunction with early exit. Join.lean states their ordinary
Boolean equations.
-/

namespace CyclicPacking.Kernel539
set_option autoImplicit false

/-- Try one bit and recurse on the mask with just this bit flipped.
    Success always requires an empty mask at the end of the visit. -/
-- Each step either sees an empty mask or checks one child and the residual mask. No fuel with live bits means failure.
noncomputable def visit (f : Nat → Bool) : Nat → Nat → Bool :=
 Nat.rec (motive := fun _ => Nat → Bool) (fun m => Nat.beq m 0)
 (fun _ next m => Bool.rec (motive := fun _ => Bool) (Bool.rec (motive := fun _ => Bool) false (next (Nat.xor m (Nat.shiftLeft 1 (guess m)))) (f (guess m))) true (Nat.beq m 0))
/-- Success means no continuation with n additional shifts from index i.
    The limit on the next rank does not restrict subsequent ranks. -/
noncomputable def closed : Nat → Nat → Nat → Bool :=
 Nat.rec (motive := fun _ => Nat → Nat → Bool) (fun _ _ => false)
 (fun _ next i m => visit (fun d => next (Nat.add i 1) (Nat.land m (adj d))) 1180
    (Nat.land m (Nat.sub (Nat.shiftLeft 1 (Nat.mul 4 (Nat.add 1 (Nat.div (Nat.mul 295 i) 25)))) 1)))
end CyclicPacking.Kernel539
