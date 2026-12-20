// The counts of FMR by release, from the growth report of FMR 0.5.67 (src/growth.json). The build sets the tiles
// and the first chart from them, and the chart script draws another metric with the same functions.
// VERIFIED: (tests/growth.test.ts, scripts/check-browser.ts) the page and the chart cannot state different numbers:
// the test compares the tiles and the chart's option with the data, and the browser check compares what the chart
// draws and describes with the same functions.
export interface Metric {
  key: string;
  label: string;
  category: string;
  meaning: string;
  // One count per release; null where none was recorded.
  values: (number | null)[];
  // The change against the release before; null where the two counts are not comparable.
  changes: (number | null)[];
}
export interface Growth {
  editions: string[];
  scopes: string[];
  rows: Metric[];
}
// Totals per release, or the change from one release to the next.
export type Mode = "values" | "changes";

// A count as text. The site's text keeps to plain punctuation, so a missing count is "n/a" and not a dash.
export const count = (n: number | null, signed = false) =>
  n === null ? "n/a" : (signed && n > 0 ? "+" : "") + n.toLocaleString("en-US");

export function metric(growth: Growth, key: string) {
  const row = growth.rows.find((r) => r.key === key);
  if (!row) throw new Error("Unknown growth metric " + key);
  return row;
}

// The six metrics the user chose for the chart, under the names he gave them. The report records
// further counts, some of which the tiles place in a sentence.
const chosen = [
  ["commands", "Cognitive tasks"],
  ["goals", "Lean goals"],
  ["lean.lines", "Lean #LoC"],
  ["z3py.files", "Z3 sources"],
  ["z3py.lines", "Z3 #LoC"],
  ["declared_tests", "Core tests"],
] as const;
export const shown = (growth: Growth): Metric[] =>
  chosen.map(([key, label]) => ({ ...metric(growth, key), label }));

// The change from the first release to the last. The reported test passes changed their scope twice, and the report
// gives no change across such a step, so the whole range has none either.
export function rangeChange(row: Metric) {
  const steps = row.changes.slice(1);
  return steps.includes(null) ? null : steps.reduce<number>((sum, step) => sum + step!, 0);
}

// The runs of releases whose counts are comparable: a line must not cross a step without a change.
export function runs(row: Metric) {
  const out: (number | null)[][] = [];
  let run: (number | null)[] | undefined;
  row.values.forEach((value, i) => {
    if (value === null) run = undefined;
    else {
      if (!run || row.changes[i] === null) out.push((run = row.values.map(() => null)));
      run[i] = value;
    }
  });
  return out;
}

// A point with its count as the label: the option stays plain data, so the build can write it into the page.
const point = (n: number | null, signed = false) =>
  n === null ? null : { value: n, label: { formatter: count(n, signed) } };

// The ECharts option of one metric. Totals are lines whose axis starts near the lowest count, because the counts grow
// by a few percent and a line from zero would be flat; changes are bars from zero.
export function chartOption(growth: Growth, row: Metric, mode: Mode) {
  const shared = {
    tooltip: { trigger: "axis" },
    grid: { left: 8, right: 16, top: 32, bottom: 8, containLabel: true },
    xAxis: { type: "category", data: growth.editions },
  };
  const label = { show: true, position: "top" };
  if (mode === "changes")
    return {
      ...shared,
      yAxis: { type: "value", minInterval: 1 },
      series: [
        {
          id: "change",
          type: "bar",
          name: "Change",
          data: row.changes.map((n) => point(n, true)),
          label,
          labelLayout: { hideOverlap: true },
        },
      ],
    };
  return {
    ...shared,
    yAxis: { type: "value", scale: true, minInterval: 1 },
    series: runs(row).map((data, k) => ({
      id: "total-" + k,
      type: "line",
      name: row.label,
      data: data.map((n) => point(n)),
      symbolSize: 8,
      label,
      labelLayout: { hideOverlap: true },
    })),
  };
}

// The chart as text for assistive technology: every count of the metric.
export function chartLabel(growth: Growth, row: Metric, mode: Mode) {
  const list = mode === "values" ? row.values : row.changes;
  const parts = growth.editions
    .map(
      (edition, i) =>
        `${edition}: ${list[i] === null ? "no value" : count(list[i]!, mode === "changes")}`,
    )
    .slice(mode === "values" ? 0 : 1);
  return `${row.label}, ${mode === "values" ? "total" : "change"} per release. ${parts.join(", ")}.`;
}
