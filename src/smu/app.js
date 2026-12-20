// The example of a Semantic Micro Universe on Science: 30 ideas and 41 links around the rank form of the Birch and
// Swinnerton-Dyer conjecture, drawn with the Graph Explorer of defuss-shadcn. It came as a page of its own from the
// FMR agent (Cognitevo SMU 30); the user asked for it in the site's design. The page is a document of its own
// (docs/smu-rank.html, built by scripts/smu.ts) that Science shows in a frame, because it needs a changed copy of the
// explorer that the graph of the Lean repository on the same page must not get.
// VERIFIED: (scripts/check-browser.ts) the frame shows the 30 nodes and 41 links, a node and a link open their
// details, the two switches change the verdict, and the frame follows the site's theme and sets its own height.
const root = document.documentElement;
if (window !== window.parent) {
  root.classList.add("embedded");
  try {
    const host = parent.document.documentElement;
    const sync = () => (root.dataset.theme = host.dataset.theme === "dark" ? "dark" : "light");
    sync();
    new MutationObserver(sync).observe(host, { attributes: true, attributeFilter: ["data-theme"] });
    const frame = window.frameElement;
    if (frame)
      new ResizeObserver(() => {
        frame.style.height = Math.ceil(document.body.getBoundingClientRect().height + 2) + "px";
      }).observe(document.body);
  } catch {
    /* Independent origin. Use the default theme and a scrollable frame. */
  }
} else {
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  const sync = () => (root.dataset.theme = scheme.matches ? "dark" : "light");
  sync();
  scheme.addEventListener("change", sync);
}
const $ = (selector) => document.querySelector(selector);
const map = $("#map");
const ge = window.df$.shadcn.graphExplorer;
const graph = JSON.parse($("#data").textContent);
const { nodes, edges, related } = graph;
const byId = new Map(nodes.map((n) => [n.id, n]));
const source = (path) => graph.repository + "/blob/" + graph.revision + "/lean/" + path;
const link = (path, label) =>
  ge.html`<a href="${source(path)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const position = (key) => nodes.findIndex((n) => n.id === key);
const nodeId = (key) => "n" + position(key);
const edgeId = (e) => nodeId(e.from) + ">" + nodeId(e.to);
const edgesById = new Map(edges.map((e) => [edgeId(e), e]));

const anchors = ["curve", "function", "join", "identity", "catalogue"];
const groupNames = graph.groups;
let tileWidth = 82;
function projection() {
  const span = Math.min(196, Math.floor(map.clientWidth * 0.31));
  tileWidth = Math.min(137, span - 13);
  const x = nodes.map((_, i) => (2 * span * ((i % 3) - 1)) / map.clientHeight);
  const y = nodes.map((_, i) => (Math.floor(i / 3) - 4.5) / 5);
  const relations = [...new Set(edges.map((e) => e.relation))];
  const target = [],
    type = [],
    start = [0];
  for (const node of nodes) {
    for (const edge of edges.filter((e) => e.from === node.id)) {
      target.push(nodes.findIndex((n) => n.id === edge.to));
      type.push(relations.indexOf(edge.relation));
    }
    start.push(target.length);
  }
  return {
    coords: { x, y },
    clusters: { parent: Int32Array.of(-1), type: Uint8Array.of(0), label: ["Rank argument"] },
    nodes: {
      cluster: new Int32Array(nodes.length),
      type: Uint8Array.from(nodes, (n) => n.group),
      label: nodes.map((n) => n.label),
      ref: nodes.map((n) => n.id),
    },
    edges: {
      start: Int32Array.from(start),
      target: Int32Array.from(target),
      type: Uint8Array.from(type),
    },
    types: { cluster: ["Example"], node: groupNames, edge: relations },
  };
}
map.addEventListener("graph-explorer-error", (e) => console.error(e.detail));
ge.register(map, {
  name: "bounds",
  kind: "node",
  match: () => 10,
  sizes: () => ({ chip: [tileWidth, 32], card: [tileWidth, 32] }),
  render(n, c) {
    const row = byId.get(n.ref);
    const label =
      tileWidth > 120 &&
      row.label.length <= 15 &&
      !["upper", "lower", "join", "identity"].includes(row.id)
        ? row.label
        : row.short;
    return c.html`<span class="tile" data-group="${row.group}" data-key="${row.id}" title="${row.label} · ${row.formula}">${label}</span>`;
  },
});
ge.register(map, {
  name: "no-counts",
  kind: "node",
  layer: "relations",
  match: () => 10,
  sizes: {},
  render: (_, c) => c.html``,
});
function neighbors(row, c) {
  return edges
    .filter((e) => e.from === row.id || e.to === row.id)
    .map((e) => {
      const incoming = e.to === row.id;
      const other = byId.get(incoming ? e.from : e.to);
      return c.html`<button class="neighbor" data-rel="${edgeId(e)}">${incoming ? "←" : "→"} ${other.label}</button>`;
    });
}
ge.register(map, {
  name: "statement",
  kind: "detail",
  match: () => 10,
  page: () => false,
  title: (n) => n.label,
  render(n, c) {
    const row = byId.get(n.ref);
    return c.html`<div class="read"><div class="type" data-group="${row.group}">${row.kind}</div><h2>${row.label}</h2><div class="formula">${row.formula}</div><strong>${row.summary}</strong><p>${row.detail}</p>${link(row.file, row.symbol)}<div class="tag connected">Connections</div>${neighbors(row, c)}</div>`;
  },
});
ge.register(map, {
  name: "dependency",
  kind: "edge",
  rules: [{ when: [], priority: 50, style: { tone: "link", width: 1, arrow: "none" } }],
  detail: {
    match: () => 10,
    page: () => false,
    title: () => "Relation",
    render(item, c) {
      const e = edgesById.get(item.id);
      const a = byId.get(e.from),
        b = byId.get(e.to);
      return c.html`<div class="read"><div class="type">${e.relation}</div><h2>${a.label} → ${b.label}</h2><p>${e.detail}</p><div class="tag connected">Explore both ends</div><button class="neighbor" data-jump="${e.from}">${a.label}</button><button class="neighbor" data-jump="${e.to}">${b.label}</button></div>`;
    },
  },
});
function go(key) {
  ge.select(map, [nodeId(key)]);
  ge.fit(map);
}
$(".inspector").addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (button?.dataset.rel) ge.selectEdge(map, button.dataset.rel);
  if (button?.dataset.jump) go(button.dataset.jump);
});
const legend = $("#topics");
groupNames.forEach((name, i) => {
  const b = document.createElement("button");
  b.dataset.group = i;
  b.textContent = name;
  b.onclick = () => go(anchors[i]);
  legend.append(b);
});
function current() {
  const selected = map.dataset.selected?.split(" ")[0];
  const edge = map.dataset.selectedEdge;
  const row = nodes[Number(selected?.slice(1))];
  for (const el of map.querySelectorAll(".graph-explorer-edge-hit")) {
    const id = el.dataset.graphExplorerEdge;
    const line = el.nextElementSibling;
    line.classList.toggle("near", edge ? id === edge : id.split(">").includes(selected));
    const [a, b] = id.split(">").map((k) => Number(k.slice(1)));
    line.classList.toggle("far", Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) > 1);
  }
  $(".trail").textContent = edge ? "›  Relation" : row ? "›  " + row.label : "";
  for (const button of legend.children)
    button.setAttribute("aria-pressed", String(+button.dataset.group === row?.group));
}
map.addEventListener("graph-explorer-select", () => {
  $(".inspector").scrollTop = 0;
  requestAnimationFrame(current);
});
map.addEventListener("graph-explorer-view", current);
function evaluate() {
  const upper = $("#upper").checked,
    lower = $("#lower").checked;
  const [title, why] =
    upper && lower
      ? ["Equality follows", "Each number is at most the other. The only possibility is r = a."]
      : upper
        ? ["Only r ≤ a follows", "For example, r = 2 and a = 3 satisfy the upper bound but differ."]
        : lower
          ? [
              "Only a ≤ r follows",
              "For example, r = 3 and a = 2 satisfy the lower bound but differ.",
            ]
          : [
              "No comparison follows",
              "With both bounds removed, r may be smaller than, equal to or greater than a.",
            ];
  $("#verdict").textContent = title;
  $("#why").textContent = why;
  map.classList.toggle("no-upper", !upper);
  map.classList.toggle("no-lower", !lower);
  $(".result").classList.toggle("open", !upper || !lower);
}
for (const el of document.querySelectorAll("input[type=checkbox]")) el.onchange = evaluate;
evaluate();
$("#home").onclick = () => go("join");
async function loadGraph(reset = false) {
  const selection = reset ? null : map.dataset.selected;
  const edge = reset ? null : map.dataset.selectedEdge;
  if (await ge.load(map, projection())) {
    if (edge) ge.selectEdge(map, edge);
    else ge.select(map, [selection || nodeId("join")]);
    requestAnimationFrame(current);
  }
}
async function reset() {
  $("#upper").checked = $("#lower").checked = true;
  evaluate();
  await loadGraph(true);
}
$("#reset").onclick = reset;
$("#references").innerHTML =
  ge.html`<b>Public sources</b> &nbsp; ${link("OAI/NumberTheory/BSD/Assembly.lean", "kyr0/math")} · ${link(related.catalogue, "catalogue")} · ${link(related.file, "declaration")} · ${link(related.challenge, "challenge")} · ${link(related.configuration, "configuration")}. All links use the same revision. This demo does not run Lean.`.html;
$("#counts").textContent = nodes.length + " nodes · " + edges.length + " links";
await reset();
let size = map.clientWidth,
  timer;
new ResizeObserver(() => {
  if (!map.clientWidth || size === map.clientWidth) return;
  size = map.clientWidth;
  clearTimeout(timer);
  timer = setTimeout(() => loadGraph(), 100);
}).observe(map);
