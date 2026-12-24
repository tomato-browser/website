import { describe, expect, it } from "vitest";
import { DOCK, drain, falloff, settled, step } from "./dock";

describe("falloff", () => {
  it("is full under the pointer and half way at half the proximity", () => {
    expect(falloff(0)).toBe(1);
    expect(falloff(DOCK.proximity / 2)).toBeCloseTo(0.5);
    expect(falloff(-DOCK.proximity / 2)).toBeCloseTo(0.5);
  });

  it("is zero at and beyond 122 px", () => {
    expect(falloff(DOCK.proximity)).toBe(0);
    expect(falloff(400)).toBe(0);
  });
});

describe("step", () => {
  it("applies v = (v + (target - x) * spring) * damping, then x += v", () => {
    const next = step({ x: 0, v: 0 }, 1);
    expect(next.v).toBeCloseTo((0 + 1 * 0.19) * 0.7);
    expect(next.x).toBeCloseTo(0.133);
  });

  it("overshoots a little and settles on the target", () => {
    let spring = { x: 0, v: 0 };
    let peak = 0;
    for (let frame = 0; frame < 120; frame += 1) {
      spring = step(spring, 1);
      peak = Math.max(peak, spring.x);
    }
    expect(peak).toBeGreaterThan(1);
    expect(peak).toBeLessThan(1.3);
    expect(settled(spring, 1)).toBe(true);
  });

  it("is not settled while still moving", () => {
    expect(settled({ x: 0.5, v: 0.2 }, 1)).toBe(false);
  });
});

describe("drain", () => {
  const FRAME = 1000 / 60;

  it("takes one step per 60 Hz frame, even when frames jitter", () => {
    let owed = 0;
    for (const ms of [16.4, 16.9, 16.5, 16.8, 16.6]) {
      const next = drain(owed + ms);
      expect(next.steps).toBe(1);
      owed = next.owed;
    }
  });

  it("steps every other frame at 120 Hz, so the spring keeps its pace", () => {
    let owed = 0;
    let steps = 0;
    for (let frame = 0; frame < 120; frame += 1) {
      const next = drain(owed + FRAME / 2);
      steps += next.steps;
      owed = next.owed;
    }
    expect(steps).toBe(60);
  });

  it("catches up after a dropped frame", () => {
    expect(drain(FRAME * 2).steps).toBe(2);
  });

  it("caps the catch up after a long pause and forgets the rest", () => {
    expect(drain(5_000)).toEqual({ steps: 4, owed: 0 });
  });
});
