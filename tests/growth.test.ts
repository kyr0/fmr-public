import { expect, test } from "bun:test";
import { Window } from "happy-dom";
import {
  blocks,
  growth,
  metrics,
  opening,
  parts,
  quality,
  share,
  universe,
} from "../scripts/growth.ts";
import { chartLabel, chartOption, count, metric, rangeChange, runs, shown } from "../src/growth.ts";

const last = growth.editions.length - 1;

test("the growth data gives every metric one count and one change per release", () => {
  expect(growth.editions.length).toBeGreaterThan(1);
  expect(growth.scopes).toHaveLength(growth.editions.length);
  for (const row of growth.rows) {
    expect(row.values).toHaveLength(growth.editions.length);
    expect(row.changes).toHaveLength(growth.editions.length);
    // A change is the difference of two neighbouring counts, wherever the report gives one.
    row.changes.forEach((change, i) => {
      if (change !== null) expect(change).toBe(row.values[i]! - row.values[i - 1]!);
    });
  }
  expect(new Set(growth.rows.map((r) => r.key)).size).toBe(growth.rows.length);
});

test("counts are written with separators, a sign for a change and n/a for a missing one", () => {
  expect(count(167307)).toBe("167,307");
  expect(count(5518, true)).toBe("+5,518");
  expect(count(0, true)).toBe("0");
  expect(count(null)).toBe("n/a");
  expect(() => metric(growth, "no-such-metric")).toThrow("Unknown growth metric");
});

// The user named six metrics for the chart. Each is a count of the report under his name for it.
test("the chart shows the six metrics the user named", () => {
  expect(shown(growth).map((r) => r.label)).toEqual([
    "Cognitive tasks",
    "Lean goals",
    "Lean #LoC",
    "Z3 sources",
    "Z3 #LoC",
    "Core tests",
  ]);
  for (const row of shown(growth)) {
    const source = metric(growth, row.key);
    expect({ ...row, label: source.label }).toEqual(source);
    // Each of them is recorded and comparable in every release.
    expect(row.values.every((value) => value !== null)).toBe(true);
    expect(rangeChange(row)).not.toBeNull();
  }
  expect(metrics).toEqual(shown(growth));
});

test("the change over the range is the difference of the ends, and none across a change of scope", () => {
  for (const row of growth.rows) {
    const comparable = row.changes.slice(1).every((change) => change !== null);
    expect(rangeChange(row)).toBe(comparable ? row.values[last]! - row.values[0]! : null);
  }
  // The reported passes changed their scope, so their counts are not set against each other.
  expect(new Set(growth.scopes).size).toBeGreaterThan(1);
  expect(rangeChange(metric(growth, "reported"))).toBeNull();
});

test("a line of totals does not cross a step that has no change", () => {
  for (const row of growth.rows) {
    const lines = runs(row);
    // Every recorded count lies on exactly one line.
    row.values.forEach((value, i) => {
      expect(lines.filter((line) => line[i] !== null).map((line) => line[i])).toEqual(
        value === null ? [] : [value],
      );
    });
    // Two neighbouring counts share a line exactly when the report compares them.
    for (let i = 1; i <= last; i++) {
      if (row.values[i] === null || row.values[i - 1] === null) continue;
      const joined = lines.some((line) => line[i] !== null && line[i - 1] !== null);
      expect(joined).toBe(row.changes[i] !== null);
    }
  }
  expect(runs(metric(growth, "reported")).length).toBe(new Set(growth.scopes).size);
});

test("the chart option is plain data with every count as a labelled point", () => {
  for (const row of [...growth.rows, ...metrics]) {
    for (const mode of ["values", "changes"] as const) {
      const option = chartOption(growth, row, mode);
      // The build writes the option into the page, so it must survive JSON.
      expect(JSON.parse(JSON.stringify(option))).toEqual(option);
      expect(option.xAxis.data).toEqual(growth.editions);
      const list = mode === "values" ? row.values : row.changes;
      const drawn = growth.editions.map((_, i) =>
        option.series.map((s) => s.data[i]).find((p) => p !== null),
      );
      expect(drawn.map((p) => p?.value ?? null)).toEqual(list);
      for (const p of drawn)
        if (p) expect(p.label.formatter).toBe(count(p.value, mode === "changes"));
      expect(option.series.every((s) => s.type === (mode === "values" ? "line" : "bar"))).toBe(
        true,
      );
      // The text for assistive technology names every release with its count.
      const label = chartLabel(growth, row, mode);
      expect(label).toStartWith(row.label + ", ");
      for (const [i, edition] of growth.editions.entries())
        if (mode === "values" || i > 0)
          expect(label).toContain(
            `${edition}: ${list[i] === null ? "no value" : count(list[i]!, mode === "changes")}`,
          );
    }
  }
});

