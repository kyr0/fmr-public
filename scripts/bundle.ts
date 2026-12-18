import { readFileSync } from "node:fs";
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
] as const;
// The paper component also lays out .paper, the class of the directory's cards, so only one block of it is taken: the
// rule for its table of contents, cut out of the readable source by matching braces.
function componentBlock(name: string, selector: string) {
  const css = readFileSync(
    `node_modules/defuss-shadcn/dist/components/${name}/${name}.css`,
    "utf8",
  );
  const start = css.indexOf("\n  " + selector + " {");
  if (start < 0) throw new Error(`No ${selector} in the ${name} component`);
  let depth = 0,
    end = css.indexOf("{", start);
  for (; end < css.length; end++)
    if (css[end] === "{") depth++;
    else if (css[end] === "}" && --depth === 0) break;
  return `/* defuss-shadcn / ${name}: ${selector} */\n@layer components {${css.slice(start, end + 1)}\n}`;
}
export function componentStyles() {
  return components
    .map((name) => {
      const file = "node_modules/defuss-shadcn/dist/components/" + name + "/" + name + ".min.css";
      return "/* defuss-shadcn / " + name + " */\n" + readFileSync(file, "utf8");
    })
    .concat(componentBlock("paper", ".paper-toc"))
    .join("\n");
}

export function notices() {
  return Object.entries(manifest.dependencies)
    .map(
      ([name, version]) =>
        name +
        " " +
        version +
        "\n\n" +
        readFileSync("node_modules/" + name + "/LICENSE", "utf8").trim() +
        "\n",
    )
    .join("\n");
}

export async function bundle(entry: string) {
  const result = await Bun.build({
    entrypoints: [entry],
    format: "iife",
    target: "browser",
    minify: true,
    throw: true,
  });
  if (result.outputs.length !== 1)
    throw new Error("Expected one self-contained script for " + entry);
  const code = await result.outputs[0].text();
  if (/\bimport\s*\(|<\/script/i.test(code))
    throw new Error("Unexpected dynamic dependency or end tag in " + entry);
  return code;
}
