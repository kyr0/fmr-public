import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { fileURLToPath } from "node:url";
import { domains, isDomain, queryLimit, type Group } from "../src/catalog.ts";
import symbols from "../src/icons.json";
import papers from "../src/papers.json";
import { bundle, componentStyles, notices } from "./bundle.ts";
import { heroMotion, illustrations } from "./art.ts";
import { session, averageBadge, formatTime, sessionSection } from "./session.ts";
import { citations, originFor, problemPanel, referenceKeywords, sourceDialog } from "./origins.ts";
import { dialog, esc, icon, shortDate } from "./markup.ts";
import origins from "../src/origins.json";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const read = (file: string) => readFileSync(file, "utf8");
const out = (file: string, data: string) => writeFileSync("docs/" + file, data);
const report = Bun.spawnSync(["python3", "scripts/papers.py", "--extract"], {
  stdout: "inherit",
  stderr: "inherit",
});
if (report.exitCode !== 0) throw new Error("Paper verification failed");
mkdirSync("docs/assets", { recursive: true });
cpSync("assets", "docs/assets", { recursive: true });
illustrations();
const [initial, main] = await Promise.all([bundle("src/theme-init.ts"), bundle("src/main.ts")]);

const catalog = papers.map((p) => {
  const root = "papers/" + p.slug;
  if (!isDomain(p.domain) || !existsSync("docs/assets/" + p.slug + ".svg"))
    throw new Error("Invalid domain or missing art for " + p.slug);
  return {
    ...p,
    keywords: [p.keywords, p.problem, referenceKeywords(originFor(p.slug))].join(" "),
    problemType: originFor(p.slug).originType,
    label: domains[p.domain],
    html: root + "/" + p.html,
    pdf: root + "/" + p.pdf,
    zip: root + ".zip",
    citation: root + "/citation.bib",
    supplement: root + "/supplement/README.md",
  };
});
const brand = `<a href="./index.html" class="brand" aria-label="FMR home"><img width="46" height="41" src="assets/mark.svg" alt="">FMR</a>`;
const count = catalog.length;
const filter = (group: Group, label: string) =>
  `<button type="button" class="btn filter" data-variant="outline" aria-pressed="${group === "all"}" data-group="${group}" aria-controls="catalog">${group === "all" ? esc(label) + `<span class="count">${count}</span>` : `<span class="swatch"></span>${esc(label)}`}</button>`;
const btnMode = (mode: "grid" | "list", name: keyof typeof symbols, label: string) =>
  `<button type="button" data-mode="${mode}" class="btn square" data-variant="ghost" data-size="icon" aria-label="${label}" title="${label}" aria-pressed="${mode === "grid"}" aria-controls="catalog">${icon(name)}</button>`;

function fileSize(file: string) {
  const n = statSync("docs/" + file).size;
  return n >= 1e6 ? (n / 1e6).toFixed(1) + " MB" : Math.ceil(n / 1000) + " KB";
}
function paperStats(p: (typeof catalog)[number]) {
  if (p.sessionId !== session.id) return "";
  const label = `Average research time per paper, ${formatTime(session.meanSeconds)}`;
  const value = `${icon("Clock")}${averageBadge(session.meanSeconds)} avg.`;
  return `<button type="button" class="average js-only" data-dialog="about-dialog" data-metrics
 title="${label}" aria-label="${label}. View metrics" aria-haspopup="dialog" aria-controls="about-dialog">${value}</button><span class="average no-js" title="${label}">${value}</span>`;
}

function card(p: (typeof catalog)[number]) {
  const title = esc(p.title);
  const displayTitle = title.replace(/\b[a-zA-Z]+-[a-zA-Z]+\b/g, '<span class="term">$&</span>');
  return `<li class="card paper" data-domain="${p.domain}" data-author="${esc(p.author)}" data-keywords="${esc(p.keywords)}" id="paper-${p.slug}">
    <span class="ribbon">Preprint</span>
    <div class="card-media texture" aria-hidden="true"><img src="assets/${p.slug}.svg" width="400" height="160" alt=""></div>
    <div class="card-body">
      <div class="meta"><span class="subject">${icon("Exclamation")}${esc(p.label)}</span><time datetime="${p.date}">${shortDate(p.date)}</time>${paperStats(p)}</div>
      <h2 class="card-title"><a class="title-link" href="${p.html}">${displayTitle}</a></h2>
      ${problemPanel(p.slug, p.problem)}
      <p class="card-description">${esc(p.summary)}</p>
      <div class="card-footer actions">
        <span class="read" aria-hidden="true">${icon("BookOpen")}Read paper</span>
        <a class="badge" data-variant="outline" aria-label="Open PDF of ${title}" title="Open PDF · ${fileSize(p.pdf)}" href="${p.pdf}">${icon("FileText")}PDF</a>
        <a class="badge" data-variant="outline" aria-label="Download ZIP of ${title}" title="Download complete ZIP · ${fileSize(p.zip)}" href="${p.zip}" download="${p.slug}.zip">${icon("FileArchive")}ZIP</a>
      </div>
    </div>
  </li>`;
}

