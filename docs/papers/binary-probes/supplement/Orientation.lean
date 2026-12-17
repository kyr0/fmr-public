import Std

/-!
Minimum-cost binary identification with unknown polarity
§1 The observation model · §2 The exact noiseless cost, Theorem 1

Read `Model.adaptive_iff` and `Model.static_iff` as budget tests. Both reduce to
`Affordable`. The two directions have different witnesses. Given a correct
tree, find a mixed pair on one realized path. Given a mixed pair, ask both
questions and use the exclusive or in (4). In fact `path_pair` applies to
every realized path. The file assumes no additional substitutions.
-/

namespace Orientation
set_option autoImplicit false

variable {X B : Type}

/-- §1. X is the probe type and B the block-label type. Neither must be finite.
`raw`, `block`, `fee` are r, g, c. Nat admits zero and excludes negative costs. -/
structure Model (X B : Type) where
  raw : Bool → X → Bool
  block : X → B
  fee : X → Nat

namespace Model
variable (M : Model X B)

-- Bool false/true encodes 0/1 and ^^ is exclusive or. In (1) the function
-- p assigns one polarity to each label, so reusing a label reuses its bit.
-- delta is d from (2). Mixed fixes the agreement first as in (3).
def delta (x : X) := M.raw false x ^^ M.raw true x

def law (s : Bool) (p : B → Bool) (x : X) := M.raw s x ^^ p (M.block x)

def Mixed (x y : X) : Prop :=
  M.block x = M.block y ∧ M.delta x = false ∧ M.delta y = true

def HasPair (xs : List X) : Prop := ∃ x ∈ xs, ∃ y ∈ xs, M.Mixed x y

def Affordable (k : Nat) : Prop := ∃ x y, M.Mixed x y ∧ M.fee x + M.fee y ≤ k

-- In Floor and Minimum, c is a proposed pair price (paper C). Floor alone
-- holds vacuously if no pair exists. Minimum also requires attainment.
def Floor (c : Nat) : Prop := ∀ x y, M.Mixed x y → c ≤ M.fee x + M.fee y

def Minimum (c : Nat) : Prop := M.Floor c ∧ M.Affordable c

def price (xs : List X) := (xs.map M.fee).sum

@[simp] theorem price_nil : M.price [] = 0 := rfl
@[simp] theorem price_cons (x : X) (xs : List X) :
    M.price (x :: xs) = M.fee x + M.price xs := rfl

theorem mem_price (x : X) (xs : List X) (h : x ∈ xs) : M.fee x ≤ M.price xs := by
  induction xs with
  | nil => simp at h
  | cons y ys ih =>
    rw [price_cons]
    rcases List.mem_cons.mp h with rfl | hy
    · omega
    · have := ih hy
      omega

-- The two deltas differ, so the two membership proofs charge distinct
-- occurrences. All remaining occurrences have nonnegative fees.
theorem pair_price (x y : X) (xs : List X) (hx : x ∈ xs) (hy : y ∈ xs)
    (h : M.Mixed x y) : M.fee x + M.fee y ≤ M.price xs := by
  have ne : x ≠ y := by
    rintro rfl
    have := h.2.1.symm.trans h.2.2
    contradiction
  induction xs with
  | nil => simp at hx
  | cons z zs ih =>
    rw [price_cons]
    rcases List.mem_cons.mp hx with rfl | hxx
    · have := M.mem_price y zs ((List.mem_cons.mp hy).resolve_left (Ne.symm ne))
      omega
    · rcases List.mem_cons.mp hy with rfl | hy
      · have := M.mem_price x zs hxx
        omega
      · have := ih hxx hy
        omega

/-- An opposite orientation can imitate the original on any list with no mixed block. -/
theorem imitate (xs : List X) (h : ¬ M.HasPair xs) (s : Bool) (p : B → Bool) :
    ∃ q, ∀ x ∈ xs, M.law s p x = M.law (!s) q x := by
  classical
  -- §2. The local d is a function of blocks. Set it precisely on blocks
  -- visited by a disagreement. Without a mixed pair, it agrees with delta
  -- at every queried x. XOR it into p to cancel the change of state.
  let d : B → Bool := fun b =>
    decide (∃ x ∈ xs, M.block x = b ∧ M.delta x = true)
  have same (x : X) (hx : x ∈ xs) : d (M.block x) = M.delta x := by
    cases e : M.delta x with
    | false =>
      apply decide_eq_false
      rintro ⟨y,hy,hb,hd⟩
      exact h ⟨x,hx,y,hy,hb.symm,e,hd⟩
    | true => exact decide_eq_true ⟨x,hx,rfl,e⟩
  refine ⟨fun b => p b ^^ d b, fun x hx => ?_⟩
  dsimp only [law]
  rw [same x hx, delta]
  cases s <;> simp only [Bool.not_true, Bool.not_false] <;> cases M.raw false x <;> cases M.raw true x <;> cases p (M.block x) <;> rfl

-- (4). Shared polarity cancels in u ^^ v. Removing the two baseline
-- responses then leaves exactly one copy of s. The cases below exhaust
-- the Boolean identity for arbitrary raw responses and polarity.
def decode (x y : X) (u v : Bool) := (u ^^ v) ^^ (M.raw false x ^^ M.raw false y)

