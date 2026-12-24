/// A local stand in for the Vercel deploy, because no plain static server runs
/// `api/register.ts` and no static server answers /download with 404.html.
///
/// Run it with `npm run serve`. It copies the three behaviours of the deploy
/// that matter for testing: cleanUrls, the 404 fallback, and the function.
///
/// With SUPABASE_URL and SUPABASE_SERVICE_KEY set it writes for real. Without
/// them it runs the same handler against a fake database, so the form, the
/// honeypot, the duplicate path and the error wording can all be tried offline.

import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { type Env, register } from "./api/register.ts";

declare const process: { env: Record<string, string | undefined>; cwd(): string };

const PORT = Number(process.env["PORT"] ?? 8800);
const ROOT = resolve(process.cwd(), "public");

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

const live = Boolean(process.env["SUPABASE_URL"] && process.env["SUPABASE_SERVICE_KEY"]);
// The handler refuses to call out at all when either is blank, which is the
// right behaviour on the deploy. Offline it gets stand in values so the rest
// of its path, and the fake database below, still run.
const env: Env = live
  ? { SUPABASE_URL: process.env["SUPABASE_URL"]!, SUPABASE_SERVICE_KEY: process.env["SUPABASE_SERVICE_KEY"]! }
  : { SUPABASE_URL: "http://local.invalid", SUPABASE_SERVICE_KEY: "local-only" };

/// Stands in for PostgREST: accepts, and reports the second of an address the
/// way Postgres reports a unique violation.
const seen = new Set<string>();
const fakeDatabase: typeof fetch = async (_url, init) => {
  const body = JSON.parse(String((init as RequestInit).body)) as { email: string };
  console.log(`  [fake database] insert ${body.email}${seen.has(body.email) ? " (already there)" : ""}`);
  if (seen.has(body.email)) {
    return new Response(JSON.stringify({ code: "23505", message: "duplicate key value" }), { status: 409 });
  }
  seen.add(body.email);
  return new Response("", { status: 201 });
};

/// What Vercel's cleanUrls does, plus the 404 fallback.
async function file(pathname: string): Promise<{ body: Buffer; type: string; status: number } | null> {
  const candidates = pathname.endsWith("/")
    ? [join(pathname, "index.html")]
    : [pathname, `${pathname}.html`, join(pathname, "index.html")];
  for (const candidate of candidates) {
    const full = resolve(ROOT, `.${candidate}`);
    if (!full.startsWith(ROOT)) continue; // never serve outside public/
    try {
      return { body: await readFile(full), type: TYPES[extname(full)] ?? "application/octet-stream", status: 200 };
    } catch {
      continue;
    }
  }
  try {
    return { body: await readFile(join(ROOT, "404.html")), type: TYPES[".html"]!, status: 404 };
  } catch {
    return null;
  }
}

createServer(async (incoming, outgoing) => {
  const url = new URL(incoming.url ?? "/", `http://localhost:${PORT}`);

  if (url.pathname === "/api/register") {
    const chunks: Buffer[] = [];
    for await (const chunk of incoming) chunks.push(chunk as Buffer);
    const request = new Request(`http://localhost${url.pathname}`, {
      method: incoming.method ?? "GET",
      headers: { "content-type": "application/json" },
      ...(incoming.method === "POST" ? { body: Buffer.concat(chunks).toString() } : {}),
    });
    const answer = await register(request, env, live ? fetch : fakeDatabase);
    const text = await answer.text();
    console.log(`  POST /api/register -> ${answer.status} ${text}`);
    outgoing.writeHead(answer.status, { "content-type": "application/json" });
    outgoing.end(text);
    return;
  }

  const found = await file(url.pathname);
  if (!found) {
    outgoing.writeHead(500).end("public/ is missing. Run npm run build first.");
    return;
  }
  outgoing.writeHead(found.status, { "content-type": found.type });
  outgoing.end(found.body);
}).listen(PORT, () => {
  console.log(`\n  Tomato site on http://localhost:${PORT}`);
  console.log(`  register endpoint: ${live ? "live Supabase" : "fake database, nothing is written"}\n`);
});
