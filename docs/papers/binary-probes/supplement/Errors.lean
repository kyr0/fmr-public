import Orientation

/-!
Minimum-cost binary identification with unknown polarity
§3 Polarity blocks and corrupted replies · §4 The price of adversarial errors

The mask persists. An adversary can additionally change at most e replies,
counted by occurrence. After the Hamming lemmas, `distance_lower` and
`distance_attained` prove (7) for any original state and mask.
`corrects_iff_score` and `score_price` give the lower bound in Theorem 2.
`repeat_corrects` supplies attainment in `robust_static_iff`.
The final argument concerns only the cost of honest paths in robust trees.
-/
namespace Orientation
set_option autoImplicit false
variable {X B : Type}

def mismatch (a b : Bool) : Nat := if a = b then 0 else 1

/-- The recursion stops at the shorter word. In decoding the words always
have equal length, explicitly or because they follow the same path. -/
def hamming : List Bool → List Bool → Nat
  | a :: as, b :: bs => mismatch a b + hamming as bs
  | _, _ => 0

@[simp] theorem hamming_self (xs : List Bool) : hamming xs xs = 0 := by
  induction xs <;> simp_all [hamming,mismatch]

theorem triangle (u v w : List Bool) (uv : u.length = v.length)
    (uw : u.length = w.length) : hamming u v ≤ hamming u w + hamming v w := by
  induction u generalizing v w with
  | nil => simp [hamming]
  | cons a u ih =>
    cases v with
    | nil => simp at uv
    | cons b v =>
      cases w with
      | nil => simp at uw
      | cons c w =>
        have rec := ih v w (by simpa using uv) (by simpa using uw)
        have head : mismatch a b ≤ mismatch a c + mismatch b c := by
          cases a <;> cases b <;> cases c <;> decide
        simp only [hamming]
        omega

/-- §3, The distance between states. Two equal-length words within i+j
positions admit a common received word. On a disagreement, copy the second
bit while the first radius i can pay, then use the other radius j. -/
theorem midpoint (u v : List Bool) (i j : Nat) (len : u.length = v.length)
    (h : hamming u v ≤ i + j) :
    ∃ w, u.length = w.length ∧ hamming u w ≤ i ∧ hamming v w ≤ j := by
  induction u generalizing v i j with
  | nil => exact ⟨[],rfl,by simp [hamming],by cases v <;> simp [hamming]⟩
  | cons a u ih =>
    cases v with
    | nil => simp at len
    | cons b v =>
      have l : u.length = v.length := by simpa using len
      rw [hamming] at h
      by_cases same : a = b
      · subst b
        obtain ⟨w,hw,hi,hj⟩ := ih v i j l (by omega)
        exact ⟨a::w,by simp [hw],by simpa [hamming,mismatch] using hi,
          by simpa [hamming,mismatch] using hj⟩
      · simp only [mismatch,if_neg same] at h
        by_cases pos : 0 < i
        · obtain ⟨w,hw,hi,hj⟩ := ih v (i-1) j l (by omega)
          refine ⟨b::w,by simp [hw],?_,by simpa [hamming,mismatch] using hj⟩
          simp [hamming,mismatch,same]
          omega
        · obtain ⟨w,hw,hi,hj⟩ := ih v i (j-1) l (by omega)
          refine ⟨a::w,by simp [hw],by simpa [hamming,mismatch] using hi,?_⟩
          simp [hamming,mismatch,Ne.symm same]
          omega

/-- Sum over occurrences, with no deduplication. -/
def tally (xs : List X) (w : X → Nat) := (xs.map w).sum

@[simp] theorem tally_nil (w : X → Nat) : tally [] w = 0 := rfl
@[simp] theorem tally_cons (x : X) (xs : List X) (w : X → Nat) :
    tally (x::xs) w = w x + tally xs w := rfl

theorem tally_add (xs : List X) (w v : X → Nat) :
    tally xs (fun x => w x + v x) = tally xs w + tally xs v := by
  induction xs with
  | nil => rfl
  | cons _ xs ih => simp only [tally_cons,ih]; omega

theorem tally_mul (xs : List X) (w : X → Nat) (k : Nat) :
    tally xs (fun x => k * w x) = k * tally xs w := by
  induction xs <;> simp_all [Nat.mul_add]

