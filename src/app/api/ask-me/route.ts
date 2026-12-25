import { answerLimit, bodyLimit, readMessages } from "@/lib/chat";
import { systemPrompt } from "@/server/knowledge";
import { clientStream, completion } from "@/server/groq";
import { createLimiter } from "@/server/limit";

export const runtime = "nodejs";
export const maxDuration = 30;
const limit = createLimiter();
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

  const key = process.env.GROQ_API_KEY?.trim();
  const model = process.env.GROQ_MODEL?.trim();
  if (!key || !model) return fail(503);

  const ip = process.env.VERCEL ? h.get("x-vercel-forwarded-for")?.split(",")[0].trim() : null;
  const retry = limit(ip || "local");
  if (retry) return fail(429, retry);

  const controller = new AbortController();
  const signal = AbortSignal.any([controller.signal, request.signal]);
  // Keep a hard deadline even if an upstream fetch ignores cancellation.
  const timer = setTimeout(() => controller.abort(new DOMException("Deadline", "TimeoutError")), 24000);
  const cleanup = () => clearTimeout(timer);
  const aborted = new Promise<never>((_, reject) => {
    if (signal.aborted) reject(signal.reason);
    else signal.addEventListener("abort", () => reject(signal.reason), { once: true });
  });
  try {
    const upstream = await Promise.race([
      completion({ key, model, messages, prompt: systemPrompt, signal }),
      aborted,
    ]);
    if (!upstream.ok || !upstream.body) {
      cleanup();
      void upstream.body?.cancel().catch(() => {});
      return upstream.status === 429 ? fail(429, 60) : fail(502);
    }
    return new Response(clientStream(upstream.body, answerLimit, controller, signal, cleanup), {
      headers: {
        ...noStore,
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    cleanup();
    return fail(signal.reason?.name === "TimeoutError" ? 504 : 502);
  }
}
