import { df$ } from "defuss-query";
import { dialogUrl, isDomain, paperDialogs, readDialog, type DialogLink } from "./catalog.ts";
import { createDirectory } from "./directory.ts";
import { createNavigation } from "./navigation.ts";

function save(key: "view" | "theme", value: string) {
  try {
    localStorage.setItem("fmr.research." + key, value);
  } catch {
    /* Storage is optional for local and private browsing. */
  }
}

const root = document.documentElement;
const theme = df$<HTMLButtonElement>("#theme");
function setTheme(dark: boolean) {
  df$(root).data("theme", dark ? "dark" : "light");
  const label = dark ? "Use light theme" : "Use dark theme";
  theme.attr("aria-label", label).attr("title", label);
  df$('meta[name="theme-color"]').attr("content", dark ? "#10121b" : "#fafbfc");
}
setTheme(root.dataset.theme === "dark");
theme.on("click", () => {
  setTheme(root.dataset.theme !== "dark");
  save("theme", root.dataset.theme!);
});

const about = df$<HTMLDialogElement>("#about-dialog")[0];
function showDialog(modal: HTMLDialogElement, metrics = false, step = 0, section = "") {
  if (modal === about) {
    modal.dataset.view = metrics ? "metrics" : "about";
    delete modal.dataset.section;
    df$("#about-title").text(metrics ? "Research metrics" : "About Cognitevo");
  }
  modal.showModal();
  modal.scrollTop = 0;
  if (modal === about) {
    pinned = false;
    trackSection();
    if (section) showSection(section);
  }
  // After showModal: a closed dialog has no layout, so the step could not scroll into view.
  if (modal.querySelector(".explain-steps")) showStep(modal, step);
}
// The About contents jump inside the dialog, which is the scrolling box, and name the section in the address.
function showSection(section: string, smooth = false) {
  const target = document.getElementById("about-" + section);
  if (!target) return;
  about.dataset.section = section;
  target.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "instant" });
  markSection(section);
  pinned = true;
}
function markSection(section: string) {
  about.querySelectorAll<HTMLElement>("[data-about-section]").forEach((link) => {
    if (link.dataset.aboutSection === section) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
// VERIFIED: (scripts/check-browser.ts) the section whose heading has passed a line below the sticky title is current,
// as the defuss-shadcn contents expect. It is measured on every scrolled frame: an IntersectionObserver reported a
// smooth scroll only when the heading entered its band on the way, so it marked the preceding section. A contents
// link keeps its section current until the reader scrolls again, because the last sections are too short to reach the
// line.
const sections = Array.from(about.querySelectorAll<HTMLElement>("[id^='about-']")).filter((el) =>
  about.querySelector(`[data-about-section="${el.id.slice(6)}"]`),
);
let pinned = false;
let frame = 0;
function trackSection() {
  frame = 0;
  if (pinned) return;
  // Near the end the line slides down to the bottom edge, so the last sections, too short to reach it, still become
  // current in turn, and at the very end the last heading in view does.
  const rest = about.scrollHeight - about.clientHeight - about.scrollTop;
  const line = about.getBoundingClientRect().top + Math.max(140, about.clientHeight - rest);
  const passed = sections.filter((el) => el.getBoundingClientRect().top <= line);
  markSection((passed.at(-1) ?? sections[0])?.id.slice(6) ?? "");
}
about.addEventListener("scroll", () => (frame ||= requestAnimationFrame(trackSection)), {
  passive: true,
});
// A scrollbar drag starts with pointerdown on the dialog; a contents click pins again after it.
for (const type of ["wheel", "touchstart", "keydown", "pointerdown"])
  about.addEventListener(type, () => (pinned = false), { passive: true });

// Deep links: the address names the open dialog, as readDialog in catalog.ts reads it. Opening a dialog from the page
// adds a history entry, so Back closes it; another step or dialog replaces that entry; closing restores the address
// without a dialog. `shown` is the dialog that the address names or is about to name. A dialog opened from inside
// another lies over it: `under` keeps each covered dialog and whether its own entry was added, and the new dialog adds
// an entry of its own, so closing it or Back returns to the dialog below.
let shown: HTMLDialogElement | undefined;
let pushed = false;
const under: { modal: HTMLDialogElement; pushed: boolean }[] = [];
const covered = (modal: HTMLDialogElement) => under.some((layer) => layer.modal === modal);
// The last navigation that put a dialog in the address. Closing waits for it, so a quick close cannot go back before
// the entry that opening adds exists.
let opening: Promise<unknown> = Promise.resolve();
function linkFor(modal: HTMLDialogElement): DialogLink | undefined {
  if (modal === about)
    return {
      kind: "about",
      section: modal.dataset.view === "metrics" ? "metrics" : (modal.dataset.section ?? ""),
    };
  const own = paperDialogs.find((kind) => modal.id.startsWith(kind + "-"));
  if (own) return { kind: own, slug: modal.id.slice(own.length + 1) };
  if (!modal.id.startsWith("explain-")) return undefined;
  const slug = modal.id.slice("explain-".length);
  const steps = Array.from(modal.querySelectorAll(".explain-steps .step"));
  return { kind: "paper", slug, step: steps.findIndex((s) => s.hasAttribute("aria-current")) + 1 };
}
function dialogFor(link: DialogLink) {
  const id =
    link.kind === "about"
      ? "about-dialog"
      : (link.kind === "paper" ? "explain-" : link.kind + "-") + link.slug;
  const modal = document.getElementById(id);
  return modal?.tagName === "DIALOG" ? (modal as HTMLDialogElement) : undefined;
}
function remember(modal: HTMLDialogElement, push = false) {
  shown = modal;
  const href = dialogUrl(location.href, linkFor(modal));
  if (!navigation.routed || href === location.href) return;
  const replace = !push && readDialog(location.search) !== undefined;
  if (!replace) pushed = true;
  opening = pending = navigation.go(href, replace);
}
function openDialog(
  modal: HTMLDialogElement,
  metrics = false,
  step = 0,
  over = false,
  section = "",
) {
  const previous = shown;
  // A link to the dialog right below returns to it instead of opening it twice.
  if (previous && modal !== previous && covered(modal)) {
    previous.close();
    return;
  }
  if (over && previous?.open && modal !== previous) {
    under.push({ modal: previous, pushed });
    pushed = false;
    shown = modal;
    showDialog(modal, metrics, step, section);
    remember(modal, true);
    return;
  }
  shown = modal;
  if (previous?.open && previous !== modal && !covered(previous)) previous.close();
  showDialog(modal, metrics, step, section);
  remember(modal);
}
// Closing in any way (the close button, Escape or the backdrop) goes back over the entry that opening added, or
// replaces the address when the page was loaded with the dialog in it. The close event does not bubble.
document.addEventListener(
  "close",
  (event) => {
    if (event.target !== shown || !shown) return;
    const closed = shown;
    const back = pushed;
    ({ modal: shown, pushed } = under.pop() ?? { modal: undefined, pushed: false });
    if (!navigation.routed) return;
    const left = shown;
    pending = opening.then(async () => {
      const link = readDialog(location.search);
      if (shown !== left || !link || dialogFor(link) !== closed) return;
      if (back) history.back();
      else await navigation.go(dialogUrl(location.href, left && linkFor(left)), true);
    });
  },
  true,
);
// After every navigation, including a reload and Back or Forward, open or close the dialog that the address names.
function syncDialog(search: string) {
  const link = readDialog(search);
  const modal = link && dialogFor(link);
  // Back from a dialog that lies over another closes it and leaves the one below open.
  while (under.length && modal !== shown) {
    const top = shown;
    ({ modal: shown, pushed } = under.pop()!);
    top?.close();
  }
  if (!link || !modal) {
    const open = shown;
    shown = undefined;
    pushed = false;
    if (open?.open) open.close();
    return;
  }
  const step = link.kind === "paper" ? link.step - 1 : 0;
  const metrics = link.kind === "about" && link.section === "metrics";
  const previous = shown;
  if (previous !== modal || !modal.open) {
    // Forward to a dialog that was opened over another lays it over that one again; its entry follows the other's.
    if (previous?.open && modal !== previous) {
      under.push({ modal: previous, pushed });
      pushed = true;
    }
    shown = modal;
    if (previous?.open && previous !== modal && !covered(previous)) previous.close();
    showDialog(modal, metrics, step);
  } else if (link.kind === "paper") showStep(modal, step);
  // A section jump only when the address names a new one, so returning to About keeps its scroll position.
  if (link.kind === "about" && link.section && !metrics && about.dataset.section !== link.section)
    showSection(link.section);
}
document.addEventListener("click", (event) => {
  const link =
    event.target instanceof Element
      ? event.target.closest<HTMLAnchorElement>("a[data-about-section]")
      : null;
  if (!link) return;
  event.preventDefault();
  showSection(link.dataset.aboutSection!, true);
  remember(about);
});
// An explanation shows one step at a time: its text in the list of steps and its figure beside the list. Earlier
// steps count as complete, as in the defuss-shadcn steps.
function showStep(modal: Element, index: number) {
  const steps = Array.from(modal.querySelectorAll<HTMLElement>(".explain-steps .step"));
  const active = Math.max(0, Math.min(index, steps.length - 1));
  steps.forEach((step, i) => {
    if (i < active) step.dataset.status = "complete";
    else if (i === active) step.dataset.status = "current";
    else delete step.dataset.status;
    if (i === active) step.setAttribute("aria-current", "step");
    else step.removeAttribute("aria-current");
    step.querySelector(".step-title")?.setAttribute("aria-expanded", String(i === active));
  });
  modal
    .querySelectorAll<HTMLElement>(".explain-figure")
    .forEach((figure, i) => (figure.hidden = i !== active));
  const [back, next] = modal.querySelectorAll<HTMLButtonElement>("[data-step-move]");
  if (back) back.disabled = active === 0;
  if (next) next.disabled = active === steps.length - 1;
  const count = modal.querySelector(".explain-count");
  if (count) count.textContent = `Step ${active + 1} of ${steps.length}`;
  steps[active]?.scrollIntoView({ block: "nearest" });
}
document.addEventListener("click", (event) => {
  const button =
    event.target instanceof Element
      ? event.target.closest<HTMLElement>(
          "[data-step], [data-step-move], .explain-steps .step-indicator",
        )
      : null;
  const modal = button?.closest("dialog");
  if (!button || !modal) return;
  const steps = Array.from(modal.querySelectorAll(".explain-steps .step"));
  const current = steps.findIndex((step) => step.hasAttribute("aria-current"));
  const index = button.dataset.step
    ? Number(button.dataset.step)
    : button.dataset.stepMove
      ? current + Number(button.dataset.stepMove)
      : steps.indexOf(button.closest(".step")!);
  showStep(modal, index);
  remember(modal);
});
df$("#about").on("click", () => openDialog(about));
// The document survives morphing, even when filters remove and restore a card. A card opens the plain-language
// explanation of its paper, and a reference in one explanation opens another. A link that opens a dialog keeps its
// address, so a modified click and a page without the script still reach the paper.
document.addEventListener("click", (event) => {
  const trigger =
    event.target instanceof Element ? event.target.closest<HTMLElement>("[data-dialog]") : null;
  const modal = trigger?.dataset.dialog ? document.getElementById(trigger.dataset.dialog) : null;
  if (!trigger || modal?.tagName !== "DIALOG") return;
  if (trigger.tagName === "A" && (event.metaKey || event.ctrlKey || event.shiftKey)) return;
  event.preventDefault();
  openDialog(
    modal as HTMLDialogElement,
    trigger.hasAttribute("data-metrics"),
    Number(trigger.dataset.dialogStep ?? 0),
    trigger.closest("dialog[open]") !== null,
    trigger.dataset.section,
  );
});
// VERIFIED: (scripts/check-browser.ts in Chromium) a drag never selects the text of a link, so the card text is plain
// text above the link that covers the card. A click on the illustration, the meta line, the badge, the title, the
// problem or the answer without a selection acts as a click on that link. Links and buttons inside keep their own
// action, and the footer area opens nothing.
df$("#catalog").on("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const area = target?.closest(".card-media, .card-main");
  if (!area || target!.closest("a, button, summary, input, label, select")) return;
  const link = area.closest(".paper")?.querySelector<HTMLAnchorElement>(".title-link");
  if (!link || !getSelection()?.isCollapsed) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey) open(link.href, "_blank", "noopener");
  else link.click();
});
// VERIFIED: (scripts/check-browser.ts in Chromium) share popovers open natively from popovertarget, and Copy writes
// the card link. The native share sheet appears where the browser offers one. Without anchor positioning a popover is
// placed above its button here.
df$("#catalog").on("click", async (event) => {
  const button =
    event.target instanceof Element ? event.target.closest<HTMLElement>("[data-share]") : null;
  if (!button) return;
  const { share, url = "", title = "" } = button.dataset;
  const status = button.closest(".popover")?.querySelector("output");
  try {
    if (share === "native") await navigator.share({ title, url });
    else {
      await navigator.clipboard.writeText(url);
      if (status) status.textContent = "Link copied";
    }
  } catch {
    if (status && share === "copy") status.textContent = "Select the link above to copy it";
  }
});
if ("share" in navigator)
  for (const item of document.querySelectorAll<HTMLElement>("[data-native]")) item.hidden = false;
const anchored = globalThis.CSS?.supports("position-area", "top") !== false;
document.addEventListener(
  "toggle",
  (event) => {
    const popover = event.target;
    if (!(popover instanceof HTMLElement) || !popover.matches(".share-popover")) return;
    if ((event as ToggleEvent).newState !== "open") return;
    const status = popover.querySelector("output");
    if (status) status.textContent = "";
    if (anchored) return;
    const trigger = document.querySelector(`[popovertarget="${popover.id}"]`);
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    popover.style.left = Math.max(8, rect.right - popover.offsetWidth) + "px";
    popover.style.top = Math.max(8, rect.top - popover.offsetHeight - 6) + "px";
  },
  true,
);
df$<HTMLDialogElement>("dialog").on("click", function (event) {
  if (event.target === this) this.close();
});

const modes = df$<HTMLButtonElement>("button[data-mode]");
function setMode(mode: "grid" | "list") {
  df$("#catalog").data("mode", mode);
  modes.each((_, button) => df$(button).attr("aria-pressed", String(button.dataset.mode === mode)));
}
modes.on("click", function () {
  const mode = this.dataset.mode === "list" ? "list" : "grid";
  setMode(mode);
  save("view", mode);
});
try {
  if (localStorage.getItem("fmr.research.view") === "list") setMode("list");
} catch {
  /* Grid is the default. */
}

const { input, filters, prepare, updateClear } = createDirectory();
const navigation = createNavigation(prepare, syncDialog);
let pending: Promise<unknown> = navigation.ready;
function search(reset = false) {
  updateClear();
  pending = navigation.navigate(reset ? { query: "", group: "all" } : { query: input.value }, true);
}
filters.on("click", function () {
  const group = this.dataset.group;
  pending = navigation.navigate(
    { group: isDomain(group) ? group : "all", query: input.value },
    false,
  );
});
df$(input).on("input", () => search());
function clearSearch(reset: boolean) {
  input.value = "";
  search(reset);
  input.focus({ preventScroll: true });
  if (input.getBoundingClientRect().top < 0) input.scrollIntoView({ block: "center" });
}
df$("#clear").on("click", () => clearSearch(false));
df$("#reset, #reset-empty").on("click", () => clearSearch(true));
df$("#finder").on("submit", async (event) => {
  event.preventDefault();
  await pending;
  const first = df$<HTMLAnchorElement>(".paper .title-link")[0];
  (first ?? df$<HTMLButtonElement>("#reset-empty")[0]).focus();
});
df$(document).on("keydown", (event) => {
  if (
    document.querySelector("dialog[open]") ||
    event.isComposing ||
    event.altKey ||
    event.defaultPrevented
  )
    return;
  const modifier = event.metaKey || event.ctrlKey;
  if (
    (modifier && event.key.toLowerCase() === "k") ||
    (!modifier && event.key === "/" && event.target !== input)
  ) {
    event.preventDefault();
    input.focus();
    input.select();
    const rect = input.getBoundingClientRect();
    if (rect.top < 70 || rect.bottom > innerHeight) input.scrollIntoView({ block: "center" });
  } else if (event.key === "Escape" && event.target === input) {
    event.preventDefault();
    if (input.value) clearSearch(false);
    else input.blur();
  }
});
root.classList.add("js");
