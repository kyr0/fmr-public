import Errors
import OneBlock

/-!
Minimum-cost binary identification with unknown polarity
§§4–5, Theorem 3. From arbitrary raw probe trees to the vote game and back.

Read `Model.robust_adaptive_iff` first. The model may offer infinitely many
probes, repeated probes and free probes. Only the paths that some world
and at most e substitutions can produce are charged.

For a fixed choice of left class d, the hidden normalized bits are i,j.
Their XOR is the state s. The agreement bit is the single mask. A probe
of class d measures i up to a known baseline, the other class measures j.
The invariant `Wins` keeps the actual leader values l,m in addition to
the absolute leads a,b used by Game.Votes. A world pays its excess over
the two minority counts plus the Hamming distance of the entire future
path. This is a specification on raw trees, with no restriction on the
order in which probes may be chosen.

`ask_left` proves the recurrence for every raw reply, including a reply
that breaks a tie. `to_votes` bounds arbitrary strategies from below.
`of_votes` implements every winning game proof using actual probes at the
class minima. Neither direction recurses on money.
-/
namespace Orientation
set_option autoImplicit false

variable {X B : Type}

namespace Model

/-- A robust budget must cover every feasible path, including corrupted paths. -/
def RobustAdaptive (M : Model X B) (e k : Nat) : Prop :=
  ∃ t, M.TreeCorrects t e ∧
    ∀ s p xs ws out, Follows t xs ws out →
      hamming (xs.map (M.law s p)) ws ≤ e → M.price xs ≤ k

/-- u is attained by a probe of class d and bounds all fees in that class. -/
def ClassMin (M : Model X B) (d : Bool) (u : Nat) : Prop :=
  (∃ x, M.delta x = d ∧ M.fee x = u) ∧ ∀ x, M.delta x = d → u ≤ M.fee x

end Model

namespace Bridge
variable {M : Model X Unit} {d l m : Bool} {a b r k u v : Nat}
  {t : Tree X} {x : X} {f : Bool → Tree X}

-- When d=true, the left bit is the disagreement bit. In that case the
-- right bit, j, supplies the mask instead of i.
def mask (d i j : Bool) : Unit → Bool := fun _ => if d then j else i

def world (M : Model X Unit) (d i j : Bool) := M.law (i ^^ j) (mask d i j)

/-- Removing the known baseline from an honest reply in class d yields i.
XOR with that same baseline converts a normalized answer back to a raw one. -/
theorem normalize (hx : M.delta x = d) (i j : Bool) :
    world M d i j x = (M.raw false x ^^ i) := by
  subst d
  have atom (a b : Bool) :
      ((if (i ^^ j) then b else a) ^^ (if (a ^^ b) then j else i)) = (a ^^ i) := by
    cases i <;> cases j <;> cases a <;> cases b <;> rfl
  have split : M.raw (i ^^ j) x = (if (i ^^ j) then M.raw true x else M.raw false x) := by
    cases i <;> cases j <;> rfl
  simp only [world, Model.law, mask, Model.delta, split, atom]

/-- All four worlds are available. Conversely every original state and
polarity has such a description, regardless of which class is left. -/
theorem represent (d s : Bool) (p : Unit → Bool) :
    ∃ i j, (i ^^ j) = s ∧ mask d i j = p := by
  refine ⟨if d then p () ^^ s else p (), if d then p () else p () ^^ s, ?_, ?_⟩
  · cases d <;> cases s <;> cases p () <;> rfl
  · funext z
    cases z
    cases d <;> rfl

-- At a tie either leader can be recorded. Its excess charge is zero.
def charge (l : Bool) (a : Nat) (i : Bool) := if i = l then 0 else a

def Wins (M : Model X Unit) (d l m : Bool) (a b r k : Nat) (t : Tree X) : Prop :=
  ∀ i j xs ws out, Follows t xs ws out →
    charge l a i + charge m b j + hamming (xs.map (world M d i j)) ws ≤ r →
    out = (i ^^ j) ∧ M.price xs ≤ k

/-- At the root there are no past discrepancies. No restriction is placed
on the concealed state, the mask or the adaptive tree. -/
theorem root (M : Model X Unit) (d : Bool) (e k : Nat) :
    M.RobustAdaptive e k ↔ ∃ t, Wins M d false false 0 0 e k t := by
  constructor
  · rintro ⟨t,correct,cost⟩
    refine ⟨t,?_⟩
    intro i j xs ws out path allowed
    simp only [charge,ite_self,Nat.zero_add,world] at allowed
    exact ⟨correct _ _ _ _ _ path allowed, cost _ _ _ _ _ path allowed⟩
  · rintro ⟨t,h⟩
    have both : ∀ s p xs ws out, Follows t xs ws out →
        hamming (xs.map (M.law s p)) ws ≤ e → out = s ∧ M.price xs ≤ k := by
      intro s p xs ws out path allowed
      obtain ⟨i,j,rfl,rfl⟩ := represent d s p
      exact h i j xs ws out path (by simpa only [charge,ite_self,Nat.zero_add,world])
    exact ⟨t,fun s p _ _ _ path h => (both s p _ _ _ path h).1,
      fun s p _ _ _ path h => (both s p _ _ _ path h).2⟩

