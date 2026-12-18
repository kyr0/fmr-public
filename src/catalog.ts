export const domains = {
  combinatorics: "Combinatorics",
  "graph-theory": "Graph theory",
  "information-theory": "Information theory",
} as const;

export type Domain = keyof typeof domains;
export type Group = Domain | "all";
export type Filters = { group: Group; query: string };
export type Paper = {
  slug: string;
  domain: Domain;
  title: string;
  summary: string;
  keywords: string;
  author: string;
  date: string;
};
export const queryLimit = 160;

export function isDomain(value: unknown): value is Domain {
  return typeof value === "string" && Object.hasOwn(domains, value);
}

export function readFilters(search: string): Filters {
  const params = new URLSearchParams(search);
  const domain = params.get("domain");
  return {
    group: isDomain(domain) ? domain : "all",
    query: (params.get("q") ?? "").slice(0, queryLimit).replace(/[\n\r]/g, ""),
  };
}

export function filterUrl(href: string, { group, query }: Filters): string {
  const url = new URL(href);
  if (group === "all") url.searchParams.delete("domain");
  else url.searchParams.set("domain", group);
  if (query.trim()) url.searchParams.set("q", query.trim());
  else url.searchParams.delete("q");
  return url.href;
}

export function resultLabel({ group, query }: Filters, count: number): string {
  const scope = group === "all" ? "" : " in " + domains[group];
  const term = query.trim() ? ' for "' + query.trim() + '"' : "";
  return count + (count === 1 ? " paper" : " papers") + scope + term;
}

// VERIFIED: (tests/catalog.test.ts, scripts/check-browser.ts) a deep link names at most one dialog: ?paper=<slug>&step=<n>
// for a paper's explanation, ?sources=<slug> for the origins of its problem, and ?claim=<slug> and ?review=<slug> for
// how to champion it or file a review. ?about=<name> names the About view instead, at a page or at a section of one; a
// dialog may lie over it, so the two keys combine. Query parameters rather than the hash keep the card anchors free and
// pass through the router. The page checks that the named dialog, page or section exists.
// These dialogs belong to one paper each and take their kind as the id prefix: sources-<slug> and so on.
export const paperDialogs = ["sources", "claim", "review"] as const;
export type DialogLink =
  | { kind: "paper"; slug: string; step: number }
  | { kind: (typeof paperDialogs)[number]; slug: string };
const dialogKeys = ["paper", "step", ...paperDialogs];
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function readDialog(search: string): DialogLink | undefined {
  const params = new URLSearchParams(search);
  const paper = params.get("paper");
  if (paper && slugPattern.test(paper)) {
    const step = Number(params.get("step") ?? 1);
    return { kind: "paper", slug: paper, step: Number.isInteger(step) && step > 0 ? step : 1 };
  }
  for (const kind of paperDialogs) {
    const slug = params.get(kind);
    if (slug && slugPattern.test(slug)) return { kind, slug };
  }
  return undefined;
}

// An empty value keeps the bare key: ?about instead of ?about=.
const bareAbout = (href: string) => href.replace(/([?&]about)=(?=&|#|$)/, "$1");

export function dialogUrl(href: string, link: DialogLink | undefined): string {
  const url = new URL(href);
  for (const key of dialogKeys) url.searchParams.delete(key);
  if (link?.kind === "paper") {
    url.searchParams.set("paper", link.slug);
    if (link.step > 1) url.searchParams.set("step", String(link.step));
  } else if (link) url.searchParams.set(link.kind, link.slug);
  return bareAbout(url.href);
}

// The About page or section the address names, "" for the first page, or undefined for the directory.
export function readAbout(search: string): string | undefined {
  const params = new URLSearchParams(search);
  if (!params.has("about")) return undefined;
  const name = params.get("about") ?? "";
  return slugPattern.test(name) ? name : "";
}

// The address of an About page or section, or of the directory for undefined. Opening either closes any dialog; the
// filters stay.
export function aboutUrl(href: string, name: string | undefined): string {
  const url = new URL(href);
  for (const key of [...dialogKeys, "about"]) url.searchParams.delete(key);
  url.hash = "";
  if (name !== undefined) url.searchParams.set("about", name);
  return bareAbout(url.href);
}
