import { describe, expect, it } from "vitest";
import { glowPoint } from "./glow";

const box = { left: 100, top: 40, width: 230 };

describe("glowPoint", () => {
  it("measures the pointer from the button's top left corner", () => {
    expect(glowPoint(215, 76, box, 230)).toEqual({ x: 115, y: 36 });
  });

  it("undoes a zoomed ancestor, which scales the box but not the layout width", () => {
    const zoomed = { left: 100, top: 40, width: 460 };
    expect(glowPoint(330, 112, zoomed, 230)).toEqual({ x: 115, y: 36 });
  });

  it("falls back to no zoom when the layout width is zero", () => {
    expect(glowPoint(110, 50, box, 0)).toEqual({ x: 10, y: 10 });
  });
});
