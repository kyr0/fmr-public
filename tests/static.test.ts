import { expect, test } from "bun:test";
import { Window } from "happy-dom";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import origins from "../src/origins.json";
import catalog from "../src/papers.json";
import { domains, isDomain } from "../src/catalog.ts";
import { shortDate } from "../scripts/markup.ts";
import { textOf } from "../scripts/math.ts";
import { readProspect } from "../scripts/prospect.ts";

const site = new Window({
  url: "https://example.test/fmr/index.html",
  settings: {
    disableJavaScriptFileLoading: true,
    disableJavaScriptEvaluation: true,
    disableCSSFileLoading: true,
    disableIframePageLoading: true,
  },
});
const html = readFileSync("docs/index.html", "utf8");
const doc = site.document;
doc.write(html);
// Each paper's guide, sealed in its archive, from which the site takes its card text and its explanation.
const prospects = new Map(catalog.map((p) => [p.slug, readProspect(p.slug)]));
const hash = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");

test("initial document contains the complete directory without running JS", () => {
  const ids = Array.from(doc.querySelectorAll("[id]"), (el) => el.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(doc.querySelectorAll("li.paper")).toHaveLength(catalog.length);
  expect(doc.querySelectorAll(".filters button")).toHaveLength(Object.keys(domains).length + 1);
  expect(doc.querySelectorAll("#about .about-body > h3").length).toBeGreaterThanOrEqual(9);
  // The About text is served as written, with the metrics filled in where it marks them.
  for (const part of readFileSync("src/about.html", "utf8")
    .trim()
    .split(/<!-- [^>]+ -->/))
    expect(html).toContain(part.trim());
  expect(doc.querySelector(".site-nav a[data-about]")?.getAttribute("href")).toBe(
    "#about-page-vision",
  );
});

test("all rendered paths are portable and resolve, including inline icons", () => {
  for (const element of doc.querySelectorAll("[href]:not([rel=canonical]),[src]")) {
    const ref = element.getAttribute("href") || element.getAttribute("src")!;
    if (ref.startsWith("#")) {
      expect(doc.getElementById(ref.slice(1))).not.toBeNull();
      continue;
    }
    if (ref.startsWith("https://")) {
      expect(element.getAttribute("target")).toBe("_blank");
      expect(element.getAttribute("rel")).toContain("noopener");
      expect([
        "www.grad.hr",
        "doi.org",
        "arxiv.org",
        "ccj.pku.edu.cn",
        "drops.dagstuhl.de",
        "www.combinatorics.org",
        "www.renyi.hu",
        // References that the guides of the later revisions add.
        "lean-lang.org",
        "personal.math.ubc.ca",
        "creativecommons.org",
        "x.com",
        "www.linkedin.com",
        // The user asked to name defuss-vae in About, which links to its repository.
        "github.com",
        "bsky.app",
        "wa.me",
        "t.me",
      ]).toContain(new URL(ref).hostname);
      expect(ref).not.toContain("utm_");
      continue;
    }
    // The author's address is the only one on the site, always with a subject that names the request.
    if (ref.startsWith("mailto:") && !ref.startsWith("mailto:?")) {
      expect(ref).toMatch(/^mailto:info@aron-homberg\.de\?subject=Cognitevo%3A%20[\w%.!~*'()-]+$/);
      continue;
    }
    if (ref.startsWith("mailto:?")) {
      // The share mail leaves the recipient to the reader and names no address.
      expect(ref).not.toContain("@");
      continue;
    }
    expect(ref).not.toMatch(/^(?:[a-z]+:|\/|\.\.\/)/i);
    expect(existsSync("docs/" + ref.split("#")[0])).toBe(true);
  }
  const css = readFileSync("docs/style.css", "utf8");
  for (const match of css.matchAll(/url\(["']?([^)"']+)["']?\)/g)) {
    expect(existsSync("docs/" + match[1])).toBe(true);
  }
  expect(html).not.toContain("defuss.org");
  expect(readFileSync("docs/CNAME", "utf8")).toBe("cognitevo.aron-homberg.de\n");
  expect(existsSync("docs/.nojekyll")).toBe(true);
});

test("paper, PDF and ZIP are independent links to matching artifacts", () => {
  for (const paper of catalog) {
    const el = doc.querySelector("#paper-" + paper.slug)!;
    if (!isDomain(paper.domain)) throw new Error("Unknown domain");
    expect(el.querySelector(".subject")?.textContent).toBe(domains[paper.domain]);
    expect(el.querySelector(".ribbon")?.textContent).toBe("Preprint");
    expect(el.querySelector("time")?.getAttribute("datetime")).toBe(paper.date);
    const links = el.querySelectorAll(".title-link, .actions a[href]:not(.read)");
    expect(links).toHaveLength(4);
    const folder = "papers/" + paper.slug;
    expect(links[0].getAttribute("href")).toBe(folder + "/" + paper.html);
    // With the script, the card opens the explanation; the footer link reads the paper directly.
    expect(links[0].getAttribute("data-dialog")).toBe("explain-" + paper.slug);
    expect(el.querySelector(".actions a.read")?.getAttribute("href")).toBe(
      links[0].getAttribute("href"),
    );
    // The card link takes its name from the title, which stays plain text so that it can be selected.
    expect(doc.getElementById(links[0].getAttribute("aria-labelledby")!)?.textContent).toBe(
      paper.title,
    );
    expect(links[1].getAttribute("href")).toBe(folder + "/" + paper.pdf);
    // The paper and its PDF open in a new tab, so the directory stays where the reader left it.
    expect(links[1].getAttribute("target")).toBe("_blank");
    expect(el.querySelector(".actions a.read")?.getAttribute("target")).toBe("_blank");
    expect(links[1].textContent).toBe("PDF");
    expect(links[2].getAttribute("href")).toBe(folder + ".zip");
    expect(links[2].getAttribute("download")).toBe(paper.slug + ".zip");
    expect(links[2].textContent).toBe("ZIP");
    // The BibTeX button downloads the citation that the archive itself carries.
    expect(links[3].textContent).toBe("BibTeX");
    expect(links[3].getAttribute("href")).toBe(folder + "/" + paper.citation);
    expect(links[3].getAttribute("download")).toBe(paper.slug + ".bib");
    expect(readFileSync("docs/" + folder + "/" + paper.citation, "utf8")).toContain("@");
    expect(hash("docs/" + folder + ".zip")).toBe(paper.sha256);
    expect(readFileSync("docs/" + folder + "/" + paper.html, "utf8")).toContain(paper.title);
    expect(
      readFileSync("docs/" + folder + "/" + paper.pdf)
        .subarray(0, 5)
        .toString(),
    ).toBe("%PDF-");
  }
});

test("metadata, combined BibTeX and machine-readable index match the cards", () => {
  const jsonLD = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!);
  const items = JSON.parse(readFileSync("docs/papers.json", "utf8"));
  const citations = readFileSync("docs/citations.bib", "utf8");
  const license = "https://creativecommons.org/licenses/by/4.0/";
  expect(doc.querySelector("footer a[rel~=license]")!.getAttribute("href")).toBe(license);
  expect(jsonLD.mainEntity.numberOfItems).toBe(catalog.length);
  expect(items).toHaveLength(catalog.length);
  for (const [i, p] of catalog.entries()) {
    expect(items[i].title).toBe(p.title);
    expect(jsonLD.mainEntity.itemListElement[i].item.url).toBe(items[i].html);
    expect(jsonLD.mainEntity.itemListElement[i].item.license).toBe(license);
    expect(citations).toContain(readFileSync("docs/" + items[i].citation, "utf8").trim());
    expect(readFileSync("docs/llms.txt", "utf8")).toContain(p.title);
  }
});

test("search results and link previews describe the site at its public address", () => {
  const meta = (key: string) =>
    doc.querySelector(`meta[name="${key}"],meta[property="${key}"]`)?.getAttribute("content") ?? "";
  const site = `https://${readFileSync("docs/CNAME", "utf8").trim()}/`;
  expect(doc.querySelector("link[rel=canonical]")!.getAttribute("href")).toBe(site);
  expect(meta("og:url")).toBe(site);
  // Search engines cut longer descriptions.
  expect(meta("description").length).toBeLessThanOrEqual(160);
  expect(meta("og:description")).toBe(meta("description"));
  for (const label of Object.values(domains))
    expect(meta("keywords")).toContain(label.toLowerCase());
  expect(meta("og:title")).not.toBe("");
  expect(meta("twitter:card")).toBe("summary_large_image");
  expect(meta("og:image")).toStartWith(site);
  const image = readFileSync("docs/" + meta("og:image").slice(site.length));
  // The frame header of a baseline JPEG holds its height and width.
  const frame = image.indexOf(Buffer.from([0xff, 0xc0]));
  expect(image.readUInt16BE(frame + 5)).toBe(Number(meta("og:image:height")));
  expect(image.readUInt16BE(frame + 7)).toBe(Number(meta("og:image:width")));
});

test("average badges and About use the same timed cohort", () => {
  const publication = JSON.parse(readFileSync("docs/session.json", "utf8"));
  for (const slug of publication.paperSlugs) {
    const badge = doc.querySelector("#paper-" + slug + " a.average")!;
    expect(badge.textContent).toBe("~4h avg.");
    expect(badge.getAttribute("aria-label")).toContain("Average research time per paper");
    expect(badge.getAttribute("data-about")).toBe("numbers");
  }
  const section = doc.querySelector("#about-page-science .research-session")!;
  expect(section.querySelector(".session-date")?.textContent).toBe("METRICS");
  expect(section.querySelector("h3")?.textContent).toBe("Cognitevo in numbers");
  expect(Array.from(section.querySelectorAll(".session-facts dd"), (el) => el.textContent)).toEqual(
    ["3", "12h 28m", "4h 09m"],
  );
  expect(publication).toMatchObject({
    papers: 3,
    active: 44856,
    elapsed: 86480,
    meanSeconds: 14952,
  });
  expect(section.querySelector("details, .timeline")).toBeNull();
  for (const name of [
    "index.html",
    "papers.json",
    "session.json",
    "llms.txt",
    "problem-origins.json",
  ]) {
    expect(readFileSync("docs/" + name, "utf8")).not.toMatch(
      /tokens?|o200k|12h 28m shared|31 exchanges|How the figures were calculated|Three preprints in just over 24 hours/i,
    );
  }
  expect(readdirSync("docs", { recursive: true })).not.toContainEqual(
    expect.stringMatching(/Proof-session-intervals/i),
  );
});

test("each card names its subfield above the title and labels the result as the proven answer", () => {
  for (const p of catalog) {
    const title = doc.querySelector("#paper-" + p.slug + " .card-title")!;
    const badge = title.previousElementSibling!;
    expect(badge.className).toBe("badge goal");
    // The user asked for a short badge that names the subfield; the explanation keeps the question as its heading. The
    // browser check makes sure that each badge keeps to one line on a phone.
    expect(badge.textContent).toBe(prospects.get(p.slug)!.subfield);
    expect(doc.getElementById("explain-" + p.slug + "-title")?.textContent).toBe(
      prospects.get(p.slug)!.question,
    );
    const result = doc.querySelector("#paper-" + p.slug + " .card-description")!;
    const heading = result.previousElementSibling!;
    expect(heading.matches("h3.solution")).toBe(true);
    expect(heading.textContent).toBe("Proven answer:");
    expect(heading.querySelector("use")!.getAttribute("href")).toBe("#i-CircleCheck");
    expect(result.textContent).toBe(textOf(prospects.get(p.slug)!.answer));
  }
});

// The user set the order and wording of the ways to take part, asked for them as three cards under the search, each
// with an icon, and for drawn icons instead of emojis on the calls to action.
test("the hero cards offer research, championing and reviews in order, each with its icon and links", () => {
  const items = Array.from(doc.querySelectorAll(".intro .involve .involve-card"));
  expect(items.map((li) => li.querySelector("h2")!.textContent)).toEqual([
    "Research with FMR",
    "Champion a preprint",
    "Review a preprint",
  ]);
  expect(doc.querySelector("#finder ~ .involve")).not.toBeNull();
  // Each card mails its own request, and its title is the link to its terms, which covers the card.
  expect(items.map((li) => li.querySelector("h2 > a.involve-link")!.textContent)).toEqual(
    items.map((li) => li.querySelector("h2")!.textContent),
  );
  // The row has no heading of its own and the cards no footer.
  expect(doc.querySelectorAll(".involve h2")).toHaveLength(items.length);
  expect(doc.querySelector(".involve-links")).toBeNull();
  expect(
    items.map((li) =>
      decodeURIComponent(li.querySelector('a[href^="mailto:"]')!.getAttribute("href")!),
    ),
  ).toEqual(
    items.map((li) =>
      expect.stringContaining("subject=Cognitevo: " + li.querySelector("h2")!.textContent),
    ),
  );
  expect(items.map((li) => li.querySelector("a[data-about]")!.getAttribute("data-about"))).toEqual([
    "research",
    "champions",
    "feedback",
  ]);
  expect(items.map((li) => li.querySelector(".involve-icon use")!.getAttribute("href"))).toEqual([
    "#i-Flask",
    "#i-Medal",
    "#i-PenPage",
  ]);
  const champion = items[1]!.textContent!.replace(/\s+/g, " ");
  expect(champion).toContain("Become the second author. You can champion a preprint by");
  expect(items[1]!.querySelector("p strong")!.textContent).toBe("Become the second author.");
  expect(items[2]!.textContent).toContain(
    "publish your review here and leave a mark with your name.",
  );
  for (const id of ["i-Flask", "i-Medal", "i-PenPage"])
    expect(doc.getElementById(id)).not.toBeNull();
  // The calls to action and their process dialogs show the same icons, and no emoji is left.
  for (const [kind, name] of [
    ["champion", "Medal"],
    ["reviews", "PenPage"],
  ]) {
    const links = doc.querySelectorAll(`.wanted[data-wanted="${kind}"]`);
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.querySelector("use")!.getAttribute("href")).toBe("#i-" + name);
      const process = doc.getElementById(link.getAttribute("data-dialog")!)!;
      expect(process.querySelector(".process-paper use")!.getAttribute("href")).toBe("#i-" + name);
    }
  }
  expect(html).not.toMatch(/\p{Emoji_Presentation}/u);
});

