import symbols from "../src/icons.json";

export const esc = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export const icon = (name: keyof typeof symbols, cls = "") =>
  `<svg aria-hidden="true" focusable="false" class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><use href="#i-${name}"/></svg>`;

// VERIFIED: Intl abbreviates September as Sep in Bun for macOS and as Sept in Bun for Linux, so a page built on one
// failed the drift check on the other. A fixed list keeps docs/ identical on every platform.
const months = "Jan Feb Mar Apr May Jun Jul Aug Sept Oct Nov Dec".split(" ");
export function shortDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return [day, months[month - 1], year].filter(Boolean).join(" ");
}

export function dialog(
  id: string,
  heading: string,
  body: string,
  cls = "",
  { badge = "", domain = "" } = {},
) {
  const titleId = id === "about-dialog" ? "about-title" : id + "-title";
  const title = `<h2 class="dialog-title" id="${titleId}">${esc(heading)}</h2>`;
  return `<dialog id="${id}" class="dialog ${cls}" aria-labelledby="${titleId}"${domain ? ` data-domain="${esc(domain)}"` : ""}>
    <article class="dialog-content">
      <header class="dialog-heading">
        ${badge ? `<div class="dialog-titles"><span class="badge goal">${esc(badge)}</span>${title}</div>` : title}
        <form method="dialog" class="js-only"><button type="submit" class="btn square" data-variant="ghost" data-size="icon" aria-label="Close" autofocus>${icon("X")}</button></form>
      </header>
      ${body}
      <a class="no-js back-to-papers" href="#papers">Back to papers</a>
    </article>
  </dialog>`;
}

// The author's address appears only inside mailto links, each with a subject that names the request.
export const mailto = (subject: string) =>
  `mailto:info@aron-homberg.de?subject=${encodeURIComponent("Cognitevo: " + subject)}`;
