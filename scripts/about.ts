import { readFileSync } from "node:fs";
import symbols from "../src/icons.json";
import { brainBlock } from "./brain.ts";
import { figures } from "./diagrams.ts";
import { blocks } from "./growth.ts";
import { esc, icon } from "./markup.ts";

export interface AboutPage {
  id: string;
  title: string;
  // The line above the title in the hero while the page shows.
  subtitle: string;
  html: string;
  // The ids of the parts on the page, without the "about-" prefix: a link to one opens this page.
  sections: string[];
  // The page's headings in order, for its contents: sections at level 3, their parts at level 4.
  headings: { id: string; title: string; level: 3 | 4 }[];
}

// A heading with an about- id.
const headingPattern = /<h([34]) id="about-([a-z0-9-]+)">([^<]*)<\/h\1>/g;

// The text of src/about.html, split into pages at the markers <!-- page: <id> | <title> | <subtitle> -->.
export function aboutPages(): AboutPage[] {
  const text = readFileSync("src/about.html", "utf8").trim();
  // A block is markup the build makes from data, such as the counts of FMR by release. The map of the capabilities
  // is made from the capability cards of the text itself.
  const made: Record<string, () => string> = { ...blocks, "brain-map": () => brainBlock(text) };
  const source = text
    // The text names its icons and figures; the build sets them, and an unknown name stops it.
    .replace(/<!-- icon: (\w+) -->/g, (_, name: string) => {
      if (!Object.hasOwn(symbols, name)) throw new Error("Unknown icon in src/about.html: " + name);
      return icon(name as keyof typeof symbols);
    })
    .replace(/<!-- figure: ([\w-]+) -->/g, (_, name: string) => {
      if (!Object.hasOwn(figures, name))
        throw new Error("Unknown figure in src/about.html: " + name);
      return figures[name]!();
    })
    .replace(/<!-- block: ([\w-]+) -->/g, (_, name: string) => {
      if (!Object.hasOwn(made, name)) throw new Error("Unknown block in src/about.html: " + name);
      return made[name]!();
    });
  const parts = source.split(/<!-- page: ([a-z]+) \| ([^|>]+?) \| ([^>]+?) -->/);
  if (parts[0]!.trim()) throw new Error("Text before the first page marker in src/about.html");
  const pages: AboutPage[] = [];
  for (let k = 1; k < parts.length; k += 4) {
    const html = parts[k + 3]!.trim();
    if (html.includes("<!--")) throw new Error("Unfilled placeholder in src/about.html");
    const sections = Array.from(html.matchAll(/ id="about-([a-z0-9-]+)"/g), (m) => m[1]!);
    const headings = Array.from(html.matchAll(headingPattern), (m) => ({
      id: m[2]!,
      // A long heading runs over several lines of the source; the contents show it as one line of text.
      title: m[3]!.replace(/\s+/g, " ").trim(),
      level: m[1] === "4" ? (4 as const) : (3 as const),
    }));
    const [id, title, subtitle] = [parts[k]!, parts[k + 1]!.trim(), parts[k + 2]!.trim()];
    pages.push({ id, title, subtitle, html, sections, headings });
  }
  // A page's id may repeat the id of a section on it; across pages every name is unique.
  const ids = new Set<string>();
  for (const id of pages.flatMap((p) => [...new Set([p.id, ...p.sections])]))
    if (ids.has(id)) throw new Error("Duplicate About page or section " + id);
    else ids.add(id);
  return pages;
}

const pageLink = (p: AboutPage, inner: string, extra = "") =>
  `<a href="#about-page-${p.id}" data-about="${p.id}"${extra}>${inner}</a>`;

// The masthead links to each page after Papers.
export const aboutLinks = (pages: AboutPage[]) =>
  pages.map((p) => pageLink(p, esc(p.title))).join("\n        ");

// The contents beside a page list its headings, numbered n for a section and n.m for its parts.
function contents(p: AboutPage) {
  let section = 0;
  let part = 0;
  const entries = p.headings.map((h) => {
    const num = h.level === 3 ? `${++section}` : `${section}.${++part}`;
    if (h.level === 3) part = 0;
    return `<li class="level-${h.level}"><a href="#about-${h.id}" data-about="${h.id}" data-section="${h.id}"><span class="about-num">${num}</span><span>${esc(h.title)}</span></a></li>`;
  });
  return `<nav class="about-contents" aria-label="On this page: ${esc(p.title)}"><p class="about-contents-title">On this page</p><ol>${entries.join("")}</ol></nav>`;
}

// VERIFIED: (tests/static.test.ts, scripts/check-browser.ts) About is a view of the directory's page, not a dialog or
// a file of its own: the hero stays above it without the search, and every page is an article with its subtitle,
// title and text, and the contents of that page beside it. With the script the router shows one page at a time, named
// in the address as ?about=<page>, and the hero shows its title and subtitle; a link may name a section instead, which
// opens its page. Without the script every page shows, and a link to a page or a section targets it, which shows the
// view.
export function aboutView(pages: AboutPage[]) {
  const articles = pages.map((p, i) => {
    const prev = pages[i - 1];
    const next = pages[i + 1];
    const pager = [
      prev
        ? pageLink(prev, `${icon("ArrowLeft")}<span>${esc(prev.title)}</span>`, ' rel="prev"')
        : "",
      next
        ? pageLink(next, `<span>${esc(next.title)}</span>${icon("ArrowRight")}`, ' rel="next"')
        : "",
    ].join("");
    // With routing the hero carries the page's title and subtitle, and the article's own pair is hidden.
    return `<article class="about-page" id="about-page-${p.id}" data-about-page="${p.id}" aria-labelledby="about-title-${p.id}">
      <div class="about-body typeset" lang="en">
      <p class="about-subtitle">${esc(p.subtitle)}</p>
      <h2 class="about-title" id="about-title-${p.id}">${esc(p.title)}</h2>
      ${p.html}
      <nav class="about-pager" aria-label="Previous and next page">${pager}</nav>
      </div>
      ${contents(p)}
    </article>`;
  });
  return `<section class="wrap about-view" id="about" aria-label="About Cognitevo">
      ${articles.join("\n      ")}
    </section>`;
}
