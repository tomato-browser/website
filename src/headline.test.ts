import { describe, expect, it } from "vitest";
import { GLYPHS, LETTER_MS, revealFrame, spotFor } from "./headline";

const TEXT = "A lighter Mac";
const firstGlyph = () => 0;

describe("revealFrame", () => {
  it("scrambles every letter but keeps spaces at the start", () => {
    const frame = revealFrame(TEXT, 0, firstGlyph);
    expect(frame.shown).toBe(0);
    expect(frame.done).toBe(false);
    expect(frame.letters.join("")).toBe("A AAAAAAA AAA");
  });

  it("shows one more real letter every 50 ms", () => {
    expect(revealFrame(TEXT, LETTER_MS - 1, firstGlyph).shown).toBe(0);
    const frame = revealFrame(TEXT, LETTER_MS * 3, firstGlyph);
    expect(frame.shown).toBe(3);
    expect(frame.letters.join("")).toBe("A lAAAAAA AAA");
  });

  it("is done with the real text once every letter has had its turn", () => {
    const frame = revealFrame(TEXT, LETTER_MS * TEXT.length, firstGlyph);
    expect(frame.done).toBe(true);
    expect(frame.letters.join("")).toBe(TEXT);
    expect(revealFrame(TEXT, 60_000, firstGlyph).shown).toBe(TEXT.length);
  });

  it("treats a negative time as the start", () => {
    expect(revealFrame(TEXT, -500, firstGlyph).shown).toBe(0);
  });

  it("only ever picks glyphs from the set, even at the top of the random range", () => {
    const frame = revealFrame("abc", 0, () => 0.999_999);
    expect(frame.letters).toEqual([GLYPHS.at(-1), GLYPHS.at(-1), GLYPHS.at(-1)]);
  });
});

describe("spotFor", () => {
  const origin = { left: 80, top: 190 };

  it("puts a drawn letter on the real letter's left edge, measured from the headline", () => {
    expect(spotFor({ left: 150.5, top: 200 }, origin, 0).x).toBe(70.5);
  });

  it("moves it up by how far a drawn letter's text sits inside its own box", () => {
    expect(spotFor({ left: 80, top: 200 }, origin, -6.5).y).toBe(16.5);
    expect(spotFor({ left: 80, top: 200 }, origin, 2).y).toBe(8);
  });
});