/-- Relabeling the two classes does not change any experiment. -/
theorem swap (h : Wins M d l m a b r k t) :
    Wins M (!d) m l b a r k t := by
  intro i j xs ws out path allowed
  have eq : world M (!d) i j = world M d j i := by
    unfold world
    rw [Bool.xor_comm i j]
    cases d <;> rfl
  rw [eq, Nat.add_comm (charge m b i)] at allowed
  rw [Bool.xor_comm i j]
  exact h j i xs ws out path allowed

-- Follow the leaders honestly from here. At least one admissible
-- continuation exists and it must pay for the first question.
theorem pay (h : Wins M d l m a b r k (.ask x f)) : M.fee x ≤ k := by
  have path := Follows.honest (Tree.ask x f) (world M d l m)
  have bound := (h l m _ _ _ path (by simp [charge])).2
  rw [Tree.trace, Model.price_cons] at bound
  omega


-- The baseline changes neither the direction nor the cost of a vote.
private theorem lead_charge (z i l : Bool) (a : Nat) :
    charge l a i + mismatch (z ^^ i) (z ^^ l) = charge l (a+1) i := by
  cases z <;> cases i <;> cases l <;> simp [charge,mismatch]

private theorem dissent_charge (z i l : Bool) (a : Nat) (ha : 0 < a) :
    charge l a i + mismatch (z ^^ i) (z ^^ !l) = charge l (a-1) i + 1 := by
  cases z <;> cases i <;> cases l <;> simp [charge,mismatch] <;> omega

private theorem tie_charge (z i l : Bool) :
    charge l 0 i + mismatch (z ^^ i) (z ^^ !l) = charge (!l) 1 i := by
  cases z <;> cases i <;> cases l <;> rfl

/-- An answer equal to the baseline XOR the leader increases that lead.
Its opposite either elects a new leader at a tie, or spends one unit of
the remaining error allowance. With a strict lead and r=0 that reply is
impossible. The same raw tree is used on both sides of this equivalence. -/
theorem ask_left (hx : M.delta x = d) :
    Wins M d l m a b r k (.ask x f) ↔
      M.fee x ≤ k ∧
      Wins M d l m (a+1) b r (k-M.fee x) (f (M.raw false x ^^ l)) ∧
      (0 < a → 0 < r →
        Wins M d l m (a-1) b (r-1) (k-M.fee x) (f (M.raw false x ^^ !l))) ∧
      (a = 0 →
        Wins M d (!l) m 1 b r (k-M.fee x) (f (M.raw false x ^^ !l))) := by
  constructor
  · intro h
    have step (reply i j : Bool) (xs ws out) (path : Follows (f reply) xs ws out)
        (allowed : charge l a i + mismatch (M.raw false x ^^ i) reply +
          charge m b j + hamming (xs.map (world M d i j)) ws ≤ r) :
        out = (i ^^ j) ∧ M.price xs ≤ k - M.fee x := by
      obtain ⟨eq,bound⟩ := h i j _ _ _ (.ask x f reply path) (by
        rw [List.map_cons,hamming,normalize hx]
        omega)
      rw [Model.price_cons] at bound
      exact ⟨eq,by omega⟩
    refine ⟨pay h,?_,?_,?_⟩
    · intro i j xs ws out path allowed
      exact step _ i j _ _ _ path (by rwa [lead_charge])
    · intro pos _ i j xs ws out path allowed
      exact step _ i j _ _ _ path (by rw [dissent_charge _ _ _ _ pos]; omega)
    · intro eq i j xs ws out path allowed
      exact step _ i j _ _ _ path (by rwa [eq,tie_charge])
  · rintro ⟨budget,lead,dissent,tie⟩ i j xs ws out path allowed
    cases path with
    | @ask _ _ reply tail word _ rest =>
      rw [List.map_cons,hamming,normalize hx] at allowed
      have cost (h : out = (i ^^ j) ∧ M.price tail ≤ k - M.fee x) :
          out = (i ^^ j) ∧ M.price (x::tail) ≤ k := by
        rw [Model.price_cons]
        exact ⟨h.1,by omega⟩
      have replies : reply = (M.raw false x ^^ l) ∨ reply = (M.raw false x ^^ !l) := by
        cases reply <;> cases M.raw false x <;> cases l <;> decide
      rcases replies with rfl | rfl
      · apply cost
        exact lead i j _ _ _ rest (by have := lead_charge (M.raw false x) i l a; omega)
      · by_cases eq : a = 0
        · subst a
          apply cost
          exact tie rfl i j _ _ _ rest (by have := tie_charge (M.raw false x) i l; omega)
        · have := dissent_charge (M.raw false x) i l a (by omega)
          apply cost
          exact dissent (by omega) (by omega) i j _ _ _ rest (by omega)


