/// <reference types="vite/client" />
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import vercelJson from "../vercel.json?raw";
import { CONSENT_KEY, startConsent } from "./consent";

const GA = "G-TESTID0001";

/// Stands in for localStorage, including the case where the browser refuses it.
function storage(initial: string | null = null, throws = false) {
  let held = initial;
  const keys: string[] = [];
  return {
    keys,
    getItem: (key: string): string | null => {
      keys.push(key);
      if (throws) throw new Error("storage is blocked");
      return held;
    },
    setItem: (key: string, value: string): void => {
      keys.push(key);
      if (throws) throw new Error("storage is blocked");
      held = value;
    },
    get value(): string | null {
      return held;
    },
  };
}

const tags = (): HTMLScriptElement[] =>
  [...document.querySelectorAll("script")].filter((s) => (s.src ?? "").includes("googletagmanager"));

const bar = (): HTMLElement | null => document.querySelector("[data-consent-bar]");
const press = (choice: string): void => document.querySelector<HTMLButtonElement>(`[data-consent="${choice}"]`)?.click();

beforeEach(() => {
  document.body.innerHTML = "";
  document.head.querySelectorAll("script").forEach((s) => s.remove());
  delete (globalThis as { dataLayer?: unknown[] }).dataLayer;
});
afterEach(() => vi.restoreAllMocks());

describe("before a choice is made", () => {
  it("loads no tag and stores nothing", () => {
    const store = storage();
    startConsent({ measurementId: GA, store });
    expect(tags()).toHaveLength(0);
    expect(store.value).toBeNull();
  });

  it("asks, in words that name Google Analytics rather than saying nothing", () => {
    startConsent({ measurementId: GA, store: storage() });
    expect(bar()).not.toBeNull();
    expect(bar()!.textContent).toMatch(/Google Analytics/);
    expect(bar()!.textContent).toMatch(/cookie/i);
  });

  it("offers both answers at the same size, side by side", () => {
    startConsent({ measurementId: GA, store: storage() });
    const buttons = [...bar()!.querySelectorAll<HTMLButtonElement>("[data-consent]")];
    expect(buttons.map((b) => b.dataset["consent"])).toEqual(["denied", "granted"]);
    const [reject, accept] = buttons;
    expect(reject!.className.includes("cbtn")).toBe(true);
    expect(accept!.className.includes("cbtn")).toBe(true);
  });

  it("links the policy that explains it", () => {
    startConsent({ measurementId: GA, store: storage() });
    expect(bar()!.querySelector('a[href="/privacy/"]')).not.toBeNull();
  });

  it("sets Consent Mode to denied before anything else could run", () => {
    startConsent({ measurementId: GA, store: storage() });
    const pushed = (globalThis as { dataLayer?: unknown[][] }).dataLayer ?? [];
    const first = pushed[0] ?? [];
    expect(first[0]).toBe("consent");
    expect(first[1]).toBe("default");
    expect(first[2]).toMatchObject({ analytics_storage: "denied", ad_storage: "denied" });
  });
});

describe("Reject", () => {
  it("loads nothing, then or ever", () => {
    const store = storage();
    startConsent({ measurementId: GA, store });
    press("denied");
    expect(tags()).toHaveLength(0);
    expect(store.value).toBe("denied");
  });

  it("remembers the choice under one known key, so it can be cleared", () => {
    const store = storage();
    startConsent({ measurementId: GA, store });
    press("denied");
    expect(new Set(store.keys)).toEqual(new Set([CONSENT_KEY]));
  });

  it("takes the bar away and never asks again", () => {
    const store = storage();
    startConsent({ measurementId: GA, store });
    press("denied");
    expect(bar()).toBeNull();
    startConsent({ measurementId: GA, store });
    expect(bar()).toBeNull();
    expect(tags()).toHaveLength(0);
  });
});

describe("Accept", () => {
  it("records the choice, updates consent, and only then loads the tag", () => {
    const store = storage();
    startConsent({ measurementId: GA, store });
    press("granted");
    expect(store.value).toBe("granted");

    const pushed = (globalThis as { dataLayer?: unknown[][] }).dataLayer ?? [];
    const update = pushed.findIndex((row) => row[0] === "consent" && row[1] === "update");
    expect(update).toBeGreaterThan(-1);
    expect(pushed[update]![2]).toMatchObject({ analytics_storage: "granted" });

    const loaded = tags();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]!.src).toContain(GA);
    expect(loaded[0]!.async).toBe(true);
  });

  it("loads the tag once on a later visit, without asking again", () => {
    const store = storage("granted");
    startConsent({ measurementId: GA, store });
    expect(bar()).toBeNull();
    expect(tags()).toHaveLength(1);
  });

  it("does not load the tag twice if started twice", () => {
    const store = storage("granted");
    startConsent({ measurementId: GA, store });
    startConsent({ measurementId: GA, store });
    expect(tags()).toHaveLength(1);
  });
});

describe("when the site has no measurement id", () => {
  it("asks nothing and loads nothing, so a preview deploy stays quiet", () => {
    const store = storage();
    startConsent({ measurementId: "", store });
    expect(bar()).toBeNull();
    expect(tags()).toHaveLength(0);
  });
});

describe("when the browser refuses storage", () => {
  it("still renders, and still loads nothing without a choice", () => {
    expect(() => startConsent({ measurementId: GA, store: storage(null, true) })).not.toThrow();
    expect(tags()).toHaveLength(0);
  });
});

describe("the content security policy", () => {
  const csp = JSON.parse(vercelJson)
    .headers.flatMap((entry: { headers: { key: string; value: string }[] }) => entry.headers)
    .find((header: { key: string }) => header.key === "Content-Security-Policy").value;

  it("still trusts nobody by default, and still forbids native form posts", () => {
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("form-action 'none'");
  });

  it("adds no unsafe-inline anywhere", () => {
    expect(csp).not.toContain("unsafe-inline");
    expect(csp).not.toContain("unsafe-eval");
  });

  it("opens to the analytics hosts and nothing more", () => {
    expect(csp).toMatch(/script-src [^;]*https:\/\/www\.googletagmanager\.com/);
    expect(csp).toMatch(/connect-src [^;]*'self'/);
    expect(csp).toMatch(/connect-src [^;]*google-analytics\.com/);
    const hosts = [...csp.matchAll(/https:\/\/([^\s;]+)/g)].map((m: RegExpMatchArray) => m[1]);
    for (const host of hosts) expect(host).toMatch(/google-analytics\.com|googletagmanager\.com|analytics\.google\.com/);
  });
});
