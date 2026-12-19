import { afterAll, expect, test } from "bun:test";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import papers from "../src/papers.json";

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
