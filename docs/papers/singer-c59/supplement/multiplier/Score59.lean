import Std

/-! Compute the C59 projection scores for all multipliers from 1 through 590.
Build with Lean 4.19.0 using
    lean -j1 -DElab.async=false -DwarningAsError=true Score59.lean
The mask takes the union of the 400 directed differences, with zero
removed when reading the set bits. The kernel checks the tabulated
offsets against this calculation before using them to accelerate the sum.
The comparison proves the first two places for this arithmetic criterion.
It makes no assertion about the search cost or packing number. -/
namespace C59Score

set_option autoImplicit false
set_option maxHeartbeats 20000000
set_option maxRecDepth 8192

def tile : List Nat :=
  [0, 52, 141, 247, 301, 323, 351, 384, 434, 485,
   643, 670, 730, 839, 861, 896, 932, 1048, 1072, 1154]

def mask : Nat :=
  tile.foldr (fun x z => tile.foldr
    (fun y w => w ||| (1 <<< ((1180+x-y)%1180))) z) 0

def forbidden : List Nat :=
  (List.range 1180).filter fun d => d != 0 && mask.testBit d

/-- Saturating subtraction implements the minimum, as checked below. -/
def distance (m d : Nat) : Nat :=
  let r := (m*d)%1180
  r - (r - (1180-r))

theorem distance_eq (m d : Nat) :
    distance m d = min ((m*d)%1180) (1180-((m*d)%1180)) := by
  have h (r : Nat) : r - (r - (1180-r)) = min r (1180-r) := by omega
  exact h ((m*d)%1180)

def score (m : Nat) : Nat :=
  forbidden.foldr (fun d s => distance m d + s) 0

private def offsets : List Nat :=
  [22, 24, 26, 27, 28, 33, 35, 36, 50, 51, 52, 54, 57, 60, 61,
   71, 76, 78, 82, 83, 87, 89, 93, 101, 104, 106, 108, 109, 111, 116,
   131, 132, 133, 134, 137, 140, 141, 152, 158, 160, 162, 166, 167, 169, 176,
   182, 184, 185, 187, 191, 195, 196, 202, 209, 210, 211, 218, 222, 226, 233,
   236, 238, 243, 245, 247, 248, 249, 253, 258, 259, 262, 271, 273, 284, 286,
   289, 292, 293, 296, 299, 300, 301, 315, 318, 319, 320, 323, 327, 332, 336,
   341, 342, 344, 346, 347, 349, 351, 354, 355, 369, 371, 376, 377, 378, 379,
   382, 384, 389, 393, 396, 402, 405, 407, 409, 410, 411, 423, 424, 425, 427,
   429, 431, 433, 434, 447, 450, 455, 459, 460, 462, 477, 482, 483, 484, 485,
   488, 492, 495, 498, 502, 510, 511, 512, 516, 529, 531, 537, 538, 542, 545,
   548, 549, 560, 562, 563, 566, 571, 573, 581, 585, 587, 588, 589, 591, 592,
   593, 595, 599, 607, 609, 614, 617, 618, 620, 631, 632, 635, 638, 642, 643,
   649, 651, 664, 668, 669, 670, 678, 682, 685, 688, 692, 695, 696, 697, 698,
   703, 718, 720, 721, 725, 730, 733, 746, 747, 749, 751, 753, 755, 756, 757,
   769, 770, 771, 773, 775, 778, 784, 787, 791, 796, 798, 801, 802, 803, 804,
   809, 811, 825, 826, 829, 831, 833, 834, 836, 838, 839, 844, 848, 853, 857,
   860, 861, 862, 865, 879, 880, 881, 884, 887, 888, 891, 894, 896, 907, 909,
   918, 921, 922, 927, 931, 932, 933, 935, 937, 942, 944, 947, 954, 958, 962,
   969, 970, 971, 978, 984, 985, 989, 993, 995, 996, 998, 1004, 1011, 1013, 1014,
   1018, 1020, 1022, 1028, 1039, 1040, 1043, 1046, 1047, 1048, 1049, 1064, 1069, 1071, 1072,
   1074, 1076, 1079, 1087, 1091, 1093, 1097, 1098, 1102, 1104, 1109, 1119, 1120, 1123, 1126,
   1128, 1129, 1130, 1144, 1145, 1147, 1152, 1153, 1154, 1156, 1158]

private theorem tabulate : forbidden = offsets := by decide +kernel

def fast (m : Nat) : Nat :=
  offsets.foldr (fun d s => distance m d + s) 0

def check (j : Nat) : Bool :=
  let m := j+1
  decide (m = 44 ∨ m = 531 ∨ 79768 < fast m)

