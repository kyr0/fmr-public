import { expect, test } from "bun:test";
import {
  readFilters,
  filterUrl,
  resultLabel,
  queryLimit,
  isDomain,
  type Paper,
  type Group,
} from "../src/catalog.ts";
import { createPaperSearch } from "../src/search.ts";
import data from "../src/papers.json";

const papers: Paper[] = data.map((p) => {
  if (!isDomain(p.domain)) throw new Error("Missing domain");
  return { ...p, domain: p.domain };
});
const search = createPaperSearch(papers);
async function ids(query: string, group: Group = "all") {
  return (await search({ query, group })).visible.map((p) => p.slug);
}

test("all domains and individual domain selectors preserve the source order", async () => {
  expect(await ids(" ")).toEqual(papers.map((p) => p.slug));
  for (const paper of papers) expect(await ids("", paper.domain)).toContain(paper.slug);
});

test("full titles, prefixes, scientific notation and common keywords", async () => {
  for (const p of papers) expect((await ids(p.title))[0]).toBe(p.slug);
  expect(await ids("C₅₉")).toEqual(["singer-c59"]);
  expect(await ids("C₄")).toEqual(["ramsey-c4"]);
  expect(await ids("Ramsey co-cri")).toEqual(["ramsey-c4"]);
  expect(await ids("unknown polar")).toEqual(["binary-probes"]);
  expect(await ids("optimal pack")).toEqual(["singer-c59"]);
  expect(await ids("adaptive testing")).toEqual(["binary-probes"]);
  expect(await ids("12 to 10")).toEqual(["binary-probes"]);
  expect(await ids("Homberg Lean")).toHaveLength(papers.length);
});

test("shared keywords are searchable across all domains", async () => {
  expect((await ids("singer")).sort()).toEqual(["ramsey-c4", "singer-c59"]);
  expect(await ids("singer", "graph-theory")).toEqual(["ramsey-c4"]);
  expect(await ids("singer", "information-theory")).toEqual([]);
  expect(await ids("nonexistentpaper")).toEqual([]);
  expect(await ids("??")).toEqual([]);
});

test("filters and query round-trip under any Pages base path", () => {
  const start = "https://example.test/our-research/index.html?lang=en#papers";
  const state = { group: "graph-theory", query: "C₄ & C59?" } as const;
  const url = new URL(filterUrl(start, state));
  expect(url.pathname).toBe("/our-research/index.html");
  expect(url.searchParams.get("lang")).toBe("en");
  expect(readFilters(url.search)).toEqual(state);
  expect(filterUrl(url.href, { group: "all", query: "" })).toBe(start);
  expect(resultLabel(state, 1)).toBe("1 paper in Graph theory for “C₄ & C59?”");
});

test("unknown domains and unbounded queries are sanitized", () => {
  expect(readFilters("?domain=__proto__&q=a%0Ab%0Dc")).toEqual({ group: "all", query: "abc" });
  expect(readFilters("?domain=toString&q=" + "a".repeat(9000)).query).toHaveLength(queryLimit);
  expect(isDomain(undefined)).toBe(false);
});
