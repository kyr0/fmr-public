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
    assert.equal(await page.textContent("#about-title"), "About Cognitevo");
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
    // The invitation in the hero opens About at its terms, with the address and the contents naming that section.
    await page.locator(".involve a[data-section]").click();
    await page.waitForURL((url) => url.searchParams.get("about") === "involved");
    await page.locator("#about-dialog").waitFor({ state: "visible" });
    const involved = await page.evaluate(() => ({
      top:
        document.getElementById("about-involved")!.getBoundingClientRect().top -
        document.getElementById("about-dialog")!.getBoundingClientRect().top,
      marked: document
        .querySelector('#about-dialog [aria-current="location"]')
        ?.getAttribute("data-about-section"),
    }));
    assert.ok(involved.top < 200, "the invitation opens About at its terms");
    assert.equal(involved.marked, "involved");
    await page.keyboard.press("Escape");
    await page.waitForURL((url) => !url.searchParams.has("about"));
    // A call to action on a card's illustration opens its process, not the explanation. The process links to the full
    // terms in About, which lie over it until they are closed.
    await page.locator(`#paper-${first!.slug} .wanted[data-wanted=champion]`).click();
    const claim = page.locator(`#claim-${first!.slug}`);
    await claim.waitFor({ state: "visible" });
    await page.waitForURL((url) => url.searchParams.get("claim") === first!.slug);
    assert.equal(await page.locator(`#explain-${first!.slug}`).isVisible(), false);
    await claim.locator('a[data-section="champions"]').click();
    await page.waitForURL((url) => url.searchParams.get("about") === "champions");
    await page.locator("#about-dialog").waitFor({ state: "visible" });
    assert.equal(await claim.isVisible(), true, "the terms lie over the process");
    await page.keyboard.press("Escape");
    await page.waitForURL((url) => url.searchParams.get("claim") === first!.slug);
    await page.keyboard.press("Escape");
    await page.waitForURL((url) => !url.searchParams.has("claim"));
    // About, its sections, its metrics and the problem origins have addresses of their own.
    await page.goto(base + "?about=metrics");
    await page.locator("#about-dialog[data-view=metrics]").waitFor({ state: "visible" });
    await page.goto(base + "?about=applications");
    const about = page.locator("#about-dialog");
    await about.waitFor({ state: "visible" });
    const offset = () =>
      page.evaluate(
        (id) =>
          document.getElementById(id)!.getBoundingClientRect().top -
          document.getElementById("about-dialog")!.getBoundingClientRect().top,
        "about-applications",
      );
    assert.ok((await offset()) < 200, "the deep link jumps to its section");
    // The contents jump inside the dialog, name the section in the address and mark the clicked entry, also after
    // the reader has scrolled; a smooth jump once left the preceding entry marked.
    if ((await page.viewportSize())!.width > 900) {
      const current = () =>
        page.evaluate(() =>
          document
            .querySelector('#about-dialog [aria-current="location"]')
            ?.getAttribute("data-about-section"),
        );
      for (const [scroll, target] of [
        [500, "transfer"],
        [-900, "applications"],
        [0, "challenge"],
        [0, "cognition"],
      ] as const) {
        await about.evaluate((el, d) => el.scrollBy(0, d), scroll);
        await page.waitForTimeout(150);
        await about.locator(`a[data-about-section="${target}"]`).click();
        await page.waitForURL((url) => url.searchParams.get("about") === target);
        // Wait until the smooth scroll has settled.
        let last = -1;
        for (let top = await about.evaluate((el) => el.scrollTop); top !== last;) {
          last = top;
          await page.waitForTimeout(150);
          top = await about.evaluate((el) => el.scrollTop);
        }
        assert.equal(await current(), target, `the contents mark ${target}`);
      }
      // Scrolling from the top to the end marks every entry once, in order, and the last one at the end; the last
      // sections are too short to reach the marking line on their own.
      await about.evaluate((el) => el.scrollTo(0, 0));
      const box = (await about.boundingBox())!;
      await page.mouse.move(box.x + box.width / 3, box.y + box.height / 2);
      const seen: string[] = [];
      for (let atEnd = false; !atEnd;) {
        await page.mouse.wheel(0, 80);
        await page.waitForTimeout(40);
        const mark = (await current())!;
        if (seen.at(-1) !== mark) seen.push(mark);
        atEnd = await about.evaluate((el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 1);
      }
      await page.waitForTimeout(100);
      if (seen.at(-1) !== (await current())) seen.push((await current())!);
      const order = await about
        .locator("a[data-about-section]")
        .evaluateAll((links) => links.map((a) => a.getAttribute("data-about-section")));
      assert.deepEqual(seen, order, "scrolling marks every contents entry in order");
    }
    // A reference to another paper opens that paper's explanation over this one; closing it returns here.
    await page.goto(base + "?paper=binary-probes&step=1");
    const binary = page.locator("#explain-binary-probes");
    await binary.waitFor({ state: "visible" });
    await binary.locator('p a[data-dialog="explain-singer-c59"]').click();
    await page.waitForURL((url) => url.searchParams.get("paper") === "singer-c59");
    await page.locator("#explain-singer-c59").waitFor({ state: "visible" });
    const open = () =>
      page.evaluate(() => [...document.querySelectorAll("dialog[open]")].map((d) => d.id).sort());
    assert.deepEqual(await open(), ["explain-binary-probes", "explain-singer-c59"]);
    await page.keyboard.press("Escape");
    await page.waitForURL((url) => url.searchParams.get("paper") === "binary-probes");
    await page.locator("#explain-singer-c59").waitFor({ state: "hidden" });
    assert.deepEqual(await open(), ["explain-binary-probes"]);
    await page.keyboard.press("Escape");
    await page.waitForURL((url) => !url.searchParams.has("paper"));
    await page.goto(base + "?about=applications");
    await about.waitFor({ state: "visible" });
    // An application opens the last step of its paper's explanation over About. Closing it, or Back, returns to
    // About at the same place.
    const application = about.locator(".about-applications a[data-dialog]").first();
    for (const leave of ["Escape", "Back"]) {
      await application.scrollIntoViewIfNeeded();
      const before = page.url();
      const at = await about.evaluate((el) => el.scrollTop);
      await application.click();
      await page.waitForURL((url) => url.searchParams.has("paper") && url.searchParams.has("step"));
      await page.locator("dialog.explain-dialog[open]").waitFor({ state: "visible" });
      assert(await about.evaluate((el: HTMLDialogElement) => el.open), "About stays open below");
      if (leave === "Escape") await page.keyboard.press("Escape");
      else await page.goBack();
      await page.waitForURL(before);
      await page.locator("dialog.explain-dialog[open]").waitFor({ state: "detached" });
      assert(await about.isVisible());
      // Focus returns to the link, which may nudge the scroll by a pixel or two; a jump would move far more.
      const now = await about.evaluate((el) => el.scrollTop);
      assert.ok(Math.abs(now - at) < 12, `About kept its place: ${at} → ${now}`);
    }
    await page.keyboard.press("Escape");
    await page.waitForURL((url) => !url.searchParams.has("about"));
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
    await tab.getByRole("link", { name: "About Cognitevo" }).click();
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
