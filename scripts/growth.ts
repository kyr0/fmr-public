// The blocks of Science that the build fills with data: one tile per part of FMR, the chart of a metric by release,
// the quality metric, the counts of FMR's graph of principles and the two graphs with their numbered captions. The
// user asked for the numbers of the growth report in the components of defuss-shadcn: Statistic, Tabs, Chart and
// Toggle Group. A table of the same metrics stood below the chart; the user had it removed.
// VERIFIED: (tests/growth.test.ts) the tiles state the counts of the last release and the change since the first as
// text, so they can be read without the script, and the first chart is written into the page as the component's
// option. The chart adds the releases in between.
import { readFileSync } from "node:fs";
import data from "../src/growth.json";
import { leanGraph, type LeanTree } from "../src/lean-graph.ts";
import { output as treeFile } from "./lean-tree.ts";
import { graph as smuGraph, output as smuFile } from "./smu.ts";
import {
  chartLabel,
  chartOption,
  count,
  metric,
  rangeChange,
  shown,
  type Growth,
} from "../src/growth.ts";
import { esc } from "./markup.ts";

export const growth: Growth = data;
const [first, last] = [growth.editions[0]!, growth.editions.at(-1)!];
const latest = (key: string) => count(metric(growth, key).values.at(-1)!);

// The parts of FMR, each with its leading count and a line that places the other counts of the part. The lines
// follow the user's revision of the page: short, and each stands on its own below the count.
export const parts = [
  {
    name: "Operations",
    key: "commands",
    text: () =>
      `CLI cognitive tasks in ${latest("groups")} groups, exposed via ${latest("project_targets")} Make targets.`,
  },
  {
    name: "Lean",
    key: "goals",
    text: () =>
      `Checked goals across ${latest("contracts")} formal contracts (${latest("lean.lines")} lines). ${latest("linked.commands")} of ${latest("commands")} operations sit in groups with Lean evidence.`,
  },
  {
    name: "Z3",
    key: "z3py.files",
    text: () => `Python Z3 solver scripts (${latest("z3py.lines")} lines).`,
  },
  {
    name: "Tests",
    key: "declared_tests",
    text: () =>
      // The release evidence reports the passes; "all" only when it reports every declared test.
      `Declared core tests across ${latest("test_files")} files; ${latest("reported") === latest("declared_tests") ? "all " : ""}${latest("reported")} passing.`,
  },
];

interface Tile {
  name: string;
  value: string;
  text: string;
  // The line below the text: a change with its sign, coloured as a trend, and the words after it.
  trend?: string | null;
  note?: string;
}
const tile = (t: Tile) => `<li class="statistic">
    <p class="statistic-title">${esc(t.name)}</p>
    <p class="statistic-value">${t.value}</p>
    <p class="about-part-text">${esc(t.text)}</p>${
      t.note
        ? `\n    <p class="statistic-description">${t.trend ? `<span class="statistic-trend" data-trend="up">${t.trend}</span> ` : ""}${esc(t.note)}</p>`
        : ""
    }
  </li>`;
const list = (kind: string, label: string, tiles: Tile[]) =>
  `<ul class="about-tiles ${kind}" aria-label="${esc(label)}">\n  ${tiles.map(tile).join("\n  ")}\n</ul>`;

function tiles() {
  return list(
    "about-parts",
    `The parts of FMR ${last}`,
    parts.map((part) => {
      const row = metric(growth, part.key);
      return {
        name: part.name,
        value: count(row.values.at(-1)!),
        text: part.text(),
        trend: count(rangeChange(row), true),
        note: `since FMR ${first}`,
      };
    }),
  );
}

