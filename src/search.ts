import { LexicalSearch } from "defuss-lexicalsearch";
import { createLexicalOnlySearch } from "defuss-search/strategies";
import { domains, type Paper, type Filters } from "./catalog.ts";

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Search the small publication index locally, without loading the manuscripts.
export function createPaperSearch<T extends Paper>(papers: readonly T[]) {
  const bySlug = new Map(papers.map((p) => [p.slug, p]));
  const index = new LexicalSearch({
    fields: {
      title: { weight: 8 },
      slug: { weight: 7 },
      domain: { weight: 5 },
      keywords: { weight: 3 },
      abstract: { weight: 2 },
      metadata: { weight: 1 },
    },
  });
  index.addAll(
    papers.map((p) => ({
      id: p.slug,
      fields: {
        title: normalize(p.title),
        slug: normalize(p.slug),
        domain: normalize(domains[p.domain]),
        keywords: normalize(p.keywords),
        abstract: normalize(p.summary),
        metadata: normalize([p.author, p.date, "FMR Lean preprint"].join(" ")),
      },
    })),
  );
  const size = papers.length;
  const engine = createLexicalOnlySearch(index, {
    lexical: {
      exact: { fields: ["title", "slug", "domain"], caseSensitive: false },
      search: { operator: "all", prefix: true, caseSensitive: false, ranking: "exact-first" },
    },
    defaults: { lexicalCandidates: size, exactCandidates: size, exact: "promote", limit: size },
  });
  return async ({ query, group }: Filters, signal?: AbortSignal) => {
    const term = normalize(query);
    let ranked = papers;
    if (term) {
      const hits = await engine.search(term, { signal });
      ranked = hits.map((hit) => bySlug.get(hit.id)!);
    } else if (query.trim()) {
      ranked = [];
    }
    const visible = group === "all" ? ranked : ranked.filter((p) => p.domain === group);
    return { visible, total: ranked.length };
  };
}