theorem sizes : forbidden.length = 326 ∧ score 44 = 71504 ∧ score 531 = 79768 := by
  unfold score
  rw [tabulate]
  decide +kernel

/-- Evaluate at most twenty multipliers per kernel reduction. -/
private def chunk (n : Nat) : Bool :=
  (List.range (min 20 (590-20*n))).all fun j => check (20*n+j)

private theorem block0 : chunk 0 = true := by decide +kernel
private theorem block1 : chunk 1 = true := by decide +kernel
private theorem block2 : chunk 2 = true := by decide +kernel
private theorem block3 : chunk 3 = true := by decide +kernel
private theorem block4 : chunk 4 = true := by decide +kernel
private theorem block5 : chunk 5 = true := by decide +kernel
private theorem block6 : chunk 6 = true := by decide +kernel
private theorem block7 : chunk 7 = true := by decide +kernel
private theorem block8 : chunk 8 = true := by decide +kernel
private theorem block9 : chunk 9 = true := by decide +kernel
private theorem block10 : chunk 10 = true := by decide +kernel
private theorem block11 : chunk 11 = true := by decide +kernel
private theorem block12 : chunk 12 = true := by decide +kernel
private theorem block13 : chunk 13 = true := by decide +kernel
private theorem block14 : chunk 14 = true := by decide +kernel
private theorem block15 : chunk 15 = true := by decide +kernel
private theorem block16 : chunk 16 = true := by decide +kernel
private theorem block17 : chunk 17 = true := by decide +kernel
private theorem block18 : chunk 18 = true := by decide +kernel
private theorem block19 : chunk 19 = true := by decide +kernel
private theorem block20 : chunk 20 = true := by decide +kernel
private theorem block21 : chunk 21 = true := by decide +kernel
private theorem block22 : chunk 22 = true := by decide +kernel
private theorem block23 : chunk 23 = true := by decide +kernel
private theorem block24 : chunk 24 = true := by decide +kernel
private theorem block25 : chunk 25 = true := by decide +kernel
private theorem block26 : chunk 26 = true := by decide +kernel
private theorem block27 : chunk 27 = true := by decide +kernel
private theorem block28 : chunk 28 = true := by decide +kernel
private theorem block29 : chunk 29 = true := by decide +kernel

private theorem allBlocks {n : Nat} (hn : n < 30) : chunk n = true := by
  have cases : n = 0 ∨ n = 1 ∨ n = 2 ∨ n = 3 ∨ n = 4 ∨
      n = 5 ∨ n = 6 ∨ n = 7 ∨ n = 8 ∨ n = 9 ∨
      n = 10 ∨ n = 11 ∨ n = 12 ∨ n = 13 ∨ n = 14 ∨
      n = 15 ∨ n = 16 ∨ n = 17 ∨ n = 18 ∨ n = 19 ∨
      n = 20 ∨ n = 21 ∨ n = 22 ∨ n = 23 ∨ n = 24 ∨
      n = 25 ∨ n = 26 ∨ n = 27 ∨ n = 28 ∨ n = 29 := by omega
  rcases cases with rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl
  · exact block0
  · exact block1
  · exact block2
  · exact block3
  · exact block4
  · exact block5
  · exact block6
  · exact block7
  · exact block8
  · exact block9
  · exact block10
  · exact block11
  · exact block12
  · exact block13
  · exact block14
  · exact block15
  · exact block16
  · exact block17
  · exact block18
  · exact block19
  · exact block20
  · exact block21
  · exact block22
  · exact block23
  · exact block24
  · exact block25
  · exact block26
  · exact block27
  · exact block28
  · exact block29

theorem ranking {m : Nat} (lo : 1 ≤ m) (hi : m ≤ 590) :
    score 44 = 71504 ∧ score 531 = 79768 ∧
    (m ≠ 44 → m ≠ 531 → 79768 < score m) := by
  refine ⟨sizes.2.1, sizes.2.2, ?_⟩
  intro h44 h531
  have hb := allBlocks (n := (m-1)/20) (by omega)
  unfold chunk at hb
  have h := List.all_eq_true.mp hb ((m-1)%20) (List.mem_range.mpr (by omega))
  change check (20*((m-1)/20)+(m-1)%20) = true at h
  rw [Nat.div_add_mod] at h
  unfold check at h
  simp only [Nat.sub_add_cancel lo, decide_eq_true_eq] at h
  unfold score
  rw [tabulate]
  exact (h.resolve_left h44).resolve_left h531

#print axioms distance_eq
#print axioms sizes
#print axioms ranking

end C59Score
