/// Help, the privacy policy and the terms, built from the markdown the app bundles (ADR-219).
/// The same small rules as the app: headings, paragraphs, "-" lists and **bold**, every character escaped.

import { newest } from "./releases.js";
import { ORIGIN, footerLinks } from "./routes.js";
import { dataBlocks, faqPageLd } from "./schema.js";

export type LegalPage = {
  slug: "help" | "privacy" | "terms";
  file: "faq" | "privacy" | "terms";
  title: string;
  heading: string;
  description: string;
};

export const LEGAL_PAGES: readonly LegalPage[] = [
  {
    slug: "help",
    file: "faq",
    title: "Tomato Help",
    heading: "Help and common questions.",
    description: "Short answers to the questions people ask most about Tomato, the free browser for the Mac.",
  },
  {
    slug: "privacy",
    file: "privacy",
    title: "Tomato privacy policy",
    heading: "Privacy policy.",
    description: "What Tomato keeps on your Mac, what leaves it and when, and how you stay in control.",
  },
  {
    slug: "terms",
    file: "terms",
    title: "Tomato terms of service",
    heading: "Terms of service.",
    description: "The terms for using Tomato, a free beta web browser for the Mac.",
  },
];

const HEADING = /^(#{1,3}) (.+)$/;
// The page's own h1 is its title, so "##" sections are h2.
const HEADING_CLASSES = {
  1: "mt-14 text-3xl font-semibold tracking-[-0.025em] text-heading",
  2: "mt-14 text-2xl font-semibold tracking-[-0.02em] text-heading",
  3: "mt-8 text-[19px] font-semibold text-heading",
} as const;
const PARAGRAPH = "mt-4 text-[17px] leading-[1.65] text-body";
const LIST = "mt-4 grid list-disc gap-2 pl-6 text-[17px] leading-[1.65] text-body marker:text-faint";
const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export const escape = (text: string): string => text.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);

/// Bold between pairs of stars; a pair left open keeps its stars.
function inline(text: string): string {
  const parts = text.split("**");
  if (parts.length % 2 === 0) parts.splice(-2, 2, parts.slice(-2).join("**"));
  return parts
    .map((part, index) => (index % 2 === 1 ? `<strong class="font-semibold text-heading">${escape(part)}</strong>` : escape(part)))
    .join("");
}

/// One block per line: "#" to "###" headings, runs of "- " items, anything else a paragraph.
export function renderMarkdown(markdown: string): string {
  const html: string[] = [];
  let items: string[] = [];
  const closeList = (): void => {
    if (items.length > 0) html.push(`<ul class="${LIST}">${items.map((item) => `<li>${inline(item)}</li>`).join("")}</ul>`);
    items = [];
  };
  for (const raw of markdown.split("\n")) {
    const line = raw.trim();
    if (line === "") continue;
    if (line.startsWith("- ")) {
      items.push(line.slice(2).trim());
      continue;
    }
    closeList();
    const [, hashes, words] = HEADING.exec(line) ?? [];
    if (hashes && words) {
      const level = hashes.length as 1 | 2 | 3;
      html.push(`<h${level} class="${HEADING_CLASSES[level]}">${inline(words.trim())}</h${level}>`);
    } else html.push(`<p class="${PARAGRAPH}">${inline(line)}</p>`);
  }
  closeList();
  return html.join("\n");
}

/// What a page in the site's frame needs about itself.
export type SitePage = {
  slug: string;
  title: string;
  description: string;
  /// A page that is not at a path of its own, such as 404. It gets no canonical
  /// and no social card, and asks search engines to leave it out.
  noindex?: boolean;
};

/// The Open Graph and Twitter card, identical on every page but its own words.
/// The home and download pages hold the same block by hand; `seo.test.ts`
/// checks all of them together, so the two cannot drift apart unnoticed.
export function socialTags(page: { title: string; description: string; path: string }): string {
  const card = escape(`${ORIGIN}/og.jpg`);
  return [
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Tomato">`,
    `<meta property="og:title" content="${escape(page.title)}">`,
    `<meta property="og:description" content="${escape(page.description)}">`,
    `<meta property="og:url" content="${escape(`${ORIGIN}${page.path}`)}">`,
    `<meta property="og:image" content="${card}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:image" content="${card}">`,
  ].join("\n");
}

/// A legal page: its heading over the text.
export function legalPage(page: LegalPage, markdown: string): string {
  // Only the help page is a list of questions, so only it carries FAQ data.
  const head = page.slug === "help" ? `\n${dataBlocks(faqPageLd(markdown))}` : "";
  return sitePage(
    page,
    `  <article class="shell pt-14 sm:pt-20" aria-labelledby="page-title">
    <h1 id="page-title" class="section-title">${escape(page.heading)}</h1>
    <div class="mt-10 max-w-[680px] sm:mt-14">
${renderMarkdown(markdown)}
    </div>
  </article>`,
    head,
  );
}

/// A whole page in the download page's frame: dock header, the main content, the footer.
export function sitePage(page: SitePage, main: string, head = ""): string {
  const footer = footerLinks()
    .map(([href, label]) => {
      const current = href === `/${page.slug}/` ? ' aria-current="page"' : "";
      return `      <a class="hit py-2" href="${href}"${current}>${label}</a>`;
    })
    .join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(page.title)}</title>
<meta name="description" content="${escape(page.description)}">
<meta name="color-scheme" content="dark">
${page.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${ORIGIN}/${page.slug}/">\n${socialTags({ title: page.title, description: page.description, path: `/${page.slug}/` })}`}${head}
<link rel="stylesheet" href="/styles.css">
<link rel="icon" href="/tomato.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/tomato-180.png">
<link rel="preload" href="/fonts/Geist-Variable.woff2" as="font" type="font/woff2" crossorigin>
<script type="module" src="/site.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="decor" aria-hidden="true"></div>

<header class="dock-bar">
  <nav class="dock" aria-label="Site" data-dock>
    <a class="dock-item hit font-semibold text-heading" href="/"><img class="size-5 sm:size-[22px]" src="/tomato-64.png" alt="" width="22" height="22">Tomato</a>
    <a class="dock-item hit" href="/#features">Features</a>
    <a class="dock-item hit" href="/#privacy">Privacy</a>
    <a class="dock-item hit" href="/changelog/">Changelog</a>
    <a class="dock-item hit dock-cta max-sm:hidden" href="${newest("arm64")?.build.url ?? "/"}" data-dl download>Download beta</a>
  </nav>
</header>

<main id="main">
${main}
</main>

<footer class="shell mt-28 sm:mt-36">
  <div class="flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-line py-8">
    <a class="hit flex items-center gap-2.5 text-base font-semibold text-heading" href="/"><img src="/tomato-64.png" alt="" width="24" height="24">Tomato</a>
    <nav class="flex flex-wrap gap-x-7 gap-y-2 text-[15px] sm:ml-auto" aria-label="Footer">
${footer}
    </nav>
  </div>
  <div class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 pb-10 text-sm text-faint">
    <p>Free and non commercial. Built on Chromium through an open source framework.</p>
    <p>Built by <a class="hit text-heading underline underline-offset-4" href="https://vishalpatil.tech/">Vishal</a></p>
  </div>
</footer>
</body>
</html>
`;
}
