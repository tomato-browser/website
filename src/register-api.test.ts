/// <reference types="vite/client" />
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type Env, register } from "../api/register";

const ENV: Env = { SUPABASE_URL: "https://project.supabase.co", SUPABASE_SERVICE_KEY: "service-key-value" };

/// Stands in for PostgREST. Records what it was asked, answers what it is told.
function upstream(status: number, body = "") {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetcher = vi.fn(async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(body, { status });
  });
  return { calls, fetcher: fetcher as unknown as typeof fetch };
}

const post = (body: unknown, init: RequestInit = {}): Request =>
  new Request("https://tomato.v-ai.org/api/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
    ...init,
  });

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

describe("the method guard", () => {
  it("turns away anything that is not a POST", async () => {
    for (const method of ["GET", "PUT", "DELETE"]) {
      const { fetcher, calls } = upstream(201);
      const response = await register(new Request("https://x/api/register", { method }), ENV, fetcher);
      expect(response.status, method).toBe(405);
      expect(calls, method).toHaveLength(0);
    }
  });
});

describe("the body guard", () => {
  it("refuses a body too large to be an address", async () => {
    const { fetcher, calls } = upstream(201);
    const response = await register(post({ email: `${"a".repeat(2000)}@example.com` }), ENV, fetcher);
    expect(response.status).toBe(400);
    expect(calls).toHaveLength(0);
  });

  it("refuses a body that is not JSON, without throwing", async () => {
    const { fetcher } = upstream(201);
    const response = await register(post("not json at all"), ENV, fetcher);
    expect(response.status).toBe(400);
  });
});

describe("the address", () => {
  it("is trimmed and lowercased before it is stored", async () => {
    const { fetcher, calls } = upstream(201);
    await register(post({ email: "  Someone@Example.COM  " }), ENV, fetcher);
    expect(JSON.parse(String(calls[0]!.init.body))).toMatchObject({ email: "someone@example.com" });
  });

  it("is refused when it is not an address", async () => {
    for (const email of ["", "bad@", "@example.com", "no-at-sign", "two@@at.com", "spaces in@x.com", "a@b"]) {
      const { fetcher, calls } = upstream(201);
      const response = await register(post({ email }), ENV, fetcher);
      expect(response.status, email).toBe(400);
      expect(calls, email).toHaveLength(0);
    }
  });

  it("is refused past the length the column allows", async () => {
    const { fetcher } = upstream(201);
    const long = `${"a".repeat(250)}@example.com`;
    expect(long.length).toBeGreaterThan(254);
    expect((await register(post({ email: long }), ENV, fetcher)).status).toBe(400);
  });

  it("gives a message a person can act on, never a stack", async () => {
    const { fetcher } = upstream(201);
    const body = await (await register(post({ email: "bad@" }), ENV, fetcher)).json();
    expect(String(body.message).length).toBeGreaterThan(0);
    expect(String(body.message)).not.toMatch(/at \w+ \(|Error:|undefined/);
  });
});

describe("the honeypot", () => {
  it("answers as though it worked, and writes nothing", async () => {
    const { fetcher, calls } = upstream(201);
    const response = await register(post({ email: "bot@example.com", trap: "filled in" }), ENV, fetcher);
    expect(response.status).toBe(200);
    expect(calls).toHaveLength(0);
  });

  it("is indistinguishable from a real success, so a bot learns nothing", async () => {
    const { fetcher: a } = upstream(201);
    const { fetcher: b } = upstream(201);
    const trapped = await (await register(post({ email: "bot@example.com", trap: "x" }), ENV, a)).json();
    const real = await (await register(post({ email: "person@example.com" }), ENV, b)).json();
    expect(trapped).toEqual(real);
  });
});

describe("the write", () => {
  it("authenticates with the service key and asks for nothing back", async () => {
    const { fetcher, calls } = upstream(201);
    await register(post({ email: "person@example.com" }), ENV, fetcher);
    const { url, init } = calls[0]!;
    expect(url).toBe("https://project.supabase.co/rest/v1/beta_signup");
    const headers = new Headers(init.headers);
    expect(headers.get("apikey")).toBe(ENV.SUPABASE_SERVICE_KEY);
    expect(headers.get("authorization")).toBe(`Bearer ${ENV.SUPABASE_SERVICE_KEY}`);
    expect(headers.get("prefer")).toBe("return=minimal");
  });

  it("records where the address came from", async () => {
    const { fetcher, calls } = upstream(201);
    await register(post({ email: "person@example.com" }), ENV, fetcher);
    expect(JSON.parse(String(calls[0]!.init.body))).toMatchObject({ source: "website" });
  });
});

describe("an address already on the list", () => {
  it("is answered exactly as a new one is, so the list is not an oracle", async () => {
    const { fetcher: dup } = upstream(409, JSON.stringify({ code: "23505", message: "duplicate key" }));
    const { fetcher: fresh } = upstream(201);
    const first = await register(post({ email: "person@example.com" }), ENV, dup);
    const second = await register(post({ email: "other@example.com" }), ENV, fresh);
    expect(first.status).toBe(second.status);
    expect(await first.json()).toEqual(await second.json());
  });
});

describe("when the upstream fails", () => {
  it("answers 502 and leaks nothing the upstream said", async () => {
    const secret = "relation public.beta_signup does not exist; role=service";
    const { fetcher } = upstream(500, secret);
    const response = await register(post({ email: "person@example.com" }), ENV, fetcher);
    expect(response.status).toBe(502);
    const body = JSON.stringify(await response.json());
    expect(body).not.toContain(secret);
    expect(body).not.toContain("beta_signup");
    expect(body).toContain("tomato@v-ai.org");
  });

  it("answers 502 when the upstream cannot be reached at all", async () => {
    const fetcher = (async () => {
      throw new Error("ECONNREFUSED 10.0.0.1:443");
    }) as unknown as typeof fetch;
    const response = await register(post({ email: "person@example.com" }), ENV, fetcher);
    expect(response.status).toBe(502);
    expect(JSON.stringify(await response.json())).not.toContain("ECONNREFUSED");
  });

  it("says so plainly when the server is not configured, and writes nothing", async () => {
    const { fetcher, calls } = upstream(201);
    const response = await register(post({ email: "person@example.com" }), { SUPABASE_URL: "", SUPABASE_SERVICE_KEY: "" }, fetcher);
    expect(response.status).toBe(500);
    expect(calls).toHaveLength(0);
  });
});

describe("the service key", () => {
  it("never appears in any response body, on any path", async () => {
    const cases: [string, typeof fetch][] = [
      ["ok", upstream(201).fetcher],
      ["duplicate", upstream(409, '{"code":"23505"}').fetcher],
      ["upstream error", upstream(500, "boom").fetcher],
    ];
    for (const [name, fetcher] of cases) {
      const response = await register(post({ email: "person@example.com" }), ENV, fetcher);
      expect(JSON.stringify(await response.json()), name).not.toContain(ENV.SUPABASE_SERVICE_KEY);
    }
  });
});
