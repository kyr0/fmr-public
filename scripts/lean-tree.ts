// Writes the snapshot of the Lean folder of the public repository kyr0/math that the graph on Science shows:
//   bun scripts/lean-tree.ts <path of a clone of kyr0/math>
// The clone needs no file contents (git clone --filter=blob:none --no-checkout). The build does not run this: it
// would need the network, and the site states the commit the snapshot was taken at.
// VERIFIED: (tests/lean-graph.test.ts) the tree holds a path's folders in order and its file without the ending, and
// leaves out every file that is no Lean file.
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import type { Folder, LeanTree } from "../src/lean-graph.ts";

export const output = "docs/assets/lean-tree.json";
const repository = "kyr0/math";
const folder = "lean";

interface Entry {
  folders: Map<string, Entry>;
  files: string[];
}
const sorted = <T>(items: Iterable<T>, key: (item: T) => string) =>
  [...items].sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));

// The tree of the Lean files among the paths of one top folder. A folder without a Lean file below it does not appear.
export function folderTree(paths: string[], top: string): Folder {
  const root: Entry = { folders: new Map(), files: [] };
  for (const path of paths) {
    const parts = path.split("/");
    if (parts[0] !== top || !path.endsWith(".lean")) continue;
    let entry = root;
    for (const name of parts.slice(1, -1)) {
      if (!entry.folders.has(name)) entry.folders.set(name, { folders: new Map(), files: [] });
      entry = entry.folders.get(name)!;
    }
    entry.files.push(parts.at(-1)!.slice(0, -".lean".length));
  }
  const encode = (name: string, entry: Entry): Folder => [
    name,
    sorted(entry.folders, ([key]) => key).map(([key, child]) => encode(key, child)),
    sorted(entry.files, (file) => file).join("/"),
  ];
  return encode(top, root);
}

function git(clone: string, ...args: string[]) {
  const run = spawnSync("git", ["-C", clone, "-c", "core.quotepath=false", ...args], {
    encoding: "utf8",
    maxBuffer: 1 << 28,
  });
  if (run.status !== 0) throw new Error("git " + args.join(" ") + " failed: " + run.stderr);
  return run.stdout;
}

if (import.meta.main) {
  const clone = process.argv[2];
  if (!clone)
    throw new Error("Usage: bun scripts/lean-tree.ts <path of a clone of " + repository + ">");
  const paths = git(clone, "ls-tree", "-r", "--name-only", "HEAD", "--", folder).split("\n");
  const tree: LeanTree = {
    repository,
    commit: git(clone, "rev-parse", "HEAD").trim(),
    date: git(clone, "log", "-1", "--format=%cs").trim(),
    root: folderTree(paths, folder),
  };
  writeFileSync(output, JSON.stringify(tree) + "\n");
  console.log(`Wrote ${output} at ${tree.commit.slice(0, 7)} of ${tree.date}`);
}
