/// The beta waitlist endpoint. The browser posts here, same origin, and this
/// writes to Supabase with the service role key, which never leaves the server.
///
/// A Vercel Node runtime function: a named method export taking a Web Request
/// and returning a Response, so nothing here needs @vercel/node.
///
/// ponytail: the only spam defence is the honeypot plus the table's unique and
/// format constraints. Vercel has no free persistent store for an IP rate
/// limit, and hashing visitor addresses would put personal data in the one
/// table whose value is holding almost none. If this is ever reached in anger,
/// the upgrade is a signed token issued by a GET before the POST.

export type Env = { SUPABASE_URL: string; SUPABASE_SERVICE_KEY: string };

/// The same pattern the column checks, so the two cannot disagree.
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const MAX_EMAIL = 254;
const MAX_BODY = 1024;
const SUPPORT = "tomato@v-ai.org";

/// Every refusal and every success says only this much.
const reply = (status: number, message: string): Response =>
  new Response(JSON.stringify({ ok: status < 400, message }), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

/// One wording for a real write, a duplicate and a honeypot alike, so the
/// endpoint never reveals who is already on the list.
const accepted = (): Response => reply(200, "You are on the list.");

export async function register(request: Request, env: Env, fetcher: typeof fetch = fetch): Promise<Response> {
  if (request.method !== "POST") return reply(405, "Send this as a POST.");

  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(400, "That request was too large.");

  let body: { email?: unknown; trap?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return reply(400, "We could not read that. Please try again.");
  }

  // A person never sees this field, so anything in it came from a script.
  if (typeof body.trap === "string" && body.trap.trim() !== "") return accepted();

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > MAX_EMAIL || !EMAIL.test(email)) {
    return reply(400, "That does not look like an email address.");
  }

  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) {
    console.error("register: the server is missing SUPABASE_URL or SUPABASE_SERVICE_KEY");
    return reply(500, `We cannot take registrations right now. Please write to ${SUPPORT}.`);
  }

  let response: Response;
  try {
    response = await fetcher(`${env.SUPABASE_URL}/rest/v1/beta_signup`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        apikey: env.SUPABASE_SERVICE_KEY,
        authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`,
        prefer: "return=minimal",
      },
      body: JSON.stringify({ email, source: "website" }),
    });
  } catch {
    // The reason stays in the server's own logs, never in the answer.
    console.error("register: could not reach the database");
    return reply(502, `Something went wrong at our end. Please try again, or write to ${SUPPORT}.`);
  }

  if (response.ok) return accepted();

  const detail = await response.text().catch(() => "");
  // Already on the list reads exactly as a new registration does.
  if (response.status === 409 || detail.includes("23505")) return accepted();

  console.error(`register: the database answered ${response.status}`);
  return reply(502, `Something went wrong at our end. Please try again, or write to ${SUPPORT}.`);
}

/// The project has no Node types, and this is the only Node API the site uses.
declare const process: { env: Record<string, string | undefined> };

/// What Vercel routes a POST to. The function above takes its environment as an
/// argument instead of reading it, so the tests can drive every path.
export function POST(request: Request): Promise<Response> {
  return register(request, {
    SUPABASE_URL: process.env["SUPABASE_URL"] ?? "",
    SUPABASE_SERVICE_KEY: process.env["SUPABASE_SERVICE_KEY"] ?? "",
  });
}
