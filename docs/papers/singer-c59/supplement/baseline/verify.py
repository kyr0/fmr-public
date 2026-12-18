"""Reproduce the deterministic BBMC2 control and capped target-25 run."""

import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent


def check_instance():
    data = json.loads((HERE.parent / 'data/derivation.json').read_text())
    source = (HERE / 'bbmc.cpp').read_text()
    marks = re.search(r'int tile\[\] = \{([^}]+)\}', source)
    if marks is None or list(map(int, marks[1].split(','))) != data['C59']:
        raise ValueError('BBMC tile mismatch')
    n = data['quotient_order']
    if n != 1180 or f'constexpr int N = {n};' not in source:
        raise ValueError('BBMC modulus mismatch')
    # Reconstruct the induced graph by literal intersections.
    origin = set(data['C59'])
    cells = [{(a + x) % n for a in origin} for x in range(n)]
    nbr = [c for c in cells if c.isdisjoint(origin)]
    edges = sum(u.isdisjoint(v) for i, u in enumerate(nbr) for v in nbr[:i])
    if (len(nbr), edges) != (853, 259728):
        raise ValueError('BBMC graph mismatch')


def main():
    check_instance()
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp) / 'bbmc'
        subprocess.run([os.environ.get('CXX', 'c++'), '-O3', '-std=c++20',
                        HERE / 'bbmc.cpp', '-o', exe], check=True)
        subprocess.run([exe, '--test'], check=True)
        actual = subprocess.check_output([exe], text=True)
        print(actual, end='')
        if actual != (HERE / 'expected.txt').read_text():
            raise ValueError('BBMC capped run mismatch')


if __name__ == '__main__':
    main()