theorem tally_le (xs : List X) (w v : X → Nat) (h : ∀ x, w x ≤ v x) :
    tally xs w ≤ tally xs v := by
  induction xs with
  | nil => exact Nat.le_refl _
  | cons x _ ih => exact Nat.add_le_add (h x) ih

theorem tally_single [DecidableEq B] (bs : List B) (nd : bs.Nodup) (b : B) (n : Nat) :
    tally bs (fun a => if b = a then n else 0) = if b ∈ bs then n else 0 := by
  induction bs with
  | nil => simp
  | cons a bs ih =>
    obtain ⟨hn,ht⟩ := List.nodup_cons.mp nd
    by_cases h : b = a
    · subst b
      simp [ih ht,hn]
    · simp [ih ht,h]

theorem hamming_tally (xs : List X) (f g : X → Bool) :
    hamming (xs.map f) (xs.map g) = tally xs (fun x => mismatch (f x) (g x)) := by
  induction xs <;> simp_all [hamming]

namespace Model
variable (M : Model X B)

/-- A finite cover suffices even for infinitely many available blocks. -/
def Cover (xs : List X) (bs : List B) : Prop :=
  bs.Nodup ∧ ∀ x ∈ xs, M.block x ∈ bs

theorem cover_exists (xs : List X) : ∃ bs, M.Cover xs bs := by
  induction xs with
  | nil => exact ⟨[], by simp [Cover]⟩
  | cons x xs ih =>
    obtain ⟨bs,hn,hc⟩ := ih
    by_cases h : M.block x ∈ bs
    · exact ⟨bs,hn,by simpa only [List.forall_mem_cons] using And.intro h hc⟩
    · refine ⟨M.block x :: bs,List.nodup_cons.mpr ⟨h,hn⟩,?_⟩
      exact List.forall_mem_cons.mpr ⟨by simp,fun y hy => List.mem_cons.mpr (.inr (hc _ hy))⟩

section Counts
variable [DecidableEq B]

-- (7). count xs b d is n(b,d), score xs bs is D for any cover bs.
-- Equality of labels is used only for grouping. Classical decidability
-- suffices in the final budget theorem. Extra labels contribute zero.
def inBlock (b : B) (w : X → Nat) (x : X) := if M.block x = b then w x else 0

def count (xs : List X) (b : B) (d : Bool) :=
  tally xs (M.inBlock b (fun x => if M.delta x = d then 1 else 0))

def score (xs : List X) (bs : List B) :=
  tally bs (fun b => min (M.count xs b false) (M.count xs b true))

