import { afterAll, expect, test } from "bun:test";
import { siteHandler } from "../scripts/serve.ts";

const server = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: siteHandler() });
afterAll(() => server.stop(true));
const request = (path: string, method = "GET") => fetch(new URL(path, server.url), { method });

test("HEAD reports the headers of GET without a body", async () => {
  const get = await request("/papers/singer-c59.zip");
  const head = await request("/papers/singer-c59.zip", "HEAD");
  expect(head.status).toBe(200);
  expect(Number(head.headers.get("content-length"))).toBe((await get.bytes()).length);
  for (const name of ["content-type", "content-disposition", "cache-control"])
    expect(head.headers.get(name)).toBe(get.headers.get(name));
  expect(await head.text()).toBe("");
});

test("only published files and read methods are served", async () => {
  expect((await request("/")).headers.get("content-type")).toStartWith("text/html");
  // The user asked for a robots.txt that lets the bots crawl the site: it admits every crawler everywhere.
  const robots = await request("/robots.txt");
  expect(robots.headers.get("content-type")).toStartWith("text/plain");
  expect(await robots.text()).toBe("User-agent: *\nAllow: /\n");
  for (const path of ["/package.json", "/%2e%2e/package.json", "/.nojekyll", "/papers"])
    expect((await request(path)).status).toBe(404);
  expect((await request("/", "POST")).status).toBe(405);
});

function serve(port?: number) {
  const { PORT: _, ...env } = process.env;
  return Bun.spawn(["bun", "scripts/serve.ts"], {
    env: port === undefined ? env : { ...env, PORT: String(port) },
    stdout: "pipe",
    stderr: "pipe",
  });
}

test("a taken default port moves on to the next free one and reports the endpoint", async () => {
  let blocker;
  try {
    blocker = Bun.serve({ hostname: "127.0.0.1", port: 8080, fetch: () => new Response("other") });
  } catch {
    // Another program on this machine already holds the port, which is the case under test.
  }
  const child = serve();
  try {
    const { value } = await child.stdout.getReader().read();
    const started = new TextDecoder().decode(value).match(/ pid=(\d+) url=(\S+)/)!;
    expect(Number(started[1])).toBe(child.pid);
    expect(new URL(started[2]).port).not.toBe("8080");
    expect(await (await fetch(started[2])).text()).toContain("<h1>Public Preprints</h1>");
  } finally {
    child.kill();
    await blocker?.stop(true);
  }
});

test("a chosen port that is taken fails with a one-line reason", async () => {
  const child = serve(server.port);
  expect(await child.exited).toBe(1);
  expect(await new Response(child.stderr).text()).toMatch(
    new RegExp(`^\\S+Z ERROR server.failed Port ${server.port} is in use\\n$`),
  );
});
