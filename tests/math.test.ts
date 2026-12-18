import { expect, test } from "bun:test";
import { mathHtml, plain, textOf, withMath } from "../scripts/math.ts";

// The notation the guides use: numbers with thousands separators, variables in italics, spaced operators, powers,
// subscripts and the cube root.
test("values, variables and formulas are set as math", () => {
  expect(mathHtml("1{,}180")).toBe('<span class="math">1,180</span>');
  expect(mathHtml("11.8 \\times i")).toBe('<span class="math">11.8 × <i>i</i></span>');
  expect(mathHtml("1 + b + t")).toBe('<span class="math">1 + <i>b</i> + <i>t</i></span>');
  expect(mathHtml("10^{50}")).toBe('<span class="math">10<sup>50</sup></span>');
  expect(mathHtml("C_{59}")).toBe('<span class="math"><i>C</i><sub>59</sub></span>');
  expect(mathHtml("\\sqrt[3]{n}")).toBe(
    '<span class="math">∛<span class="radicand"><i>n</i></span></span>',
  );
  expect(mathHtml("-1")).toBe('<span class="math">−1</span>');
});

// Unknown notation stops the build instead of showing raw TeX on the page.
test("notation outside the supported set is rejected", () => {
  expect(() => mathHtml("\\frac{1}{2}")).toThrow("unknown command");
  expect(() => mathHtml("x^")).toThrow();
  expect(() => mathHtml("x^{1")).toThrow("unclosed group");
  expect(() => mathHtml("a & b")).toThrow("unexpected");
  expect(() => mathHtml("\\sqrt[4]{x}")).toThrow("cube roots");
});

// Copying a card's text gives the sentence as written: the reason the math is HTML and not MathML.
test("text keeps its escaping around the math, and readers and files get plain text", () => {
  const text =
    "A < B: $10 \\times 10 \\times 10 = 1{,}000$ walks, about $\\sqrt[3]{n}$ links & $C_{59}$.";
  expect(withMath(text)).toStartWith('A &lt; B: <span class="math">10 × 10');
  expect(textOf(text)).toBe("A < B: 10 × 10 × 10 = 1,000 walks, about ∛n links & C59.");
  expect(plain(text)).toBe("A < B: 10 × 10 × 10 = 1,000 walks, about ∛n links & C59.");
  expect(plain("more than $10^{50}$")).toBe("more than 10^50");
});
