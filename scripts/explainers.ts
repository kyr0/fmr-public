import { dialog, esc, icon } from "./markup.ts";
import { inline, type Prospect } from "./prospect.ts";

// The plain-language explanation of each paper comes from its prospect: the question and the illustrated steps.
type Paper = { slug: string; title: string; domain: string; html: string; prospect: Prospect };
export type Figures = Record<string, { src: string; width: number; height: number; alt: string }>;

// The figure label is bold, the rest of the caption plain.
const caption = (text: string, slug: string) =>
  text.replace(
    /^(Figure \d+\.) (.*)$/,
    (_, label: string, rest: string) => `<strong>${label}</strong> ${inline(rest, slug)}`,
  );

// A question on its own is set in the serif; a paragraph that ends with one keeps the body type.
const question = (text: string) => text.endsWith("?") && !/[.!?]\s/.test(text);

// VERIFIED: (scripts/check-browser.ts in Chromium) the defuss-shadcn vertical steps on the left, one figure per step on
// the right. Without the script every step and figure shows; with it, a step's text and figure show while it is
// current, and its title button selects it.
export function explainDialog(p: Paper, actions: string, figures: Figures) {
  const steps = p.prospect.steps;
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
            ${s.paragraphs.map((text) => `<p${question(text) ? ' class="question"' : ""}>${inline(text, p.slug)}</p>`).join("\n            ")}
          </div>
        </div>
      </li>`,
  );
  const stage = steps.map((s, i) => {
    const fig = figures[`${p.slug}/${i}`];
    if (!fig) throw new Error(`Missing figure for step ${i + 1} of ${p.slug}`);
    return `<figure class="explain-figure" data-figure="${i}"><div class="explain-art texture"><img src="${fig.src}" width="${fig.width}" height="${fig.height}" alt="${esc(fig.alt)}" loading="lazy"></div><figcaption>${caption(s.caption, p.slug)}</figcaption></figure>`;
  });
  return dialog(
    "explain-" + p.slug,
    p.prospect.question,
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
