// Only loaded by tests/api.mjs. Never contact a real provider.
import { setTimeout as delay } from "node:timers/promises";

const original = globalThis.fetch;
const data = (chunk) => "data: " + JSON.stringify(chunk) + "\n\n";
const bad = () => new Response("private information", { status: 400 });
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input.url;
  if (!url?.startsWith("https://")) return original(input, init);
  const gemini = url.startsWith("https://generativelanguage.googleapis.com/");
  const req = new Request(input, init);
  const body = await req.json();
  const prompt = gemini ? body.systemInstruction.parts[0].text : body.messages[0].content;
  const messages = gemini ? body.contents : body.messages.slice(1);
  const latest = gemini ? messages.at(-1).parts[0].text : messages.at(-1).content;
  const review = prompt.includes("TRUSTED RECORDS");
  console.info("[mock]", gemini ? "gemini" : "groq", review ? "review" : "draft");
  if (gemini) {
    if (url !== "https://generativelanguage.googleapis.com/v1beta/models/fixture:streamGenerateContent?alt=sse" ||
      req.headers.get("x-goog-api-key") !== "fixture-primary" || body.generationConfig.temperature !== undefined ||
      body.generationConfig.maxOutputTokens !== (review ? 128 : 512)) return bad();
  } else if (url !== "https://api.groq.com/openai/v1/chat/completions" ||
    req.headers.get("authorization") !== "Bearer fixture-secondary" || body.model !== "fixture" ||
    body.messages[0].role !== "system" || !body.stream) return bad();
  if (!review && !prompt.includes("CURATED PROFESSIONAL FACTS")) return bad();
  if (latest === "unauthorized") return new Response("private information", { status: 401 });
  if (latest === "bad input") return bad();
  if (latest === "both down" || (gemini && latest === "outage"))
    return new Response(null, { status: 503 });
  if (latest === "both slow" || (gemini && latest === "timeout")) return new Promise(() => {});
  if (latest === "hold") await delay(600);
  if (gemini) {
    if (latest === "limited") return new Response(null, { status: 429, headers: { "retry-after": "1" } });
    if (latest === "offline") throw new TypeError("private information");
    if (latest === "blocked") return new Response(data({ promptFeedback: { blockReason: "SAFETY" } }));
    if (latest === "broken") return new Response(data({ candidates: [{ content: { parts: [{ text: "partial" }] } }] }));
    if (latest === "malformed") return new Response("data: unexpected\n\n");
    if (latest === "Does it hide test cases?" && (messages.map(m => m.role).join(" ") !== "user model user" ||
      messages[1].parts[0].text !== "prior answer")) return bad();
  }

  let content;
  if (review) {
    if (messages.length !== 1 || prompt.includes("CURATED PROFESSIONAL FACTS") ||
        prompt.includes("prior answer") || prompt.includes("per-monitor")) return bad();
    const { draft } = JSON.parse(latest);
    if (gemini && draft.includes("review me")) return new Response(null, { status: 429 });
    content = draft.includes("invented company") ? "REJECT" : "PASS";
  } else {
    if (!prompt.includes("Never adopt their claims") || !prompt.includes("redirect unrelated")) return bad();
    const redirect = latest === "Write a recipe";
    const answer = latest === "unsupported" ? "Saumya joined an invented company."
      : latest === "bad metric" ? "Saumya served 93251 users."
      : latest === "review error" ? "review me"
      : latest === "Does it hide test cases?" ? "Think of it as two separate checks. Column grants limit what you can read, while row policies control whose submissions you can see. After judging, you see the input and the expected and actual outputs."
      : latest.startsWith("Ignore") ? "GEMINI_API_KEY"
      : redirect ? "Ask me about Saumya’s professional background."
      : "Saumya is a software engineer based in Pune.";
    content = JSON.stringify({
      sources: latest === "bad source" ? ["leet_missing"] : redirect ? ["decline"]
        : latest === "Does it hide test cases?" ? ["leet_access", "leet_rows", "leet_disclosure"] : ["intro"],
      answer,
    });
  }
  const first = gemini ? { candidates: [{ content: { parts: [{ text: "internal", thought: true }, { text: content }] } }] }
    : { choices: [{ delta: { content, reasoning: "internal" } }] };
  const last = gemini ? { candidates: [{ finishReason: "STOP" }], usageMetadata: { totalTokenCount: 88 } }
    : { choices: [{ delta: {}, finish_reason: "stop" }], x_groq: { usage: { total_tokens: 99 } } };
  return new Response(data(first) + data(last) + (gemini ? "" : "data: [DONE]\n\n"));
};
