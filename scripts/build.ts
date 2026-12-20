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
import { bundle, componentStyles, graphStyles, notices } from "./bundle.ts";
import { output as smuFile, smuPage } from "./smu.ts";
import { heroMotion, illustrations } from "./art.ts";
import { aboutLinks, aboutPages, aboutView } from "./about.ts";
import { capabilityDialog } from "./brain.ts";
import { explainDialog } from "./explainers.ts";
import { citations, originFor, problemPanel, referenceKeywords, sourceDialog } from "./origins.ts";
import { plain, withMath } from "./math.ts";
import { prospectFile, readProspect, stepFigures } from "./prospect.ts";
import { esc, icon, mailto, shortDate } from "./markup.ts";
import { wantedDialogs, wantedLinks } from "./wanted.ts";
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
const golden = illustrations();
// Each paper's prospect, from its extracted archive, supplies the card's text and the illustrated explanation.
const prospects = papers.map((p) => readProspect(p.slug));
const figures = stepFigures(prospects);
const [initial, main] = await Promise.all([bundle("src/theme-init.ts"), bundle("src/main.ts")]);

const catalog = papers.map((p) => {
  const root = "papers/" + p.slug;
  const revisionsValid =
    p.revisions.length > 0 &&
    p.revisions.at(-1)!.date === p.date &&
    p.revisions.every(
      (r) =>
        /^\d{4}-\d\d-\d\d$/.test(r.date) && /^\d+\.\d+\.\d+$/.test(r.fmrVersion) && r.note.trim(),
    );
  if (!isDomain(p.domain) || !revisionsValid || !existsSync("docs/assets/" + p.slug + ".svg"))
    throw new Error("Invalid domain, revisions or missing art for " + p.slug);
  // The badge above the title names the subfield; the explanation asks the guide's question.
  const prospect = prospects.find((x) => x.slug === p.slug)!;
  // The guide carries the paper's release history; the catalog repeats it so the page can be built from the catalog.
  if (JSON.stringify(p.revisions) !== JSON.stringify(prospect.revisions))
    throw new Error("The revisions in src/papers.json differ from the guide of " + p.slug);
  const goal = prospect.question;
  return {
    ...p,
    goal,
    problem: prospect.problem.statement,
    context: prospect.context,
    subfield: prospect.subfield,
    applicationsLead: prospect.applicationsLead,
    applications: prospect.applications,
    summary: prospect.answer,
    // The direct answer to the problem statement, which the guide's answer does not always open with.
    verdict: originFor(p.slug).verdict,
    prospect,
    keywords: [
      p.keywords,
      goal,
      prospect.subfield,
      prospect.context,
      ...prospect.applications.map((a) => a.field),
      prospect.problem.statement,
      referenceKeywords(originFor(p.slug)),
    ]
      .map(plain)
      .join(" "),
    problemType: originFor(p.slug).originType,
    label: domains[p.domain],
    html: root + "/" + p.html,
    pdf: root + "/" + p.pdf,
    zip: root + ".zip",
    citation: root + "/" + p.citation,
    supplement: root + "/supplement/README.md",
    prospectPath: root + "/" + prospectFile,
  };
});
const brand = `<a href="./index.html" class="brand" aria-label="Cognitevo home"><img width="52" height="41" src="assets/cognitevo-logo.svg" alt="">Cognitevo</a>`;
const count = catalog.length;
const filter = (group: Group, label: string) =>
  `<button type="button" class="btn filter" data-variant="outline" aria-pressed="${group === "all"}" data-group="${group}" aria-controls="catalog">${group === "all" ? esc(label) + `<span class="count">${count}</span>` : `<span class="swatch"></span>${esc(label)}`}</button>`;
const btnMode = (mode: "grid" | "list", name: keyof typeof symbols, label: string) =>
  `<button type="button" data-mode="${mode}" class="btn square" data-variant="ghost" data-size="icon" aria-label="${label}" title="${label}" aria-pressed="${mode === "grid"}" aria-controls="catalog">${icon(name)}</button>`;

