/** Line art for the directory. The logo and hero are decorative. The three paper figures draw data from the papers. */
import { crc32, deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";
import {
  block,
  centreRate,
  floret,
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
} from "./figures.ts";

const tau = Math.PI * 2;
const series = (length: number, draw: (i: number) => string) =>
  Array.from({ length }, (_, i) => draw(i)).join("");
const f = (value: number) => Math.round(value * 100) / 100;
type Point = [number, number];
const xy = ([x, y]: Point) => f(x) + "," + f(y);
function polar(cx: number, cy: number, r: number, t: number): Point {
  return [cx + r * Math.sin(t * tau), cy - r * Math.cos(t * tau)];
}
function line(a: Point, b: Point, width = 1, opacity = 1) {
  return `<path d="M${xy(a)}L${xy(b)}" stroke-width="${width}" opacity="${opacity}"/>`;
}
function dot([x, y]: Point, r: number, color: string, outline = "none", stroke = 0) {
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${color}" stroke="${outline}" stroke-width="${stroke}"/>`;
}
function svg(w: number, h: number, contents: string, mode = "xMidYMid meet") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="${mode}" fill="none">${contents}</svg>`;
}
function spectrum(width: number) {
  return `<linearGradient id="s" gradientUnits="userSpaceOnUse" x1="0" x2="${width}" y1="0" y2="0">
  <stop stop-color="#2983ff"/><stop offset=".31" stop-color="#075eff"/>
  <stop offset=".425" stop-color="#5932ef"/><stop offset=".51" stop-color="#a033e6"/>
  <stop offset=".63" stop-color="#f42b99"/><stop offset=".74" stop-color="#ff5650"/>
  <stop offset=".85" stop-color="#ff8d0f"/><stop offset="1" stop-color="#f6bd03"/></linearGradient>`;
}

// Control rows of one continuous ruled surface. Hermite interpolation moves
// the two crests with depth, with a folded saddle between them. Every row starts flat on the bottom edge (y = 370), so
// the first hill rises from the ground.
const sections = [
  [
    40, 370, 170, 370, 189, 78, 368, 78, 473, 78, 508, 248, 606, 248, 746, 248, 790, 105, 908, 105,
    1019, 105, 1080, 180, 1180, 200,
  ],
  [
    60, 370, 180, 370, 224, 153, 383, 149, 489, 146, 510, 272, 616, 276, 714, 280, 742, 62, 832, 62,
    939, 62, 941, 294, 1180, 215,
  ],
  [
    80, 370, 190, 370, 254, 245, 328, 245, 423, 245, 467, 327, 536, 307, 616, 284, 639, 39, 732, 39,
    849, 39, 805, 359, 1180, 256,
  ],
  [
    100, 370, 200, 370, 241, 330, 337, 330, 491, 330, 492, 290, 518, 259, 574, 192, 611, 116, 705,
    116, 826, 116, 836, 395, 1180, 293,
  ],
];
function waveSection(t: number) {
  const pos = t * (sections.length - 1);
  const i = Math.min(Math.floor(pos), sections.length - 2);
  const u = pos - i;
  const before = sections[Math.max(0, i - 1)],
    left = sections[i],
    right = sections[i + 1],
    after = sections[Math.min(i + 2, sections.length - 1)];
  const coords = left.map((a, j) => {
    const b = right[j],
      m = (b - before[j]) / 2,
      n = (after[j] - a) / 2;
    return a + u * (m + u * (3 * (b - a) - 2 * m - n + u * (2 * (a - b) + m + n)));
  });
  return Array.from({ length: coords.length / 2 }, (_, j): Point => [
    coords[2 * j],
    coords[2 * j + 1],
  ]);
}
function wavePoint(row: Point[], t: number): Point {
  const k = Math.min(Math.floor(t), 3),
    u = t - k,
    v = 1 - u;
  const [a, b, c, d] = row.slice(k * 3, k * 3 + 4);
  return [0, 1].map(
    (j) => v * v * v * a[j] + 3 * v * v * u * b[j] + 3 * v * u * u * c[j] + u * u * u * d[j],
  ) as Point;
}
const slice = (row: Point[]) => "M" + xy(row[0]) + "C" + row.slice(1).map(xy).join(" ");
// Depth, position along the crest and end of the plumb line of the three marked points.
const guides = [
  [0, 1, 297],
  [0.68, 3, 330],
  [0.43, 1.9, 84],
];
const guideColors = ["#4531bb", "#cb295f", "#9d248b"];
function waveform() {
  const lines = series(111, (i) => `<path d="${slice(waveSection(i / 110))}"/>`);
  const depths = Array.from({ length: 42 }, (_, i) => waveSection(i / 41));
  const cross = series(
    136,
    (i) => `<path d="M${depths.map((row) => xy(wavePoint(row, (4 * i) / 136))).join(" ")}"/>`,
  );
  // A soft atmospheric underprint keeps the field legible on a high-DPI display.
  const wash = series(24, (i) => {
    const row = waveSection(i / 24);
    return `<path d="${slice(row)}L1180,500H-130Z"/>`;
  });
  const marks: Point[] = [
    [202, 83],
    [282, 286],
    [482, 45],
    [520, 185],
    [714, 309],
    [868, 213],
    [967, 52],
  ];
  const reg = marks.map(([x, y]) => `<path d="M${x - 4},${y}h8m-4,-4v8"/>`).join("");
  const guide = guides
    .map(([depth, u, end], i) => {
      const [x, y] = wavePoint(waveSection(depth), u);
      const color = guideColors[i];
      return `<g stroke="${color}" stroke-width=".85"><path opacity=".64" stroke-dasharray="3 4" d="M${f(x)} ${f(y)}V${end}"/>
    ${dot([x, y], 4.6, color, "white", 1.6)}
    ${dot([x, end], 2.5, color)}
    </g>`;
    })
    .join("");
  const grid = `<pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" stroke="#424967" stroke-opacity=".15" stroke-width="1"/></pattern>`;
  return svg(
    1000,
    370,
    `<defs>${spectrum(1000)}${grid}</defs>
    <rect width="1000" height="370" fill="url(#grid)"/>
    <g fill="url(#s)" fill-opacity=".023">${wash}</g>
    <g stroke="url(#s)" stroke-width=".73" stroke-opacity=".8">${lines}</g>
    <g stroke="url(#s)" stroke-width=".64" stroke-opacity=".46">${cross}</g>
    <g stroke="#373955" stroke-opacity=".56" stroke-width="1.1">${reg}</g>
    ${guide}`,
    "xMaxYMax meet",
  );
}

