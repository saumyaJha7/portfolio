import "server-only";
import { answerLimit, type Message } from "@/lib/chat";
import { groundedAnswer } from "./grounding";
import { selectKnowledge } from "./knowledge";
import { createClientGate, createProviderGate } from "./limit";
import {
  answerTokens, ProviderError, providers, resetDelay, upstreamFailure, type Provider, type Usage,
} from "./providers";

// Dashboard fields may retain the quotes used in a local .env file.
function setting(value?: string) {
  return value?.trim().replace(/^(["'])(.*)\1$/, "$2").trim() ?? "";
}

function positive(value: string | undefined, fallback: number, maximum = 1000) {
  const n = Number(setting(value));
  return Number.isInteger(n) && n > 0 && n <= maximum ? n : fallback;
}

export const admit = createClientGate(
  positive(process.env.ASK_IP_RPM, 5),
  positive(process.env.ASK_IP_CONCURRENCY, 1),
);

const gates = {
  gemini: createProviderGate(positive(process.env.GEMINI_RPM, 12)),
  groq: createProviderGate(positive(process.env.GROQ_RPM, 10)),
};
const outputTokens = positive(process.env.ASK_OUTPUT_TOKENS, 512, 1024);

function credentials(provider: Provider) {
  const key = setting(provider === "gemini" ? process.env.GEMINI_API_KEY : process.env.GROQ_API_KEY);
  const model = setting(provider === "gemini" ? process.env.GEMINI_MODEL : process.env.GROQ_MODEL);
  if (key && !/\s/.test(key) && /^[\w.-]+(?:\/[\w.-]+)?$/.test(model)) return { key, model };
}

export function report(id: string, status: string, fields: Record<string, string | number | undefined> = {}) {
  console.info("[ask-me]", JSON.stringify({ id, status, ...fields }));
}

// Race the entire fetch and body read, even if a transport ignores abort.
async function bounded<T>(signal: AbortSignal, work: () => Promise<T>) {
  signal.throwIfAborted();
  let stop: () => void;
  const aborted = new Promise<never>((_, reject) => {
    stop = () => reject(signal.reason);
    signal.addEventListener("abort", stop, { once: true });
  });
  try {
    return await Promise.race([work(), aborted]);
  } finally {
    signal.removeEventListener("abort", stop!);
  }
}

type Call = { prompt: string; messages: Message[]; review: boolean };

async function readCompletion(provider: Provider, config: { key: string; model: string },
  call: Call, signal: AbortSignal, usage: Usage) {
  const response = await providers[provider]({ ...config, ...call, outputTokens, signal });
  if (!response.ok) throw await upstreamFailure(response);
  const reset = resetDelay(response.headers);
  if (reset) gates[provider].pause(reset);
  if (!response.body) throw new ProviderError("interrupted");
  const limit = call.review ? 64 : answerLimit * 2;
  let raw = "";
  for await (const token of answerTokens(response.body, limit, signal, provider, usage)) raw += token;
  return raw;
}

const redirect = "I can help with Saumya’s work, skills and background. Try asking about a project.";

// The fallback is sticky for this request. If only the review fails, repeat
// just that check against the same cited records, never the entire conversation.
export async function ask(messages: Message[], request: AbortSignal, id: string) {
  // Avoid forwarding recognizable credentials, including in forged history.
  const sensitive = /(?:AIza|gsk_)[\w-]{20,}|\bBearer\s+[\w.-]{16,}|(?:GEMINI|GROQ)_API_KEY\s*=/i;
  if (sensitive.test(messages.at(-1)!.content)) return redirect;
  const safe = messages.map((turn) => sensitive.test(turn.content) ? { ...turn, content: "[removed]" } : turn);
  const { prompt, catalog, context } = selectKnowledge(safe);
  const deadline = AbortSignal.timeout(24000);
  const primary = AbortSignal.timeout(14000);
  let fallback: string | undefined;
  async function run(call: Call) {
    for (const provider of ["gemini", "groq"] as const) {
      if (fallback && provider === "gemini") continue;
      request.throwIfAborted();
      deadline.throwIfAborted();
      const config = credentials(provider);
      const stage = call.review ? "review" : "draft";
      const start = Date.now();
      const usage: Usage = {};
      const log = (status: string, http?: number) => report(id, status, {
        provider, stage, fallback, http, latencyMs: Date.now() - start, tokens: usage.total,
        model: config && ["gemini-3.5-flash-lite", "openai/gpt-oss-120b"].includes(config.model)
          ? config.model : undefined,
      });
      if (!config) {
        log("missing_config");
        fallback = "missing_config";
        continue;
      }
      const skip = gates[provider].enter();
      if (skip) {
        log(skip);
        fallback = skip;
        continue;
      }
      const signal = AbortSignal.any(provider === "gemini" ? [request, primary] : [request, deadline]);
      try {
        const raw = await bounded(signal, () => readCompletion(provider, config, call, signal, usage));
        log("ok");
        return raw;
      } catch (error) {
        if (request.aborted) throw error;
        const issue = error instanceof ProviderError ? error : undefined;
        const reason = signal.aborted ? "timeout" : issue?.message
          ?? (error instanceof SyntaxError ? "invalid" : "network");
        log(reason, issue?.status);
        if (reason === "blocked" || reason === "invalid" || reason === "configuration") throw error;
        gates[provider].pause(issue?.delay ?? (reason === "quota" ? 60000 : 5000));
        fallback = reason;
      }
    }
    throw new ProviderError("transient");
  }

  try {
    const raw = await run({ prompt, messages: context, review: false });
    return await groundedAnswer(raw, catalog, answerLimit, (prompt, draft) =>
      run({ prompt, messages: [{ role: "user", content: JSON.stringify({ draft }) }], review: true }),
    );
  } catch (error) {
    if (error instanceof ProviderError && error.message === "blocked") return redirect;
    throw error;
  }
}
