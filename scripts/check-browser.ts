// Use the built site like a visitor: the real server process, real Chromium, every page and control.
// VERIFIED: check-release.ts proves bytes and headers without a browser. Only a browser shows that layout, the
// History API, <dialog>, downloads and the embedded manuscripts work together, so this check is separate.
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, type BrowserContext, type Page } from "playwright";

const output = "output/browser";
mkdirSync(output, { recursive: true });
const papers = JSON.parse(readFileSync("dist/papers.json", "utf8")) as {
  slug: string;
  title: string;
  domain: string;
  summary: string;
  html: string;
  pdf: string;
  sha256: string;
  moved: Record<string, string>;
}[];
const passed: string[] = [];
const problems: string[] = [];

async function freePort() {
  const probe = createServer().listen(0, "127.0.0.1");
  await new Promise((done) => probe.once("listening", done));
  const address = probe.address();
  await new Promise((done) => probe.close(done));
  if (!address || typeof address === "string") throw new Error("No free port");
  return address.port;
}

// Every page of a context reports here, so a manuscript's script error fails the run like one in the directory.
function watch(context: BrowserContext, origin: string) {
  context.on("console", (message) => {
    if (message.type() === "error") problems.push("console: " + message.text());
  });
  context.on("weberror", (error) => problems.push("uncaught: " + error.error().message));
  context.on("request", (request) => {
    if (!/^(?:data|blob):/.test(request.url()) && !request.url().startsWith(origin))
      problems.push("external request: " + request.url());
  });
  context.on("requestfailed", (request) => {
    // Chromium aborts the navigation that turns into a download.
    if (request.failure()?.errorText !== "net::ERR_ABORTED")
      problems.push("failed: " + request.url() + " " + request.failure()?.errorText);
  });
  context.on("response", (response) => {
    if (response.status() >= 400) problems.push(response.status() + ": " + response.url());
  });
}

async function step(name: string, run: () => Promise<void>) {
  try {
    await run();
    assert.deepEqual(problems, []);
  } catch (error) {
    throw new Error("Browser check failed: " + name, { cause: error });
  }
  passed.push(name);
}
const cards = (page: Page, count: number) =>
  page.waitForFunction((n) => document.querySelectorAll("li.paper").length === n, count);
