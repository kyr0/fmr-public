import { expect, test } from "bun:test";
import { Window } from "happy-dom";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import explainers from "../src/explainers.json";
import origins from "../src/origins.json";
import catalog from "../src/papers.json";
import { domains, isDomain } from "../src/catalog.ts";
import { shortDate } from "../scripts/markup.ts";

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
const hash = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");

test("initial document contains the complete directory without running JS", () => {
  const ids = Array.from(doc.querySelectorAll("[id]"), (el) => el.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(doc.querySelectorAll("li.paper")).toHaveLength(catalog.length);
  expect(doc.querySelectorAll(".filters button")).toHaveLength(Object.keys(domains).length + 1);
  expect(doc.querySelectorAll("#about-dialog .about-body > h3").length).toBeGreaterThanOrEqual(9);
  // The About text is served as written, with the papers and applications filled in where it marks them.
  for (const part of readFileSync("src/about.html", "utf8")
    .trim()
    .split(/<!-- \w+ -->/))
    expect(html).toContain(part.trim());
  expect(doc.querySelector(".no-js")?.getAttribute("href")).toBe("#about-dialog");
  expect(doc.querySelector(".dialog-title")?.textContent).toBe("About Cognitevo");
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
        "creativecommons.org",
        "x.com",
        "www.linkedin.com",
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
    const button = doc.querySelector("#paper-" + slug + " button.average")!;
    expect(button.textContent).toBe("~4h avg.");
    expect(button.getAttribute("aria-label")).toContain("Average research time per paper");
    expect(button.getAttribute("aria-controls")).toBe("about-dialog");
  }
  const section = doc.querySelector("#about-dialog .research-session")!;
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

test("each card asks its everyday question above the title and labels the result as the proven answer", () => {
  for (const p of catalog) {
    const title = doc.querySelector("#paper-" + p.slug + " .card-title")!;
    const badge = title.previousElementSibling!;
    expect(badge.className).toBe("badge goal");
    // The user asked for the title of the plain-language explanation here.
    const question = explainers[p.slug as keyof typeof explainers].question;
    expect(badge.textContent).toBe(question);
    expect(doc.getElementById("explain-" + p.slug + "-title")?.textContent).toBe(question);
    const result = doc.querySelector("#paper-" + p.slug + " .card-description")!;
    const heading = result.previousElementSibling!;
    expect(heading.matches("h3.solution")).toBe(true);
    expect(heading.textContent).toBe("Proven answer:");
    expect(heading.querySelector("use")!.getAttribute("href")).toBe("#i-CircleCheck");
    expect(result.textContent).toBe(p.summary);
  }
});

test("each illustration names the FMR version that the paper's AI disclosure states", () => {
  for (const p of catalog) {
    const note = doc.querySelector("#paper-" + p.slug + " .card-media .version")!;
    expect(note.textContent).toBe("FMR v" + p.revisions[0]!.fmrVersion);
    const paper = readFileSync("docs/papers/" + p.slug + "/" + p.html, "utf8");
    expect(paper).toContain(
      "Formal Metaframework for Reasoning (FMR) v" + p.revisions[0]!.fmrVersion + " ",
    );
    // Where the current edition's disclosure names the FMR version of its revision, the history agrees. Revision 3
    // names none; its version, v0.5.46, comes from the author.
    const named = paper.match(/with v(\d+\.\d+\.\d+) for proof review/);
    if (named) expect(p.revisions.at(-1)!.fmrVersion).toBe(named[1]!);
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
  expect(Object.keys(origins.sources)).toHaveLength(13);
  expect(JSON.parse(readFileSync("docs/problem-origins.json", "utf8"))).toEqual(origins);
  const items = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!)
    .mainEntity.itemListElement;
  for (const [i, p] of catalog.entries()) {
    const origin = origins.papers.find((o) => o.id === p.slug)!;
    const panel = doc.querySelector("#paper-" + p.slug + " .problem")!;
    expect(panel.querySelector("p")!.textContent).toBe(p.problem);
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
  expect(doc.querySelector("#sources-binary-probes")!.textContent).toContain("remains unconfirmed");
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

test("each paper has a plain-language explanation that names other papers by title", () => {
  const titles = new Map(catalog.map((p) => [p.slug, p.title]));
  for (const paper of catalog) {
    const modal = doc.getElementById("explain-" + paper.slug)!;
    expect(modal.tagName).toBe("DIALOG");
    expect(modal.querySelector(".dialog-title")?.textContent).toMatch(/\?$/);
    expect(modal.querySelector(".dialog-titles .badge")?.textContent).toBe("In everyday language");
    // Vertical steps on the left, one figure per step on the right, the first step current.
    const steps = modal.querySelectorAll(".steps[data-orientation=vertical] > .step");
    const figures = modal.querySelectorAll(".explain-figure");
    expect(steps.length).toBeGreaterThanOrEqual(5);
    expect(figures).toHaveLength(steps.length);
    expect(steps[0]!.getAttribute("aria-current")).toBe("step");
    for (const [i, figure] of Array.from(figures).entries()) {
      expect(figure.querySelector("img")?.getAttribute("src")).toBe(
        `assets/explain/${paper.slug}-${i + 1}.svg`,
      );
      expect(figure.querySelector("figcaption")?.textContent?.trim()).toBeTruthy();
    }
    // The explanation repeats the card's buttons, with a share popover of its own.
    const card = doc.getElementById("paper-" + paper.slug)!;
    const hrefs = (el: typeof card) =>
      Array.from(el.querySelectorAll(".actions a[href]"), (a) => a.getAttribute("href"));
    expect(hrefs(modal)).toEqual(hrefs(card));
    const share = modal.querySelector(".actions button.share")!.getAttribute("popovertarget")!;
    expect(modal.querySelector("#" + share)?.matches(".share-popover")).toBe(true);
    expect(doc.querySelectorAll("#" + share)).toHaveLength(1);
    const text = modal.textContent!;
    // The user asked for references by paper name, not by position in the list.
    expect(text).not.toMatch(
      /\b(first|second|third|previous|earlier|before) (problem|investigation|paper)\b/i,
    );
    expect(text).not.toContain("{paper:");
    for (const link of modal.querySelectorAll("p a[data-dialog]")) {
      const slug = link.getAttribute("data-dialog")!.replace("explain-", "");
      expect(link.textContent).toBe(`“${titles.get(slug)}”`);
      expect(link.getAttribute("href")).toBe("#explain-" + slug);
    }
  }
  expect(
    doc.querySelectorAll('#explain-binary-probes p a[data-dialog="explain-singer-c59"]'),
  ).toHaveLength(1);
});

test("About names the first three preprints, links each to its explanation and lists contents for every section", () => {
  const about = doc.getElementById("about-dialog")!;
  const text = about.textContent!;
  expect(text).toContain("My first three published research preprints");
  expect(text).not.toContain("Cogitevo");
  // One sentence per paper, with links that open its explanation and the paper itself.
  for (const paper of catalog) {
    const head = about.querySelector(`#about-paper-${paper.slug}`)!;
    expect(head.textContent).toContain(explainers[paper.slug as keyof typeof explainers].question);
    const links = head.nextElementSibling!.nextElementSibling!.querySelectorAll("a");
    expect(links[0]!.getAttribute("data-dialog")).toBe("explain-" + paper.slug);
    expect(links[1]!.getAttribute("href")).toBe(`papers/${paper.slug}/${paper.html}`);
  }
  // Five direct applications in five different fields, each opening the last step of its paper's explanation. The
  // network result is basic research and names none.
  const items = about.querySelectorAll(".about-applications li");
  expect(items).toHaveLength(5);
  const fields = Array.from(items, (li) => li.querySelector("strong")!.textContent);
  expect(new Set(fields).size).toBe(5);
  for (const li of items) {
    const link = li.querySelector("a[data-dialog]")!;
    expect(link.getAttribute("data-dialog")).not.toBe("explain-ramsey-c4");
    const steps = doc.querySelectorAll(`#${link.getAttribute("data-dialog")} .step`).length;
    expect(link.getAttribute("data-dialog-step")).toBe(String(steps - 1));
  }
  // The contents are built from the headings, so every entry has a target in the dialog.
  const entries = about.querySelectorAll(".paper-toc a[data-about-section]");
  expect(entries.length).toBeGreaterThanOrEqual(10);
  for (const a of entries) {
    const id = a.getAttribute("href")!.slice(1);
    expect(about.querySelector("#" + id)).not.toBeNull();
    expect(id).toBe("about-" + a.getAttribute("data-about-section"));
  }
});

test("the last step of every explanation is about real-life applications, each named by its field", () => {
  const counts = { "singer-c59": 3, "ramsey-c4": 0, "binary-probes": 2 };
  for (const paper of catalog) {
    const steps = doc.querySelectorAll(`#explain-${paper.slug} .step`);
    const last = steps[steps.length - 1]!;
    expect(last.querySelector(".step-title")?.textContent).toBe("Real-life applications");
    expect(last.querySelectorAll("li strong")).toHaveLength(
      counts[paper.slug as keyof typeof counts],
    );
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

// The prospect repeats the card, its explanation and its sources as Markdown with machine-readable frontmatter.
test("each paper's prospect carries its card, explanation and sources", () => {
  for (const paper of catalog) {
    const folder = "docs/papers/" + paper.slug;
    const parts = readFileSync(folder + "/prospect.md", "utf8").match(
      /^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/,
    );
    expect(parts).not.toBeNull();
    const [, yaml, body] = parts!;
    const front = Bun.YAML.parse(yaml!) as Record<string, any>;
    const origin = origins.papers.find((o) => o.id === paper.slug)!;
    const explainer = explainers[paper.slug as keyof typeof explainers];
    expect(front.schema).toBe("fmr-paper-prospect/1");
    expect([front.slug, front.title, front.author, front.date]).toEqual([
      paper.slug,
      paper.title,
      paper.author,
      paper.date,
    ]);
    expect(front.question).toBe(explainer.question);
    expect(front.problem.statement).toBe(paper.problem);
    expect(front.answer).toBe(paper.summary);
    expect(front.looking_for).toEqual(paper.lookingFor);
    expect(front.revisions.map((r: { note: string }) => r.note)).toEqual(
      paper.revisions.map((r) => r.note),
    );
    expect(front.references.map((r: { id: string }) => r.id)).toEqual(
      origin.references.map((r) => r.source),
    );
    for (const step of explainer.steps) {
      expect(body).toContain(`. ${step.title}\n`);
      expect(body).toContain(`*${step.caption}*`);
    }
    for (const ref of front.references) expect(body).toContain(`[${ref.title}](${ref.url})`);
    // Links in the body are relative to the paper's folder, so they resolve on the site and in the repository.
    for (const [, target] of body!.matchAll(/\]\(([^)\s]+)\)/g))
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
      const section = modal
        .querySelector('a[data-dialog="about-dialog"]')!
        .getAttribute("data-section");
      expect(doc.getElementById("about-" + section)?.closest("#about-dialog")).not.toBeNull();
    }
  }
});
