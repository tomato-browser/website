/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import deck from "../shared/docs/presentation/index.html?raw";

describe("the presentation deck", () => {
  it("deckMakesNoNetworkRequests: nothing in it points at another host or fetches at runtime", () => {
    expect(deck.match(/\b(?:src|href|srcset|poster|action|data)\s*=\s*["']?\s*(?:https?:)?\/\//gi) ?? []).toEqual([]);
    expect(deck.match(/url\(\s*["']?\s*(?:https?:)?\/\//gi) ?? []).toEqual([]);
    expect(deck).not.toMatch(/@import|<link\b|<iframe\b|fetch\(|XMLHttpRequest|WebSocket|sendBeacon/);
  });

  it("carries its font, logo and every diagram inside the one file", () => {
    expect(deck).toContain('url("data:font/woff2;base64,');
    expect(deck).toContain('src="data:image/png;base64,');
    expect(deck).not.toMatch(/GEIST_FONT|TOMATO_LOGO|<!-- diagram:/);
    for (const name of ["process-map", "agent-step-loop", "voice-pipeline", "data-stores", "release-pipeline"]) {
      expect(deck, name).toContain(`id="diagram-${name}"`);
    }
  });
});
