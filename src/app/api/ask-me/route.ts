import { bodyLimit, readMessages } from "@/lib/chat";
import { admit, ask, report } from "@/server/ai";
import { clientStream } from "@/server/grounding";

export const runtime = "nodejs";
export const maxDuration = 30;
const noStore = { "Cache-Control": "private, no-store, no-transform" };

function fail(status: number, retry?: number) {
  return Response.json(
    { error: "Request unavailable" },
    {
      status,
      headers: {
        ...noStore,
        ...(retry ? { "Retry-After": String(retry) } : {}),
      },
    },
  );
}

export async function POST(request: Request) {
  const h = request.headers;
  const origin = h.get("origin");
  // Next may rewrite request.url to an internal loopback URL. Check the public Host.
  if (origin && origin !== "https://" + h.get("host") && origin !== "http://" + h.get("host"))
    return fail(403);
  if (h.get("sec-fetch-site") === "cross-site") return fail(403);
  if (h.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return fail(415);
  if (Number(h.get("content-length")) > bodyLimit) return fail(413);

  const messages = await readMessages(request);
  if (messages === "too-large") return fail(413);
  if (!messages) return fail(400);

  const id = crypto.randomUUID();
  const ip = process.env.VERCEL ? h.get("x-vercel-forwarded-for")?.split(",")[0].trim() : null;
  const slot = admit(ip || "local");
  if ("retry" in slot) {
    report(id, slot.reason);
    return fail(429, slot.retry);
  }

  try {
    const answer = await ask(messages, request.signal, id);
    return new Response(clientStream(answer), {
      headers: {
        ...noStore,
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    report(id, request.signal.aborted ? "cancelled" : "unavailable");
    return fail(503);
  } finally {
    slot.release();
  }
}
