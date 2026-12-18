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
  const term = query.trim() ? " for “" + query.trim() + "”" : "";
  return count + (count === 1 ? " paper" : " papers") + scope + term;
}

// VERIFIED: (tests/catalog.test.ts, scripts/check-browser.ts) a deep link names at most one dialog: ?paper=<slug>&step=<n>
// for a paper's explanation, ?sources=<slug> for the origins of its problem, and ?about, ?about=<section> for a
// section of About or ?about=metrics for the research metrics. Query
// parameters rather than the hash keep the card anchors free and pass through the router. The page checks that the
// named dialog exists.
export type DialogLink =
  | { kind: "paper"; slug: string; step: number }
  | { kind: "sources"; slug: string }
  | { kind: "about"; section: string };
const dialogKeys = ["paper", "step", "sources", "about"];
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function readDialog(search: string): DialogLink | undefined {
  const params = new URLSearchParams(search);
  const paper = params.get("paper");
  if (paper && slugPattern.test(paper)) {
    const step = Number(params.get("step") ?? 1);
    return { kind: "paper", slug: paper, step: Number.isInteger(step) && step > 0 ? step : 1 };
  }
  const sources = params.get("sources");
  if (sources && slugPattern.test(sources)) return { kind: "sources", slug: sources };
  if (params.has("about")) {
    const section = params.get("about") ?? "";
    return { kind: "about", section: slugPattern.test(section) ? section : "" };
  }
  return undefined;
}

export function dialogUrl(href: string, link: DialogLink | undefined): string {
  const url = new URL(href);
  for (const key of dialogKeys) url.searchParams.delete(key);
  if (link?.kind === "paper") {
    url.searchParams.set("paper", link.slug);
    if (link.step > 1) url.searchParams.set("step", String(link.step));
  } else if (link?.kind === "sources") url.searchParams.set("sources", link.slug);
  else if (link?.kind === "about") url.searchParams.set("about", link.section);
  // An empty value keeps the bare key: ?about instead of ?about=.
  return url.href.replace(/([?&]about)=(?=&|#|$)/, "$1");
}
