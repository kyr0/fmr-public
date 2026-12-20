// The core runtime of defuss-shadcn, which the chart and the graph on Science both need. It may be loaded only once
// on a page, so it is a file of its own that the About view loads before the first of the two (src/about.ts).
// VERIFIED: (scripts/check-browser.ts) Science draws its chart and its graph on one page without a console error.
import "defuss-shadcn/dist/components/core.js";
