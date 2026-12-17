import { afterAll, expect, test } from "bun:test";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import papers from "../src/papers.json";
import timeline from "../src/session.json";

const temp = mkdtempSync(join(tmpdir(), "fmr-python-"));
afterAll(() => rmSync(temp, { recursive: true }));
function python(...args: string[]) {
  const run = Bun.spawnSync(["python3", ...args]);
  return { code: run.exitCode, out: run.stdout.toString(), err: run.stderr.toString() };
}

test("papers.py restores a missing extract and rejects a modified file or archive", () => {
  const paper = papers.find((p) => p.slug === "binary-probes")!;
  const folder = join(temp, "docs/papers", paper.slug);
  const script = join(temp, "scripts/papers.py");
  for (const dir of ["docs/papers", "scripts", "src"])
    mkdirSync(join(temp, dir), { recursive: true });
  cpSync("scripts/papers.py", script);
  cpSync(`docs/papers/${paper.slug}.zip`, folder + ".zip");
  writeFileSync(join(temp, "src/papers.json"), JSON.stringify([paper]));

  expect(python(script).code).not.toBe(0);
  expect(existsSync(folder)).toBe(false);
  expect(python(script, "--extract").code).toBe(0);
  expect(python(script).code).toBe(0);

  writeFileSync(join(folder, "citation.bib"), "changed");
  const modified = python(script, "--extract");
  expect(modified.code).not.toBe(0);
  expect(modified.err).toContain("Modified file: binary-probes/citation.bib");
  writeFileSync(folder + ".zip", "changed");
  expect(python(script).err).toContain("Archive mismatch: binary-probes");
});

test("import-session.py reproduces the timing input and rejects inconsistent rows", () => {
  const origin = Date.parse(timeline.startUtc);
  const iso = (seconds: number) => new Date(origin + seconds * 1000).toISOString();
  let previous = 0;
  const rows = timeline.windowsSeconds.map(([start, end], i) => {
    const row = [i + 1, iso(start), iso(end), end - start, start - previous];
    previous = end;
    return row.join(",");
  });
  const header =
    "interval,request_utc,final_reply_utc,response_window_seconds,preceding_gap_seconds";
  const csv = join(temp, "session.csv");
  writeFileSync(csv, [header, ...rows].join("\n"));
  const imported = python("scripts/import-session.py", csv);
  expect(imported.err).toBe("");
  expect(JSON.parse(imported.out)).toEqual(timeline);

  writeFileSync(csv, [header, rows[0], rows[2]].join("\n"));
  expect(python("scripts/import-session.py", csv).err).toContain(
    "Inconsistent timestamps at row 2",
  );
});
