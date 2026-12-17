import Singer

/-!
## Theorem 1. Reading the graph arguments in §§1, 4 and 5

* §4 “From cyclic sets to colored blocks”. `seed` uses Theorem 2 under
  `Singer.BaseSinger` to construct a single admissibly colored block.
* §5 “Degree control under recoloring”. Start again with an arbitrary
  coloring G. The paper supplies `Full` for every block using containment,
  the count (9) and the extremal theorem. `degree` proves (10) under
  these premises. All edge counts here are oriented, twice those in (9).
* §1 “The degree problem”. `lower` proves (2) independently of the block
  construction. It needs one fixed color in which every insertion fails.

Each `Graph` represents one coloring. The paper chooses the maximal
underlying graph, then applies the estimate to any admissible coloring of it.
-/
namespace Blocks
set_option autoImplicit false

variable {V A : Type} {r : Nat}

structure Graph (V : Type) (r : Nat) where
  edge : Fin r → V → V → Prop
  symm : ∀ i x y, edge i x y → edge i y x
  simple : ∀ i x, ¬edge i x x
  unique : ∀ i j x y, edge i x y → edge j x y → i = j

/-- Two distinct vertices cannot have two distinct common neighbors in one color.
    Simplicity rules out any other coincidences among the four vertices. -/
def Free (G : Graph V r) : Prop :=
  ∀ i x y a b, x ≠ y → G.edge i x a → G.edge i y a →
    G.edge i x b → G.edge i y b → a = b

section SumGraph
open Cyclic Singer

-- §4. sep excludes two different colors on the same pair because
-- their membership tests both use the same sum x + y.
def sumGraph {n : Nat} (E : Fin r → Fin n → Prop)
    (sep : ∀ i k, i ≠ k → ∀ z, E i z → E k z → False) : Graph (Fin n) r where
  edge i x y := x ≠ y ∧ E i (x+y)
  symm := by
    rintro i x y ⟨ne,h⟩
    exact ⟨ne.symm, by rwa [ac]⟩
  simple := fun _ _ h => h.1 rfl
  unique := fun i k x y h g => Classical.byContradiction fun ne => sep i k ne _ h.2 g.2

theorem translate {n : Nat} (x y a : Fin n) : diff (x+a) (y+a) = diff x y := by
  rw [deq, ← aa, recover]

theorem sum_free {s j : Nat} (E : Fin r → Singer.V s j → Prop)
    (sep : ∀ i k, i ≠ k → ∀ z, E i z → E k z → False)
    (ok : ∀ i, DifferenceSet s j (E i)) : Free (sumGraph E sep) := by
  intro i x y a b ne xa ya xb yb
  -- The pairs (x+a,y+a) and (x+b,y+b) both represent x−y ≠ 0.
  -- Uniqueness of just their first entries gives x+a = x+b, hence a = b.
  have nz : diff x y ≠ 0 := fun h => ne ((test _ _).mp h)
  obtain ⟨u,v,_,_,_,uniq⟩ := (ok i).2 (diff x y) nz
  have ha := (uniq _ _ xa.2 ya.2 (translate _ _ _)).1
  have hb := (uniq _ _ xb.2 yb.2 (translate _ _ _)).1
  apply cancel x
  rw [ac a, ac b]
  exact ha.trans hb.symm

theorem seed {s j : Nat} (base : BaseSinger s j) (bound : r < 3^s*3) :
    ∃ (d : Singer.V s j → Prop) (G : Graph (Singer.V s j) r),
      DifferenceSet s j d ∧ Family s j r d ∧ Free G ∧
      ∀ i x y, G.edge i x y ↔ x ≠ y ∧ image d i (x+y) := by
  obtain ⟨d,hd,f⟩ := build base r bound
  exact ⟨d,sumGraph _ f.2.2,hd,f,sum_free _ f.2.2 f.1,fun _ _ _ => Iff.rfl⟩

end SumGraph

