import { answerLimit, bodyLimit, readMessages } from "@/lib/chat";
import { selectKnowledge } from "@/server/knowledge";
import { groundedAnswer } from "@/server/grounding";
import { answerTokens, clientStream, completion } from "@/server/groq";
import { createLimiter } from "@/server/limit";

export const runtime = "nodejs";
export const maxDuration = 30;
const limit = createLimiter();
const noStore = { "Cache-Control": "private, no-store, no-transform" };

// Dashboard fields can retain the literal quotes used in a .env file.
function setting(value: string | undefined) {
  const raw = value?.trim() ?? "";
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    return raw.slice(1, -1).trim();
  }
  return raw;
}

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

  const key = setting(process.env.GROQ_API_KEY);
  const model = setting(process.env.GROQ_MODEL);
  if (!key || !model) {
    console.error("[ask-me] configuration missing");
    return fail(503);
  }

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
  let stage = "knowledge";
  let status: number | undefined;
  // Provider errors and exception messages can include sensitive data.
  const reportFailure = () => {
    if (request.signal.aborted) return;
    if (status) console.error("[ask-me]", stage, "failed, upstream status", status);
    else console.error("[ask-me]", stage, controller.signal.aborted ? "timeout" : "failed");
  };
  try {
    const { prompt, catalog } = selectKnowledge(messages);
    stage = "draft";
    const upstream = await Promise.race([
      completion({ key, model, messages, prompt, signal }),
      aborted,
    ]);
    if (!upstream.ok || !upstream.body) {
      status = upstream.status;
      reportFailure();
      cleanup();
      void upstream.body?.cancel().catch(() => {});
      return upstream.status === 429 ? fail(429, 60) : fail(502);
    }
    const draft = answerTokens(upstream.body, answerLimit * 2, signal);
    const reply = groundedAnswer(draft, catalog, answerLimit, async (reviewPrompt, answer) => {
      signal.throwIfAborted();
      stage = "review";
      const check = await Promise.race([
        completion({
          key, model, signal,
          review: true,
          prompt: reviewPrompt,
          messages: [{ role: "user", content: JSON.stringify({ draft: answer }) }],
        }),
        aborted,
      ]);
      if (!check.ok || !check.body) {
        status = check.status;
        void check.body?.cancel().catch(() => {});
        throw Error("Review unavailable");
      }
      let verdict = "";
      for await (const token of answerTokens(check.body, 64, signal)) verdict += token;
      return verdict;
    });
    return new Response(clientStream(reply, controller, cleanup, reportFailure), {
      headers: {
        ...noStore,
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    cleanup();
    reportFailure();
    return fail(signal.reason?.name === "TimeoutError" ? 504 : 502);
  }
}