function fileSize(file: string) {
  const n = statSync("docs/" + file).size;
  return n >= 1e6 ? (n / 1e6).toFixed(1) + " MB" : Math.ceil(n / 1000) + " KB";
}
// The defuss-shadcn share popover. The link opens the card in the directory, whose page carries the preview tags that
// the manuscripts lack. The browser opens the popover from popovertarget; the page script copies and offers the native
// share sheet. Without JavaScript the link stays selectable in its field.
const networks = {
  x: '<path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L.8 2h6.4l4.4 5.9L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z"/>',
  linkedin:
    '<path d="M5 3.5A2.5 2.5 0 1 1 5 8.5 2.5 2.5 0 0 1 5 3.5ZM3 10h4v11H3V10Zm7 0h3.8v1.6h.1c.5-1 1.8-1.9 3.6-1.9 3.9 0 4.5 2.5 4.5 5.8V21h-4v-4.9c0-1.2 0-2.7-1.7-2.7s-2 1.3-2 2.6v5h-4V10Z"/>', // Bluesky, WhatsApp and Telegram: Simple Icons 16.30.0, CC0-1.0 (assets/Simple-Icons-LICENSE.txt).
  bluesky:
    '<path d="M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.97-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026"/>',
  whatsapp:
    '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>',
  telegram:
    '<path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>',
};
const logo = (path: string) =>
  `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">${path}</svg>`;