const focused = (page: Page) => page.evaluate(() => document.activeElement?.id);
// WCAG contrast of an element's text on its own opaque background.
const contrast = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => {
    const style = getComputedStyle(el);
    const [text = 0, back = 0] = [style.color, style.backgroundColor].map((color) => {
      const [r = 0, g = 0, b = 0] = color.match(/[\d.]+/g)!.map((v) => {
        const c = Number(v) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    });
    return (Math.max(text, back) + 0.05) / (Math.min(text, back) + 0.05);
  });

// Launch first: a missing Chromium then fails before a server process exists that nobody would stop.
const browser = await chromium.launch();
const port = await freePort();
const base = `http://127.0.0.1:${port}/`;
const server = Bun.spawn(["bun", "scripts/serve.ts"], {
  env: { ...process.env, PORT: String(port) },
  stdout: "pipe",
  stderr: "inherit",
});
try {
  const { value } = await server.stdout.getReader().read();
  assert.match(new TextDecoder().decode(value), /^\d{4}-\d\d-\d\dT[\d:.]+Z INFO .*url=http/);

  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  context.setDefaultTimeout(10_000);
  watch(context, base);
  const page = await context.newPage();

  await step("directory renders every paper", async () => {
    await page.goto(base);
    await cards(page, papers.length);
    for (const paper of papers) assert(await page.getByText(paper.title).first().isVisible());
    assert((await page.evaluate(() => document.getAnimations().length)) > 0);
    // Each ring pulses around a marked point of the artwork below it, drawn in the same 1000 × 370 view box with
    // xMaxYMax meet, so the two layers must share one box.
    const offsets = await page.evaluate(() => {
      const img = document.querySelector(".spectrum img")!.getBoundingClientRect();
      const s = Math.min(img.width / 1000, img.height / 370);
      const [ox, oy] = [img.right - 1000 * s, img.bottom - 370 * s];
      return [...document.querySelectorAll<SVGCircleElement>(".motion circle")].map((c) => {
        const m = c.getScreenCTM()!;
        const [x, y] = [Number(c.getAttribute("cx")), Number(c.getAttribute("cy"))];
        return Math.hypot(m.a * x + m.e - (ox + x * s), m.d * y + m.f - (oy + y * s));
      });
    });
    assert.ok(
      offsets.length > 0 && offsets.every((d) => d < 0.5),
      `rings off their dots: ${offsets}`,
    );
    // The credit in the footer is small and sits in the middle of the page.
    const [credit, foot] = await Promise.all([
      page.locator("footer .made-with a").boundingBox(),
      page.locator("footer").boundingBox(),
    ]);
    assert(
      Math.abs(credit!.x + credit!.width / 2 - (foot!.x + foot!.width / 2)) <= 2,
      "the footer credit is not centered",
    );
    // It stands in the same line as the footer's other entries.
    const entry = (await page.locator("footer nav a").first().boundingBox())!;
    assert(
      Math.abs(credit!.y + credit!.height / 2 - (entry.y + entry.height / 2)) <= 4,
      "the footer credit is on a line of its own",
    );
    // The block above the footer shows the portrait once it scrolls into view, and ends where the footer begins.
    const portrait = page.locator(".consult img");
    await portrait.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const img = document.querySelector<HTMLImageElement>(".consult img")!;
      return img.complete && img.naturalWidth === 400;
    });
    const block = (await page.locator(".consult").boundingBox())!;
    const bar = (await page.locator("footer").boundingBox())!;
    assert(block.y + block.height <= bar.y + 1 && bar.y - (block.y + block.height) < 80);
    await page.screenshot({ path: output + "/directory.png", fullPage: true });
  });

  await step("domain filters and browser history", async () => {
    for (const { domain } of papers) {
      await page.click(`[data-group="${domain}"]`);
      await page.waitForURL((url) => url.searchParams.get("domain") === domain);
      await cards(page, papers.filter((p) => p.domain === domain).length);
    }
    await page.goBack();
    await page.waitForFunction(
      (domain) => document.querySelector("li.paper")?.getAttribute("data-domain") === domain,
      papers.at(-2)!.domain,
    );
    await page.click('[data-group="all"]');
    await cards(page, papers.length);
  });

  await step("search, empty state, reset and keyboard", async () => {
    await page.keyboard.press("/");
    assert.equal(await focused(page), "query");
    await page.keyboard.type("C₄");
    await cards(page, 1);
    await page.waitForURL((url) => url.searchParams.get("q") === "C₄");
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.activeElement?.matches(".title-link"));
    await page.keyboard.press("Control+k");
    assert.equal(await focused(page), "query");
    await page.keyboard.press("Escape");
    await cards(page, papers.length);
    await page.fill("#query", "nonexistentpaper");
    await cards(page, 0);
    assert.ok((await contrast(page, "#reset-empty")) >= 4.5, "the reset button is readable");
    await page.click("#reset-empty");
    await cards(page, papers.length);
    await page.fill("#query", "singer");
    await page.click("#reset");
    await cards(page, papers.length);
    await page.fill("#query", "singer");
    await page.click("#clear");
    await cards(page, papers.length);
  });

  await step("theme and view survive a reload", async () => {
    await page.click("#theme");
    await page.click('[data-mode="list"].btn');
    await page.reload();
    assert.equal(await page.getAttribute("html", "data-theme"), "dark");
    assert.equal(await page.getAttribute("#catalog", "data-mode"), "list");
    await page.screenshot({ path: output + "/dark-list.png", fullPage: true });
    await page.click("#theme");
    await page.click('[data-mode="grid"].btn');
  });

  await step("About pages and source dialogs", async () => {
    // About is a view of the page that the router renders one page at a time, without loading a document.
    await page.evaluate(() => ((window as unknown as { kept: number }).kept = 1));
    const view = page.locator("#about");
    const tocNames = await page
      .locator(".site-nav a[data-about]")
      .evaluateAll((links) => links.map((a) => a.getAttribute("data-about")!));
    for (const name of tocNames) {
      const link = page.locator(`.site-nav a[data-about="${name}"]`);
      await link.click();
      await page.waitForURL((url) => url.searchParams.get("about") === name);
      await view.locator(`#about-page-${name}`).waitFor({ state: "visible" });
      assert.equal(await view.locator(".about-page").count(), 1, "one page at a time");
      // The block above the footer stays on every page.
      assert(await page.locator(".consult h2").isVisible(), "no consulting block on " + name);
      // The page's drawings render at a size a reader can see, and nothing on it is wider than the window.
      for (const drawing of await view.locator(".about-figure svg").all())
        assert(
          (await drawing.boundingBox())!.width > 200,
          "a drawing on " + name + " is too small",
        );
      for (const drawing of await view.locator("svg.about-art").all())
        assert(
          (await drawing.boundingBox())!.width >= 64,
          "a small drawing on " + name + " collapsed",
        );
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        name + " scrolls sideways",
      );
      assert.equal(await link.getAttribute("aria-current"), "page");
      // The hero stays without the search and shows the page's title and subtitle.
      assert(await page.locator("#papers").isHidden());
      assert(await page.locator("#finder").isHidden());
      assert.equal(await page.textContent(".intro h1"), await link.textContent());
      assert.equal(
        await page.textContent(".intro .eyebrow"),
        await view.locator(".about-subtitle").textContent(),
      );
      assert.equal(await page.evaluate(() => window.scrollY), 0, "a new page starts at the top");
    }
    await page.screenshot({ path: output + "/about.png" });
    // Back and Forward walk the pages; the page itself was never reloaded.
    await page.goBack();
    await page.waitForURL((url) => url.searchParams.get("about") === tocNames.at(-2));
    await view.locator(`#about-page-${tocNames.at(-2)}`).waitFor({ state: "visible" });
    await page.goForward();
    await view.locator(`#about-page-${tocNames.at(-1)}`).waitFor({ state: "visible" });
    assert.equal(await page.evaluate(() => (window as unknown as { kept?: number }).kept), 1);
    // Previous and Next follow the contents.
    await view.locator('.about-pager a[rel="prev"]').click();
    await view.locator(`#about-page-${tocNames.at(-2)}`).waitFor({ state: "visible" });
    await page.locator('.site-nav a[href="#papers"]').click();
    await page.waitForURL((url) => !url.searchParams.has("about"));
    await page.locator("#papers").waitFor({ state: "visible" });
    assert.equal(await page.textContent(".intro h1"), "Public Preprints");
    assert(await page.locator("#finder").isVisible());
    assert(await view.isHidden());
    for (const { slug } of papers) {
      assert.equal(await page.locator(`#paper-${slug} .average`).count(), 0);
      const sources = page.locator("#sources-" + slug);
      await page.click(`#paper-${slug} button.sources-link`);
      await sources.waitFor();
      const count = await page.textContent(`#paper-${slug} button.sources-link .source-count`);
      assert.equal(await sources.locator(".references li").count(), Number(count));
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${output}/sources-${slug}.png` });
      // A click outside the panel lands on the dialog's backdrop.
      await page.mouse.click(5, 5);
      await sources.waitFor({ state: "hidden" });
    }
  });

  await step("every card opens its manuscript, PDF and ZIP", async () => {
    for (const paper of papers) {
      const card = page.locator("#paper-" + paper.slug);
      const [zip] = await Promise.all([
        page.waitForEvent("download"),
        card.getByText("ZIP", { exact: true }).click(),
      ]);
      const bytes = readFileSync(await zip.path());
      assert.equal(createHash("sha256").update(bytes).digest("hex"), paper.sha256);
      const pdf = await page.request.get(
        base + (await card.locator("a.badge").first().getAttribute("href")),
      );
      assert.equal((await pdf.body()).subarray(0, 5).toString(), "%PDF-");
      // The title link covers the card, so a click on the artwork opens the plain-language explanation, which
      // links to the manuscript. `force` keeps the real mouse event but skips Playwright's check that the artwork
      // itself receives it.
      await card.locator(".card-media").click({ force: true });
      const explain = page.locator(`#explain-${paper.slug}`);
      await explain.waitFor({ state: "visible" });
      assert.equal(page.url().split("?")[0], base, "the explanation opens in place");
      assert.match((await explain.locator(".dialog-title").textContent()) ?? "", /\?$/);
      // One step at a time: Next walks every step, each with its own figure, and a step title jumps back.
      const steps = await explain.locator(".step").count();
      assert.ok(steps >= 5, "each explanation has its steps");
      for (let i = 0; i < steps; i++) {
        if (i) await explain.locator("[data-step-move='1']").click();
        assert.equal(
          await explain.locator(".step[aria-current=step] .step-title").getAttribute("data-step"),
          String(i),
        );
        assert.equal(
          await explain.locator(".explain-count").textContent(),
          `Step ${i + 1} of ${steps}`,
        );
        const figure = explain.locator(".explain-figure:not([hidden])");
        assert.equal(await figure.count(), 1, "one figure per step");
        assert.equal(await figure.getAttribute("data-figure"), String(i));
        await figure
          .locator("img")
          .evaluate((img: HTMLImageElement) =>
            img.complete && img.naturalWidth ? true : new Promise((done) => (img.onload = done)),
          );
        assert.equal(
          await explain.locator(".step-description:visible").count(),
          1,
          "only the current step's text shows",
        );
      }
      assert.ok(await explain.locator("[data-step-move='1']").isDisabled());
      await explain.locator(".step-title").first().click();
      assert.ok(await explain.locator("[data-step-move='-1']").isDisabled());
      // The paper opens in a new tab, and the explanation stays open in this one.
      const [reader] = await Promise.all([
        page.context().waitForEvent("page"),
        explain.locator("a.read").click(),
      ]);
      await reader.waitForLoadState("load");
      assert.equal(reader.url(), base + paper.html);
      assert((await reader.textContent("body"))?.includes(paper.title));
      await reader.screenshot({ path: `${output}/${paper.slug}.png` });
      await reader.close();
      assert(await explain.isVisible());
      await page.keyboard.press("Escape");
      await page.waitForURL((url) => !url.searchParams.has("paper"));
      await cards(page, papers.length);
    }
  });

  await step(
    "revision histories are level side by side and open below their headings",
    async () => {
      // A history on an automatic top margin used to rise by the height of its timeline in the shorter card of a row.
      // Cards side by side must also show their history headings level.
      await page.mouse.move(0, 0);
      const [first, second] = await page
        .locator(".revisions summary")
        .evaluateAll((all) => all.slice(0, 2).map((el) => el.getBoundingClientRect().top));
      assert.equal(first, second, "the first two history headings are level");
      for (const paper of papers) {
        const summary = page.locator("#paper-" + paper.slug + " .revisions summary");
        const place = () =>
          summary.evaluate((el) => [
            el.getBoundingClientRect().top + scrollY,
            document.documentElement.scrollHeight,
          ]);
        await page.mouse.move(0, 0);
        const [top, height] = await place();
        await summary.click();
        await page.mouse.move(0, 0);
        await page.waitForFunction(
          (slug) => document.querySelector<HTMLDetailsElement>(`#paper-${slug} .revisions`)?.open,
          paper.slug,
        );
        await page.waitForTimeout(300);
        const [after, grown] = await place();
        assert.equal(
          after,
          top,
          `the heading of the revision history stays in place: ${paper.slug}`,
        );
        assert.ok(grown > height, "the open history extends the page");
        assert.equal(page.url().split("?")[0], base, "the summary does not open the paper");
        // Closing animates the height, and the cards below move until it ends.
        await summary.click();
        await page.waitForFunction(
          (slug) => !document.querySelector<HTMLDetailsElement>(`#paper-${slug} .revisions`)?.open,
          paper.slug,
        );
        await page.waitForTimeout(300);
      }
    },
  );

  await step("card text can be selected and each card shares its link", async () => {
    const card = page.locator("#paper-" + papers[0]!.slug);
    const text = card.locator(".card-description");
    await text.scrollIntoViewIfNeeded();
    const box = (await text.boundingBox())!;
    await page.mouse.move(box.x + 4, box.y + 10);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width - 4, box.y + 10, { steps: 8 });
    await page.mouse.up();
    const selected = await page.evaluate(() => getSelection()?.toString().trim() ?? "");
    assert.ok(
      selected.length > 10 && papers[0]!.summary.includes(selected),
      "dragging selects card text",
    );
    assert.equal(page.url().split("?")[0], base, "selecting text does not open the paper");
    const title = card.locator(".card-title");
    await title.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const line = (await title.boundingBox())!;
    await page.mouse.move(line.x + 2, line.y + 12);
    await page.mouse.down();
    await page.mouse.move(line.x + line.width * 0.6, line.y + 12, { steps: 8 });
    await page.mouse.up();
    const part = await page.evaluate(() => getSelection()?.toString().trim() ?? "");
    assert.ok(part.length > 5 && papers[0]!.title.startsWith(part), "dragging selects the title");
    assert.equal(page.url().split("?")[0], base, "selecting the title does not open the paper");
    await page.evaluate(() => getSelection()?.removeAllRanges());
    await title.click();
    await page.locator(`#explain-${papers[0]!.slug}`).waitFor({ state: "visible" });
    await page.keyboard.press("Escape");
    // The problem and the answer open the explanation as well; the footer area does not.
    await card.locator(".card-description").click();
    await page.locator(`#explain-${papers[0]!.slug}`).waitFor({ state: "visible" });
    await page.keyboard.press("Escape");
    const footer = (await card.locator(".card-footer").boundingBox())!;
    await page.mouse.click(footer.x + footer.width * 0.45, footer.y + footer.height / 2);
    assert.equal(await page.evaluate(() => !!document.querySelector("dialog[open]")), false);
    assert.equal(page.url().split("?")[0], base, "the footer area opens nothing");
    const [reader] = await Promise.all([
      page.context().waitForEvent("page"),
      card.locator("a.read").click(),
    ]);
    await reader.waitForLoadState("load");
    assert.equal(reader.url(), base + papers[0]!.html);
    await reader.close();
    // The button beside the title leads to the same manuscript and opens no dialog. It starts level with the title
    // and takes the color of the paper's domain.
    const [manuscript] = await Promise.all([
      page.context().waitForEvent("page"),
      card.locator("a.read-paper").click(),
    ]);
    await manuscript.waitForLoadState("load");
    assert.equal(manuscript.url(), base + papers[0]!.html);
    await manuscript.close();
    assert.equal(await page.evaluate(() => !!document.querySelector("dialog[open]")), false);
    const [heading, button] = await Promise.all([
      card.locator(".card-title").boundingBox(),
      card.locator("a.read-paper").boundingBox(),
    ]);
    assert(
      button!.x > heading!.x + heading!.width && button!.height >= 44,
      "Read paper beside the title",
    );
    assert(Math.abs(button!.y - heading!.y) <= 6, "Read paper starts level with the title");
    // The pointer still rests on the button after the click, and its hover color is another.
    await page.mouse.move(2, 2);
    await card.evaluate(async (el) => {
      const same = () =>
        getComputedStyle(el.querySelector("a.read-paper")!).backgroundColor ===
        getComputedStyle(el.querySelector(".subject")!).color;
      for (let k = 0; k < 40 && !same(); k++) await new Promise((r) => setTimeout(r, 50));
      if (!same()) throw new Error("Read paper does not take the color of the domain");
    });
    assert.equal(page.url().split("?")[0], base, "the card stays on the directory");

    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
    await card.locator("button.share").click();
    const popover = page.locator("#share-" + papers[0]!.slug);
    await page.waitForFunction(
      (id) => document.getElementById(id)?.matches(":popover-open"),
      "share-" + papers[0]!.slug,
    );
    const link = await popover.locator("input").inputValue();
    assert.ok(link.endsWith("/?paper=" + papers[0]!.slug), "the shared link opens the explanation");
    for (const href of await popover
      .locator("a[href]")
      .evaluateAll((all) => all.map((a) => a.getAttribute("href")!)))
      assert.ok(
        href.includes(encodeURIComponent(link)),
        "every share intent carries the card link",
      );
    await popover.locator(".mk-share-links-url [data-share=copy]").click();
    await page.waitForFunction(
      (id) => document.querySelector(`#${id} output`)?.textContent === "Link copied",
      "share-" + papers[0]!.slug,
    );
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), link);
    await page.keyboard.press("Escape");
    assert.equal(await popover.evaluate((el) => el.matches(":popover-open")), false);
  });

  await step("deep links open dialogs and steps, and Back closes them", async () => {
    const [first, second] = papers;
    // A shared address opens the explanation at its step, and the address follows the steps.
    await page.goto(base + `?paper=${second!.slug}&step=3`);
    const explain = page.locator(`#explain-${second!.slug}`);
    await explain.waitFor({ state: "visible" });
    assert.equal(
      await explain.locator(".step[aria-current=step] .step-title").getAttribute("data-step"),
      "2",
    );
    await explain.locator("[data-step-move='1']").click();
    await page.waitForURL((url) => url.searchParams.get("step") === "4");
    await page.keyboard.press("Escape");
    await page.waitForURL((url) => !url.searchParams.has("paper"));
    // The link under each title names the guide and opens it, and the direct answer stands before the guide's answer.
    for (const paper of papers) {
      const card = page.locator("#paper-" + paper.slug);
      assert.match(
        await card.locator(".explain-open").innerText(),
        /^Explained in \d+ illustrated steps$/,
      );
      assert((await card.locator(".card-verdict").innerText()).length > 2);
      await card.locator(".explain-open").click();
      await page.waitForURL((url) => url.searchParams.get("paper") === paper.slug);
      await page.locator("#explain-" + paper.slug).waitFor({ state: "visible" });
      await page.goBack();
      await page.locator("#explain-" + paper.slug).waitFor({ state: "hidden" });
    }
    // Opening from the page adds an entry: Back closes the dialog and stays in the directory, Forward reopens it.
    await page.locator(`#paper-${first!.slug} .card-description`).click();
    await page.waitForURL((url) => url.searchParams.get("paper") === first!.slug);
    await page.goBack();
    await page.locator(`#explain-${first!.slug}`).waitFor({ state: "hidden" });
    assert.equal(page.url().split("?")[0], base);
    assert.equal(new URL(page.url()).searchParams.has("paper"), false);
    await page.goForward();
    await page.locator(`#explain-${first!.slug}`).waitFor({ state: "visible" });
    await page.keyboard.press("Escape");
    await page.waitForURL((url) => !url.searchParams.has("paper"));
    // The dialog fades out for 0.2 s, and the next steps take less.
    await page.locator(`#explain-${first!.slug}`).waitFor({ state: "hidden" });
    // A card in the hero opens its terms in About, with the address naming the section and the masthead the page.
    await page.locator('.involve a[data-about="research"]').click();
    await page.waitForURL((url) => url.searchParams.get("about") === "research");
    await page.locator("#about-page-involved").waitFor({ state: "visible" });
    assert.equal(
      await page.locator(".site-nav [aria-current]").getAttribute("data-about"),
      "involved",
    );
    await page.goBack();
    await page.waitForURL((url) => !url.searchParams.has("about"));
    await page.locator("#papers").waitFor({ state: "visible" });
    // A call to action on a card's illustration opens its process, not the explanation. The process links to the full
    // terms on the About page that holds them; Back returns to the process.
    await page.locator(`#paper-${first!.slug} .wanted[data-wanted=champion]`).click();
    const claim = page.locator(`#claim-${first!.slug}`);
    await claim.waitFor({ state: "visible" });
    await page.waitForURL((url) => url.searchParams.get("claim") === first!.slug);
    assert.equal(await page.locator(`#explain-${first!.slug}`).isVisible(), false);
    await claim.locator('a[data-about="champions"]').click();
    await page.waitForURL((url) => url.searchParams.get("about") === "champions");
    await page.locator("#about-page-involved").waitFor({ state: "visible" });
    await claim.waitFor({ state: "hidden" });
    const top = () =>
      page.evaluate(
        (id) => document.getElementById(id)!.getBoundingClientRect().top,
        "about-champions",
      );
    assert.ok(Math.abs(await top()) < 200, "the terms link opens About at its section");
    await page.goBack();
    await page.waitForURL((url) => url.searchParams.get("claim") === first!.slug);
    await claim.waitFor({ state: "visible" });
    await page.keyboard.press("Escape");
    await page.waitForURL((url) => !url.searchParams.has("claim"));
    // About pages, their sections and the problem origins have addresses of their own; an address of the removed
    // metrics still opens About.
    await page.goto(base + "?about=metrics");
    await page.locator("#about-page-vision").waitFor({ state: "visible" });
    await page.goto(base + "?about");
    await page.locator("#about-page-vision").waitFor({ state: "visible" });
    // A section in the middle of its page; the last one cannot rise further than the end of the page allows.
    await page.goto(base + "?about=humanity");
    await page.locator("#about-page-motivation").waitFor({ state: "visible" });
    assert.ok(
      Math.abs(
        await page.evaluate(
          () => document.getElementById("about-humanity")!.getBoundingClientRect().top,
        ),
      ) < 200,
      "the deep link jumps to its section",
    );
    // The contents beside a page list its headings. An entry jumps to its section, names it in the address and is
    // marked; scrolling from the top to the end marks every entry once, in order, and the last one at the end.
    await page.goto(base + "?about=motivation");
    const contents = page.locator("#about-page-motivation .about-contents");
    await contents.waitFor({ state: "visible" });
    const sections = await contents
      .locator("a[data-section]")
      .evaluateAll((links) => links.map((a) => a.getAttribute("data-section")!));
    const marked = () =>
      contents
        .locator("[aria-current]")
        .evaluateAll((links) => links.map((a) => a.getAttribute("data-section")));
    for (const target of [sections[2]!, sections[0]!, sections.at(-1)!]) {
      await contents.locator(`a[data-section="${target}"]`).click();
      await page.waitForURL((url) => url.searchParams.get("about") === target);
      // The last section is short, so the jump may end at the bottom of the page with its heading lower.
      const [top, atEnd] = await page.evaluate(
        (id) => [
          document.getElementById(id)!.getBoundingClientRect().top,
          innerHeight + scrollY >= document.documentElement.scrollHeight - 1,
        ],
        "about-" + target,
      );
      assert.ok(Math.abs(top as number) < 200 || atEnd, `the contents jump to ${target}: ${top}`);
      assert.deepEqual(await marked(), [target]);
    }
    if ((await page.viewportSize())!.width > 900) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.mouse.move(400, 500);
      const seen: string[] = [];
      for (let atEnd = false; !atEnd;) {
        await page.mouse.wheel(0, 60);
        await page.waitForTimeout(40);
        const [mark] = await marked();
        if (mark && seen.at(-1) !== mark) seen.push(mark);
        atEnd = await page.evaluate(
          () => innerHeight + scrollY >= document.documentElement.scrollHeight - 1,
        );
      }
      await page.waitForTimeout(100);
      const [last] = await marked();
      if (last && seen.at(-1) !== last) seen.push(last);
      assert.deepEqual(seen, sections, "scrolling marks every contents entry in order");
    }
    await page.goto(base);
    await page.goto(base + `?sources=${first!.slug}`);
    await page.locator(`#sources-${first!.slug}`).waitFor({ state: "visible" });
    await page.keyboard.press("Escape");
    await page.waitForURL((url) => !url.searchParams.has("sources"));
    await cards(page, papers.length);
  });

  await step("links to pages of earlier revisions forward to the current paper", async () => {
    for (const paper of papers)
      for (const [from, to] of Object.entries(paper.moved)) {
        // A PDF would download instead of navigating; tests/static.test.ts checks its entry in the 404 page.
        if (!from.endsWith(".html")) continue;
        const old = `${base}papers/${paper.slug}/${from}`;
        await page.goto(old);
        await page.waitForURL(`${base}papers/${paper.slug}/${to}`);
        assert((await page.textContent("body"))?.includes(paper.title));
        // The old address answers 404 on its way to the forward, which is expected here and nowhere else.
        for (let i = problems.length - 1; i >= 0; i--)
          if (
            problems[i]!.includes(old) ||
            /^console: Failed to load resource.*404/.test(problems[i]!)
          )
            problems.splice(i, 1);
      }
    await page.goto(base);
  });

  await step("footer exports BibTeX and returns to the top", async () => {
    const [bib] = await Promise.all([
      page.waitForEvent("download"),
      page.getByText("Export BibTeX").click(),
    ]);
    assert.equal(
      readFileSync(await bib.path(), "utf8"),
      readFileSync("dist/citations.bib", "utf8"),
    );
    await page.getByText("Back to top").click();
    await page.waitForFunction(() => scrollY === 0);
    await cards(page, papers.length);
  });
  await context.close();

  await step("papers and About are readable without JavaScript", async () => {
    const plain = await browser.newContext({ javaScriptEnabled: false });
    watch(plain, base);
    const tab = await plain.newPage();
    await tab.goto(base);
    assert.equal(await tab.locator("li.paper .title-link").count(), papers.length);
    assert(await tab.locator("#finder").isHidden());
    // Without the script every About page shows in turn, and the directory steps aside.
    await tab.locator('.site-nav a[data-about="vision"]').click();
    assert(await tab.locator("#about-page-vision").isVisible());
    assert(await tab.locator("#about-page-science .about-capabilities").isVisible());
    assert(await tab.locator("#about-page-vision .about-title").isVisible());
    assert(await tab.locator("#papers").isHidden());
    await tab.locator('.site-nav a[data-about="motivation"]').click();
    // The contents link scrolls, smoothly, to its page, which keeps a margin for the masthead above it. Without the
    // script waitForFunction does not run, so the check reads the position until the scroll has settled.
    const whyTop = () =>
      tab.evaluate(
        () => document.getElementById("about-page-motivation")!.getBoundingClientRect().top,
      );
    let top = await whyTop();
    for (let last = NaN; top !== last; top = await whyTop()) {
      last = top;
      await tab.waitForTimeout(150);
    }
    assert.ok(top >= 0 && top < 160, `a contents link scrolls to its page: ${top}`);
    await tab.goto(base);
    for (const { slug } of papers) {
      await tab.click(`#paper-${slug} a.sources-link`);
      assert(await tab.locator("#sources-" + slug).isVisible());
    }
    await plain.close();
  });

  await step("the site works offline from disk and respects reduced motion", async () => {
    const index = pathToFileURL(resolve("dist/index.html")).href;
    const local = await browser.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    watch(local, "file://");
    const tab = await local.newPage();
    await tab.goto(index);
    assert(await tab.locator(".motion").isHidden());
    assert.equal(await tab.evaluate(() => document.getAnimations().length), 0);
    // The user asked for a short badge that names the subfield: on a phone every badge keeps to one line, so all
    // have the height of the shortest.
    const badges = await tab
      .locator("li.paper .badge.goal")
      .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
    assert.equal(badges.length, 3);
    assert.equal(
      new Set(badges).size,
      1,
      "a subfield badge wraps on a phone: " + badges.join(", "),
    );
    // On a phone the invitation cards keep their titles and email links; their text stands on the About page.
    assert.equal(await tab.locator(".involve-card p").first().isVisible(), false);
    assert.equal(await tab.locator(".involve-card .involve-mail").first().isVisible(), true);
    await tab.fill("#query", "ramsey");
    await cards(tab, 1);
    assert.equal(tab.url(), index);
    await tab.screenshot({ path: output + "/mobile.png", fullPage: true });
    await tab.locator("li.paper .card-media").click({ force: true });
    const [reader] = await Promise.all([
      local.waitForEvent("page"),
      tab.locator("dialog[open] a.read").click(),
    ]);
    await reader.waitForURL(pathToFileURL(resolve("dist")).href + "/papers/**");
    await local.close();
  });

  await step("the server exits cleanly on SIGTERM", async () => {
    server.kill("SIGTERM");
    assert.equal(await server.exited, 0);
  });
} finally {
  await browser.close();
  server.kill();
}
await Bun.write(output + "/report.json", JSON.stringify({ passed }, null, 2) + "\n");
console.log("Passed " + passed.length + " browser checks.");
