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

  // A chart draws with ECharts and the graph with the Graph Explorer, scripts larger than the rest of the site
  // together, so the page loads each only when its element on the page shown comes near the window. Both need the
  // core runtime of defuss-shadcn, which must run once and first: scripts added without async run in their order.
  const widgets = [
    { selector: ".chart", script: "charts.js" },
    { selector: ".graph-explorer", script: "graph.js", style: "graph.css" },
  ];
  const addScript = (src: string) => {
    if (document.querySelector(`script[src="${src}"]`)) return;
    document.head.append(Object.assign(document.createElement("script"), { src, async: false }));
  };
  // VERIFIED: (scripts/check-browser.ts) the user asked for the counts in the tiles to run up when they scroll into
  // view. A tile waits at zero and runs to its count in a little over a second; the text ends as the build wrote it.
  // A reader who asked for reduced motion, and a printed page, get the counts as they are.
  const still =
    typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : undefined;
  const counts = new Map<HTMLElement, { text: string; frame: number }>();
  const number = /\d[\d,]*(?:\.(\d+))?/;
  function draw(element: HTMLElement, text: string, share: number) {
    element.textContent =
      share >= 1
        ? text
        : text.replace(number, (found, decimals: string | undefined) =>
            (Number(found.replaceAll(",", "")) * share).toLocaleString("en-US", {
              minimumFractionDigits: decimals?.length ?? 0,
              maximumFractionDigits: decimals?.length ?? 0,
            }),
          );
  }
  function settle() {
    for (const [element, { text, frame }] of counts) {
      cancelAnimationFrame(frame);
      if (element.isConnected) draw(element, text, 1);
    }
    counts.clear();
  }
  addEventListener("beforeprint", settle);
  let seen: IntersectionObserver | undefined;
  function watchCounts() {
    seen?.disconnect();
    settle();
    if (typeof IntersectionObserver === "undefined" || !still || still.matches) return;
    seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const element = entry.target as HTMLElement;
          const count = counts.get(element);
          if (!entry.isIntersecting || !count) continue;
          seen!.unobserve(element);
          const start = performance.now();
          const run = (now: number) => {
            const share = Math.min(1, (now - start) / 1300);
            // Fast at first and slow at the end, so the last digits are easy to follow.
            draw(element, count.text, share < 1 ? 1 - (1 - share) ** 3 : 1);
            if (share < 1) count.frame = requestAnimationFrame(run);
            else counts.delete(element);
          };
          count.frame = requestAnimationFrame(run);
        }
      },
      { threshold: 0.5 },
    );
    for (const element of view.querySelectorAll<HTMLElement>(".statistic-value")) {
      const text = element.textContent ?? "";
      if (!number.test(text)) continue;
      counts.set(element, { text, frame: 0 });
      draw(element, text, 0);
      seen.observe(element);
    }
  }
  let near: IntersectionObserver[] = [];
  function watchWidgets() {
    watchCounts();
    for (const observer of near) observer.disconnect();
    near = [];
    // A script that is loaded already learns that the page was set anew.
    document.dispatchEvent(new CustomEvent("about:page"));
    if (typeof IntersectionObserver === "undefined") return;
    for (const widget of widgets) {
      const element = view.querySelector(widget.selector);
      if (!element || document.querySelector(`script[src="${widget.script}"]`)) continue;
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer.disconnect();
          if (widget.style)
            document.head.append(
              Object.assign(document.createElement("link"), {
                rel: "stylesheet",
                href: widget.style,
              }),
            );
          addScript("runtime.js");
          addScript(widget.script);
        },
        { rootMargin: "800px" },
      );
      observer.observe(element);
      near.push(observer);
    }
  }

  // The view for a name from the address: undefined is the directory, an unknown name the first page.
  function prepare(name: string | undefined) {
    const page = name === undefined ? undefined : (pageOf.get(name) ?? first);
    const section = name && pageOf.has(name) && name !== page ? name : "";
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
          watchWidgets();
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
