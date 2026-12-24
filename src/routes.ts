/// Every public path, written down once. The sitemap, robots.txt, llms.txt and
/// every page's footer all read this list, so a page cannot be crawled but
/// unlinked, or linked after it has been taken out of the deploy.

export const ORIGIN = "https://tomato.v-ai.org";

export type Route = {
  /// As the links and the sitemap write it, leading slash and all.
  path: string;
  label: string;
  /// A hash link points inside another page, so only real pages are crawled.
  crawlable: boolean;
  /// Shown in the footer of every page.
  footer: boolean;
  /// One line for llms.txt. Crawlable routes below the home page need one.
  blurb?: string;
};

export const ROUTES: readonly Route[] = [
  { path: "/", label: "Home", crawlable: true, footer: false },
  { path: "/#features", label: "Features", crawlable: false, footer: true },
  { path: "/#privacy", label: "Privacy", crawlable: false, footer: true },
  { path: "/changelog/", label: "Changelog", crawlable: true, footer: true, blurb: "What shipped in each beta, newest first, and what is coming next." },
  { path: "/help/", label: "Help", crawlable: true, footer: true, blurb: "Answers to the questions people ask most about Tomato." },
  { path: "/privacy/", label: "Privacy policy", crawlable: true, footer: true, blurb: "What stays on your Mac, what leaves it and when." },
  { path: "/terms/", label: "Terms of service", crawlable: true, footer: true, blurb: "The terms for using Tomato." },
];

export const crawlable = (): readonly Route[] => ROUTES.filter((route) => route.crawlable);

/// The pairs the footer renders, in the order the list gives them.
export const footerLinks = (): readonly (readonly [string, string])[] =>
  ROUTES.filter((route) => route.footer).map((route) => [route.path, route.label] as const);

export function sitemapXml(lastmod: string): string {
  const urls = crawlable()
    .map((route) => `  <url>\n    <loc>${ORIGIN}${route.path}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt(): string {
  return [
    "User-agent: *",
    "Allow: /",
    // Nothing to index, and a crawler POSTing nothing helps no one.
    "Disallow: /api/",
    "",
    `Sitemap: ${ORIGIN}/sitemap.xml`,
    "",
  ].join("\n");
}

/// A plain summary for answer engines, which read this before they read the pages.
export function llmsTxt(): string {
  const pages = crawlable()
    .filter((route) => route.path !== "/")
    .map((route) => `- [${route.label}](${ORIGIN}${route.path}): ${route.blurb ?? ""}`)
    .join("\n");
  return `# Tomato

> A lighter Mac browser built on the Chromium engine, with an AI assistant that stays off until you turn it on.

Tomato is a free, non commercial web browser for macOS. It runs the sites and Chrome extensions
people already use, and adds an assistant that can answer questions about open pages and carry out
tasks in the browser. The assistant is off until the user turns it on. The model runs on the Mac,
or on the user's own Claude or ChatGPT key. Logins, purchases, messages and posts always ask first.

There is no paid tier, no advertising, and user data is never sold.

## Pages

${pages}

## Notes

- Tomato is macOS only and requires macOS 13 or later.
- The project is in beta. ${ORIGIN}/ takes registrations for early access.
`;
}
