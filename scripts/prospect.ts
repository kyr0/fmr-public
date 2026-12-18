import { explanation, type Block } from "./explainers.ts";
import {
  dateText,
  originFor,
  problemCredit,
  referenceVerb,
  source,
  type Source,
} from "./origins.ts";
import { posix } from "node:path";
import { shortDate } from "./markup.ts";
import { wantedFor } from "./wanted.ts";

// VERIFIED: (tests/static.test.ts parses each frontmatter against the catalog, the origins and the explanations and
// resolves every relative link; scripts/check-release.ts fetches each prospect from the served site.)
// A paper's prospect: everything its card, its explanation and its sources dialog show, as Markdown with YAML
// frontmatter. The frontmatter holds the metadata in fields a program can read; the body holds the same text the
// page renders, so a reader without the page, or a language model, gets the whole card. The build writes it next to
// the extracted preprint, which it does not belong to: the sealed archive stays as published.

export interface ProspectPaper {
  slug: string;
  title: string;
  author: string;
  domain: string;
  label: string;
  date: string;
  summary: string;
  problem: string;
  goal: string;
  revisions: { date: string; fmrVersion: string; note: string }[];
  lookingFor: string[];
  html: string;
  pdf: string;
  zip: string;
  citation: string;
}
export interface ProspectContext {
  site: string;
  license: { id: string; url: string };
  keywords: string;
  // The average research time per paper, as the card shows it.
  research?: string;
  papers: { slug: string; title: string }[];
  figures: Record<string, { src: string }>;
}

export const prospectFile = "prospect.md";

// Links inside the body are relative to the paper's folder, so they work on the site and in the repository alike.
function relative(slug: string, path: string) {
  return posix.relative("papers/" + slug, path);
}

// **text** stays strong; {paper:<slug>} names another paper and links to its prospect.
function text(value: string, ctx: ProspectContext) {
  return value.replace(/\{paper:([a-z0-9-]+)\}/g, (_, slug: string) => {
    const other = ctx.papers.find((p) => p.slug === slug);
    if (!other) throw new Error("Unknown paper in explanation: " + slug);
    return `[“${other.title}”](../${slug}/${prospectFile})`;
  });
}

function block(b: Block, ctx: ProspectContext) {
  if (typeof b === "string") return text(b, ctx);
  if (Array.isArray(b)) return b.map((item) => "- " + text(item, ctx)).join("\n");
  if ("result" in b) return "> " + text(b.result, ctx);
  const row = (cells: string[]) =>
    "| " + cells.map((c) => c.replaceAll("|", "\\|")).join(" | ") + " |";
  const rule =
    "| " + b.head.map((_, i) => (i === b.head.length - 1 ? "---:" : "---")).join(" | ") + " |";
  return [row(b.head), rule, ...b.rows.map(row)].join("\n");
}

function reference(s: Source, ref: { role: string; description: string; locator?: string }) {
  return {
    role: ref.role,
    title: s.title,
    authors: s.authors,
    date: s.date,
    date_type: s.dateType,
    venue: s.venue,
    locator: ref.locator ?? s.locator,
    url: s.url,
    ...(s.doi ? { doi: s.doi } : {}),
    ...(s.doiStatus ? { doi_status: s.doiStatus } : {}),
    ...(s.institution ? { institution: s.institution } : {}),
    description: ref.description,
  };
}

