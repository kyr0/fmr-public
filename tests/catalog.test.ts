import { expect, test } from "bun:test";
import {
  aboutUrl,
  dialogUrl,
  readAbout,
  readDialog,
  readFilters,
  filterUrl,
  resultLabel,
  queryLimit,
  isDomain,
  type Paper,
  type Group,
} from "../src/catalog.ts";
import { createPaperSearch } from "../src/search.ts";
// The built catalog, whose card text comes from the prospects.
import data from "../docs/papers.json";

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
  // The figures of the answer find the paper: 12 units for a fixed plan, 10 when each test follows the replies.
  expect(await ids("12 units")).toEqual(["binary-probes"]);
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
  expect(resultLabel(state, 1)).toBe('1 paper in Graph theory for "C₄ & C59?"');
});

test("unknown domains and unbounded queries are sanitized", () => {
  expect(readFilters("?domain=__proto__&q=a%0Ab%0Dc")).toEqual({ group: "all", query: "abc" });
  expect(readFilters("?domain=toString&q=" + "a".repeat(9000)).query).toHaveLength(queryLimit);
  expect(isDomain(undefined)).toBe(false);
});

test("deep links name one dialog and round-trip through the address", () => {
  const start = "https://example.test/fmr/?q=c59&domain=combinatorics";
  const links = [
    { kind: "paper", slug: "ramsey-c4", step: 3 },
    { kind: "paper", slug: "singer-c59", step: 1 },
    { kind: "sources", slug: "binary-probes" },
    { kind: "claim", slug: "singer-c59" },
    { kind: "review", slug: "ramsey-c4" },
  ] as const;
  for (const link of links) {
    const href = dialogUrl(start, link);
    expect(readDialog(new URL(href).search)).toEqual(link);
    // The filters stay, and closing the dialog restores the address.
    expect(readFilters(new URL(href).search)).toEqual({ group: "combinatorics", query: "c59" });
    expect(dialogUrl(href, undefined)).toBe(start);
  }
  // About is a view: a page or a section of one, with a dialog over it if the address also names one.
  expect(aboutUrl(start, "")).toEndWith("&about");
  for (const name of ["", "involved", "champions", "metrics"]) {
    const href = aboutUrl(start + "&claim=singer-c59#papers", name);
    expect(readAbout(new URL(href).search)).toBe(name);
    expect(readDialog(new URL(href).search)).toBeUndefined();
    expect(href).not.toContain("#");
    expect(readFilters(new URL(href).search)).toEqual({ group: "combinatorics", query: "c59" });
    const over = dialogUrl(href, { kind: "paper", slug: "singer-c59", step: 2 });
    expect(readAbout(new URL(over).search)).toBe(name);
    expect(dialogUrl(over, undefined)).toBe(href);
  }
  expect(aboutUrl(aboutUrl(start, "why"), undefined)).toBe(start);
  expect(readAbout("?about=%3Cb%3E")).toBe("");
  expect(readAbout("?q=x")).toBeUndefined();
  expect(dialogUrl(start, { kind: "paper", slug: "singer-c59", step: 1 })).not.toContain("step");
  expect(readDialog("?paper=../x")).toBeUndefined();
  expect(readDialog("?paper=singer-c59&step=0")).toEqual({
    kind: "paper",
    slug: "singer-c59",
    step: 1,
  });
  expect(readDialog("?q=c59")).toBeUndefined();
});