-- Change the order of summation. The cover counts each block once, so
-- each occurrence contributes its weight in exactly one summand.
theorem by_blocks (xs : List X) (bs : List B) (h : M.Cover xs bs) (w : X → Nat) :
    tally xs w = tally bs (fun b => tally xs (M.inBlock b w)) := by
  induction xs with
  | nil => simp [tally,List.map_const']
  | cons x xs ih =>
    obtain ⟨hn,hc⟩ := h
    obtain ⟨hx,ht⟩ := List.forall_mem_cons.mp hc
    simp only [tally_cons]
    rw [tally_add,ih ⟨hn,ht⟩]
    have := tally_single bs hn (M.block x) (w x)
    simp only [if_pos hx] at this
    exact congrArg (· + _) this.symm

def distance (xs : List X) (s : Bool) (p q : B → Bool) :=
  hamming (xs.map (M.law s p)) (xs.map (M.law (!s) q))

/-- If p and q agree on a block, only its disagreements change. If they
differ, only its agreements change. Hence we count delta = !(p b ^^ q b). -/
theorem distance_counts (xs : List X) (bs : List B) (h : M.Cover xs bs)
    (s : Bool) (p q : B → Bool) :
    M.distance xs s p q = tally bs (fun b => M.count xs b (!(p b ^^ q b))) := by
  rw [distance,hamming_tally,M.by_blocks xs bs h]
  congr 1
  funext b
  unfold count
  congr 1
  funext x
  by_cases e : M.block x = b
  · simp only [inBlock,law,delta,e,if_true]
    have rule (a c u v : Bool) :
        mismatch (a ^^ u) (c ^^ v) = (if (a ^^ c) = !(u ^^ v) then 1 else 0) ∧
        mismatch (c ^^ u) (a ^^ v) = (if (a ^^ c) = !(u ^^ v) then 1 else 0) := by
      cases a <;> cases c <;> cases u <;> cases v <;> decide
    cases s
    · exact (rule _ _ _ _).1
    · exact (rule _ _ _ _).2
  · simp [inBlock,e]

theorem distance_lower (xs : List X) (bs : List B) (h : M.Cover xs bs)
    (s : Bool) (p q : B → Bool) :
    M.score xs bs ≤ M.distance xs s p q := by
  rw [M.distance_counts xs bs h]
  apply tally_le
  intro b
  cases (!(p b ^^ q b)) <;> omega

-- Choose the less frequent class separately in every block. The function
-- q is admissible because the model allows every assignment of polarities.
-- Together with distance_lower this proves equality in (7).
theorem distance_attained (xs : List X) (bs : List B) (h : M.Cover xs bs)
    (s : Bool) (p : B → Bool) :
    ∃ q, M.distance xs s p q = M.score xs bs := by
  let q := fun b => if M.count xs b false ≤ M.count xs b true then !(p b) else p b
  refine ⟨q,?_⟩
  rw [M.distance_counts xs bs h]
  unfold score
  congr 1
  funext b
  dsimp only [q]
  split <;> cases p b <;> simp <;> omega

end Counts

/-- Least cost in a nonempty class, with no finiteness assumption. -/
theorem least_fee (P : X → Prop) (h : ∃ x, P x) :
    ∃ x, P x ∧ ∀ y, P y → M.fee x ≤ M.fee y := by
  obtain ⟨x,hx⟩ := h
  generalize e : M.fee x = n
  induction n using Nat.strongRecOn generalizing x with
  | ind n ih =>
    by_cases ok : ∀ y, P y → M.fee x ≤ M.fee y
    · exact ⟨x,hx,ok⟩
    · have cheaper : ∃ y, P y ∧ M.fee y < n := by
        apply Classical.byContradiction
        intro no
        exact ok fun y hy => by rw [e]; exact Nat.le_of_not_gt (fun lt => no ⟨y,hy,lt⟩)
      obtain ⟨y,hy,lt⟩ := cheaper
      exact ih _ lt y hy rfl

/-- §4. The paper matches occurrences. Here we split the pair price bound c
into class bounds u+v in each block. A cheapest agreement x sets u=min(c,fee x).
Every disagreement costs at least c−u since it can pair with x. If there is
no agreement, assign c to that empty class and zero to the other. -/
theorem split_floor {c : Nat} (h : M.Floor c) (b : B) :
    ∃ u v, c = u + v ∧
      (∀ x, M.block x = b → M.delta x = false → u ≤ M.fee x) ∧
      (∀ x, M.block x = b → M.delta x = true → v ≤ M.fee x) := by
  by_cases ex : ∃ x, M.block x = b ∧ M.delta x = false
  · obtain ⟨x,⟨hb,hx⟩,lo⟩ := M.least_fee _ ex
    refine ⟨min c (M.fee x), c - M.fee x, by omega, ?_, ?_⟩
    · intro y hy dy
      have := lo y ⟨hy,dy⟩
      omega
    · intro y hy dy
      have := h x y ⟨hb.trans hy.symm,hx,dy⟩
      omega
  · exact ⟨c,0,rfl,fun x hb hx => False.elim (ex ⟨x,hb,hx⟩), fun _ _ _ => Nat.zero_le _⟩

section Counts
variable [DecidableEq B]

-- With counts n₀ and n₁, this block pays at least
-- u·n₀ + v·n₁ ≥ (u+v)·min(n₀,n₁). Summing gives score_price.
theorem block_price {c : Nat} (h : M.Floor c) (xs : List X) (b : B) :
    c * min (M.count xs b false) (M.count xs b true) ≤
      tally xs (M.inBlock b M.fee) := by
  obtain ⟨u,v,e,hu,hv⟩ := M.split_floor h b
  rw [e,Nat.add_mul]
  have low := Nat.add_le_add
    (Nat.mul_le_mul_left u (Nat.min_le_left (M.count xs b false) (M.count xs b true)))
    (Nat.mul_le_mul_left v (Nat.min_le_right (M.count xs b false) (M.count xs b true)))
  refine Nat.le_trans low ?_
  unfold count
  rw [← tally_mul,← tally_mul,← tally_add]
  apply tally_le
  intro x
  by_cases hb : M.block x = b
  · cases hx : M.delta x
    · simpa [inBlock,hx,hb] using hu x hb hx
    · simpa [inBlock,hx,hb] using hv x hb hx
  · simp [inBlock,hb]

theorem score_price {c : Nat} (h : M.Floor c) (xs : List X) (bs : List B)
    (cov : M.Cover xs bs) : c * M.score xs bs ≤ M.price xs := by
  change c * tally bs _ ≤ tally xs M.fee
  rw [← tally_mul,M.by_blocks xs bs cov]
  exact tally_le _ _ _ (M.block_price h xs)
end Counts

def Corrects (xs : List X) (e : Nat) : Prop :=
  ∃ read : List Bool → Bool, ∀ s p w, xs.length = w.length →
    hamming (xs.map (M.law s p)) w ≤ e → read w = s

def RobustStatic (e k : Nat) : Prop :=
  ∃ xs, M.Corrects xs e ∧ M.price xs ≤ k

-- Only words from opposite states must be separated. At distance ≤ 2e,
-- midpoint gives one word requiring two outputs. For separated states,
-- output true exactly when a true-state word lies within e. The latter
-- decoder is an existence proof using classical decidability.
theorem corrects_iff_distance (xs : List X) (e : Nat) :
    M.Corrects xs e ↔ ∀ p q, 2 * e + 1 ≤ M.distance xs false p q := by
  classical
  constructor
  · rintro ⟨read,ok⟩ p q
    apply Nat.le_of_not_gt
    rw [distance]
    intro near
    obtain ⟨w,hw,hp,hq⟩ := midpoint (xs.map (M.law false p)) (xs.map (M.law true q))
      e e (by simp) (by simp only [Bool.not_false] at near; omega)
    rw [List.length_map] at hw
    have := (ok false p w hw hp).symm.trans (ok true q w hw hq)
    contradiction
  · intro sep
    refine ⟨fun w => decide (∃ q, hamming (xs.map (M.law true q)) w ≤ e), ?_⟩
    intro s p w hw hp
    cases s
    · apply decide_eq_false
      rintro ⟨q,hq⟩
      have far := sep p q
      simp only [distance,Bool.not_false] at far
      have := triangle (xs.map (M.law false p)) (xs.map (M.law true q))
        w (by simp) (by simpa using hw)
      omega
    · exact decide_eq_true ⟨p,hp⟩

-- One starting mask suffices for necessity because distance_attained
-- realizes the same score from every starting mask.
theorem corrects_iff_score [DecidableEq B] (xs : List X) (e : Nat)
    (bs : List B) (h : M.Cover xs bs) :
    M.Corrects xs e ↔ 2 * e + 1 ≤ M.score xs bs := by
  rw [corrects_iff_distance]
  constructor
  · intro ok
    obtain ⟨q,hq⟩ := M.distance_attained xs bs h false (fun _ => false)
    rw [← hq]
    exact ok _ _
  · exact fun sep p q => Nat.le_trans sep (M.distance_lower xs bs h _ p q)

theorem static_error_lower {c : Nat} (h : M.Floor c) (xs : List X) (e : Nat)
    (ok : M.Corrects xs e) : c * (2 * e + 1) ≤ M.price xs := by
  classical
  obtain ⟨bs,cov⟩ := M.cover_exists xs
  have far := (M.corrects_iff_score xs e bs cov).mp ok
  exact Nat.le_trans (Nat.mul_le_mul_left c far) (M.score_price h xs bs cov)

/-- k copies of the ordered pair. -/
def repeatPair (x y : X) : Nat → List X
  | 0 => []
  | k+1 => x :: y :: repeatPair x y k

theorem repeat_price (x y : X) (k : Nat) :
    M.price (repeatPair x y k) = (M.fee x + M.fee y) * k := by
  induction k with
  | zero => simp [repeatPair]
  | succ k ih => simp only [repeatPair,price_cons,ih,Nat.mul_succ]; omega

-- Each copy contributes exactly one mismatch for every p,q. This lets
-- Lean certify a decoder through separation. The pairwise majority in
-- §4 is a concrete implementation justified separately in the paper.
theorem repeat_distance (x y : X) (h : M.Mixed x y) (k : Nat) (p q : B → Bool) :
    M.distance (repeatPair x y k) false p q = k := by
  classical
  have cov : M.Cover (repeatPair x y k) [M.block x] := by
    induction k with
    | zero => simp [repeatPair,Cover]
    | succ k ih =>
      have := ih.2
      simp only [repeatPair,Cover,List.forall_mem_cons]
      exact ⟨by simp,by simp,by simp [h.1],this⟩
  have n (d : Bool) : M.count (repeatPair x y k) (M.block x) d = k := by
    clear cov
    induction k with
    | zero => rfl
    | succ k ih =>
      unfold count at *
      cases d <;> simp [repeatPair,inBlock,h.1,h.2.1,h.2.2] at ih ⊢ <;> omega
  rw [M.distance_counts _ _ cov]
  simp [n]

theorem repeat_corrects (x y : X) (h : M.Mixed x y) (e : Nat) :
    M.Corrects (repeatPair x y (2*e+1)) e :=
  (M.corrects_iff_distance _ _).mpr (fun p q => Nat.le_of_eq (M.repeat_distance x y h _ p q).symm)

-- Theorem 2. h.1 bounds every pair price and h.2 supplies a pair that
-- costs at most c. The conclusion concerns fixed lists for any block map.
theorem robust_static_iff {c : Nat} (h : M.Minimum c) (e k : Nat) :
    M.RobustStatic e k ↔ c * (2 * e + 1) ≤ k := by
  constructor
  · rintro ⟨xs,ok,hk⟩
    exact Nat.le_trans (M.static_error_lower h.1 xs e ok) hk
  · intro hk
    obtain ⟨x,y,m,cheap⟩ := h.2
    refine ⟨_,M.repeat_corrects x y m e,?_⟩
    rw [repeat_price]
    exact Nat.le_trans (Nat.mul_le_mul_right _ cheap) hk

end Model

/-- In a tree, replacing one received bit can change the next query.
`Follows` fixes the actual query list, received word and output together.
Two occurrences of the same probe may receive different answers. -/
inductive Follows : Tree X → List X → List Bool → Bool → Prop where
  | stop (s : Bool) : Follows (.stop s) [] [] s
  | ask (x : X) (k : Bool → Tree X) (a : Bool) {xs ws r} :
      Follows (k a) xs ws r → Follows (.ask x k) (x::xs) (a::ws) r

theorem Follows.honest (t : Tree X) (f : X → Bool) :
    Follows t (t.trace f) ((t.trace f).map f) (t.run f) := by
  induction t with
  | stop s => exact .stop s
  | ask x k ih => exact .ask x k (f x) (ih (f x))

namespace Model
variable (M : Model X B)

def TreeCorrects (t : Tree X) (e : Nat) : Prop :=
  ∀ s p xs ws r, Follows t xs ws r → hamming (xs.map (M.law s p)) ws ≤ e → r = s

/-- Only honest paths are charged in this lower bound. On a given honest path,
an opposite world must need more than e changes to produce the same record. -/
theorem honest_lower {c : Nat} (h : M.Floor c) (t : Tree X) (e : Nat)
    (ok : M.TreeCorrects t e) (s : Bool) (p : B → Bool) :
    c * (e + 1) ≤ M.price (t.trace (M.law s p)) := by
  classical
  let xs := t.trace (M.law s p)
  obtain ⟨bs,cov⟩ := M.cover_exists xs
  -- Keep the honest received word and queries fixed. Only the opposite
  -- world must pay for substitutions to reach that word. This forces
  -- distance ≥ e+1. The midpoint proof for fixed lists could change the path.
  obtain ⟨r,hr⟩ := M.distance_attained xs bs cov s p
  have far : e + 1 ≤ M.score xs bs := by
    apply Nat.le_of_not_gt
    intro low
    have path := Follows.honest t (M.law s p)
    have a := ok s p _ _ _ path (by simp)
    have b := ok (!s) r _ _ _ path (by
      have symm (u v : List Bool) : hamming u v = hamming v u := by
        induction u generalizing v with
        | nil => cases v <;> rfl
        | cons i u ih =>
          cases v with
          | nil => rfl
          | cons j v =>
            rw [hamming,hamming,ih]
            cases i <;> cases j <;> rfl
      rw [symm]
      exact Nat.le_trans (Nat.le_of_eq hr) (by omega))
    have impossible := a.symm.trans b
    cases s <;> contradiction
  exact Nat.le_trans (Nat.mul_le_mul_left c far) (M.score_price h xs bs cov)

end Model
end Orientation