// The user asked for the degree requirement in the process dialogs and About, and later to drop it from the hero.
test("About states the degree that reviewers and champions need, the hero does not", () => {
  expect(doc.querySelector(".involve")!.textContent).not.toContain("degree");
  // The text of each terms section, up to the next heading.
  for (const id of ["about-feedback", "about-champions"]) {
    const parts: string[] = [];
    let el = doc.getElementById(id)!.nextElementSibling;
    while (el && !/^H[2-4]$/.test(el.tagName)) {
      parts.push(el.textContent!);
      el = el.nextElementSibling;
    }
    expect(parts.join(" ").replace(/\s+/g, " ")).toContain("bachelor's degree in mathematics");
  }
});

// The user asked for the possible real-world applications under the proven answer, one sentence each; the guides of
// the later revisions, integrated as published, may add a second sentence on an application's assumptions.
test("each card lists possible real-world applications under its proven answer, led by their field", () => {
  for (const p of catalog) {
    const answer = doc.querySelector("#paper-" + p.slug + " .card-description")!;
    const head = answer.nextElementSibling!;
    expect(head.matches("h3.applications-head")).toBe(true);
    expect(head.textContent).toBe("Possible real-world applications:");
    // One sentence on the general use introduces the list.
    const lead = head.nextElementSibling!;
    expect(lead.matches("p.applications-lead")).toBe(true);
    expect(lead.textContent).toBe(textOf(prospects.get(p.slug)!.applicationsLead));
    // Revision 6 guides end the lead with a full stop instead of a colon.
    expect(lead.textContent).toMatch(/^[^!?]+[:.]$/);
    expect(lead.textContent!.slice(0, -1)).not.toMatch(/[.!?] [A-Z]/);
    const items = Array.from(
      lead.nextElementSibling!.querySelectorAll("li"),
      (li) => li.textContent,
    );
    const listed = prospects.get(p.slug)!.applications;
    expect(items).toEqual(listed.map((a) => `${a.field}: ${textOf(a.text)}`));
    // The guides of the later revisions may add a sentence on an application's assumptions; each ends a sentence.
    for (const a of listed) expect(a.text).toMatch(/\.$/);
  }
});

