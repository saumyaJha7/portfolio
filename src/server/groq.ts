type Options = {
  model: string;
  key: string;
  prompt: string;
  messages: { role: string; content: string }[];
  signal: AbortSignal;
  review?: boolean;
};

export function completion({ model, key, prompt, messages, signal, review = false }: Options) {
  return fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    signal,
    cache: "no-store",
    redirect: "error",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: prompt }, ...messages],
      stream: true,
      reasoning_effort: "low",
      include_reasoning: false,
      max_completion_tokens: review ? 600 : 800,
      temperature: review ? 0 : 0.25,
    }),
  });
}

// Groq sends single-line SSE data records. Never forward raw provider events.
export async function* answerTokens(
  body: ReadableStream<Uint8Array<ArrayBuffer>>,
  limit: number,
  signal?: AbortSignal,
) {
  const reader = body.pipeThrough(new TextDecoderStream(), { signal }).getReader();
  let pending = "",
    answer = "",
    stopped = false;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      pending += value;
      const lines = pending.split("\n");
      pending = lines.pop()!;
      if (pending.length > 65536) throw Error();
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data === "[DONE]") {
          if (!stopped || !answer.trim()) throw Error();
          return;
        }
        const chunk = JSON.parse(data);
        if (chunk.error) throw Error();
        const choice = chunk.choices?.[0];
        const token = choice?.delta?.content;
        if (token != null && token !== "") {
          if (typeof token !== "string" || answer.length + token.length > limit) throw Error();
          answer += token;
          yield token;
        }
        if (choice?.finish_reason) {
          if (choice.finish_reason !== "stop") throw Error();
          stopped = true;
        }
      }
    }
    throw Error("Incomplete stream");
  } finally {
    await reader.cancel().catch(() => {});
  }
}

export function clientStream(
  tokens: AsyncGenerator<string, void>,
  controller: AbortController,
  cleanup?: () => void,
  reportFailure?: () => void,
) {
  let cancelled = false;
  const encoder = new TextEncoder();
  const line = (data: object) => encoder.encode(JSON.stringify(data) + "\n");
  return new ReadableStream({
    async pull(output) {
      try {
        const { done, value } = await tokens.next();
        if (cancelled) return;
        if (!done) output.enqueue(line({ text: value }));
        else {
          cleanup?.();
          output.enqueue(line({ done: true }));
          output.close();
        }
      } catch {
        cleanup?.();
        if (!cancelled) {
          reportFailure?.();
          output.enqueue(line({ error: true }));
          output.close();
        }
      }
    },
    async cancel() {
      cancelled = true;
      cleanup?.();
      controller.abort();
      await tokens.return(undefined);
    },
  });
}
