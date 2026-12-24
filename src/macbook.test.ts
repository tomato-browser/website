import { describe, expect, it } from "vitest";
import { screenPose, stageFit } from "./macbook";

describe("screenPose", () => {
  it("starts half shut, tilted back and with its shadow faded out", () => {
    expect(screenPose(0)).toEqual({ scaleX: 1.2, scaleY: 0.6, rotateX: -28, shadow: 0 });
  });

  it("holds the tilt through the first tenth of the scroll", () => {
    expect(screenPose(0.1).rotateX).toBe(-28);
    expect(screenPose(0.12).rotateX).toBe(-28);
  });

  it("scales over the first 30% and untilts between 12% and 30%", () => {
    const pose = screenPose(0.21);
    expect(pose.scaleX).toBeCloseTo(1.41);
    expect(pose.scaleY).toBeCloseTo(1.23);
    expect(pose.rotateX).toBeCloseTo(-14);
    expect(pose.shadow).toBeCloseTo(0.7);
  });

  it("is fully open, with its shadow at full opacity, from 30% on", () => {
    const open = { scaleX: 1.5, scaleY: 1.5, rotateX: 0, shadow: 1 };
    expect(screenPose(0.3)).toEqual(open);
    expect(screenPose(1)).toEqual(open);
  });

  it("clamps progress outside 0 to 1", () => {
    expect(screenPose(-1)).toEqual(screenPose(0));
    expect(screenPose(2)).toEqual(screenPose(1));
  });
});

describe("stageFit", () => {
  it("keeps full size when the open screen fits the window", () => {
    expect(stageFit(1440, 1200)).toBe(1);
  });

  it("shrinks to the narrower or the shorter side", () => {
    expect(stageFit(1024, 1200)).toBeCloseTo(0.82);
    expect(stageFit(1440, 900)).toBeCloseTo(0.8756, 3);
  });
});
