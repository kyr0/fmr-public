import { dialog, esc, icon, mailto } from "./markup.ts";

// VERIFIED: (tests/static.test.ts checks each process dialog, its email subject and its terms link;
// scripts/check-browser.ts walks from a call to action to its process, the terms over it, and back.)
// What a paper is looking for. Each request is a call to action on the card's illustration that opens a short dialog
// with the process; that dialog links to the full terms in About. The steps restate the terms in About.
const wanted = {
  champion: {
    emoji: "🎓",
    label: "Claim primary authorship",
    dialog: "claim",
    section: "champions",
    terms: "Read the full terms",
    lead: "Champion this preprint publicly and become its primary author.",
    steps: [
      "Email me your motivation for championing this preprint.",
      "Verify the paper: either produce a final, publishable revision, or confirm that the current revision needs no further changes.",
      "Send me your professional review of at least two pages.",
      "I officially name you as the primary author here and provide you with written permission to publish the paper under your name.",
    ],
  },
  reviews: {
    emoji: "📝",
    label: "File a review",
    dialog: "review",
    section: "feedback",
    terms: "More about feedback",
    lead: "I welcome feedback from the math community.",
    steps: [
      "Read the paper and check its proofs.",
      "Email me your review or comment.",
      "If you wish, I will publish it on this website.",
    ],
  },
};
export type Request = (typeof wanted)[keyof typeof wanted];

export function wantedFor(kind: string, slug: string): Request {
  if (!Object.hasOwn(wanted, kind)) throw new Error(`Unknown request ${kind} for ${slug}`);
  return wanted[kind as keyof typeof wanted];
}
export const requestMail = (w: Request, title: string) => mailto(`${w.label}: ${title}`);

interface Paper {
  slug: string;
  title: string;
  domain: string;
  html: string;
  lookingFor: string[];
}
// The calls to action sit above the card's own link, so a click opens the process instead of the explanation.
export function wantedLinks(p: Paper) {
  return p.lookingFor
    .map((kind) => {
      const w = wantedFor(kind, p.slug);
      const id = `${w.dialog}-${p.slug}`;
      return `<a class="wanted" data-wanted="${kind}" href="#${id}" data-dialog="${id}" aria-haspopup="dialog"><span class="emoji" aria-hidden="true">${w.emoji}</span><span class="wanted-label">${w.label}</span></a>`;
    })
    .join("");
}
export function wantedDialogs(p: Paper) {
  return p.lookingFor
    .map((kind) => {
      const w = wantedFor(kind, p.slug);
      return dialog(
        `${w.dialog}-${p.slug}`,
        w.label,
        `<div class="process-body">
    <p class="process-paper">${w.emoji} “${esc(p.title)}”</p>
    <p>${esc(w.lead)}</p>
    <ol class="process">${w.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
    <div class="process-actions">
      <a class="btn" href="${esc(requestMail(w, p.title))}">${icon("Mail")}Email me</a>
      <a class="btn" data-variant="outline" href="#about-${w.section}" data-dialog="about-dialog" data-section="${w.section}">${esc(w.terms)}</a>
      <a class="link" href="${esc(p.html)}" target="_blank" rel="noopener">Read the paper</a>
    </div>
  </div>`,
        "process-dialog",
        { domain: p.domain },
      );
    })
    .join("\n");
}
