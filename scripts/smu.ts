// Builds the example of a Semantic Micro Universe as a page of its own (docs/smu-rank.html) that Science shows in a
// frame. The example came from the FMR agent with its own build; this is that build with the site's fonts and
// colour tokens in place of the ones it brought, and with the installed defuss-shadcn in place of a copied one.
// The example lays its 30 nodes out in three columns and routes long links between them, which the Graph Explorer
// does not offer, so the build changes seven places of the explorer's code. The graph of the Lean repository on the
// same page needs the explorer unchanged, and a page takes only one explorer, so the example is a document of its
// own.
// VERIFIED: (tests/smu.test.ts) each of the seven places occurs exactly once in the installed explorer, so an
// update that moves one stops the build, and the page holds the graph's data and no reference to another host
// besides the links to its sources. (scripts/check-browser.ts) the page works inside Science and on its own.
import { readFileSync } from "node:fs";
import { graphStyles } from "./bundle.ts";

const read = (path: string) => readFileSync(path, "utf8");
const components = "node_modules/defuss-shadcn/dist/components/";
export const output = "smu-rank.html";

export interface SmuGraph {
  title: string;
  repository: string;
  revision: string;
  groups: string[];
  nodes: {
    id: string;
    short: string;
    label: string;
    formula: string;
    summary: string;
    detail: string;
    file: string;
    symbol: string;
    kind: string;
    group: number;
  }[];
  edges: { from: string; to: string; relation: string; detail: string }[];
  related: Record<string, string>;
}
export const graph: SmuGraph = JSON.parse(read("src/smu/graph.json"));

// The places of the explorer's minified code that the example changes, as they came with it: the layout's
// coordinates travel with the graph, every link is drawn with a place to click, the view fits the frame's height,
// a selected node keeps the whole graph in view, and long links take the routes of src/smu/layout.js.
const layout = "e.x=Float32Array.from(r),e.y=Float32Array.from(i),ze(e)";
export const edits: [string, string][] = [
  ["Mt(!1),Et(),H=!0,ce=", "Mt(!1),Et(),self.coords=e.coords,H=!0,ce="],
  [layout, "r.set(self.coords.x),i.set(self.coords.y)," + layout],
  ["n=this.promotedEdges()", "n=new Set(e.edges.keys())"],
  ["this.vmin/2/1.04", "this.h/2"],
  ["s=this.fitZ()/3", "s=this.fitZ()"],
  [
    "focusNode(e,t=!0){let n=this.view.children[e],",
    "focusNode(e,t=!0){if(this.view.children.length===30)return this.fit(t);let n=this.view.children[e],",
  ],
  [
    "v=this.edgePaths.get(o);v||",
    "v=this.edgePaths.get(o);_=route(n.a,n.b,l,u,d,p,t,_,e.children[2].x*t);v||",
  ],
];
// A replacement is given as a function throughout: minified code holds "$&" and the like, which a replacement
// text would expand.
export function patched(explorer: string) {
  for (const [from, to] of edits) {
    if (explorer.split(from).length !== 2)
      throw new Error("The Graph Explorer's code changed at " + from);
    explorer = explorer.replace(from, () => to);
  }
  return explorer;
}

// A script set into the page must not end its element, and its source map is no part of the site.
function script(path: string) {
  const source = read(path);
  if (/<\/script/i.test(source)) throw new Error("A script end tag in " + path);
  return source.replace(/^\/\/# sourceMappingURL=.*$/m, "");
}

export function smuPage() {
  const ids = new Set(graph.nodes.map((node) => node.id));
  // The layout and the routes are made for these 30 nodes in this order.
  if (graph.nodes.length !== 30 || ids.size !== 30)
    throw new Error("The example needs 30 distinct nodes");
  for (const edge of graph.edges)
    if (!ids.has(edge.from) || !ids.has(edge.to))
      throw new Error("A link names an unknown node: " + edge.from + " to " + edge.to);
  // The fonts and the tokens of the site: everything of its stylesheet before the first rule.
  const site = read("src/style.css");
  const tokens = site.slice(0, site.indexOf("\n* {\n"));
  if (!tokens.includes("@font-face") || !tokens.trimEnd().endsWith("}"))
    throw new Error("The site's stylesheet no longer starts with its fonts and tokens");
  if (!tokens.includes(':root[data-theme="dark"]'))
    throw new Error("The site's stylesheet no longer starts with its fonts and tokens");
  const styles = [
    tokens,
    ...["input", "button", "badge", "card", "kbd", "breadcrumb"].map((name) =>
      read(components + name + "/" + name + ".min.css"),
    ),
    graphStyles(),
    read("src/smu/style.css"),
  ].join("\n");
  if (/<\/style/i.test(styles)) throw new Error("A style end tag in the example's styles");
  const notice =
    "/*\n" +
    read("node_modules/defuss-shadcn/LICENSE") +
    "\n" +
    read(components + "NOTICE.txt") +
    "\n*/\n";
  const parts: [string, string][] = [
    ["DATA_JSON", JSON.stringify(graph).replaceAll("<", "\\u003c")],
    ["/*STYLE*/", styles],
    ["/*CORE*/", notice + script(components + "core.min.js")],
    [
      "/*EXPLORER*/",
      script("src/smu/layout.js") +
        "\n" +
        patched(script(components + "graph-explorer/graph-explorer.min.js")),
    ],
    ["/*APP*/", script("src/smu/app.js")],
  ];
  let page = read("src/smu/page.html");
  for (const [mark, value] of parts) {
    if (page.split(mark).length !== 2) throw new Error("The example's page needs one " + mark);
    page = page.replace(mark, () => value);
  }
  return page;
}
