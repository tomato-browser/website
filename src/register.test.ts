/// <reference types="vite/client" />
import { beforeEach, describe, expect, it, vi } from "vitest";
import homeHtml from "../public/index.html?raw";
import vercelJson from "../vercel.json?raw";
import { startRegister } from "./register";

const parse = (html: string): Document => new DOMParser().parseFromString(html, "text/html");
const home = parse(homeHtml);

/// The hero block, rebuilt in a live document so the script can drive it.
function mount(): { root: HTMLElement; form: HTMLFormElement } {
  document.body.innerHTML = parse(homeHtml).querySelector("#register")!.outerHTML;
  const root = document.querySelector<HTMLElement>("#register")!;
  return { root, form: root.querySelector("form")! };
}

const type = (form: HTMLFormElement, email: string): void => {
  form.querySelector<HTMLInputElement>("[data-reg-email]")!.value = email;
};
const submit = async (form: HTMLFormElement): Promise<void> => {
  form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  await new Promise((resolve) => setTimeout(resolve, 0));
};
const answer = (status: number, message = "You are on the list.") =>
  vi.fn(async (_url: string, _init: RequestInit) => new Response(JSON.stringify({ ok: status < 400, message }), { status }));

beforeEach(() => {
  document.body.innerHTML = "";
});

describe("the hero markup", () => {
  const block = home.querySelector("#register");

  it("replaces the download block, keeping the anchor the dock points at", () => {
    expect(block).not.toBeNull();
    expect(home.querySelector("#download")).toBeNull();
  });

  it("asks for an address and nothing else", () => {
    const fields = [...block!.querySelectorAll("input")].filter((input) => input.type !== "hidden");
    const visible = fields.filter((input) => !input.closest(".trap"));
    expect(visible).toHaveLength(1);
    expect(visible[0]!.type).toBe("email");
    expect(visible[0]!.required).toBe(true);
    expect(visible[0]!.getAttribute("autocomplete")).toBe("email");
  });

  it("carries a labelled field, because a placeholder is not a label", () => {
    const input = block!.querySelector<HTMLInputElement>("[data-reg-email]")!;
    const label = block!.querySelector(`label[for="${input.id}"]`);
    expect(label ?? input.getAttribute("aria-label")).toBeTruthy();
  });

  it("hides a honeypot from people and from assistive technology", () => {
    const trap = block!.querySelector(".trap")!;
    expect(trap).not.toBeNull();
    expect(trap.getAttribute("aria-hidden")).toBe("true");
    expect(trap.querySelector("input")!.getAttribute("tabindex")).toBe("-1");
  });

  it("announces its own status politely", () => {
    const status = block!.querySelector("[data-reg-status]")!;
    expect(status.getAttribute("role")).toBe("status");
    expect(status.getAttribute("aria-live")).toBe("polite");
  });

  it("says it is for ages 13 and up, which is what COPPA turns on", () => {
    expect(block!.textContent).toMatch(/13 and up|13 or older/i);
  });

  it("gives someone with no JavaScript a way in", () => {
    const noscript = home.querySelector("noscript");
    expect(noscript).not.toBeNull();
    expect(noscript!.textContent).toContain("tomato@v-ai.org");
  });

  it("no longer loads the download script, and keeps the version line", () => {
    const scripts = [...home.querySelectorAll("script[src]")].map((s) => s.getAttribute("src"));
    expect(scripts.some((src) => src?.includes("download"))).toBe(false);
    expect(home.querySelector("[data-latest-version]")).not.toBeNull();
  });
});

describe("submitting", () => {
  it("catches a wrong address before any request leaves", async () => {
    const { root, form } = mount();
    const fetcher = answer(200);
    startRegister(root, fetcher as unknown as typeof fetch);
    type(form, "bad@");
    await submit(form);
    expect(fetcher).not.toHaveBeenCalled();
    expect(root.querySelector("[data-reg-email]")!.getAttribute("aria-invalid")).toBe("true");
  });

  it("trims and lowercases before sending", async () => {
    const { root, form } = mount();
    const fetcher = answer(200);
    startRegister(root, fetcher as unknown as typeof fetch);
    type(form, "  Person@Example.COM ");
    await submit(form);
    const body = JSON.parse(String(fetcher.mock.calls[0]![1]!.body));
    expect(body.email).toBe("person@example.com");
  });

  it("replaces the form with a confirmation that takes focus", async () => {
    const { root, form } = mount();
    startRegister(root, answer(200) as unknown as typeof fetch);
    type(form, "person@example.com");
    await submit(form);
    expect(root.querySelector("form")).toBeNull();
    const ok = root.querySelector("[data-reg-done]")!;
    expect(ok).not.toBeNull();
    expect(document.activeElement).toBe(ok);
    expect(ok.textContent).toContain("person@example.com");
  });

  it("writes what was typed as text, never as markup", async () => {
    const { root, form } = mount();
    startRegister(root, answer(200) as unknown as typeof fetch);
    type(form, '"><img src=x onerror=alert(1)>@example.com');
    await submit(form);
    // An address shaped like markup is refused outright, so nothing is injected.
    expect(root.querySelector("img")).toBeNull();
    expect(root.querySelector("form")).not.toBeNull();
  });

  it("keeps a valid address that looks odd out of the markup tree", async () => {
    const { root, form } = mount();
    startRegister(root, answer(200) as unknown as typeof fetch);
    type(form, "a+<b>@example.com");
    await submit(form);
    // One <b> is the wrapper this code builds; a second would mean the typed
    // text had been parsed as markup.
    expect(root.querySelectorAll("b")).toHaveLength(1);
    expect(root.querySelector("b")!.textContent).toBe("a+<b>@example.com");
  });

  it("keeps the typed address and explains itself when the server fails", async () => {
    const { root, form } = mount();
    startRegister(root, answer(502, "Something went wrong at our end.") as unknown as typeof fetch);
    type(form, "person@example.com");
    await submit(form);
    expect(root.querySelector("form")).not.toBeNull();
    expect(root.querySelector<HTMLInputElement>("[data-reg-email]")!.value).toBe("person@example.com");
    expect(root.querySelector("[data-reg-status]")!.textContent).toMatch(/tomato@v-ai\.org/);
  });

  it("survives the network dropping entirely", async () => {
    const { root, form } = mount();
    const fetcher = vi.fn(async () => {
      throw new Error("offline");
    });
    startRegister(root, fetcher as unknown as typeof fetch);
    type(form, "person@example.com");
    await submit(form);
    expect(root.querySelector("[data-reg-status]")!.textContent).toMatch(/tomato@v-ai\.org/);
  });

  it("cannot be submitted twice while the first is in flight", async () => {
    const { root, form } = mount();
    let release: (value: Response) => void = () => {};
    const fetcher = vi.fn(() => new Promise<Response>((resolve) => (release = resolve)));
    startRegister(root, fetcher as unknown as typeof fetch);
    type(form, "person@example.com");
    await submit(form);
    await submit(form);
    expect(fetcher).toHaveBeenCalledTimes(1);
    release(new Response('{"ok":true}', { status: 200 }));
  });
});

describe("the content security policy", () => {
  it("lets the page reach its own endpoint, and still trusts nobody else by default", () => {
    const csp = JSON.parse(vercelJson)
      .headers.flatMap((entry: { headers: { key: string; value: string }[] }) => entry.headers)
      .find((header: { key: string }) => header.key === "Content-Security-Policy").value;
    expect(csp).toContain("default-src 'none'");
    expect(csp).toMatch(/connect-src [^;]*'self'/);
  });
});
