import { df$ } from "defuss-query";
import { morph } from "defuss-morph";
import { isDomain, resultLabel, type Filters, type Paper } from "./catalog.ts";
import { createPaperSearch } from "./search.ts";

interface Card extends Paper {
  html: string;
}

function readCard(element: HTMLLIElement): Card {
  const { domain, keywords, author } = element.dataset;
  if (!isDomain(domain) || !element.id.startsWith("paper-") || !keywords || !author)
    throw new Error("Invalid paper " + element.id);
  return {
    slug: element.id.slice("paper-".length),
    domain,
    keywords,
    author,
    title: df$(element).find(".card-title").text(),
    summary: df$(element).find(".card-description").text(),
    date: element.querySelector("time")!.dateTime,
    html: element.outerHTML,
  };
}

export function createDirectory() {
  const catalog = df$<HTMLUListElement>("#catalog");
  const input = df$<HTMLInputElement>("#query")[0];
  const filters = df$<HTMLButtonElement>(".filter");
  const cards = Array.from(catalog.find<HTMLLIElement>(".paper"), readCard);
  const search = createPaperSearch(cards);
  let current: readonly Card[] = cards;

  function updateClear() {
    df$("#clear").prop("hidden", !input.value);
    df$("#shortcut").prop("hidden", !!input.value);
  }

  // Commit one coherent view even when successive searches complete out of order.
  async function prepare(state: Filters, signal: AbortSignal) {
    const { visible, total } = await search(state, signal);
    const label = resultLabel(state, visible.length);
    return {
      commit() {
        const changed =
          current.length !== visible.length || visible.some((card, i) => current[i] !== card);
        // Only trusted, pre-rendered cards pass through morph. Queries stay literal.
        if (changed) morph(catalog[0], visible.map((card) => card.html).join(""));
        current = visible;
        if (input.value.trim() !== state.query.trim()) input.value = state.query;
        updateClear();
        df$(".count").text(total);
        filters.each((_, button) =>
          df$(button).attr("aria-pressed", String(state.group === button.dataset.group)),
        );
        df$("#results, #status").text(label);
        df$("#result-info").prop("hidden", !visible.length || !state.query.trim());
        df$(".empty").prop("hidden", visible.length !== 0);
        catalog.prop("hidden", visible.length === 0);
      },
    };
  }
  return { input, filters, prepare, updateClear };
}
