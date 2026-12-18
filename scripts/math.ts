import { esc } from "./markup.ts";

// VERIFIED: (tests/math.test.ts converts every construct and rejects others; tests/static.test.ts compares the rendered
// cards and steps with the guides; scripts/check-browser.ts copies card text.) The guides mark values, variables and
// formulas as TeX between dollar signs, which GitHub renders as math. The build sets them as HTML in a math font, with
// italic variables and real superscripts, as Wikipedia does. MathML would render too, but Chromium copies text with a
// line break around every MathML element, so copying a card's sentence would break it apart. Only the notation the
// guides use is supported; anything else stops the build instead of showing raw TeX.

// Binary operators take spaces; a formula never breaks across lines, so they stay with their operands.
const operators: Record<string, string> = {
  "+": " + ",
  "=": " = ",
  "-": " − ",
  "(": "(",
  ")": ")",
};
const commands: Record<string, string> = {
  times: " × ",
  le: " ≤ ",
  ge: " ≥ ",
  cdot: " ⋅ ",
};

// One TeX expression to HTML, without the surrounding span.
function expression(tex: string) {
  let i = 0;
  const fail = (what: string): never => {
    throw new Error(`Unsupported math "${tex}" at ${i}: ${what}`);
  };
  const group = () => {
    if (tex[i] !== "{") return atom() ?? fail("missing argument");
    i++;
    const out: string[] = [];
    while (i < tex.length && tex[i] !== "}") {
      const a = scripted();
      if (a) out.push(a);
    }
    if (tex[i] !== "}") fail("unclosed group");
    i++;
    return out.join("");
  };
  const atom = (): string | undefined => {
    if (i >= tex.length) return fail("missing argument");
    const c = tex[i]!;
    if (c === " ") {
      i++;
      return undefined;
    }
    const number = tex.slice(i).match(/^\d+(?:\{,\}\d{3})*(?:\.\d+)?/);
    if (number) {
      i += number[0].length;
      return number[0].replaceAll("{,}", ",");
    }
    if (/[A-Za-z]/.test(c)) {
      i++;
      return `<i>${c}</i>`;
    }
    if (c in operators) {
      i++;
      // A minus without a left operand is a sign.
      return c === "-" && !tex.slice(0, i - 1).trim() ? "−" : operators[c];
    }
    if (c === "\\") {
      const name = tex.slice(i + 1).match(/^[a-z]+/)?.[0] ?? fail("empty command");
      i += 1 + name.length;
      if (name in commands) return commands[name];
      if (name === "sqrt") {
        const close = tex.indexOf("]", i);
        const index = tex[i] === "[" ? tex.slice(i + 1, close) : undefined;
        if (index !== undefined) i = close + 1;
        if (index !== undefined && index !== "3") fail("only square and cube roots");
        return `${index ? "∛" : "√"}<span class="radicand">${group()}</span>`;
      }
      return fail("unknown command \\" + name);
    }
    return fail(`unexpected "${c}"`);
  };
  // An atom with an optional superscript or subscript.
  const scripted = () => {
    const base = atom();
    if (base === undefined) return undefined;
    const mark = tex[i];
    if (mark !== "^" && mark !== "_") return base;
    i++;
    const script = group();
    return mark === "^" ? `${base}<sup>${script}</sup>` : `${base}<sub>${script}</sub>`;
  };
  const out: string[] = [];
  while (i < tex.length) {
    const a = scripted();
    if (a) out.push(a);
  }
  return out.join("");
}

export const mathHtml = (tex: string) => `<span class="math">${expression(tex)}</span>`;

// Text with $…$ math: the text parts go through `rest` (escaping by default), the math parts become HTML.
export function withMath(text: string, rest: (s: string) => string = esc) {
  return text
    .split(/\$([^$]+)\$/)
    .map((part, k) => (k % 2 ? mathHtml(part) : rest(part)))
    .join("");
}

// What a reader sees of the text, as the browser's textContent gives it; tests compare rendered pages with it.
export function textOf(text: string) {
  return withMath(text)
    .replace(/<[^>]+>/g, "")
    .replace(
      /&(amp|lt|gt|quot|#39);/g,
      (_, e: string) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" })[e]!,
    );
}

// Plain text for machine-readable files and search: math as readable characters, powers with a caret.
export function plain(text: string) {
  return text.replace(/\$([^$]+)\$/g, (_, tex: string) =>
    tex
      .replace(/\\sqrt\[3\]\{([^}]+)\}/g, "∛$1")
      .replace(/\\sqrt\{([^}]+)\}/g, "√$1")
      .replace(/\\([a-z]+)/g, (m, name: string) => commands[name]?.trim() ?? m)
      .replace(/\^\{([^}]+)\}/g, "^$1")
      .replace(/_\{([^}]+)\}/g, "$1")
      .replaceAll("{,}", ",")
      .replace(/\s+/g, " ")
      .trim(),
  );
}
