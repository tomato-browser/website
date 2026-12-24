/// Original code from Sable's published parameters; its source carries no licence.

export const DOCK = {
  proximity: 122,
  spring: 0.19,
  damping: 0.7,
  width: 17,
  height: 16,
  drop: 3.5,
} as const;

const REST = 0.001;
// Spring numbers are per 60 Hz frame; faster screens must not speed it up.
const FRAME_MS = 1000 / 60;
const MAX_CATCH_UP = 4;

export interface Spring {
  readonly x: number;
  readonly v: number;
}

/** 1 under the pointer, easing to 0 along a cosine at the proximity edge. */
export function falloff(distance: number): number {
  const d = Math.abs(distance);
  if (d >= DOCK.proximity) return 0;
  return (1 + Math.cos((Math.PI * d) / DOCK.proximity)) / 2;
}

/** One frame of v = (v + (target - x) * spring) * damping; x += v. */
export function step({ x, v }: Spring, target: number): Spring {
  const next = (v + (target - x) * DOCK.spring) * DOCK.damping;
  return { x: x + next, v: next };
}

export function settled({ x, v }: Spring, target: number): boolean {
  return Math.abs(v) < REST && Math.abs(target - x) < REST;
}

/** Whole 60 Hz steps owed; rounding means frame jitter never skips one. */
export function drain(owed: number): { steps: number; owed: number } {
  const steps = Math.max(0, Math.round(owed / FRAME_MS));
  if (steps > MAX_CATCH_UP) return { steps: MAX_CATCH_UP, owed: 0 };
  return { steps, owed: owed - steps * FRAME_MS };
}

interface Item {
  readonly el: HTMLElement;
  spring: Spring;
  target: number;
}

function pose({ el, spring }: Item): void {
  el.style.setProperty("--dw", `${(DOCK.width * spring.x).toFixed(2)}px`);
  el.style.setProperty("--dh", `${(DOCK.height * spring.x).toFixed(2)}px`);
  el.style.setProperty("--dy", `${(DOCK.drop * spring.x).toFixed(2)}px`);
}

/** Springs every item towards the pointer's falloff, one frame at a time, until all rest. */
export function startDock(nav: HTMLElement): void {
  const items: Item[] = [...nav.querySelectorAll<HTMLElement>(".dock-item")].map((el) => ({
    el,
    spring: { x: 0, v: 0 },
    target: 0,
  }));
  let frame = 0;
  let last = 0;
  let owed = 0;

  const tick = (now: number): void => {
    // The first frame after waking steps once, so the dock answers at once.
    const due = drain(owed + (last ? now - last : FRAME_MS));
    owed = due.owed;
    last = now;
    let moving = false;
    for (const item of items) {
      for (let n = 0; n < due.steps; n += 1) item.spring = step(item.spring, item.target);
      if (due.steps) pose(item);
      if (!settled(item.spring, item.target)) moving = true;
    }
    if (moving) {
      frame = requestAnimationFrame(tick);
      return;
    }
    frame = 0;
    last = 0;
    owed = 0;
  };
  const wake = (): void => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  nav.addEventListener("pointermove", (event) => {
    for (const item of items) {
      const box = item.el.getBoundingClientRect();
      item.target = falloff(event.clientX - (box.left + box.width / 2));
    }
    wake();
  });
  nav.addEventListener("pointerleave", () => {
    for (const item of items) item.target = 0;
    wake();
  });
}
