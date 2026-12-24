/// The cookie bar and Google Analytics behind it.
///
/// Nothing is stored and no tag is loaded until someone chooses. That is what
/// makes the bar lawful rather than decorative: Consent Mode starts denied, and
/// the tag is injected only after Accept. Reject is remembered and loads
/// nothing, then or on any later visit.
///
/// The bar is built in script rather than written into every page, so a visitor
/// with no JavaScript never sees a dead banner, and the page never shifts
/// before the stored choice has been read.

export const CONSENT_KEY = "tomato-consent";

type Choice = "granted" | "denied";

/// Only the two calls this file makes, so no Node or gtag types are needed.
type Store = { getItem(key: string): string | null; setItem(key: string, value: string): void };

export type ConsentOptions = { measurementId: string; store?: Store };

const COPY =
  "This site uses Google Analytics to count visits. It sets cookies in your browser. " +
  "We never sell your data and share nothing else.";

/// A blocked or full store must never stop the page rendering.
function read(store: Store): string | null {
  try {
    return store.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}

function write(store: Store, choice: Choice): void {
  try {
    store.setItem(CONSENT_KEY, choice);
  } catch {
    // A private window still gets the right behaviour for this visit.
  }
}

function push(...row: unknown[]): void {
  const host = globalThis as { dataLayer?: unknown[] };
  host.dataLayer = host.dataLayer ?? [];
  host.dataLayer.push(row);
}

function loadTag(measurementId: string): void {
  const already = [...document.querySelectorAll("script")].some((script) =>
    (script.src ?? "").includes("googletagmanager"),
  );
  if (already) return;
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.append(tag);
  push("js", new Date());
  push("config", measurementId);
}

function button(choice: Choice, label: string, kind: string): HTMLButtonElement {
  const control = document.createElement("button");
  control.type = "button";
  control.className = `cbtn ${kind}`;
  control.dataset["consent"] = choice;
  control.textContent = label;
  return control;
}

function render(onChoice: (choice: Choice) => void): HTMLElement {
  const bar = document.createElement("div");
  bar.className = "cbar";
  bar.setAttribute("data-consent-bar", "");
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", "Cookies");

  const inner = document.createElement("div");
  inner.className = "cbar-in";

  const words = document.createElement("p");
  words.className = "cbar-txt";
  const policy = document.createElement("a");
  policy.className = "hit text-heading underline underline-offset-4";
  policy.href = "/privacy/";
  policy.textContent = "See our Privacy Policy";
  words.append(`${COPY} `, policy, ".");

  const answers = document.createElement("div");
  answers.className = "cbar-acts";
  // Reject first and the same size as Accept: a Reject that is harder to find
  // than Accept is the pattern regulators object to.
  const reject = button("denied", "Reject", "cbtn-no");
  const accept = button("granted", "Accept all", "cbtn-yes");
  answers.append(reject, accept);

  for (const control of [reject, accept]) {
    control.addEventListener("click", () => {
      bar.remove();
      onChoice(control.dataset["consent"] as Choice);
    });
  }

  inner.append(words, answers);
  bar.append(inner);
  return bar;
}

export function startConsent({ measurementId, store = localStorage }: ConsentOptions): void {
  // A preview deploy with no id asks nothing and loads nothing.
  if (!measurementId) return;

  // Denied before anything else, so a tag that somehow loads early is bound by it.
  push("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  });

  const stored = read(store);
  if (stored === "granted") {
    push("consent", "update", { analytics_storage: "granted" });
    loadTag(measurementId);
    return;
  }
  if (stored === "denied") return;

  document.body.append(
    render((choice) => {
      write(store, choice);
      if (choice !== "granted") return;
      push("consent", "update", { analytics_storage: "granted" });
      loadTag(measurementId);
    }),
  );
}