theorem decode_pair (x y : X) (h : M.Mixed x y) (s : Bool) (p : B → Bool) :
    M.decode x y (M.law s p x) (M.law s p y) = s := by
  rcases h with ⟨hb,hx,hy⟩
  unfold delta at hx hy
  unfold decode law
  rw [hb]
  have bits (a b c d t : Bool) (e : (a ^^ b) = false) (f : (c ^^ d) = true) :
      (((b ^^ t) ^^ (d ^^ t)) ^^ (a ^^ c)) = true ∧
      (((a ^^ t) ^^ (c ^^ t)) ^^ (a ^^ c)) = false := by
    cases a <;> cases b <;> cases c <;> cases d <;> cases t <;> simp_all
  cases s
  · exact (bits _ _ _ _ _ hx hy).2
  · exact (bits _ _ _ _ _ hx hy).1

end Model

/-- A finite deterministic tree. A question may depend on all preceding answers. -/
inductive Tree (X : Type) where
  | stop (answer : Bool)
  | ask (x : X) (next : Bool → Tree X)

namespace Tree

def run (f : X → Bool) : Tree X → Bool
  | .stop s => s
  | .ask x k => run f (k (f x))

def trace (f : X → Bool) : Tree X → List X
  | .stop _ => []
  | .ask x k => x :: trace f (k (f x))

-- Agreement only along the path followed under f suffices. At the root
-- the same reply selects the same subtree, where the induction applies.
theorem same_run (t : Tree X) (f g : X → Bool)
    (h : ∀ x ∈ t.trace f, f x = g x) : t.run f = t.run g := by
  induction t with
  | stop _ => rfl
  | ask x k ih =>
    simp only [trace, List.forall_mem_cons] at h
    simp only [run, ← h.1]
    exact ih (f x) h.2

end Tree

namespace Model
variable (M : Model X B)

-- Correctness and cost range over both states and every mask assignment.
-- Branches inconsistent with every such world need no cost guarantee.
def Correct (t : Tree X) : Prop := ∀ s p, t.run (M.law s p) = s

def Adaptive (k : Nat) : Prop :=
  ∃ t, M.Correct t ∧ ∀ s p, M.price (t.trace (M.law s p)) ≤ k

def Static (k : Nat) : Prop :=
  ∃ (xs : List X) (read : List Bool → Bool), M.price xs ≤ k ∧
    ∀ s p, read (xs.map (M.law s p)) = s

-- If this trace lacked a mixed pair, imitate and same_run would force
-- one leaf to output both s and its opposite.
theorem path_pair (t : Tree X) (ok : M.Correct t) (s : Bool) (p : B → Bool) :
    M.HasPair (t.trace (M.law s p)) := by
  apply Classical.byContradiction
  intro h
  obtain ⟨q,hq⟩ := M.imitate _ h s p
  have eq := t.same_run _ _ hq
  rw [ok s p, ok (!s) q] at eq
  cases s <;> contradiction

theorem path_lower {c : Nat} (h : M.Floor c) (t : Tree X) (ok : M.Correct t)
    (s : Bool) (p : B → Bool) : c ≤ M.price (t.trace (M.law s p)) := by
  obtain ⟨x,hx,y,hy,m⟩ := M.path_pair t ok s p
  exact Nat.le_trans (h x y m) (M.pair_price x y _ hx hy m)

def two (x y : X) : Tree X :=
  .ask x (fun u => .ask y (fun v => .stop (M.decode x y u v)))

-- Theorem 1. Use the all-zero world for a single affordable witness.
-- Conversely the two-query tree pays the same sum in every world.
theorem adaptive_iff (k : Nat) : M.Adaptive k ↔ M.Affordable k := by
  constructor
  · rintro ⟨t,ok,bound⟩
    obtain ⟨x,hx,y,hy,m⟩ := M.path_pair t ok false (fun _ => false)
    exact ⟨x,y,m,Nat.le_trans (M.pair_price x y _ hx hy m) (bound _ _)⟩
  · rintro ⟨x,y,m,h⟩
    refine ⟨M.two x y,M.decode_pair x y m,fun s p => ?_⟩
    simpa [two,Tree.trace] using h

-- For a fixed list, identical words give identical decoder outputs directly.
-- In the converse, the defaults of headD are unreachable on [x,y].
theorem static_iff (k : Nat) : M.Static k ↔ M.Affordable k := by
  constructor
  · rintro ⟨xs,read,h,ok⟩
    have pair : M.HasPair xs := by
      apply Classical.byContradiction
      intro nh
      obtain ⟨q,hq⟩ := M.imitate xs nh false (fun _ => false)
      have eq := congrArg read (List.map_congr_left hq)
      rw [ok,ok] at eq
      contradiction
    obtain ⟨x,hx,y,hy,m⟩ := pair
    exact ⟨x,y,m,Nat.le_trans (M.pair_price x y _ hx hy m) h⟩
  · rintro ⟨x,y,m,h⟩
    refine ⟨[x,y],(fun ys => M.decode x y (ys.headD false) (ys.tail.headD false)),
      by simpa using h, fun s p => ?_⟩
    exact M.decode_pair x y m s p

theorem no_adaptive_gain (k : Nat) : M.Adaptive k ↔ M.Static k :=
  (M.adaptive_iff k).trans (M.static_iff k).symm

-- §3 Polarity blocks and corrupted replies. If the label identifies the
-- probe uniquely, a mixed pair would force one probe to have both deltas.
theorem singleton_blocks (inj : ∀ x y, M.block x = M.block y → x = y) (k : Nat) :
    ¬ M.Adaptive k := by
  rw [adaptive_iff]
  rintro ⟨x,y,⟨hb,hx,hy⟩,_⟩
  rw [inj x y hb,hy] at hx
  contradiction

end Model
end Orientation
