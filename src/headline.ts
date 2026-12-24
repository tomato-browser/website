/// The real text never moves or changes, so nothing jumps and screen readers keep it.

export const LETTER_MS = 50;
export const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&*+=?";

export interface RevealFrame {
  readonly shown: number;
  readonly letters: readonly string[];
  readonly done: boolean;
}

/** Real letters before `shown`, a random glyph for each later one. */
export function revealFrame(text: string, elapsed: number, random: () => number): RevealFrame {
  const chars = [...text];
  const shown = Math.min(chars.length, Math.floor(Math.max(0, elapsed) / LETTER_MS));
  const letters = chars.map((char, index) =>
    index < shown || char === " " ? char : GLYPHS.charAt(Math.floor(random() * GLYPHS.length)),
  );
  return { shown, letters, done: shown === chars.length };
}

interface Edge {
  readonly left: number;
  readonly top: number;
}

/** Drawn letter position covering the real one; `inset` is the drawn text's own offset. */
export function spotFor(letter: Edge, origin: Edge, inset: number): { x: number; y: number } {
  return { x: letter.left - origin.left, y: letter.top - origin.top - inset };
}

/** Every character's text node and offset, in reading order. */
function characters(title: HTMLElement): { node: Text; offset: number }[] {
  const found: { node: Text; offset: number }[] = [];
  const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode() as Text | null; node; node = walk.nextNode() as Text | null) {
    let offset = 0;
    for (const char of node.data) {
      found.push({ node, offset });
      offset += char.length;
    }
  }
  return found;
}

/** Plays the reveal once on a layer; the real text underneath stays invisible until done. */
export function revealHeadline(title: HTMLElement): void {
  const text = title.textContent ?? "";
  if (!text) return;

  const chars = characters(title);
  const layer = document.createElement("span");
  layer.className = "hl-layer";
  layer.setAttribute("aria-hidden", "true");
  // An unmoved, invisible letter shows where drawn text sits inside its own box.
  const probe = layer.appendChild(document.createElement("span"));
  probe.className = "hl-probe";
  probe.textContent = "A";
  const drawn = chars.map(() => layer.appendChild(document.createElement("span")));
  title.append(layer);
  title.classList.add("is-revealing", "is-drawing");

  const range = document.createRange();
  const started = performance.now();
  const paint = (): void => {
    const frame = revealFrame(text, performance.now() - started, Math.random);
    if (frame.done) {
      clearInterval(timer);
      layer.remove();
      title.classList.remove("is-drawing");
      return;
    }
    // Measured every frame, so a late font or a resize never leaves letters behind.
    const origin = title.getBoundingClientRect();
    range.selectNodeContents(probe);
    const inset = range.getBoundingClientRect().top - origin.top;
    const boxes = chars.map(({ node, offset }) => {
      range.setStart(node, offset);
      range.setEnd(node, offset + 1);
      return range.getBoundingClientRect();
    });
    drawn.forEach((span, index) => {
      const box = boxes[index];
      const letter = frame.letters[index];
      if (!box || letter === undefined || letter === " ") {
        span.textContent = "";
        return;
      }
      const spot = spotFor(box, origin, inset);
      const real = index < frame.shown;
      span.textContent = letter;
      span.toggleAttribute("data-glyph", !real);
      // Real letters start on the real edge; glyphs of other widths center on it.
      span.style.translate = real ? `${spot.x}px ${spot.y}px` : `calc(${spot.x + box.width / 2}px - 50%) ${spot.y}px`;
    });
  };
  const timer = setInterval(paint, LETTER_MS);
  paint();
}
