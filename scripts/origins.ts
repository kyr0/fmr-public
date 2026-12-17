import metadata from "../src/origins.json";
import { dialog, esc, icon, shortDate } from "./markup.ts";

type Origin = (typeof metadata.papers)[number];
type Reference = Origin["references"][number];
interface Source {
  title: string;
  authors: string[];
  date: string;
  dateType: string;
  venue: string;
  locator: string;
  url: string;
  doi: string | null;
  doiUrl: string | null;
  doiStatus?: string;
}

function source(id: string): Source {
  if (!Object.hasOwn(metadata.sources, id)) throw Error("Unknown reference " + id);
  return metadata.sources[id as keyof typeof metadata.sources];
}
function link(url: string, label: string, cls = "") {
  if (new URL(url).protocol !== "https:") throw Error("External references require HTTPS");
  return `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
}
function date(value: string, short = false) {
  if (value.length === 4) return value;
  const formatted = short
    ? shortDate(value)
    : new Intl.DateTimeFormat("en-GB", {
        day: value.length === 10 ? "numeric" : undefined,
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(value));
  return `<time datetime="${esc(value)}">${formatted}</time>`;
}

export function originFor(slug: string) {
  const origin = metadata.papers.find((o) => o.id === slug);
  if (!origin) throw Error("Missing problem origin for " + slug);
  return origin;
}
export function referenceKeywords(o: Origin) {
  return o.references
    .map((ref) => {
      const s = source(ref.source);
      return [...s.authors, s.title, s.doi ?? ""].join(" ");
    })
    .join(" ");
}
export function citations(o: Origin) {
  return o.references.map((ref) => {
    const s = source(ref.source);
    return {
      "@type": s.dateType === "presentation" ? "CreativeWork" : "ScholarlyArticle",
      name: s.title,
      author: s.authors.map((name) => ({ "@type": "Person", name })),
      datePublished: s.date,
      url: s.url,
      identifier: s.doiUrl ?? undefined,
    };
  });
}
function attribution(o: Origin) {
  if (o.primaryProblemSource) {
    const s = source(o.primaryProblemSource);
    const name = s.authors[0] + (s.authors.length > 1 ? " et al." : "");
    return `${link(s.url, name, "attribution")}<span aria-hidden="true">·</span>${date(s.date, true)}`;
  }
  if (!o.precursor) throw Error("Expected an original formulation");
  return `${esc(o.precursor.author)} <span aria-hidden="true">·</span>${date(o.precursor.date, true)}`;
}

export function problemPanel(slug: string, question: string) {
  const o = originFor(slug);
  const title = o.primaryProblemSource
    ? "Answering an open math problem"
    : "Original optimization potential";
  const action = `${icon("Layers")}Sources <span class="source-count">${o.references.length}</span>`;
  return `<div class="problem">
    <h3>${icon(o.primaryProblemSource ? "Question" : "Zap")}${title}</h3>
    <p>${esc(question)}</p>
    <div class="problem-bottom">
      <div class="origin-credit">${attribution(o)}</div>
      <button type="button" class="sources-link js-only" data-dialog="sources-${slug}" aria-haspopup="dialog"
        aria-controls="sources-${slug}" aria-label="Sources and context for ${esc(o.title)}">${action}</button>
      <a class="sources-link no-js" href="#sources-${slug}">${action}</a>
    </div>
  </div>`;
}

function referenceItem(ref: Reference) {
  const s = source(ref.source);
  const authors = new Intl.ListFormat("en", { type: "conjunction" }).format(s.authors);
  const status = s.doiStatus ? `<small>${esc(s.doiStatus.replace(/\.$/, ""))}.</small>` : "";
  const doi = s.doiUrl && s.doi ? link(s.doiUrl, "DOI " + s.doi, "doi") : "";
  const verb =
    s.dateType === "presentation"
      ? "Presented"
      : s.dateType.startsWith("arXiv")
        ? "Submitted"
        : "Published";
  return `<li>
   <div class="ref-byline"><span>${esc(ref.role)}</span> <span>${verb} ${date(s.date)}</span></div>
   <h4>${link(s.url, s.title)}</h4>
   <p class="authors">${esc(authors)}</p>
   <p class="locator">${esc(s.venue)} · ${esc(s.locator)}</p>
   <p>${esc(ref.description)}</p>
   ${doi}${status}
 </li>`;
}

export function sourceDialog(slug: string, domain: string) {
  const o = originFor(slug);
  const heading = o.primaryProblemSource ? "Open problem" : "Optimization problem";
  return dialog(
    "sources-" + slug,
    "Problem origins",
    `<div class="source-body" data-domain="${esc(domain)}">
   <h3>${esc(o.title)}</h3>
   <div class="source-intro">
     <h4>${heading}</h4>
     <p>${esc(o.sourceQuestion ?? o.question)}</p>
     <p>${esc(o.originNote)}</p>
     <h4>Result in this preprint</h4>
     <p>${esc(o.answer)} ${esc(o.scope)}</p>
     <a class="research-link" href="${esc(o.files.questionInPaper)}">${icon("FileText")}View the question in the paper (PDF)</a>
   </div>
   <h3>${o.primaryProblemSource ? "Sources" : "Related work"}</h3>
   <ul class="references">${o.references.map(referenceItem).join("")}</ul>
 </div>`,
    "source-dialog",
  );
}
