/// The HTML already links the Apple silicon build, so downloads work with scripts off.

import { attachGlow } from "./glow.js";
import { isMac } from "./mac.js";
import { RELEASES, type Architecture } from "./release-manifest.js";
import { ARCH_LABELS, newest } from "./releases.js";

/// Safari and Chrome both report "MacIntel" on Apple silicon, so the platform
/// string cannot tell them apart. A WebGL renderer string can, and when that is
/// unavailable the honest answer is "we do not know", not a guess.
function detectArchitecture(): Architecture | null {
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    if (!gl) return null;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    if (!info) return null;
    const renderer = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
    if (/apple m\d/i.test(renderer)) return "arm64";
    if (/intel|radeon/i.test(renderer)) return "x86_64";
    return null;
  } catch {
    return null;
  }
}

/// userAgentData is Chromium only and not in the DOM types yet; Safari still
/// answers through the deprecated platform string.
function platform(): string {
  const hinted = (navigator as { userAgentData?: { platform?: string } })
    .userAgentData?.platform;
  return hinted ?? navigator.platform ?? "";
}

function all<T extends HTMLElement>(selector: string): T[] {
  return [...document.querySelectorAll<T>(selector)];
}

function render(detected: Architecture | null): void {
  // Both kinds are offered either way; detection only decides which is the big button.
  const first: Architecture = detected ?? "arm64";
  const second: Architecture = first === "arm64" ? "x86_64" : "arm64";
  const main = newest(first);
  const other = newest(second);
  const latest = RELEASES[0];

  if (main) {
    for (const link of all<HTMLAnchorElement>("[data-dl]")) link.href = main.build.url;
    for (const meta of all("[data-meta]")) {
      meta.textContent = `Beta ${main.release.version} · ${main.build.size} · macOS 13 or later`;
    }
  }
  for (const line of all("[data-dl-other]")) {
    const label = ARCH_LABELS[second];
    if (!other) {
      line.textContent = `${label} Mac? The ${label} version is coming later.`;
      continue;
    }
    const link = document.createElement("a");
    link.className = "hit underline underline-offset-4";
    link.href = other.build.url;
    link.setAttribute("download", "");
    link.textContent = `Download beta ${other.release.version} for ${label}`;
    // An older release stands in until the newest one has this build.
    const later = latest && other.release !== latest ? ` The ${label} version of beta ${latest.version} is coming later.` : "";
    line.replaceChildren(`${label} Mac? `, link, `.${later}`);
  }
  if (latest) for (const version of all("[data-version]")) version.textContent = `Beta ${latest.version}`;

  const mac = isMac(platform(), navigator.maxTouchPoints ?? 0);
  for (const block of all("[data-mac-only]")) block.hidden = !mac;
  for (const note of all("[data-not-mac]")) note.hidden = mac;
}

render(detectArchitecture());

if (matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
  for (const link of all(".dl")) attachGlow(link);
}
