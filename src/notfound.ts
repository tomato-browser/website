/// The page every unmatched path gets. Vercel serves 404.html for anything the
/// deploy has no file for, so /download lands here once its page is parked.

import { sitePage } from "./legal.js";
import { type MascotAnimation, mascot } from "./mascot.js";

export const NOT_FOUND = {
  slug: "404",
  title: "Page not found · Tomato",
  description: "That page is not here. Find Tomato's help, changelog and policies from this page.",
  noindex: true,
} as const;

const LINKS = [
  ["/help/", "Help"],
  ["/changelog/", "Changelog"],
  ["/privacy/", "Privacy policy"],
] as const;

/// The art is 942 by 1046, so it needs a height or it fills the page.
const SIZE = [
  ".mascot { display: block; width: auto; height: 200px; margin-inline: auto; overflow: visible; }",
  "@media (max-width: 639px) { .mascot { height: 150px; } }",
].join("\n");

export type NotFound = { html: string; css: string };

export function notFoundPage(art: string, animation: MascotAnimation): NotFound {
  const { svg, css } = mascot(art, animation, "The Tomato mascot, looking puzzled");
  const links = LINKS.map(
    ([href, label]) => `        <a class="hit py-2 text-[15px] underline underline-offset-4" href="${href}">${label}</a>`,
  ).join("\n");

  const html = sitePage(
    NOT_FOUND,
    `  <section class="shell pt-10 pb-24 text-center sm:pt-16" aria-labelledby="page-title">
    <div class="mx-auto max-w-[600px]">
${svg}
      <p class="eyebrow mt-10">Error 404</p>
      <h1 id="page-title" class="section-title mt-3">This page rolled away.</h1>
      <p class="section-lede mx-auto">We cannot find that one. It may have moved, or the link that brought you here may be out of date.</p>
      <div class="mt-9 flex justify-center">
        <a class="dl" href="/"><span class="dl-in"><span>Go to the home page</span></span></a>
      </div>
      <nav class="mt-7 flex flex-wrap justify-center gap-x-7 gap-y-2" aria-label="Elsewhere on this site">
${links}
      </nav>
    </div>
  </section>`,
    `\n<link rel="stylesheet" href="/404.css">`,
  );
  return { html, css: `${SIZE}\n${css}` };
}
