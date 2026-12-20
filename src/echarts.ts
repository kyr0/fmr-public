// The chart component of defuss-shadcn draws with Apache ECharts and expects it as a global that the page loads from a
// CDN. This site makes no request to another host, so it brings its own build with only the parts the growth chart
// uses: lines, bars, a grid, the tooltip and the SVG renderer. It leaves out ECharts' own description for assistive
// technology, which replaces the label the page gives each chart with one that reads a gap in a line as "NaN".
// VERIFIED: (scripts/check-browser.ts) the check fails on any request to another host, and it compares the chart's
// label with the one the page computes.
import { BarChart, LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import * as echarts from "echarts/core";
import { UniversalTransition } from "echarts/features";
import { SVGRenderer } from "echarts/renderers";

echarts.use([
  BarChart,
  LineChart,
  GridComponent,
  TooltipComponent,
  UniversalTransition,
  SVGRenderer,
]);
Reflect.set(globalThis, "echarts", echarts);
