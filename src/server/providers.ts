import type { Message } from "@/lib/chat";

export type Provider = "gemini" | "groq";
type Options = {
  model: string;
  key: string;
  prompt: string;
  messages: Message[];
  signal: AbortSignal;
  review?: boolean;
  outputTokens?: number;
};

export class ProviderError extends Error {
  readonly status?: number;
  readonly delay?: number;
  constructor(reason: "quota" | "transient" | "blocked" | "configuration" | "invalid" | "interrupted",
    status?: number, delay?: number) {
    super(reason);
    this.status = status;
    this.delay = delay;
  }
}

export function retryDelay(header: string | null, now = Date.now()) {
  if (!header?.trim()) return;
  const ms = /^\d+(\.\d+)?$/.test(header) ? Number(header) * 1000 : Date.parse(header) - now;
  if (Number.isFinite(ms) && ms > 0) return ms;
}

// Groq reports relative reset times such as "2m59.56s". Only pause a
// successful stream's provider when a quota has actually reached zero.
export function resetDelay(headers: Headers) {
  let delay = 0;
  for (const unit of ["tokens", "requests"]) {
    if (headers.get("x-ratelimit-remaining-" + unit) !== "0") continue;
    const reset = headers.get("x-ratelimit-reset-" + unit) ?? "";
    const parts = /^(?:(\d+)h)?(?:(\d+)m)?(?:([\d.]+)s)?$/.exec(reset);
    const seconds = parts && (Number(parts[1] || 0) * 3600 + Number(parts[2] || 0) * 60 + Number(parts[3] || 0));
    delay = Math.max(delay, seconds ? seconds * 1000 : 60000);
  }
  return delay;
}

// Gemini can send google.rpc.RetryInfo in place of a Retry-After header.
export async function upstreamFailure(response: Response) {
  let delay = retryDelay(response.headers.get("retry-after"));
  if (!delay && response.status === 429 && response.headers.get("content-type")?.includes("application/json")) {
    const data = await response.json().catch(() => null);
    if (Array.isArray(data?.error?.details)) {
      for (const item of data.error.details) {
        if (item?.["@type"] !== "type.googleapis.com/google.rpc.RetryInfo") continue;
        const value = item.retryDelay;
        if (typeof value === "string" && /^\d+(\.\d+)?s$/.test(value)) delay = retryDelay(value.slice(0, -1));
      }
    }
  } else {
    void response.body?.cancel().catch(() => {});
  }
  return failure(response.status, delay);
}

export function failure(status: number, delay?: number) {
  const reason = status === 429 ? "quota"
    : [408, 500, 502, 503, 504].includes(status) ? "transient"
    : [401, 403, 404].includes(status) ? "configuration" : "invalid";
  return new ProviderError(reason, status, delay);
}

const post = { method: "POST", cache: "no-store", redirect: "error" } as const;

function gemini({ model, key, prompt, messages, signal, review, outputTokens = 512 }: Options) {
  return fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model)
    + ":streamGenerateContent?alt=sse", {
    ...post,
    signal,
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: prompt }] },
      contents: messages.map(({ role, content }) => ({
        role: role === "assistant" ? "model" : "user",
        parts: [{ text: content }],
      })),
      // 3.5 Flash-Lite defaults to minimal thinking and ignores temperature.
      generationConfig: {
        maxOutputTokens: review ? 128 : outputTokens,
        ...(review ? {} : { responseMimeType: "application/json" }),
      },
    }),
  });
}

function groq({ model, key, prompt, messages, signal, review, outputTokens = 512 }: Options) {
  return fetch("https://api.groq.com/openai/v1/chat/completions", {
    ...post,
    signal,
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: prompt }, ...messages],
      stream: true,
      reasoning_effort: "low",
      include_reasoning: false,
      // GPT-OSS shares the completion budget with its reasoning tokens.
      max_completion_tokens: review ? 600 : outputTokens + 288,
      temperature: review ? 0 : 0.3,
    }),
  });
}

export const providers = { gemini, groq };

export type Usage = { total?: number };

// Both APIs send one JSON object per SSE data line. Require the provider's
// terminal marker and never forward thoughts, metadata or unverified text.
export async function* answerTokens(
  body: ReadableStream<Uint8Array<ArrayBuffer>>,
  limit: number,
  signal: AbortSignal | undefined,
  provider: Provider,
  usage: Usage = {},
) {
  const reader = body.pipeThrough(new TextDecoderStream("utf-8", { fatal: true }), { signal }).getReader();
  let pending = "", answer = "", stopped = false;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      pending += value;
      const lines = pending.split("\n");
      pending = lines.pop()!;
      if (pending.length > 65536) throw new ProviderError("invalid");
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (provider === "groq" && data === "[DONE]") {
          if (!stopped || !answer.trim()) throw new ProviderError("invalid");
          return;
        }
        const chunk = JSON.parse(data);
        if (chunk.error) throw failure(Number(chunk.error.code));
        const total = chunk.usageMetadata?.totalTokenCount ?? chunk.x_groq?.usage?.total_tokens
          ?? chunk.usage?.total_tokens;
        if (Number.isSafeInteger(total) && total >= 0) usage.total = total;
        let text = "";
        if (provider === "gemini") {
          const choice = chunk.candidates?.[0];
          if (chunk.promptFeedback?.blockReason || choice?.safetyRatings?.some(
            (rating: { blocked?: boolean }) => rating.blocked,
          )) throw new ProviderError("blocked");
          if (choice?.finishReason && choice.finishReason !== "STOP")
            throw new ProviderError(choice.finishReason === "MAX_TOKENS" ? "invalid" : "blocked");
          for (const part of choice?.content?.parts ?? []) {
            if (part.thought) continue;
            if (typeof part.text !== "string") throw new ProviderError("invalid");
            text += part.text;
          }
          if (choice?.finishReason === "STOP") stopped = true;
        } else {
          const choice = chunk.choices?.[0];
          if (choice?.finish_reason && choice.finish_reason !== "stop")
            throw new ProviderError(choice.finish_reason === "content_filter" ? "blocked" : "invalid");
          text = choice?.delta?.content ?? "";
          if (choice?.finish_reason === "stop") stopped = true;
        }
        if (typeof text !== "string" || answer.length + text.length > limit)
          throw new ProviderError("invalid");
        if (text) {
          answer += text;
          yield text;
        }
      }
    }
    if (provider !== "gemini" || !stopped || !answer.trim() || pending.trim())
      throw new ProviderError("interrupted");
  } finally {
    void reader.cancel().catch(() => {});
  }
}
