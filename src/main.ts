import { df$ } from "defuss-query";
import { createAbout } from "./about.ts";
import { watchCapabilities } from "./capability.ts";
import {
  aboutUrl,
  dialogUrl,
  isDomain,
  paperDialogs,
  readAbout,
  readDialog,
  type DialogLink,
} from "./catalog.ts";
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

function showDialog(modal: HTMLDialogElement, step = 0) {
  modal.showModal();
  modal.scrollTop = 0;
  // After showModal: a closed dialog has no layout, so the step could not scroll into view.
  if (modal.querySelector(".explain-steps")) showStep(modal, step);
}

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
  const own = paperDialogs.find((kind) => modal.id.startsWith(kind + "-"));
  if (own) return { kind: own, slug: modal.id.slice(own.length + 1) };
  if (!modal.id.startsWith("explain-")) return undefined;
  const slug = modal.id.slice("explain-".length);
  const steps = Array.from(modal.querySelectorAll(".explain-steps .step"));
  return { kind: "paper", slug, step: steps.findIndex((s) => s.hasAttribute("aria-current")) + 1 };
}
function dialogFor(link: DialogLink) {
  const id = (link.kind === "paper" ? "explain-" : link.kind + "-") + link.slug;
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
function openDialog(modal: HTMLDialogElement, step = 0, over = false) {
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
    showDialog(modal, step);
    remember(modal, true);
    return;
  }
  shown = modal;
  if (previous?.open && previous !== modal && !covered(previous)) previous.close();
  showDialog(modal, step);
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
  const previous = shown;
  if (previous !== modal || !modal.open) {
    // Forward to a dialog that was opened over another lays it over that one again; its entry follows the other's.
    if (previous?.open && modal !== previous) {
      under.push({ modal: previous, pushed });
      pushed = true;
    }
    shown = modal;
    if (previous?.open && previous !== modal && !covered(previous)) previous.close();
    showDialog(modal, step);
  } else if (link.kind === "paper") showStep(modal, step);
}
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
    Number(trigger.dataset.dialogStep ?? 0),
    trigger.closest("dialog[open]") !== null,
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
// From disk there is no routing; About then shows through its anchors, as without the script.
const about = location.protocol === "file:" ? undefined : createAbout();
watchCapabilities();
const navigation = createNavigation(async (state, signal, search) => {
  const view = await prepare(state, signal);
  const page = about?.prepare(readAbout(search));
  return {
    async commit() {
      await view.commit();
      page?.commit();
    },
  };
}, syncDialog);
if (about) {
  root.classList.add("routed");
  // A link names an About page or section; its address opens it in a new tab too.
  for (const link of document.querySelectorAll<HTMLAnchorElement>("a[data-about]"))
    link.href = aboutUrl(new URL("./", location.href).href, link.dataset.about);
  document.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a[data-about]")
        : null;
    const papers =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>('a[href="#papers"]')
        : null;
    if (link) {
      event.preventDefault();
      pending = navigation.go(aboutUrl(location.href, link.dataset.about), false);
    } else if (papers && readAbout(location.search) !== undefined) {
      // The directory link leaves About and then goes to the papers.
      event.preventDefault();
      pending = navigation
        .go(aboutUrl(location.href, undefined), false)
        .then(() => document.getElementById("papers")?.scrollIntoView());
    }
  });
}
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
    (about && readAbout(location.search) !== undefined) ||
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