// The user asked for a "Context:" section under each card's title that explains the basic terms, from the guide.
test("each card explains its title's terms under a Context heading, between the title and the problem", () => {
  for (const p of catalog) {
    const title = doc.querySelector("#paper-" + p.slug + " .card-title")!;
    const link = title.nextElementSibling!;
    const head = link.nextElementSibling!;
    expect(head.matches("h3.context-head")).toBe(true);
    expect(head.textContent).toBe("Context:");
    expect(head.nextElementSibling!.matches("p.card-context")).toBe(true);
    expect(head.nextElementSibling!.textContent).toBe(textOf(prospects.get(p.slug)!.context));
    expect(head.nextElementSibling!.nextElementSibling!.matches(".problem")).toBe(true);
  }
});

// The user asked to remove em dashes and similar typographic symbols from the site's own text. The sealed papers keep
// theirs.
test("the site's own text uses plain dashes, quotes and apostrophes", () => {
  // The user asked to integrate the guides of later revisions as published, so they keep their typography like the
  // papers, and the build converts the text that the site takes from them.
  for (const file of [
    "docs/index.html",
    "docs/404.html",
    "docs/llms.txt",
    "docs/papers.json",
    "docs/problem-origins.json",
  ])
    expect(readFileSync(file, "utf8")).not.toMatch(/[\u2013\u2014\u2018\u2019\u201c\u201d\u2026]/);
});

