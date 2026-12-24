import { describe, expect, it } from "vitest";
import { newest } from "./releases";
import type { Release } from "./release-manifest";

const build = (name: string) => ({ url: `https://example.test/${name}.dmg`, size: "100 MB", sha256: name });
const releases: readonly Release[] = [
  { version: "0.2.0", date: "2026-09-30", builds: { arm64: build("new-arm") } },
  { version: "0.1.0", date: "2026-09-29", builds: { arm64: build("old-arm"), x86_64: build("old-intel") } },
];

describe("newest", () => {
  it("takes the newest release that has the Mac kind", () => {
    expect(newest("arm64", releases)?.release.version).toBe("0.2.0");
  });

  it("falls back to an older release when the newest has no such build", () => {
    const pick = newest("x86_64", releases);
    expect(pick?.release.version).toBe("0.1.0");
    expect(pick?.build.sha256).toBe("old-intel");
  });

  it("is null when no release has the kind", () => {
    expect(newest("x86_64", [releases[0] as Release])).toBeNull();
  });
});
