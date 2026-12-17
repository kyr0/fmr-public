import timeline from "../src/session.json";
import papers from "../src/papers.json";

export interface Timing {
  startUtc: string;
  endUtc: string;
  windowsSeconds: readonly (readonly number[])[];
}

// Offsets cover each top-level exchange once, including all work within it.
// The optional gap threshold includes a whole gap only if it fits.
export function analyze(log: Timing) {
  const elapsed = (Date.parse(log.endUtc) - Date.parse(log.startUtc)) / 1000;
  if (!Number.isSafeInteger(elapsed) || elapsed <= 0 || !log.windowsSeconds.length)
    throw Error("Invalid session span");
  let previous = 0;
  let active = 0;
  const gaps: number[] = [];
  for (const window of log.windowsSeconds) {
    const [start, end] = window;
    if (
      window.length !== 2 ||
      !Number.isSafeInteger(start) ||
      !Number.isSafeInteger(end) ||
      start < previous ||
      end <= start ||
      end > elapsed
    )
      throw Error("Overlapping, invalid or unordered intervals");
    gaps.push(start - previous);
    active += end - start;
    previous = end;
  }
  if (gaps[0] !== 0 || previous !== elapsed)
    throw Error("Session boundaries disagree with exchanges");
  const withGaps = (seconds: number) =>
    active + gaps.reduce((sum, gap) => sum + (gap <= seconds ? gap : 0), 0);
  return {
    elapsed,
    active,
    exchanges: gaps.length,
    withGaps10: withGaps(600),
    withGaps30: withGaps(1800),
  };
}

export function formatTime(seconds: number, exact = false) {
  const mins = exact ? Math.floor(seconds / 60) : Math.round(seconds / 60);
  const two = (v: number) => String(v).padStart(2, "0");
  return (
    Math.floor(mins / 60) +
    "h " +
    two(mins % 60) +
    "m" +
    (exact ? " " + two(seconds % 60) + "s" : "")
  );
}
const id = timeline.startUtc.slice(0, 10);
const included = papers.filter((p) => p.sessionId === id);
if (!included.length) throw Error("No timed papers");
const measured = analyze(timeline);
export const session = {
  id,
  ...measured,
  startUtc: timeline.startUtc,
  endUtc: timeline.endUtc,
  papers: included.length,
  meanSeconds: measured.active / included.length,
};

export function averageBadge(seconds: number) {
  return seconds < 3600
    ? "~" + Math.round(seconds / 60) + "m"
    : "~" + Math.round(seconds / 3600) + "h";
}

export function sessionSection() {
  const s = session;
  return `<section class="research-session" aria-labelledby="session-title">
   <div class="session-date">METRICS</div>
   <h3 id="session-title">Efficient AI Research In Numbers</h3>
   <p>Research time includes AI-assisted exploration, proof development and verification. The average covers all papers with recorded research time.</p>
   <dl class="session-facts">
     <div><dt>Preprints</dt><dd>${s.papers}</dd></div>
     <div><dt>Active research time</dt><dd>${formatTime(s.active)}</dd></div>
     <div><dt>Average per paper</dt><dd>${formatTime(s.meanSeconds)}</dd></div>
   </dl>
 </section>`;
}
