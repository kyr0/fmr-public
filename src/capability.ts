// The capabilities on Science are a map of small boxes around a brain. A box opens its card in a dialog, and the
// reader steps through the cards there.
// VERIFIED: (scripts/check-browser.ts) the dialog holds a copy of the selected card with its number, the arrows and
// the arrow keys move to the neighbouring cards, and closing returns the focus to the box. The cards are read from
// the page when a box is selected, because the router sets the About view anew on every page change.
export function watchCapabilities() {
  const modal = document.querySelector<HTMLDialogElement>("#capability-dialog");
  if (!modal) return;
  const card = modal.querySelector<HTMLElement>(".about-capability")!;
  const count = modal.querySelector<HTMLElement>(".capability-count")!;
  const moves = Array.from(modal.querySelectorAll<HTMLButtonElement>("[data-capability-move]"));
  let shown = 0;
  function show(index: number) {
    const cards = document.querySelectorAll<HTMLElement>(".about-capabilities > li");
    const source = cards[index];
    if (!source) return false;
    shown = index;
    // The card is markup of this document, written by the build.
    card.innerHTML = source.innerHTML;
    // In the list the cards count themselves; a single card takes its number from here.
    card.querySelector<HTMLElement>(".about-capability-head")!.dataset.n = String(index + 1);
    card.querySelector("strong")!.id = "capability-title";
    count.textContent = `Capability ${index + 1} of ${cards.length}`;
    for (const button of moves) {
      button.disabled = !cards[index + Number(button.dataset.capabilityMove)];
      // A button that the reader just used and that now has no card to go to hands the focus to the other.
      if (button.disabled && button === document.activeElement)
        moves.find((other) => other !== button)?.focus();
    }
    return true;
  }
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const box = target?.closest<HTMLElement>("a[data-capability]");
    if (box) {
      // A modified click keeps the link's own action.
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      if (show(Number(box.dataset.capability) - 1)) modal.showModal();
      return;
    }
    const move = target?.closest<HTMLElement>("[data-capability-move]");
    if (move) show(shown + Number(move.dataset.capabilityMove));
  });
  modal.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(shown - 1);
    else if (event.key === "ArrowRight") show(shown + 1);
  });
  // Back or Forward changes the page below the dialog, so the dialog closes.
  addEventListener("popstate", () => modal.close());
  // The dot and the line of a box stand out while the pointer or the focus is on the box.
  for (const [type, on] of [
    ["pointerover", true],
    ["focusin", true],
    ["pointerout", false],
    ["focusout", false],
  ] as const)
    document.addEventListener(type, (event) => {
      const box =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>("a[data-capability]")
          : null;
      for (const part of box
        ?.closest(".about-brain")
        ?.querySelectorAll(`[data-module="${box.dataset.capability}"]`) ?? [])
        part.classList.toggle("is-active", on);
    });
}
