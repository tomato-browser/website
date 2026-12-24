/// The /changelog page, built from content/changelog.md: Upcoming first, then each beta newest first.
import { escape, sitePage } from "./legal.js";
import { versionLabel } from "./releases.js";

export type ChangelogEntry = { version: string; date: string; points: string[] };
export type Changelog = { upcoming: string; entries: ChangelogEntry[] };

const PAGE = {
  slug: "changelog",
  title: "Tomato changelog",
  description: "What is in the Tomato beta, and what is coming next.",
} as const;
const UPCOMING = "Upcoming";
const RELEASE = /^(\d+\.\d+\.\d+) · (\d{4}-\d{2}-\d{2})$/;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const SUMMARY = "max-w-[680px] text-[17px] leading-[1.65] text-body";

/// "## Upcoming" and "## 1.2.3 · YYYY-MM-DD" sections, a release as "- " points. Anything else throws.
export function parseChangelog(markdown: string): Changelog {
  const sections: { heading: string; lines: string[] }[] = [];
  for (const raw of markdown.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("## ")) sections.push({ heading: line.slice(3).trim(), lines: [] });
    else if (line !== "" && !line.startsWith("# ")) sections.at(-1)?.lines.push(line);
  }
  const [first, ...rest] = sections;
  if (first?.heading !== UPCOMING) throw new Error(`changelog.md must start with "## ${UPCOMING}"`);
  const entries = rest.map(({ heading, lines }) => {
    const [, version, date] = RELEASE.exec(heading) ?? [];
    if (!version || !date) throw new Error(`changelog.md: "${heading}" is not "1.2.3 · YYYY-MM-DD"`);
    return { version, date, points: lines.map((line) => line.replace(/^- /, "")) };
  });
  return { upcoming: first.lines.join(" "), entries };
}

/// "2026-09-29" as the download page shows it: "29 Sep 2026".
function shown(date: string): string {
  const [year, month, day] = date.split("-");
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}

export function changelogPage(markdown: string): string {
  const { upcoming, entries } = parseChangelog(markdown);
  const releases = entries
    .map(
      ({ version, date, points }) => `      <li class="grid gap-2 border-b border-line py-8 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-10" data-version="${escape(version)}">
        <div>
          <h2 class="text-[19px] font-semibold text-heading">Version ${escape(versionLabel(version))}</h2>
          <p class="mt-1 font-mono text-[13px] text-faint"><time datetime="${date}">${shown(date)}</time></p>
        </div>
        <ul class="grid list-disc gap-3 pl-5 marker:text-faint ${SUMMARY}">${points.map((point) => `<li>${escape(point)}</li>`).join("")}</ul>
      </li>`,
    )
    .join("\n");
  return sitePage(
    PAGE,
    `  <article class="shell pt-14 sm:pt-20" aria-labelledby="page-title">
    <h1 id="page-title" class="section-title">What changed.</h1>
    <p class="section-lede">What is in the Tomato beta, and what we are building next.</p>
    <section class="mt-12 max-w-[920px] rounded-2xl border border-line bg-raised p-6 sm:mt-14 sm:p-8" aria-labelledby="upcoming-title" data-upcoming>
      <p class="flex items-center gap-2 font-mono text-[13px] text-coral-soft"><span class="size-2 rounded-full bg-coral" aria-hidden="true"></span>${UPCOMING}</p>
      <h2 id="upcoming-title" class="mt-3 text-2xl font-semibold tracking-[-0.02em] text-heading">Next up</h2>
      <p class="mt-3 ${SUMMARY}">${escape(upcoming)}</p>
    </section>
    <ol class="mt-14 max-w-[920px] border-t border-line" aria-label="Releases">
${releases}
    </ol>
  </article>`,
  );
}
