"""Check the first three patterns of Ćustić et al., Examples 2 and 15.
https://doi.org/10.37236/5157. Python 3, no dependencies.
"""

from itertools import combinations

N = 31
patterns = ({1, 5, 11, 24, 25, 27}, {2, 10, 17, 19, 22, 23}, {3, 4, 7, 13, 15, 20})


def main():
    if len(set.union(*patterns)) != sum(map(len, patterns)):
        raise ValueError("A position has multiple colors")
    for color, marks in enumerate(patterns, 1):
        for offset in range(1, N):
            matches = [(x, (x + offset) % N) for x in marks if (x + offset) % N in marks]
            if len(matches) != 1:
                raise ValueError(f"{color=} {offset=} {matches=}")
            if offset == 4:
                print(f"Channel {color}, four-slot shift: {matches[0]}")

        neighbors = [{v for v in range(N) if v != u and (u + v) % N in marks}
                     for u in range(N)]
        if any(len(a & b) > 1 for a, b in combinations(neighbors, 2)):
            raise ValueError("Found a monochromatic four-cycle")
        if sum(map(len, neighbors)) != 180:
            raise ValueError("Expected 90 edges per color")
    print("All 30 nonzero offsets have one match per channel.")
    print("The sum rule gives 90 edges per color and no monochromatic four-cycle.")


if __name__ == "__main__":
    main()
