"""Rebuild all clauses from the Lean tile and independently verify every optimum."""
from ast import literal_eval
import json
from pathlib import Path
import re
import z3

HERE = Path(__file__).resolve().parent
LEAN = HERE.parent / 'lean' / 'Singer.lean'
SOURCE = HERE.parent / 'data' / 'enumeration.jsonl'


def require(test, message):
    if not test:
        raise ValueError(message)


# Paper · “A local check with Z3”. The unknown is a set of indices shared
# by all three prefixes. The 24 shifts in each prefix are already fixed.
# The calculation starts at the last extension. Completeness of the three
# prefixes belongs to “Exhaustion and the extremal classes”, Table 4.
def verify(case, record):
    tile = literal_eval(re.search(r'def C59 : List Nat := (\[.*?\])', LEAN.read_text(encoding='utf-8'), re.S)[1])
    require(len(set(tile)) == len(tile) == 20, 'tile size')
    # “The packing problem” gives the collision criterion. A mark of C+x
    # equals one of C+y exactly when x−y equals a difference of two marks.
    differences = {(a-b) % 1180 for a in tile for b in tile}
    # Read the target-25 row. Its length-24 prefixes obey the tighter
    # 25-shift bounds, even though each contains just 24 shifts.
    prefix = json.loads(SOURCE.read_text(encoding='utf-8').splitlines()[0])['paths24']
    lean_leaves = (HERE.parent / 'historical' / 'Leaves.lean').read_text(encoding='utf-8')
    data = lean_leaves.split('def leaves : List (List Nat) :=')[1].lstrip()
    require(prefix == json.JSONDecoder().raw_decode(data)[0], 'prefix disagreement')
    require(len(set(map(tuple, prefix))) == len(prefix) == 3, 'prefix count')
    for p in prefix:
        require(len(p) == 24 and p[0] == 0, 'prefix size')
        require(all(0 <= x < 1180 and 25*(44*x % 1180) <= 1180*i
                    for i, x in enumerate(p)), 'deadline')
        require(p == sorted(p, key=lambda x: (44*x % 1180, x)), 'order')
        require(all((x-y) % 1180 not in differences
                    for i, x in enumerate(p) for y in p[:i]), 'prefix collision')
    # “A common origin for all prefix bounds” uses p(x) = 11x mod 295.
    # Here 44x mod 1180 = 4p(x), so the key and the bound scale together.
    # Ties use the numerical shift, the convention of the recorded paths.
    # The deadline accepts an initial segment since the first key is sorted.
    order = sorted(range(1180), key=lambda x: (44*x % 1180, x))
    cutoff = sum(25*(44*x % 1180) <= 24*1180 for x in order)
    rows = {}
    counts = []
    for j, p in enumerate(prefix):
        # Apply the controls only to the 25th shift. At zero-based index 24
        # the last bound is 25p(x) ≤ 24·295. With both filters active the
        # three lists of unused candidates have sizes 208, 376 and 313.
        start = order.index(p[-1])+1 if case in ('order_and_deadline', 'order_only') else 0
        stop = cutoff if case in ('order_and_deadline', 'deadline_only') else 1180
        shifts = sorted(set(order[start:stop]) - set(p))
        counts.append(len(shifts))
        for x in shifts:
            rows[j, x] = tuple(i for i, y in enumerate(p) if (x-y) % 1180 in differences)
    require(counts == record['attempts_by_prefix'], 'attempt counts')
    require(len(set(rows.values())) == record['distinct_masks'], 'mask counts')
    # Each deletion witness leaves an uncovered attempt. This proves
    # irredundancy of one choice. The cardinality query proves minimality
    # over every choice, including those with completely different indices.
    first = set(record['optima'][0])
    require(sorted(d['index'] for d in record['first_optimum_deletions']) == sorted(first),
            'deletion coverage')
    for d in record['first_optimum_deletions']:
        require(first.intersection(rows[d['prefix'], d['shift']]) == {d['index']}, 'deletion')
    # One Boolean per index, shared across all prefixes. For a given
    # (prefix, candidate) the row lists precisely its colliding indices.
    # Their disjunction requires at least one retained collision. An empty
    # row would give false and rule out every possible selection.
    choose = [z3.Bool('i%d' % i) for i in range(24)]
    solver = z3.Solver()
    for row in rows.values():
        solver.add(z3.Or([choose[i] for i in row]))
    # No antichain reduction. First reject all smaller sets. Then exclude the
    # archived optima one by one after checking that each satisfies every row.
    k = record['minimum']
    solver.push()
    solver.add(z3.AtMost(*choose, k-1))
    require(solver.check() == z3.unsat, 'a cheaper solution may exist')
    solver.pop()
    # After the smaller bound failed, every remaining model has exactly k
    # true variables. Asserting k positive assumptions now fixes a complete
    # selection. Each blocking clause removes exactly that selection under
    # the size bound, leaving the other optima available for checking.
    solver.add(z3.AtMost(*choose, k))
    seen = set()
    for sol in record['optima']:
        require(all(type(i) is int and 0 <= i < 24 for i in sol), 'invalid index')
        require(len(sol) == k and sorted(set(sol)) == sol and tuple(sol) not in seen, 'invalid list')
        seen.add(tuple(sol))
        require(solver.check(*(choose[i] for i in sol)) == z3.sat, 'incorrect optimum')
        solver.add(z3.Or([z3.Not(choose[i]) for i in sol]))
    # A remaining model would be an omitted optimum. This test checks
    # completeness at size k. The full size histogram comes from last.py.
    require(solver.check() == z3.unsat, 'missing optimum')
    print(case, len(rows), 'rows, UNSAT at', k-1, 'and exactly', len(seen), ('solution at' if len(seen) == 1 else 'solutions at'), k)


if __name__ == '__main__':
    print('Z3', z3.get_version_string())
    cert = json.loads((HERE / 'certificate.json').read_text(encoding='utf-8'))
    cases = ['order_and_deadline', 'order_only', 'deadline_only', 'neither']
    require(set(cert) == set(cases), 'unexpected cases')
    for name in cases:
        verify(name, cert[name])
