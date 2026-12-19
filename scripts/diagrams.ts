// VERIFIED: (tests/figures.test.ts checks the data of the Pareto sketch; tests/static.test.ts that each drawing is
// named and captioned; scripts/check-browser.ts that each renders at a visible size.)
// Schematic figures for the About pages, drawn at build time as inline SVG. They carry almost no text, so they stay
// legible at phone width; the caption in src/about.html says what each one shows. Their colors come from the page's own
// variables, so they follow the theme, which image files drawn by hand could not.

const n = (v: number) => Number(v.toFixed(1));
const gradient = (id: string) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2972ff"/><stop offset=".45" stop-color="#7c37ee"/><stop offset=".8" stop-color="#ed409d"/><stop offset="1" stop-color="#ff7b32"/></linearGradient>`;

// The frontier of the sketch: more cost buys more quality, with diminishing returns.
export const frontier = (cost: number) => 1 - Math.exp(-3 * cost);
// Ways of working that lie below the frontier: another way is at least as good in both respects.
export const dominated: [number, number][] = [
  [0.3, 0.28],
  [0.46, 0.44],
  [0.52, 0.18],
  [0.66, 0.66],
  [0.74, 0.5],
  [0.86, 0.32],
  [0.9, 0.78],
];
export const optimal = [0.07, 0.19, 0.36, 0.58, 0.86];

// A Pareto front in two objectives. A and B reach the same quality, and A costs less.
export function paretoFigure() {
  const [left, right, top, bottom] = [46, 344, 18, 226];
  const x = (cost: number) => n(left + cost * (right - left));
  const y = (quality: number) => n(bottom - quality * (bottom - top));
  const curve = Array.from({ length: 47 }, (_, k) => 0.03 + k * 0.02)
    .map((c, k) => `${k ? "L" : "M"}${x(c)} ${y(frontier(c))}`)
    .join("");
  const a = [0.36, frontier(0.36)] as const;
  const b = dominated.find(([, q]) => Math.abs(q - 0.66) < 0.01)!;
  const dots = optimal
    .map((c) => `<circle class="fig-dot" cx="${x(c)}" cy="${y(frontier(c))}" r="5.5"/>`)
    .join("");
  const rest = dominated
    .map(([c, q]) => `<circle class="fig-dim" cx="${x(c)}" cy="${y(q)}" r="5"/>`)
    .join("");
  return `<svg viewBox="0 0 360 272" role="img" aria-labelledby="fig-pareto-title">
      <title id="fig-pareto-title">Sketch of a Pareto front: quality of the result against its cost</title>
      <defs>${gradient("fig-pareto-line")}</defs>
      <path class="fig-axis" d="M${left} ${top - 6}V${bottom}H${right + 8}"/>
      <path class="fig-arrow" d="M${left - 4} ${top}l4 -7l4 7M${right + 2} ${bottom - 4}l7 4l-7 4"/>
      <path class="fig-area" d="${curve}L${x(0.95)} ${bottom}L${x(0.03)} ${bottom}Z"/>
      <path class="fig-front" d="${curve}" stroke="url(#fig-pareto-line)"/>
      ${rest}
      <path class="fig-move" d="M${x(b[0]) - 9} ${y(b[1])}H${x(a[0]) + 12}m6 -5l-7 5l7 5"/>
      ${dots}
      <text class="fig-mark" x="${x(a[0]) - 6}" y="${y(a[1]) - 12}" text-anchor="end">A</text>
      <text class="fig-mark" x="${x(b[0]) + 10}" y="${y(b[1]) - 9}">B</text>
      <text class="fig-label" x="${(left + right) / 2}" y="${bottom + 30}" text-anchor="middle">Cost: time, energy, computation</text>
      <text class="fig-label" transform="translate(18 ${(top + bottom) / 2}) rotate(-90)" text-anchor="middle">Quality and reliability</text>
    </svg>`;
}

