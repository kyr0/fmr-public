import Std

/-!
## Counting finite covers in §§1, 3 and 5

The paper counts vertices and residues. Lean represents them by lists.
`Nodup` says each entry occurs at most once, `⊆` concerns membership alone,
and `Perm` permits reordering with multiplicities unchanged.

For (2) in “The degree problem” and (10) in “Degree control under recoloring”,
only the list being bounded needs distinct entries. Its cover may count a
vertex more than once, for example when two walks have the same endpoint.
“Disjointness under multiplication” also uses the equality case.
-/
namespace Cover
set_option autoImplicit false

-- Match each entry on the left with one occurrence on the right.
theorem cover {α : Type} [DecidableEq α] {xs ys : List α} (nd : xs.Nodup) (sub : xs ⊆ ys) :
    xs.length ≤ ys.length ∧ (xs.length = ys.length → xs.Perm ys) := by
  induction xs generalizing ys with
  | nil => exact ⟨Nat.zero_le _,fun h => by rw [List.eq_nil_of_length_eq_zero h.symm]⟩
  | cons a xs ih =>
    obtain ⟨seen,ss⟩ := List.cons_subset.mp sub
    obtain ⟨fresh,tail⟩ := List.nodup_cons.mp nd
    -- Erasing a costs exactly one place and leaves every later match intact.
    have inside : xs ⊆ ys.erase a := by
      intro b hb
      have ne : b ≠ a := fun e => fresh (e ▸ hb)
      exact (List.mem_erase_of_ne ne).mpr (ss hb)
    obtain ⟨bound,same⟩ := ih tail inside
    have len := List.length_erase_of_mem seen
    have pos := List.length_pos_iff.mpr (List.ne_nil_of_mem seen)
    refine ⟨by simp; omega, ?_⟩
    intro eq
    have e : xs.length = (ys.erase a).length := by simp at eq; omega
    exact (List.Perm.cons a (same e)).trans (List.perm_cons_erase seen).symm


-- §3, (7). An injective self-map sends a complete enumeration to a
-- permutation. Sidon.transport uses this to pull back any target difference.
theorem onto {α : Type} [DecidableEq α] (elems : List α) (nd : elems.Nodup)
    (all : ∀ a, a ∈ elems) (f : α → α) (inj : ∀ x y, f x = f y → x = y) (a : α) :
    ∃ x, f x = a := by
  have nodup : (elems.map f).Nodup := by
    apply List.pairwise_map.mpr
    exact List.Pairwise.imp (fun ne eq => ne (inj _ _ eq)) nd
  have sub : elems.map f ⊆ elems := fun x _ => all x
  have perm := (cover nodup sub).2 (List.length_map f)
  obtain ⟨x, _, h⟩ := List.mem_map.mp (perm.mem_iff.mpr (all a))
  exact ⟨x,h⟩

end Cover
