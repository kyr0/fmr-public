# Architecture

## Publication boundary

[The catalog](src/papers.json) pins archive hashes and edition filenames. [The archive checker](scripts/papers.py) verifies the archive, checks the internal file manifest, rejects noncanonical paths and compares each expanded file against the original. The build leaves existing extracts untouched. Git attributes prevent line-ending conversions in the paper tree.

[The Bun generator](scripts/build.ts) renders all article links as static HTML. Each title link has an extended click target that covers its card. The PDF and ZIP anchors have independent hit areas above it. The three publication links work without JavaScript. The clock opens the metrics from the About section. The inset panel links to the question's origin. Its Sources control opens a native dialog. Without JavaScript, the corresponding fragment link reveals the same information inline. Each preprint keeps its original location relative to its supplement and references.

The build emits `papers.json`, `problem-origins.json`, `session.json`, `llms.txt`, a combined `citations.bib` file and JSON-LD. It bundles two scripts, the typography, component styles and license notices. Every asset used by the directory is local. The scripts do not fetch manuscripts, remote models or analytics during browsing.

## Source records

[The origin data](src/origins.json) keep the source question distinct from each preprint's result. [The renderer](scripts/origins.ts) resolves reference IDs, renders external links and includes authors, publication titles and DOIs in the searchable metadata. Only the two documented cases use the open-problem heading. The optimization result has a precursor and related work. The directory preserves the versioned arXiv link alongside its DOI status.

The two-column grid uses a full-width final row for an unpaired paper. At 940 CSS pixels and below the grid becomes one column. The list layout is independently selectable.

## Session measurements

[The session importer](scripts/import-session.py) validates row order, UTC boundaries, durations and preceding gaps against the reconstructed CSV. The original source SHA-256 is `666499a58ccbc60ef0323516b4aa9f28479006f892ff3e5d8e20df16cc459e66`. To regenerate the timing input from the original CSV, run the following command and then `make format`.

```sh
python3 scripts/import-session.py "$CSV_PATH" > src/session.json
```

[The timing input](src/session.json) contains only UTC endpoints and exchange offsets in seconds. No raw CSV or conversation labels are needed to rebuild. [The generator](scripts/session.ts) rejects overlaps and incomplete spans. It sums request-to-reply intervals, counting concurrent work once. Each alternative estimate adds all gaps at or below its threshold. Times in the source log use UTC.

Each timed paper carries the ID of its session. The builder divides the measured time by the number of matching papers, rounds to minutes for About and to hours for the card label. A delegated handler opens metrics and references, so filtering and restoring entries preserves both controls.

## Browser behavior

| Component | Responsibility |
| --- | --- |
| defuss-shadcn | Native Card, Badge, Button, Input, Kbd and Dialog styles, with the site's light and dark palette |
| defuss-query | Bind interactions and update focus, accessibility labels and preferences |
| defuss-dom-router | Prepare and commit URL filters on HTTP origins. Domain changes push history and typing replaces the current entry |
| defuss-search and defuss-lexicalsearch | Rank the small local catalog with a weighted BM25 index. Match normalized titles and notation such as C₄ and C4 |
| defuss-morph | Reconcile the list by stable paper IDs. Only the original generated markup is reinserted |

The `file:` path reuses the same search and commit code with an abort controller. Search input is inserted as plain text. Query terms appear in the address bar on HTTP origins, so a shared link or a reload can send them to the host. The two local storage keys hold view and theme preferences.

## Graphics

[The artwork generator](scripts/art.ts) constructs the hero from a family of Bézier sections interpolated in depth. A seeded grain tile and locally generated SVGs give reproducible output. Each paper card draws its result from [the paper's data](scripts/figures.ts), and [the tests](tests/figures.test.ts) check that data. The C59 card shows the published packing. The rim marks its 480 occupied positions, and six squares join the 24 copies. The Ramsey card applies the paper's coloring rule at order 5, because the paper's smallest order of 125 has 15,751 vertices. The strong lines mark the neighbors of one vertex. The third card shows the adaptive strategy for one wrong reply with the highest cost of each branch. The illustrations are decorative and are excluded from the accessibility tree.

The hero motion is inline SVG animated with CSS. Four pulses of light follow contours computed from the same surface, and a ring opens around each marked point in turn. The overlay is a separate layer above the still artwork, and all its animations share a clock of 24 steps per second, so a frame repaints only a few short strokes. The browser skips the overlay off screen. It is removed for visitors who prefer reduced motion and in print.

The Geist, Geist Mono and Fraunces fonts are bundled with their licenses. They are variable Latin subsets from Fontsource 5.3.1 (Geist, Geist Mono) and 5.3.2 (Fraunces with the optical size axis). A second Geist file covers the extended Latin letters in author names. The Lucide paths and the TypeScript navigation pattern come from the supplied defuss directory. Package license notices are copied from the installed dependencies at build time.

## Verification

[The tests](tests/) cover rendered links, source metadata, filters, exact and prefix searches, keyboard interaction, navigation races, the local-file fallback, the server's responses, the archive checker, the session importer and parity between both publication trees. [The release audit](scripts/check-release.ts) reads the rendered card links and checks the HTML, PDF, ZIP, citation and supplement for each entry through the static request handler. [The browser check](scripts/check-browser.ts) starts the local server and uses the site in Chromium: filters, history, search, keyboard, preferences, metrics, source dialogs, downloads and every manuscript. It repeats the main paths without JavaScript and from disk. A console error, a failed request or a request to another host fails the run.

[The CI workflow](.github/workflows/verify.yml) runs `make verify`, then `make drift`, which fails when a fresh build differs from the committed `docs/`. The Bun version is pinned because the bundler output is part of that comparison. Short dates come from a fixed month list because Bun's locale data differs between macOS and Linux.

GitHub Pages serves `docs/` from the `main` branch at `fmr.aron-homberg.de`. [The generator](scripts/build.ts) writes `docs/CNAME`, so the domain is part of the build that `make drift` compares.

The page head describes the site for search engines and link previews. `make preview` renders the [preview image](assets/preview.jpg) in Chromium. The image is committed because text rendering differs between platforms, which would break `make drift`.