const paperLicense = "https://creativecommons.org/licenses/by/4.0/";
const host = "fmr.aron-homberg.de";
const site = `https://${host}/`;
const framework = "Formal Metaframework for Reasoning (FMR)";
const summary =
  "Research preprints by Aron Homberg, developed with the Formal Metaframework for Reasoning (FMR), with proofs and code to verify the results.";
const keywords = [
  "Aron Homberg",
  framework,
  "research preprints",
  ...new Set(catalog.map((p) => p.label.toLowerCase())),
  "open problems",
  "formal verification",
  "Lean proofs",
  "AI-assisted research",
].join(", ");
// Crawlers of chats and social networks need absolute addresses. `make preview` renders the image.
const preview = {
  "og:type": "website",
  "og:site_name": framework,
  "og:title": "Public Papers by Aron Homberg",
  "og:description": summary,
  "og:url": site,
  "og:locale": "en_US",
  "og:image": site + "assets/preview.jpg",
  "og:image:type": "image/jpeg",
  "og:image:width": "1200",
  "og:image:height": "630",
  "og:image:alt":
    "Public Papers. Research preprints by Aron Homberg with proofs and verification code.",
};
const jsonLD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "FMR Public Papers",
  url: site,
  description: summary,
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: count,
    itemListElement: catalog.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "ScholarlyArticle",
        name: p.title,
        author: { "@type": "Person", name: p.author },
        datePublished: p.date,
        url: p.html,
        about: p.label,
        description: p.summary,
        creativeWorkStatus: "Preprint",
        license: paperLicense,
        citation: citations(originFor(p.slug)),
        encoding: { "@type": "MediaObject", encodingFormat: "application/pdf", contentUrl: p.pdf },
      },
    })),
  },
}).replaceAll("<", "\\u003c");

