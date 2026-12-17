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
  html: string;
  pdf: string;
  sha256: string;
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

  await step("About, metrics and source dialogs", async () => {
    await page.click("#about");
    assert.equal(await page.textContent("#about-title"), "About FMR");
    await page.click('#about-dialog button[aria-label="Close"]');
    await page.waitForSelector("#about-dialog", { state: "hidden" });
    for (const { slug } of papers) {
      await page.click(`#paper-${slug} [data-metrics]`);
      assert.equal(await page.textContent("#about-title"), "Research metrics");
      assert(await page.locator("#about-dialog .session-facts").isVisible());
      // The dialog fades in, and Playwright counts opacity 0 as visible.
      await page.waitForFunction(
        () => getComputedStyle(document.querySelector("#about-dialog")!).opacity === "1",
      );
      await page.screenshot({ path: output + "/metrics.png" });
      await page.keyboard.press("Escape");
      await page.waitForSelector("#about-dialog", { state: "hidden" });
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
      // The title link covers the card, so a click on the artwork must open the manuscript. `force` keeps the
      // real mouse event but skips Playwright's check that the artwork itself receives it.
      await card.locator(".card-media").click({ force: true });
      await page.waitForURL(base + paper.html);
      await page.waitForLoadState("load");
      assert((await page.textContent("body"))?.includes(paper.title));
      await page.screenshot({ path: `${output}/${paper.slug}.png` });
      await page.goBack();
      await cards(page, papers.length);
    }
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
    await tab.getByRole("link", { name: "About FMR" }).click();
    assert(await tab.locator("#about-dialog").isVisible());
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
    await tab.fill("#query", "ramsey");
    await cards(tab, 1);
    assert.equal(tab.url(), index);
    await tab.screenshot({ path: output + "/mobile.png", fullPage: true });
    await tab.locator("li.paper .card-media").click({ force: true });
    await tab.waitForURL(pathToFileURL(resolve("dist")).href + "/papers/**");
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
