import Blocks

/-!
## §1. Counting paths from a fixed vertex in every color

The count following (2) uses failed insertions in every color. As in
`Blocks.lower`, the lists `nb u` need only cover the neighbors of u.
For the paper take U to enumerate the vertices, nb to list each neighbor
once and D to be the maximum degree. Co-criticality rules out each of
the particular insertions that keep every old color fixed.
-/
namespace Paths
open Blocks
set_option autoImplicit false

variable {V : Type} {r : Nat}

private theorem split_length (L : List V) (p : V → Bool) :
    (L.filter p).length + (L.filter (fun v => !p v)).length = L.length := by
  induction L with
  | nil => rfl
  | cons a t ih =>
    cases h : p a <;> simp [h] <;> omega

variable (G : Graph V r)

/-- If each color needs N endpoints and each first step accounts for at most K,
    the first steps for distinct colors can be charged to disjoint sublists. -/
private theorem count_colors (x : V) (N K : Nat)
    (bound : ∀ (i : Fin r) (S : List V), (∀ a, G.edge i x a → a ∈ S) →
      N ≤ (neighbors G S i x).length * K)
    (C : List (Fin r)) (nd : C.Nodup) (L : List V)
    (cover : ∀ i ∈ C, ∀ a, G.edge i x a → a ∈ L) :
    C.length * N ≤ L.length * K := by
  classical
  induction C generalizing L with
  | nil => simp
  | cons i C ih =>
    obtain ⟨fresh,tail⟩ := List.nodup_cons.mp nd
    let p := fun a => decide (G.edge i x a)
    let rest := L.filter (fun a => !p a)
    have first : N ≤ (L.filter p).length * K := bound i L (cover i List.mem_cons_self)
    have others : C.length * N ≤ rest.length * K := by
      apply ih tail
      intro j hj a e
      have ne : ¬ G.edge i x a := fun h => fresh ((G.unique _ _ _ _ e h) ▸ hj)
      exact List.mem_filter.mpr ⟨cover j (List.mem_cons_of_mem _ hj) _ e, by simp [p,ne]⟩
    have split : (L.filter p).length + rest.length = L.length := split_length L p
    rw [List.length_cons, Nat.succ_mul, ← split, Nat.add_mul]
    omega

/-- Count the paths of §1, omitting immediate reversals at both intermediate
    vertices. The same hypotheses also give the displayed cubic estimate below. -/
theorem nonbacktracking (free : Free G)
    (blocked : ∀ (i : Fin r) x y (m : Missing G x y), ¬ Free (Blocks.insert G i x y m))
    (U : List V) (nd : U.Nodup) (x : V) (nb : V → List V) (D : Nat)
    (all : ∀ i u v, G.edge i u v → v ∈ nb u) (cap : ∀ u, (nb u).length ≤ D) :
    r * (U.length - 1 - D) ≤ D * (D - 1)^2 := by
  classical
  apply Nat.le_trans _ (Nat.mul_le_mul_right _ (cap x))
  suffices h : (List.finRange r).length * (U.length - 1 - D) ≤
      (nb x).length * (D - 1)^2 by simpa using h
  refine count_colors G x _ _ ?_ _ (Cyclic.roster r) _ (fun i _ => all i x)
  intro i S first
  -- Follow edges of color i. Symmetry guarantees that the predecessor
  -- occurs, so erasing it saves one choice even for lists with repeats.
  let step := fun u v => (neighbors G (nb v) i v).erase u
  have size (u v : V) (e : G.edge i u v) : (step u v).length ≤ D - 1 := by
    have rev := G.symm _ _ _ e
    have back : u ∈ neighbors G (nb v) i v :=
      (mem_neighbors _ _ _ _ _).mpr ⟨all _ _ _ rev,rev⟩
    have le : (neighbors G (nb v) i v).length ≤ D :=
      Nat.le_trans (List.length_filter_le _ _) (cap v)
    unfold step
    rw [List.length_erase_of_mem back]
    exact Nat.sub_le_sub_right le 1
  have forward (u v w : V) (ne : w ≠ u) (e : G.edge i v w) : w ∈ step u v :=
    (List.mem_erase_of_ne ne).mpr ((mem_neighbors _ _ _ _ _).mpr ⟨all _ _ _ e,e⟩)
  let ends := fun a => (step x a).flatMap (step a)
  let A := neighbors G S i x
  have sub : U ⊆ x :: (nb x ++ A.flatMap ends) := by
    intro y hy
    by_cases same : y = x
    · exact List.mem_cons.mpr (Or.inl same)
    apply List.mem_cons_of_mem
    apply List.mem_append.mpr
    by_cases near : y ∈ nb x
    · exact Or.inl near
    have miss : Missing G x y := ⟨Ne.symm same,fun j e => near (all j _ _ e)⟩
    obtain ⟨a,b,xa,ab,last⟩ := obstruction G free i x y miss (blocked i x y miss)
    -- If b = x or y = a then xy was already an edge.
    have bx : b ≠ x := fun h => miss.2 i (h ▸ last)
    have ya : y ≠ a := fun h => miss.2 i (h.symm ▸ xa)
    have ha : a ∈ A := (mem_neighbors _ _ _ _ _).mpr ⟨first _ xa,xa⟩
    exact Or.inr (List.mem_flatMap.mpr ⟨a,ha,List.mem_flatMap.mpr
      ⟨b,forward _ _ _ bx ab,forward _ _ _ ya last⟩⟩)
  have total : (A.flatMap ends).length ≤ A.length * (D - 1)^2 := by
    apply flat_bound
    intro a ha
    have xa := ((mem_neighbors _ _ _ _ _).mp ha).2
    rw [Nat.pow_two]
    apply Nat.le_trans _ (Nat.mul_le_mul_right _ (size x a xa))
    apply flat_bound
    intro b hb
    exact size a b ((mem_neighbors _ _ _ _ _).mp (List.mem_of_mem_erase hb)).2
  have order := (Cover.cover nd sub).1
  rw [List.length_cons, List.length_append] at order
  have deg := cap x
  change U.length - 1 - D ≤ A.length * (D - 1)^2
  omega

/-- §1, immediately after (2). Every missing pair needs a path in every color. -/
theorem lower (free : Free G)
    (blocked : ∀ (i : Fin r) x y (m : Missing G x y), ¬ Free (Blocks.insert G i x y m))
    (U : List V) (nd : U.Nodup) (x : V) (nb : V → List V) (D : Nat)
    (all : ∀ i u v, G.edge i u v → v ∈ nb u) (cap : ∀ u, (nb u).length ≤ D) :
    r * (U.length - 1 - D) ≤ D^3 := by
  apply Nat.le_trans (nonbacktracking G free blocked U nd x nb D all cap)
  rw [Nat.pow_succ D 2, Nat.mul_comm (D^2)]
  exact Nat.mul_le_mul_left D (Nat.pow_le_pow_left (Nat.sub_le D 1) 2)

end Paths
