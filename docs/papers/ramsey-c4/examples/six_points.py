"""Enumerate red/blue colorings of labeled six-point graphs. Python 3, no dependencies."""

from itertools import combinations, permutations, product

EDGES = {a + b for a, b in combinations("ABCDEF", 2)}


def cycle(order):
    """The undirected edges of a loop, ignoring any diagonals."""
    return frozenset("".join(sorted(pair)) for pair in zip(order, order[1:] + order[:1]))


CYCLES = {cycle(order) for order in permutations("ABCDEF", 4)}


def valid(red, blue):
    return not any(loop <= red or loop <= blue for loop in CYCLES)


def count(edges):
    edges = sorted(edges)
    total = 0
    for colors in product((0, 1), repeat=len(edges)):
        red = {e for e, c in zip(edges, colors) if c}
        total += valid(red, set(edges) - red)
    return total


def main():
    if len(CYCLES) != 45:
        raise ValueError("Expected three cycles per four-point set")
    # Two three-edge paths. Either color for EF fails until AD changes.
    red, blue = {"DE", "AD", "AF"}, {"AE", "AC", "CF"}
    if not (valid(red, blue) and not valid(red | {"EF"}, blue)
            and not valid(red, blue | {"EF"})
            and valid((red - {"AD"}) | {"EF"}, blue | {"AD"})):
        raise ValueError("Recoloring example failed")
    print("Both colors fail for EF. Switching AD to blue permits red EF.")

    red |= {"AB", "BC", "BF", "CE"}
    blue |= {"BD", "BE", "CD", "DF"}
    if not (red.isdisjoint(blue) and red | blue == EDGES - {"EF"} and valid(red, blue)):
        raise ValueError("The fourteen-edge coloring is invalid")
    for edges, expected in ((red | blue, 24), (EDGES, 0)):
        result = count(edges)
        print(f"{len(edges)} edges: {result:,} of {2**len(edges):,} colorings work.")
        if result != expected:
            raise ValueError("Unexpected count")


if __name__ == "__main__":
    main()
