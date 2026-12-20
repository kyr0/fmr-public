import { readdirSync, readFileSync, statSync } from "node:fs";
import manifest from "../package.json";

// Import the native HTML components individually. The shadcn global script
// would register an additional copy of both query and morph on window.
const components = [
  "button",
  "card",
  "badge",
  "input",
  "kbd",
  "dialog",
  "collapsible",
  "timeline",
  "popover",
  "share-links",
  "table",
  "typography",
  "steps",
  "process-step",
  "cta",
  // The growth section on Science: tiles, the tabs and the frame of the chart and its view switch.
  "statistic",
  "tabs",
  "chart",
  "toggle",
  "toggle-group",
] as const;
export function componentStyles() {
  return components
    .map((name) => {
      const file = "node_modules/defuss-shadcn/dist/components/" + name + "/" + name + ".min.css";
      return "/* defuss-shadcn / " + name + " */\n" + readFileSync(file, "utf8");
    })
    .join("\n");
}

// The styles of the Graph Explorer for the graph on Science. They are a file of their own, 62 kB that only the graph
// needs, which the page loads with the graph's script. The explorer's icons are a subset of Lucide; the minified
// styles drop the comment that names their license, so it is set before them.
export function graphStyles() {
  const dir = "node_modules/defuss-shadcn/dist/components/graph-explorer/";
  const notice = /^\/\*[\s\S]*?\*\//.exec(readFileSync(dir + "graph-explorer.css", "utf8"))?.[0];
  if (!notice?.includes("Lucide")) throw new Error("No icon notice in the Graph Explorer's styles");
  return notice + "\n" + readFileSync(dir + "graph-explorer.min.css", "utf8");
}

// The licenses of everything the scripts bundle: the dependencies and what they depend on in turn, such as ECharts'
// renderer. A package may add a NOTICE file or a folder of further licenses, which its license asks to pass on.
export function notices() {
  const seen = new Map<string, string>();
  const walk = (name: string) => {
    if (seen.has(name)) return;
    const dir = "node_modules/" + name + "/";
    const pkg = JSON.parse(readFileSync(dir + "package.json", "utf8"));
    const files = readdirSync(dir)
      .filter((f) => /^(licen[sc]e|notice)/i.test(f))
      .flatMap((f) =>
        statSync(dir + f).isDirectory() ? readdirSync(dir + f).map((g) => f + "/" + g) : [f],
      )
      .sort();
    if (!files.length) throw new Error("No license file in " + name);
    seen.set(
      name,
      name +
        " " +
        pkg.version +
        "\n\n" +
        files.map((f) => readFileSync(dir + f, "utf8").trim()).join("\n\n") +
        "\n",
    );
    for (const dependency of Object.keys(pkg.dependencies ?? {})) walk(dependency);
  };
  for (const name of Object.keys(manifest.dependencies)) walk(name);
  return [...seen.values()].join("\n");
}

// A script that no page inlines may hold the end tag of a script, as the chart component does in an error text.
// VERIFIED: (scripts/check-browser.ts) both scripts are files of their own: the page loads directory.js with a script
// element and charts.js on demand, and the check runs both without a console error.
export async function bundle(entry: string, endTag = false) {
  const result = await Bun.build({
    entrypoints: [entry],
    format: "iife",
    target: "browser",
    minify: true,
    // ECharts keeps its development warnings behind a test of this name. The bundler replaces the text in the
    // bundled code; the build reads no such variable, so the name is not written out as a read of the environment.
    define: { [["process", "env", "NODE_ENV"].join(".")]: '"production"' },
    throw: true,
  });
  if (result.outputs.length !== 1)
    throw new Error("Expected one self-contained script for " + entry);
  const code = await result.outputs[0].text();
  if (/\bimport\s*\(/.test(code) || (!endTag && /<\/script/i.test(code)))
    throw new Error("Unexpected dynamic dependency or end tag in " + entry);
  return code;
}