-- §5, “Equality inside every block”. Taking L to be the colors and f
-- their internal arc counts shows that a deficit in one color would
-- force the total below r*m, even if all other colors reached m.
/-- A uniform upper bound and equality criterion for a finite sum. -/
theorem capacity (L : List A) (f : A → Nat) (m : Nat) (bound : ∀ a ∈ L, f a ≤ m) :
    (L.map f).sum ≤ L.length*m ∧
    (L.length*m ≤ (L.map f).sum → ∀ a ∈ L, f a = m) := by
  induction L with
  | nil => simp
  | cons a t ih =>
    have h := bound a List.mem_cons_self
    obtain ⟨le,eq⟩ := ih (fun b hb => bound b (List.mem_cons_of_mem _ hb))
    simp only [List.map_cons, List.sum_cons, List.length_cons, Nat.succ_mul]
    refine ⟨by omega, ?_⟩
    intro ge b hb
    rcases List.mem_cons.mp hb with rfl|mem
    · omega
    · exact eq (by omega) b mem

theorem flat_bound (L : List A) (f : A → List V) (m : Nat)
    (h : ∀ a ∈ L, (f a).length ≤ m) : (L.flatMap f).length ≤ L.length*m := by
  rw [List.length_flatMap]
  exact (capacity _ _ _ h).1

variable (G : Graph V r)
open Classical in
noncomputable def neighbors (B : List V) (i : Fin r) (x : V) : List V :=
  B.filter (fun y => decide (G.edge i x y))

theorem mem_neighbors (B : List V) (i : Fin r) (x y : V) :
    y ∈ neighbors G B i x ↔ y ∈ B ∧ G.edge i x y := by
  simp [neighbors]

-- Summing over the first endpoint counts both orientations of each edge.
noncomputable def arcs (B : List V) (i : Fin r) :=
  (B.map fun x => (neighbors G B i x).length).sum

/-- Graph consequences of the extremal equality case, for one color. -/
def Geometry (B : List V) (i : Fin r) (d : Nat) : Prop :=
  (∀ x ∈ B, (neighbors G B i x).length ≤ d) ∧
  ∀ x ∈ B, ∀ y ∈ B, x ≠ y → ¬G.edge i x y → ∃ z ∈ B, G.edge i x z ∧ G.edge i y z

/-- Inputs for a block after any admissible extension and recoloring.
    In the paper m = (q+1)(N(q)−1), twice (9), and d ≥ q+1.
    The seed count and edge containment give only a lower bound on the
    total. Füredi's theorem and the polarity argument supply the individual
    upper bounds and the implication from equality to Geometry.
    These are hypotheses here. Different blocks may use different m. -/
def Full (B : List V) (d : Nat) : Prop :=
  B.Nodup ∧ ∃ m, (∀ i, arcs G B i ≤ m) ∧
    r*m ≤ ((List.finRange r).map (arcs G B)).sum ∧
    (∀ i, arcs G B i = m → Geometry G B i d)

-- capacity gives equality, then rigid turns it into Geometry. No edge
-- is assumed to keep its original color.
theorem tight {B : List V} {d : Nat} (full : Full G B d) (i : Fin r) :
    Geometry G B i d := by
  obtain ⟨_,m,bound,ge,rigid⟩ := full
  apply rigid
  apply (capacity (List.finRange r) (arcs G B) m (fun a _ => bound a)).2 _ i (Cyclic.covered i)
  rwa [List.length_finRange]

/-- Any three outside neighbors of a single color contain either a nonedge
    with an internal common neighbor or a triangle. -/