// Two intelligences that start apart and reason in different ways towards the same point.
export function convergeFigure() {
  // The first path swings less and less until it arrives; the second approaches in steps.
  // It stays above the line of arrival and the steps stay below it, so the two only meet at the end.
  const wave = (u: number) => 110 - (1 - u) ** 1.2 * (40 + 24 * Math.cos(3 * Math.PI * u));
  const at = (u: number): [number, number] => [n(44 + 522 * u), n(wave(u))];
  const smooth = Array.from({ length: 88 }, (_, k) => at(k / 87))
    .map(([px, py], k) => `${k ? "L" : "M"}${px} ${py}`)
    .join("");
  const steps = "M44 174H112V140H186V168H262V128H340V150H420V120H500V110H566";
  const marks = (points: [number, number][], cls: string) =>
    points.map(([cx, cy]) => `<circle class="${cls}" cx="${cx}" cy="${cy}" r="3.2"/>`).join("");
  return `<svg viewBox="0 0 640 220" role="img" aria-labelledby="fig-converge-title">
      <title id="fig-converge-title">Two different paths that start apart and meet at one point</title>
      <defs>${gradient("fig-converge-a")}<linearGradient id="fig-converge-b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff7b32"/><stop offset=".55" stop-color="#ed409d"/><stop offset="1" stop-color="#7c37ee"/></linearGradient></defs>
      <path class="fig-path" d="${smooth}" stroke="url(#fig-converge-a)"/>
      <path class="fig-path" d="${steps}" stroke="url(#fig-converge-b)"/>
      ${marks([0.2, 0.4, 0.6, 0.8].map(at), "fig-step-a")}
      ${marks(
        [
          [112, 174],
          [186, 140],
          [262, 168],
          [340, 128],
          [420, 150],
          [500, 120],
        ],
        "fig-step-b",
      )}
      <circle class="fig-origin-a" cx="44" cy="46" r="13"/>
      <rect class="fig-origin-b" x="31" y="161" width="26" height="26" rx="5"/>
      <circle class="fig-goal-halo" cx="584" cy="110" r="30"/>
      <circle class="fig-goal-ring" cx="584" cy="110" r="18"/>
      <circle class="fig-goal" cx="584" cy="110" r="7"/>
    </svg>`;
}

// Small drawings for the capability cards on Science and the loop steps on Vision. The text beside each says what it
// shows, so they are hidden from assistive technology. They take the page's colors through classes, not a gradient,
// because a gradient's box collapses on a straight line and one id cannot serve fifteen inline drawings.
type Tone = "blue" | "violet" | "orange" | "ink" | "soft";
const dash = ' stroke-dasharray="3.2 3.6"';
const stroke = (tone: Tone, d: string, extra = "") =>
  `<path class="art-line art-${tone}" d="${d}"${extra}/>`;
const dot = (tone: Tone, cx: number, cy: number, r = 3.4) =>
  `<circle class="art-dot art-${tone}" cx="${cx}" cy="${cy}" r="${r}"/>`;
const ring = (tone: Tone, cx: number, cy: number, r = 4.2, cls = "art-ring") =>
  `<circle class="${cls} art-${tone}" cx="${cx}" cy="${cy}" r="${r}"/>`;
const slab = (
  tone: Tone,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  cls = "art-tint",
  extra = "",
) =>
  `<rect class="${cls} art-${tone}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"${extra}/>`;
// An arrowhead at a point, for a line that arrives there in the given direction.
const head = (x: number, y: number, dx: number, dy: number, size = 5) => {
  const turn = Math.atan2(dy, dx);
  const wing = (by: number) =>
    `${n(x - size * Math.cos(turn + by))} ${n(y - size * Math.sin(turn + by))}`;
  return `M${wing(0.62)}L${n(x)} ${n(y)}L${wing(-0.62)}`;
};
// A spiral that widens with every turn and leaves at the top, heading right; one color per part.
function spiral() {
  const [cx, cy, turns, parts] = [42, 34, 2.25, 3];
  const end = -Math.PI / 2;
  const radius = (a: number) => 2.5 + 1.62 * (a - (end - turns * 2 * Math.PI));
  const at = (a: number) => [cx + radius(a) * Math.cos(a), cy + radius(a) * Math.sin(a)] as const;
  const tones: Tone[] = ["blue", "violet", "orange"];
  const span = (turns * 2 * Math.PI) / parts;
  const paths = tones.map((tone, k) => {
    const from = end - turns * 2 * Math.PI + k * span;
    const d = Array.from({ length: 31 }, (_, i) => at(from + (span * i) / 30))
      .map(([x, y], i) => `${i ? "L" : "M"}${n(x)} ${n(y)}`)
      .join("");
    return stroke(tone, d);
  });
  const [tx, ty] = at(end);
  return paths.join("") + stroke("orange", head(tx, ty, radius(end), -1.62, 5.5));
}

