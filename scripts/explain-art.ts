/** One figure per step of the plain-language explanations, drawn from the data in figures.ts. */
// VERIFIED: (tests/figures.test.ts) every number a caption states comes from that data: the 480 cells, the 3 and 9
// collisions of a 25th copy, the two-coloring of six points, the Singer distances and the probe pair 1 + 3. Drawing
// them here rather than copying the paper's figures keeps the captions checkable.
import { mkdirSync, writeFileSync } from "node:fs";
import explainers from "../src/explainers.json";
import {
  admissibleColoring,
  block,
  collisions,
  completeGraph,
  network,
  nextTest,
  packing,
  packingCells,
  packingShifts,
  prices,
  probeReply,
} from "./figures.ts";

type Point = [number, number];
type Figure = { svg: string; width: number; height: number };
const tau = Math.PI * 2;
const f = (v: number) => Math.round(v * 100) / 100;
const polar = (c: Point, r: number, turn: number): Point => [
  c[0] + r * Math.sin(turn * tau),
  c[1] - r * Math.cos(turn * tau),
];
const mono = `font-family="ui-monospace, SFMono-Regular, Menlo, monospace"`;
const serif = `font-family="Georgia, 'Times New Roman', serif"`;
const text = (
  x: number,
  y: number,
  value: string | number,
  fill: string,
  size = 13,
  anchor = "middle",
  extra = "",
) =>
  `<text x="${f(x)}" y="${f(y)}" ${mono} font-size="${size}" text-anchor="${anchor}" fill="${fill}"${extra}>${value}</text>`;
const dot = ([x, y]: Point, r: number, fill: string, stroke = "none", width = 0) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const seg = (a: Point, b: Point, stroke: string, width = 1.4, extra = "") =>
  `<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="${stroke}" stroke-width="${width}"${extra}/>`;
const cross = ([x, y]: Point, r: number, stroke: string, width = 2) =>
  `<path d="M${f(x - r)},${f(y - r)}l${2 * r},${2 * r}m0,${-2 * r}l${-2 * r},${2 * r}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`;
const svg = (width: number, height: number, body: string): Figure => ({
  svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" fill="none">${body}</svg>\n`,
  width,
  height,
});

