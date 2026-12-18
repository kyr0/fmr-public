import explainers from "../src/explainers.json";
import { dialog, esc, icon } from "./markup.ts";

// A block is a paragraph, a bulleted list, the proven result or a table whose last column holds the figures. Text
// names another paper with {paper:<slug>}, which becomes its title and opens that paper's explanation, so no text
// depends on the order of the cards.
export type Block = string | string[] | { result: string } | { head: string[]; rows: string[][] };
type Step = { title: string; art: string; caption: string; blocks: Block[] };
type Paper = { slug: string; title: string; domain: string; html: string };
export type Figures = Record<string, { src: string; width: number; height: number }>;
const all = explainers as Record<string, { question: string; summary: string; steps: Step[] }>;

export function explanation(slug: string) {
  explanationQuestion(slug);
  return all[slug]!;
}
export function explanationQuestion(slug: string) {
  const question = all[slug]?.question.trim();
  if (!question?.endsWith("?") || !all[slug]!.steps.length)
    throw new Error("Missing plain-language explanation for " + slug);
  return question;
}

// **text** marks a field name in strong type.
function text(value: string, papers: Paper[]) {
  return esc(value)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\{paper:([a-z0-9-]+)\}/g, (_, slug: string) => {
      const other = papers.find((p) => p.slug === slug);
      if (!other) throw new Error("Unknown paper in explanation: " + slug);
      return `<a class="link" href="#explain-${slug}" data-dialog="explain-${slug}">“${esc(other.title)}”</a>`;
    });
}

// The About dialog lists each paper with one sentence, and the applications from the last step of every explanation,
// each linking to the step that describes it.
export function aboutPapers(papers: Paper[]) {
  return papers
    .map((p, n) => {
      const e = all[p.slug]!;
      return `<h4 id="about-paper-${p.slug}">${n + 1}. ${esc(e.question)}</h4>
    <p>${text(e.summary, papers)}</p>
    <p class="about-links"><a class="link" href="#explain-${p.slug}" data-dialog="explain-${p.slug}">Explore it step by step</a> · <a class="link" href="${esc(p.html)}" target="_blank" rel="noopener">Read the paper</a></p>`;
    })
    .join("\n    ");
}
export function aboutApplications(papers: Paper[]) {
  return `<ul class="about-applications">${papers
    .flatMap((p) => {
      const steps = all[p.slug]!.steps;
      const last = steps.at(-1)!;
      const items = last.blocks.find((b): b is string[] => Array.isArray(b)) ?? [];
      return items.map(
        (item) =>
          `<li>${text(item, papers)} <a class="link" href="#explain-${p.slug}" data-dialog="explain-${p.slug}" data-dialog-step="${steps.length - 1}" aria-label="Read more: real-life applications in ${esc(all[p.slug]!.question)}">Read more</a></li>`,
      );
    })
    .join("")}</ul>`;
}

// The defuss-shadcn typeset block sets leading and spacing. A question on its own line is set in the serif.
function block(b: Block, papers: Paper[]) {
  if (typeof b === "string")
    return `<p${b.endsWith("?") ? ' class="question"' : ""}>${text(b, papers)}</p>`;
  if (Array.isArray(b))
    return `<ul>${b.map((item) => `<li>${text(item, papers)}</li>`).join("")}</ul>`;
  if ("result" in b) return `<p class="result">${text(b.result, papers)}</p>`;
  const cells = (row: string[], tag: "th" | "td") =>
    row
      .map((cell, i) => {
        const cls = tag === "th" ? "table-head" : "table-cell";
        const scope = tag === "th" ? ' scope="col"' : "";
        const numeric = i === row.length - 1 ? " data-numeric" : "";
        return `<${tag} class="${cls}"${scope}${numeric}>${esc(cell)}</${tag}>`;
      })
      .join("");
  return `<div class="table-container"><table class="table">
      <thead><tr class="table-row">${cells(b.head, "th")}</tr></thead>
      <tbody>${b.rows.map((row) => `<tr class="table-row">${cells(row, "td")}</tr>`).join("")}</tbody>
    </table></div>`;
}

// VERIFIED: (scripts/check-browser.ts in Chromium) the defuss-shadcn vertical steps on the left, one figure per step on the right. Without the script every step and
// figure shows; with it, a step's text and figure show while it is current, and its title button selects it.
export function explainDialog(p: Paper, papers: Paper[], actions: string, figures: Figures) {
  const steps = all[p.slug]!.steps;
  const id = (i: number) => `explain-${p.slug}-${i + 1}`;
  const items = steps.map(
    (
      s,
      i,
    ) => `<li class="step" data-clickable${i ? "" : ' data-status="current" aria-current="step"'}>
        <div class="step-indicator" aria-hidden="true">${i + 1}</div>
        <div class="step-content">
          <button type="button" class="step-title" data-step="${i}" aria-expanded="${i === 0}" aria-controls="${id(i)}">${esc(s.title)}</button>
          <div class="step-description typeset explain-body" lang="en" id="${id(i)}">
            ${s.blocks.map((b) => block(b, papers)).join("\n            ")}
          </div>
        </div>
      </li>`,
  );
  const stage = steps.map((s, i) => {
    const fig = figures[`${p.slug}/${i}`];
    if (!fig) throw new Error(`Missing figure for step ${i + 1} of ${p.slug}`);
    return `<figure class="explain-figure" data-figure="${i}"><div class="explain-art texture"><img src="${fig.src}" width="${fig.width}" height="${fig.height}" alt="" loading="lazy"></div><figcaption>${esc(s.caption)}</figcaption></figure>`;
  });
  return dialog(
    "explain-" + p.slug,
    all[p.slug]!.question,
    `<div class="explain-layout">
    <ol class="steps explain-steps" data-orientation="vertical" aria-label="Steps">
      ${items.join("\n      ")}
    </ol>
    <div class="explain-stage">
      ${stage.join("\n      ")}
    </div>
    <div class="explain-nav js-only">
      <button type="button" class="btn" data-variant="outline" data-size="sm" data-step-move="-1">${icon("ArrowLeft")}Back</button>
      <span class="explain-count" aria-live="polite">Step 1 of ${steps.length}</span>
      <button type="button" class="btn" data-size="sm" data-step-move="1">Next step${icon("ArrowRight")}</button>
    </div>
  </div>
  <div class="explain-actions">${actions}</div>`,
    "explain-dialog",
    { badge: "In everyday language", domain: p.domain },
  );
}