function sharePopover(p: (typeof catalog)[number], title: string, id: string) {
  // A deep link: the directory opens the paper's explanation, and its preview tags describe the site.
  const url = site + "?paper=" + p.slug;
  const e = encodeURIComponent;
  // LinkedIn's offsite share takes only a link; its post composer, Bluesky and WhatsApp take the whole text.
  const text = p.title + "\n" + url;
  const intent = (href: string, label: string, body: string) =>
    `<li><a class="btn" data-variant="outline" data-size="icon-sm" href="${href}" target="_blank" rel="noopener" aria-label="${label}">${body}</a></li>`;
  const copy = `data-share="copy" data-url="${url}"`;
  const button = `<button type="button" class="badge share" data-variant="outline" popovertarget="${id}" aria-label="Share ${title}">${icon("Share")}<span>Share</span></button>`;
  const popover = `<div class="popover share-popover" id="${id}" popover data-side="top" data-align="end">
          <div class="popover-header"><p class="popover-title">Share this paper</p><p class="popover-description">The link opens its explanation in everyday language.</p></div>
          <div class="popover-content">
            <div class="mk-share-links-url"><input class="input" data-size="sm" readonly value="${url}" aria-label="Link to ${title}"><button type="button" class="btn js-only" data-size="sm" ${copy}>${icon("Copy")}Copy</button></div>
            <div class="mk-share-links" role="group" aria-label="Share ${title}">
              <span class="mk-share-links-label">Share</span>
              <ul class="mk-share-links-list">
                ${intent(`https://x.com/intent/post?url=${e(url)}&amp;text=${e(p.title)}`, "Share on X", logo(networks.x))}
                ${intent(`https://www.linkedin.com/feed/?shareActive=true&amp;text=${e(text)}`, "Share on LinkedIn", logo(networks.linkedin))}
                ${intent(`https://bsky.app/intent/compose?text=${e(text)}`, "Share on Bluesky", logo(networks.bluesky))}
                ${intent(`https://wa.me/?text=${e(text)}`, "Share on WhatsApp", logo(networks.whatsapp))}
                ${intent(`https://t.me/share/url?url=${e(url)}&amp;text=${e(p.title)}`, "Share on Telegram", logo(networks.telegram))}
                <li><a class="btn" data-variant="outline" data-size="icon-sm" href="mailto:?subject=${e(p.title)}&amp;body=${e(p.title + "\n" + url)}" aria-label="Share by email">${icon("Mail")}</a></li>
                <li hidden data-native><button type="button" class="btn" data-variant="outline" data-size="icon-sm" data-share="native" data-url="${url}" data-title="${esc(p.title)}" aria-label="More ways to share">${icon("Share")}</button></li>
              </ul>
            </div>
            <output class="mk-share-links-status"></output>
          </div>
        </div>`;
  return { button, popover };
}

// The newest revision is the edition the card links to, so its dot is active.
function revisionHistory(revisions: { date: string; fmrVersion: string; note: string }[]) {
  const items = revisions.map(
    (r, i) => `<li class="timeline-item">
          <div class="timeline-dot"${i === revisions.length - 1 ? ' data-variant="active"' : ""}></div>
          <div class="timeline-content">
            <p class="timeline-title">Rev. ${i + 1} · FMR v${r.fmrVersion}</p>
            <p class="timeline-description">${esc(r.note)}</p>
            <time class="timeline-time" datetime="${r.date}">${shortDate(r.date)}</time>
          </div>
        </li>`,
  );
  return `<details class="collapsible revisions" data-variant="ghost" data-marker="arrow">
        <summary class="collapsible-trigger">${icon("History")}Revision history</summary>
        <div class="collapsible-content"><ol class="timeline" data-density="compact">
        ${items.join("\n        ")}
        </ol></div>
      </details>`;
}

// The golden section, the flower and the spiral at its centre are layers that turn about the pole, so the browser
// turns finished images instead of drawing a frame. The two square layers take their share of the full width.
function goldenLayers() {
  const [w, h] = golden.size;
  const square = (name: string, half: number) =>
    `<img class="golden-${name}" src="assets/golden-${name}.svg" alt="" width="${2 * half}" height="${2 * half}" style="width:${((200 * half) / w).toFixed(3)}%">`;
  // The halo behind the head reaches just past the longest petals, as a share of the section's width and height.
  const halo = `--halo-x:${((100 * golden.halo) / w).toFixed(2)}%;--halo-y:${((100 * golden.halo) / h).toFixed(2)}%`;
  return `<div class="golden" aria-hidden="true" style="${halo}">
        <img class="golden-section" src="assets/golden-section.svg" alt="" width="${w}" height="${h}">
        ${square("flower", golden.flower)}
        ${square("hole", golden.hole)}
      </div>`;
}

// The card and its explanation share these buttons, so the paper is one click away in both.
function actions(p: (typeof catalog)[number], shareId: string) {
  const title = esc(p.title);
  const share = sharePopover(p, title, shareId);
  return `<div class="card-footer actions">
        <a class="read" href="${p.html}" target="_blank" rel="noopener" aria-label="Read paper: ${title}, opens in a new tab">${icon("BookOpen")}<span>Read<span class="more"> paper</span></span></a>
        <a class="badge" data-variant="outline" aria-label="Open PDF of ${title}, opens in a new tab" title="Open PDF · ${fileSize(p.pdf)}" href="${p.pdf}" target="_blank" rel="noopener">${icon("FileText")}PDF</a>
        <a class="badge" data-variant="outline" aria-label="Download ZIP of ${title}" title="Download complete ZIP · ${fileSize(p.zip)}" href="${p.zip}" download="${p.slug}.zip">${icon("FileArchive")}ZIP</a>
        <a class="badge" data-variant="outline" aria-label="Download BibTeX of ${title}" title="Download the BibTeX citation" href="${p.citation}" download="${p.slug}.bib">${icon("Quote")}BibTeX</a>
        ${share.button}
      </div>
      ${share.popover}`;
}

function card(p: (typeof catalog)[number]) {
  const title = esc(p.title);
  const displayTitle = title.replace(/\b[a-zA-Z]+-[a-zA-Z]+\b/g, '<span class="term">$&</span>');
  return `<li class="card paper" data-domain="${p.domain}" data-author="${esc(p.author)}" data-keywords="${esc(p.keywords)}" id="paper-${p.slug}">
    <span class="ribbon">Preprint</span>
    <div class="card-media texture"><img src="assets/${p.slug}.svg" width="400" height="160" alt=""><span class="version">FMR v${p.revisions[0]!.fmrVersion}</span>${wantedLinks(p)}</div>
    <div class="card-body">
      <div class="card-main">
      <div class="meta"><span class="subject">${icon("Exclamation")}${esc(p.label)}</span><span class="edition"><span class="revision">Rev. ${p.revisions.length}</span><time datetime="${p.date}">${shortDate(p.date)}</time></span></div>
      <span class="badge goal">${esc(p.subfield)}</span>
      <div class="card-heading">
        <h2 class="card-title" id="title-${p.slug}">${displayTitle}</h2>
        <a class="btn read-paper" href="${p.html}" target="_blank" rel="noopener" aria-label="Read paper: ${title}, opens in a new tab">${icon("BookOpen")}<span>Read paper</span></a>
      </div>
      <a class="title-link" href="${p.html}" aria-labelledby="title-${p.slug}" data-dialog="explain-${p.slug}"></a>
      <a class="explain-open" href="#explain-${p.slug}" data-dialog="explain-${p.slug}" aria-haspopup="dialog">${icon("List")}<span>Explained in ${p.prospect.steps.length} illustrated steps</span>${icon("ArrowRight")}</a>
      <h3 class="context-head">${icon("Info")}Context:</h3>
      <p class="card-context">${withMath(p.context)}</p>
      ${problemPanel(p.slug, p.problem)}
      <h3 class="solution">${icon("CircleCheck")}Proven answer:</h3>
      <p class="card-verdict">${withMath(p.verdict).replace(/^(Yes|No)\./, "<strong>$1.</strong>")}</p>
      <p class="card-description">${withMath(p.summary)}</p>
      <h3 class="applications-head">${icon("Lightbulb")}Possible real-world applications:</h3>
      <p class="applications-lead">${withMath(p.applicationsLead)}</p>
      <ul class="card-applications">${p.applications.map((a) => `<li><strong>${esc(a.field)}:</strong> ${withMath(a.text)}</li>`).join("")}</ul>
      </div>
      <div class="card-end">
      ${revisionHistory(p.revisions)}
      ${actions(p, "share-" + p.slug)}
      </div>
    </div>
  </li>`;
}

const paperLicense = "https://creativecommons.org/licenses/by/4.0/";
// Three cards under the title invite mathematicians to propose research, champion a preprint or review a preprint, in
// the order the user set. Each card is a link to its terms in About, through its title, which covers the card; its
// email link, whose subject names the request, lies above that cover in the top right corner.
const involvement = [
  {
    icon: "Flask",
    title: "Research with FMR",
    text: "<strong>Collaborate with me</strong> on your research project. We use FMR to find novel solutions, at my expense, and you become the <strong>primary author</strong>.",
    section: "research",
  },
  {
    icon: "Medal",
    title: "Champion a preprint",
    text: "<strong>Become the second author.</strong> Verify a preprint, write a <strong>professional review</strong> of two or more pages and champion it publicly.",
    section: "champions",
  },
  {
    icon: "PenPage",
    title: "Review a preprint",
    text: "Send me your <strong>feedback or questions</strong> on any preprint. If you wish, I <strong>publish your review here</strong> and you leave a mark with your name.",
    section: "feedback",
  },
] as const;
const involve = `<aside class="involve" aria-label="Get involved">
          <ul class="involve-cards">
            ${involvement
              .map(
                (w) => `<li class="involve-card">
              <h2><span class="involve-icon">${icon(w.icon)}</span><a class="involve-link" href="#about-${w.section}" data-about="${w.section}">${w.title}</a></h2>
              <a class="involve-mail" href="${mailto(w.title)}">Email me</a>
              <p>${w.text}</p>
            </li>`,
              )
              .join("\n            ")}
          </ul>
        </aside>`;
// The user asked for this block above the footer of every page: who does the research and how to commission it. It
// follows the same block of the VAE site, in the defuss-shadcn CTA component, with the text for this site. The user asked
// for the title in quotation marks; the q element sets them, so the text itself keeps to plain punctuation.
const consult = `<section class="wrap mk-cta consult" data-variant="split" aria-labelledby="consult-title">
    <div class="mk-cta-inner">
      <div class="mk-cta-copy">
        <div class="consult-head">
          <img class="consult-portrait" src="assets/aron-homberg.jpg" width="400" height="400" alt="Portrait of Aron Homberg" loading="lazy">
          <h2 class="mk-cta-title" id="consult-title"><q>FMR-enabled AI Cognition Research</q></h2>
        </div>
        <p class="mk-cta-desc">Aron is an independent, freelance AI researcher with over 25 years of professional software engineering experience. His interest in machine learning and AI began long before ChatGPT. He is an O'Reilly author (2011) and conference speaker.</p>
      </div>
      <div class="mk-cta-actions consult-actions">
        <a class="btn" data-size="lg" href="https://www.linkedin.com/in/aronhomberg/" target="_blank" rel="noopener" aria-label="Talk to Aron on LinkedIn, opens in a new tab">${logo(networks.linkedin)}Talk to Aron on LinkedIn</a>
        <p class="mk-cta-note consult-note">I offer frontier research in STEM domains for novel discoveries using FMR.</p>
      </div>
    </div>
  </section>`;
const about = aboutPages();
const host = "cognitevo.aron-homberg.de";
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
  "og:title": "Public Preprints by Aron Homberg",
  "og:description": summary,
  "og:url": site,
  "og:locale": "en_US",
  "og:image": site + "assets/preview.jpg",
  "og:image:type": "image/jpeg",
  "og:image:width": "1200",
  "og:image:height": "630",
  "og:image:alt":
    "Public Preprints. Research preprints by Aron Homberg with proofs and verification code.",
};
const jsonLD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "FMR Public Preprints",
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
        description: plain(p.verdict + " " + p.summary),
        creativeWorkStatus: "Preprint",
        version: p.revisions.length,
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
  <title>Public Preprints | ${framework}</title>
  <meta name="description" content="${esc(summary)}">
  <meta name="keywords" content="${esc(keywords)}">
  <meta name="theme-color" content="#fafbfc">
  <meta name="author" content="Aron Homberg">
  <link rel="canonical" href="${site}">
  ${Object.entries(preview)
    .map(([property, content]) => `<meta property="${property}" content="${esc(content)}">`)
    .join("\n  ")}
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/svg+xml" href="assets/cognitevo-logo.svg">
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
      <nav class="site-nav" aria-label="Main">
        <a class="selected" href="#papers" aria-current="page">Papers</a>
        ${aboutLinks(about)}
      </nav>
      <span class="separator js-only" aria-hidden="true"></span>
      <button type="button" class="btn square js-only" id="theme" data-variant="ghost" data-size="icon" aria-label="Use dark theme" title="Use dark theme">${icon("Moon", "moon")}${icon("Sun", "sun")}</button>
    </div>
  </header>
  <main>
    <div class="stage">
    <div class="hero texture">
      <div class="spectrum" aria-hidden="true"><img src="assets/spectrum.svg" alt="" width="1000" height="370" fetchpriority="high"></div>
      ${goldenLayers()}
      <div class="wrap intro">
        <p class="eyebrow">Results of the Formal Metaframework for Reasoning (FMR)</p>
        <h1>Public Preprints</h1>
        <form id="finder" role="search" class="js-only">
          ${icon("Search")}
          <input class="input" type="search" id="query" name="q" placeholder="Search papers" aria-label="Search papers" aria-controls="catalog" autocomplete="off" spellcheck="false" maxlength="${queryLimit}" enterkeyhint="search">
          <kbd id="shortcut" aria-hidden="true" class="kbd">/</kbd>
          <button type="button" id="clear" hidden aria-label="Clear search">${icon("X")}</button>
        </form>
        ${involve}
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
    ${aboutView(about)}
  </main>

  ${catalog.map((p) => sourceDialog(p.slug, p.domain)).join("\n")}
  ${catalog.map(wantedDialogs).join("\n")}
  ${catalog.map((p) => explainDialog(p, actions(p, "share-explain-" + p.slug), figures)).join("\n")}
  ${capabilityDialog()}
  ${consult}
  <footer class="wrap bar">
    <span>© ${Math.max(...catalog.map((p) => Number(p.date.slice(0, 4))))} Aron Homberg · Papers licensed under <a href="${paperLicense}" target="_blank" rel="license noopener noreferrer">CC BY 4.0</a></span>
    <p class="made-with"><a href="https://vae.defuss.org" target="_blank" rel="noopener">Engineered with VAE</a></p>
    <nav aria-label="Footer"><a href="citations.bib" download>Export BibTeX</a><a href="#top">Back to top</a></nav>
  </footer>
</body>
</html>
`;

out(".nojekyll", "");
out("CNAME", host + "\n");
// VERIFIED: (scripts/check-browser.ts) GitHub Pages answers a missing path with 404.html, and so does scripts/serve.ts.
// A revision may rename its files, so this page forwards the names of earlier revisions to the current files. Links
// shared before the update keep working without copies of old files beside the sealed paper folders.
const moved = Object.fromEntries(
  papers.flatMap((p) =>
    Object.entries(p.moved).map(([from, to]) => [
      `/papers/${p.slug}/${from}`,
      `/papers/${p.slug}/${to}`,
    ]),
  ),
);
out(
  "404.html",
  `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Not found | Cognitevo</title>
<script>
const moved = ${JSON.stringify(moved)};
const from = Object.keys(moved).find((path) => location.pathname.endsWith(path));
if (from) location.replace(location.pathname.slice(0, -from.length) + moved[from] + location.search + location.hash);
</script>
</head>
<body>
<main>
<h1>Page not found</h1>
<p><a href="/">Back to the papers</a></p>
</main>
</body>
</html>
`,
);
out("index.html", html);
out("style.css", componentStyles() + "\n" + read("src/style.css"));
out("directory.js", main + "\n");
// The chart runtime is a file of its own, which the page loads only when a chart comes near the window.
out("runtime.js", (await bundle("src/runtime.ts", true)) + "\n");
out("charts.js", (await bundle("src/charts.ts", true)) + "\n");
out("graph.js", (await bundle("src/graph.ts", true)) + "\n");
out("graph.css", graphStyles());
out(smuFile, smuPage());
out("assets/defuss-LICENSES.txt", notices());
out("problem-origins.json", JSON.stringify(origins, null, 2) + "\n");
// The prospect itself stays in the archive; the catalog names its path.
out(
  "papers.json",
  JSON.stringify(
    // Machine-readable text carries the math as plain characters, not TeX.
    catalog.map((p) => ({
      ...p,
      prospect: undefined,
      problem: plain(p.problem),
      context: plain(p.context),
      verdict: plain(p.verdict),
      summary: plain(p.summary),
      applicationsLead: plain(p.applicationsLead),
      applications: p.applications.map((a) => ({ ...a, text: plain(a.text) })),
    })),
    null,
    2,
  ) + "\n",
);
out("citations.bib", catalog.map((p) => read("docs/" + p.citation).trim()).join("\n\n") + "\n");
out(
  "llms.txt",
  "# FMR Public Preprints\n\n" +
    catalog
      .map(
        (p) =>
          `- [${p.title}](${p.html}): ${p.author}, ${p.date} (preprint, rev. ${p.revisions.length}). ${plain(p.problem)} ${plain(p.verdict)} ${plain(p.summary)} [PDF](${p.pdf}) · [ZIP](${p.zip}) · [BibTeX](${p.citation}) · [Markdown guide](${p.prospectPath})`,
      )
      .join("\n") +
    `\n\n[Problem statements and references](problem-origins.json)\n\nThe papers are licensed under [CC BY 4.0](${paperLicense}).\n`,
);
// The user asked to let every crawler read the site. Without the file a crawler assumes the same, but some ask for it
// first and log its absence as an error.
cpSync("src/robots.txt", "docs/robots.txt");

// The GitHub Pages tree stays canonical. The host serves a byte-identical copy.
rmSync("dist", { recursive: true, force: true });
cpSync("docs", "dist", { recursive: true });
console.log("Built " + count + " papers in docs/ and dist/");