const html = `<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Public Papers | ${framework}</title>
  <meta name="description" content="${esc(summary)}">
  <meta name="keywords" content="${esc(keywords)}">
  <meta name="theme-color" content="#fafbfc">
  <meta name="author" content="Aron Homberg">
  <link rel="canonical" href="${site}">
  ${Object.entries(preview)
    .map(([property, content]) => `<meta property="${property}" content="${esc(content)}">`)
    .join("\n  ")}
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/svg+xml" href="assets/mark.svg">
  <link rel="alternate" type="application/json" title="Paper catalog" href="papers.json">
  <link rel="alternate" type="application/json" title="Problem origins" href="problem-origins.json">
  <script>${initial}</script>
  <link rel="stylesheet" href="style.css">
  <script type="application/ld+json">${jsonLD}</script>
  <script src="directory.js" defer></script>
</head>
<body id="top">
  <a class="skip" href="#papers">Skip to papers</a>
  <svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" class="symbols" aria-hidden="true" focusable="false"><defs>
    ${Object.entries(symbols)
      .map(([id, path]) => '<symbol id="i-' + id + '" viewBox="0 0 24 24">' + path + "</symbol>")
      .join("\n    ")}
  </defs></svg>
  <header class="masthead">
    <div class="wrap bar">
      ${brand}
      <nav aria-label="Main">
        <a class="selected" href="#papers" aria-current="page">Papers</a>
        <button id="about" type="button" class="js-only" aria-haspopup="dialog" aria-controls="about-dialog">About FMR</button>
        <a href="#about-dialog" class="no-js">About FMR</a>
        <span class="separator js-only" aria-hidden="true"></span>
        <button type="button" class="btn square js-only" id="theme" data-variant="ghost" data-size="icon" aria-label="Use dark theme" title="Use dark theme">${icon("Moon", "moon")}${icon("Sun", "sun")}</button>
      </nav>
    </div>
  </header>
  <main>
    <div class="stage">
    <div class="hero texture">
      <div class="spectrum" aria-hidden="true"><img src="assets/spectrum.svg" alt="" width="1000" height="370" fetchpriority="high"></div>
      <div class="wrap intro">
        <p class="eyebrow">Formal Metaframework for Reasoning</p>
        <h1>Public Papers</h1>
        <form id="finder" role="search" class="js-only">
          ${icon("Search")}
          <input class="input" type="search" id="query" name="q" placeholder="Search papers…" aria-label="Search papers" aria-controls="catalog" autocomplete="off" spellcheck="false" maxlength="${queryLimit}" enterkeyhint="search">
          <kbd id="shortcut" aria-hidden="true" class="kbd">/</kbd>
          <button type="button" id="clear" hidden aria-label="Clear search">${icon("X")}</button>
        </form>
      </div>
    </div>
    ${heroMotion()}
    </div>
    <section class="wrap directory" id="papers" aria-label="Research papers">
      <div class="toolbar js-only">
        <div class="filters" role="group" aria-label="Filter by domain">
          ${filter("all", "All domains")}
          ${Object.entries(domains)
            .map(([id, label]) => filter(id as Group, label))
            .join("\n          ")}
        </div>
        <div class="modes" role="group" aria-label="View">
          ${btnMode("grid", "LayoutGrid", "Grid view")}
          ${btnMode("list", "List", "List view")}
        </div>
      </div>
      <div id="result-info" hidden><span id="results"></span><button type="button" id="reset">Reset filters</button></div>
      <div id="status" class="sr" role="status" aria-live="polite" aria-atomic="true"></div>
      <ul role="list" id="catalog" data-mode="grid">
        ${catalog.map(card).join("\n        ")}
      </ul>
      <div class="empty" hidden>
        ${icon("SearchX")}
        <h2>No matching papers</h2>
        <p>Try another search or choose a different domain.</p>
        <button type="button" class="btn" id="reset-empty">Show all papers</button>
      </div>
    </section>
  </main>
  ${dialog("about-dialog", "About FMR", read("src/about.html").trim() + "\n" + sessionSection())}
  ${catalog.map((p) => sourceDialog(p.slug, p.domain)).join("\n")}
  <footer class="wrap bar">
    <span>© ${Math.max(...catalog.map((p) => Number(p.date.slice(0, 4))))} Aron Homberg · Papers licensed under <a href="${paperLicense}" target="_blank" rel="license noopener noreferrer">CC BY 4.0</a></span>
    <nav aria-label="Footer"><a href="citations.bib" download>Export BibTeX</a><a href="#top">Back to top</a></nav>
  </footer>
</body>
</html>
`;

out(".nojekyll", "");
out("CNAME", host + "\n");
out("index.html", html);
out("style.css", componentStyles() + "\n" + read("src/style.css"));
out("directory.js", main + "\n");
out("assets/defuss-LICENSES.txt", notices());
out("problem-origins.json", JSON.stringify(origins, null, 2) + "\n");
out("papers.json", JSON.stringify(catalog, null, 2) + "\n");
out(
  "session.json",
  JSON.stringify(
    {
      ...session,
      timeUnit: "seconds",
      activeDefinition:
        "Combined request-to-reply seconds across the timed papers, including framework development. Concurrent work counts once.",
      meanDefinition:
        "Response time divided by the number of papers. Individual proof durations are unknown.",
      paperSlugs: catalog.filter((p) => p.sessionId === session.id).map((p) => p.slug),
    },
    null,
    2,
  ) + "\n",
);
out("citations.bib", catalog.map((p) => read("docs/" + p.citation).trim()).join("\n\n") + "\n");
out(
  "llms.txt",
  "# FMR Public Papers\n\n" +
    catalog
      .map(
        (p) =>
          `- [${p.title}](${p.html}) — ${p.author}, ${p.date} (preprint). ${p.problem} ${p.summary} [PDF](${p.pdf}) · [ZIP](${p.zip}) · [BibTeX](${p.citation})`,
      )
      .join("\n") +
    `\n\n[Research metrics](session.json) · ${formatTime(session.meanSeconds)} average research time per paper. [Problem statements and references](problem-origins.json)\n\nThe papers are licensed under [CC BY 4.0](${paperLicense}).\n`,
);

// The GitHub Pages tree stays canonical. The host serves a byte-identical copy.
rmSync("dist", { recursive: true, force: true });
cpSync("docs", "dist", { recursive: true });
console.log("Built " + count + " papers in docs/ and dist/");