// The colors of the site's spectrum, one for each of the 24 copies.
const spectrum = [
  "#2983ff",
  "#075eff",
  "#5932ef",
  "#a033e6",
  "#f42b99",
  "#ff5650",
  "#ff8d0f",
  "#f6bd03",
];
function along(t: number) {
  const x = t * (spectrum.length - 1),
    i = Math.min(Math.floor(x), spectrum.length - 2);
  const [a, b] = [spectrum[i]!, spectrum[i + 1]!].map((c) =>
    [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)),
  );
  return (
    "#" +
    a!
      .map((v, k) =>
        Math.round(v + (b![k]! - v) * (x - i))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
const copyColor = (copy: number) => along(copy / (packingShifts.length - 1));

const blue = { ink: "#1551d9", light: "#e5f4ff", accent: "#d7249c" };
const violet = { ink: "#7730d6", second: "#d7249c", light: "#fcedff", muted: "#a58fc9" };
const orange = { ink: "#c84a08", warm: "#ec7906", light: "#fff1c8", muted: "#c9a58a" };

// The circle of 1,180 positions with the pattern, and optionally a turned copy.
function circle(ink: string, light: string, copy?: { shift: number; color: string }) {
  const c: Point = [280, 200],
    r = 150;
  const at = (m: number) => polar(c, r, m / packing.size);
  const ticks = Array.from({ length: 20 }, (_, i) =>
    seg(polar(c, r - 5, i / 20), polar(c, r + 5, i / 20), ink, 1, ` opacity=".35"`),
  ).join("");
  const marks = packing.tile.map((m) => dot(at(m), 6.5, ink, light, 1.6)).join("");
  const copies = copy
    ? packing.tile
        .map((m) => dot(polar(c, r, (m + copy.shift) / packing.size), 6.5, copy.color, light, 1.6))
        .join("")
    : "";
  return svg(
    560,
    400,
    `<circle cx="280" cy="200" r="${r}" stroke="${ink}" stroke-width="1.4" opacity=".55"/>${ticks}${marks}${copies}
    ${text(280, 34, "0", ink, 13)}${text(280, 210, "1,180", ink, 15)}${text(280, 228, "positions", ink, 11, "middle", ` opacity=".75"`)}`,
  );
}

// The packing in rows of 59, as Figure 1 of the paper draws it.
function grid(mode: "copies" | "gap") {
  const cell = 9,
    left = 14.5,
    top = 14;
  const owner = new Map(packingCells().map(({ cell: c, copy }) => [c, copy]));
  const candidate = 125;
  const hits = new Set(collisions(candidate));
  const tries = new Set(packing.tile.map((m) => (m + candidate) % packing.size));
  const xy = (i: number): Point => [left + (i % 59) * cell, top + Math.floor(i / 59) * cell];
  let body = "";
  for (let i = 0; i < packing.size; i++) {
    const [x, y] = xy(i),
      copy = owner.get(i);
    const fill = copy === undefined ? "#ffffff" : mode === "copies" ? copyColor(copy) : "#8f9bc0";
    const opacity = copy === undefined ? 0.75 : mode === "copies" ? 1 : 0.45;
    body += `<rect x="${f(x)}" y="${f(y)}" width="${cell - 1.6}" height="${cell - 1.6}" rx="1.4" fill="${fill}" opacity="${opacity}"/>`;
  }
  if (mode === "gap")
    for (const i of tries) {
      const [x, y] = xy(i),
        centre: Point = [x + (cell - 1.6) / 2, y + (cell - 1.6) / 2];
      body += hits.has(i)
        ? cross(centre, 4.4, blue.accent, 2.2)
        : dot(centre, 3.6, "none", blue.ink, 1.6);
    }
  return svg(560, 2 * top + 20 * cell, body);
}

// All 480 occupied positions around the circle, one color per copy.
function proof() {
  const c: Point = [280, 200];
  const ticks = packingCells()
    .map(({ cell, copy }) =>
      seg(
        polar(c, 132, cell / packing.size),
        polar(c, 168, cell / packing.size),
        copyColor(copy),
        1.25,
      ),
    )
    .join("");
  return svg(
    560,
    400,
    `${ticks}<text x="280" y="222" ${serif} font-size="72" text-anchor="middle" fill="${blue.ink}">24</text>
    ${text(280, 252, "copies at most", blue.ink, 12)}`,
  );
}

// Six points on a hexagon with the colored connections that avoid a one-color loop of four.
const hexagon = (i: number): Point => polar([280, 196], 140, i / 6 + 1 / 12);
const networkEdges = completeGraph(network.size, [network.missing]);
const networkColors = admissibleColoring(network.size, networkEdges)!;
function graph(mode: "network" | "full" | "busiest") {
  const colors = [violet.ink, violet.second];
  const degree = (v: number) => networkEdges.filter((e) => e.includes(v)).length;
  const busiest = Math.max(...Array.from({ length: network.size }, (_, v) => degree(v)));
  let body = networkEdges
    .map(([u, v], i) =>
      seg(
        hexagon(u),
        hexagon(v),
        colors[networkColors[i]!]!,
        2.2,
        mode === "busiest" ? ` opacity=".45"` : "",
      ),
    )
    .join("");
  if (mode === "full") {
    const [u, v] = network.missing;
    body += seg(hexagon(u), hexagon(v), "#4b4f6b", 2.2, ` stroke-dasharray="7 6"`);
  }
  for (let v = 0; v < network.size; v++) {
    const big = mode === "busiest" && degree(v) === busiest;
    body += dot(hexagon(v), big ? 13 : 8, big ? violet.ink : violet.light, violet.ink, 2);
    if (big) body += text(hexagon(v)[0], hexagon(v)[1] + 4.5, degree(v), "#ffffff", 13);
  }
  return svg(560, 392, body);
}

// A loop of four in one color breaks the rule; a loop with both colors does not.
function rule() {
  const square = (cx: number, colors: string[], ok: boolean) => {
    const p: Point[] = [
      [cx - 70, 130],
      [cx + 70, 130],
      [cx + 70, 270],
      [cx - 70, 270],
    ];
    const sides = p.map((a, i) => seg(a, p[(i + 1) % 4]!, colors[i]!, 3)).join("");
    const mark = ok
      ? `<path d="M${cx - 14},336l10,10l20,-22" stroke="#178a4c" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`
      : cross([cx, 335], 11, "#d0264a", 3.2);
    return sides + p.map((a) => dot(a, 8, violet.light, violet.ink, 2)).join("") + mark;
  };
  const one = Array(4).fill(violet.ink),
    both = [violet.ink, violet.second, violet.ink, violet.second];
  return svg(560, 392, square(160, one, false) + square(400, both, true));
}

// The three disjoint Singer patterns of order 5 on 31 positions, each drawn as a closed polygon.
function singers() {
  const c: Point = [280, 196],
    colors = ["#7730d6", "#d7249c", "#4e45dd"];
  const at = (i: number) => polar(c, 150, i / block.size);
  let body = `<circle cx="280" cy="196" r="150" stroke="${violet.ink}" opacity=".35" stroke-width="1.2"/>`;
  block.sets.forEach((set, k) => {
    body += `<path d="M${set.map((i) => at(i).map(f).join(",")).join("L")}Z" stroke="${colors[k]}" stroke-width="1.8" opacity=".7"/>`;
  });
  for (let i = 0; i < block.size; i++) {
    const k = block.sets.findIndex((set) => set.includes(i));
    body +=
      k < 0
        ? dot(at(i), 3, violet.light, violet.muted, 1)
        : dot(at(i), 7, colors[k]!, "#ffffff", 1.6);
  }
  return svg(560, 392, body);
}

// The number of points and its cube root on logarithmic axes from 10^3 to 10^9.
function growth(annotate: boolean) {
  const x = (e: number) => 120 + ((e - 3) / 6) * 340,
    y = (e: number) => 340 - (e / 9) * 300;
  let body = `<path d="M120,40V340H480" stroke="#4b4f6b" stroke-width="1.2" opacity=".6"/>`;
  for (const e of [3, 6, 9]) {
    body += text(x(e), 362, (10 ** e).toLocaleString("en-US"), "#4b4f6b", 11);
    body += seg([x(e), 340], [x(e), 345], "#4b4f6b", 1.2);
  }
  for (const e of [0, 3, 6, 9])
    body += text(112, y(e) + 4, (10 ** e).toLocaleString("en-US"), "#4b4f6b", 10, "end");
  body += seg([x(3), y(3)], [x(9), y(9)], "#4b4f6b", 1.6, ` stroke-dasharray="6 6" opacity=".7"`);
  body += seg([x(3), y(1)], [x(9), y(3)], violet.ink, 3);
  for (const e of [3, 6, 9])
    body += dot([x(e), y(e / 3)], 6, violet.ink, "#ffffff", 2) + dot([x(e), y(e)], 4, "#4b4f6b");
  body +=
    text(x(7.6), y(8.1), "points", "#4b4f6b", 12) +
    text(x(7.7), y(2.6) - 14, "cube root", violet.ink, 13);
  if (annotate) {
    body += `<path d="M${x(3)},${y(0.4)}H${x(9)}" stroke="${violet.second}" stroke-width="1.6" marker-end="url(#tip)"/>`;
    body += `<path d="M${x(9) + 18},${y(1)}V${y(3)}" stroke="${violet.second}" stroke-width="1.6" marker-end="url(#tip)"/>`;
    body += text(x(6), y(0.4) - 8, "× 1,000,000 points", violet.second, 12);
    body += text(x(9) + 26, y(2) + 4, "× 100", violet.second, 12, "start");
    body = `<defs><marker id="tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L8,4L0,8Z" fill="${violet.second}"/></marker></defs>${body}`;
  }
  return svg(560, 380, body);
}

// The circle with arrows for the two possible directions of the move.
function direction() {
  const c: Point = [280, 200];
  const at = (m: number) => polar(c, 130, m / packing.size);
  const arc = (from: number, to: number, r: number) => {
    const [a, b] = [polar(c, r, from), polar(c, r, to)];
    return `M${a.map(f).join(",")}A${r},${r} 0 0 ${to > from ? 1 : 0} ${b.map(f).join(",")}`;
  };
  return svg(
    560,
    400,
    `<defs><marker id="arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L8,4L0,8Z" fill="${orange.ink}"/></marker></defs>
    <circle cx="280" cy="200" r="130" stroke="${orange.ink}" stroke-width="1.4" opacity=".55"/>
    ${packing.tile.map((m) => dot(at(m), 6, orange.ink, orange.light, 1.5)).join("")}
    <path d="${arc(-0.06, 0.06, 168)}" stroke="${orange.ink}" stroke-width="2.2" marker-end="url(#arrow)"/>
    <path d="${arc(0.56, 0.44, 168)}" stroke="${orange.ink}" stroke-width="2.2" marker-end="url(#arrow)"/>
    ${text(280, 22, "forward", orange.ink, 13)}${text(280, 392, "backward", orange.ink, 13)}
    <text x="280" y="222" ${serif} font-size="64" text-anchor="middle" fill="${orange.ink}">?</text>`,
  );
}

// A strip of positions −4 to 5 with the dots after a turn, and the reading at one position.
function strip(y: number, label: string, shift: number, forward: boolean, read?: number) {
  const left = 150,
    size = 32;
  let body = text(left - 14, y + 21, label, orange.ink, 12, "end");
  for (let p = -4; p <= 5; p++) {
    const x = left + (p + 4) * size,
      cell = (p + packing.size) % packing.size;
    const filled = probeReply(shift, cell, forward);
    body += `<rect x="${x}" y="${y}" width="${size - 4}" height="${size - 4}" rx="5" fill="${p === read ? orange.light : "#ffffff"}" stroke="${orange.ink}" stroke-opacity="${p === read ? 1 : 0.3}" stroke-width="${p === read ? 2 : 1}"/>`;
    if (filled) body += dot([x + (size - 4) / 2, y + (size - 4) / 2], 8, orange.ink);
  }
  if (read !== undefined) {
    const answer = probeReply(shift, (read + packing.size) % packing.size, forward) ? "yes" : "no";
    body += text(
      left + 10 * size + 14,
      y + 19,
      answer,
      orange.ink,
      13,
      "start",
      ` font-weight="600"`,
    );
  }
  return body;
}
function axis(y: number) {
  return Array.from({ length: 10 }, (_, i) =>
    text(150 + i * 32 + 14, y, i - 4, "#4b4f6b", 10),
  ).join("");
}
function sensor() {
  const eye = `<path d="M${150 + 5 * 32 + 14},58l-8,-14h16z" fill="${orange.ink}"/>`;
  return svg(
    560,
    270,
    `${eye}${text(150 + 5 * 32 + 14, 34, "sensor", orange.ink, 11)}${axis(84)}
    ${strip(96, "before", 0, true)}${strip(146, "if forward", 1, true, 1)}${strip(196, "if backward", 1, false, 1)}`,
  );
}
function pair() {
  return svg(
    560,
    330,
    `${text(30, 30, "Position 0, no turn · cost 1", orange.ink, 12, "start", ` font-weight="600"`)}${axis(52)}
    ${strip(62, "if forward", 0, true, 0)}${strip(102, "if backward", 0, false, 0)}
    ${text(30, 182, "Position 1 after a turn by one · cost 3", orange.ink, 12, "start", ` font-weight="600"`)}${axis(204)}
    ${strip(214, "if forward", 1, true, 1)}${strip(254, "if backward", 1, false, 1)}
    ${text(280, 318, "1 + 3 = 4 units", orange.ink, 13)}`,
  );
}

// Three tiles: swapped answers, a wrong answer and a price.
function complications() {
  const tile = (x: number, title: string, art: string) =>
    `<rect x="${x}" y="110" width="150" height="150" rx="18" fill="#ffffff" fill-opacity=".7" stroke="${orange.ink}" stroke-opacity=".35"/>${art}${text(x + 75, 292, title, orange.ink, 12)}`;
  const swap = `${text(110, 175, "yes", orange.ink, 18)}${text(110, 225, "no", orange.ink, 18)}
    <path d="M140,170c22,8,22,40,0,48m0,0l7,-2m-7,2l3,-7M80,218c-22,-8,-22,-40,0,-48m0,0l-7,2m7,-2l-3,7" stroke="${orange.warm}" stroke-width="2" stroke-linecap="round"/>`;
  const wrong = `${text(280, 196, "yes", orange.ink, 18)}${cross([280, 190], 22, "#d0264a", 3)}${text(280, 236, "a wrong reading", orange.ink, 10)}`;
  const price = `${dot([450, 180], 46, orange.light, orange.ink, 2)}${text(450, 176, "1 + turn", orange.ink, 11)}${text(450, 192, "+ position", orange.ink, 11)}${text(450, 246, "per reading", orange.ink, 10)}`;
  return svg(
    560,
    340,
    tile(35, "swapped", swap) + tile(205, "wrong", wrong) + tile(375, "price", price),
  );
}

// Worst-case cost: the fixed plan repeats the pair of cost 4 three times, the adaptive plan needs at most 10.
function costs() {
  const unit = 34,
    left = 110;
  let body = "";
  for (let k = 0; k < 3; k++)
    body += `<rect x="${left + k * 4 * unit}" y="90" width="${4 * unit - 4}" height="54" rx="8" fill="${orange.warm}" opacity="${0.55 + 0.15 * k}"/>${text(left + k * 4 * unit + 2 * unit, 122, "1 + 3", "#ffffff", 12)}`;
  body += `<rect x="${left}" y="196" width="${10 * unit - 4}" height="54" rx="8" fill="${orange.ink}"/>`;
  body +=
    text(left - 12, 122, "fixed", orange.ink, 12, "end") +
    text(left - 12, 228, "adaptive", orange.ink, 12, "end");
  body += text(left + 12 * unit + 8, 124, "12", orange.ink, 18, "start", ` font-weight="600"`);
  body += text(left + 10 * unit + 8, 230, "10", orange.ink, 18, "start", ` font-weight="600"`);
  return svg(560, 320, body);
}

// The adaptive strategy as a tree, as on the card: large dots are the reading that costs 3, small rings the one that
// costs 1. The branch where the first two readings disagree is drawn in the accent color.
function adapt() {
  const point = (replies: string): Point => [
    280 + 480 * ((parseInt("0" + replies, 2) + 0.5) / 2 ** replies.length - 0.5),
    34 + 52 * replies.length,
  ];
  let links = "",
    marks = "",
    labels = "";
  const draw = (replies: string, spent: number): number => {
    const p = point(replies),
      test = nextTest(replies);
    const color = replies.length >= 2 && replies[0] !== replies[1] ? "#d0264a" : orange.ink;
    if (!test) {
      labels += text(p[0], p[1] + 22, spent, color, 13, "middle", ` font-weight="600"`);
      marks += seg([p[0] - 5, p[1]], [p[0] + 5, p[1]], color, 2.4);
      return spent;
    }
    marks +=
      test === "state" ? dot(p, 8, color, color, 1.4) : dot(p, 5.5, orange.light, color, 1.8);
    for (const reply of ["0", "1"]) {
      const q = point(replies + reply);
      const branch = (replies + reply).length >= 2 && (replies + reply)[0] !== (replies + reply)[1];
      links += seg(p, q, branch ? "#d0264a" : orange.warm, 1.6, ` opacity=".9"`);
      draw(replies + reply, spent + prices[test]);
    }
    return spent;
  };
  draw("", 0);
  const legend = `${dot([200, 384], 8, orange.ink)}${text(216, 388, "costs 3", orange.ink, 11, "start")}${dot([310, 384], 5.5, orange.light, orange.ink, 1.8)}${text(324, 388, "costs 1", orange.ink, 11, "start")}`;
  return svg(560, 400, links + marks + labels + legend);
}

// The last step names three transfers; each tile draws a plain sign for one of them.
type Tile = { label: string; glyph: (cx: number, cy: number) => string };
function transfers(ink: string, tiles: Tile[]) {
  const body = tiles
    .map(({ label, glyph }, i) => {
      const x = 280 - (tiles.length * 170 - 20) / 2 + i * 170;
      // A label longer than the tile breaks at the space nearest its middle.
      const spaces = [...label.matchAll(/ /g)].map((m) => m.index);
      const cut = spaces.sort(
        (a, b) => Math.abs(a - label.length / 2) - Math.abs(b - label.length / 2),
      )[0];
      const lines =
        label.length > 16 && cut !== undefined
          ? [label.slice(0, cut), label.slice(cut + 1)]
          : [label];
      const caption = lines.map((line, k) => text(x + 75, 272 + k * 17, line, ink, 12)).join("");
      return `<rect x="${x}" y="90" width="150" height="150" rx="18" fill="#ffffff" fill-opacity=".7" stroke="${ink}" stroke-opacity=".35"/>${glyph(x + 75, 165)}${caption}`;
    })
    .join("");
  return svg(560, 310, body);
}
const slots = (cx: number, cy: number, colors: string[]) =>
  colors
    .map((color, row) =>
      Array.from({ length: 6 }, (_, k) => {
        const [x, y] = [cx - 50 + k * 20, cy - 24 + row * 24];
        const used = k % 3 === row;
        return `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="3" fill="${used ? color : "#ffffff"}" stroke="${color}" stroke-opacity="${used ? 1 : 0.35}"/>`;
      }).join(""),
    )
    .join("");
const ring = (cx: number, cy: number, colors: string[]) =>
  `<circle cx="${cx}" cy="${cy}" r="36" stroke="#4b4f6b" stroke-opacity=".4"/>` +
  colors
    .map((color, c) =>
      [0, 0.37, 0.71]
        .map((m) => dot(polar([cx, cy], 36, m + c * 0.09), 5, color, "#ffffff", 1.2))
        .join(""),
    )
    .join("");
const hub = (cx: number, cy: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const q = polar([cx, cy], 42, i / 6);
    return (
      seg([cx, cy], q, i % 2 ? violet.second : violet.ink, 2) +
      dot(q, 6, violet.light, violet.ink, 1.6)
    );
  }).join("") + dot([cx, cy], 9, violet.ink, "#ffffff", 1.6);
const motor = (cx: number, cy: number) =>
  `<circle cx="${cx}" cy="${cy}" r="30" stroke="${orange.ink}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="5" fill="${orange.ink}"/>${seg([cx, cy], [cx + 21, cy - 21], orange.ink, 2.4)}
  <path d="M${cx - 44},${cy - 10}a46,46 0 0 1 30,-34m0,0l-9,-1m9,1l-4,8M${cx + 44},${cy + 10}a46,46 0 0 1 -30,34m0,0l9,1m-9,-1l4,-8" stroke="${orange.warm}" stroke-width="2" stroke-linecap="round"/>`;

const gear = (cx: number, cy: number, ink: string) =>
  Array.from({ length: 8 }, (_, i) =>
    seg(polar([cx, cy], 26, i / 8), polar([cx, cy], 38, i / 8), ink, 7),
  ).join("") +
  `<circle cx="${cx}" cy="${cy}" r="27" fill="#ffffff" stroke="${ink}" stroke-width="2.4"/><circle cx="${cx}" cy="${cy}" r="9" stroke="${ink}" stroke-width="2.4"/>`;
// A signal and its inverted copy: the receiver does not know which one it sees.
const phase = (cx: number, cy: number) => {
  const wave = (y: number, sign: number) =>
    "M" +
    Array.from(
      { length: 41 },
      (_, i) => `${f(cx - 48 + i * 2.4)},${f(y - sign * 13 * Math.sin((i / 40) * 4 * Math.PI))}`,
    ).join("L");
  return `<path d="${wave(cy - 18, 1)}" stroke="${orange.ink}" stroke-width="2.4"/><path d="${wave(cy + 22, -1)}" stroke="${orange.warm}" stroke-width="2.4" stroke-dasharray="5 4"/>`;
};

const figures: Record<string, Record<string, () => Figure>> = {
  "singer-c59": {
    pattern: () => circle(blue.ink, blue.light),
    copy: () => circle(blue.ink, blue.light, { shift: 13, color: blue.accent }),
    packing: () => grid("copies"),
    gap: () => grid("gap"),
    proof,
    transfer: () =>
      transfers(blue.ink, [
        {
          label: "wireless networks",
          glyph: (x, y) => slots(x, y, [blue.ink, blue.accent, "#5932ef"]),
        },
        {
          label: "real-time computing",
          glyph: (x, y) => ring(x, y, [blue.ink, blue.accent, "#5932ef"]),
        },
        { label: "production scheduling", glyph: (x, y) => gear(x, y, blue.ink) },
      ]),
  },
  "ramsey-c4": {
    network: () => graph("network"),
    rule,
    full: () => graph("full"),
    busiest: () => graph("busiest"),
    singer: singers,
    growth: () => growth(false),
    scale: () => growth(true),
    transfer: () => transfers(violet.ink, [{ label: "basic research", glyph: hub }]),
  },
  "binary-probes": {
    pattern: () => circle(orange.ink, orange.light),
    direction,
    sensor,
    complications,
    pair,
    costs,
    adapt,
    transfer: () =>
      transfers(orange.ink, [
        { label: "motion control", glyph: motor },
        { label: "digital communications", glyph: phase },
      ]),
  },
};

// Writes every step's figure to assets/explain and returns its address and size for the markup.
export function explainFigures() {
  mkdirSync("docs/assets/explain", { recursive: true });
  const sizes: Record<string, { src: string; width: number; height: number }> = {};
  for (const [slug, e] of Object.entries(explainers))
    e.steps.forEach((step, i) => {
      const draw = figures[slug]?.[step.art];
      if (!draw) throw new Error(`No figure ${step.art} for ${slug}`);
      const { svg: body, width, height } = draw();
      const src = `assets/explain/${slug}-${i + 1}.svg`;
      writeFileSync("docs/" + src, body);
      sizes[`${slug}/${i}`] = { src, width, height };
    });
  return sizes;
}
