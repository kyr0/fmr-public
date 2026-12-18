import { readFileSync } from "node:fs";
import { aboutApplications, aboutPapers } from "./explainers.ts";
import { dialog } from "./markup.ts";
import { sessionSection } from "./session.ts";

type Paper = Parameters<typeof aboutPapers>[0][number];

// VERIFIED: (tests/static.test.ts, scripts/check-browser.ts) the About dialog: the text of src/about.html with the papers and their applications filled in from the
// explanations, the research metrics last, and the defuss-shadcn paper table of contents beside it. The contents are
// built from the headings, so they cannot drift from the text.
export function aboutDialog(papers: Paper[]) {
  const body =
    readFileSync("src/about.html", "utf8")
      .trim()
      .replace("<!-- papers -->", aboutPapers(papers))
      .replace("<!-- applications -->", aboutApplications(papers)) +
    "\n" +
    sessionSection();
  if (body.includes("<!--")) throw new Error("Unfilled placeholder in src/about.html");
  const heads = Array.from(
    body.matchAll(/<(h3|h4) id="about-([a-z0-9-]+)">(.*?)<\/\1>/g),
    ([, level, id, html]) => ({
      level,
      id: id!,
      title: html!.replace(/<[^>]+>/g, "").replace(/^\d+\.\s*/, ""),
    }),
  );
  heads.push({ level: "h3", id: "numbers", title: "Cognitevo in numbers" });
  let n = 0,
    m = 0;
  const items: string[] = [];
  for (const [i, h] of heads.entries()) {
    const sub = h.level === "h4";
    const num = sub ? `${n}.${++m}` : String(((m = 0), ++n));
    const link = `<a href="#about-${h.id}" data-about-section="${h.id}"><span class="paper-num">${num}</span><span>${h.title}</span></a>`;
    const next = heads[i + 1];
    const opens = !sub && next?.level === "h4";
    const closes = sub && next?.level !== "h4";
    items.push(`<li>${link}${opens ? "<ol>" : "</li>"}${closes ? "</ol></li>" : ""}`);
  }
  const toc = `<nav class="paper-toc" aria-labelledby="about-toc"><h2 id="about-toc">On this page</h2><ol>${items.join("")}</ol></nav>`;
  return dialog(
    "about-dialog",
    "About Cognitevo",
    `<div class="about-layout">${toc}<div class="about-body typeset" lang="en">${body}</div></div>`,
    "about-dialog",
  );
}
