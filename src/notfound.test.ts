/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import art from "../shared/design/mascot/tomato.svg?raw";
import moodAsks from "../shared/Sources/Mascot/Resources/animations/mood-asks.json";
import { type MascotAnimation, mascot, origins, sample } from "./mascot";
import { NOT_FOUND, notFoundPage } from "./notfound";

const animation = moodAsks as MascotAnimation;
const parse = (html: string): Document => new DOMParser().parseFromString(html, "text/html");
const page = notFoundPage(art, animation);
const doc = parse(page.html);
const { svg, css } = mascot(art, animation, "A label");
const style = page.css;

describe("the page", () => {
  it("wears the site's frame, with the dock and the footer", () => {
    expect(doc.querySelector("header .dock")).not.toBeNull();
    expect(doc.querySelector("footer")).not.toBeNull();
    expect(doc.title).toBe(NOT_FOUND.title);
  });

  it("asks search engines to leave it out, and claims no canonical path", () => {
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex");
    expect(doc.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it("offers a way out, not just an apology", () => {
    const hrefs = [...doc.querySelectorAll("main a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/");
    expect(hrefs).toContain("/help/");
    expect(hrefs).toContain("/changelog/");
  });

  it("gives the drawing a height, or the art fills the whole page", () => {
    expect(style).toMatch(/\.mascot \{[^}]*height: \d+px/);
    expect(style).toContain("max-width: 639px");
  });

  it("needs no script to animate", () => {
    const scripts = [...doc.querySelectorAll("main script")];
    expect(scripts).toHaveLength(0);
    expect(doc.querySelector('link[href="/404.css"]')).not.toBeNull();
    expect(style).toContain("@keyframes");
  });

  it("gives the drawing one accessible name and no duplicate ids", () => {
    const image = doc.querySelector("svg.mascot")!;
    expect(image.getAttribute("role")).toBe("img");
    expect(image.getAttribute("aria-label")).not.toBe("");
    const ids = [...doc.querySelectorAll("[id]")].map((el) => el.id);
    expect(new Set(ids).size, "two elements share an id").toBe(ids.length);
  });
});

describe("the art", () => {
  it("turns the app's part ids into data-p, so nothing collides with the page", () => {
    expect(svg).not.toMatch(/<g id="/);
    expect(svg).toContain('data-p="body"');
    expect(svg).toContain('data-p="question"');
  });

  it("wraps everything in the whole tomato, which the rig turns as one", () => {
    expect(svg).toContain('<g data-p="tomato">');
  });

  it("keeps the art's own viewBox", () => {
    expect(svg).toContain('viewBox="0 0 942 1046"');
  });
});

describe("the generated CSS", () => {
  it("pivots every part on the origin the art gives it", () => {
    const pivots = origins(art);
    for (const track of animation.tracks) {
      const [x, y] = pivots.get(track.part)!.split(" ");
      expect(css, track.part).toContain(
        `.mascot [data-p='${track.part}'] { transform-box: view-box; transform-origin: ${x}px ${y}px;`,
      );
    }
  });

  it("turns the whole tomato about the middle of its base", () => {
    expect(origins(art).get("tomato")).toBe("471 1046");
  });

  it("writes one keyframe stop per key, at the key's own time", () => {
    for (const track of animation.tracks) {
      const block = new RegExp(`@keyframes m-${track.part} \\{([^}]*\\}[^@]*?)\\n\\}`).exec(css)?.[1] ?? "";
      const stops = [...block.matchAll(/^\s*([\d.]+)% \{/gm)].map((match) => Number(match[1]));
      expect(stops, track.part).toEqual(track.keys.map((key) => key.t * 100));
    }
  });

  it("runs at the duration the animation names, and loops when it says to", () => {
    expect(css).toContain(`${animation.duration}s linear infinite`);
    expect(animation.loops).toBe(true);
  });

  it("composes translate, then rotate, then scale, matching the app's player", () => {
    for (const [, body] of css.matchAll(/\{ (transform: [^;]+);/g)) {
      expect(body).toMatch(/^transform: translate\([^)]*\) rotate\([^)]*\) scale\([^)]*\)$/);
    }
  });

  it("passes y straight through, because SVG is y down like the art", () => {
    // mood-asks lifts the brows by 34 art units; up must stay negative.
    expect(css).toContain("translate(0px, -34px)");
  });
});

describe("under Reduce motion", () => {
  const block = /@media \(prefers-reduced-motion: reduce\) \{([\s\S]*)\n\}/.exec(css)?.[1] ?? "";

  it("stops every part that the animation moves", () => {
    for (const track of animation.tracks) {
      expect(block, track.part).toContain(`.mascot [data-p='${track.part}'] { animation: none;`);
    }
  });

  it("freezes at the pose the animation names, not at an arbitrary frame", () => {
    const pose = animation.pose ?? 1;
    for (const track of animation.tracks) {
      const frozen = sample(track.keys, pose);
      const line = new RegExp(`\\[data-p='${track.part}'\\] \\{ animation: none; ([^;]+;?[^}]*) \\}`).exec(block)?.[1] ?? "";
      expect(line, track.part).toContain(`translate(${frozen.x ?? 0}px, ${frozen.y ?? 0}px)`);
    }
  });

  it("leaves the question mark visible, so the page still reads as a question", () => {
    const question = animation.tracks.find((track) => track.part === "question")!;
    expect(sample(question.keys, animation.pose ?? 1).opacity).toBe(1);
  });
});

describe("the sampler", () => {
  it("returns the ends unchanged", () => {
    const keys = [{ t: 0, y: 0 }, { t: 1, y: -10 }];
    expect(sample(keys, 0).y).toBe(0);
    expect(sample(keys, 1).y).toBe(-10);
  });

  it("goes straight between the keys either side", () => {
    expect(sample([{ t: 0, y: 0 }, { t: 1, y: -10 }], 0.5).y).toBe(-5);
    expect(sample([{ t: 0, y: 0 }, { t: 0.5, y: -8 }, { t: 1, y: 0 }], 0.25).y).toBe(-4);
  });

  it("treats a value the key leaves out as the part's resting value", () => {
    expect(sample([{ t: 0, scaleY: 1 }, { t: 1, y: -4 }], 1).y).toBe(-4);
    expect(sample([{ t: 0 }, { t: 1, scaleX: 2 }], 0.5).scaleX).toBe(1.5);
  });
});

describe("the rig as a whole", () => {
  it("refuses an animation naming a part the art does not have", () => {
    const bogus = { ...animation, tracks: [{ part: "elbow", keys: [{ t: 0 }, { t: 1 }] }] };
    expect(() => mascot(art, bogus as MascotAnimation, "x")).toThrow(/elbow/);
  });
});
