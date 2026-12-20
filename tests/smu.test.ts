import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { Window } from "happy-dom";
import { blocks } from "../scripts/growth.ts";
import { edits, graph, output, patched, smuPage } from "../scripts/smu.ts";

const explorer = readFileSync(
  "node_modules/defuss-shadcn/dist/components/graph-explorer/graph-explorer.min.js",
  "utf8",
);

// The example came with these properties checked by its own tests; the page's layout and switches rely on them.
test("the example's graph has 30 nodes in five topics and 41 links that connect them all", () => {
  expect(Object.keys(graph).sort()).toEqual(
    ["edges", "groups", "nodes", "related", "repository", "revision", "title"].sort(),
  );
  const keys = graph.nodes.map((node) => node.id);
  expect(new Set(keys).size).toBe(30);
  expect(keys).toHaveLength(30);
  expect(graph.groups).toHaveLength(5);
  for (const node of graph.nodes) {
    expect(Object.keys(node).sort()).toEqual(
      [
        "detail",
        "file",
        "formula",
        "group",
        "id",
        "kind",
        "label",
        "short",
        "summary",
        "symbol",
      ].sort(),
    );
    expect(node.group).toBeLessThan(graph.groups.length);
  }
  expect(graph.edges).toHaveLength(41);
  const pairs = graph.edges.map((edge) => {
    expect(Object.keys(edge).sort()).toEqual(["detail", "from", "relation", "to"]);
    expect(keys).toContain(edge.from);
    expect(keys).toContain(edge.to);
    return edge.from + ">" + edge.to;
  });
  expect(new Set(pairs).size).toBe(41);
  // Every node can be reached from the node where the two bounds meet.
  const seen = new Set(["join"]);
  for (let round = 0; round < keys.length; round++)
    for (const { from, to } of graph.edges)
      if (seen.has(from) || seen.has(to)) seen.add(from).add(to);
  expect(seen).toEqual(new Set(keys));
  // The switches of the example name these nodes and links by their place in the list.
  expect(
    ["upper", "join", "lower", "statement", "identity"].map((key) => keys.indexOf(key)),
  ).toEqual([15, 16, 17, 18, 19]);
  // Every source link leads to one revision of the public repository.
  expect(graph.repository).toBe("https://github.com/kyr0/math");
  expect(graph.revision).toMatch(/^[0-9a-f]{40}$/);
});

test("the build changes the explorer only where each place occurs exactly once", () => {
  expect(edits).toHaveLength(7);
  for (const [from, to] of edits) {
    expect(explorer.split(from)).toHaveLength(2);
    expect(patched(explorer)).toContain(to);
  }
  expect(patched(explorer).length).toBe(
    explorer.length + edits.reduce((sum, [from, to]) => sum + to.length - from.length, 0),
  );
  // An update of the explorer that drops or doubles a place stops the build.
  const [place] = edits[0]!;
  expect(() => patched(explorer.replace(place, ""))).toThrow(
    "The Graph Explorer's code changed at " + place,
  );
  expect(() => patched(explorer + place)).toThrow("The Graph Explorer's code changed at " + place);
});

test("the example's page holds its graph, the site's fonts and tokens and no outside reference", () => {
  const page = smuPage();
  expect(readFileSync("docs/" + output, "utf8")).toBe(page);
  const { document } = new Window();
  document.write(page);
  expect(JSON.parse(document.getElementById("data")!.textContent!)).toEqual(graph);
  // The page loads nothing but the site's fonts: no script, style or image of its own address.
  expect(document.querySelectorAll("script[src], link[href], img, iframe")).toHaveLength(0);
  const policy = document
    .querySelector('meta[http-equiv="Content-Security-Policy"]')!
    .getAttribute("content")!;
  for (const rule of ["default-src 'none'", "connect-src 'none'", "font-src 'self'"])
    expect(policy).toContain(rule);
  const styles = document.querySelector("style")!.textContent!;
  // The fonts and the colour tokens are the head of the site's stylesheet, word for word.
  const site = readFileSync("src/style.css", "utf8");
  expect(styles.trimStart()).toStartWith(site.slice(0, site.indexOf("\n* {\n")));
  expect(styles).toContain('url("assets/geist.woff2")');
  expect(styles).toContain(':root[data-theme="dark"]');
  // The explorer's icons keep the notice of their license, and the runtime keeps the notice of what it embeds.
  expect(styles).toContain("Lucide");
  expect(page).toContain("defuss-shadcn NOTICE");
  // Without the script the page states the argument in a sentence.
  expect(document.querySelector("noscript")!.textContent!.replace(/\s+/g, " ")).toContain(
    "Neither bound alone gives equality.",
  );
  // The controls the script binds are in the page.
  for (const id of ["map", "home", "reset", "upper", "lower", "topics", "counts", "verdict", "why"])
    expect(document.getElementById(id)).not.toBeNull();
});

test("Science shows the example in a frame with a numbered caption", () => {
  const { document } = new Window();
  document.body.innerHTML = blocks["smu-graph"]!();
  const frame = document.querySelector("figure.about-smu iframe")!;
  expect(frame.getAttribute("src")).toBe(output);
  // The frame loads when it comes near the window, and it has a name for assistive technology.
  expect(frame.getAttribute("loading")).toBe("lazy");
  expect(frame.getAttribute("title")).toContain("30 ideas and 41 links");
  const caption = document.querySelector("figcaption")!;
  // The user's revised caption; the link that opened the graph on its own stays removed.
  expect(caption.textContent).toBe(
    "Figure 1: Illustration of a Semantic Micro Universe for the rank form of the Birch and Swinnerton-Dyer conjecture (30 nodes, 41 links). Select a node for its source, or a link for the dependency.",
  );
  expect(caption.querySelector("a")).toBeNull();
});
