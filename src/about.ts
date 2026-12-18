import { morph } from "defuss-morph";

// VERIFIED: (scripts/check-browser.ts) About is a view of this page that the router renders: the address names a page
// or a section (readAbout in catalog.ts), and the commit morphs the view to that one page and hides the papers and the
// search, while the hero stays and shows the page's title and subtitle. The masthead marks the current page, and the
// contents beside the page mark the current section. The pages are read once from the document, which holds every
// page so that the text is complete without the script.
export function createAbout() {
  const view = document.getElementById("about")!;
  const directory = [document.getElementById("papers")!, document.getElementById("finder")!];
  const pages = new Map<string, { html: string; title: string; subtitle: string }>();
  // Every name a link may use: a page's own id and the ids of its sections, without the "about-" prefix.
  const pageOf = new Map<string, string>();
  for (const article of view.querySelectorAll<HTMLElement>("[data-about-page]")) {
    const id = article.dataset.aboutPage!;
    const title = article.querySelector(".about-title")?.textContent ?? "";
    const subtitle = article.querySelector(".about-subtitle")?.textContent ?? "";
    pages.set(id, { html: article.outerHTML, title, subtitle });
    pageOf.set(id, id);
    for (const part of article.querySelectorAll("[id^='about-']")) pageOf.set(part.id.slice(6), id);
  }
  const first = pages.keys().next().value ?? "";
  const title = document.title;
  const navLinks = Array.from(document.querySelectorAll<HTMLElement>(".site-nav a"));
  const skip = document.querySelector<HTMLAnchorElement>("a.skip");
  const heroTitle = document.querySelector<HTMLElement>(".intro h1")!;
  const heroLine = document.querySelector<HTMLElement>(".intro .eyebrow")!;
  const directoryHero = [heroTitle.textContent, heroLine.textContent];
  let current: string | undefined;
  // The name the address gave last: closing a dialog over About commits the same name and keeps the reader's place.
  let named: string | undefined;
  let directoryScroll = 0;
  let started = false;
  // With the script the directory shows until the address names About.
  view.hidden = true;

  // The masthead marks Papers in the directory and the current page in About.
  function mark(page: string | undefined) {
    for (const link of navLinks) {
      const on = page === undefined ? !link.dataset.about : link.dataset.about === page;
      link.classList.toggle("selected", on);
      if (on) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    if (skip) {
      skip.href = page === undefined ? "#papers" : "#about";
      skip.textContent = page === undefined ? "Skip to papers" : "Skip to content";
    }
  }

  // The view for a name from the address: undefined is the directory, an unknown name the first page. The metrics
  // view of the earlier About dialog is the section with the numbers.
  function prepare(name: string | undefined) {
    const wanted = name === "metrics" ? "numbers" : name;
    const page = wanted === undefined ? undefined : (pageOf.get(wanted) ?? first);
    const section = wanted && pageOf.has(wanted) && wanted !== page ? wanted : "";
    return {
      commit() {
        const renamed = named !== name;
        named = name;
        if (page === undefined) {
          started = true;
          if (current === undefined) return;
          current = undefined;
          view.hidden = true;
          for (const part of directory) part.hidden = false;
          document.title = title;
          [heroTitle.textContent, heroLine.textContent] = directoryHero;
          heroTitle.removeAttribute("tabindex");
          mark(undefined);
          window.scrollTo({ top: directoryScroll, behavior: "instant" });
          return;
        }
        if (current === undefined) {
          directoryScroll = window.scrollY;
          for (const part of directory) part.hidden = true;
          view.hidden = false;
        }
        const changed = current !== page;
        if (changed) {
          // Only the pages read from this document pass through morph.
          const shown = pages.get(page)!;
          morph(view, shown.html);
          current = page;
          document.title = `${shown.title} | Cognitevo`;
          heroTitle.textContent = shown.title;
          heroLine.textContent = shown.subtitle;
          mark(page);
        }
        const target = section && renamed ? document.getElementById("about-" + section) : null;
        if (target) target.scrollIntoView({ block: "start", behavior: "instant" });
        else if (changed) window.scrollTo({ top: 0, behavior: "instant" });
        // After a page change the reader's focus moves to the page's title in the hero or to the section, as after a
        // page load.
        if (changed && started) {
          const heading = target ?? heroTitle;
          heading.setAttribute("tabindex", "-1");
          heading.focus({ preventScroll: true });
        }
        started = true;
        // A section named by the address, or by a click on the contents, stays current until the reader scrolls.
        pinned = target ? section : "";
        track();
      },
    };
  }
  // The section whose heading has passed a line near the top of the window is current. Near the end the line slides
  // down to the bottom edge, so the last, shorter sections become current in turn.
  let pinned = "";
  let frame = 0;
  function track() {
    frame = 0;
    if (view.hidden) return;
    const links = Array.from(view.querySelectorAll<HTMLElement>(".about-contents a[data-section]"));
    const rest = document.documentElement.scrollHeight - innerHeight - window.scrollY;
    const line = Math.max(140, innerHeight - rest);
    const passed = links.filter(
      (a) =>
        (document.getElementById("about-" + a.dataset.section)?.getBoundingClientRect().top ?? 0) <=
        line,
    );
    const now = pinned || (passed.at(-1) ?? links[0])?.dataset.section;
    for (const a of links)
      if (a.dataset.section === now) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
  }
  addEventListener("scroll", () => (frame ||= requestAnimationFrame(track)), { passive: true });
  addEventListener("resize", () => (frame ||= requestAnimationFrame(track)), { passive: true });
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"])
    addEventListener(type, () => (pinned = ""), { passive: true, capture: true });

  return { prepare };
}
