// The chart of the growth section on Science, in the chart component of defuss-shadcn. The component needs ECharts,
// about 590 kB together, so they are a file of their own that the page loads only when the chart comes near the
// window, after the core runtime of defuss-shadcn (src/about.ts, src/runtime.ts). The build writes the first chart into the page as the component's data-chart
// option, which the component draws by itself, also after the router has set the page again; this script redraws it
// when the reader picks another tab or view.
// VERIFIED: (scripts/check-browser.ts) the page requests this file only after the chart has come near, and the chart
// follows the tabs, the arrow keys, the view switch, the theme and a return to the page.
import "./echarts.ts";
import "defuss-shadcn/dist/components/chart/chart.js";
import data from "./growth.json";
import { chartLabel, chartOption, shown, type Growth, type Mode } from "./growth.ts";

const growth: Growth = data;
const metrics = shown(growth);

interface Registry {
  df$: {
    shadcn: {
      chartApi: { setState(el: Element, name: "default", config: { option: object }): void };
    };
  };
}

function draw(frame: Element) {
  const tab = frame.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')!;
  const row = metrics.find((r) => r.key === tab.value)!;
  const pressed = frame.querySelector<HTMLButtonElement>('.toggle[aria-pressed="true"]');
  const mode: Mode = pressed?.value === "changes" ? "changes" : "values";
  const chart = frame.querySelector(".chart")!;
  frame.querySelector(".chart-dek")!.textContent = row.meaning;
  frame.querySelector('[role="tabpanel"]')!.setAttribute("aria-labelledby", tab.id);
  chart.setAttribute("aria-label", chartLabel(growth, row, mode));
  (globalThis as unknown as Registry).df$.shadcn.chartApi.setState(chart, "default", {
    option: chartOption(growth, row, mode),
  });
}

// One of a group becomes the current one: the selected tab or the pressed view.
function choose(item: Element, state: "aria-selected" | "aria-pressed") {
  for (const other of item.parentElement!.children) {
    other.setAttribute(state, String(other === item));
    if (state === "aria-selected") (other as HTMLElement).tabIndex = other === item ? 0 : -1;
  }
  draw(item.closest("[data-growth]")!);
}

// The router sets the page's markup again when the reader returns to it, so the listeners stay on the document.
document.addEventListener("click", (event) => {
  const target = event.target as Element;
  const tab = target.closest('[data-growth] [role="tab"]');
  const toggle = target.closest("[data-growth] .toggle");
  if (tab) choose(tab, "aria-selected");
  else if (toggle) choose(toggle, "aria-pressed");
});
// The arrow keys, Home and End move between the tabs and select the one they reach.
document.addEventListener("keydown", (event) => {
  const tab = (event.target as Element).closest('[data-growth] [role="tab"]');
  if (!tab) return;
  const tabs = Array.from(tab.parentElement!.children) as HTMLElement[];
  const at = tabs.indexOf(tab as HTMLElement);
  const to = {
    ArrowDown: at + 1,
    ArrowRight: at + 1,
    ArrowUp: at - 1,
    ArrowLeft: at - 1,
    Home: 0,
    End: tabs.length - 1,
  }[event.key];
  if (to === undefined) return;
  event.preventDefault();
  const next = tabs[(to + tabs.length) % tabs.length]!;
  choose(next, "aria-selected");
  next.focus();
});