// The AI disclosures of later revisions name no FMR version, so the guide's version of the original work decides.
test("each illustration names the FMR version of the original work, as the guide states it", () => {
  for (const p of catalog) {
    const guide = prospects.get(p.slug)!;
    const note = doc.querySelector("#paper-" + p.slug + " .card-media .version")!;
    expect(note.textContent).toBe("FMR v" + guide.fmrVersionUsed);
    expect(p.revisions[0]!.fmrVersion).toBe(guide.fmrVersionUsed);
    // The catalog repeats the guide's release history.
    expect(p.revisions).toEqual(guide.revisions);
  }
});

test("the 404 page forwards every file name of an earlier revision to the current file", () => {
  const page = readFileSync("docs/404.html", "utf8");
  const moved = JSON.parse(page.match(/const moved = (\{.*\});/)![1]!);
  for (const p of catalog)
    for (const [from, to] of Object.entries(p.moved)) {
      expect(moved[`/papers/${p.slug}/${from}`]).toBe(`/papers/${p.slug}/${to}`);
      expect(existsSync(`docs/papers/${p.slug}/${to}`)).toBe(true);
      expect(existsSync(`docs/papers/${p.slug}/${from}`)).toBe(false);
    }
});

test("each card lists its revisions in a collapsed timeline and names the current one beside its date", () => {
  for (const p of catalog) {
    const card = doc.querySelector("#paper-" + p.slug)!;
    const history = card.querySelector("details.revisions")!;
    expect(history.hasAttribute("open")).toBe(false);
    expect(history.querySelector("summary")!.textContent).toBe("Revision history");
    const items = [...history.querySelectorAll("ol.timeline > li.timeline-item")];
    expect(items).toHaveLength(p.revisions.length);
    for (const [i, r] of p.revisions.entries()) {
      expect(items[i]!.querySelector(".timeline-title")!.textContent).toBe(
        "Rev. " + (i + 1) + " · FMR v" + r.fmrVersion,
      );
      expect(items[i]!.querySelector(".timeline-description")!.textContent).toBe(r.note);
      expect(items[i]!.querySelector("time")!.getAttribute("datetime")).toBe(r.date);
    }
    expect(items.at(-1)!.querySelector(".timeline-dot")!.getAttribute("data-variant")).toBe(
      "active",
    );
    expect(p.revisions.at(-1)!.date).toBe(p.date);
    const revision = card.querySelector(".meta .edition .revision")!;
    expect(revision.textContent).toBe("Rev. " + p.revisions.length);
    expect(revision.nextElementSibling!.getAttribute("datetime")).toBe(p.date);
    expect(card.querySelector(".card-footer .revision")).toBeNull();
  }
});

