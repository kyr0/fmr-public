// Render the image that chats and social networks show for a link to the directory.
// VERIFIED: the result is committed to assets/ instead of being rendered by the build, because text rasterization
// differs between platforms and `make drift` compares the build byte for byte.
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const html = `<!doctype html><html lang="en"><head><style>
@font-face { font-family: Fraunces; src: url(assets/fraunces.woff2); font-weight: 100 900; }
@font-face { font-family: Geist; src: url(assets/geist.woff2); font-weight: 100 900; }
@font-face { font-family: Mono; src: url(assets/geist-mono.woff2); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; }
body {
  width: 1200px; height: 630px; padding: 64px 72px; position: relative; overflow: hidden;
  display: flex; flex-direction: column; color: #10121c; font: 400 30px/1.4 Geist;
  background:
    radial-gradient(ellipse 34% 80% at 42% 108%, #89caffaa, transparent),
    radial-gradient(ellipse 34% 84% at 66% 104%, #d19cffbd, transparent),
    radial-gradient(ellipse 26% 72% at 84% 74%, #ff7bbf85, transparent),
    radial-gradient(ellipse 30% 84% at 102% 104%, #ffda1fe0, transparent),
    linear-gradient(104deg, #fcfdff 6%, #eff5ff 38%, #e0e7ff 58%, #fbe7f6 76%, #fff3ca 99%);
}
.wave { position: absolute; left: 440px; bottom: -6px; width: 760px; height: 322px; mask-image: linear-gradient(90deg, transparent, #0003 16%, #000 36%); }
.brand { display: flex; align-items: center; gap: 14px; font: 700 40px/1 Geist; letter-spacing: -0.04em; }
.eyebrow { margin-top: 50px; font: 400 21px/1.5 Mono; letter-spacing: 0.11em; text-transform: uppercase; color: #40455b; }
h1 { margin: 12px 0 16px -5px; font: 430 124px/1.04 Fraunces; font-variation-settings: "opsz" 72; letter-spacing: -0.037em; }
.subtitle { width: 480px; color: #353a4c; letter-spacing: -0.014em; }
footer { position: relative; margin-top: auto; font: 400 21px/1 Mono; color: #2b2f40; }
</style></head><body>
<img class="wave" src="assets/spectrum.svg" alt="">
<div class="brand"><img src="assets/cognitevo-logo.svg" width="70" height="55" alt="">Cognitevo</div>
<p class="eyebrow">Results of the Formal Metaframework for Reasoning (FMR)</p>
<h1>Public Preprints</h1>
<p class="subtitle">Research preprints with proofs and verification code</p>
<footer>Aron Homberg</footer>
</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  // The document keeps this address, so its relative paths resolve to the built assets.
  await page.goto(new URL("docs/index.html", root).href);
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const path = fileURLToPath(new URL("assets/preview.jpg", root));
  await page.screenshot({ path, type: "jpeg", quality: 90 });
  console.log(`Rendered ${path}`);

  // The README header is the directory's own hero, still and in the light theme, with the brand above the title in
  // place of the search, the navigation and the papers.
  const hero = await browser.newPage({
    viewport: { width: 1600, height: 900 },
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });
  await hero.goto(new URL("docs/index.html", root).href);
  await hero.evaluate(async () => {
    document.documentElement.dataset.theme = "light";
    document.querySelector(".masthead")?.remove();
    document.querySelector("#finder")?.remove();
    document.querySelector(".involve")?.remove();
    document.querySelector(".motion")?.remove();
    const intro = document.querySelector<HTMLElement>(".intro")!;
    // Without the card the title column is the whole hero, as on narrow screens.
    intro.style.display = "flex";
    const logo = document.createElement("div");
    logo.className = "brand";
    logo.innerHTML = `<img src="assets/cognitevo-logo.svg" width="66" height="52" alt="">Cognitevo`;
    logo.style.cssText =
      "font-size:2.6rem;gap:.8rem;margin-bottom:1.4rem;display:flex;align-items:center";
    intro.prepend(logo);
    intro
      .querySelector("h1")!
      .insertAdjacentHTML(
        "afterend",
        `<p style="font-size:1.35rem;color:#353a4c;letter-spacing:-.014em;margin-top:.2rem">Research preprints with proofs and verification code</p>`,
      );
    await document.fonts.ready;
  });
  const header = fileURLToPath(new URL("assets/readme-header.jpg", root));
  // The hero's bottom border separates it from the papers on the page; the image leaves it out.
  const box = (await hero.locator(".stage").boundingBox())!;
  await hero.screenshot({
    path: header,
    type: "jpeg",
    quality: 88,
    clip: { x: box.x, y: box.y, width: box.width, height: box.height - 1 },
  });
  console.log(`Rendered ${header}`);
} finally {
  await browser.close();
}