test("the tiles and the chart state the counts of the data", () => {
  const { document } = new Window();
  document.body.innerHTML = Object.values(blocks)
    .map((block) => block())
    .join("");
  const text = (selector: string) =>
    Array.from(document.querySelectorAll(selector), (e) => e.textContent!.trim());
  // One tile per part: its leading count in the last release and the change since the first.
  expect(text(".about-parts .statistic-title")).toEqual(parts.map((p) => p.name));
  expect(text(".about-parts .statistic-value")).toEqual(
    parts.map((p) => count(metric(growth, p.key).values[last]!)),
  );
  expect(text(".about-parts .statistic-description")).toEqual(
    parts.map(
      (p) => `${count(rangeChange(metric(growth, p.key)), true)} since FMR ${growth.editions[0]}`,
    ),
  );
  // The chart opens with the first metric, and a tab names each of the six. All tabs fill the one panel.
  const tabs = Array.from(document.querySelectorAll('[role="tablist"] [role="tab"]'));
  expect(tabs.map((t) => t.textContent)).toEqual(metrics.map((r) => r.label));
  expect(tabs.map((t) => t.getAttribute("value"))).toEqual(metrics.map((r) => r.key));
  expect(tabs.map((t) => t.getAttribute("aria-selected"))).toEqual(
    metrics.map((r) => String(r === opening)),
  );
  // Only the selected tab is in the tab order; the arrow keys reach the others.
  expect(tabs.map((t) => t.getAttribute("tabindex"))).toEqual(
    metrics.map((r) => (r === opening ? null : "-1")),
  );
  const panel = document.querySelector('[role="tabpanel"]')!;
  expect(new Set(tabs.map((t) => t.getAttribute("aria-controls")))).toEqual(new Set([panel.id]));
  expect(panel.getAttribute("aria-labelledby")).toBe(tabs[0]!.id);
  expect(panel.querySelector(".chart-dek")!.textContent).toBe(opening.meaning);
  expect(panel.querySelector(".chart")!.getAttribute("aria-label")).toBe(
    chartLabel(growth, opening, "values"),
  );
  expect(JSON.parse(panel.querySelector(".chart")!.getAttribute("data-chart")!)).toEqual(
    chartOption(growth, opening, "values"),
  );
});

// The user asked for the quality metric and the Semantic Micro Universe with only the most interesting counts. The
// FMR agent reported them for FMR 0.5.67, and the evidence of that release's archive states the same numbers.
test("the quality metric and the Semantic Micro Universe state the reported counts", () => {
  const { document } = new Window();
  document.body.innerHTML = blocks["growth-quality"]!() + blocks["growth-universe"]!();
  const lists = Array.from(document.querySelectorAll("ul.about-facts"));
  expect(lists).toHaveLength(2);
  const text = (list: number, selector: string) =>
    Array.from(lists[list]!.querySelectorAll(selector), (e) => e.textContent!.trim());
  // Checked knowledge grew by these shares since the first release while the axioms stayed the same three.
  expect(quality.map((q) => q.key)).toEqual(["goals", "axiom_free", "axiom_count"]);
  expect(text(0, ".statistic-value")).toEqual(["1,237", "139", "3"]);
  expect(text(0, ".statistic-description")).toEqual([
    "+15.4% since FMR 0.5.60",
    "+24.1% since FMR 0.5.60",
    "Unchanged since FMR 0.5.60",
  ]);
  expect(share("axiom_count")).toBeNull();
  // Only a count that moved is marked as a trend.
  expect(text(0, ".statistic-trend")).toEqual(["+15.4%", "+24.1%"]);
  // The graph: indexed statements, the principles selected from them and the relationships between principles.
  expect(text(1, ".statistic-title")).toEqual(["Statements", "Principles", "Relationships"]);
  expect(text(1, ".statistic-value")).toEqual(["3,160", "867", "893"]);
  expect(text(1, ".statistic-description")).toEqual([]);
  // The statements of the pinned contracts are the checked goals of the growth data, and those of the historical
  // modules are its recorded queries, so the two reports agree where they overlap.
  const statements = universe.sources.map((source) => source.statements);
  expect(statements.slice(0, 2)).toEqual([
    metric(growth, "goals").values[last]!,
    metric(growth, "historical_queries").values[last]!,
  ]);
});