test("source panels distinguish the two documented cases from the independent optimization result", () => {
  expect(doc.querySelectorAll(".source-dialog")).toHaveLength(3);
  // Every source is cited, and every citation names a known source.
  const cited = new Set(
    origins.papers.flatMap((o) => [
      ...o.references.map((r) => r.source),
      ...(o.primaryProblemSource ? [o.primaryProblemSource] : []),
    ]),
  );
  expect(new Set(Object.keys(origins.sources))).toEqual(cited);
  expect(JSON.parse(readFileSync("docs/problem-origins.json", "utf8"))).toEqual(origins);
  const items = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!)
    .mainEntity.itemListElement;
  for (const [i, p] of catalog.entries()) {
    const origin = origins.papers.find((o) => o.id === p.slug)!;
    const panel = doc.querySelector("#paper-" + p.slug + " .problem")!;
    expect(panel.querySelector("p")!.textContent).toBe(
      textOf(prospects.get(p.slug)!.problem.statement),
    );
    const heading = panel.querySelector("h3")!.textContent;
    expect(heading).toBe(
      p.slug === "binary-probes" ? "Problem statement:" : "Open problem statement:",
    );
    expect(doc.querySelector("#paper-" + p.slug + " .subject use")!.getAttribute("href")).toBe(
      "#i-Exclamation",
    );
    expect(panel.querySelector("h3 use")!.getAttribute("href")).toBe(
      p.slug === "binary-probes" ? "#i-Zap" : "#i-Question",
    );
    const id = panel.querySelector("button")!.getAttribute("aria-controls")!;
    expect(panel.querySelector("a.no-js")!.getAttribute("href")).toBe("#" + id);
    const dialog = doc.getElementById(id)!;
    expect(dialog.textContent).not.toContain(String.fromCharCode(96));
    expect(dialog.querySelector("h3")!.textContent).toBe(p.title);
    expect(dialog.querySelector(".research-link")!.getAttribute("target")).toBe("_blank");
    expect(dialog.querySelector(".research-link")!.getAttribute("href")).toBe(
      origin.files.questionInPaper,
    );
    expect(items[i].item.citation).toHaveLength(origin.references.length);
    const refs = dialog.querySelectorAll(".references li");
    expect(refs).toHaveLength(origin.references.length);
    for (const [j, ref] of origin.references.entries()) {
      const src = origins.sources[ref.source as keyof typeof origins.sources];
      expect(refs[j].querySelector("h4 a")!.getAttribute("href")).toBe(src.url);
      // A reference may cite another part of a shared source than the source record names.
      expect(refs[j].textContent).toContain((ref as { locator?: string }).locator ?? src.locator);
      for (const author of src.authors) expect(refs[j].textContent).toContain(author);
      if (src.doiUrl) expect(refs[j].querySelector(".doi")!.getAttribute("href")).toBe(src.doiUrl);
    }
    for (const kind of ["pdf", "html", "zip"] as const) {
      const file = origin.files[kind];
      expect(file.path).toBe("papers/" + p.slug + (kind === "zip" ? ".zip" : "/" + p[kind]));
      expect(hash("docs/" + file.path)).toBe(file.sha256);
    }
  }
  expect(doc.querySelector("#sources-binary-probes")!.textContent).toContain("calibration problem");
  expect(doc.querySelector("#sources-ramsey-c4")!.textContent).toContain("Problem 7.5");
  expect(doc.querySelector("#sources-ramsey-c4")!.textContent).toContain("Question 3");
  expect(doc.querySelector("#sources-singer-c59")!.textContent).toContain("Slide 32");
});

