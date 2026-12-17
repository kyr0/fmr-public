// VERIFIED: src/main.ts searches on every input event, so this is the one hot path of the directory.
// A browser trace would add rendering noise to a lookup that takes microseconds.
import papers from "../docs/papers.json";
import { isDomain, type Paper } from "../src/catalog.ts";
import { createPaperSearch } from "../src/search.ts";

const catalog = papers.filter((p): p is typeof p & Paper => isDomain(p.domain));
const queries = ["r", "ramsey", "C₄", "unknown polar", "Homberg Lean", "nonexistentpaper"];

async function measure(name: string, runs: number, run: (i: number) => unknown) {
  const times: number[] = [];
  for (let i = 0; i < runs; i++) {
    const start = performance.now();
    await run(i);
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  const at = (q: number) => times[Math.floor(q * (runs - 1))].toFixed(3) + " ms";
  console.log(`${name.padEnd(8)} p50 ${at(0.5)}  p95 ${at(0.95)}  runs ${runs}`);
}

const search = createPaperSearch(catalog);
await measure("index", 200, () => createPaperSearch(catalog));
await measure("search", 3000, (i) => search({ query: queries[i % queries.length], group: "all" }));
