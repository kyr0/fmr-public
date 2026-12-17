import Singer

/-! Paper · A common origin for all prefix bounds

A window is a translated and ordered packing. At index i the deadline is k times raw at
most 1180 times i. Here raw is four times the paper's projection p. The second
comparison in Later allows equal projections while keeping distinct shifts in increasing
order.
-/

namespace CyclicPacking.WindowSearch
set_option autoImplicit false

def raw (x : Nat) : Nat := (44*x)%1180

def Later (x y : Nat) : Prop :=
  (raw x < raw y ∨ (raw x = raw y ∧ x < y)) ∧ ¬ Forbidden 1180 C59 (gap 1180 y x)

/-- A list of k shifts corresponds to depth k-1. The root condition is imposed separately. -/
def Window (k : Nat) (path : List Nat) : Prop :=
  path.length = k ∧ (∀ x ∈ path, x < 1180) ∧ path.Pairwise Later ∧
  ∀ (i : Nat) (hi : i < path.length), k * raw path[i] ≤ 1180 * i

end CyclicPacking.WindowSearch
