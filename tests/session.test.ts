import { expect, test } from "bun:test";
import { averageBadge, analyze, formatTime, session, sessionSection } from "../scripts/session.ts";
import timeline from "../src/session.json";
const renderedIndex = await Bun.file("docs/index.html").text();

test("session totals match the reconstructed 16–17 December exchanges", () => {
  expect(Object.keys(timeline).sort()).toEqual(["endUtc", "startUtc", "windowsSeconds"]);
  expect(session).toEqual({
    id: "2026-12-16",
    startUtc: "2026-12-16T11:04:46Z",
    endUtc: "2026-12-17T11:06:06Z",
    active: 44856,
    elapsed: 86480,
    withGaps10: 49102,
    withGaps30: 55924,
    exchanges: 31,
    papers: 3,
    meanSeconds: 14952,
    fmrVersion: "0.5.38",
    count: "three",
  });
  expect(sessionSection()).toContain("using FMR v0.5.38 to produce the first three papers");
  expect(formatTime(session.active)).toBe("12h 28m");
  expect(formatTime(session.meanSeconds, true)).toBe("4h 09m 12s");
  expect(formatTime(3599)).toBe("1h 00m");
  expect(averageBadge(session.meanSeconds)).toBe("~4h");
  expect(averageBadge(2700)).toBe("~45m");
  expect(renderedIndex).toContain(sessionSection());
});

test("gap thresholds are inclusive and do not trim longer gaps", () => {
  const log = {
    startUtc: "2026-12-16T00:00:00Z",
    endUtc: "2026-12-16T01:10:05Z",
    windowsSeconds: [
      [0, 1],
      [601, 602],
      [2402, 2403],
      [4204, 4205],
    ],
  };
  expect(analyze(log)).toEqual({
    elapsed: 4205,
    exchanges: 4,
    active: 4,
    withGaps10: 604,
    withGaps30: 2404,
  });
});

test("reject empty, malformed, overlapping and truncated exchange data", () => {
  for (const windowsSeconds of [
    [],
    [
      [0, 10],
      [9, 86480],
    ],
    [
      [0, 1.3],
      [2, 86480],
    ],
    [[0, 0]],
    [[1, 86480]],
    [[0, 86479]],
    [[0, 86481]],
    [[0, 1, 2]],
  ]) {
    expect(() => analyze({ ...timeline, windowsSeconds })).toThrow();
  }
  expect(() => analyze({ ...timeline, endUtc: timeline.startUtc })).toThrow();
});
