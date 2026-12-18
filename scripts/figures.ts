/** What the paper cards draw, kept apart from the drawing so that tests can check it against the papers. */

// The packing in §1 of the paper. Its 24 shifts are six starting shifts, each repeated a quarter turn apart.
export const packing = {
  size: 1180,
  tile: [
    0, 52, 141, 247, 301, 323, 351, 384, 434, 485, 643, 670, 730, 839, 861, 896, 932, 1048, 1072,
    1154,
  ],
  starts: [0, 13, 34, 44, 264, 274],
  turns: [0, 295, 590, 885],
};

// The color blocks in §4 of the paper at order 5. The proof starts at order 125 with 15,751 vertices, too many to draw.
// VERIFIED: (exhaustive search of orders 2 to 5) order 5 is the smallest with three disjoint Singer sets. The first two
// are the paper's multiples 1 − 5 and 1 − 25.
export const block = {
  size: 31,
  sets: [
    [11, 16, 18, 24, 27, 28],
    [3, 4, 7, 13, 15, 20],
    [1, 5, 17, 22, 23, 25],
  ],
};

// The optimal strategy for one wrong reply in §5 of the paper. "state" is the test whose reply depends on the state and
// costs 3. "reference" costs 1. Without a next test, the two settled readings decide.
export const prices = { state: 3, reference: 1 };
export function nextTest(replies: string): keyof typeof prices | undefined {
  const [a, b, c, d] = replies;
  if (replies.length < 2) return "state";
  if (a !== b) return replies.length < 3 ? "state" : replies.length < 4 ? "reference" : undefined;
  return replies.length < 4 || (replies.length === 4 && c !== d) ? "reference" : undefined;
}

// The hero draws the golden section and a sunflower head from the same three numbers: the golden ratio φ, the golden
// angle 2π/φ² that remains of a full turn after a golden section, and the rate b of the logarithmic spiral
// r = a·e^(bθ) whose radius grows by the factor φ per quarter turn, b = ln φ / (π/2).
export const phi = (1 + Math.sqrt(5)) / 2;
export const goldenAngle = (2 * Math.PI) / phi ** 2;
export const spiralRate = Math.log(phi) / (Math.PI / 2);
// The spiral at the flower's centre grows by φ per full turn instead of per quarter turn, so four times as many turns
// fit between its outer edge and the pole.
export const centreRate = Math.log(phi) / (2 * Math.PI);
type Point = [number, number];
export type Square = {
  x: number;
  y: number;
  size: number;
  side: "left" | "top" | "right" | "bottom";
};

// Cuts squares from a golden rectangle of the given height, turning clockwise. Each cut leaves a golden rectangle, so
// the cuts close in on one point, the pole of the spiral. Four cuts leave the rectangle scaled by φ⁻⁴ about the pole,
// which gives the pole exactly. Repeated cuts would not: each subtraction loses precision by the factor φ.
export function goldenSquares(height: number, count: number) {
  let [x, y, w, h] = [0, 0, height * phi, height];
  const squares: Square[] = [];
  let pole: Point = [0, 0];
  for (let i = 0; i < Math.max(count, 4); i++) {
    const side = (["left", "top", "right", "bottom"] as const)[i % 4]!;
    const size = side === "left" || side === "right" ? h : w;
    const square = {
      x: side === "right" ? x + w - h : x,
      y: side === "bottom" ? y + h - w : y,
      size,
      side,
    };
    if (i < count) squares.push(square);
    if (side === "left") [x, w] = [x + h, w - h];
    else if (side === "top") [y, h] = [y + w, h - w];
    else if (side === "right") w -= h;
    else h -= w;
    if (i === 3) pole = [x / (1 - phi ** -4), y / (1 - phi ** -4)];
  }
  return { squares, pole };
}

// Where the quarter arc in a square begins and ends, and the corner it turns around. Consecutive arcs meet.
export function quarterArc({ x, y, size: s, side }: Square): [Point, Point, Point] {
  if (side === "left")
    return [
      [x, y + s],
      [x + s, y],
      [x + s, y + s],
    ];
  if (side === "top")
    return [
      [x, y],
      [x + s, y + s],
      [x, y + s],
    ];
  if (side === "right")
    return [
      [x + s, y],
      [x, y + s],
      [x, y],
    ];
  return [
    [x + s, y + s],
    [x, y],
    [x + s, y],
  ];
}

