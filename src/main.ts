import { df$ } from "defuss-query";
import { isDomain } from "./catalog.ts";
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
function showDialog(modal: HTMLDialogElement, metrics = false) {
  if (modal === about) {
    modal.dataset.view = metrics ? "metrics" : "about";
    df$("#about-title").text(metrics ? "Research metrics" : "About FMR");
  }
  modal.showModal();
  modal.scrollTop = 0;
}
df$("#about").on("click", () => showDialog(about));
// The catalog survives morphing, even when filters remove and restore a card.
df$("#catalog").on("click", (event) => {
  const button =
    event.target instanceof Element ? event.target.closest<HTMLElement>("[data-dialog]") : null;
  if (!button?.dataset.dialog) return;
  const modal = document.getElementById(button.dataset.dialog);
  if (modal?.tagName === "DIALOG")
    showDialog(modal as HTMLDialogElement, button.hasAttribute("data-metrics"));
});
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
const navigation = createNavigation(prepare);
let pending = navigation.ready;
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
