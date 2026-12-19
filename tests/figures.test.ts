import { expect, test } from "bun:test";
import {
  admissibleColoring,
  block,
  centreRate,
  collisions,
  completeGraph,
  distances,
  floret,
  fourCycles,
  network,
  packingCells,
  probeReply,
  goldenAngle,
  goldenSpiral,
  goldenSquares,
  neighbours,
  nextTest,
  packing,
  phi,
  prices,
  quarterArc,
  spiralRate,
} from "../scripts/figures.ts";

test("the C59 figure draws 24 copies that share no position", () => {
  const { size, tile, starts, turns } = packing;
  const shifts = starts.flatMap((a) => turns.map((b) => a + b));
  expect(new Set(shifts).size).toBe(24);
  expect(new Set(shifts.flatMap((b) => tile.map((c) => (b + c) % size))).size).toBe(480);
});

test("the Ramsey figure draws three disjoint Singer sets without a four-cycle in one color", () => {
  const { size, sets } = block;
  expect(new Set(sets.flat()).size).toBe(18);
  for (const set of sets) {
    const differences = set.flatMap((a) =>
      set.filter((b) => b !== a).map((b) => (a - b + size) % size),
    );
    expect(new Set(differences).size).toBe(size - 1);
    expect(differences).toHaveLength(size - 1);
    const joined = (u: number, v: number) => u !== v && set.includes((u + v) % size);
    const vertices = Array.from({ length: size }, (_, v) => v);
    for (const u of vertices)
      for (const v of vertices.slice(u + 1))
        expect(vertices.filter((w) => joined(u, w) && joined(v, w)).length).toBeLessThanOrEqual(1);
  }
});

test("the drawn strategy finds the state despite one wrong reply and costs at most 10", () => {
  const majority = (replies: string) => Number(replies.split("1").length - 1 > replies.length / 2);
  let most = 0;
  for (const state of [0, 1])
    for (const reversal of [0, 1])
      for (const wrong of [-1, 0, 1, 2, 3, 4]) {
        let replies = "",
          cost = 0;
        const readings = { state: "", reference: "" };
        for (let test = nextTest(replies); test; test = nextTest(replies)) {
          const honest = test === "state" ? state ^ reversal : reversal;
          const reply = honest ^ Number(replies.length === wrong);
          cost += prices[test];
          readings[test] += reply;
          replies += reply;
        }
        expect(majority(readings.state) ^ majority(readings.reference)).toBe(state);
        most = Math.max(most, cost);
      }
  expect(most).toBe(10);
});

test("the golden section cuts squares that shrink by φ and whose arcs lie on one logarithmic spiral", () => {
  const close = (a: number[], b: number[]) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, 9));
  const { squares, pole } = goldenSquares(1000, 11);
  expect(squares[0]!.size).toBe(1000);
  for (const [i, square] of squares.entries()) {
    if (i) expect(squares[i - 1]!.size / square.size).toBeCloseTo(phi, 9);
    if (i) close(quarterArc(squares[i - 1]!)[1], quarterArc(square)[0]);
    // r = a·e^(bθ) with b = ln φ / (π/2) reaches the start of every arc after a whole number of quarter turns.
    close(goldenSpiral(quarterArc(squares[0]!)[0], pole, (i * Math.PI) / 2), quarterArc(square)[0]);
  }
  expect(Math.exp(spiralRate * (Math.PI / 2))).toBeCloseTo(phi, 12);
  // The flower's centre spiral shrinks by φ per full turn, a quarter of the golden rate.
  const r = (t: number) => Math.hypot(...goldenSpiral([100, 0], [0, 0], t, centreRate));
  expect(r(0) / r(2 * Math.PI)).toBeCloseTo(phi, 12);
  // The pole lies on the diagonal of the rectangle and on the diagonal of the rectangle left after the first cut.
  expect(pole[1] / pole[0]).toBeCloseTo(1 / phi, 9);
  expect((1000 * phi - pole[0]) / pole[1]).toBeCloseTo((1000 * phi - 1000) / 1000, 9);
});

test("the sunflower places florets at golden angles, and its spirals join Fibonacci neighbours", () => {
  expect((goldenAngle * 180) / Math.PI).toBeCloseTo(137.50776, 5);
  const fibonacci = [1, 2];
  while (fibonacci.at(-1)! < 1000) fibonacci.push(fibonacci.at(-1)! + fibonacci.at(-2)!);
  // Vogel's model gives every floret the same area: the radius grows with the square root of the index.
  expect(Math.hypot(...floret(400, 2))).toBeCloseTo(40, 9);
  const links = neighbours(24, 520, 1);
  // Two links per floret, except the last two, which have one and no later floret to join.
  expect(links).toHaveLength(2 * (520 - 24 - 2) + 1);
  for (const [a, b] of links) expect(fibonacci).toContain(b - a);
});

