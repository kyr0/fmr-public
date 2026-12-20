// The Lean folder of the public repository kyr0/math as a graph for the Graph Explorer of defuss-shadcn. The user
// asked for it as the demonstration on Science: every level of folders is one level of the graph, and every Lean file
// is a leaf. The snapshot (docs/assets/lean-tree.json, written by scripts/lean-tree.ts) holds the tree; this module
// turns it into the arrays the explorer loads, in the browser and in the tests.
// VERIFIED: (tests/lean-graph.test.ts) the graph holds every Lean file of the snapshot exactly once under the folders
// of its path, and it keeps the explorer's rules: clusters in breadth-first order, a cluster holds either clusters or
// files, and at most 1,024 of them.

// A folder: its name, its subfolders and the names of its Lean files without ".lean", joined by "/".
export type Folder = [name: string, folders: Folder[], files: string];
export interface LeanTree {
  repository: string;
  commit: string;
  // The day of that commit, as YYYY-MM-DD.
  date: string;
  root: Folder;
}

// A list of strings as UTF-8: string i is bytes[offsets[i]] up to offsets[i + 1].
export interface Packed {
  offsets: Int32Array;
  bytes: Uint8Array;
}
// What the explorer's load() takes: the hierarchy of clusters, the nodes sorted by cluster with their names packed
// as UTF-8, and the links as a compressed sparse row. A tree of folders has no links.
export interface GraphData {
  clusters: { parent: Int32Array; type: Uint8Array; label: string[] };
  nodes: {
    cluster: Int32Array;
    type: Uint8Array;
    label: Packed;
    // The page's own id of a node. The explorer asks for one per node; the tree has none, so each is empty.
    ref: Packed;
  };
  edges: { start: Int32Array; target: Int32Array; type: Uint8Array };
  types: { cluster: string[]; node: string[]; edge: string[] };
}

// The explorer refuses a cluster with more children.
export const LIMIT = 1024;
export const types = { cluster: ["Folder", "Lean files"], node: ["Lean file"], edge: ["contains"] };
const [FOLDER, FILES] = [0, 1];

interface Cluster {
  label: string;
  type: number;
  children: Cluster[];
  files: string[];
}

// The files of a folder that holds more than the explorer takes, in groups of equal size named by their first and
// last file.
function groups(files: string[]): Cluster[] {
  const count = Math.ceil(files.length / LIMIT);
  const size = Math.ceil(files.length / count);
  return Array.from({ length: count }, (_, i) => {
    const part = files.slice(i * size, (i + 1) * size);
    return { label: `${part[0]} to ${part.at(-1)}`, type: FILES, children: [], files: part };
  });
}

// A cluster holds clusters or nodes, never both. A folder with subfolders and files of its own therefore gets one
// more cluster beside its subfolders, named after the folder, that holds those files.
function cluster([name, folders, joined]: Folder): Cluster {
  const files = joined ? joined.split("/") : [];
  if (!folders.length && !files.length) throw new Error("Empty folder " + name);
  if (!folders.length && files.length <= LIMIT)
    return { label: name, type: FOLDER, children: [], files };
  const own =
    files.length > LIMIT
      ? groups(files)
      : files.length
        ? [{ label: name + "/*.lean", type: FILES, children: [], files }]
        : [];
  const children = [...folders.map(cluster), ...own];
  if (children.length > LIMIT) throw new Error("More than " + LIMIT + " parts in folder " + name);
  return { label: name, type: FOLDER, children, files: [] };
}

export function leanGraph(tree: LeanTree) {
  // Breadth first: a cluster's children stand side by side, and the index of the parent never decreases.
  const order = [cluster(tree.root)];
  const parent = [-1];
  for (let i = 0; i < order.length; i++)
    for (const child of order[i]!.children) {
      order.push(child);
      parent.push(i);
    }
  const total = order.reduce((sum, c) => sum + c.files.length, 0);
  // The files below each cluster: a child comes after its parent, so one pass from the end adds them up.
  const below = order.map((c) => c.files.length);
  for (let i = order.length - 1; i > 0; i--) below[parent[i]!]! += below[i]!;
  // A top level with nearly everything in one folder shows little, so the view opens inside that folder.
  const largest = order.findIndex((_, i) => parent[i] === 0 && below[i]! > 0.9 * total);
  const of = new Int32Array(total);
  const offsets = new Int32Array(total + 1);
  const encoder = new TextEncoder();
  const names: Uint8Array[] = [];
  let node = 0;
  order.forEach((c, index) => {
    for (const file of c.files) {
      const name = encoder.encode(file + ".lean");
      names.push(name);
      of[node] = index;
      offsets[node + 1] = offsets[node]! + name.length;
      node++;
    }
  });
  const bytes = new Uint8Array(offsets[total]!);
  names.forEach((name, i) => bytes.set(name, offsets[i]!));
  const data: GraphData = {
    clusters: {
      parent: Int32Array.from(parent),
      type: Uint8Array.from(order, (c) => c.type),
      label: order.map((c) => c.label),
    },
    nodes: {
      cluster: of,
      type: new Uint8Array(total),
      label: { offsets, bytes },
      ref: { offsets: new Int32Array(total + 1), bytes: new Uint8Array(0) },
    },
    edges: {
      start: new Int32Array(total + 1),
      target: new Int32Array(0),
      type: new Uint8Array(0),
    },
    types,
  };
  return {
    data,
    files: total,
    folders: order.filter((c) => c.type === FOLDER).length,
    // The index of the cluster the view opens in, or null for the top.
    open: largest < 0 ? null : largest,
  };
}
