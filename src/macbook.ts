/// Values are ported from the reference scroll component, not tuned by eye.

import { scroll } from "motion";

const OPEN_AT = 0.3; // scale finishes 30% into the section's scroll
const TILT_HELD_UNTIL = 0.12; // reference keyframes: -28 at 0.1 and 0.12, 0 at 0.3
const TILT = -28;
const SCALE_X = [1.2, 1.5] as const;
const SCALE_Y = [0.6, 1.5] as const;

// The open screen is 1200 by 900 at full size, pinned 88px below the top.
const OPEN_WIDTH = 1200;
const OPEN_HEIGHT = 900;
const SIDE_ROOM = 40;
const TOP_ROOM = 112;

export interface ScreenPose {
  readonly scaleX: number;
  readonly scaleY: number;
  readonly rotateX: number;
  /** Opacity of the shadow layer; fading a layer never repaints the screen. */
  readonly shadow: number;
}

const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));
// This form lands exactly on both ends.
const lerp = (from: number, to: number, t: number): number => from * (1 - clamp01(t)) + to * clamp01(t);

export function screenPose(progress: number): ScreenPose {
  const open = progress / OPEN_AT;
  return {
    scaleX: lerp(SCALE_X[0], SCALE_X[1], open),
    scaleY: lerp(SCALE_Y[0], SCALE_Y[1], open),
    rotateX: lerp(TILT, 0, (progress - TILT_HELD_UNTIL) / (OPEN_AT - TILT_HELD_UNTIL)),
    shadow: lerp(0, 1, open),
  };
}

/** The zoom that keeps the open screen inside the window. */
export function stageFit(width: number, height: number): number {
  return Math.min(1, (width - SIDE_ROOM) / OPEN_WIDTH, (height - TOP_ROOM) / OPEN_HEIGHT);
}

export function startMacbook(track: HTMLElement): void {
  const stage = track.querySelector<HTMLElement>("[data-mb-stage]");
  const screen = track.querySelector<HTMLElement>("[data-mb-screen]");
  const shade = track.querySelector<HTMLElement>("[data-mb-shade]");
  if (!stage || !screen || !shade) return;

  const fit = (): void => stage.style.setProperty("--mb-fit", stageFit(innerWidth, innerHeight).toFixed(3));
  fit();
  addEventListener("resize", fit);

  scroll(
    (progress: number) => {
      const pose = screenPose(progress);
      const transform = `scaleX(${pose.scaleX.toFixed(3)}) scaleY(${pose.scaleY.toFixed(3)}) rotateX(${pose.rotateX.toFixed(2)}deg)`;
      screen.style.transform = transform;
      shade.style.transform = transform;
      shade.style.opacity = pose.shadow.toFixed(2);
    },
    { target: track, offset: ["start start", "end start"] },
  );
  // Last, so a script that fails before here leaves the scene open.
  track.classList.add("is-live");
}
