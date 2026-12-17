import Packing

/-! Paper · The packing problem

C59 is the literal input to the theorem. Its field construction is checked separately in
derive_tile.py. B24 lists a witness. Read formula to see its six-by-four structure, then
verified24 for the 480 occupied cells. The witness alone gives only a lower bound.
-/

namespace CyclicPacking
set_option autoImplicit false
set_option maxRecDepth 8192
set_option maxHeartbeats 600000

/-- Twenty marks represented by residues in the cyclic group of order 1180. -/
def C59 : List Nat := [0, 52, 141, 247, 301, 323, 351, 384, 434, 485,
  643, 670, 730, 839, 861, 896, 932, 1048, 1072, 1154]

def B24 : List Nat := [0, 13, 34, 44, 264, 274, 295, 308, 329, 339, 559, 569,
  590, 603, 624, 634, 854, 864, 885, 898, 919, 929, 1149, 1159]

theorem formula : B24 = ([0,295,590,885] : List Nat).flatMap
    (fun t => [0,13,34,44,264,274].map (· + t)) := by decide +kernel

/-- Existence of a family of k disjoint translates of C59. -/
def ExistsPacking (k : Nat) : Prop :=
  ∃ B, B.length = k ∧ Canonical 1180 B ∧ Packing 1180 C59 B

theorem tile : Canonical 1180 C59 ∧ C59.length = 20 :=
  ⟨(bounds_iff 1180 C59).mp (by decide +kernel),rfl⟩

theorem decision (k : Nat) :
    ExistsPacking k ↔ ∃ B, check 1180 20 k C59 B = true := by
  constructor
  · rintro ⟨B,h,can,pack⟩
    exact ⟨B,(check_iff 1180 20 k C59 B).mpr ⟨by decide,tile.2,h,tile.1,can,pack⟩⟩
  · rintro ⟨B,ok⟩
    obtain ⟨_,_,h,_,can,pack⟩ := (check_iff 1180 20 k C59 B).mp ok
    exact ⟨B,h,can,pack⟩

theorem baseline : check 1180 20 24 C59 B24 = true := by decide +kernel

theorem verified24 :
    C59.length = 20 ∧ B24.length = 24 ∧ Canonical 1180 C59 ∧ Canonical 1180 B24 ∧
    Packing 1180 C59 B24 ∧ Avoids 1180 C59 B24 ∧ Canonical 1180 (cells 1180 C59 B24) ∧
    (cells 1180 C59 B24).length = 480 := checked baseline

theorem lower : ExistsPacking 24 := (decision 24).mpr ⟨B24,baseline⟩

/-- Reject the wrong size, repetition, overlap and a noncanonical shift. -/
theorem controls :
    check 1180 20 25 C59 B24 = false ∧
    check 1180 20 25 C59 (0 :: B24) = false ∧
    check 1180 20 25 C59 (52 :: B24) = false ∧
    check 1180 20 25 C59 (1180 :: B24) = false := by decide +kernel

#print axioms formula
#print axioms tile
#print axioms decision
#print axioms baseline
#print axioms verified24
#print axioms lower
#print axioms controls

end CyclicPacking
