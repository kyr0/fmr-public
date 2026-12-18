import { test, expect, beforeEach, afterEach } from "bun:test";
import { Window } from "happy-dom";

import { createDirectory } from "../src/directory.ts";
import { createNavigation } from "../src/navigation.ts";

const html = await Bun.file("docs/index.html").text();
let browser: Window;
const globals = [
  "window",
  "document",
  "location",
  "localStorage",
  "innerHeight",
  "history",
  "DOMParser",
  "Element",
  "HTMLElement",
  "Node",
  "Document",
  "DocumentFragment",
  "HTMLTemplateElement",
  "SVGElement",
  "HTMLInputElement",
  "CustomEvent",
  "Event",
  "EventTarget",
] as const;
const descriptors = Object.getOwnPropertyDescriptors(globalThis);
beforeEach(() => {
  browser = new Window({
    url: "https://example.test/fmr/index.html?q=singer&domain=graph-theory",
    settings: {
      disableJavaScriptFileLoading: true,
      disableJavaScriptEvaluation: true,
      disableCSSFileLoading: true,
      disableIframePageLoading: true,
      disableComputedStyleRendering: true,
    },
  });
  browser.document.write(html);
  for (const name of globals) {
    Object.defineProperty(globalThis, name, {
      value: browser[name],
      configurable: true,
      writable: true,
    });
  }
});
afterEach(async () => {
  for (const name of globals) {
    const original = descriptors[name];
    if (original) Object.defineProperty(globalThis, name, original);
    else Reflect.deleteProperty(globalThis, name);
  }
  await browser.happyDOM.close();
});

test("Defuss router, query and morph keep the matching card and restore the catalog", async () => {
  const { document } = browser;
  const directory = createDirectory();
  const catalog = document.getElementById("catalog")!;
  const original = Array.from(catalog.children, (c) => c.id);
  const kept = document.getElementById("paper-ramsey-c4")!;
  const navigation = createNavigation(directory.prepare);
  await navigation.ready;
  expect(directory.input.value).toBe("singer");
  expect(catalog.children).toHaveLength(1);
  expect(catalog.firstElementChild).toBe(kept);
  const stale = navigation.navigate({ query: "polarity" }, true);
  const latest = navigation.navigate({ query: "ramsey" }, true);
  await Promise.all([stale, latest]);
  expect(catalog.children).toHaveLength(1);
  expect(catalog.firstElementChild?.id).toBe("paper-ramsey-c4");
  expect(browser.location.search).toContain("q=ramsey");
  await navigation.navigate({ group: "information-theory" }, false);
  expect(catalog.children).toHaveLength(0);
  expect(catalog.hasAttribute("hidden")).toBe(true);
  expect(document.querySelector(".empty")?.hasAttribute("hidden")).toBe(false);
  await navigation.navigate({ group: "all", query: "" }, true);
  expect(Array.from(catalog.children, (c) => c.id)).toEqual(original);
  expect(document.getElementById("status")?.textContent).toBe(original.length + " papers");
});

test("Search input stays literal in the live announcement", async () => {
  const { document } = browser;
  const { prepare } = createDirectory();
  const query = '<img src=x onerror="bad()">';
  const view = await prepare({ group: "all", query }, new AbortController().signal);
  view.commit();
  const status = document.getElementById("status")!;
  expect(status.textContent).toContain(query);
  expect(status.childElementCount).toBe(0);
});