// The quality metric of FMR: how much checked knowledge the releases added, and whether the proofs came to depend on
// further axioms. The user asked for it with only the most interesting counts, so three of the report's Lean metrics
// stand here, each with its change over the range as a share of the first release.
export const quality = [
  { name: "Checked goals", key: "goals", text: "Goals verified by the Lean proof checker." },
  { name: "Axiom-free goals", key: "axiom_free", text: "Goals proven without axioms." },
  { name: "Axioms", key: "axiom_count", text: "Base axioms used by the remaining proofs." },
];
// "+15.4%" for a count that grew by that share of its first value, and null for one that did not move.
export function share(key: string) {
  const row = metric(growth, key);
  const change = rangeChange(row)!;
  return change
    ? (change > 0 ? "+" : "") + ((change / row.values[0]!) * 100).toFixed(1) + "%"
    : null;
}
function qualityTiles() {
  return list(
    "about-facts",
    `The quality metric of FMR ${last}`,
    quality.map((q) => {
      const trend = share(q.key);
      return {
        name: q.name,
        value: latest(q.key),
        text: q.text,
        trend,
        note: `${trend ? "since" : "Unchanged since"} FMR ${first}`,
      };
    }),
  );
}

// The Semantic Micro Universe of FMR 0.5.67, from the principles report of that release: the Lean statements it
// indexes and the reasoning principles selected from them, by kind of evidence, and the relationships between
// principles. The report is no part of the growth data, so its counts stand here.
export const universe = {
  sources: [
    { name: "pinned contracts", statements: 1237, principles: 468 },
    { name: "historical modules", statements: 1231, principles: 214 },
    { name: "standalone studies", statements: 692, principles: 185 },
  ],
  relations: 893,
};
const sum = (pick: (source: (typeof universe.sources)[number]) => number) =>
  universe.sources.reduce((total, source) => total + pick(source), 0);
function universeTiles() {
  const from = universe.sources.map((source) => source.name);
  return list("about-facts", `The Semantic Micro Universe of FMR ${last}`, [
    {
      name: "Statements",
      value: count(sum((source) => source.statements)),
      text: `Indexed from ${from.slice(0, -1).join(", ")} and ${from.at(-1)}.`,
    },
    {
      name: "Principles",
      value: count(sum((source) => source.principles)),
      text: "Reasoning principles selected from those statements.",
    },
    {
      name: "Relationships",
      value: count(universe.relations),
      text: "Semantic links connecting the principles.",
    },
  ]);
}

export const metrics = shown(growth);
// The chart opens with the first of them.
export const opening = metrics[0]!;

// The user asked for tabs at the left of the chart in place of a menu. All six tabs fill the one panel.
function chart() {
  const tabs = metrics.map(
    (row, i) =>
      `<button type="button" class="tab-trigger" role="tab" id="growth-tab-${i}" aria-selected="${i === 0}" aria-controls="growth-panel" value="${esc(row.key)}"${i ? ' tabindex="-1"' : ""}>${esc(row.label)}</button>`,
  );
  return `<figure class="chart-frame about-growth" data-growth>
  <div class="tabs">
    <div class="tab-list" role="tablist" aria-orientation="vertical" aria-label="Metric">
      ${tabs.join("\n      ")}
    </div>
    <div class="tab-content" role="tabpanel" id="growth-panel" aria-labelledby="growth-tab-0" tabindex="0">
      <div class="about-growth-head">
        <p class="chart-dek">${esc(opening.meaning)}</p>
        <div class="toggle-group" role="group" aria-label="View" data-type="single" data-variant="outline">
          <button type="button" class="toggle" aria-pressed="true" value="values">Totals</button>
          <button type="button" class="toggle" aria-pressed="false" value="changes">Per release</button>
        </div>
      </div>
      <div class="chart" role="img" aria-label="${esc(chartLabel(growth, opening, "values"))}" data-chart="${esc(JSON.stringify(chartOption(growth, opening, "values")))}"></div>
    </div>
  </div>
  <figcaption class="chart-source">FMR ${first} to ${last}. "Per release" shows version-over-version deltas.</figcaption>
</figure>`;
}