// The logarithmic spiral through the starts of all quarter arcs: after turning t radians clockwise from the start of
// the first arc, its distance to the pole has shrunk by the factor e^(-bt). The flower's centre uses a flatter rate.
export function goldenSpiral(start: Point, pole: Point, t: number, rate = spiralRate): Point {
  const [dx, dy] = [start[0] - pole[0], start[1] - pole[1]];
  const k = Math.exp(-rate * t);
  return [
    pole[0] + k * (dx * Math.cos(t) - dy * Math.sin(t)),
    pole[1] + k * (dx * Math.sin(t) + dy * Math.cos(t)),
  ];
}

// Vogel's model of a sunflower head: floret n sits at n golden angles and radius c·√n, so every floret covers the same
// area.
export function floret(n: number, spacing: number): Point {
  const r = spacing * Math.sqrt(n);
  return [r * Math.cos(n * goldenAngle), r * Math.sin(n * goldenAngle)];
}

// Joins each floret to its two nearest later florets. These links trace the spirals that the eye sees in the head.
export function neighbours(first: number, count: number, spacing: number) {
  const links: [number, number][] = [];
  for (let n = first; n < count; n++) {
    const [x, y] = floret(n, spacing);
    const later = Array.from({ length: count - n - 1 }, (_, i) => n + 1 + i).map((m) => {
      const [u, v] = floret(m, spacing);
      return [m, Math.hypot(u - x, v - y)] as const;
    });
    later.sort((a, b) => a[1] - b[1]);
    for (const [m] of later.slice(0, 2)) links.push([n, m]);
  }
  return links;
}

// The explanations draw the same packing step by step. Each occupied position belongs to one copy, and a 25th copy
// lands on occupied positions wherever it is turned.
export const packingShifts = packing.starts.flatMap((a) => packing.turns.map((b) => a + b));
export function packingCells() {
  return packingShifts.flatMap((shift, copy) =>
    packing.tile.map((mark) => ({ cell: (shift + mark) % packing.size, copy })),
  );
}
export function collisions(shift: number) {
  const occupied = new Set(packingCells().map((c) => c.cell));
  return packing.tile.map((mark) => (shift + mark) % packing.size).filter((c) => occupied.has(c));
}

// A two-colour network for the Ramsey explanation: six points with every connection except 0-3. A search finds a
// colouring without a one-colour loop of four, and finds none once the last connection is added.
export type Edge = [number, number];
export function completeGraph(size: number, missing: Edge[] = []): Edge[] {
  const skip = new Set(missing.map(([u, v]) => u + "-" + v));
  const edges: Edge[] = [];
  for (let u = 0; u < size; u++)
    for (let v = u + 1; v < size; v++) if (!skip.has(u + "-" + v)) edges.push([u, v]);
  return edges;
}
export function fourCycles(size: number, edges: Edge[]) {
  const index = new Map(edges.map(([u, v], i) => [u + "-" + v, i]));
  const edge = (u: number, v: number) => index.get(Math.min(u, v) + "-" + Math.max(u, v));
  const cycles: number[][] = [];
  // a is the smallest point and b < d fixes the direction, so each loop of four appears once.
  for (let a = 0; a < size; a++)
    for (let b = a + 1; b < size; b++)
      for (let d = b + 1; d < size; d++)
        for (let c = a + 1; c < size; c++) {
          if (c === b || c === d) continue;
          const loop = [edge(a, b), edge(b, c), edge(c, d), edge(d, a)];
          if (loop.every((i) => i !== undefined)) cycles.push(loop as number[]);
        }
  return cycles;
}
export function admissibleColoring(size: number, edges: Edge[], colors = 2) {
  const cycles = fourCycles(size, edges);
  const coloring: number[] = [];
  const clash = (last: number) =>
    cycles.some(
      (loop) =>
        loop.every((i) => i <= last) && loop.every((i) => coloring[i] === coloring[loop[0]!]),
    );
  const assign = (i: number): boolean => {
    if (i === edges.length) return true;
    for (let color = 0; color < colors; color++) {
      coloring[i] = color;
      if (!clash(i) && assign(i + 1)) return true;
    }
    return false;
  };
  return assign(0) ? coloring : undefined;
}
export const network = { size: 6, missing: [0, 3] as Edge };

// Each nonzero distance on the circle occurs once between two members of a Singer set.
export function distances(set: number[], size: number) {
  return set.flatMap((a) => set.filter((b) => b !== a).map((b) => (a - b + size) % size));
}

// The probes of the binary example: shift b, then read cell t, at price 1 + b + t. Forward motion reads mark t − b of
// the original pattern, backward motion mark t + b.
export function probeReply(shift: number, cell: number, forward: boolean) {
  const mark = (cell + (forward ? -shift : shift) + packing.size) % packing.size;
  return packing.tile.includes(mark);
}
