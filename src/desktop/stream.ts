import { contextFor, type Message } from "@/lib/chat";

export class ServiceError extends Error {}

export async function streamAnswer(
  messages: Message[],
  signal: AbortSignal,
  show: (value: string) => void,
) {
  const response = await fetch("/api/ask-me", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: contextFor(messages) }),
    signal,
  });
  if (response.status === 429)
    throw new ServiceError("Too many questions. Please wait a minute or try a suggestion.");
  if (!response.ok || !response.body)
    throw new ServiceError("Live answers are unavailable right now. Suggested questions still work.");

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "",
    answer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += value;
      const lines = buffer.split("\n");
      buffer = lines.pop()!;
      for (const line of lines) {
        const data = JSON.parse(line);
        if (data.done && answer.trim()) return answer.trim();
        if (typeof data.text !== "string") throw Error();
        answer += data.text;
        show(answer);
      }
    }
    throw Error();
  } finally {
    await reader.cancel().catch(() => {});
  }
}
