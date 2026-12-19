import Example
import Bridge

/-!
Minimum-cost binary identification with unknown polarity
§11 Verification and reproduction, Formal scope

Example imports Bridge, which connects Errors and OneBlock. Each command reports the transitive axiom dependencies
of one declaration. The replay compares names in order and permits only
propext, Classical.choice and Quot.sound. This audit concerns the Lean
declarations. The bridge is included. The numerical checks, Z3 queries and
written extensions in §§6–10 require separate review.
-/

-- Orientation.lean · §§1–2, Theorem 1 and the singleton case in §3.
#print axioms Orientation.Model.price_nil
#print axioms Orientation.Model.price_cons
#print axioms Orientation.Model.mem_price
#print axioms Orientation.Model.pair_price
#print axioms Orientation.Model.imitate
#print axioms Orientation.Model.decode_pair
#print axioms Orientation.Tree.same_run
#print axioms Orientation.Model.path_pair
#print axioms Orientation.Model.path_lower
#print axioms Orientation.Model.adaptive_iff
#print axioms Orientation.Model.static_iff
#print axioms Orientation.Model.no_adaptive_gain
#print axioms Orientation.Model.singleton_blocks

-- Errors.lean · §§3–4, (7), Theorem 2 and the honest-path lower bound.
#print axioms Orientation.hamming_self
#print axioms Orientation.triangle
#print axioms Orientation.midpoint
#print axioms Orientation.tally_nil
#print axioms Orientation.tally_cons
#print axioms Orientation.tally_add
#print axioms Orientation.tally_mul
#print axioms Orientation.tally_le
#print axioms Orientation.tally_single
#print axioms Orientation.hamming_tally
#print axioms Orientation.Model.cover_exists
#print axioms Orientation.Model.by_blocks
#print axioms Orientation.Model.distance_counts
#print axioms Orientation.Model.distance_lower
#print axioms Orientation.Model.distance_attained
#print axioms Orientation.Model.least_fee
#print axioms Orientation.Model.split_floor
#print axioms Orientation.Model.block_price
#print axioms Orientation.Model.score_price
#print axioms Orientation.Model.corrects_iff_distance
#print axioms Orientation.Model.corrects_iff_score
#print axioms Orientation.Model.static_error_lower
#print axioms Orientation.Model.repeat_price
#print axioms Orientation.Model.repeat_distance
#print axioms Orientation.Model.repeat_corrects
#print axioms Orientation.Model.robust_static_iff
#print axioms Orientation.Follows.honest
#print axioms Orientation.Model.honest_lower

-- Example.lean · §§2–3 and §11, Tables 1 and 2, fixed-list error budgets.
#print axioms Orientation.Circle.marks_valid
#print axioms Orientation.Circle.forward
#print axioms Orientation.Circle.inverse
#print axioms Orientation.Circle.split_floor
#print axioms Orientation.Circle.zero_floor
#print axioms Orientation.Circle.shared_minimum
#print axioms Orientation.Circle.cell_minimum
#print axioms Orientation.Circle.budget
#print axioms Orientation.Circle.shared_budget
#print axioms Orientation.Circle.cell_budget
#print axioms Orientation.Circle.independent_impossible
#print axioms Orientation.Circle.shared_decode
#print axioms Orientation.Circle.cell_decode
#print axioms Orientation.Circle.shared_errors
#print axioms Orientation.Circle.cell_errors

-- OneBlock.lean · §§4–5 and §11, Theorem 3 for the vote recursion in (8), (19).
#print axioms Orientation.Game.terminal
#print axioms Orientation.Game.lead_update
#print axioms Orientation.Game.dissent_update
#print axioms Orientation.Game.dissent_legal
#print axioms Orientation.Game.leaders
#print axioms Orientation.Game.swap
#print axioms Orientation.Game.delay
#print axioms Orientation.Game.last
#print axioms Orientation.Game.finish
#print axioms Orientation.Game.first
#print axioms Orientation.Game.budget_iff
#print axioms Orientation.Game.compress
#print axioms Orientation.Game.expand
#print axioms Orientation.Game.votes_iff

-- §§3, 11. A polarity per shift, and the complete shared adaptive column.
#print axioms Orientation.Circle.shift_minimum
#print axioms Orientation.Circle.shift_budget
#print axioms Orientation.Circle.shift_decode
#print axioms Orientation.Circle.shift_errors
#print axioms Orientation.Circle.shared_adaptive_errors

-- §§4–5, 11. Theorem 3 for arbitrary raw one-block experiments.
#print axioms Orientation.Bridge.normalize
#print axioms Orientation.Bridge.represent
#print axioms Orientation.Bridge.root
#print axioms Orientation.Bridge.swap
#print axioms Orientation.Bridge.pay
#print axioms Orientation.Bridge.ask_left
#print axioms Orientation.Bridge.leaf
#print axioms Orientation.Bridge.to_votes
#print axioms Orientation.Bridge.of_votes
#print axioms Orientation.Model.class_min_exists
#print axioms Orientation.Model.tree_iff_votes
#print axioms Orientation.Model.robust_adaptive_iff
