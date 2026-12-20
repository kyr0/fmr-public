// SVG hit areas and visible lines share the same route. Keep long links
// between columns, away from labels. Rows have a spacing of z/5.
// The build sets this file before the explorer's code, which calls route where it draws a link (scripts/smu.ts).
// VERIFIED: (scripts/check-browser.ts) the example draws each of its 41 links with a place to click.
// eslint-disable-next-line no-unused-vars
function route(a, b, x, y, X, Y, z, shape, step) {
  if (!shape || Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) < 2) return shape;
  const row = z / 5,
    half = step / 2;
  const left = x - half,
    right = x + half;
  const path = {
    3: [
      [left, y],
      [left, Y],
    ],
    12: [
      [right, y],
      [right, Y],
    ],
    11: [
      [right, y],
      [right, Y],
    ],
    10: [
      [right, y],
      [right, Y],
    ],
    9: [
      [x, y + row * 0.39],
      [left - 0.057 * step, y + row * 0.39],
      [left - 0.057 * step, Y - row * 0.46],
      [X, Y - row * 0.46],
    ],
    8: [
      [left, y],
      [left, Y - row * 0.56],
      [X, Y - row * 0.56],
    ],
  }[a];
  shape.d =
    "M" + [x, y].join(" ") + [...path, [X, Y]].map((point) => " L" + point.join(" ")).join("");
  shape.head = "";
  return shape;
}
