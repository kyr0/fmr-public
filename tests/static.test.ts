import { expect, test } from "bun:test";
import { Window } from "happy-dom";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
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
  expect(doc.querySelectorAll(".dialog-content > p")).toHaveLength(4);
  expect(doc.querySelector(".dialog-content > p")?.textContent).toMatch(/rigorous,\s+efficient/);
  expect(html).toContain(readFileSync("src/about.html", "utf8").trim());
  expect(doc.querySelector(".no-js")?.getAttribute("href")).toBe("#about-dialog");
  expect(doc.querySelector(".dialog-title")?.textContent).toBe("About FMR");
  expect(doc.querySelector(".dialog-content strong")?.textContent).toBe(
    "Formal Metaframework for Reasoning (FMR)",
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
        "creativecommons.org",
      ]).toContain(new URL(ref).hostname);
      expect(ref).not.toContain("utm_");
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
  expect(readFileSync("docs/CNAME", "utf8")).toBe("fmr.aron-homberg.de\n");
  expect(existsSync("docs/.nojekyll")).toBe(true);
});

test("paper, PDF and ZIP are three independent links to matching artifacts", () => {
  for (const paper of catalog) {
    const el = doc.querySelector("#paper-" + paper.slug)!;
    if (!isDomain(paper.domain)) throw new Error("Unknown domain");
    expect(el.querySelector(".subject")?.textContent).toBe(domains[paper.domain]);
    expect(el.querySelector(".ribbon")?.textContent).toBe("Preprint");
    expect(el.querySelector("time")?.getAttribute("datetime")).toBe(paper.date);
    const links = el.querySelectorAll(".title-link, .actions a[href]");
    expect(links).toHaveLength(3);
    const folder = "papers/" + paper.slug;
    expect(links[0].getAttribute("href")).toBe(folder + "/" + paper.html);
    expect(links[0].textContent).toBe(paper.title);
    expect(links[1].getAttribute("href")).toBe(folder + "/" + paper.pdf);
    expect(links[1].textContent).toBe("PDF");
    expect(links[2].getAttribute("href")).toBe(folder + ".zip");
    expect(links[2].getAttribute("download")).toBe(paper.slug + ".zip");
    expect(links[2].textContent).toBe("ZIP");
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
  expect(section.querySelector("h3")?.textContent).toBe("Efficient AI Research In Numbers");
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

test("source panels distinguish the two documented cases from the independent optimization result", () => {
  expect(doc.querySelectorAll(".source-dialog")).toHaveLength(3);
  expect(Object.keys(origins.sources)).toHaveLength(9);
  expect(JSON.parse(readFileSync("docs/problem-origins.json", "utf8"))).toEqual(origins);
  const items = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!)
    .mainEntity.itemListElement;
  for (const [i, p] of catalog.entries()) {
    const origin = origins.papers.find((o) => o.id === p.slug)!;
    const panel = doc.querySelector("#paper-" + p.slug + " .problem")!;
    expect(panel.querySelector("p")!.textContent).toBe(p.problem);
    const heading = panel.querySelector("h3")!.textContent;
    expect(heading).toBe(
      p.slug === "binary-probes"
        ? "Original optimization potential"
        : "Answering an open math problem",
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
    expect(dialog.querySelector(".research-link")!.getAttribute("href")).toBe(
      origin.files.questionInPaper,
    );
    expect(items[i].item.citation).toHaveLength(origin.references.length);
    const refs = dialog.querySelectorAll(".references li");
    expect(refs).toHaveLength(origin.references.length);
    for (const [j, ref] of origin.references.entries()) {
      const src = origins.sources[ref.source as keyof typeof origins.sources];
      expect(refs[j].querySelector("h4 a")!.getAttribute("href")).toBe(src.url);
      expect(refs[j].textContent).toContain(src.locator);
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
