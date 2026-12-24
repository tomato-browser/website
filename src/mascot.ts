/// The app's mascot, on the web. Takes design/mascot/tomato.svg and one of
/// Sources/Mascot/Resources/animations/*.json and returns inline SVG plus CSS
/// keyframes, so a page animates the rig with no script at all.
///
/// Transform order follows MascotPlayer.swift lines 172 to 175, which builds
/// translate, then rotate, then scale. Core Animation post concatenates, so the
/// geometry takes scale first, then rotate, then translate. CSS applies its
/// list rightmost first, which makes `translate() rotate() scale()` the same.
///
/// Signs differ from the app for one reason only: a CALayer is y up, so the
/// player negates y. SVG is y down like the art, so y passes straight through.

export type MascotKey = {
  t: number;
  x?: number;
  y?: number;
  rotate?: number;
  scaleX?: number;
  scaleY?: number;
  opacity?: number;
};
export type MascotTrack = { part: string; keys: MascotKey[] };
export type MascotAnimation = {
  name: string;
  duration: number;
  loops: boolean;
  /// Where Still freezes. The end of the animation unless the file says otherwise.
  pose?: number;
  tracks: MascotTrack[];
};

/// The whole tomato, which turns about the middle of its base (MascotRig.swift).
const WHOLE = "tomato";
const RESTING: Record<string, number> = { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1, opacity: 1 };
const ANIMATED = ["x", "y", "rotate", "scaleX", "scaleY", "opacity"] as const;

const lerp = (from: number, to: number, fraction: number): number => from + (to - from) * fraction;

/// A track's values at `t`, straight between the keys either side, exactly as
/// MascotAnimation.key(at:in:) does it.
export function sample(keys: MascotKey[], t: number): MascotKey {
  const first = keys[0]!;
  const last = keys.at(-1)!;
  if (t <= first.t) return first;
  if (t >= last.t) return last;
  for (const [index, low] of keys.entries()) {
    const high = keys[index + 1];
    if (!high || t < low.t || t > high.t) continue;
    const span = high.t - low.t;
    const fraction = span === 0 ? 0 : (t - low.t) / span;
    const out: MascotKey = { t };
    for (const prop of ANIMATED) {
      if (low[prop] === undefined && high[prop] === undefined) continue;
      const rest = RESTING[prop]!;
      out[prop] = lerp(low[prop] ?? rest, high[prop] ?? rest, fraction);
    }
    return out;
  }
  return last;
}

/// Trims a float the way CSS wants it: no trailing zeros, no exponent.
const num = (value: number): string => String(Math.round(value * 1000) / 1000);

function declare(key: MascotKey): string {
  const parts = [
    `transform: translate(${num(key.x ?? 0)}px, ${num(key.y ?? 0)}px)`,
    `rotate(${num(key.rotate ?? 0)}deg)`,
    `scale(${num(key.scaleX ?? 1)}, ${num(key.scaleY ?? 1)})`,
  ].join(" ");
  return key.opacity === undefined ? parts : `${parts}; opacity: ${num(key.opacity)}`;
}

/// Every part's pivot, read from the art's own data-origin attributes.
export function origins(svg: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const [, id, origin] of svg.matchAll(/id="([a-z-]+)" data-origin="([^"]+)"/g)) {
    found.set(id!, origin!);
  }
  const viewBox = /viewBox="0 0 (\d+) (\d+)"/.exec(svg);
  if (!viewBox) throw new Error("the mascot art has no viewBox");
  const [, width, height] = viewBox;
  found.set(WHOLE, `${Number(width) / 2} ${height}`);
  return found;
}

export type Mascot = { svg: string; css: string };

export function mascot(art: string, animation: MascotAnimation, label: string): Mascot {
  const pivots = origins(art);
  const viewBox = /viewBox="0 0 (\d+) (\d+)"/.exec(art)!;
  const [, width, height] = viewBox;

  const inner = art
    .slice(art.indexOf(">") + 1)
    .replace(/<\/svg>\s*$/, "")
    // Part ids would collide with the page's own; the CSS keys off data-p.
    .replace(/<g id="([a-z-]+)"/g, '<g data-p="$1"');

  const pose = animation.pose ?? 1;
  const repeat = animation.loops ? "infinite" : "1";
  const rules: string[] = [];
  const frames: string[] = [];
  const frozen: string[] = [];

  for (const track of animation.tracks) {
    const pivot = pivots.get(track.part);
    if (!pivot) throw new Error(`the art has no part "${track.part}"`);
    const [x, y] = pivot.split(" ");
    const selector = `.mascot [data-p='${track.part}']`;
    rules.push(
      `${selector} { transform-box: view-box; transform-origin: ${x}px ${y}px;` +
        ` animation: m-${track.part} ${animation.duration}s linear ${repeat}; }`,
    );
    const stops = track.keys.map((key) => `  ${num(key.t * 100)}% { ${declare(key)}; }`).join("\n");
    frames.push(`@keyframes m-${track.part} {\n${stops}\n}`);
    frozen.push(`  ${selector} { animation: none; ${declare(sample(track.keys, pose))}; }`);
  }

  const css = [
    rules.join("\n"),
    "",
    frames.join("\n"),
    "",
    // Reduce motion holds the pose the animation itself names.
    `@media (prefers-reduced-motion: reduce) {\n${frozen.join("\n")}\n}`,
  ].join("\n");

  const svg =
    `<svg class="mascot" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" ` +
    `role="img" aria-label="${label}">\n<g data-p="${WHOLE}">${inner}</g>\n</svg>`;
  return { svg, css };
}
