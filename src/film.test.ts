/// <reference types="vite/client" />
import { beforeEach, describe, expect, it } from "vitest";
import narrationLines from "../shared/launch-video/public/lines.json";
import homeHtml from "../public/index.html?raw";
import { startFilm } from "./film";

const parse = (html: string): Document => new DOMParser().parseFromString(html, "text/html");
const home = parse(homeHtml);
const films = [...home.querySelectorAll("#film .film")];

/// jsdom has no media engine, so play and pause are stubbed onto the element
/// and the events fired by hand, exactly as a browser would.
function mount(): { wrap: HTMLElement; video: HTMLVideoElement; toggle: HTMLButtonElement } {
  document.body.innerHTML = films[0]!.outerHTML;
  const wrap = document.querySelector<HTMLElement>(".film")!;
  const video = wrap.querySelector("video")!;
  const toggle = wrap.querySelector<HTMLButtonElement>("[data-film-toggle]")!;
  let paused = true;
  let ended = false;
  Object.defineProperty(video, "paused", { get: () => paused });
  Object.defineProperty(video, "ended", { get: () => ended });
  video.play = async (): Promise<void> => {
    paused = false;
    ended = false;
    video.dispatchEvent(new Event("play"));
  };
  const finish = (): void => {
    paused = true;
    ended = true;
    video.dispatchEvent(new Event("ended"));
  };
  Object.assign(video, { finish });
  video.pause = (): void => {
    paused = true;
    video.dispatchEvent(new Event("pause"));
  };
  startFilm(wrap);
  return { wrap, video, toggle };
}

beforeEach(() => {
  document.body.innerHTML = "";
});

describe("the markup", () => {
  it("offers the landscape cut and the portrait cut, and nothing else", () => {
    expect(films).toHaveLength(2);
    const sources = films.map((film) => film.querySelector("source")!.getAttribute("src"));
    expect(sources).toEqual(["/video/tomato-launch.mp4", "/video/tomato-launch-9x16.mp4"]);
  });

  it("shows the portrait cut only on phones and the landscape cut only above them", () => {
    const classes = films.map((film) => film.className);
    expect(classes[0]).toContain("max-sm:hidden");
    expect(classes[1]).toContain("sm:hidden");
  });

  it("downloads neither until someone presses play, so showing both costs nothing", () => {
    for (const film of films) expect(film.querySelector("video")!.getAttribute("preload")).toBe("none");
  });

  it("gives both a poster, so neither opens as a black rectangle", () => {
    for (const film of films) {
      expect(film.querySelector("video")!.getAttribute("poster")).toMatch(/^\/video\/.+\.jpg$/);
    }
  });

  it("drops Chromium's own download control", () => {
    for (const film of films) {
      expect(film.querySelector("video")!.getAttribute("controlsList")).toBe("nodownload");
    }
  });

  it("keeps the native bar, so seek and volume are not lost", () => {
    for (const film of films) expect(film.querySelector("video")!.hasAttribute("controls")).toBe(true);
  });

  it("puts a real button over each, not a div pretending to be one", () => {
    for (const film of films) {
      const toggle = film.querySelector("[data-film-toggle]")!;
      expect(toggle.tagName).toBe("BUTTON");
      expect(toggle.getAttribute("type")).toBe("button");
    }
  });
});

describe("the toggle", () => {
  it("plays on one click and pauses on the next", async () => {
    const { video, toggle } = mount();
    expect(video.paused).toBe(true);
    toggle.click();
    await Promise.resolve();
    expect(video.paused).toBe(false);
    toggle.click();
    expect(video.paused).toBe(true);
  });

  it("follows the video's own events, so the native bar keeps it honest", async () => {
    const { video, toggle } = mount();
    await video.play();
    expect(toggle.dataset["playing"]).toBe("true");
    video.pause();
    expect(toggle.dataset["playing"]).toBe("false");
  });

  it("says what it will do next, for anyone listening rather than looking", async () => {
    const { video, toggle } = mount();
    expect(toggle.getAttribute("aria-label")).toMatch(/play/i);
    await video.play();
    expect(toggle.getAttribute("aria-label")).toMatch(/pause/i);
  });

  it("returns to Play when the film runs out", async () => {
    const { video, toggle } = mount();
    await video.play();
    (video as unknown as { finish: () => void }).finish();
    expect(toggle.getAttribute("aria-label")).toMatch(/play/i);
  });
});

describe("the written transcript", () => {
  const spoken = (narrationLines as { text: string }[]).map((line) => line.text);
  const transcript = [...home.querySelectorAll("#film details p")].map((p) => p.textContent ?? "").join(" ");

  it("says every word the narration says, in order", () => {
    // Rewriting a line in narrate.py without this would leave the page telling
    // deaf visitors something the film no longer says.
    const flat = transcript.replace(/\s+/g, " ");
    let at = 0;
    for (const line of spoken) {
      const found = flat.indexOf(line, at);
      expect(found, `"${line}" is missing from the transcript, or out of order`).toBeGreaterThan(-1);
      at = found + line.length;
    }
  });

  it("adds only what is on screen rather than spoken", () => {
    const extra = transcript.replace(/\s+/g, " ");
    for (const line of spoken) expect(extra).toContain(line);
    expect(extra).toContain("tomato.v-ai.org");
  });
});
