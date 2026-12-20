// The graph on Science, in the Graph Explorer of defuss-shadcn. The component is a file of its own that the page
// loads when the graph comes near the window (src/about.ts), together with the tree it shows: the snapshot of the
// Lean folder of kyr0/math (docs/assets/lean-tree.json), about 1.2 MB compressed.
// VERIFIED: (scripts/check-browser.ts) the page requests the script, its styles and the tree only after the graph
// has come near, the explorer then shows the folders of the snapshot, and it loads them again after the router has
// set the page anew, with one worker.
import "defuss-shadcn/dist/components/graph-explorer/graph-explorer.js";
import { leanGraph, type GraphData, type LeanTree } from "./lean-graph.ts";

interface Registry {
  df$: {
    shadcn: {
      graphExplorer: {
        load(el: Element, data: GraphData): Promise<boolean>;
        dive(el: Element, id: string): Promise<void>;
        destroy(el: Element): void;
      };
    };
  };
}
const explorer = () => (globalThis as unknown as Registry).df$.shadcn.graphExplorer;
const shown = new Set<HTMLElement>();

// Gives every explorer that names a tree its graph. The buffers of a graph move to the component's worker, so each
// explorer gets a graph built anew; the browser keeps the file. An explorer that left the page gives up its worker.
async function show() {
  for (const el of shown)
    if (!el.isConnected) {
      explorer().destroy(el);
      shown.delete(el);
    }
  for (const el of document.querySelectorAll<HTMLElement>(".graph-explorer[data-tree]")) {
    if (shown.has(el)) continue;
    shown.add(el);
    try {
      const response = await fetch(el.dataset.tree!);
      if (!response.ok) throw new Error("No tree at " + el.dataset.tree);
      const tree: LeanTree = await response.json();
      if (!el.isConnected) continue;
      const { data, open } = leanGraph(tree);
      // The explorer has given the element its role by now, so it can take its name.
      el.setAttribute("aria-label", el.dataset.label!);
      const loaded = await explorer().load(el, data);
      if (loaded && open !== null) await explorer().dive(el, "c" + open);
      el.dataset.shown = String(loaded);
    } catch (error) {
      el.dataset.shown = "false";
      console.error(error);
    }
  }
}

// The user asked for a graph that zooms directly: the wheel zooms it at once, as the explorer does by itself, and a
// click on a folder opens that folder. The explorer only selects a cluster on a click, so a selected cluster other
// than the one in view becomes the view.
document.addEventListener("graph-explorer-select", (event) => {
  const el = event.target as HTMLElement;
  const [id, ...more] = (event as CustomEvent<{ selected: string[] }>).detail.selected;
  if (!el.matches?.(".graph-explorer[data-tree]") || more.length) return;
  if (id?.startsWith("c") && id !== el.dataset.focus) void explorer().dive(el, id);
});

// The About view sets a page anew when the reader returns to it, which leaves a new explorer without its graph.
document.addEventListener("about:page", show);
void show();
