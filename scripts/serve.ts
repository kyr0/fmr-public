import { join, resolve } from "node:path";
import { readdirSync } from "node:fs";

// Build a read-only route map once. Only regular, published files are addressable.
export function siteHandler(root = resolve(import.meta.dir, "../docs")) {
  const paths = new Map<string, string>([["/", "index.html"]]);
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || entry.name.startsWith(".")) continue;
    const relative = join(entry.parentPath, entry.name)
      .slice(root.length + 1)
      .replaceAll("\\", "/");
    paths.set("/" + relative, relative);
  }
  return (request: Request) => {
    if (request.method !== "GET" && request.method !== "HEAD")
      return new Response("Method not allowed", { status: 405 });
    const file = paths.get(new URL(request.url).pathname);
    // VERIFIED: (tests/serve.test.ts) like GitHub Pages, a missing path gets the site's 404 page when it has one, with
    // status 404.
    if (!file)
      return paths.has("/404.html")
        ? new Response(Bun.file(join(root, "404.html")), {
            status: 404,
            headers: { "Content-Type": "text/html;charset=utf-8", "Cache-Control": "no-cache" },
          })
        : new Response("Not found", { status: 404 });
    const blob = Bun.file(join(root, file));
    const headers = new Headers({
      "Cache-Control": "no-cache",
      "Content-Type": blob.type || "application/octet-stream",
    });
    if (file.endsWith(".zip")) headers.set("Content-Disposition", "attachment");
    // VERIFIED: (tests/serve.test.ts) Bun drops the body for HEAD itself and keeps the Content-Length of GET.
    // A null body would announce a length of 0.
    return new Response(blob, { headers });
  };
}

// VERIFIED: (tests/serve.test.ts) only the default port moves on when it is taken. A PORT someone chose must fail
// instead, because a proxy or bookmark that expects it would silently reach another program.
function listen(chosen = process.env.PORT) {
  const first = Number(chosen ?? 8080);
  if (!Number.isInteger(first) || first < 1 || first > 65535) throw new RangeError("Invalid PORT");
  const last = chosen === undefined ? first + 20 : first;
  const fetch = siteHandler();
  for (let port = first; port <= last; port++) {
    try {
      return Bun.serve({ hostname: "127.0.0.1", port, fetch });
    } catch (error) {
      if ((error as { code?: string }).code !== "EADDRINUSE") throw error;
    }
  }
  throw new Error(
    chosen === undefined ? `Ports ${first} to ${last} are in use` : `Port ${first} is in use`,
  );
}

if (import.meta.main) {
  const stamp = () => new Date().toISOString();
  let server: ReturnType<typeof listen>;
  try {
    server = listen();
  } catch (error) {
    console.error(`${stamp()} ERROR server.failed ${(error as Error).message}`);
    process.exit(1);
  }
  // `make start` and `make status` find the endpoint of their process by this pid.
  console.log(`${stamp()} INFO server.started pid=${process.pid} url=${server.url}`);
  const close = () => void server.stop(true);
  process.once("SIGTERM", close);
  process.once("SIGINT", close);
}
