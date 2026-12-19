import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { posix } from "node:path";
import { esc } from "./markup.ts";
import { mathHtml } from "./math.ts";

// VERIFIED: (tests/static.test.ts compares the cards, the explanations and About with each prospect and the derived
// figures with the archived drawings; scripts/check-browser.ts steps through every explanation.)
// A paper's prospect is its plain-language guide, written and reviewed with the paper and sealed in its archive as
// prospect.md (schema fmr-paper-prospect/2). The site takes the card's question, problem and answer, the illustrated
// steps and the examples of use from it, so the page and the guide cannot disagree.

export interface Prospect {
  slug: string;
  question: string;
  // What the title's terms mean, for a reader without the field's background.
  context: string;
  // The paper's branch of its field, shown in the card's badge.
  subfield: string;
  // Possible real-world applications: one sentence on their general use, then one sentence each, led by the field.
  applicationsLead: string;
  applications: { field: string; text: string }[];
  answer: string;
  problem: { heading: string; statement: string; intro: string };
  steps: { title: string; paragraphs: string[]; figure: string; alt: string; caption: string }[];
  // The release history and the FMR version of the original work, which the catalog must repeat.
  revisions: { date: string; fmrVersion: string; note: string }[];
  fmrVersionUsed: string;
}
// The site's own text uses plain dashes, quotes and apostrophes. The sealed guides keep their typography, as the papers
// do, so the site converts what it takes from them.
export const plainPunctuation = (text: string) =>
  text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    // A dash between words becomes a spaced hyphen; an en dash in a range becomes a plain one.
    .replace(/\s*\u2014\s*/g, " - ")
    .replace(/\u2013/g, "-")
    .replace(/\u2026/g, "...");
export const prospectFile = "prospect.md";
const schema = "fmr-paper-prospect/2";
const folder = (slug: string) => `papers/${slug}`;

// The body under a level-two heading, up to the next one.
function section(lines: string[], heading: string) {
  const start = lines.indexOf("## " + heading);
  if (start < 0) throw new Error(`Missing section "${heading}"`);
  const end = lines.findIndex((line, i) => i > start && line.startsWith("## "));
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n");
}
// Level-three headings with their paragraphs, which blank lines separate.
function subsections(text: string) {
  return text
    .split(/^### /m)
    .slice(1)
    .map((chunk) => {
      const [title = "", ...rest] = chunk.split("\n");
      const paragraphs = rest
        .join("\n")
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);
      return { title: title.trim(), paragraphs };
    });
}

export function readProspect(slug: string): Prospect {
  const text = plainPunctuation(readFileSync(`docs/${folder(slug)}/${prospectFile}`, "utf8"));
  const parts = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!parts) throw new Error("Prospect without frontmatter: " + slug);
  const front = Bun.YAML.parse(parts[1]!) as {
    schema: string;
    slug: string;
    question: string;
    context: string;
    subfield: string;
    applications_lead: string;
    applications: { field: string; text: string }[];
    answer: string;
    problem: { heading: string; statement: string; intro: string };
    illustrations: { step: number; path: string; sha256: string }[];
    revisions: { date: string; fmr_version: string; note: string }[];
    fmr_version_used: string;
  };
  if (front.schema !== schema || front.slug !== slug)
    throw new Error(`Prospect of ${slug} is not ${schema} for that paper`);
  if (!front.context?.trim() || !front.subfield?.trim())
    throw new Error(`Prospect of ${slug} has no context or subfield`);
  if (
    !front.applications_lead?.trim() ||
    !front.applications?.length ||
    front.applications.some((a) => !a.field || !a.text)
  )
    throw new Error(`Prospect of ${slug} has no applications`);
  const lines = parts[2]!.split("\n");
  const steps = subsections(section(lines, "Explained step by step")).map((s, i) => {
    const title = s.title.match(/^(\d+)\. (.+)$/);
    const image = s.paragraphs.find((p) => p.startsWith("!["))?.match(/^!\[(.*)\]\(([^)\s]+)\)$/);
    // The caption starts with its bold figure label: **Figure 3.** Text.
    const caption = s.paragraphs.find((p) => /^\*\*Figure \d+\.\*\* /.test(p));
    const drawing = front.illustrations[i];
    if (
      !title ||
      Number(title[1]) !== i + 1 ||
      !image ||
      !caption?.startsWith(`**Figure ${i + 1}.** `) ||
      drawing?.path !== image[2]
    )
      throw new Error(
        `Step ${i + 1} of ${slug} needs a number, a drawing listed in order and a caption`,
      );
    return {
      title: title[2]!,
      paragraphs: s.paragraphs.filter((p) => p !== image[0] && p !== caption),
      figure: image[2]!,
      alt: image[1]!,
      caption: caption.replace(/^\*\*(Figure \d+\.)\*\*/, "$1"),
    };
  });
  if (steps.length !== front.illustrations.length)
    throw new Error(`Prospect of ${slug} lists drawings without steps`);
  for (const d of front.illustrations) {
    const hash = createHash("sha256").update(readFileSync(`docs/${folder(slug)}/${d.path}`));
    if (hash.digest("hex") !== d.sha256) throw new Error(`Drawing ${d.path} of ${slug} changed`);
  }
  return {
    slug,
    question: front.question,
    context: front.context,
    subfield: front.subfield,
    applicationsLead: front.applications_lead,
    applications: front.applications,
    answer: front.answer,
    problem: front.problem,
    steps,
    revisions: (front.revisions ?? []).map((r) => ({
      date: r.date,
      fmrVersion: r.fmr_version,
      note: r.note,
    })),
    fmrVersionUsed: front.fmr_version_used,
  };
}

