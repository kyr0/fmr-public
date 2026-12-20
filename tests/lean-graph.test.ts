import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { Window } from "happy-dom";
import { blocks, tree, treeSize } from "../scripts/growth.ts";
import { folderTree, output } from "../scripts/lean-tree.ts";
import { leanGraph, LIMIT, types, type Folder, type GraphData } from "../src/lean-graph.ts";

const decoder = new TextDecoder();
const label = (data: GraphData, node: number) =>
  decoder.decode(
    data.nodes.label.bytes.subarray(
      data.nodes.label.offsets[node]!,
      data.nodes.label.offsets[node + 1]!,
    ),
  );
// The path of every file as the graph holds it: the folders above it, without the clusters that only group files.
function paths(data: GraphData) {
  const of = (cluster: number): string[] =>
    cluster < 0
      ? []
      : [
          ...of(data.clusters.parent[cluster]!),
          ...(data.clusters.type[cluster] === 0 ? [data.clusters.label[cluster]!] : []),
        ];
  const folder = data.clusters.label.map((_, i) => of(i).join("/"));
  return Array.from(
    data.nodes.cluster,
    (cluster, node) => folder[cluster] + "/" + label(data, node),
  );
}
// The explorer's rules for a graph of the page's own.
function expectValid(data: GraphData) {
  const { parent, type } = data.clusters;
  const clusters = parent.length;
  expect(data.clusters.label).toHaveLength(clusters);
  expect(type).toHaveLength(clusters);
  expect(parent[0]).toBe(-1);
  const children = new Int32Array(clusters);
  const nodes = new Int32Array(clusters);
  for (let i = 1; i < clusters; i++) {
    // Breadth first: a parent stands before its child, and the parents never decrease.
    expect(parent[i]!).toBeLessThan(i);
    expect(parent[i]!).toBeGreaterThanOrEqual(parent[i - 1]!);
    children[parent[i]!]!++;
  }
  // The nodes are sorted by cluster.
  data.nodes.cluster.forEach((cluster, node) => {
    if (node) expect(cluster).toBeGreaterThanOrEqual(data.nodes.cluster[node - 1]!);
    nodes[cluster]!++;
  });
  for (let i = 0; i < clusters; i++) {
    // A cluster holds clusters or nodes, never both and never none, and at most 1,024 of them.
    expect(children[i]! > 0).toBe(nodes[i] === 0);
    expect(Math.max(children[i]!, nodes[i]!)).toBeLessThanOrEqual(LIMIT);
    expect(type[i]!).toBeLessThan(types.cluster.length);
  }
  const count = data.nodes.cluster.length;
  expect(data.nodes.label.offsets).toHaveLength(count + 1);
  expect(data.nodes.label.offsets[count]).toBe(data.nodes.label.bytes.length);
  // A tree of folders has no links, and no node has an id of the page's own.
  expect(data.edges.start).toEqual(new Int32Array(count + 1));
  expect(data.edges.target).toHaveLength(0);
  expect(data.nodes.ref.offsets).toEqual(new Int32Array(count + 1));
  expect(data.types).toEqual(types);
}

test("the tree of a listing holds the Lean files below one folder, sorted", () => {
  const listing = [
    "lean/OAI/B.lean",
    "lean/OAI/Algebra/Zeta.lean",
    "lean/OAI/Algebra/Kappa₁.lean",
    "lean/OAI.lean",
    "lean/README.md",
    "lean/OAI/Algebra/notes.json",
    "lean/Docs/only.md",
    "preprints/Other.lean",
    "",
  ];
  expect(folderTree(listing, "lean")).toEqual([
    "lean",
    [["OAI", [["Algebra", [], "Kappa₁/Zeta"]], "B"]],
    "OAI",
  ]);
});

test("a folder becomes a level of the graph and a Lean file a leaf", () => {
  const root: Folder = [
    "lean",
    [
      ["OAI", [["Algebra", [], "Kappa₁/Zeta"]], "B"],
      ["Solo", [], "One"],
    ],
    "OAI",
  ];
  const { data, files, folders, open } = leanGraph({
    repository: "a/b",
    commit: "0",
    date: "2026-01-01",
    root,
  });
  expectValid(data);
  expect([files, folders]).toEqual([5, 4]);
  // A folder with subfolders and files of its own gets a cluster beside the subfolders for those files.
  expect(data.clusters.label).toEqual([
    "lean",
    "OAI",
    "Solo",
    "lean/*.lean",
    "Algebra",
    "OAI/*.lean",
  ]);
  expect(Array.from(data.clusters.type)).toEqual([0, 0, 0, 1, 0, 1]);
  expect(paths(data).sort()).toEqual([
    "lean/OAI.lean",
    "lean/OAI/Algebra/Kappa₁.lean",
    "lean/OAI/Algebra/Zeta.lean",
    "lean/OAI/B.lean",
    "lean/Solo/One.lean",
  ]);
  // No folder of the top holds nearly everything, so the view opens at the top.
  expect(open).toBeNull();
  expect(() => leanGraph({ repository: "", commit: "", date: "", root: ["x", [], ""] })).toThrow(
    "Empty folder x",
  );
});