export function prospect(p: ProspectPaper, ctx: ProspectContext) {
  const o = originFor(p.slug);
  const e = explanation(p.slug);
  const credit = problemCredit(o);
  const open = Boolean(o.primaryProblemSource);
  const url = (path: string) => ctx.site + path;
  const refs = o.references.map((ref) => ({
    id: ref.source,
    ...reference(source(ref.source), ref),
  }));
  const front = {
    schema: "fmr-paper-prospect/1",
    slug: p.slug,
    title: p.title,
    subtitle: o.subtitle,
    author: p.author,
    type: "preprint",
    license: ctx.license.id,
    domain: p.domain,
    field: p.label,
    date: p.date,
    revision: p.revisions.length,
    fmr_version_used: p.revisions[0]!.fmrVersion,
    question: p.goal,
    problem: {
      heading: open ? "Open problem statement" : "Problem statement",
      origin: o.originType,
      statement: p.problem,
      stated_by: credit.name,
      ...(credit.institution ? { institution: credit.institution } : {}),
      date: credit.date,
      ...(credit.url ? { url: credit.url } : {}),
    },
    answer: p.summary,
    looking_for: p.lookingFor,
    ...(ctx.research ? { research_time: ctx.research } : {}),
    revisions: p.revisions.map((r, i) => ({
      revision: i + 1,
      date: r.date,
      fmr_version: r.fmrVersion,
      note: r.note,
    })),
    links: {
      explanation: url("?paper=" + p.slug),
      sources: url("?sources=" + p.slug),
      html: url(p.html),
      pdf: url(p.pdf),
      zip: url(p.zip),
      bibtex: url(p.citation),
      question_in_paper: url(o.files.questionInPaper),
      ...Object.fromEntries(
        p.lookingFor.map((kind) => {
          const w = wantedFor(kind, p.slug);
          return [w.dialog, url(`?${w.dialog}=${p.slug}`)];
        }),
      ),
    },
    keywords: ctx.keywords,
    references: refs,
  };
  const meta = [
    "Preprint",
    p.label,
    `Rev. ${p.revisions.length}`,
    shortDate(p.date),
    `FMR v${p.revisions[0]!.fmrVersion}`,
    ...(ctx.research ? [`${ctx.research} average research time per paper`] : []),
  ].join(" · ");
  const when = dateText(credit.date, true);
  const by = credit.url ? `[${credit.name}](${credit.url})` : credit.name;
  const steps = e.steps.map((s, i) => {
    const fig = ctx.figures[`${p.slug}/${i}`];
    if (!fig) throw new Error(`Missing figure for step ${i + 1} of ${p.slug}`);
    return [
      `### ${i + 1}. ${s.title}`,
      ...s.blocks.map((b) => block(b, ctx)),
      `![${s.caption}](${relative(p.slug, fig.src)})`,
      `*${s.caption}*`,
    ].join("\n\n");
  });
  const sources = refs.map((r) =>
    [
      `- **${r.role}** · ${referenceVerb(r.date_type)} ${dateText(r.date)}  `,
      `  [${r.title}](${r.url})  `,
      `  ${new Intl.ListFormat("en", { type: "conjunction" }).format(r.authors)}  `,
      `  ${r.venue} · ${r.locator}  `,
      `  ${r.description}` +
        (r.doi ? `  \n  DOI [${r.doi}](https://doi.org/${r.doi})` : "") +
        (r.doi_status ? `  \n  ${r.doi_status.replace(/\.$/, "")}.` : ""),
    ].join("\n"),
  );
  const body = [
    `# ${p.title}`,
    `*${meta}*`,
    ...(p.lookingFor.length
      ? [
          p.lookingFor
            .map((kind) => {
              const w = wantedFor(kind, p.slug);
              return `[${w.label}](${url(`?${w.dialog}=${p.slug}`)})`;
            })
            .join(" · "),
        ]
      : []),
    `**${p.goal}**`,
    `## ${front.problem.heading}`,
    p.problem,
    [by, credit.institution, when].filter(Boolean).join(" · "),
    "## Proven answer",
    p.summary,
    "## Revision history",
    p.revisions
      .map((r, i) => `- **Rev. ${i + 1} · FMR v${r.fmrVersion}** · ${shortDate(r.date)}: ${r.note}`)
      .join("\n"),
    "## Explained step by step",
    ...steps,
    "## Problem origins",
    `### ${o.title}`,
    `#### ${open ? "Open problem" : "Optimization problem"}`,
    o.sourceQuestion ?? o.question,
    o.originNote,
    "#### Result in this preprint",
    `${o.answer} ${o.scope}`,
    `[View the question in the paper (PDF)](${relative(p.slug, o.files.questionInPaper)})`,
    `### ${open ? "Sources" : "Related work"}`,
    sources.join("\n"),
    `## License`,
    `The paper is licensed under [${ctx.license.id}](${ctx.license.url}).`,
  ];
  // The frontmatter keeps the data as it is; the body follows the repository's prose style, with straight apostrophes
  // and the calls to action in words without their emojis. Notation with Greek letters, such as Θᵣ(n¹ᐟ³), is set as
  // code, which Markdown readers show as notation and prose checkers leave alone.
  const prose = body
    .join("\n\n")
    .replaceAll("’", "'")
    .replace(/(?<![`\S])\S*[\u0370-\u03ff]\S*?(?=[\s,.;:]*(?:\s|$))/gu, "`$&`");
  return `---\n${Bun.YAML.stringify(front, null, 2).trimEnd()}\n---\n\n${prose}\n`;
}
