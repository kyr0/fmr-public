import { expect, test } from "bun:test";
import { block, nextTest, packing, prices } from "../scripts/figures.ts";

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