// The inline Markdown the guides use: code, strong and emphasis, and links, which resolve from the paper's folder.
// Bold may wrap math, as in **none of length $25$**, so the Markdown is read with each formula held as a placeholder
// and the formulas are set afterwards; splitting at the formulas first left both halves of the bold unmatched.
export function inline(text: string, slug: string) {
  const formulas: string[] = [];
  const held = text.replace(
    /\$([^$]+)\$/g,
    (_, tex: string) => `\uE000${formulas.push(tex) - 1}\uE000`,
  );
  return markdown(held, slug).replace(/\uE000(\d+)\uE000/g, (_, i: string) =>
    mathHtml(formulas[Number(i)]!),
  );
}
function markdown(text: string, slug: string) {
  return esc(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, href: string) =>
      href.startsWith("https://")
        ? `<a class="link" href="${href}" target="_blank" rel="noopener">${label}</a>`
        : `<a class="link" href="${posix.join(folder(slug), href)}">${label}</a>`,
    );
}

// Each step's drawing on the site's own panel: a copy without the drawing's white background, so the panel's gradient
// shows through. The archived drawing stays as published.
export function stepFigures(prospects: Prospect[]) {
  const figures: Record<string, { src: string; width: number; height: number; alt: string }> = {};
  // VERIFIED: (4,000 requests during two rebuilds) emptying the folder first let a running preview serve a broken
  // drawing. Each file is now replaced by a rename, and only drawings that no step uses are removed afterwards.
  mkdirSync("docs/assets/explain", { recursive: true });
  const written = new Set<string>();
  for (const p of prospects)
    p.steps.forEach((step, i) => {
      const svg = readFileSync(`docs/${folder(p.slug)}/${step.figure}`, "utf8");
      const size = svg.match(/^<svg[^>]* width="(\d+)" height="(\d+)"/);
      if (!size) throw new Error(`Drawing ${step.figure} of ${p.slug} has no size`);
      const backdrop = `<rect width="${size[1]}" height="${size[2]}" fill="#ffffff"/>`;
      if (!svg.includes(backdrop))
        throw new Error(`Drawing ${step.figure} of ${p.slug} has no white backdrop`);
      const src = `assets/explain/${p.slug}-${i + 1}.svg`;
      writeFileSync("docs/" + src + ".tmp", svg.replace(backdrop, ""));
      renameSync("docs/" + src + ".tmp", "docs/" + src);
      written.add(src.slice("assets/explain/".length));
      figures[`${p.slug}/${i}`] = {
        src,
        width: Number(size[1]),
        height: Number(size[2]),
        alt: step.alt,
      };
    });
  for (const name of readdirSync("docs/assets/explain"))
    if (!written.has(name)) rmSync("docs/assets/explain/" + name, { force: true });
  return figures;
}
