#!/usr/bin/env python3
"""Optional witness discovery. Only check.py is needed to verify the result."""

import argparse
import json
import os
from pathlib import Path
import warnings

for key in ("OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[key] = "1"

import numpy as np
from scipy.optimize import linprog, OptimizeWarning

from check import A, HALF, N, SCALE, cosine_table, require, spectrum, verify

DEN = 10**24
TABLE = cosine_table()
IDX = np.arange(HALF+1)
COS = np.cos(2*np.pi*np.arange(N)/N)
DFT = COS[(IDX[:, None]*IDX[None, :]) % N] * np.where((2*IDX) % N, 2, 1)


def witness(slots, zeros):
    """Fit the active equations, refine in integers, then raise the diagonal."""
    require(len(slots) == len(zeros), "unexpected basis")
    matrix = DFT[np.ix_(zeros, slots)]
    data = np.linalg.solve(matrix, -np.ones(len(zeros)))
    v = [0]*(HALF+1)
    v[0] = DEN
    for d, a in zip(slots, data):
        v[d] = round(float(a)*DEN)
    # Use integer cosine numerators for accurate residuals. The checker
    # later certifies the final vector independently of this refinement.
    for _ in range(2):
        residuals = []
        for j in zeros:
            t = DEN*SCALE + sum(v[d]*(1 if d == HALF else 2)*TABLE[j*d % N][0]
                                for d in slots)
            residuals.append(-t/SCALE)
        for d, a in zip(slots, np.linalg.solve(matrix, residuals)):
            v[d] += round(float(a))
    deficit = max(-l for l, h in spectrum(v, TABLE))
    v[0] += 1 + max(0, (deficit+SCALE-1)//SCALE)
    return v


def solve(nonnegative):
    """Find primal support and tight frequencies. Try complementary dual bases."""
    available = sorted(x for x in A if x <= HALF)
    with warnings.catch_warnings():
        warnings.filterwarnings("ignore", "Unrecognized options detected:.*threads",
                                OptimizeWarning)
        lp = linprog(-DFT[0, available], -DFT[1:, available], np.ones(HALF),
                     bounds=(0 if nonnegative else None, None), method="highs-ds",
                     options={"threads": 1, "primal_feasibility_tolerance": 1e-9,
                              "dual_feasibility_tolerance": 1e-9})
    require(lp.success, lp.message)
    slots = [d for d, a in zip(available, lp.x) if abs(a) > 1e-7]
    zeros = [j for j, a in enumerate(lp.slack, start=1) if abs(a) < 1e-7]
    all_slots = set(range(1, HALF+1))
    return (witness(slots, zeros),
            witness(sorted(all_slots-set(slots)), sorted(all_slots-set(zeros))))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="a new output directory")
    args = parser.parse_args()
    f, r = solve(False)
    p, q = solve(True)
    cert = {"f": f, "r": r, "p": p, "q": q}
    report = verify(cert)
    args.output.mkdir()
    for name, value in (("certificate", cert), ("bounds", report)):
        (args.output / (name+".json")).write_text(json.dumps(value, indent=2)+"\n")
    print(json.dumps(report, indent=2))