theorem cross {B : List V} {d : Nat} (free : Free G) (full : Full G B d)
    (x : V) (out : x ∉ B) (i : Fin r) : (neighbors G B i x).length ≤ 2 := by
  have nd : (neighbors G B i x).Nodup := full.1.sublist List.filter_sublist
  -- “Neighbors across the boundary”. Any nonadjacent pair would have
  -- common neighbors x outside and z inside. Hence the neighbors form a clique.
  have clique (a b : V) (ha : a ∈ neighbors G B i x) (hb : b ∈ neighbors G B i x)
      (ne : a ≠ b) : G.edge i a b := by
    obtain ⟨aB,xa⟩ := (mem_neighbors _ _ _ _ _).mp ha
    obtain ⟨bB,xb⟩ := (mem_neighbors _ _ _ _ _).mp hb
    apply Classical.byContradiction
    intro miss
    obtain ⟨z,hz,az,bz⟩ := (tight G full i).2 _ aB _ bB ne miss
    have e := free i a b x z ne (G.symm _ _ _ xa) (G.symm _ _ _ xb) az bz
    exact out (e.symm ▸ hz)
  generalize eq : neighbors G B i x = L at nd ⊢
  match L with
  | [] | [_] | [_,_] => simp
  | a::b::c::t =>
    -- If there are three distinct neighbors, a and b have x and c in common.
    have ha : a ∈ neighbors G B i x := by rw [eq]; simp
    have hb : b ∈ neighbors G B i x := by rw [eq]; simp
    have hc : c ∈ neighbors G B i x := by rw [eq]; simp
    simp only [List.nodup_cons, List.mem_cons, not_or] at nd
    have ab : a ≠ b := nd.1.1
    have ac : a ≠ c := nd.1.2.1
    have bc : b ≠ c := nd.2.1.1
    obtain ⟨_,xa⟩ := (mem_neighbors _ _ _ _ _).mp ha
    obtain ⟨_,xb⟩ := (mem_neighbors _ _ _ _ _).mp hb
    obtain ⟨cB,_⟩ := (mem_neighbors _ _ _ _ _).mp hc
    have e := free i a b x c ab (G.symm _ _ _ xa) (G.symm _ _ _ xb)
      (clique a c ha hc ac) (clique b c hb hc bc)
    exact False.elim (out (e.symm ▸ cB))

def Disjoint (B C : List V) := ∀ x ∈ B, x ∉ C

-- Disjointness allows at most one block containing x. Charge d there
-- and at most two per other block. The uniform bound also covers residual x.
theorem per_color {blocks : List (List V)} {d : Nat} (free : Free G)
    (full : ∀ B ∈ blocks, Full G B d) (disj : blocks.Pairwise Disjoint)
    (x : V) (i : Fin r) :
    (blocks.flatMap (fun B => neighbors G B i x)).length ≤ d + 2*blocks.length := by
  induction blocks with
  | nil => simp
  | cons B L ih =>
    obtain ⟨sep,pw⟩ := List.pairwise_cons.mp disj
    have other := fun C h => full C (List.mem_cons_of_mem B h)
    have this := full B List.mem_cons_self
    simp only [List.flatMap_cons, List.length_append, List.length_cons]
    by_cases inside : x ∈ B
    · have a := (tight G this i).1 x inside
      have b := flat_bound L (fun C => neighbors G C i x) 2
        (fun C h => cross G free (other C h) x (sep C h x inside) i)
      omega
    · have a := cross G free this x inside i
      have b := ih other pw
      omega

/-- An arbitrary list of distinct neighbors has length at most the claimed bound.
    The covering assumption permits the list to include all neighbors. -/
theorem degree {blocks : List (List V)} {d : Nat} (free : Free G)
    (full : ∀ B ∈ blocks, Full G B d) (disj : blocks.Pairwise Disjoint)
    (residual : List V) (cover : ∀ y, y ∈ residual ∨ ∃ B ∈ blocks, y ∈ B)
    (x : V) (L : List V) (nd : L.Nodup) (adj : ∀ y ∈ L, ∃ i, G.edge i x y) :
    L.length ≤ r*(d + 2*blocks.length) + residual.length := by
  classical
  let f := fun i : Fin r => blocks.flatMap fun B => neighbors G B i x
  -- Equation (10). Cover the distinct neighbors by concatenating the
  -- r color lists, then append the residual list only once. Here L is
  -- the neighbor list and the paper's L is residual.length.
  have sub : L ⊆ (List.finRange r).flatMap f ++ residual := by
    intro y hy
    apply List.mem_append.mpr
    rcases cover y with h | ⟨B,hB,yB⟩
    · exact Or.inr h
    · obtain ⟨i,e⟩ := adj _ hy
      exact Or.inl (List.mem_flatMap.mpr ⟨i,Cyclic.covered i,List.mem_flatMap.mpr
        ⟨B,hB,(mem_neighbors _ _ _ _ _).mpr ⟨yB,e⟩⟩⟩)
  have bd := (Cover.cover nd sub).1
  rw [List.length_append] at bd
  have m := flat_bound (List.finRange r) f (d+2*blocks.length)
    (fun i _ => per_color G free full disj x i)
  rw [List.length_finRange] at m
  omega