test("short dates do not depend on the platform's locale data", () => {
  expect(shortDate("2024-09-19")).toBe("19 Sept 2024");
  expect(shortDate("2025-03")).toBe("Mar 2025");
});

test("the hosted mirror has exactly the same bytes as GitHub Pages", () => {
  const list = (dir: string) =>
    readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => (entry.parentPath + "/" + entry.name).slice(dir.length + 1))
      .sort();
  const files = list("docs");
  expect(list("dist")).toEqual(files);
  for (const file of files) expect(hash("docs/" + file)).toBe(hash("dist/" + file));
});

// The user saw **none of length 25** with its asterisks in an explanation: bold that wraps math stayed unread.
test("the explanations render the guides' Markdown, also where bold wraps math", () => {
  for (const p of catalog) {
    const steps = doc.querySelectorAll("#explain-" + p.slug + " .explain-steps li");
    expect(steps.length).toBe(prospects.get(p.slug)!.steps.length);
    for (const step of steps) expect(step.textContent).not.toMatch(/\*\*|`|\]\(/);
  }
  const bold = Array.from(doc.querySelectorAll("#explain-singer-c59 strong"), (b) => b.textContent);
  expect(bold).toContain("none of length 25");
});

test("each paper's explanation shows the steps and drawings of its prospect on the site's own panel", () => {
  for (const paper of catalog) {
    const prospect = prospects.get(paper.slug)!;
    const modal = doc.getElementById("explain-" + paper.slug)!;
    expect(modal.tagName).toBe("DIALOG");
    expect(modal.querySelector(".dialog-title")?.textContent).toBe(prospect.question);
    expect(modal.querySelector(".dialog-titles .badge")?.textContent).toBe("In everyday language");
    // Vertical steps on the left, one figure per step on the right, the first step current.
    const steps = modal.querySelectorAll(".steps[data-orientation=vertical] > .step");
    const figures = modal.querySelectorAll(".explain-figure");
    expect(steps).toHaveLength(prospect.steps.length);
    expect(figures).toHaveLength(steps.length);
    expect(steps[0]!.getAttribute("aria-current")).toBe("step");
    for (const [i, step] of prospect.steps.entries()) {
      expect(steps[i]!.querySelector(".step-title")?.textContent).toBe(step.title);
      expect(steps[i]!.querySelectorAll(".step-description p")).toHaveLength(
        step.paragraphs.length,
      );
      const img = figures[i]!.querySelector("img")!;
      expect(img.getAttribute("src")).toBe(`assets/explain/${paper.slug}-${i + 1}.svg`);
      expect(img.getAttribute("alt")).toBe(step.alt);
      // The figure label is bold, the rest of the caption plain, with its values as math.
      const caption = figures[i]!.querySelector("figcaption")!;
      expect(caption.textContent).toBe(textOf(step.caption));
      expect(caption.querySelector("strong")?.textContent).toBe(`Figure ${i + 1}.`);
      expect(caption.querySelectorAll("strong")).toHaveLength(1);
      if (/\$\d/.test(step.caption)) expect(caption.querySelector(".math")).not.toBeNull();
      // The drawing is the archived one without its white background, so the panel's gradient shows through.
      const drawing = readFileSync(`docs/papers/${paper.slug}/${step.figure}`, "utf8");
      const shown = readFileSync("docs/" + img.getAttribute("src"), "utf8");
      expect(drawing.replace(/<rect width="\d+" height="\d+" fill="#ffffff"\/>/, "")).toBe(shown);
      expect(shown).not.toBe(drawing);
    }
    // The explanation repeats the card's buttons, with a share popover of its own.
    const card = doc.getElementById("paper-" + paper.slug)!;
    const hrefs = (el: typeof card) =>
      Array.from(el.querySelectorAll(".actions a[href]"), (a) => a.getAttribute("href"));
    expect(hrefs(modal)).toEqual(hrefs(card));
    const share = modal.querySelector(".actions button.share")!.getAttribute("popovertarget")!;
    expect(modal.querySelector("#" + share)?.matches(".share-popover")).toBe(true);
    expect(doc.querySelectorAll("#" + share)).toHaveLength(1);
  }
});

// The user asked for the About pages in the masthead after Papers, without Discoveries and Applications, which the
// cards answer, and for the research metrics as the last section of Science.
test("the masthead links to the papers and each About page, which follow in that order", () => {
  const about = doc.getElementById("about")!;
  expect(about.textContent).not.toContain("Cogitevo");
  const links = Array.from(doc.querySelectorAll(".masthead .site-nav a"));
  expect(links.map((a) => a.textContent)).toEqual([
    "Papers",
    "Vision",
    "Get involved",
    "Science",
    "Motivation",
  ]);
  const pages = Array.from(about.querySelectorAll(".about-page"));
  expect(pages.map((p) => p.getAttribute("data-about-page"))).toEqual(
    links.slice(1).map((a) => a.getAttribute("data-about")),
  );
  for (const [i, page] of pages.entries()) {
    expect(page.querySelector(".about-title")!.textContent).toBe(links[i + 1]!.textContent);
    expect(page.querySelector(".about-subtitle")!.textContent).not.toBe("");
    // The contents list exactly the page's own headings, in order, and each entry targets its heading on the page.
    const headings = Array.from(
      page.querySelectorAll(
        ".about-body > h3[id], .about-body > h4[id], .about-body > .research-session",
      ),
    );
    const entries = Array.from(page.querySelectorAll(".about-contents a"));
    expect(entries.map((a) => a.getAttribute("href"))).toEqual(headings.map((h) => "#" + h.id));
    expect(entries.map((a) => a.textContent!.replace(/^[\d.]+/, ""))).toEqual(
      headings.map((h) => (h.matches("section") ? h.querySelector("h3")! : h).textContent),
    );
    // Each page links to its neighbours.
    const prev = page.querySelector('.about-pager a[rel="prev"]')?.getAttribute("data-about");
    const next = page.querySelector('.about-pager a[rel="next"]')?.getAttribute("data-about");
    expect(prev).toBe(pages[i - 1]?.getAttribute("data-about-page"));
    expect(next).toBe(pages[i + 1]?.getAttribute("data-about-page"));
  }
  expect(
    about.querySelector("#about-discoveries, #about-applications, [id^='about-use-']"),
  ).toBeNull();
  // The metrics close the Science page.
  const science = doc.getElementById("about-page-science")!;
  const blocks = Array.from(science.querySelector(".about-body")!.children).filter(
    (el) => !el.matches(".about-pager"),
  );
  expect(blocks.at(-1)!.id).toBe("about-numbers");
  // Every About link names a page or a section that exists, and its address targets it without the script.
  for (const a of doc.querySelectorAll("a[data-about]")) {
    const name = a.getAttribute("data-about")!;
    const target = doc.getElementById("about-" + name) ?? doc.getElementById("about-page-" + name);
    expect(target?.closest("#about")).not.toBeNull();
    expect(doc.querySelector(a.getAttribute("href")!)?.closest("#about")).not.toBeNull();
  }
});

test("the hero layers the golden section, the flower and its spiral about one pole", () => {
  const view = (name: string) =>
    readFileSync(`docs/assets/golden-${name}.svg`, "utf8")
      .match(/viewBox="([^"]+)"/)![1]!
      .split(" ")
      .map(Number);
  const [, , width, height] = view("section");
  expect(doc.querySelector(".hero .golden")?.getAttribute("aria-hidden")).toBe("true");
  for (const name of ["section", "flower", "hole"]) {
    const image = doc.querySelector(".hero .golden img.golden-" + name)!;
    expect(image.getAttribute("alt")).toBe("");
    expect(image.getAttribute("src")).toBe(`assets/golden-${name}.svg`);
    if (name === "section") continue;
    // The user asked for the flower's centre on the pole: each square layer is centred on the section's centre, and
    // takes its share of the section's width on the page.
    const [x, y, side, tall] = view(name);
    expect(side).toBe(tall!);
    expect(x! + side! / 2).toBeCloseTo(width! / 2, 1);
    expect(y! + side! / 2).toBeCloseTo(height! / 2, 1);
    expect(parseFloat(image.getAttribute("style")!.replace("width:", ""))).toBeCloseTo(
      (100 * side!) / width!,
      2,
    );
  }
});

// The prospect is the paper's sealed guide: its frontmatter agrees with the catalog, and its links resolve.
test("each paper's prospect is part of its sealed archive and agrees with the catalog", () => {
  for (const paper of catalog) {
    const folder = "docs/papers/" + paper.slug;
    const sums = readFileSync(folder + "/SHA256SUMS", "utf8");
    expect(sums).toContain(`${hash(folder + "/prospect.md")}  prospect.md`);
    const parts = readFileSync(folder + "/prospect.md", "utf8").match(
      /^---\n([\s\S]*?)\n---\n([\s\S]*)$/,
    );
    const front = Bun.YAML.parse(parts![1]!) as Record<string, any>;
    expect(front.schema).toBe("fmr-paper-prospect/2");
    expect([front.slug, front.title, front.author, front.date, front.revision]).toEqual([
      paper.slug,
      paper.title,
      paper.author,
      paper.date,
      paper.revisions.length,
    ]);
    expect(front.looking_for).toEqual(paper.lookingFor);
    // Links in the guide are relative to the paper's folder, so they resolve on the site and in the repository.
    for (const [, target] of parts![2]!.matchAll(/\]\(([^)\s]+)\)/g))
      if (!target!.startsWith("https://") && !target!.startsWith("mailto:"))
        expect(existsSync(folder + "/" + target!.split("#")[0])).toBe(true);
  }
});

// Each call to action opens a dialog with the process, an email with a subject that names the paper, and the terms.
test("each card's calls to action open the process for its paper", () => {
  for (const paper of catalog) {
    const links = doc.querySelectorAll(`#paper-${paper.slug} .card-media a.wanted`);
    expect(Array.from(links, (b) => b.getAttribute("data-wanted"))).toEqual(paper.lookingFor);
    for (const link of links) {
      const modal = doc.getElementById(link.getAttribute("data-dialog")!)!;
      expect(modal.tagName).toBe("DIALOG");
      expect(link.getAttribute("href")).toBe("#" + modal.id);
      expect(modal.querySelectorAll(".process li").length).toBeGreaterThanOrEqual(3);
      const mail = decodeURIComponent(
        modal.querySelector('a[href^="mailto:"]')!.getAttribute("href")!,
      );
      expect(mail).toEndWith(": " + paper.title);
      const section = modal.querySelector("a[data-about]")!.getAttribute("data-about");
      expect(doc.getElementById("about-" + section)?.closest(".about-page")).not.toBeNull();
    }
  }
});