// The graph below the Semantic Micro Universe. The user asked for the Graph Explorer of defuss-shadcn and, for the
// demonstration, the Lean folder of the public repository kyr0/math: each level of folders is one level of the
// graph, and each Lean file is a leaf. The explorer draws only with the script; the caption states the counts.
// The explorer becomes a labelled region only once its script runs, so its name waits in data-label until then: a
// label on an element without a role is an error for assistive technology.
export const tree: LeanTree = JSON.parse(readFileSync(treeFile, "utf8"));
export const treeSize = (() => {
  const { files, folders } = leanGraph(tree);
  return { files, folders };
})();
const day = (date: string) =>
  new Date(date + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
// The two graphs carry a numbered caption, as the user asked: "Figure N: Illustration of a ...". The number is the
// figure's place in this list, which is their order on the page.
const figures = ["smu-graph", "lean-graph"];
const caption = (name: string, text: string) =>
  `<figcaption class="about-caption"><b>Figure ${figures.indexOf(name) + 1}</b>: ${text}</figcaption>`;

// The snapshot's repository is a fork of this one. The user asked the caption to say in bold that the files are
// the base collection and not FMR, which builds on the collection and extends it.
const upstream = "openai/math";
function graph() {
  const size = `${count(treeSize.files)} Lean files in ${count(treeSize.folders)} folders`;
  const repo = "https://github.com/" + tree.repository;
  const bound = 'data-graph-explorer-for="lean-graph"';
  const link = (href: string, text: string) =>
    `<a class="link" href="${href}" target="_blank" rel="noopener">${esc(text)}</a>`;
  // The user had the path above the graph removed; the search and the two buttons remain.
  return `<figure class="about-graph">
  <div class="about-graph-bar">
    <div class="about-graph-search" ${bound} data-graph-explorer-outlet="search"></div>
    <button type="button" class="btn" data-variant="outline" data-size="sm" ${bound} data-graph-explorer-action="up">Up</button>
    <button type="button" class="btn" data-variant="outline" data-size="sm" ${bound} data-graph-explorer-action="fit">Fit</button>
  </div>
  <div class="graph-explorer" id="lean-graph" data-source="external" data-tree="${esc(treeFile.replace(/^docs\//, ""))}" data-label="The Lean folder of ${esc(tree.repository)}: ${size}"></div>
  ${caption("lean-graph", `Illustration of a growing proof repository: the public Lean 4 base repository ${link("https://github.com/" + upstream, upstream)}, forked at ${link(repo, tree.repository)} ${link(`${repo}/tree/${tree.commit}/lean`, "commit " + tree.commit.slice(0, 7))} (${day(tree.date)}), with ${size.replace(" in ", " across ")}. <strong>The view shows OpenAI's base repository, not FMR's additions.</strong> FMR builds on and extends this collection. Scroll or click a folder to zoom.`)}
</figure>`;
}

// The example of a Semantic Micro Universe, a page of its own in a frame (scripts/smu.ts). The frame loads when it
// comes near the window and sets its own height once its script runs; without the script it would stay empty.
function smu() {
  const size = `${smuGraph.nodes.length} ideas and ${smuGraph.edges.length} links`;
  return `<figure class="about-smu">
  <iframe title="A Semantic Micro Universe of ${size} behind the rank form of the Birch and Swinnerton-Dyer conjecture" src="${smuFile}" loading="lazy" referrerpolicy="no-referrer"></iframe>
  ${caption("smu-graph", `Illustration of a Semantic Micro Universe for the rank form of the Birch and Swinnerton-Dyer conjecture (${smuGraph.nodes.length} nodes, ${smuGraph.edges.length} links). Select a node for its source, or a link for the dependency.`)}
</figure>`;
}

export const blocks: Record<string, () => string> = {
  "growth-parts": tiles,
  "growth-chart": chart,
  "growth-quality": qualityTiles,
  "growth-universe": universeTiles,
  "lean-graph": graph,
  "smu-graph": smu,
};
