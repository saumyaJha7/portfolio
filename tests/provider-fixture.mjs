// Load only via the test command. No external requests are made by this provider stub.
const original = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input.url;
  if (!url?.startsWith("https://api.groq.com/")) return original(input, init);
  const req = new Request(input, init);
  const { model, messages } = await req.json();
  const latest = messages.at(-1).content;
  if (
    model !== "fixture" ||
    messages[0].role !== "system" ||
    !messages[0].content.includes("per-monitor")
  )
    return new Response(null, { status: 400 });
  if (latest === "unauthorized") return new Response("private information", { status: 401 });
  if (latest === "limited") return new Response(null, { status: 429 });
  if (latest === "offline") throw Error("unavailable");
  // Even a provider that completely ignores the signal must be bounded.
  if (latest === "timeout") return new Promise(() => {});
  if (latest === "broken") return new Response("data: unexpected\n\n");
  const first = {
    choices: [{ delta: { content: messages.map((m) => m.role).join(" "), reasoning: "internal" } }],
  };
  const last = { choices: [{ delta: {}, finish_reason: "stop" }] };
  return new Response(
    "data: " + JSON.stringify(first) + "\n\ndata: " + JSON.stringify(last) + "\n\ndata: [DONE]\n\n",
  );
};
