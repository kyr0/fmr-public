import Search
/-! Paper · Exhaustion and the extremal classes

A one-step search distinguishes a shift beyond today’s deadline from one
that is already eligible. The second test guards against silently accepting
a branch when the traversal runs out of steps before its mask is empty.
These test the earlier comparison procedure. -/
namespace CyclicPacking.WindowSearch
set_option autoImplicit false
set_option maxHeartbeats 6000000
set_option maxRecDepth 8192

/-- At index 1, raw 1 = 44 fits but raw 2 = 88 does not. The restricted
    masks contain respectively shift 2, shift 1, and both shifts. -/
theorem oneStep : closed 1 1 4 = true ∧ closed 1 1 2 = false ∧ closed 1 1 6 = false := by
  decide +kernel

/-- Running out of enumeration fuel with a nonempty mask must fail. -/
theorem noSkip : visit 0 1 (fun _ => true) = false := by decide +kernel

#print axioms oneStep
#print axioms noSkip
end CyclicPacking.WindowSearch
