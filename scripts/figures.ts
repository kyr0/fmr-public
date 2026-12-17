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
