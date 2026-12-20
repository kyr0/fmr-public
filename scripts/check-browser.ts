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
import { chartLabel, count } from "../src/growth.ts";
import { leanGraph } from "../src/lean-graph.ts";
import { growth, metrics, opening, tree, treeSize } from "./growth.ts";
import { graph as smu, output as smuFile } from "./smu.ts";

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
      // The drawings of the capability cards show with their card, in the dialog that the map opens.
      for (const drawing of await view.locator("svg.about-art:visible").all())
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

  await step(
    "the capabilities are a map of a brain, and a box opens its card in a dialog",
    async () => {
      // The user asked for a brain with a dot per capability, a line from each dot to a small box with the
      // capability's name, and the card in a dialog when the reader selects the box.
      const tab = await context.newPage();
      await tab.goto(base);
      await tab.locator('.site-nav a[data-about="science"]').click();
      const figure = tab.locator("#about-page-science .about-brain");
      await figure.scrollIntoViewIfNeeded();
      const boxes = figure.locator("a.about-module");
      const names = await figure.locator(".about-module-name").allInnerTexts();
      assert.equal(names.length, 11);
      // With the script the cards stay out of sight until a box opens one.
      assert(await tab.locator("#about-page-science .about-capabilities").isHidden());
      // At this width a line leads from each box to its dot: it starts at the middle of the box's inner edge, its dot
      // lies in the brain, and no name is cut.
      const drawn = await figure.evaluate((element) => {
        const drawing = element.querySelector<SVGSVGElement>(".about-brain-wide")!;
        const shape = drawing.querySelector<SVGPathElement>(".brain-shape")!;
        const [whole, inner] = [drawing.getScreenCTM()!, shape.getScreenCTM()!.inverse()];
        return Array.from(element.querySelectorAll<HTMLElement>("a.about-module"), (box) => {
          const rect = box.getBoundingClientRect();
          const part = drawing.querySelector(`[data-module="${box.dataset.capability}"]`)!;
          const start = part
            .querySelector<SVGPathElement>(".brain-lead")!
            .getPointAtLength(0)
            .matrixTransform(whole);
          const dot = part.querySelector(".brain-dot")!.getBoundingClientRect();
          const centre = new DOMPoint(dot.left + dot.width / 2, dot.top + dot.height / 2);
          const left = box.closest("[data-side]")!.getAttribute("data-side") === "left";
          return {
            gap: Math.hypot(
              start.x - (left ? rect.right : rect.left),
              start.y - (rect.top + rect.height / 2),
            ),
            inside: shape.isPointInFill(centre.matrixTransform(inner)),
            cut: box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1,
          };
        });
      });
      for (const [i, box] of drawn.entries()) {
        assert(box.gap < 1.5, `the line of box ${i + 1} misses its box by ${box.gap}px`);
        assert(box.inside, `the dot of box ${i + 1} lies outside the brain`);
        assert(!box.cut, `the name of box ${i + 1} is cut`);
      }
      assert(await figure.locator(".about-brain-narrow").isHidden());
      // The dot and the line of a box stand out while the pointer is on the box.
      const marked = () =>
        figure
          .locator(".about-brain-wide .brain-module.is-active")
          .evaluateAll((parts) => parts.map((part) => part.getAttribute("data-module")));
      await boxes.nth(4).hover();
      assert.deepEqual(await marked(), ["5"]);
      await boxes.nth(0).hover();
      assert.deepEqual(await marked(), ["1"]);
      // A box opens its card: the same text as the card in the page, with its number, named by its title.
      const modal = tab.locator("#capability-dialog");
      const text = (element: Element) => element.textContent!.replace(/\s+/g, " ").trim();
      const shown = async () => ({
        count: await modal.locator(".capability-count").innerText(),
        title: await modal.locator("#capability-title").innerText(),
        number: await modal
          .locator(".about-capability-head")
          .evaluate((head) => getComputedStyle(head, "::before").content),
        same:
          (await modal.locator(".about-capability").evaluate(text)) ===
          (await tab
            .locator(
              `#capability-${await modal.locator(".about-capability-head").getAttribute("data-n")}`,
            )
            .evaluate(text)),
      });
      const expected = (number: number) => ({
        count: `Capability ${number} of 11`,
        title: names[number - 1]!,
        number: `"${number}"`,
        same: true,
      });
      await boxes.nth(2).click();
      await modal.waitFor();
      assert.deepEqual(await shown(), expected(3));
      assert.equal(await modal.getAttribute("aria-labelledby"), "capability-title");
      const focused = () =>
        tab.evaluate(() => {
          const element = document.activeElement;
          return element?.getAttribute("aria-label") ?? element?.getAttribute("data-capability");
        });
      assert.equal(await focused(), "Close");
      for (const label of ["LLM without FMR", "What FMR adds", "Current status:"])
        assert(await modal.getByText(label, { exact: true }).isVisible(), label);
      assert(
        (await modal.locator("svg.about-art").boundingBox())!.width >= 64,
        "the card's drawing collapsed in the dialog",
      );
      await tab.screenshot({ path: output + "/capability.png" });
      // The arrows and the arrow keys step through the cards and stop at the first and the last.
      const [back, next] = [-1, 1].map((move) => modal.locator(`[data-capability-move="${move}"]`));
      await tab.keyboard.press("ArrowRight");
      assert.deepEqual(await shown(), expected(4));
      await back!.click();
      await back!.click();
      await back!.click();
      assert.deepEqual(await shown(), expected(1));
      assert(await back!.isDisabled());
      assert.equal(await focused(), "Next capability");
      await tab.keyboard.press("ArrowLeft");
      assert.deepEqual(await shown(), expected(1));
      for (let press = 0; press < 12; press++) await tab.keyboard.press("ArrowRight");
      assert.deepEqual(await shown(), expected(11));
      assert((await next!.isDisabled()) && (await back!.isEnabled()));
      // Escape closes the dialog and returns the focus to the box; a click beside the dialog closes it as well.
      await tab.keyboard.press("Escape");
      await modal.waitFor({ state: "hidden" });
      assert.equal(await focused(), "3");
      await boxes.nth(0).click();
      await modal.waitFor();
      await tab.mouse.click(8, 8);
      await modal.waitFor({ state: "hidden" });
      // Back leaves the page below the dialog, so the dialog closes with it.
      await boxes.nth(6).click();
      await modal.waitFor();
      await tab.goBack();
      await modal.waitFor({ state: "hidden" });
      await tab.locator("#papers").waitFor();
      // On a phone the boxes stand below the brain, whose dots carry the boxes' numbers, and the card fits the window.
      await tab.setViewportSize({ width: 390, height: 844 });
      await tab.goto(base + "?about=cognition");
      await figure.scrollIntoViewIfNeeded();
      assert(await figure.locator(".about-brain-wide").isHidden());
      assert.deepEqual(
        await figure.locator(".about-brain-narrow .brain-num").allTextContents(),
        names.map((_, i) => String(i + 1)),
      );
      assert(
        await tab.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        "the map scrolls sideways on a phone",
      );
      await boxes.nth(10).click();
      await modal.waitFor();
      assert.deepEqual(await shown(), expected(11));
      const frame = (await modal.boundingBox())!;
      assert(frame.x >= 0 && frame.x + frame.width <= 390 && frame.height <= 844);
      await tab.screenshot({ path: output + "/capability-phone.png" });
      await tab.close();
    },
  );

  await step("the counts in the tiles run up when they come into view", async () => {
    const tab = await context.newPage();
    await tab.goto(base + "?about=science");
    // The build wrote the counts into the page; the script shows them differently only while they run.
    const written = await tab.evaluate(async () => {
      const page = new DOMParser().parseFromString(
        await (await fetch(location.href)).text(),
        "text/html",
      );
      return Array.from(
        page.querySelectorAll("#about-page-science .statistic-value"),
        (value) => value.textContent!,
      );
    });
    assert.equal(written.length, 10);
    assert(written.every((count) => /^[\d,]+$/.test(count)));
    const values = tab.locator("#about-page-science .statistic-value");
    // Below the window every count waits at zero.
    assert.deepEqual(
      await values.allTextContents(),
      written.map(() => "0"),
    );
    // What the first tile shows while it comes into view: rising numbers that end at its count.
    await values.first().evaluate((value) => {
      const seen: string[] = [];
      Object.assign(window, { seen });
      new MutationObserver(() => seen.push(value.textContent!)).observe(value, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    });
    await values.first().scrollIntoViewIfNeeded();
    await tab.waitForFunction(
      (count) =>
        document.querySelector("#about-page-science .statistic-value")!.textContent === count,
      written[0]!,
    );
    const seen = (await tab.evaluate(() => (window as unknown as { seen: string[] }).seen)).map(
      (count) => Number(count.replaceAll(",", "")),
    );
    assert(seen.length > 5, "the count did not run: " + seen.join(" "));
    assert(
      seen.every((count, i) => i === 0 || count >= seen[i - 1]!),
      "the count fell: " + seen.join(" "),
    );
    // Every tile ends with the count the build wrote.
    for (let i = 0; i < written.length; i++) await values.nth(i).scrollIntoViewIfNeeded();
    await tab.waitForFunction(
      (counts) =>
        Array.from(
          document.querySelectorAll("#about-page-science .statistic-value"),
          (value) => value.textContent,
        ).join("|") === counts,
      written.join("|"),
    );
    // A printed page gets the counts as they are, also for tiles that never came into view.
    await tab.reload();
    assert.equal(await values.first().textContent(), "0");
    await tab.evaluate(() => dispatchEvent(new Event("beforeprint")));
    assert.deepEqual(await values.allTextContents(), written);
    await tab.close();
    // A reader who asked for reduced motion gets the counts at once.
    const calm = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      reducedMotion: "reduce",
    });
    watch(calm, base);
    const quiet = await calm.newPage();
    await quiet.goto(base + "?about=science");
    assert.deepEqual(
      await quiet.locator("#about-page-science .statistic-value").allTextContents(),
      written,
    );
    await calm.close();
  });

  await step(
    "the mark between two boxes set against each other keeps room on both sides",
    async () => {
      // The user asked for more room between the two boxes of a contrast. The mark between them, drawn by the
      // stylesheet, stands clear of both, side by side and stacked.
      const tab = await context.newPage();
      for (const [address, name] of [
        ["?about=purpose", ".about-contrast"],
        ["?about=motivation", ".about-mirror"],
      ] as const)
        for (const width of [1280, 390]) {
          await tab.setViewportSize({ width, height: 900 });
          await tab.goto(base + address);
          const pair = tab.locator(name).first();
          await pair.scrollIntoViewIfNeeded();
          const room = await pair.evaluate((element) => {
            const [first, second] = Array.from(element.children, (box) =>
              box.getBoundingClientRect(),
            );
            const size = parseFloat(getComputedStyle(element, "::after").width);
            const stacked = second!.top >= first!.bottom;
            const gap = stacked ? second!.top - first!.bottom : second!.left - first!.right;
            return { stacked, each: (gap - size) / 2 };
          });
          assert.equal(room.stacked, width === 390, name + " at " + width);
          assert(room.each >= 12, `${name} at ${width}: ${room.each}px beside the mark`);
        }
      await tab.close();
    },
  );

  await step("an arrow leads from each drawing of the loop to the next", async () => {
    // The user had the numbers of the four steps removed and asked for arrows between the drawings. The stylesheet
    // draws each arrow as a line with a head: across between two drawings side by side, down between two stacked.
    const tab = await context.newPage();
    for (const width of [1280, 390]) {
      await tab.setViewportSize({ width, height: 900 });
      await tab.goto(base + "?about=goal");
      const loop = tab.locator("#about-page-vision .about-loop");
      await loop.scrollIntoViewIfNeeded();
      const steps = await loop.evaluate((element) =>
        Array.from(element.querySelectorAll(".mk-process-step"), (step) => {
          const frame = step.getBoundingClientRect();
          const { left, right, top, bottom } = step
            .querySelector("svg.about-art")!
            .getBoundingClientRect();
          const part = (name: string) => {
            const style = getComputedStyle(step, name);
            if (style.content === "none") return null;
            const [x, y, w, h] = [style.left, style.top, style.width, style.height].map(parseFloat);
            return { left: frame.left + x!, top: frame.top + y!, width: w!, height: h! };
          };
          return {
            art: { left, right, top, bottom },
            line: part("::before"),
            head: part("::after"),
          };
        }),
      );
      assert.equal(steps.length, 4);
      assert.equal(await loop.locator(".mk-process-step-number").count(), 0);
      const across = width === 1280;
      for (const [i, { art, line, head }] of steps.entries()) {
        const next = steps[i + 1]?.art;
        if (!next) {
          assert(!line && !head, "an arrow leaves the last step");
          continue;
        }
        assert(line && head, `no arrow after step ${i + 1}`);
        if (across) {
          // Between the two drawings, at their height.
          assert(line.left > art.right && line.left + line.width < next.left, `step ${i + 1}`);
          assert(line.width > 40 && line.top > art.top && line.top < art.bottom, `step ${i + 1}`);
          assert(head.left > line.left + line.width / 2 && head.left < next.left, `step ${i + 1}`);
        } else {
          // Below one drawing and above the next, in their column.
          assert(line.top > art.bottom && line.top + line.height < next.top, `step ${i + 1}`);
          assert(
            line.height > 20 && line.left > art.left && line.left < art.right,
            `step ${i + 1}`,
          );
          assert(head.top > line.top + line.height / 2 && head.top < next.top, `step ${i + 1}`);
        }
      }
    }
    await tab.close();
  });

  await step("the projects that Cognitevo builds on are a timeline", async () => {
    // The user asked for the horizontal, alternating timeline of defuss-shadcn: the boxes lie in turn below and
    // above one line of dots.
    const tab = await context.newPage();
    await tab.goto(base + "?about=cogitevo");
    const line = tab.locator("#about-page-vision .about-timeline");
    await line.scrollIntoViewIfNeeded();
    const measure = () =>
      line.evaluate((list) => {
        const box = (element: Element) => {
          const { left, right, top, bottom } = element.getBoundingClientRect();
          return { left, right, top, bottom };
        };
        return {
          frame: box(list),
          wide: list.scrollWidth > list.clientWidth + 1,
          items: Array.from(list.querySelectorAll(".timeline-item"), (item) => ({
            dot: box(item.querySelector(".timeline-dot")!),
            card: box(item.querySelector(".timeline-content")!),
          })),
        };
      });
    let { frame, wide, items } = await measure();
    assert.equal(items.length, 4);
    assert(!wide, "the timeline scrolls sideways");
    const middle = (dot: { top: number; bottom: number }) => (dot.top + dot.bottom) / 2;
    for (const [i, { dot, card }] of items.entries()) {
      // One line of dots from left to right, and every box inside the timeline.
      assert(Math.abs(middle(dot) - middle(items[0]!.dot)) < 1, "the dots are not on one line");
      if (i) assert(dot.left > items[i - 1]!.dot.right);
      assert(
        card.left >= frame.left - 1 && card.right <= frame.right + 1,
        "a box leaves the timeline",
      );
      // The boxes alternate: the first lies below the line, the next above it.
      assert(
        i % 2 ? card.bottom < dot.top : card.top > dot.bottom,
        `box ${i + 1} is on the wrong side`,
      );
      // A box may be wider than its column, yet it stays under or over its own dot and clear of the box beside it
      // on the same side.
      assert(card.left <= dot.left && card.right >= dot.right, `box ${i + 1} is not at its dot`);
      if (i > 1) assert(card.left > items[i - 2]!.card.right, `box ${i + 1} overlaps box ${i - 1}`);
    }
    await tab.screenshot({ path: output + "/timeline.png" });
    // On a phone four boxes do not fit side by side: the timeline runs from top to bottom, dots at the left.
    await tab.setViewportSize({ width: 390, height: 844 });
    await line.scrollIntoViewIfNeeded();
    ({ frame, wide, items } = await measure());
    assert(!wide, "the timeline scrolls sideways on a phone");
    for (const [i, { dot, card }] of items.entries()) {
      assert(Math.abs(dot.left - items[0]!.dot.left) < 1, "the dots are not in one column");
      assert(card.left > dot.right && card.right <= frame.right + 1);
      if (i) assert(card.top > items[i - 1]!.card.bottom, "two boxes overlap on a phone");
    }
    // A line joins each dot to the next.
    const joined = await line.evaluate((list) =>
      Array.from(list.querySelectorAll(".timeline-item"), (item) => {
        const style = getComputedStyle(item, "::before");
        return style.display === "none" ? 0 : parseFloat(style.height);
      }),
    );
    assert(joined.slice(0, 3).every((height) => height > 100) && joined[3] === 0, joined.join(" "));
    assert(
      await tab.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      "the timeline makes the page scroll sideways",
    );
    await tab.close();
  });

  await step("the growth chart loads on demand and follows its tabs", async () => {
    // The chart draws with ECharts, which is larger than the rest of the site together. The directory and the About
    // pages without a chart never request it; Science requests it when the chart comes near the window.
    const tab = await context.newPage();
    const loaded: string[] = [];
    tab.on("request", (request) => loaded.push(request.url().slice(base.length)));
    await tab.goto(base + "?about=vision");
    await tab.locator("#about-page-vision").waitFor({ state: "visible" });
    await tab.locator('.site-nav a[data-about="science"]').click();
    await tab.locator("#about-page-science").waitFor({ state: "visible" });
    await tab.waitForTimeout(400);
    assert(!loaded.includes("charts.js"), "the chart script loaded before the chart came near");
    const frame = tab.locator("#about-page-science .about-growth");
    const chart = frame.locator(".chart");
    const tabs = frame.locator('[role="tab"]');
    const drawn = (row: (typeof metrics)[number], mode: "values" | "changes") =>
      chart
        .locator("svg text", {
          hasText: new RegExp(
            "^" + count(row[mode].at(-1)!, mode === "changes").replace("+", "\\+") + "$",
          ),
        })
        .first()
        .waitFor();
    const described = async (row: (typeof metrics)[number], mode: "values" | "changes") => {
      await drawn(row, mode);
      assert.equal(await chart.getAttribute("aria-label"), chartLabel(growth, row, mode));
      assert.equal(await frame.locator(".chart-dek").textContent(), row.meaning);
    };
    await frame.scrollIntoViewIfNeeded();
    // The first chart is the one the build wrote into the page: the totals of the first metric.
    await described(opening, "values");
    assert(loaded.includes("charts.js"));
    // The chart needs the core runtime of defuss-shadcn, which runs before it.
    assert(
      loaded.indexOf("runtime.js") >= 0 &&
        loaded.indexOf("runtime.js") < loaded.indexOf("charts.js"),
    );
    // Every row of tiles starts at the edge of the text column: the indent of a list in the text once moved them in.
    const edges = await tab.evaluate(() => {
      const left = (e: Element) => Math.round(e.getBoundingClientRect().left);
      const page = document.querySelector("#about-page-science")!;
      return {
        heading: left(page.querySelector("#about-parts")!),
        tiles: Array.from(page.querySelectorAll("ul.about-tiles"), left),
      };
    });
    assert.deepEqual(edges.tiles, [edges.heading, edges.heading, edges.heading]);
    // The user asked for tabs at the left of the chart: they stand in a column beside it.
    const [first, second, plot] = await Promise.all(
      [tabs.nth(0), tabs.nth(1), chart].map((part) => part.boundingBox()),
    );
    assert(second!.y > first!.y, "the tabs are no column");
    assert(first!.x + first!.width <= plot!.x, "the tabs are not at the left of the chart");
    // Another tab: the chart, its description and its text for assistive technology follow it.
    await tabs.nth(1).click();
    await described(metrics[1]!, "values");
    assert.equal(await tabs.nth(1).getAttribute("aria-selected"), "true");
    assert.equal(await tabs.nth(0).getAttribute("aria-selected"), "false");
    assert.equal(
      await frame.locator('[role="tabpanel"]').getAttribute("aria-labelledby"),
      await tabs.nth(1).getAttribute("id"),
    );
    // The arrow keys move between the tabs and select the one they reach; End goes to the last.
    await tabs.nth(1).press("ArrowDown");
    await described(metrics[2]!, "values");
    assert.equal(await tab.evaluate(() => document.activeElement?.textContent), metrics[2]!.label);
    await tabs.nth(2).press("End");
    const tests = metrics.at(-1)!;
    await described(tests, "values");
    // Per release: bars of the change against the release before.
    await frame.locator('.toggle[value="changes"]').click();
    await described(tests, "changes");
    assert.equal(
      await frame.locator('.toggle[value="changes"]').getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(
      await frame.locator('.toggle[value="values"]').getAttribute("aria-pressed"),
      "false",
    );
    // The chart takes the page's colors and follows the theme.
    const light = await chart
      .locator("svg text")
      .first()
      .evaluate((text) => getComputedStyle(text).fill);
    await tab.click("#theme");
    await tab.waitForFunction(
      (before) => getComputedStyle(document.querySelector(".chart svg text")!).fill !== before,
      light,
    );
    await tab.click("#theme");
    await tab.screenshot({ path: output + "/growth.png" });
    // The router sets the page again when the reader returns, and the chart opens as the build wrote it.
    await tab.locator('.site-nav a[data-about="vision"]').click();
    await tab.locator("#about-page-vision").waitFor({ state: "visible" });
    await tab.locator('.site-nav a[data-about="science"]').click();
    await frame.scrollIntoViewIfNeeded();
    await described(opening, "values");
    assert.equal(await tabs.nth(0).getAttribute("aria-selected"), "true");
    // On a phone the tabs lie above the chart, and the chart does not make the page scroll sideways.
    await tab.setViewportSize({ width: 360, height: 800 });
    await frame.scrollIntoViewIfNeeded();
    await tab.waitForTimeout(300);
    assert((await tabs.nth(0).boundingBox())!.y < (await chart.boundingBox())!.y);
    assert(
      await tab.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      "the growth section scrolls sideways on a phone",
    );
    await tab.close();
  });

  await step("the graph loads on demand and shows the folders of the Lean tree", async () => {
    // The user asked for the Lean folder of kyr0/math in the Graph Explorer: every level of folders one level of the
    // graph, every Lean file a leaf. The explorer, its styles and the tree are 1.3 MB compressed, so no page
    // requests them before the graph comes near.
    const tab = await context.newPage();
    const loaded: string[] = [];
    tab.on("request", (request) => loaded.push(request.url().slice(base.length)));
    await tab.goto(base + "?about=vision");
    await tab.locator("#about-page-vision").waitFor({ state: "visible" });
    await tab.locator('.site-nav a[data-about="science"]').click();
    await tab.locator("#about-page-science").waitFor({ state: "visible" });
    await tab.waitForTimeout(400);
    const files = ["graph.css", "runtime.js", "graph.js", "assets/lean-tree.json"];
    assert(!files.some((file) => loaded.includes(file)), "the graph loaded before it came near");
    const graph = tab.locator("#lean-graph");
    const shown = async () => {
      await graph.scrollIntoViewIfNeeded();
      await tab.waitForFunction(
        () => document.querySelector<HTMLElement>("#lean-graph")?.dataset.shown === "true",
      );
      await tab.waitForTimeout(600);
    };
    const inspect = () =>
      graph.evaluate((el) => {
        const explorer = (
          globalThis as unknown as {
            df$: {
              shadcn: {
                graphExplorer: {
                  inspect(el: Element): {
                    view: string;
                    cam: { z: number };
                    graph: { nodes: number; clusters: number; edges: number };
                  };
                };
              };
            };
          }
        ).df$.shadcn.graphExplorer;
        const { view, cam, graph } = explorer.inspect(el);
        return { view, zoom: cam.z, ...graph, scroll: window.scrollY };
      });
    await shown();
    for (const file of files) assert(loaded.includes(file), file + " was not requested");
    // Once the explorer runs it is a named region for assistive technology.
    assert.equal(await graph.getAttribute("role"), "application");
    assert.equal(await graph.getAttribute("aria-label"), await graph.getAttribute("data-label"));
    // The explorer holds every Lean file of the snapshot and every cluster of its folders, without links.
    const lean = leanGraph(tree);
    const labels = lean.data.clusters.label;
    let state = await inspect();
    assert.deepEqual(
      { nodes: state.nodes, clusters: state.clusters, edges: state.edges },
      { nodes: treeSize.files, clusters: labels.length, edges: 0 },
    );
    // The view opens in the folder that holds nearly all files, and the names on the graph are that folder's
    // subfolders. The user had the path above the graph removed.
    assert.equal(state.view, "c" + lean.open);
    assert.equal(await tab.locator(".about-graph .breadcrumb").count(), 0);
    const views = async (view: string) => {
      for (let wait = 0; wait < 50 && (await inspect()).view !== view; wait++)
        await tab.waitForTimeout(100);
      assert.equal((await inspect()).view, view);
    };
    const below = labels.filter((_, i) => lean.data.clusters.parent[i] === lean.open);
    const names = await graph.locator(".graph-explorer-label").allInnerTexts();
    assert(names.length > 0 && names.every((name) => below.includes(name)), names.join(", "));
    await tab.screenshot({ path: output + "/graph.png" });
    // The user asked for a graph that zooms directly: the wheel zooms it at once and leaves the page where it is.
    const box = (await graph.boundingBox())!;
    await tab.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await tab.mouse.wheel(0, -200);
    await tab.waitForTimeout(600);
    const next = await inspect();
    assert(
      next.scroll === state.scroll && next.zoom > state.zoom,
      "the wheel did not zoom the graph",
    );
    await tab.locator('.about-graph [data-graph-explorer-action="fit"]').click();
    await tab.waitForTimeout(600);
    // A click on a folder opens it: the folder becomes the view.
    const folder = graph.locator(".graph-explorer-label").first();
    const name = await folder.innerText();
    await folder.click();
    await views(
      "c" +
        labels.findIndex(
          (label, i) => label === name && lean.data.clusters.parent[i] === lean.open,
        ),
    );
    // Up leads back, and then to the top of the tree.
    await tab.locator('.about-graph [data-graph-explorer-action="up"]').click();
    await views("c" + lean.open);
    await tab.locator('.about-graph [data-graph-explorer-action="up"]').click();
    await views("c0");
    // The search finds a Lean file by its name among all of them.
    const decoder = new TextDecoder();
    const { offsets, bytes } = lean.data.nodes.label;
    const file = decoder.decode(bytes.subarray(offsets[0]!, offsets[1]!));
    await tab.locator(".about-graph-search input").fill(file.replace(/\.lean$/, ""));
    await tab.locator(".about-graph-search [role=option]", { hasText: file }).first().waitFor();
    await tab.locator(".about-graph-search input").fill("");
    // The router sets the page again when the reader returns. The explorer that left ends its worker, as does the
    // frame of the example above it, and the new explorer gets its graph.
    assert(tab.workers().length > 0);
    await tab.locator('.site-nav a[data-about="vision"]').click();
    await tab.locator("#about-page-vision").waitFor({ state: "visible" });
    for (let wait = 0; wait < 20 && tab.workers().length; wait++) await tab.waitForTimeout(100);
    assert.equal(tab.workers().length, 0);
    await tab.locator('.site-nav a[data-about="science"]').click();
    await shown();
    state = await inspect();
    assert.deepEqual([state.nodes, state.view], [treeSize.files, "c" + lean.open]);
    assert.equal(loaded.filter((file) => file === "runtime.js").length, 1);
    // The chart of the same page draws with the same runtime.
    await tab.locator("#about-page-science .about-growth").scrollIntoViewIfNeeded();
    await tab.locator("#about-page-science .about-growth .chart svg text").first().waitFor();
    assert.equal(loaded.filter((file) => file === "runtime.js").length, 1);
    // On a phone the graph keeps to the width of the page.
    await tab.setViewportSize({ width: 360, height: 800 });
    await shown();
    assert(
      await tab.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      "the graph scrolls sideways on a phone",
    );
    await tab.close();
  });

  await step(
    "the example of a Semantic Micro Universe works in its frame and on its own",
    async () => {
      // The user asked for the FMR agent's example in the site's design: 30 ideas and 41 links around the rank form
      // of the Birch and Swinnerton-Dyer conjecture. It is a page of its own that Science shows in a frame.
      const tab = await context.newPage();
      await tab.goto(base + "?about=smu");
      const holder = tab.locator("#about-page-science .about-smu iframe");
      await holder.scrollIntoViewIfNeeded();
      const frame = tab.frameLocator("#about-page-science .about-smu iframe");
      await frame.locator(".tile").first().waitFor();
      await tab.waitForTimeout(600);
      assert.equal(await frame.locator(".tile").count(), smu.nodes.length);
      assert.equal(await frame.locator(".graph-explorer-edge-hit").count(), smu.edges.length);
      assert.equal(
        await frame.locator("#counts").innerText(),
        `${smu.nodes.length} nodes \u00b7 ${smu.edges.length} links`,
      );
      // It opens at the node where the two bounds meet. Every name on a node fits its tile inside the graph.
      const node = (key: string) => smu.nodes.find((entry) => entry.id === key)!;
      // The details show exactly this node: a link's title names two nodes, so a part of the title is not enough.
      const details = (key: string) =>
        frame
          .locator(".read h2", {
            hasText: new RegExp("^" + node(key).label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$"),
          })
          .waitFor();
      assert.equal(await frame.locator(".read h2").innerText(), node("join").label);
      assert(
        await frame.locator("#map").evaluate((map) => {
          const field = map.getBoundingClientRect();
          return Array.from(map.querySelectorAll(".tile"), (tile) => {
            const box = tile.getBoundingClientRect();
            return (
              tile.scrollWidth <= box.width + 1 &&
              box.left >= field.left - 1 &&
              box.right <= field.right + 1 &&
              box.top >= field.top &&
              box.bottom <= field.bottom
            );
          }).every(Boolean);
        }),
        "a node lies outside the graph or cuts its name",
      );
      // A node shows its text, the link to its source at the stated revision and one button per link it has.
      for (const key of ["upper", "curve", "catalogue"]) {
        await frame.locator(`.tile[data-key="${key}"]`).click();
        await details(key);
        assert.equal(
          await frame.locator(".read a").getAttribute("href"),
          `${smu.repository}/blob/${smu.revision}/lean/${node(key).file}`,
        );
        assert.equal(
          await frame.locator(".neighbor").count(),
          smu.edges.filter((edge) => edge.from === key || edge.to === key).length,
        );
      }
      // A link shows the reason behind that step and leads to both of its ends.
      await frame.locator('.tile[data-key="join"]').click();
      const link = smu.edges.find((edge) => edge.from === "join" || edge.to === "join")!;
      await frame.locator(".neighbor[data-rel]").first().click();
      await frame.locator(".read p", { hasText: link.detail }).waitFor();
      assert.equal(await frame.locator(".neighbor[data-jump]").count(), 2);
      // Without one bound only the other follows; Reset restores both.
      await frame.locator("#upper").uncheck();
      assert.equal(await frame.locator("#verdict").innerText(), "Only a \u2264 r follows");
      assert(await frame.locator("#map.no-upper").isVisible());
      await frame.locator("#lower").uncheck();
      assert.equal(await frame.locator("#verdict").innerText(), "No comparison follows");
      await frame.locator("#reset").click();
      await details("join");
      assert.equal(await frame.locator("#verdict").innerText(), "Equality follows");
      assert(await frame.locator("#upper").isChecked());
      // The search finds a node by its name.
      await frame.locator(".tools input").fill(node("weak").label);
      await frame
        .locator(".tools [role=option]", { hasText: node("weak").label })
        .first()
        .waitFor();
      await frame.locator(".tools input").fill("");
      // The frame is as tall as its page, without a scrollbar of its own, and it follows the site's theme.
      const fits = () =>
        holder.evaluate((element) => {
          const inner = (element as HTMLIFrameElement).contentDocument!;
          return {
            height:
              element.getBoundingClientRect().height - inner.body.getBoundingClientRect().height,
            wide: inner.documentElement.scrollWidth > element.clientWidth,
            theme: inner.documentElement.dataset.theme,
            font: inner.defaultView!.getComputedStyle(inner.body).fontFamily,
          };
        });
      let fit = await fits();
      assert(fit.height >= 0 && fit.height < 4 && !fit.wide, JSON.stringify(fit));
      // The site's own type and colours: its fonts load in the frame, and the page takes the site's theme.
      assert(fit.font.startsWith("Geist"));
      assert.equal(fit.theme, "light");
      await tab.click("#theme");
      await tab.waitForFunction(
        () =>
          document.querySelector<HTMLIFrameElement>(".about-smu iframe")!.contentDocument!
            .documentElement.dataset.theme === "dark",
      );
      await tab.screenshot({ path: output + "/smu.png" });
      await tab.click("#theme");
      // On a phone the parts stand below each other and nothing scrolls sideways.
      await tab.setViewportSize({ width: 360, height: 800 });
      await holder.scrollIntoViewIfNeeded();
      await tab.waitForTimeout(800);
      fit = await fits();
      assert(fit.height >= 0 && fit.height < 4 && !fit.wide, JSON.stringify(fit));
      assert.equal(await frame.locator(".tile").count(), smu.nodes.length);
      assert(
        await tab.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        "the example scrolls sideways on a phone",
      );
      // The example is a page of its own as well, with its heading and introduction.
      await tab.setViewportSize({ width: 1280, height: 800 });
      await tab.goto(base + smuFile);
      await tab.locator(".tile").first().waitFor();
      assert(await tab.locator("header.intro h1").isVisible());
      assert.equal(await tab.locator(".tile").count(), smu.nodes.length);
      assert.equal(await tab.locator(".read h2").innerText(), node("join").label);
      await tab.close();
    },
  );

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
    // Without the script a box of the map leads to its card, which shows below the map.
    await tab.locator('#about-page-science a.about-module[data-capability="4"]').click();
    assert(tab.url().endsWith("#capability-4"), tab.url());
    assert(await tab.locator("#capability-4").isVisible());
    assert(await tab.locator("#capability-dialog").isHidden());
    // Without the script there is no chart, so its frame is hidden; the tiles hold the counts as text.
    assert(await tab.locator("#about-page-science .about-growth").isHidden());
    assert(await tab.locator("#about-page-science .about-graph").isHidden());
    assert(await tab.locator("#about-page-science .about-smu").isHidden());
    assert(
      await tab.locator("#about-page-science .about-parts .statistic-value").first().isVisible(),
    );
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
