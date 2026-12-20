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
  // The About text is served as written, with its icons and figures set where it names them.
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
        // The user asked to name defuss-vae in About, with a link to its site.
        "vae.defuss.org",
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
  // The styles of the graph draw their icons from data in the file itself.
  for (const match of readFileSync("docs/graph.css", "utf8").matchAll(/url\(["']?([^)"']+)/g))
    expect(match[1]).toStartWith("data:image/svg+xml");
  // Nothing loads from the component library's site; it is named only in the link to defuss-vae, which the user
  // asked for. The user had the sentence that named the graph explorer removed.
  expect(html.replaceAll('href="https://vae.defuss.org"', "")).not.toContain("defuss.org");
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
  // The user asked for a small credit in the footer that links to the VAE site.
  const credit = doc.querySelector("footer > .made-with > a")!;
  expect(credit.textContent).toBe("Engineered with VAE");
  expect(credit.getAttribute("href")).toBe("https://vae.defuss.org");
  expect(credit.getAttribute("target")).toBe("_blank");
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

// The user asked for a robots.txt that lets the bots crawl the site; tests/serve.test.ts checks its text.
test("the directory does not opt out of indexing", () => {
  expect(existsSync("docs/robots.txt")).toBe(true);
  expect(doc.querySelector('meta[name="robots"]')).toBeNull();
});

// The user asked for a block directly above the footer of every page, with the portrait, modelled on the one of the
// VAE site: who does the research, and how to commission it.
test("a consulting block with the author's portrait stands directly above the footer", () => {
  const block = doc.querySelector("footer")!.previousElementSibling!;
  expect(block.matches("section.mk-cta.consult")).toBe(true);
  expect(doc.querySelectorAll(".consult")).toHaveLength(1);
  // It lies outside the directory and the About view, so it shows with either.
  expect(block.closest("main, #about, #papers")).toBeNull();
  const title = block.querySelector("h2")!;
  expect(title.textContent).toBe("FMR-enabled AI Cognition Research");
  expect(block.getAttribute("aria-labelledby")).toBe(title.id);
  // The user asked for the title in quotation marks: the q element sets them, and the text stays plain.
  expect(title.firstElementChild!.matches("q")).toBe(true);
  expect(title.children).toHaveLength(1);
  expect(block.querySelector("blockquote, figure")).toBeNull();
  // The user set the first sentence and had the mentoring of teams removed from the last one.
  const profile = block.querySelector(".mk-cta-desc")!.textContent!;
  expect(profile).toStartWith(
    "Aron is an independent, freelance AI researcher with over 25 years of professional software engineering experience.",
  );
  expect(profile).toEndWith("He is an O'Reilly author (2011) and conference speaker.");
  expect(profile).not.toContain("mentor");
  expect(block.querySelector(".mk-cta-note")!.textContent).toBe(
    "I offer frontier research in STEM domains for novel discoveries using FMR.",
  );
  const link = block.querySelector("a.btn")!;
  expect(link.textContent).toBe("Talk to Aron on LinkedIn");
  expect(link.getAttribute("href")).toBe("https://www.linkedin.com/in/aronhomberg/");
  expect(link.getAttribute("target")).toBe("_blank");
  // The portrait is a JPEG of the size the page announces, so the block keeps its place while it loads.
  const img = block.querySelector("img")!;
  expect(img.getAttribute("alt")).toBe("Portrait of Aron Homberg");
  const photo = readFileSync("docs/" + img.getAttribute("src"));
  expect([...photo.subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
  const frame = photo.indexOf(Buffer.from([0xff, 0xc0]));
  const progressive = photo.indexOf(Buffer.from([0xff, 0xc2]));
  const at = frame >= 0 ? frame : progressive;
  expect(photo.readUInt16BE(at + 5)).toBe(Number(img.getAttribute("height")));
  expect(photo.readUInt16BE(at + 7)).toBe(Number(img.getAttribute("width")));
});

// The user asked to remove "Cognitevo in numbers": after several revisions per paper, the research time of the first
// session no longer describes the papers. Nothing on the site states it any more.
test("no page or data file states a research time", () => {
  expect(doc.querySelector(".average, .research-session, #about-numbers")).toBeNull();
  expect(existsSync("docs/session.json")).toBe(false);
  for (const name of ["index.html", "papers.json", "llms.txt", "problem-origins.json"]) {
    expect(readFileSync("docs/" + name, "utf8")).not.toMatch(
      /research time|in numbers|\bavg\b|session\.json|sessionId|tokens?|o200k|31 exchanges/i,
    );
  }
  expect(readdirSync("docs", { recursive: true })).not.toContainEqual(
    expect.stringMatching(/Proof-session-intervals/i),
  );
});

test("each card names its subfield above the title and labels the result as the proven answer", () => {
  for (const p of catalog) {
    const title = doc.querySelector("#paper-" + p.slug + " .card-title")!;
    const badge = title.parentElement!.previousElementSibling!;
    expect(badge.className).toBe("badge goal");
    // The user asked for a short badge that names the subfield; the explanation keeps the question as its heading. The
    // browser check makes sure that each badge keeps to one line on a phone.
    expect(badge.textContent).toBe(prospects.get(p.slug)!.subfield);
    expect(doc.getElementById("explain-" + p.slug + "-title")?.textContent).toBe(
      prospects.get(p.slug)!.question,
    );
    const result = doc.querySelector("#paper-" + p.slug + " .card-description")!;
    // A copy review found that the guides' answers do not always open with the answer to the problem statement, so
    // the direct answer from the origin data stands between the heading and the guide's answer.
    const verdict = result.previousElementSibling!;
    expect(verdict.matches("p.card-verdict")).toBe(true);
    expect(verdict.textContent).toBe(textOf(origins.papers.find((o) => o.id === p.slug)!.verdict));
    const heading = verdict.previousElementSibling!;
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
  // The user asked to improve the three texts and to set their most important terms in bold. Each says what the
  // reader does and what follows, as the terms on Get involved state it.
  expect(items.map((li) => li.querySelector("p")!.textContent)).toEqual([
    // The first is a collaboration, in the user's wording: an earlier text read as authorship without work.
    "Collaborate with me on your research project. We use FMR to find novel solutions, at my expense, and you become the primary author.",
    "Become the second author. Verify a preprint, write a professional review of two or more pages and champion it publicly.",
    "Send me your feedback or questions on any preprint. If you wish, I publish your review here and you leave a mark with your name.",
  ]);
  expect(
    items.map((li) => Array.from(li.querySelectorAll("p strong"), (b) => b.textContent)),
  ).toEqual([
    ["Collaborate with me", "primary author"],
    ["Become the second author.", "professional review"],
    ["feedback or questions", "publish your review here"],
  ]);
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

// The user asked for design elements and visualizations on the About pages in place of long running text.
test("the About pages set their text in tiles, step lists, comparison cards and figures", () => {
  const page = (id: string) => doc.getElementById("about-page-" + id)!;
  const texts = (root: Pick<ReturnType<typeof page>, "querySelectorAll">, selector: string) =>
    Array.from(root.querySelectorAll(selector), (e) => e.textContent!.replace(/\s+/g, " ").trim());
  // Background, which the user renamed from Vision and which keeps its address: the name in three tiles, the loop in
  // four steps, what the project builds on, the questions FMR asks.
  const vision = page("vision");
  expect(vision.querySelector(".about-title")!.textContent).toBe("Background");
  // The user asked for these words of the opening sentence in bold.
  expect(vision.querySelector(".about-lead strong")!.textContent).toBe("personal research project");
  // The user had the heading of the name, its opening sentence and its closing sentence removed: the three tiles
  // follow the page's opening and say it themselves.
  expect(vision.querySelector(".about-lead")!.nextElementSibling!.matches("ul.about-trio")).toBe(
    true,
  );
  expect(vision.querySelector(".about-trio")!.nextElementSibling!.id).toBe("about-goal");
  for (const gone of ["What the name means", "combines three ideas", "Together, they form"])
    expect(vision.textContent).not.toContain(gone);
  expect(texts(vision, ".about-trio .about-syllable")).toEqual(["Cogn", "It", "Evo"]);
  expect(texts(vision, ".about-trio strong")).toEqual(["Cognition", "Iteration", "Evolution"]);
  expect(texts(vision, ".about-loop .mk-process-step-title")).toEqual([
    "Explore",
    "Compare",
    "Keep",
    "Improve",
  ]);
  // A drawing stands in front of each step, as the user asked. The user had the numbers removed and asked for
  // arrows between the drawings, which the stylesheet draws from each step to the next.
  expect(
    Array.from(vision.querySelectorAll(".about-loop .mk-process-step"), (step) =>
      step.firstElementChild!.getAttribute("data-art"),
    ),
  ).toEqual(["step-explore", "step-compare", "step-keep", "step-improve"]);
  expect(vision.querySelectorAll(".about-loop .mk-process-step-number")).toHaveLength(0);
  // The user found "My ultimate goal" too bold, and later named the section after what the project builds.
  expect(doc.getElementById("about-goal")!.textContent).toBe(
    "Building Causally Self-Efficacious AI",
  );
  expect(vision.textContent).not.toContain("ultimate goal");
  // The user's headings for the page: the timeline stands under "Roots of Cognitevo", and the question of a good
  // or the best solution under "Why Cognitevo?".
  expect(texts(vision, "h3")).toEqual([
    "Building Causally Self-Efficacious AI",
    "Roots of Cognitevo",
    "Why Cognitevo?",
  ]);
  const purpose = doc.getElementById("about-purpose")!;
  expect(purpose.previousElementSibling!.matches("ol.about-timeline")).toBe(true);
  expect(purpose.nextElementSibling!.textContent!.trim()).toStartWith(
    "Today's AI models can solve",
  );
  // What the project builds on: the user asked for the horizontal, alternating timeline of defuss-shadcn, with the
  // time as the label of each box and the Causal Self-Efficacy Hypothesis as a fourth entry. It runs from the
  // earliest project to FMR, whose dot is the current one.
  const built = vision.querySelector("ol.timeline.about-timeline")!;
  expect(built.getAttribute("data-orientation")).toBe("horizontal");
  expect(built.hasAttribute("data-alternate")).toBe(true);
  expect(texts(built, ".timeline-item time.about-kicker")).toEqual([
    "Early 2025",
    "Spring 2026",
    "Summer 2026",
    "Fall 2026",
  ]);
  expect(
    Array.from(built.querySelectorAll("time"), (time) => time.getAttribute("datetime")),
  ).toEqual(["2025", "2026", "2026", "2026"]);
  expect(texts(built, ".timeline-title").map((title) => title.replace(/\s+/g, " "))).toEqual([
    "Logos Zero (L0)",
    "Causal Self-Efficacy Hypothesis (CSE)",
    "Verified Agentic Engineering (VAE)",
    "Formal Metaframework for Reasoning (FMR)",
  ]);
  expect(
    Array.from(built.querySelectorAll(".timeline-dot"), (dot) => dot.getAttribute("data-variant")),
  ).toEqual([null, null, null, "active"]);
  const projects = texts(built, ".timeline-description").map((text) => text.replace(/\s+/g, " "));
  expect(projects[1]).toBe(
    "My hypothesis that free will emerges in any system that represents meaning, predicts outcomes and retains memory with sufficient efficiency; independently acquires, optimizes and applies cognitive functions; and sustains them by recursively regulating its own metacognitive graphs.",
  );
  // The user's own summary of VAE, in two sentences.
  expect(projects[2]).toBe(
    "My agentic engineering method, in which an AI agent must regularly verify its output against self-evolving algorithmic quality gates. It combines bounded memory with strategic forgetting, engineering principles, harness-independent agent swarming and an enforced semantic dialect.",
  );
  // The user's revision of the page's text: earlier milestones in place of prior art, which names the work of
  // others, and the first project as a system that outperformed a model.
  expect(projects[0]).toBe(
    "An early reasoning system that outperformed the strongest reasoning model at the time, OpenAI o3-mini (high), by 8.3% on the GPQA Diamond benchmark.",
  );
  expect(vision.textContent).not.toMatch(/prior art|Self-Efficant|demonstrated beating/);
  for (const text of projects) expect(text).toEndWith(".");
  expect(
    Array.from(built.querySelectorAll("a"), (a) => new URL(a.getAttribute("href")!).hostname),
  ).toEqual(["www.linkedin.com", "vae.defuss.org"]);
  expect(vision.querySelectorAll(".about-checks > li")).toHaveLength(7);
  // Get involved: one card per offer under its heading, with its steps, what the reader becomes and one email button.
  const offers = [
    ["about-research", "Primary author", "Research%20with%20FMR"],
    ["about-champions", "Second author", "Champion%20a%20preprint"],
    ["about-feedback", "Your review, published here", "Review%20a%20preprint"],
  ] as const;
  for (const [id, outcome, subject] of offers) {
    const offer = doc.getElementById(id)!.nextElementSibling!;
    expect(offer.matches(".about-offer")).toBe(true);
    expect(offer.querySelectorAll(".mk-process-step").length).toBeGreaterThanOrEqual(2);
    expect(offer.querySelector(".about-offer-side dd")!.textContent).toBe(outcome);
    const mail = offer.querySelectorAll('a[href^="mailto:"]');
    expect(mail).toHaveLength(1);
    expect(mail[0]!.matches(".about-offer-side a.btn")).toBe(true);
    expect(mail[0]!.getAttribute("href")).toEndWith("?subject=Cognitevo%3A%20" + subject);
  }
  // Science opens with its first section. The user had the opening on Pareto-optimal cognition with its sketch
  // removed, and the note on how to read the comparison.
  const science = page("science");
  // In their place the page opens with what sets FMR apart, in the user's revised words: STEM domains share a
  // semantic representation space, and FMR is not bound to one discipline.
  const lead = science.querySelector(".about-title")!.nextElementSibling!;
  expect(lead.matches("p.about-lead")).toBe(true);
  expect(lead.textContent!.replace(/\s+/g, " ").trim()).toBe(
    "FMR extends AI cognition beyond isolated Lean proofs to connect STEM domains through a shared semantic representation space. Most formal frameworks stay within a single discipline such as mathematics; FMR operates across them.",
  );
  expect(texts(lead, "strong")).toEqual(["STEM domains", "semantic representation space"]);
  expect(lead.nextElementSibling!.id).toBe("about-cognition");
  for (const gone of ["Pareto", "not seeking to develop", "How to read this comparison"])
    expect(science.textContent).not.toContain(gone);
  expect(science.querySelector(".about-split, .about-callout")).toBeNull();
  // The user asked for the capabilities as a map of a brain, with a box per capability that opens its card. The map
  // stands before the cards, which stay in the page.
  const brain = science.querySelector("figure.about-brain")!;
  const list = brain.nextElementSibling!;
  // The user asked for a number before each name, a check in each status and a drawing in each card's corner. The
  // list is ordered, and the styles count its entries.
  expect(list.matches("ol.about-capabilities")).toBe(true);
  const capabilities = list.querySelectorAll(".about-capability");
  expect(capabilities).toHaveLength(11);
  const drawn = new Set<string>();
  for (const c of capabilities) {
    expect(c.querySelector(".about-capability-head strong")!.textContent).toBeTruthy();
    expect(c.querySelector(".badge")!.textContent!.trim()).toBeTruthy();
    expect(c.querySelector(".badge > svg.icon use")!.getAttribute("href")).toBe("#i-Check");
    // The user asked for a bold "Current status:" in front of each badge.
    const label = c.querySelector(".about-capability-head > .about-status > b")!;
    expect(label.textContent).toBe("Current status:");
    expect(label.nextElementSibling!.matches(".badge")).toBe(true);
    const art = c.querySelector(".about-capability-head > svg.about-art")!;
    expect(art.getAttribute("data-art")).toStartWith("cap-");
    expect(art.getAttribute("aria-hidden")).toBe("true");
    drawn.add(art.innerHTML);
    expect(texts(c, "dt")).toEqual(["LLM without FMR", "What FMR adds"]);
    for (const dd of c.querySelectorAll("dd")) expect(dd.textContent!.trim()).toEndWith(".");
  }
  expect(drawn.size).toBe(11);
  // Every box of the map names one card and links to it, in the cards' order.
  const boxes = Array.from(brain.querySelectorAll("a.about-module"));
  expect(boxes.map((box) => box.querySelector(".about-module-name")!.textContent)).toEqual(
    Array.from(capabilities, (c) =>
      c.querySelector(".about-capability-head strong")!.textContent!.replace(/\s+/g, " ").trim(),
    ),
  );
  expect(boxes.map((box) => box.getAttribute("href"))).toEqual(
    Array.from(capabilities, (c) => "#" + c.id),
  );
  expect(boxes[0]!.textContent).toBe("1Meaning and ambiguity");
  expect(boxes.at(-1)!.textContent).toBe("11Forecasting effort and success");
  // One dialog shows the card that the reader selects.
  expect(doc.querySelectorAll("dialog#capability-dialog .about-capability")).toHaveLength(1);
  // The user's own heading and opening for the section, and the five checks before the map.
  expect(doc.getElementById("about-cognition")!.textContent).toBe("How FMR works");
  const can = brain.previousElementSibling!;
  expect(can.matches("ol.about-checks")).toBe(true);
  expect(can.querySelectorAll("li")).toHaveLength(5);
  const opening = can.previousElementSibling!.textContent!.replace(/\s+/g, " ").trim();
  expect(opening).toBe(
    "Running inside any agent harness with hooks and skills, backed by a frontier LLM at maximum reasoning effort, FMR pushes reasoning beyond the base model's learned patterns. It can establish when:",
  );
  // The third section says what FMR consists of, in components of defuss-shadcn as the user asked: a tile per part
  // and a chart with its tabs and view switch.
  const parts = doc.getElementById("about-parts")!;
  expect(parts.textContent).toBe("What FMR consists of");
  expect(texts(science, "h3")).toEqual([
    "How FMR works",
    "What FMR consists of",
    "Semantic Micro Universes",
    "Growing proof repository",
  ]);
  expect(texts(science, ".about-parts .statistic-title")).toEqual([
    "Operations",
    "Lean",
    "Z3",
    "Tests",
  ]);
  // The user asked to add the quality metric and the graph of principles with only the most interesting counts:
  // three tiles each.
  expect(texts(science, "h4")).toEqual([
    "Growth by release",
    "Quality metric: checked knowledge on stable axioms",
    "FMR's own graph of reasoning principles",
  ]);
  expect(texts(science, ".about-facts .statistic-title")).toEqual([
    "Checked goals",
    "Axiom-free goals",
    "Axioms",
    "Statements",
    "Principles",
    "Relationships",
  ]);
  const frame = science.querySelector("figure.chart-frame[data-growth]")!;
  const chart = frame.querySelector(".chart")!;
  expect(chart.getAttribute("role")).toBe("img");
  expect(chart.getAttribute("aria-label")).toStartWith("Cognitive tasks, total per release.");
  expect(JSON.parse(chart.getAttribute("data-chart")!).series[0].type).toBe("line");
  expect(texts(frame, '.tabs .tab-list[role="tablist"] .tab-trigger')).toEqual([
    "Cognitive tasks",
    "Lean goals",
    "Lean #LoC",
    "Z3 sources",
    "Z3 #LoC",
    "Core tests",
  ]);
  expect(frame.querySelector("select")).toBeNull();
  expect(texts(frame, ".toggle-group .toggle")).toEqual(["Totals", "Per release"]);
  // The user had the table of the same metrics removed; the tiles hold the counts that need no script.
  expect(science.querySelector("table")).toBeNull();
  // The user gave the text that says what a Semantic Micro Universe is, and asked for the example of the FMR agent
  // below it and for the graph of the Lean repository in a section of its own, each with a numbered caption.
  const one = (element: { textContent: string | null }) =>
    element.textContent!.replace(/\s+/g, " ").trim();
  const smu = doc.getElementById("about-smu")!;
  expect(one(smu.nextElementSibling!)).toBe(
    "A Semantic Micro Universe (SMU) maps how conclusions depend on their underlying assumptions and evidence. Change an assumption, and the graph shows which conclusions need another look.",
  );
  expect(one(smu.nextElementSibling!.nextElementSibling!)).toBe(
    "Start at the yellow node, where two bounds force equality; switch either bound off to see what still holds.",
  );
  const example = science.querySelector("figure.about-smu")!;
  expect(example.compareDocumentPosition(smu) & 2).toBe(2);
  expect(example.querySelector("iframe")!.getAttribute("src")).toBe("smu-rank.html");
  expect(existsSync("docs/smu-rank.html")).toBe(true);
  // FMR's own graph of principles follows the example, and the proof repository comes last.
  const lean = doc.getElementById("about-proofs")!;
  const graph = science.querySelector("figure.about-graph")!;
  const order = [example, doc.getElementById("about-universe")!, lean, graph];
  for (let i = 1; i < order.length; i++)
    expect(order[i]!.compareDocumentPosition(order[i - 1]!) & 2).toBe(2);
  const principles = doc.getElementById("about-universe")!.nextElementSibling!;
  expect(one(principles)).toBe(
    "FMR indexes its own Lean statements into an SMU and extracts reasoning principles: statements that can alter how later proof search proceeds.",
  );
  expect(texts(principles, "strong")).toEqual(["reasoning principles"]);
  // The limits stay in the revised text: the metric counts volume only, and the transfer is untested.
  expect(one(science.querySelector(".about-facts")!.nextElementSibling!)).toBe(
    "Tracks formally verified volume only, not originality, utility or generality.",
  );
  expect(one(science)).toContain("Whether this improves proof search remains untested.");
  // The revision removed the sentences that restated the tiles below them.
  for (const id of ["about-growth", "about-quality"])
    expect(doc.getElementById(id)!.nextElementSibling!.tagName).not.toBe("P");
  // The user's statements on the repository: other proof methods beside Lean, and the drift between Lean and
  // meaning.
  const said: string[] = [];
  for (let next = lean.nextElementSibling; next && next !== graph; next = next.nextElementSibling)
    said.push(one(next));
  expect(said).toEqual([
    "Alongside Lean, FMR integrates additional proof methods and combined solver pipelines, several discovered and verified by FMR itself, while keeping semantic drift between Lean code and its underlying meaning near zero.",
  ]);
  expect(science.textContent).not.toContain("graph explorer of defuss-shadcn");
  expect(graph.querySelector(".graph-explorer")!.id).toBe("lean-graph");
  const captions = texts(science, "figcaption.about-caption");
  expect(captions).toHaveLength(2);
  expect(captions[0]).toStartWith("Figure 1: Illustration of a Semantic Micro Universe for ");
  expect(captions[1]).toStartWith("Figure 2: Illustration of a growing proof repository: ");
  expect(texts(science, "figcaption.about-caption > b")).toEqual(["Figure 1", "Figure 2"]);
  // The scripts of the chart and the graph are large, so no page loads them up front, and nothing is loaded from
  // another host.
  for (const file of ["charts.js", "graph.js", "graph.css", "runtime.js"])
    expect(existsSync("docs/" + file)).toBe(true);
  expect(doc.querySelector('link[href="graph.css"]')).toBeNull();
  expect(Array.from(doc.querySelectorAll("script[src]"), (e) => e.getAttribute("src"))).toEqual([
    "directory.js",
  ]);
  // Motivation: the two mirrored questions and the drawing of two paths to one point.
  const motivation = page("motivation");
  expect(doc.getElementById("about-why")!.textContent!.replace(/\s+/g, " ").trim()).toBe(
    "Does all sentient, intelligent life face the same fundamental question?",
  );
  expect(texts(motivation, ".about-mirror .about-kicker")).toEqual([
    "From me to it",
    "From it to me",
  ]);
  // The user's revision of the page's text: the welfare of all sentient beings in place of all species, a universal
  // moral law that requires symmetry, and intelligences shaped by their histories.
  expect(texts(motivation, ".about-chips > li")[0]).toBe(
    "Promote the welfare of all sentient beings",
  );
  expect(doc.getElementById("about-humanity")!.textContent!.replace(/\s+/g, " ").trim()).toBe(
    "Why should a future AGI or ASI care about humanity, and why should humanity care about AI?",
  );
  expect(
    motivation.querySelector(".about-mirror-link")!.textContent!.replace(/\s+/g, " ").trim(),
  ).toBe(
    "I believe these two questions are inseparable: any universal moral law requires symmetry.",
  );
  expect(motivation.textContent).not.toMatch(/all species|AGI\/ASI|promote symmetry/);
  // The three points are numbered like the capabilities.
  expect(motivation.querySelectorAll("ol.about-ifs > li")).toHaveLength(3);
  const paths = motivation.querySelector(".about-figure-wide")!;
  // The user found the drawing unclear, so a legend between the drawing and its sentence names its four signs.
  const legend = paths.querySelector("ul.about-legend")!;
  expect(legend.previousElementSibling!.tagName).toBe("svg");
  expect(legend.nextElementSibling!.tagName).toBe("FIGCAPTION");
  expect(
    Array.from(legend.querySelectorAll("li"), (entry) => [
      entry.querySelector(".about-key[aria-hidden=true]")!.getAttribute("data-key"),
      entry.textContent!.replace(/\s+/g, " ").trim(),
    ]),
  ).toEqual([
    ["a", "One intelligence"],
    ["b", "Another intelligence, shaped by a different history, substrate and experience"],
    ["path", "Each reasoning independently, step by step"],
    ["goal", "Arriving at the same ethical principles"],
  ]);
  expect(paths.querySelectorAll("svg .fig-path")).toHaveLength(2);
  expect(paths.querySelector("figcaption")!.textContent).toContain("through reasoning alone");
  // Every drawing has a name, and no placeholder of the source is left in the page.
  for (const svg of doc.querySelectorAll(".about-figure svg"))
    expect(svg.querySelector("title")!.textContent).toBeTruthy();
  expect(doc.getElementById("about")!.innerHTML).not.toContain("<!--");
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
    // The user asked for a large Read paper button beside each title, because readers overlooked the one in the footer.
    const read = title.nextElementSibling!;
    expect(read.matches(".card-heading > a.btn.read-paper")).toBe(true);
    expect(read.textContent).toBe("Read paper");
    expect(read.getAttribute("href")).toBe("papers/" + p.slug + "/" + p.html);
    expect(read.getAttribute("target")).toBe("_blank");
    expect(read.getAttribute("aria-label")).toBe(`Read paper: ${p.title}, opens in a new tab`);
    const link = title.parentElement!.nextElementSibling!;
    expect(link.matches("a.title-link")).toBe(true);
    // The card opens its illustrated guide; a link under the title says so and names the number of steps.
    const guide = link.nextElementSibling!;
    expect(guide.matches("a.explain-open")).toBe(true);
    expect(guide.getAttribute("data-dialog")).toBe("explain-" + p.slug);
    expect(guide.getAttribute("href")).toBe("#explain-" + p.slug);
    expect(guide.textContent).toBe(
      `Explained in ${prospects.get(p.slug)!.steps.length} illustrated steps`,
    );
    const head = guide.nextElementSibling!;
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
// cards answer.
test("the masthead links to the papers and each About page, which follow in that order", () => {
  const about = doc.getElementById("about")!;
  expect(about.textContent).not.toContain("Cogitevo");
  const links = Array.from(doc.querySelectorAll(".masthead .site-nav a"));
  expect(links.map((a) => a.textContent)).toEqual([
    "Papers",
    "Background",
    "Get involved",
    "Science",
    "Vision",
  ]);
  // The user renamed two pages and kept what they hold: the page at the address vision is Background, and the page
  // at the address motivation is Vision. The addresses stay, so a link from before the change opens the same text.
  expect(
    ["vision", "motivation"].map(
      (id) => doc.querySelector(`#about-page-${id} .about-title`)!.textContent,
    ),
  ).toEqual(["Background", "Vision"]);
  const pages = Array.from(about.querySelectorAll(".about-page"));
  expect(pages.map((p) => p.getAttribute("data-about-page"))).toEqual(
    links.slice(1).map((a) => a.getAttribute("data-about")),
  );
  for (const [i, page] of pages.entries()) {
    expect(page.querySelector(".about-title")!.textContent).toBe(links[i + 1]!.textContent);
    expect(page.querySelector(".about-subtitle")!.textContent).not.toBe("");
    // The contents list exactly the page's own headings, in order, and each entry targets its heading on the page.
    const headings = Array.from(
      page.querySelectorAll(".about-body > h3[id], .about-body > h4[id]"),
    );
    const entries = Array.from(page.querySelectorAll(".about-contents a"));
    expect(entries.map((a) => a.getAttribute("href"))).toEqual(headings.map((h) => "#" + h.id));
    // A long heading runs over several lines of the source; an entry shows its text as one line.
    expect(entries.map((a) => a.textContent!.replace(/^[\d.]+/, ""))).toEqual(
      headings.map((h) => h.textContent!.replace(/\s+/g, " ").trim()),
    );
    for (const entry of entries) expect(entry.textContent).not.toMatch(/\s{2}|\n/);
    // Each page links to its neighbours.
    const prev = page.querySelector('.about-pager a[rel="prev"]')?.getAttribute("data-about");
    const next = page.querySelector('.about-pager a[rel="next"]')?.getAttribute("data-about");
    expect(prev).toBe(pages[i - 1]?.getAttribute("data-about-page"));
    expect(next).toBe(pages[i + 1]?.getAttribute("data-about-page"));
  }
  expect(
    about.querySelector("#about-discoveries, #about-applications, [id^='about-use-']"),
  ).toBeNull();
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
