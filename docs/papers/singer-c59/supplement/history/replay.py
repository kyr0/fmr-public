"""Recompute the C59 gap covers and audit each conditional Lean proof."""
import argparse
from collections import Counter
from itertools import combinations
import json
from pathlib import Path
import runpy

HERE = Path(__file__).resolve().parent
G = runpy.run_path(str(HERE / "generate.py"))
N, C59, need = G["N"], G["C59"], G["need"]
TILES = [{(x + c) % N for c in C59} for x in range(N)]
OK = set(range(N)) - {(a - b) % N for a in C59 for b in C59}
GAPS = {d for d in OK if d <= N // 2}


def distance(d, q=N):
    return min(d % q, -d % q)


def single(m):
    return {d for d in GAPS if distance(m*d) <= N // 25}


# Paper · “The limits of short-gap arguments”. Unsigned distances
# identify opposite multipliers. Multiplier zero maps all 427 allowed
# labels to zero and cannot improve the one-step minimum.
def projections(cases):
    need(OK == {d for d in range(N) if TILES[0].isdisjoint(TILES[d])}, "differences")
    need(len(OK) == 853 and len(GAPS) == 427, "tile inventory")
    menu = range(1, N//2 + 1)
    sizes = {m: len(single(m)) for m in menu}
    best = min(sizes.values())
    winners = [m for m in menu if sizes[m] == best]
    need(best == 22 and 59 in winners and 455 in winners, "one-step minimum")
    need(single(59) == {d for d in GAPS if d % 20 == 0}, "bin cover")
    directed = sorted(d for d in OK if 91*d % 236 <= 9)
    need({distance(d) for d in directed} == single(455), "short directed lifts")
    avoid21 = set(cases[21]["labels"])
    need(avoid21 == single(455) - {39}, "two-step cover")
    need([d for d in directed if distance(d) not in avoid21] == [39]
         and 91*39 % 236 == 9 and 78 not in OK, "two successive short steps")
    need(set(cases[19]["labels"]) == avoid21 - {197, 275}
         == {d for d in GAPS if distance(91*d, 236) < 9}, "nineteen gaps")
    screen = sorted(GAPS, key=lambda d: (distance(44*d), d))[:16]
    avoid14 = set(cases[14]["labels"])
    need(avoid14 == (set(screen) - {80,81,107,188,375,536}) | {135,242,269,564},
         "screen and fourteen-gap input")
    return dict(least_size=best, multipliers=winners, gaps59=sorted(single(59)),
                forbidden_multiples=sorted(set(range(20,591,20)) - GAPS),
                gaps455=sorted(single(455)), short_directed455=directed,
                gaps44=sorted(single(44)), screen44=screen)


def final_step(path, a, q, ban):
    """Use literal occupancy to partition all 1180 shifts by first failed test."""
    p = lambda x: a*x % q
    rank = lambda x: (p(x), x) if not ban else (p(x), 0)
    taken = set().union(*(TILES[y] for y in path))
    need(len(taken) == len(C59)*len(path) and path[0] == 0, "illegal prefix")
    need(all(rank(x) < rank(y) for x, y in zip(path, path[1:]))
         and all(p(x)*25 <= q*i for i, x in enumerate(path)), "prefix order or budget")
    need(all(distance(x-y) not in ban for x,y in combinations(path,2)), "forbidden label")
    counts = Counter()
    for x in range(N):
        if x in path:
            counts["used"] += 1
        elif rank(x) <= rank(path[-1]):
            counts["order"] += 1
        elif p(x)*25 > q*len(path):
            counts["deadline"] += 1
        elif not taken.isdisjoint(TILES[x]):
            counts["collision"] += 1
        elif any(distance(x-y) in ban for y in path):
            counts["label"] += 1
        else:
            raise ValueError(f"surviving addition {x} to {path}")
    need(sum(counts.values()) == N, "last-step partition")
    return dict(path=path, first_rejection=dict(counts))


# “Successive spacings”, Table 1. Count each depth by extending the
# actual list of shifts. Compare those counts to the relative masks
# from generate.py before asking Lean to verify the generated cover.
def independent(a, q, labels):
    """Enumerate absolute positions without any relative mask or short-step bound."""
    ban = set(labels)
    permitted = OK - ban - {N-x for x in ban}
    by_position = [[] for _ in range(q)]
    for x in sorted(permitted):
        by_position[a*x % q].append(x)
    need(not by_position[0], "strict projection requires separated points")
    levels = [0]*25
    longest = []
    def visit(path, pos):
        k = len(path)
        need(k < 25, "surviving packing")
        levels[k-1] += 1
        if not longest or k > len(longest[0]):
            longest.clear()
        if not longest or k == len(longest[0]):
            longest.append(path)
        for t in range(pos+1, k*q//25+1):
            for x in by_position[t]:
                if all((x-y) % N in permitted for y in path):
                    visit(path + [x], t)
    visit([0], 0)
    depth = levels.index(0)
    lower = min(a*d % q for d in permitted)
    upper = max(q*j//25 - lower*(j-1) for j in range(1, depth+1))
    steps = sum(a*d % q <= upper for d in permitted)
    return dict(lower=lower, upper=upper, step_count=steps, depth=depth,
                levels=levels[:depth+1], nodes=sum(levels),
                last=[final_step(xs, a, q, ban) for xs in longest])


# “Exhaustion and the extremal classes”. The comparison concerns all
# unordered extensions of each fixed packing, without prefix bounds.
def homometric():
    """Equal pair-distance histograms do not fix extension counts."""
    pair = [[0,25,31,56,178,203,443,565,621,646,768,793,1033],
            [0,31,56,178,203,443,615,621,646,768,793,1033,1155]]
    hist = [Counter(distance(x-y) for x,y in combinations(xs, 2)) for xs in pair]
    need(hist[0] == hist[1], "distance histogram")
    data = []
    for xs in pair:
        taken = set().union(*(TILES[x] for x in xs))
        need(len(taken) == 20*len(xs), "overlap")
        singletons = [x for x in range(N) if taken.isdisjoint(TILES[x])]
        need(len(singletons) == 8, "one-shift extensions")
        def extensions(k):
            return [list(ys) for ys in combinations(singletons, k)
                    if len(set().union(*(TILES[y] for y in ys))) == 20*k]
        data.append(dict(shifts=xs, counts=[len(extensions(k)) for k in range(1, 5)],
                         fourth=extensions(4)))
    need([d["counts"] for d in data] == [[8,15,7,0], [8,15,7,1]], "extensions")
    return data


def triples(d, ok):
    """Count increasing compatible triples in the common neighborhood of 0,d."""
    mask = sum(1 << x for x in ok)
    count, later, tails = 0, 0, {}
    for x in sorted(ok, reverse=True):
        if (x-d) % N not in ok:
            continue
        tails[x] = todo = later & ((mask << x) | (mask >> (N-x)))
        while todo:
            y = todo.bit_length()-1
            todo ^= 1 << y
            count += (tails[x] & tails[y]).bit_count()
        later |= 1 << x
    return count


def schedules(cases):
    for r in (17,23,29):
        small = {x for x in OK if distance(x) % r == 0}
        d = min(small)
        cand = [x for x in small if (x-d) % N in small]
        direct = sum(all((a-b) % N in small for a,b in combinations(t,2))
                     for t in combinations(cand,3))
        need(triples(d,small) == direct, "triple counter")
    orders = {
        22: [120,20,500,200,340,100,540,260,40,280,360,440,520,
             220,580,420,380,180,400,80,240,480],
        21: [179,446,13,472,96,363,428,127,44,192,306,153,568,275,70,415,345,280,197,223,555],
        19: [179,446,13,472,96,363,428,127,44,192,306,153,568,415,345,70,280,223,555],
    }
    out = {}
    for n, order in orders.items():
        labels = single(59) if n == 22 else set(cases[n]["labels"])
        need(set(order) == labels and len(order) == n, "branch list")
        ok = OK.copy()
        costs = []
        for d in order:
            costs.append(triples(d,ok))
            ok.difference_update((d,N-d))
        out[str(n)] = dict(order=order, triangles=costs, total=sum(costs), peak=max(costs))
    return out


def rejects(f, *args):
    try:
        f(*args)
    except ValueError:
        return
    raise RuntimeError("unexpected acceptance")


def compute():
    cases = {n: json.loads((HERE / (name+".json")).read_text(encoding="utf-8"))
             for n,name in [(21,"twentyone"), (19,"nineteen"), (14,"fourteen")]}
    proj = projections(cases)
    checks = {}
    modules = []
    for n, config in cases.items():
        p = G["plan"](config)
        need(p["count"] == n, "cover size")
        result = independent(p["a"], p["q"], p["labels"])
        need(result["levels"] == p["counts"] and result["depth"] == p["depth"]
             and result["lower"] == p["lower"] and result["upper"] == p["upper"]
             and [0]+p["tail"] in [row["path"] for row in result["last"]],
             "relative and absolute traversals differ")
        checks[str(n)] = result
        modules.append(G["generate"](p))
        for labels in ([True], [52], [0], [1,1], [1, "by"], [], [591]):
            rejects(G["plan"], dict(config, labels=labels))
        for edit in (dict(modulus=239), dict(multiplier=False), dict(extra=0)):
            rejects(G["plan"], dict(config, **edit))
    for out in ("", "noise", "'x' depends on axioms: [Lean.ofReduceBool]",
                "'x' depends on axioms: [sorryAx]", "'x' depends on axioms: [unknown]"):
        rejects(G["audit_reports"], out, {"x"})
    # The unrestricted counts come from the separate enumeration. Recheck
    # only the winning screen and last-step rejections of the supplied paths.
    transcript = (HERE.parent / "data/enumeration.jsonl").read_text(encoding="utf-8")
    full, _, screen, _ = map(json.loads, transcript.splitlines())
    small = independent(11, 295, proj["screen44"])
    need(screen["m"] == 44 and screen["labels"] == proj["screen44"]
         and screen["levels"] == small["levels"] + [0]*(25-len(small["levels"]))
         and small["nodes"] == 31978, "screen")
    need((full["k"],full["m"],full["levels"][-2:]) == (25,44,[3,0])
         and full["nodes"] == sum(full["levels"]) == 35967460, "full transcript")
    last = [final_step(xs, 11, 295, set()) for xs in full["paths24"]]
    need(len(last) == 3, "final paths")
    data = dict(one_step=proj, conditional=checks, unrestricted_last=last,
                schedules=schedules(cases), homometric=homometric())
    return data, modules


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--python-only", action="store_true", help="skip Lean builds")
    args = parser.parse_args()
    data, modules = compute()
    need(data == json.loads((HERE / "results.json").read_text(encoding="utf-8")),
         "reconstructed results differ")
    print("One-step minimum", data["one_step"]["least_size"], data["one_step"]["multipliers"])
    for key, row in data["conditional"].items():
        print(key, "gaps, first empty level", row["depth"], "prefixes", row["nodes"])
    print("Verified conditional histograms, last steps, screen winner, schedules and homometry.",
          flush=True)
    if not args.python_only:
        for i, (src, printed) in zip((21,19,14), modules):
            print("Kernel check of the 22-gap cover and", i, "gap cover", flush=True)
            reports = G["replay"](src, printed)
            for theorem in ("Forced.reduction", "Projected.reduction", "Projected.firstEmpty"):
                name = "CyclicPacking." + theorem
                print(name, "axioms =", ", ".join(reports[name]), flush=True)


if __name__ == "__main__":
    main()
