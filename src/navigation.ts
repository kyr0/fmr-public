import { createRouter, type PreparedView } from "defuss-dom-router";
import { filterUrl, readFilters, type Filters } from "./catalog.ts";

type Prepare = (state: Filters, signal: AbortSignal, search: string) => Promise<PreparedView>;
type Sync = (search: string) => void;

// Opening the Pages build from disk has no HTTP origin or History API routing.
// The same prepare/commit path still handles searches and domain changes.
// VERIFIED: (scripts/check-browser.ts) after every commit, sync opens or closes the dialog that the address names, so
// deep links, Back and Forward work.
export function createNavigation(prepare: Prepare, sync: Sync = () => {}) {
  let state = readFilters(location.search);
  let fileRequest: AbortController | undefined;
  async function renderFile() {
    fileRequest?.abort();
    const request = new AbortController();
    fileRequest = request;
    try {
      const view = await prepare(state, request.signal, location.search);
      if (!request.signal.aborted) {
        await view.commit();
        sync(location.search);
      }
    } catch (error) {
      if (!request.signal.aborted) throw error;
    }
  }

  const router =
    location.protocol === "file:"
      ? undefined
      : createRouter({
          window,
          basePath: new URL(".", location.href).pathname,
          routes: [
            { id: "directory", path: "/" },
            { id: "index", path: "/index.html" },
          ],
          scroll: "manual",
          prepare: async ({ to, signal }) => {
            state = readFilters(to.search);
            const view = await prepare(state, signal, to.search);
            return {
              async commit() {
                await view.commit();
                sync(to.search);
              },
            };
          },
          onError: (error) => console.error("Directory navigation failed", error.code),
        });
  const ready = router ? router.start() : renderFile();
  function navigate(changes: Partial<Filters>, replace: boolean) {
    state = { ...state, ...changes };
    if (!router) return renderFile();
    return router.navigate(filterUrl(location.href, state), { replace });
  }
  // From disk the address cannot change, so dialogs open without a deep link.
  function go(href: string, replace: boolean) {
    return router ? router.navigate(href, { replace }) : Promise.resolve();
  }
  return { ready, navigate, go, routed: router !== undefined };
}
