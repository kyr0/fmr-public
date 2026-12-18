// Consume the published static site through the local server's actual request handler.
// No network or execution of the embedded paper programs is needed for this audit.
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { Window } from "happy-dom";
import { siteHandler } from "./serve.ts";

const digest = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const serve = siteHandler(resolve("dist"));
const base = "https://example.test/";
const get = (url: string, method = "GET") => serve(new Request(new URL(url, base), { method }));
const win = new Window({
  url: base,
  settings: {
    disableJavaScriptEvaluation: true,
    disableJavaScriptFileLoading: true,
    disableCSSFileLoading: true,
    disableIframePageLoading: true,
  },
});
const rows = [];
try {
  const { document } = win;
  document.write(await get("/").text());
  const catalog = (await get("/papers.json").json()) as {
    slug: string;
    sha256: string;
    title: string;
    html: string;
    pdf: string;
    zip: string;
    citation: string;
    supplement: string;
    prospectPath: string;
  }[];
  assert(catalog.length > 0);
  const listing = document.querySelectorAll("li.paper");
  assert.equal(listing.length, catalog.length);
  for (const [index, paper] of catalog.entries()) {
    const anchors = Array.from(listing[index].querySelectorAll(".title-link, .actions a[href]"));
    assert.deepEqual(
      anchors.map((a) => a.getAttribute("href")),
      [paper.html, paper.html, paper.pdf, paper.zip, paper.citation],
    );
    const button = listing[index].querySelector(".sources-link[data-dialog]")!;
    const modal = document.getElementById(button.getAttribute("data-dialog")!)!;
    const location = modal.querySelector(".research-link")!.getAttribute("href")!;
    assert.equal(location.split("#")[0], paper.pdf);
    assert.match(location, /#page=[1-9][0-9]*$/);
    for (const kind of ["html", "pdf", "zip", "citation", "supplement", "prospectPath"] as const) {
      const file = paper[kind];
      const response = get(file);
      assert.equal(response.status, 200, file);
      const contentType = response.headers.get("content-type");
      const data = await response.bytes();
      const hash = digest(data);
      if (kind === "html") {
        assert(contentType?.startsWith("text/html"));
        assert(new TextDecoder().decode(data.subarray(0, 2000)).includes(paper.title));
      }
      if (kind === "pdf") {
        assert(contentType?.startsWith("application/pdf"));
        assert.equal(new TextDecoder().decode(data.subarray(0, 5)), "%PDF-");
      }
      if (kind === "prospectPath")
        assert(new TextDecoder().decode(data).startsWith("---\nschema: fmr-paper-prospect/2\n"));
      if (kind === "zip") {
        assert.equal(hash, paper.sha256);
        assert.equal(response.headers.get("content-disposition"), "attachment");
      }
      assert.equal(get(file, "HEAD").status, 200);
      assert(data.length > 0);
      rows.push({ file, contentType, bytes: data.length, sha256: hash });
    }
  }
  assert.equal(get("/scripts/build.ts").status, 404);
  assert.equal(get("/.openai/hosting.json").status, 404);
  assert.equal(get("/", "PUT").status, 405);
} finally {
  await win.happyDOM.close();
}
await Bun.write("output/publications.json", JSON.stringify(rows, null, 2) + "\n");
console.log("Passed " + rows.length + " publication file checks.");