-- §1, “The degree problem”, (2). The possible lengths 0, 1 and 3 suffice.
-- The displayed upper bound also includes D², a harmless extra term.
/-- The order bound given a three-step reachability witness at a fixed vertex.
    Lists enumerate the vertices and (uncolored) neighbor sets. -/
theorem reach (U : List V) (nd : U.Nodup) (x : V) (nb : V → List V) (D : Nat)
    (cap : ∀ y, (nb y).length ≤ D)
    (paths : ∀ y ∈ U, y = x ∨ y ∈ nb x ∨ ∃ a ∈ nb x, ∃ b ∈ nb a, y ∈ nb b) :
    U.length ≤ 1+D+D^2+D^3 := by
  classical
  -- p lists endpoints of two steps, with repetitions. One more flatMap
  -- lists all endpoints of three steps. Cover.cover tolerates repetitions.
  let p := (nb x).flatMap nb
  have sub : U ⊆ x :: (nb x ++ p.flatMap nb) := by
    intro y hy
    rcases paths y hy with rfl | edge | ⟨a,ha,b,hb,e⟩
    · exact List.mem_cons_self
    · exact List.mem_cons_of_mem _ (List.mem_append.mpr (Or.inl edge))
    · exact List.mem_cons_of_mem _ (List.mem_append.mpr (Or.inr
        (List.mem_flatMap.mpr ⟨b,List.mem_flatMap.mpr ⟨a,ha,hb⟩,e⟩)))
  have two : p.length ≤ D*D := Nat.le_trans (flat_bound (nb x) nb D (fun a _ => cap a))
    (Nat.mul_le_mul_right D (cap x))
  have three := Nat.le_trans (flat_bound p nb D (fun a _ => cap a)) (Nat.mul_le_mul_right D two)
  have bound := (Cover.cover nd sub).1
  rw [List.length_cons, List.length_append] at bound
  have one := cap x
  rw [Nat.pow_succ D 2, Nat.pow_succ D 1, Nat.pow_one]
  omega


def Missing (x y : V) := x ≠ y ∧ ∀ i, ¬ G.edge i x y

def Pair (x y u v : V) := (u = x ∧ v = y) ∨ (u = y ∧ v = x)

theorem missing_pair {x y u v : V} (miss : Missing G x y) (p : Pair x y u v) (i : Fin r) :
    ¬ G.edge i u v := by
  rcases p with ⟨rfl,rfl⟩ | ⟨rfl,rfl⟩
  · exact miss.2 i
  · exact fun h => miss.2 i (G.symm _ _ _ h)

-- Co-criticality forbids every recoloring after adding xy. In particular
-- it forbids this specific extension, which leaves all old colors intact.
def insert (c : Fin r) (x y : V) (miss : Missing G x y) : Graph V r where
  edge i u v := G.edge i u v ∨ (i = c ∧ Pair x y u v)
  symm := by
    rintro i u v (old | ⟨h,p⟩)
    · exact Or.inl (G.symm _ _ _ old)
    · exact Or.inr ⟨h,by rcases p with a|a; exact Or.inr a.symm; exact Or.inl a.symm⟩
  simple := by
    rintro i u (old | ⟨_,p⟩)
    · exact G.simple _ _ old
    · rcases p with ⟨a,b⟩ | ⟨a,b⟩
      · exact miss.1 (a.symm.trans b)
      · exact miss.1 (b.symm.trans a)
  unique := by
    rintro i j u v (old | ⟨hi,p⟩) (other | ⟨hj,q⟩)
    · exact G.unique _ _ _ _ old other
    · exact False.elim (missing_pair G miss q _ old)
    · exact False.elim (missing_pair G miss p _ other)
    · exact hi.trans hj.symm