const capability: Record<string, () => string> = {
  // A sentence becomes a structure: what it names and how the parts relate.
  semantic: () =>
    slab("soft", 6, 21, 28, 22, 5, "art-ring") +
    stroke("soft", "M12 29h16M12 35h10") +
    stroke("violet", "M39 32h9" + head(48.5, 32, 1, 0, 4.4)) +
    stroke("blue", "M61 32L75 15") +
    stroke("orange", "M61 32L80 41") +
    stroke("violet", "M61 32L58 53") +
    ring("blue", 75, 15) +
    ring("orange", 80, 41) +
    ring("violet", 58, 53) +
    dot("violet", 61, 32, 4.8),
  // Two premises above the line, the checked conclusion below it.
  deduction: () =>
    stroke("blue", "M26 17.5V27M62 17.5V27") +
    ring("blue", 26, 13) +
    ring("blue", 62, 13) +
    stroke("ink", "M15 28H73") +
    stroke("violet", "M44 28V34") +
    ring("violet", 44, 46, 11, "art-tint") +
    stroke("violet", "M38.8 46.2l3.5 3.5l6.8 -7.2"),
  // Many things in view, one in focus.
  attention: () =>
    [12, 28, 44, 60, 76]
      .flatMap((x) => [14, 32, 50].map((y) => (x === 44 && y === 32 ? "" : dot("soft", x, y, 2.6))))
      .join("") +
    stroke("blue", "M33 27v-6h6M49 21h6v6M55 37v6h-6M39 43h-6v-6") +
    dot("violet", 44, 32, 4.8),
  // What is kept stays in the tray; what can be forgotten leaves it.
  memory: () =>
    stroke("ink", "M10 23v23a5 5 0 0 0 5 5h32a5 5 0 0 0 5-5V23") +
    slab("blue", 17, 27, 28, 5, 2.5, "art-dot") +
    slab("violet", 17, 35, 19, 5, 2.5, "art-dot") +
    slab("orange", 17, 43, 28, 5, 2.5, "art-dot") +
    stroke("soft", "M41 19C44 9 51 6 59 9.6", dash) +
    stroke("soft", head(60.5, 10.2, 2, 1, 4.4)) +
    slab("soft", 64, 10, 19, 5.5, 2.75, "art-line", dash),
  // Is more effort worth what it may bring: two pans on a beam.
  deliberation: () =>
    stroke("ink", "M44 13V50M33 52H55M16 24L72 16") +
    stroke("blue", "M16 24L8 40M16 24L24 40") +
    `<path class="art-tint art-blue" d="M6 40a10 6.5 0 0 0 20 0Z"/>` +
    stroke("orange", "M72 16L64 32M72 16L80 32") +
    `<path class="art-tint art-orange" d="M62 32a10 6.5 0 0 0 20 0Z"/>` +
    dot("violet", 44, 20, 3.6),
  // The direct way is blocked, and two other ways lead around it.
  flexibility: () =>
    stroke("soft", "M14 32H49", dash) +
    stroke("ink", "M55 24V40", ' stroke-width="3.2"') +
    stroke("violet", "M24 32C37 32 35 13 52 13H74" + head(74.5, 13, 1, 0, 4.6)) +
    stroke("orange", "M24 32C37 32 35 51 52 51H74" + head(74.5, 51, 1, 0, 4.6)) +
    dot("blue", 11, 32, 3.8),
  // The same shape, moved from one context to another, where it still has to prove itself.
  transfer: () =>
    slab("blue", 6, 14, 30, 36, 7, "art-ring") +
    slab("orange", 52, 14, 30, 36, 7, "art-ring") +
    stroke("violet", "M14 40L21 25L28 40Z") +
    stroke("violet", "M60 40L67 25L74 40Z", dash) +
    [14, 21, 28].map((x) => dot("violet", x, x === 21 ? 25 : 40, 2.5)).join("") +
    [60, 67, 74].map((x) => dot("violet", x, x === 67 ? 25 : 40, 2.5)).join("") +
    stroke("violet", "M39.5 32h8" + head(48, 32, 1, 0, 4.4)),
  // From one finding, several possible goals; one of them is worth the most.
  goals: () =>
    stroke("soft", "M18 50L63 53M15.5 46L31 21", dash) +
    stroke("violet", "M17.5 47.5L50 28") +
    ring("soft", 69, 53, 5) +
    ring("soft", 33, 15, 5) +
    ring("orange", 62, 21, 12, "art-tint") +
    ring("orange", 62, 21, 6.4) +
    dot("orange", 62, 21, 2.4) +
    dot("violet", 14, 50, 3.8),
  // A new ability takes its place beside the ones already there.
  acquisition: () =>
    slab("blue", 8, 38, 18, 18, 4.5) +
    slab("violet", 30, 38, 18, 18, 4.5) +
    slab("soft", 52, 38, 18, 18, 4.5, "art-line", dash) +
    slab("orange", 52, 5, 18, 18, 4.5) +
    stroke("orange", "M61 10v8M57 14h8") +
    stroke("orange", "M61 26.5v7" + head(61, 34, 0, 1, 4.4)),
  recursion: spiral,
  // A model of itself inside itself, and what it expects ahead.
  selfmodel: () =>
    stroke("soft", "M37 28L78 13M37 36L78 51") +
    stroke("orange", "M37 32H72", dash) +
    ring("violet", 22, 32, 13, "art-tint") +
    ring("blue", 22, 32, 6) +
    dot("blue", 22, 32, 2.2) +
    ring("orange", 77, 32, 4.4),
};

