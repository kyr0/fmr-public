import { esc, icon } from "./markup.ts";

// The user asked for a better view of the capabilities that FMR adds than a long list of cards: a brain with one dot
// per capability, a line from each dot to a small box with the capability's name, and the card itself in a dialog
// when the reader selects a box. The cards stay in the page as they were. Without the script they show below the map
// and each box is a link to its card.
// VERIFIED: (tests/brain.test.ts, scripts/check-browser.ts) the map names every card once and in order, each line
// ends at the edge of its box, and a box opens its card.

// The map's drawing, in its own units. The boxes are elements of the page above it: src/style.css gives them the
// same shares of the map's width and height, and spreads each column evenly from top to bottom, as rows() does.
export const map = { width: 780, height: 420, box: { width: 210, height: 58 } };
// The brain's own size, and where it stands in the map: enlarged and in the middle between the two columns.
const brain = { x: 215, y: 68.5, scale: 1.15, width: 300, height: 250 };

// A side view that faces left: the frontal lobe at the left, the cerebellum and the brain stem at the lower right.
const outline =
  "M78 168C52 172 28 156 30 130C12 118 12 86 34 74C30 50 54 30 80 36C92 14 130 8 150 24C170 6 212 10 224 34" +
  "C250 30 278 52 272 80C292 96 292 130 270 142C276 164 258 184 236 180C226 196 204 200 192 188" +
  "C190 204 186 222 178 238L156 238C158 220 158 204 152 190C134 204 100 200 86 182C82 178 79 173 78 168Z";
// The folds: the fissure above the temporal lobe, the central fold, and shorter ones in each lobe.
const folds = [
  "M62 150C96 140 132 146 168 128C184 120 196 122 206 114",
  "M152 26C142 52 160 72 146 100",
  "M44 96C66 88 80 106 102 96",
  "M84 40C80 58 96 66 92 82",
  "M222 38C214 60 232 74 222 96",
  "M268 86C250 92 244 108 226 110",
  "M104 172C124 176 142 168 158 172",
  "M192 188C196 160 226 140 270 142",
  "M210 158C226 152 244 156 260 152",
  "M208 172C222 168 238 172 250 168",
];
// One place per capability, in the brain's units: the first six lie in the front half and belong to the boxes at the
// left, the others to the boxes at the right. Within a half they run from top to bottom, so no two lines cross.
const places: [number, number][] = [
  [120, 46],
  [62, 64],
  [40, 112],
  [112, 116],
  [72, 150],
  [124, 180],
  [184, 48],
  [242, 72],
  [260, 114],
  [232, 162],
  [168, 214],
];
// The capabilities work together, so thin lines join neighbouring dots into a network.
const joins: [number, number][] = [
  [1, 2],
  [2, 3],
  [2, 4],
  [3, 4],
  [3, 5],
  [4, 5],
  [5, 6],
  [4, 6],
  [1, 4],
  [1, 7],
  [4, 7],
  [7, 8],
  [7, 9],
  [8, 9],
  [9, 10],
  [4, 10],
  [6, 10],
  [6, 11],
  [10, 11],
];

// How many boxes stand at the left; the rest stand at the right.
export const leftCount = (count: number) => Math.ceil(count / 2);
// The centre line of each box in a column that is spread evenly over the map's height.
function rows(count: number) {
  const step = count > 1 ? (map.height - map.box.height) / (count - 1) : 0;
  return Array.from({ length: count }, (_, i) => i * step + map.box.height / 2);
}
const n = (value: number) => String(Math.round(value * 10) / 10);

// The points of the map for a number of capabilities: each dot, and where its line meets its box.
export function layout(count: number) {
  if (count > places.length) throw new Error("The brain has places for " + places.length);
  const left = leftCount(count);
  const [leftRows, rightRows] = [rows(left), rows(count - left)];
  return Array.from({ length: count }, (_, i) => {
    const [x, y] = places[i]!;
    const atLeft = i < left;
    return {
      dot: [brain.x + x * brain.scale, brain.y + y * brain.scale] as const,
      end: [
        atLeft ? map.box.width : map.width - map.box.width,
        atLeft ? leftRows[i]! : rightRows[i - left]!,
      ] as const,
    };
  });
}

function brainShape(count: number) {
  const links = joins
    .filter(([a, b]) => a <= count && b <= count)
    .map(([a, b]) => {
      const [[x1, y1], [x2, y2]] = [places[a - 1]!, places[b - 1]!];
      return `<path class="brain-join" d="M${x1} ${y1}L${x2} ${y2}"/>`;
    });
  return `<path class="brain-shape" d="${outline}"/>${folds.map((d) => `<path class="brain-fold" d="${d}"/>`).join("")}${links.join("")}`;
}

