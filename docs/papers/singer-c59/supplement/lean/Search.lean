import Window

/-! Paper · Exhaustion and the extremal classes

This is the original implementation, retained for comparison. Rows enforce order and
disjointness. Budgets restrict the next index only. Intersecting the child's full mask
with today's budget would wrongly drop candidates that become eligible later. The new
proof uses kernel/Branch.lean.
-/
namespace CyclicPacking.WindowSearch
set_option autoImplicit false
set_option maxHeartbeats 3000000
set_option maxRecDepth 8192

/-- Precompute the 1180 literal tile tests once, then construct the rows in Lean.
    All indexing facts are proved in Soundness. -/
def permissions : Array Bool := ((List.range 1180).map fun d =>
  !(C59.any fun e => C59.any fun c => d == gap 1180 e c)).toArray

def bits (p : Nat → Bool) : List Nat → Nat
  | [] => 0
  | x :: xs => if p x then mark (bits p xs) x else bits p xs

def afterBit (x y : Nat) : Bool :=
  decide (raw x < raw y ∨ (raw x = raw y ∧ x < y)) && permissions[gap 1180 y x]!

def afterRow (x : Nat) : Nat := bits (afterBit x) (List.range 1180)
def rows : Array Nat := ((List.range 1180).map afterRow).toArray
def budget (i : Nat) : Nat := bits (fun y => decide (25 * raw y ≤ 1180*i)) (List.range 1180)
def budgets : Array Nat := ((List.range 25).map budget).toArray

/-- Require eventual exhaustion, even if a suggested index were wrong. -/
def visit : Nat → Nat → (Nat → Bool) → Bool
  | 0, m, _ => m == 0
  | n+1, m, f =>
    m == 0 || (f m.log2 && visit n (m ^^^ (1 <<< m.log2)) f)

/-- n further shifts starting at path index i are impossible in mask m. -/
def closed : Nat → Nat → Nat → Bool
  | 0, _, _ => false
  | n+1, i, m =>
    visit 1180 (m &&& budgets[i]!) fun d =>
      closed n (i+1) (m &&& rows[d]!)

def exhausted := closed 24 1 rows[0]!

end CyclicPacking.WindowSearch
