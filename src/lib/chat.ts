export type Message = { role: "user" | "assistant"; content: string };

export const questionLimit = 600;
export const answerLimit = 3200;
export const bodyLimit = 24000;
export const contextLimit = 11;
export const sessionLimit = 40;

export function contextFor(messages: Message[]) {
  const turns = messages.slice(-contextLimit);
  const encoder = new TextEncoder();
  while (turns.length > 1 && encoder.encode(JSON.stringify({ messages: turns })).length > bodyLimit) {
    turns.splice(0, 2);
  }
  return turns;
}

export function validMessages(value: unknown): Message[] | null {
  if (!value || typeof value !== "object" || !("messages" in value) || Object.keys(value).length !== 1)
    return null;
  const list = value.messages;
  if (!Array.isArray(list) || list.length % 2 !== 1 || list.length > contextLimit) return null;
  const result: Message[] = [];
  for (const item of list) {
    const role = result.length % 2 === 0 ? "user" : "assistant";
    const limit = role === "user" ? questionLimit : answerLimit;
    if (
      !item ||
      typeof item !== "object" ||
      Object.keys(item).length !== 2 ||
      item.role !== role ||
      typeof item.content !== "string" ||
      !item.content.trim() ||
      item.content.length > limit
    )
      return null;
    result.push({ role, content: item.content.trim() });
  }
  return result;
}

export async function readMessages(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  let bytes = 0;
  let raw = "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > bodyLimit) {
        await reader.cancel();
        return "too-large";
      }
      raw += decoder.decode(value, { stream: true });
    }
    return validMessages(JSON.parse(raw + decoder.decode()));
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}