// The map for wide pages: the brain in the middle, and a line from each dot to its box at the left or the right.
function wide(count: number) {
  const modules = layout(count).map(
    ({ dot, end }, i) =>
      `<g class="brain-module" data-module="${i + 1}"><path class="brain-lead" d="M${n(end[0])} ${n(end[1])}L${n(dot[0])} ${n(dot[1])}"/><circle class="brain-halo" cx="${n(dot[0])}" cy="${n(dot[1])}" r="11"/><circle class="brain-dot" cx="${n(dot[0])}" cy="${n(dot[1])}" r="5.5"/></g>`,
  );
  return `<svg class="about-brain-wide" viewBox="0 0 ${map.width} ${map.height}" aria-hidden="true" focusable="false"><g transform="translate(${brain.x} ${brain.y}) scale(${brain.scale})">${brainShape(count)}</g>${modules.join("")}</svg>`;
}

// The map for narrow pages, where the boxes stand below the brain: each dot carries the number of its box instead of
// a line.
function narrow(count: number) {
  const modules = places
    .slice(0, count)
    .map(
      ([x, y], i) =>
        `<g class="brain-module" data-module="${i + 1}"><circle class="brain-halo" cx="${x}" cy="${y}" r="12.5"/><text class="brain-num" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central">${i + 1}</text></g>`,
    );
  return `<svg class="about-brain-narrow" viewBox="-8 -4 ${brain.width + 16} ${brain.height + 4}" aria-hidden="true" focusable="false">${brainShape(count)}${modules.join("")}</svg>`;
}

// The id of a card, which the box with the same number links to.
export const cardId = (number: number) => "capability-" + number;

export function brainMap(titles: string[]) {
  const left = leftCount(titles.length);
  const box = (title: string, i: number) =>
    `<li><a class="about-module" href="#${cardId(i + 1)}" data-capability="${i + 1}" aria-haspopup="dialog"><span class="about-module-num">${i + 1}</span><span class="about-module-name">${esc(title)}</span></a></li>`;
  const boxes = titles.map(box);
  return `<figure class="about-brain">
  <div class="about-brain-map">
    ${wide(titles.length)}
    ${narrow(titles.length)}
    <ol class="about-modules" data-side="left">${boxes.slice(0, left).join("")}</ol>
    <ol class="about-modules" data-side="right" start="${left + 1}">${boxes.slice(left).join("")}</ol>
  </div>
  <figcaption class="about-brain-hint">Select a capability to inspect it.</figcaption>
</figure>`;
}

// The map for the cards in the About text, drawn from the cards' own titles. Every card carries the id that its box
// links to, in order.
export function brainBlock(text: string) {
  const cards = Array.from(
    text.matchAll(
      /<li class="about-capability" id="([\w-]+)">\s*<div class="about-capability-head">\s*<strong>([^<]+)<\/strong>/g,
    ),
    (match) => ({ id: match[1]!, title: match[2]!.replace(/\s+/g, " ").trim() }),
  );
  if (cards.length !== text.split('class="about-capability"').length - 1 || !cards.length)
    throw new Error("A capability card has no id or no title");
  cards.forEach((card, i) => {
    if (card.id !== cardId(i + 1))
      throw new Error("The capability cards are not numbered in order");
  });
  return brainMap(cards.map((card) => card.title));
}

// The dialog that shows one card at a time. The script copies the card into it, so the cards exist once in the page.
export function capabilityDialog() {
  const button = (attrs: string, label: string, name: Parameters<typeof icon>[0]) =>
    `<button type="${attrs.includes("autofocus") ? "submit" : "button"}" class="btn square" data-variant="ghost" data-size="icon" aria-label="${label}"${attrs}>${icon(name)}</button>`;
  return `<dialog id="capability-dialog" class="dialog capability-dialog" aria-labelledby="capability-title">
    <article class="dialog-content">
      <header class="dialog-heading">
        <p class="capability-count" aria-live="polite"></p>
        <div class="capability-tools">
          ${button(' data-capability-move="-1"', "Previous capability", "ArrowLeft")}
          ${button(' data-capability-move="1"', "Next capability", "ArrowRight")}
          <form method="dialog">${button(" autofocus", "Close", "X")}</form>
        </div>
      </header>
      <div class="about-capability"></div>
    </article>
  </dialog>`;
}
