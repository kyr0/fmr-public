import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { Window } from "happy-dom";
import {
  brainBlock,
  brainMap,
  capabilityDialog,
  cardId,
  layout,
  leftCount,
  map,
} from "../scripts/brain.ts";

const titles = Array.from({ length: 11 }, (_, i) => "Capability " + (i + 1));
const render = (html: string) => {
  const { document } = new Window();
  document.body.innerHTML = html;
  return document;
};

test("the map names every capability once and in order, in a box that links to its card", () => {
  const document = render(brainMap(titles));
  const boxes = Array.from(document.querySelectorAll("a.about-module"));
  expect(boxes.map((box) => box.querySelector(".about-module-name")!.textContent)).toEqual(titles);
  expect(boxes.map((box) => box.querySelector(".about-module-num")!.textContent)).toEqual(
    titles.map((_, i) => String(i + 1)),
  );
  // Without the script a box leads to its card; with it the box opens the card in a dialog.
  expect(boxes.map((box) => box.getAttribute("href"))).toEqual(
    titles.map((_, i) => "#" + cardId(i + 1)),
  );
  for (const box of boxes) expect(box.getAttribute("aria-haspopup")).toBe("dialog");
  // The boxes stand in two columns, and the second list counts on from the first.
  const lists = Array.from(document.querySelectorAll("ol.about-modules"));
  expect(lists.map((list) => list.getAttribute("data-side"))).toEqual(["left", "right"]);
  expect(lists.map((list) => list.querySelectorAll("li").length)).toEqual([6, 5]);
  expect(lists[1]!.getAttribute("start")).toBe("7");
  expect(leftCount(11)).toBe(6);
  // A title is text, never markup.
  expect(brainMap(["A < B"])).toContain("A &lt; B");
});

test("the wide drawing has a line and a dot per capability, the narrow one a numbered dot", () => {
  const document = render(brainMap(titles));
  const [wide, narrow] = [".about-brain-wide", ".about-brain-narrow"].map((name) =>
    document.querySelector("svg" + name)!,
  );
  // The boxes name the capabilities, so the drawings are hidden from assistive technology.
  for (const drawing of [wide!, narrow!]) expect(drawing.getAttribute("aria-hidden")).toBe("true");
  expect(wide!.getAttribute("viewBox")).toBe(`0 0 ${map.width} ${map.height}`);
  const numbers = (drawing: NonNullable<typeof wide>) =>
    Array.from(drawing.querySelectorAll(".brain-module"), (part) =>
      part.getAttribute("data-module"),
    );
  const all = titles.map((_, i) => String(i + 1));
  expect(numbers(wide!)).toEqual(all);
  expect(numbers(narrow!)).toEqual(all);
  expect(wide!.querySelectorAll(".brain-module .brain-lead")).toHaveLength(11);
  expect(wide!.querySelectorAll(".brain-module .brain-dot")).toHaveLength(11);
  expect(narrow!.querySelectorAll(".brain-lead")).toHaveLength(0);
  expect(Array.from(narrow!.querySelectorAll(".brain-num"), (text) => text.textContent)).toEqual(
    all,
  );
  // The drawing's lines are those of the layout: from the box's edge to the dot.
  const points = layout(11);
  const round = (value: number) => Math.round(value * 10) / 10;
  expect(
    Array.from(wide!.querySelectorAll(".brain-lead"), (line) =>
      line
        .getAttribute("d")!
        .match(/-?[\d.]+/g)!
        .map(Number),
    ),
  ).toEqual(points.map(({ dot, end }) => [...end, ...dot].map(round)));
});

test("each line starts at the middle of its box's inner edge, ends inside the brain, and crosses no other", () => {
  const points = layout(11);
  const [left, right] = [points.slice(0, 6), points.slice(6)];
  // The stylesheet spreads each column evenly from the top to the bottom of the map, with boxes of one height.
  for (const [side, x] of [
    [left, map.box.width],
    [right, map.width - map.box.width],
  ] as const) {
    const step = (map.height - map.box.height) / (side.length - 1);
    side.forEach(({ end }, i) => {
      expect(end[0]).toBe(x);
      expect(end[1]).toBeCloseTo(map.box.height / 2 + i * step, 6);
    });
  }
  // Every dot lies between the two columns, clear of the boxes.
  for (const { dot } of points) {
    expect(dot[0]).toBeGreaterThan(map.box.width + 20);
    expect(dot[0]).toBeLessThan(map.width - map.box.width - 20);
    expect(dot[1]).toBeGreaterThan(0);
    expect(dot[1]).toBeLessThan(map.height);
  }
  // No two dots lie so close that their rings touch.
  for (const [i, a] of points.entries())
    for (const b of points.slice(i + 1))
      expect(Math.hypot(a.dot[0] - b.dot[0], a.dot[1] - b.dot[1])).toBeGreaterThan(24);
  type Point = readonly [number, number];
  const turn = (a: Point, b: Point, c: Point) =>
    Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  const cross = (a: Point, b: Point, c: Point, d: Point) =>
    turn(a, b, c) !== turn(a, b, d) && turn(c, d, a) !== turn(c, d, b);
  for (const [i, a] of points.entries())
    for (const b of points.slice(i + 1)) expect(cross(a.end, a.dot, b.end, b.dot)).toBe(false);
  // The brain has a place for eleven capabilities; a twelfth stops the build.
  expect(() => layout(12)).toThrow("The brain has places for 11");
});

test("the map is made from the cards of the About text, and a card without its id stops the build", () => {
  const text = readFileSync("src/about.html", "utf8");
  const document = render(brainBlock(text));
  const names = Array.from(
    document.querySelectorAll(".about-module-name"),
    (name) => name.textContent,
  );
  expect(names).toHaveLength(11);
  expect(names[0]).toBe("Meaning and ambiguity");
  expect(names[10]).toBe("Forecasting effort and success");
  // The user asked that the cards stay: the text still holds each one, with the id its box links to.
  for (let number = 1; number <= 11; number++)
    expect(text).toContain(`<li class="about-capability" id="${cardId(number)}">`);
  expect(() => brainBlock(text.replace(' id="capability-4"', ""))).toThrow(
    "A capability card has no id or no title",
  );
  expect(() => brainBlock(text.replace('id="capability-4"', 'id="capability-9"'))).toThrow(
    "The capability cards are not numbered in order",
  );
});

test("the dialog has room for one card, the two steps and a close button", () => {
  const document = render(capabilityDialog());
  const dialog = document.querySelector("dialog#capability-dialog")!;
  // The script gives the card's title this id when it copies the card.
  expect(dialog.getAttribute("aria-labelledby")).toBe("capability-title");
  expect(dialog.querySelectorAll(".about-capability")).toHaveLength(1);
  expect(dialog.querySelector(".about-capability")!.children).toHaveLength(0);
  expect(
    Array.from(dialog.querySelectorAll("button"), (button) => button.getAttribute("aria-label")),
  ).toEqual(["Previous capability", "Next capability", "Close"]);
  expect(
    Array.from(dialog.querySelectorAll("[data-capability-move]"), (button) =>
      button.getAttribute("data-capability-move"),
    ),
  ).toEqual(["-1", "1"]);
  // The close button closes the dialog without the script's help.
  expect(dialog.querySelector('form[method="dialog"] button[type="submit"]')).not.toBeNull();
});
