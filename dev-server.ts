/// A local stand in for the Vercel deploy, with its clean URLs and 404 fallback.
///
/// Run it with `npm run serve`.

import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";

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

  const found = await file(url.pathname);
  if (!found) {
    outgoing.writeHead(500).end("public/ is missing. Run npm run build first.");
    return;
  }
  outgoing.writeHead(found.status, { "content-type": found.type });
  outgoing.end(found.body);
}).listen(PORT, () => {
  console.log(`\n  Tomato site on http://localhost:${PORT}`);
});