// Light that runs along four contours of the same surface, drawn over the still image. Animating spectrum.svg itself
// would repaint its 250 curves on every frame. Here a frame repaints a few short strokes.
export function heroMotion() {
  // VERIFIED: (Chromium without a GPU, 1440 px wide at 2x) this overlay takes 13% of one core. Smooth, independent
  // animations inside the hero took 63%. Whole-second periods and delays with 24 steps per second keep every pulse and
  // ring on one clock, so the browser draws 24 frames per second at most.
  const clock = (seconds: number, delay: number) =>
    `animation-duration:${seconds}s;animation-delay:${delay}s;animation-timing-function:steps(${seconds * 24})`;
  const trail = 17;
  // Strokes of growing length end at the same point, so their overlap fades from the head to the tail. The leading gap
  // aligns them, which lets one animated offset on the group move them all. The head has round caps, which would draw
  // that gap's empty first dash as a stray dot, so it leads by its own offset instead.
  const dashes = Array.from({ length: 5 }, (_, i) => f(trail * ((i + 1) / 5) ** 1.7));
  // The pulses travel 112% of their path, so these periods keep the speed they had over 90%.
  const pulses = [
    [0.05, 37, -7],
    [0.32, 46, -34],
    [0.58, 41, -21],
    [0.88, 51, -2],
  ]
    .map(([depth, seconds, delay]) => {
      const path = (dash: string) =>
        `<path pathLength="100" stroke-dasharray="${dash} 300" d="${slice(waveSection(depth))}"/>`;
      const strokes = dashes.map((n) => path(`0 ${f(trail - n)} ${n}`)).join("");
      const time = clock(seconds, delay);
      return `<g style="${time}">${strokes}</g><g class="head" style="--lead:${-trail}px;${time}">${path("0.01")}</g>`;
    })
    .join("");
  const rings = guides
    .map(([depth, u], i) => {
      const [x, y] = wavePoint(waveSection(depth), u);
      return `<circle cx="${f(x)}" cy="${f(y)}" r="5" stroke="${guideColors[i]}" style="animation-delay:${i * 4}s"/>`;
    })
    .join("");
  // The artwork fades in from the left. This gradient gives the pulses the same edge and fades them out before the
  // right edge, without animating their opacity: each pulse appears and disappears where it is transparent.
  const edge = `<linearGradient id="pulse" gradientUnits="userSpaceOnUse" x1="120" x2="1000"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".25" stop-color="#fff"/><stop offset=".7" stop-color="#fff"/><stop offset=".98" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  return `<div class="motion" aria-hidden="true"><svg viewBox="0 0 1000 370" preserveAspectRatio="xMaxYMax meet" fill="none" focusable="false"><defs>${edge}</defs><g class="pulses" stroke="url(#pulse)">${pulses}</g>${rings}</svg></div>`;
}

// Hero: the golden section with a sunflower head at its pole. Squares cut from a golden rectangle, their quarter arcs,
// and dashed through the same junctions the logarithmic spiral r = a·e^(bθ) with b = ln φ / (π/2). The head inside
// follows Vogel's model: floret n sits at n golden angles and radius c·√n, joined to its two nearest later florets,
// and the next 34 positions carry the petals, which reach φ times the radius of the head. At the centre the golden
// spiral itself continues. One image keeps both on one coordinate system, and its view box is centred on the pole, so
// the page can place and mirror it about that point. Strokes keep their screen width at every scale.
function goldenFlower() {
  const height = 1000;
  const width = height * phi;
  const { squares, pole } = goldenSquares(height, 4);
  const tip = 220;
  const head = tip / phi;
  const count = 520;
  const first = 24;
  const c = head / Math.sqrt(count);
  const centre = c * Math.sqrt(first - 0.5);
  // The petals start at the head and reach twice as far beyond it as the tip circle of 220 units; every second petal
  // around the head is smaller by the factor φ. Petal i sits at i golden angles, so neighbours alternate by angle.
  const petalBase = head + c * 0.6;
  const petalTip = petalBase + 2 * (tip - petalBase);
  const start = quarterArc(squares[0]!)[0];
  const r0 = Math.hypot(start[0] - pole[0], start[1] - pole[1]);
  const turn = (r: number) => Math.log(r0 / r) / spiralRate;
  const spiralPath = (from: number, to: number, steps: number, rate = spiralRate) =>
    series(
      steps + 1,
      (i) =>
        (i ? "L" : "M") + xy(goldenSpiral(start, pole, from + ((to - from) * i) / steps, rate)),
    );
  const cuts = squares.map(
    ({ x, y, size }) => `<path d="M${f(x)},${f(y)}h${f(size)}v${f(size)}h${f(-size)}Z"/>`,
  );
  const arcs = squares.map((square) => {
    const [from, to] = quarterArc(square);
    const r = f(square.size);
    return `<path d="M${xy(from)}A${r},${r} 0 0 1 ${xy(to)}"/>`;
  });
  // The diagonals meet at the pole; they stop at the petals.
  const towards = (corner: Point) => {
    const [dx, dy] = [pole[0] - corner[0], pole[1] - corner[1]];
    const k = 1 - petalTip / Math.hypot(dx, dy);
    return `<path d="M${xy(corner)}L${xy([corner[0] + k * dx, corner[1] + k * dy])}"/>`;
  };
  const diagonals = [
    [0, 0],
    [width, height],
    [width, 0],
    [height, height],
  ].map((p) => towards(p as Point));
  const corners: Point[] = [
    [0, 0],
    [width, 0],
    [0, height],
    [width, height],
  ];
  const reg = corners.map(([x, y]) => `<path d="M${f(x - 22)},${f(y)}h44m-22,-22v44"/>`).join("");
  const at = (n: number): Point => {
    const [x, y] = floret(n, c);
    return [pole[0] + x, pole[1] + y];
  };
  const links = neighbours(first, count, c)
    .map(([a, b]) => `M${xy(at(a))}L${xy(at(b))}`)
    .join("");
  const seeds = series(count - first, (i) => dot(at(first + i), f(c * 0.2), "url(#h)"));
  const angle = (i: number) => ((count + 1 + i) * goldenAngle) % tau;
  const byAngle = Array.from({ length: 34 }, (_, i) => i).sort((a, b) => angle(a) - angle(b));
  const petals = series(34, (i) => {
    const t = angle(i);
    const scale = byAngle.indexOf(i) % 2 ? 1 / phi : 1;
    const outer = petalBase + 2 * (tip - petalBase) * scale;
    const mid = (petalBase + outer) / 2;
    const side = 2 * petalBase * (tau / 34) * 0.62 * scale;
    const along = (r: number, s: number): Point => [
      pole[0] + r * Math.cos(t) - s * Math.sin(t),
      pole[1] + r * Math.sin(t) + s * Math.cos(t),
    ];
    return `<path d="M${xy(along(petalBase, 0))}Q${xy(along(mid, side))} ${xy(along(outer, 0))}Q${xy(along(mid, -side))} ${xy(along(petalBase, 0))}Z"/>`;
  });
  // A dot marks where each petal joins the head, on the circle through all 34 joins. They are drawn like the marked
  // points on the waves, a filled disc in a white ring, in the waves' violet for long petals and crimson for short ones.
  const joins = series(34, (i) => {
    const t = angle(i);
    return dot(
      [pole[0] + petalBase * Math.cos(t), pole[1] + petalBase * Math.sin(t)],
      7,
      byAngle.indexOf(i) % 2 ? guideColors[1]! : guideColors[0]!,
      "white",
      1.4,
    );
  });
  const ink = `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" x2="${f(width)}" y1="0" y2="0">
  <stop stop-color="#2983ff"/><stop offset=".45" stop-color="#075eff"/><stop offset=".8" stop-color="#5932ef"/>
  <stop offset="1" stop-color="#a033e6"/></linearGradient>
  <radialGradient id="h" gradientUnits="userSpaceOnUse" cx="${f(pole[0])}" cy="${f(pole[1])}" r="${tip}">
  <stop stop-color="#f42b99"/><stop offset=".3" stop-color="#a033e6"/><stop offset=".6" stop-color="#5932ef"/>
  <stop offset=".64" stop-color="#ff8d0f"/><stop offset="1" stop-color="#f6bd03"/></radialGradient>
  <radialGradient id="p" gradientUnits="userSpaceOnUse" cx="${f(pole[0])}" cy="${f(pole[1])}" r="${f(petalTip)}">
  <stop offset="${f(petalBase / petalTip)}" stop-color="#ff8d0f"/><stop offset="1" stop-color="#f6bd03"/></radialGradient>`;
  // Half the view box on each side of the pole: to the left edge of the rectangle and to its farther horizontal edge.
  const across = pole[0] + 40;
  const down = Math.max(pole[1], height - pole[1]) + 40;
  // Three layers share the coordinates and turn about the pole on the page: the golden section, the flower, and the
  // spiral at its centre. The flower and the spiral crop their view boxes to squares around the pole.
  const layer = (half: number | undefined, body: string) => {
    const [w, h] = half ? [2 * half, 2 * half] : [2 * across, 2 * down];
    const view = half
      ? `${f(across - half)} ${f(down - half)} ${f(w)} ${f(w)}`
      : `0 0 ${f(w)} ${f(h)}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="${f(w)}" height="${f(h)}" fill="none"><defs>${ink}</defs><g transform="translate(${f(across - pole[0])},${f(down + pole[1])}) scale(1,-1)">${body}</g></svg>`.replace(
      /<(path|circle) /g,
      '<$1 vector-effect="non-scaling-stroke" ',
    );
  };
  const flowerHalf = petalTip + 24;
  // The spiral runs past the centre circle and fades out before it, and inwards until its turns are far below a pixel.
  // A logarithmic spiral that turns looks as if it were scaled, so turning it shows an endless flow into the centre.
  const outer = centre * 1.2;
  const fade = `<radialGradient id="f" gradientUnits="userSpaceOnUse" cx="${f(pole[0])}" cy="${f(pole[1])}" r="${f(outer)}">
  <stop offset=".62" stop-color="#fff"/><stop offset=".86" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <mask id="m" maskUnits="userSpaceOnUse" x="${f(pole[0] - outer)}" y="${f(pole[1] - outer)}" width="${f(2 * outer)}" height="${f(2 * outer)}"><circle cx="${f(pole[0])}" cy="${f(pole[1])}" r="${f(outer)}" fill="url(#f)"/></mask>`;
  return {
    size: [f(2 * across), f(2 * down)] as Point,
    flower: flowerHalf,
    halo: petalTip + 11,
    hole: outer,
    section: layer(
      undefined,
      `<g stroke="url(#g)" stroke-width=".8" stroke-opacity=".34">${cuts.join("")}</g>
    <g stroke="#424967" stroke-opacity=".3" stroke-width=".7" stroke-dasharray="3 4">${diagonals.join("")}</g>
    <g stroke="url(#g)" stroke-width="1.25" stroke-opacity=".72">${arcs.join("")}</g>
    <path d="${spiralPath(0, turn(head), 600)}" stroke="#5932ef" stroke-opacity=".55" stroke-width=".9" stroke-dasharray="2 5"/>
    <g stroke="#373955" stroke-opacity=".5" stroke-width=".9">${reg}</g>`,
    ),
    flowerSvg: layer(
      flowerHalf,
      `<g fill="url(#p)" fill-opacity=".05" stroke="url(#p)" stroke-width=".8" stroke-opacity=".7">${petals}</g>
    <circle cx="${f(pole[0])}" cy="${f(pole[1])}" r="${f(petalBase)}" stroke="url(#h)" stroke-width=".7" stroke-opacity=".45"/>
    <path d="${links}" stroke="url(#h)" stroke-width=".6" stroke-opacity=".5"/>
    <g fill-opacity=".75">${seeds}</g>
    <circle cx="${f(pole[0])}" cy="${f(pole[1])}" r="${f(centre)}" stroke="#cb295f" stroke-width=".7" stroke-opacity=".4" stroke-dasharray="2 4"/>
    ${joins}`,
    ),
    holeSvg: layer(
      outer,
      `${fade}<path mask="url(#m)" d="${spiralPath(Math.log(r0 / outer) / centreRate, Math.log(r0 / 0.2) / centreRate, 1600, centreRate)}" stroke="#cb295f" stroke-width=".9" stroke-opacity=".8"/>`,
    ),
  };
}

function guideMarks() {
  return `<g stroke="currentColor" opacity=".58" stroke-width=".9">
    ${[
      [36, 24],
      [364, 24],
      [36, 136],
      [364, 136],
    ]
      .map(([x, y]) => `<path d="M${x - 3},${y}h6m-3,-3v6"/>`)
      .join("")}</g>`;
}

// Squares join the four copies that share a start. The rim shows all 480 occupied positions, with one copy drawn longer.
function singer() {
  const { size, tile, starts, turns } = packing;
  const point = (m: number, r: number) => polar(200, 80, r, m / size);
  const ink = "#1551d9";
  const tick = (m: number, r: number) => `M${xy(point(m, 57.5))}L${xy(point(m, r))}`;
  const shifts = starts.flatMap((a) => turns.map((b) => a + b));
  const rim = shifts.flatMap((b) => tile.map((c) => tick((b + c) % size, 63))).join("");
  const squares = starts
    .map((a) => `<path d="M${turns.map((b) => xy(point(a + b, 52))).join("L")}Z"/>`)
    .join("");
  return svg(
    400,
    160,
    `<g color="#436ecc" stroke="${ink}">${guideMarks()}
    <circle cx="200" cy="80" r="52" stroke-width="1.25"/>
    <path d="${rim}" stroke-width=".42" opacity=".8"/>
    <path d="${tile.map((c) => tick(c, 69)).join("")}" stroke-width="1.1"/>
    <g stroke-width=".95" opacity=".7">${squares}</g>
    ${shifts.map((b) => dot(point(b, 52), 2.3, ink, "#e5f4ff", 0.7)).join("")}
    </g>`,
  );
}

// Two vertices are joined in a color when their sum lies in its set, so the neighbors of vertex 0 are the sets themselves.
function ramsey() {
  const { size, sets } = block;
  const colors = ["#7730d6", "#d7249c", "#4e45dd"];
  const tilt = (-12 * Math.PI) / 180;
  const point = (v: number): Point => {
    const [x, y] = polar(0, 0, 1, v / size);
    return [
      200 + 98 * x * Math.cos(tilt) - 62 * y * Math.sin(tilt),
      80 + 98 * x * Math.sin(tilt) + 62 * y * Math.cos(tilt),
    ];
  };
  const edges = sets
    .map((set, i) => {
      const pairs = set.flatMap((sum) =>
        Array.from({ length: size }, (_, u) => [u, (sum - u + size) % size]).filter(
          ([u, v]) => u < v,
        ),
      );
      const path = (list: number[][]) =>
        list.map(([u, v]) => `M${xy(point(u))}L${xy(point(v))}`).join("");
      return `<g stroke="${colors[i]}"><path d="${path(pairs)}" stroke-width=".6" opacity=".34"/>
    <path d="${path(pairs.filter(([u]) => u === 0))}" stroke-width="1.35" opacity=".92"/></g>`;
    })
    .join("");
  const vertices = series(size, (v) => {
    const color = colors[sets.findIndex((set) => set.includes(v))];
    if (v === 0) return dot(point(v), 5.2, "#43207c", "#fcedff", 1.2);
    return color
      ? dot(point(v), 3.6, color, "#fcedff", 0.9)
      : dot(point(v), 2.2, "#fcedff", "#8743ca", 0.8);
  });
  return svg(400, 160, `<g color="#a449aa">${guideMarks()}${edges}${vertices}</g>`);
}

// Large dots are the test that costs 3, small rings the one that costs 1. The figures are each branch's highest cost.
function probes() {
  const ink = "#c84a08",
    warm = "#ec7906";
  const point = (replies: string): Point => [
    200 + 240 * ((parseInt("0" + replies, 2) + 0.5) / 2 ** replies.length - 0.5),
    16 + 24 * replies.length,
  ];
  let links = "",
    marks = "",
    text = "";
  const label = (x: number, y: number, value: string | number) =>
    `<text x="${f(x)}" y="${f(y)}" font-size="11" font-family="monospace" text-anchor="middle" fill="#ae430f">${value}</text>`;
  const draw = (replies: string, spent: number): number => {
    const p = point(replies),
      test = nextTest(replies);
    if (!test) {
      marks += `<path d="M${f(p[0] - 2.4)} ${f(p[1])}h4.8" stroke="${ink}" stroke-width="1.8"/>`;
      return spent;
    }
    marks += test === "state" ? dot(p, 5, ink, ink, 1.2) : dot(p, 3.2, "#fff1c8", ink, 1.3);
    const costs = ["0", "1"].map((reply, side) => {
      const q = point(replies + reply);
      links += line(p, q, replies.length > 2 ? 1.15 : 1.45, 0.95);
      if (replies.length < 2)
        text += label((p[0] + q[0]) / 2 + (side ? 7 : -7), (p[1] + q[1]) / 2 - 2, reply);
      return draw(replies + reply, spent + prices[test]);
    });
    const most = Math.max(...costs);
    if (replies.length === 2) text += label(p[0], 152, most);
    return most;
  };
  draw("", 0);
  return svg(
    400,
    160,
    `<g color="#c76814" stroke="${warm}">${guideMarks()}${links}${marks}</g>${text}`,
  );
}

// A deterministic grayscale dither tile gives the rendered plot a printed grain.
function grain() {
  const chunk = (type: string, data: Buffer) => {
    const bytes = Buffer.concat([Buffer.from(type), data]);
    const len = Buffer.alloc(4),
      crc = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    crc.writeUInt32BE(crc32(bytes));
    return Buffer.concat([len, bytes, crc]);
  };
  const n = 180,
    header = Buffer.alloc(13),
    raw = Buffer.alloc((n + 1) * n);
  header.writeUInt32BE(n);
  header.writeUInt32BE(n, 4);
  header[8] = 8;
  let seed = 118059;
  for (let i = 0; i < raw.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    raw[i] = i % (n + 1) ? seed >>> 24 : 0;
  }
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw, { level: 0 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
export function illustrations() {
  const golden = goldenFlower();
  const figures: Record<string, string> = {
    spectrum: waveform(),
    "golden-section": golden.section,
    "golden-flower": golden.flowerSvg,
    "golden-hole": golden.holeSvg,
    "singer-c59": singer(),
    "ramsey-c4": ramsey(),
    "binary-probes": probes(),
  };
  for (const [file, body] of Object.entries(figures))
    writeFileSync("docs/assets/" + file + ".svg", body + "\n");
  writeFileSync("docs/assets/grain.png", grain());
  return { size: golden.size, flower: golden.flower, hole: golden.hole, halo: golden.halo };
}