test("a folder with more files than the explorer takes is split into groups", () => {
  const names = Array.from({ length: 2 * LIMIT + 1 }, (_, i) => "F" + String(i).padStart(5, "0"));
  const { data, files, folders, open } = leanGraph({
    repository: "a/b",
    commit: "0",
    date: "2026-01-01",
    root: ["lean", [["Big", [], names.join("/")]], "Top"],
  });
  expectValid(data);
  expect([files, folders]).toEqual([names.length + 1, 2]);
  // Three groups of nearly equal size, each named by its first and last file.
  expect(data.clusters.label).toEqual([
    "lean",
    "Big",
    "lean/*.lean",
    "F00000 to F00682",
    "F00683 to F01365",
    "F01366 to F02048",
  ]);
  expect(paths(data)).toEqual([
    "lean/Top.lean",
    ...names.map((name) => "lean/Big/" + name + ".lean"),
  ]);
  // Nearly every file lies in Big, so the view opens there.
  expect(open).toBe(1);
});

// The user asked for the Lean folder of the public repository kyr0/math: every level of folders one level of the
// graph, every Lean file a leaf.
test("the snapshot of kyr0/math becomes a graph the explorer accepts, with every file in its folder", () => {
  expect(output).toBe("docs/assets/lean-tree.json");
  expect(tree).toEqual(JSON.parse(readFileSync(output, "utf8")));
  expect(tree.repository).toBe("kyr0/math");
  expect(tree.commit).toMatch(/^[0-9a-f]{40}$/);
  expect(tree.date).toMatch(/^\d{4}-\d\d-\d\d$/);
  expect(tree.root[0]).toBe("lean");
  const { data, files, folders, open } = leanGraph(tree);
  expectValid(data);
  expect({ files, folders }).toEqual(treeSize);
  // Every file of the tree stands in the graph once, below the folders of its path.
  const listed: string[] = [];
  const walk = ([name, subfolders, joined]: Folder, above: string) => {
    const path = above + name;
    if (joined) for (const file of joined.split("/")) listed.push(path + "/" + file + ".lean");
    for (const sub of subfolders) walk(sub, path + "/");
  };
  walk(tree.root, "");
  expect(files).toBe(listed.length);
  expect(new Set(listed).size).toBe(listed.length);
  expect(paths(data).sort()).toEqual(listed.sort());
  // The listing's own tree gives the same snapshot, so no folder is lost or doubled on the way.
  expect(folderTree(listed, "lean")).toEqual(tree.root);
  // A folder is counted once, whether it holds files, subfolders or both.
  const above = new Set<string>();
  for (const path of listed)
    for (let end = path.lastIndexOf("/"); end > 0; end = path.lastIndexOf("/", end - 1))
      above.add(path.slice(0, end));
  expect(folders).toBe(above.size);
  // The view opens in the folder that holds nearly all files.
  expect(data.clusters.parent[open!]).toBe(0);
});

test("the graph's frame names its tree, its source and its size", () => {
  const { document } = new Window();
  document.body.innerHTML = blocks["lean-graph"]!();
  const explorer = document.querySelector(".about-graph .graph-explorer")!;
  // The explorer waits for the page's graph and names the file it comes from, which the site publishes.
  expect(explorer.getAttribute("data-source")).toBe("external");
  expect(explorer.getAttribute("data-tree")).toBe("assets/lean-tree.json");
  expect(existsSync("docs/" + explorer.getAttribute("data-tree"))).toBe(true);
  const size = `${treeSize.files.toLocaleString("en-US")} Lean files in ${treeSize.folders.toLocaleString("en-US")} folders`;
  // The name is set as the label once the script has made the element a region (scripts/check-browser.ts).
  expect(explorer.getAttribute("data-label")).toBe("The Lean folder of kyr0/math: " + size);
  expect(explorer.hasAttribute("aria-label")).toBe(false);
  // The search and the two buttons above the graph are bound to it. The user had the path removed.
  const bound = Array.from(
    document.querySelectorAll(`[data-graph-explorer-for="${explorer.id}"]`),
    (e) =>
      e.getAttribute("data-graph-explorer-outlet") ?? e.getAttribute("data-graph-explorer-action"),
  );
  expect(bound).toEqual(["search", "up", "fit"]);
  const caption = document.querySelector("figcaption")!;
  expect(caption.textContent).toStartWith("Figure 2: Illustration of a growing proof repository: ");
  // The user asked for a graph that zooms directly, and the caption says how.
  expect(caption.textContent).toEndWith("Scroll or click a folder to zoom.");
  // The user asked the caption to say in bold that the files are OpenAI's collection and not FMR, and that FMR
  // builds on the collection and extends it; the revised wording keeps both.
  expect(caption.querySelector("strong")!.textContent).toBe(
    "The view shows OpenAI's base repository, not FMR's additions.",
  );
  expect(caption.textContent).toContain("FMR builds on and extends this collection.");
  // It also says where the snapshot was taken and at which commit.
  expect(caption.textContent).toContain(
    "the public Lean 4 base repository openai/math, forked at kyr0/math commit 25d68c0 (19 December 2026), with " +
      size.replace(" in ", " across "),
  );
  expect(Array.from(caption.querySelectorAll("a"), (a) => a.getAttribute("href"))).toEqual([
    "https://github.com/openai/math",
    "https://github.com/kyr0/math",
    `https://github.com/kyr0/math/tree/${tree.commit}/lean`,
  ]);
});
