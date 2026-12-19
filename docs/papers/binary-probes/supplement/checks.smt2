; Minimum-cost binary identification with unknown polarity
; §2 The exact noiseless cost, A cyclic instrument
; §3 Polarity blocks and corrupted replies · §11 Verification and reproduction
;
; Independent Z3 checks for the 1,180-cell instance without substitutions.
; Each push/pop adds a local condition to the same four assertions below.
; The three sat witnesses check attainability and consistency of the domain.
; Each unsat result excludes only the specified counterexample. None of
; these queries quantifies over decision trees or error budgets.
(set-logic QF_LIA)
; (5). The data replay compares these marks to Lean and instance.json.
(define-fun marked ((z Int)) Bool
  (or (= z 0) (= z 52) (= z 141) (= z 247) (= z 301)
      (= z 323) (= z 351) (= z 384) (= z 434) (= z 485)
      (= z 643) (= z 670) (= z 730) (= z 839) (= z 861)
      (= z 896) (= z 932) (= z 1048) (= z 1072) (= z 1154)))
; State true moves forward. Trace the target cell t back to its source
; t-b for forward, t+b for inverse. Integer mod handles negative t-b.
; split is the disagreement bit d in (2).
(define-fun raw ((s Bool) (b Int) (t Int)) Bool
  (marked (mod (ite s (- t b) (+ t b)) 1180)))
(define-fun split ((b Int) (t Int)) Bool (xor (raw false b t) (raw true b t)))
(define-fun price ((b Int) (t Int)) Int (+ 1 b t))
(define-fun valid ((b Int) (t Int)) Bool (and (<= 0 b) (< b 1180) (<= 0 t) (< t 1180)))
; (a,t) is the reference and (d,w) the disagreement probe. Here d is a
; shift coordinate. The two valid probes have the required types in (3).
; Shared polarity allows any pair. Per-cell requires t=w, per-shift a=d.
; p denotes a single common polarity bit and s the hidden state.
(declare-const a Int)
(declare-const t Int)
(declare-const d Int)
(declare-const w Int)
(declare-const p Bool)
(declare-const s Bool)
(assert (valid a t))
(assert (valid d w))
(assert (not (split a t)))
(assert (split d w))

; §2. Expected unsat. Can any mixed pair cost less than 4?
(echo "shared-below")
(push)
(assert (< (+ (price a t) (price d w)) 4))
(check-sat)
(pop)

; Expected sat. The Table 1 pair attains 4 with different cells.
(echo "shared-witness")
(push)
(assert (and (= a 0) (= t 0) (= d 1) (= w 1) (= (+ (price a t) (price d w)) 4)))
(check-sat)
(pop)

; §3. Expected unsat. With equal cells, can the sum fall below 5?
(echo "cell-below")
(push)
(assert (= t w))
(assert (< (+ (price a t) (price d w)) 5))
(check-sat)
(pop)

; Expected sat. Both probes use cell 1 and attain 5.
(echo "cell-witness")
(push)
(assert (and (= a 0) (= t 1) (= d 1) (= w 1) (= (+ (price a t) (price d w)) 5)))
(check-sat)
(pop)

; §3. Expected unsat. Can a pair sharing a shift cost less than 5?
(echo "shift-below")
(push)
(assert (= a d))
(assert (< (+ (price a t) (price d w)) 5))
(check-sat)
(pop)

; Expected sat. Both probes use shift 1 and attain 5.
(echo "shift-witness")
(push)
(assert (and (= a 1) (= t 0) (= d 1) (= w 1) (= (+ (price a t) (price d w)) 5)))
(check-sat)
(pop)

; Expected unsat. In a block per distinct probe, both coordinates must
; coincide. A single probe cannot be both an agreement and a disagreement.
(echo "singleton-block")
(push)
(assert (and (= a d) (= t w)))
(check-sat)
(pop)

; The next three queries use literal pairs. Their decoder tests are
; independent of the four coordinate variables in the base assertions,
; whose consistency the witness queries establish.
; Expected unsat. Does equality of the two shared-pair replies ever
; disagree with the forward indicator for any s and common p?
(echo "shared-decode")
(push)
(assert (distinct s (= (xor (raw s 0 0) p) (xor (raw s 1 1) p))))
(check-sat)
(pop)

; Expected unsat. For the cell-1 pair forward means unequal replies.
(echo "cell-decode")
(push)
(assert (distinct s (xor (xor (raw s 0 1) p) (xor (raw s 1 1) p))))
(check-sat)
(pop)

; Expected unsat. The shift-1 pair likewise detects forward by inequality.
(echo "shift-decode")
(push)
(assert (distinct s (xor (xor (raw s 1 0) p) (xor (raw s 1 1) p))))
(check-sat)
(pop)

; §1 The observation model, (4). Expected unsat. Test the XOR decoder
; for every mixed pair in this cyclic instance using a common p. The
; general identity for arbitrary raw functions is Model.decode_pair.
(echo "arbitrary-pair-decode")
(push)
(assert (distinct s (xor (xor (raw s a t) p) (xor (raw s d w) p)
                         (raw false a t) (raw false d w))))
(check-sat)
(pop)
(exit)
