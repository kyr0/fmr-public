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