-- Reversing the leader costs exactly its lead. Both leaders themselves
-- always form a viable world, so any correct leaf must output l XOR m.
private theorem switch (l i : Bool) (a : Nat) :
    charge l a i = (if (l ^^ i) then a else 0) := by
  cases l <;> cases i <;> rfl

private theorem parity (l m i j : Bool) :
    (l ^^ m) = (i ^^ j) ↔ ((l ^^ i) ^^ (m ^^ j)) = false := by
  cases l <;> cases m <;> cases i <;> cases j <;> decide

theorem leaf {out : Bool} :
    Wins M d l m a b r k (.stop out) ↔
      out = (l ^^ m) ∧ (∀ i j, Game.viable r a b i j → (i ^^ j) = false) := by
  constructor
  · intro h
    have answer := (h l m _ _ _ (.stop out) (by simp [charge,hamming])).1
    refine ⟨answer,?_⟩
    intro i j alive
    have hl : (l ^^ (l ^^ i)) = i := by cases l <;> cases i <;> rfl
    have hm : (m ^^ (m ^^ j)) = j := by cases m <;> cases j <;> rfl
    have other := (h (l ^^ i) (m ^^ j) _ _ _ (.stop out) (by
      rw [switch,switch,hl,hm]; exact alive)).1
    have eq := (parity l m _ _).mp (answer.symm.trans other)
    rwa [hl,hm] at eq
  · rintro ⟨ans,ok⟩ i j xs ws result path allowed
    cases path
    rw [switch,switch] at allowed
    exact ⟨ans.trans ((parity l m i j).mpr (ok _ _ allowed)),Nat.zero_le _⟩

private theorem widen {k' : Nat} (h : Wins M d l m a b r k t) (hk : k ≤ k') :
    Wins M d l m a b r k' t := by
  intro i j xs ws out path allowed
  obtain ⟨ans,cost⟩ := h i j xs ws out path allowed
  exact ⟨ans,Nat.le_trans cost hk⟩

private theorem swap_votes (h : Game.Votes u v a b r k) :
    Game.Votes v u b a r k := by
  induction h with
  | done ok =>
    apply Game.Votes.done
    intro i j alive
    rw [Bool.xor_comm i j]
    apply ok
    unfold Game.viable at *
    rwa [Nat.add_comm]
  | left pay _ _ ih idis => exact .right pay ih idis
  | right pay _ _ ih idis => exact .left pay ih idis

-- For necessity the actual probe may charge more than the class minimum.
-- Widen the tail budget by exactly that saving before using the induction.
private theorem lower_left (hx : M.delta x = d) (hu : u ≤ M.fee x)
    (h : Wins M d l m a b r k (.ask x f))
    (ih : ∀ reply a' r', Wins M d l m a' b r' (k-u) (f reply) →
      Game.Votes u v a' b r' (k-u)) :
    Game.Votes u v a b r k := by
  obtain ⟨cost,lead,dissent,_⟩ := (ask_left hx).mp h
  refine .left (by omega) (ih _ _ _ (widen lead (by omega))) ?_
  exact fun ha hr => ih _ _ _ (widen (dissent ha hr) (by omega))

/-- Every robust raw tree induces a winning vote strategy. A right query
is a left query with the names of the normalized bits interchanged. -/
theorem to_votes (hu : M.ClassMin d u) (hv : M.ClassMin (!d) v)
    (h : Wins M d l m a b r k t) : Game.Votes u v a b r k := by
  induction t generalizing a b r k with
  | stop => exact .done (leaf.mp h).2
  | ask x f ih =>
    by_cases hx : M.delta x = d
    · exact lower_left hx (hu.2 x hx) h (fun reply _ _ w => ih reply w)
    · have hy : M.delta x = !d := by cases d <;> simpa using hx
      apply swap_votes
      apply lower_left hy (hv.2 x hy) (swap h)
      intro reply a' r' w
      have z := swap w
      rw [Bool.not_not] at z
      exact swap_votes (ih reply z)


