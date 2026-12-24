import { describe, expect, it } from "vitest";
import { isMac } from "./mac";

describe("isMac", () => {
  it("offers the download on a Mac", () => {
    expect(isMac("MacIntel", 0)).toBe(true);
    expect(isMac("macOS", 0)).toBe(true);
  });

  it("tells an iPad, which also says MacIntel, that Tomato is for Macs", () => {
    expect(isMac("MacIntel", 5)).toBe(false);
  });

  it("tells phones and other computers the same", () => {
    expect(isMac("iPhone", 5)).toBe(false);
    expect(isMac("Win32", 0)).toBe(false);
    expect(isMac("", 0)).toBe(false);
  });
});