test("The TypeScript entry binds theme, view, dialog and keyboard controls", async () => {
  const { document, localStorage } = browser;
  localStorage.setItem("fmr.research.theme", "dark");
  localStorage.setItem("fmr.research.view", "list");
  await import("../src/theme-init.ts");
  await import("../src/main.ts");
  await browser.happyDOM.waitUntilComplete();
  expect(document.documentElement.dataset.theme).toBe("dark");
  expect(document.getElementById("catalog")?.getAttribute("data-mode")).toBe("list");
  document.querySelector("button#theme")!.dispatchEvent(new browser.MouseEvent("click"));
  document.querySelector("button[data-mode=grid]")!.dispatchEvent(new browser.MouseEvent("click"));
  expect(localStorage.getItem("fmr.research.theme")).toBe("light");
  expect(localStorage.getItem("fmr.research.view")).toBe("grid");
  document.querySelector("button#about")!.dispatchEvent(new browser.MouseEvent("click"));
  const dialog = document.querySelector("dialog")!;
  expect(dialog.open).toBe(true);
  dialog.dispatchEvent(new browser.MouseEvent("click"));
  expect(dialog.open).toBe(false);
  document.dispatchEvent(new browser.KeyboardEvent("keydown", { key: "/" }));
  const field = document.querySelector("input")!;
  expect(document.activeElement?.id).toBe("query");
  field.dispatchEvent(new browser.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await browser.happyDOM.waitUntilComplete();
  expect(field.value).toBe("");
  expect(document.querySelectorAll(".paper")).toHaveLength(1);
  expect(document.querySelector("[data-group=graph-theory]")?.getAttribute("aria-pressed")).toBe(
    "true",
  );
  document.querySelector("[data-group=all]")!.dispatchEvent(new browser.MouseEvent("click"));
  await browser.happyDOM.waitUntilComplete();
  expect(document.querySelectorAll(".paper")).toHaveLength(3);
  const stats = document.querySelector("#paper-singer-c59 [data-metrics] .icon")!;
  stats.dispatchEvent(new browser.MouseEvent("click", { bubbles: true }));
  expect(dialog.open).toBe(true);
  expect(dialog.dataset.view).toBe("metrics");
  expect(dialog.querySelector("h2")?.textContent).toBe("Research metrics");
  expect(dialog.querySelector("#session-title")?.textContent).toBe("Cognitevo in numbers");
  dialog.close();
  document.querySelector("button#about")!.dispatchEvent(new browser.MouseEvent("click"));
  expect(dialog.open).toBe(true);
  expect(dialog.dataset.view).toBe("about");
  expect(dialog.querySelector("h2")?.textContent).toBe("About Cognitevo");
  expect(dialog.querySelector("#measurement")).toBeNull();
  expect(dialog.scrollTop).toBe(0);
  dialog.close();
  for (const [query, slug] of [
    ["Tabak", "singer-c59"],
    ["Krcadinac", "singer-c59 ramsey-c4"],
    ["Chen", "ramsey-c4"],
    ["Hamming", "binary-probes"],
    ["10.1142/S0129054190000023", "binary-probes"],
  ]) {
    field.value = query;
    field.dispatchEvent(new browser.Event("input"));
    await browser.happyDOM.waitUntilComplete();
    // A source shared by several papers finds all of them.
    expect(Array.from(document.querySelectorAll(".paper"), (p) => p.id)).toEqual(
      slug.split(" ").map((s) => "paper-" + s),
    );
    document
      .querySelector(".paper .sources-link .icon")!
      .dispatchEvent(new browser.MouseEvent("click", { bubbles: true }));
    const sourceDialog = document.querySelector("dialog[open]")!;
    expect(sourceDialog.id).toBe("sources-" + slug.split(" ")[0]);
    expect(sourceDialog.querySelector(".references li")).not.toBeNull();
    sourceDialog.dispatchEvent(new browser.MouseEvent("click"));
    expect(document.querySelector("dialog[open]")).toBeNull();
  }
  field.value = "ramsey";
  field.dispatchEvent(new browser.Event("input"));
  await browser.happyDOM.waitUntilComplete();
  expect(document.querySelectorAll(".paper")).toHaveLength(1);
  document
    .querySelector("#finder")!
    .dispatchEvent(new browser.Event("submit", { cancelable: true }));
  await browser.happyDOM.waitUntilComplete();
  const name = document.activeElement?.getAttribute("aria-labelledby");
  expect(document.getElementById(name ?? "")?.textContent).toContain("Ramsey");
});

test("The local-file path cancels stale work and leaves the address untouched", async () => {
  const path = "file:///directory/index.html";
  browser.happyDOM.setURL(path);
  const { prepare } = createDirectory();
  const navigation = createNavigation(prepare);
  await navigation.ready;
  await Promise.all([
    navigation.navigate({ query: "ramsey" }, true),
    navigation.navigate({ query: "binary probes" }, true),
  ]);
  expect(browser.location.href).toBe(path);
  expect(browser.document.querySelectorAll(".paper")).toHaveLength(1);
  expect(browser.document.querySelector(".paper")?.id).toBe("paper-binary-probes");
});