test("the explanation's packing steps match the paper: 480 cells, and a 25th copy always collides", () => {
  const cells = packingCells();
  expect(new Set(cells.map((c) => c.cell)).size).toBe(480);
  expect(collisions(13).length).toBe(20);
  // The interactive figure of the paper: an extra shift of 52 overlaps nine cells.
  expect(collisions(52)).toHaveLength(9);
  const fewest = Math.min(...Array.from({ length: packing.size }, (_, s) => collisions(s).length));
  expect(fewest).toBe(3);
  expect(collisions(125)).toHaveLength(3);
});

test("six points with one connection missing can avoid one-colour loops of four, and with it they cannot", () => {
  const edges = completeGraph(network.size, [network.missing]);
  const coloring = admissibleColoring(network.size, edges)!;
  expect(coloring).toHaveLength(14);
  for (const loop of fourCycles(network.size, edges))
    expect(new Set(loop.map((i) => coloring[i])).size).toBeGreaterThan(1);
  expect(fourCycles(4, completeGraph(4))).toHaveLength(3);
  expect(admissibleColoring(network.size, completeGraph(network.size))).toBeUndefined();
});

test("the three disjoint Singer sets of order 5 produce every distance on 31 positions once", () => {
  for (const set of block.sets)
    expect(distances(set, block.size).sort((a, b) => a - b)).toEqual(
      Array.from({ length: 30 }, (_, i) => i + 1),
    );
  expect(new Set(block.sets.flat()).size).toBe(18);
});

test("the cheapest probe pair of the binary example agrees on cell 0 and disagrees on cell 1", () => {
  expect([probeReply(0, 0, true), probeReply(0, 0, false)]).toEqual([true, true]);
  expect([probeReply(1, 1, true), probeReply(1, 1, false)]).toEqual([true, false]);
});

// The About sketch of a Pareto front must show what its caption says.
test("the Pareto sketch keeps its other dots below the front and gives A and B the same quality", async () => {
  const { dominated, frontier, optimal } = await import("../scripts/diagrams.ts");
  for (const [cost, quality] of dominated) expect(quality).toBeLessThan(frontier(cost));
  // More cost buys more quality along the front, with diminishing returns.
  const front = optimal.map(frontier);
  for (let k = 1; k < front.length; k++) expect(front[k]!).toBeGreaterThan(front[k - 1]!);
  for (let k = 2; k < front.length; k++)
    expect((front[k]! - front[k - 1]!) / (optimal[k]! - optimal[k - 1]!)).toBeLessThan(
      (front[k - 1]! - front[k - 2]!) / (optimal[k - 1]! - optimal[k - 2]!),
    );
  // A is on the front; B has the same quality at a higher cost.
  const a = optimal.find((c) => c === 0.36)!;
  const b = dominated.find(([, q]) => Math.abs(q - frontier(a)) < 0.01)!;
  expect(b[0]).toBeGreaterThan(a);
});

// The user asked for a drawing on each capability card and in front of each step of the loop.
test("every figure the About text names is drawn, and each small drawing is a finite decorative SVG", async () => {
  const { figures } = await import("../scripts/diagrams.ts");
  const source = await Bun.file("src/about.html").text();
  const named = Array.from(source.matchAll(/<!-- figure: ([\w-]+) -->/g), (m) => m[1]!);
  expect(named.filter((name) => name.startsWith("cap-"))).toHaveLength(11);
  expect(named.filter((name) => name.startsWith("step-"))).toHaveLength(4);
  // No figure is named twice, and none is drawn without a place in the text.
  expect(new Set(named).size).toBe(named.length);
  expect(Object.keys(figures).sort()).toEqual([...named].sort());
  for (const name of named.filter((n) => /^(cap|step)-/.test(n))) {
    const svg = figures[name]!();
    expect(svg).toStartWith(`<svg class="about-art" data-art="${name}" viewBox="0 0 `);
    expect(svg).toContain('aria-hidden="true"');
    // A computed coordinate that failed would print as NaN or Infinity.
    expect(svg).not.toMatch(/NaN|Infinity|undefined/);
    expect(svg).not.toContain("<text");
  }
});