/-- If adding xy in color c fails, the original graph has a c-colored walk
    of length three from x to y. -/
theorem obstruction (free : Free G) (c : Fin r) (x y : V) (miss : Missing G x y)
    (fails : ¬ Free (insert G c x y miss)) :
    ∃ a b, G.edge c x a ∧ G.edge c a b ∧ G.edge c b y := by
  let H := insert G c x y miss
  apply Classical.byContradiction
  intro no
  apply fails
  intro i u v a b uv ua va ub vb
  apply Classical.byContradiction
  intro ab
  -- Assume no old three-step walk joins x and y. To prove the extension
  -- free, take a putative four-cycle and show each of its edges was old.
  have keep (s t d e : V) (st : s ≠ t) (de : d ≠ e)
      (sd : H.edge i s d) (td : H.edge i t d) (se : H.edge i s e) (te : H.edge i t e) :
      G.edge i s d := by
    rcases sd with prior | ⟨ic,p⟩
    · exact prior
    -- If sd is the new edge, the other three edges are old because
    -- each meets a vertex different from s and d. Read the walk s,e,t,d
    -- in the orientation starting at x to contradict the assumption.
    have old {w z : V} (ws : w ≠ s) (wd : w ≠ d) (edge : H.edge i w z) :
        G.edge i w z := by
      rcases edge with prior | ⟨_,fresh⟩
      · exact prior
      rcases p with ⟨rfl,rfl⟩ | ⟨rfl,rfl⟩ <;>
        rcases fresh with ⟨h,_⟩ | ⟨h,_⟩ <;> first | exact False.elim (ws h) | exact False.elim (wd h)
    have td' := old st.symm (fun e => H.simple i d (e ▸ td)) td
    have te' := old st.symm (fun e => H.simple i d (e ▸ td)) te
    have es' := old (w:=e) (fun h => H.simple i s (h ▸ se)) de.symm (H.symm _ _ _ se)
    subst i
    apply False.elim
    apply no
    rcases p with ⟨rfl,rfl⟩ | ⟨rfl,rfl⟩
    · exact ⟨e,t,G.symm _ _ _ es',G.symm _ _ _ te',td'⟩
    · exact ⟨t,e,G.symm _ _ _ td',te',es'⟩
  -- Apply keep with each edge in the first position, then invoke Free G.
  exact ab (free i u v a b uv (keep u v a b uv ab ua va ub vb)
    (keep v u a b uv.symm ab va ua vb ub) (keep u v b a uv (Ne.symm ab) ub vb ua va)
    (keep v u b a uv.symm (Ne.symm ab) vb ub va ua))

/-- The order bound uses just one color in which each missing edge is blocked.
    For (2), take U to enumerate every vertex once, nb to list distinct
    neighbors of each vertex across all colors and D to be Δ. -/
theorem lower (free : Free G) (c : Fin r)
    (blocked : ∀ x y (m : Missing G x y), ¬ Free (insert G c x y m))
    (U : List V) (nd : U.Nodup) (x : V) (nb : V → List V) (D : Nat)
    (all : ∀ i u v, G.edge i u v → v ∈ nb u) (cap : ∀ u, (nb u).length ≤ D) :
    U.length ≤ 1+D+D^2+D^3 := by
  apply reach U nd x nb D cap
  intro y _
  by_cases same : y = x
  · exact Or.inl same
  by_cases near : y ∈ nb x
  · exact Or.inr (Or.inl near)
  have miss : Missing G x y := ⟨(Ne.symm same),fun i h => near (all i _ _ h)⟩
  obtain ⟨a,b,xa,ab,by'⟩ := obstruction G free c x y miss (blocked x y miss)
  exact Or.inr (Or.inr ⟨a,all _ _ _ xa,b,all _ _ _ ab,all _ _ _ by'⟩)

end Blocks