-- Build a raw question using the cheapest representative in class d.
-- The lead subtree works for either signed leader, so it also covers a
-- tie broken the other way. An impossible branch can stop arbitrarily.
private theorem upper_left (hu : M.ClassMin d u) (cost : u ≤ k)
    (lead : ∀ l' m', ∃ t, Wins M d l' m' (a+1) b r (k-u) t)
    (dissent : 0 < a → 0 < r → ∀ l' m', ∃ t, Wins M d l' m' (a-1) b (r-1) (k-u) t) :
    ∃ t, Wins M d l m a b r k t := by
  obtain ⟨x,hx,fee⟩ := hu.1
  obtain ⟨yes,hy⟩ := lead l m
  have other : ∃ t,
      (0 < a → 0 < r → Wins M d l m (a-1) b (r-1) (k-u) t) ∧
      (a = 0 → Wins M d (!l) m 1 b r (k-u) t) := by
    by_cases zero : a = 0
    · obtain ⟨t,ht⟩ := lead (!l) m
      rw [zero] at ht
      exact ⟨t,fun ha => by omega,fun _ => ht⟩
    · by_cases possible : 0 < r
      · obtain ⟨t,ht⟩ := dissent (by omega) possible l m
        exact ⟨t,fun _ _ => ht,fun eq => False.elim (zero eq)⟩
      · exact ⟨.stop false,fun _ hr => False.elim (possible hr),
          fun eq => False.elim (zero eq)⟩
  obtain ⟨no,hn,ht⟩ := other
  let f := fun z => if z = (M.raw false x ^^ l) then yes else no
  have ne : (M.raw false x ^^ !l) ≠ (M.raw false x ^^ l) := by
    cases M.raw false x <;> cases l <;> decide
  refine ⟨.ask x f,(ask_left hx).mpr ?_⟩
  simp only [f,if_true,if_neg ne,fee]
  exact ⟨cost,hy,hn,ht⟩

/-- Implement every winning vote strategy by a finite raw tree. The
subtree on each reply is selected using its actual signed leader. -/
theorem of_votes (hu : M.ClassMin d u) (hv : M.ClassMin (!d) v)
    (h : Game.Votes u v a b r k) (l m : Bool) :
    ∃ t, Wins M d l m a b r k t := by
  induction h generalizing l m with
  | done ok => exact ⟨.stop (l ^^ m),leaf.mpr ⟨rfl,ok⟩⟩
  | left cost _ _ ih idis => exact upper_left hu cost ih idis
  | @right a b r k cost _ _ ih idis =>
    have w : ∃ t, Wins M (!d) m l b a r k t := by
      apply upper_left hv cost
      · intro m' l'
        obtain ⟨t,ht⟩ := ih l' m'
        exact ⟨t,swap ht⟩
      · intro pos possible m' l'
        obtain ⟨t,ht⟩ := idis pos possible l' m'
        exact ⟨t,swap ht⟩
    obtain ⟨t,ht⟩ := w
    exact ⟨t,by simpa only [Bool.not_not] using swap ht⟩

end Bridge

namespace Model
variable (M : Model X Unit)

/-- Every nonempty class has a cheapest probe, even for infinite X. -/
theorem class_min_exists (d : Bool) (h : ∃ x, M.delta x = d) :
    ∃ u, M.ClassMin d u := by
  obtain ⟨x,hx,low⟩ := M.least_fee _ h
  exact ⟨M.fee x,⟨x,hx,rfl⟩,low⟩

/-- In a single polarity block, robust identification by raw probe trees
and the vote game have exactly the same feasible budgets. -/
theorem tree_iff_votes {d : Bool} {u v : Nat}
    (hu : M.ClassMin d u) (hv : M.ClassMin (!d) v) (e k : Nat) :
    M.RobustAdaptive e k ↔ Game.Votes u v 0 0 e k := by
  rw [Bridge.root M d]
  exact ⟨fun ⟨_,h⟩ => Bridge.to_votes hu hv h,
    fun h => Bridge.of_votes hu hv h false false⟩

/-- Theorem 3, (8), in the original model. U is the larger minimum fee.
The two class labels may be interchanged. Equality gives an attainable
budget, and every smaller budget is impossible. -/
theorem robust_adaptive_iff {d : Bool} {u v : Nat}
    (hu : M.ClassMin d u) (hv : M.ClassMin (!d) v) (order : v ≤ u) (e k : Nat) :
    M.RobustAdaptive e k ↔
      max ((2*e+1)*u + v) ((e+1)*u + (2*e+1)*v) ≤ k :=
  (M.tree_iff_votes hu hv e k).trans (Game.votes_iff e order)

end Model
end Orientation