const step: Record<string, () => string> = {
  // Several ways out of one start.
  explore: () =>
    stroke("violet", "M12 24C25 24 27 8 42 8H49") +
    stroke("blue", "M12 24H49") +
    stroke("orange", "M12 24C25 24 27 40 42 40H49") +
    ring("violet", 54, 8, 3.8) +
    ring("blue", 54, 24, 3.8) +
    ring("orange", 54, 40, 3.8) +
    dot("blue", 9, 24, 3.8),
  // Two routes between the same places: the detour and the shorter one.
  compare: () =>
    stroke("soft", "M9 36C10 4 30 6 32 24S51 44 55 13", dash) +
    stroke("violet", "M9 36L55 12") +
    dot("blue", 9, 36, 3.8) +
    dot("orange", 55, 12, 3.8),
  // The shorter route, put away in a toolbox.
  keep: () =>
    stroke("ink", "M24 13V9a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v4") +
    slab("violet", 9, 13, 46, 29, 6) +
    stroke("violet", "M20 33L44 22") +
    dot("blue", 20, 33, 3) +
    dot("orange", 44, 22, 3),
  // The tool comes back round and lifts the method that made it.
  improve: () => {
    const [cx, cy, r] = [32, 24, 17.5];
    const point = (deg: number) => {
      const a = (deg * Math.PI) / 180;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a), Math.sin(a), -Math.cos(a)] as const;
    };
    const [sx, sy] = point(-58);
    const [ex, ey, dx, dy] = point(18);
    return (
      stroke(
        "violet",
        `M${n(sx)} ${n(sy)}A${r} ${r} 0 1 0 ${n(ex)} ${n(ey)}` + head(ex, ey, dx, dy, 5.2),
      ) + stroke("orange", "M32 33V16" + head(32, 15.5, 0, -1, 5.6))
    );
  },
};

const art = (group: string, name: string, box: string, body: string) =>
  `<svg class="about-art" data-art="${group}-${name}" viewBox="${box}" aria-hidden="true" focusable="false">${body}</svg>`;

// Every figure the About text can name, by the name in its <!-- figure: … --> comment.
export const figures: Record<string, () => string> = {
  pareto: paretoFigure,
  converge: convergeFigure,
  ...Object.fromEntries(
    Object.entries(capability).map(([name, draw]) => [
      "cap-" + name,
      () => art("cap", name, "0 0 88 64", draw()),
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(step).map(([name, draw]) => [
      "step-" + name,
      () => art("step", name, "0 0 64 48", draw()),
    ]),
  ),
};
