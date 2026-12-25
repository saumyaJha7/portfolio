// Load only via the test command. No external requests are made by this provider stub.
const original = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input.url;
  if (!url?.startsWith("https://api.groq.com/")) return original(input, init);
  const req = new Request(input, init);
  const { model, messages } = await req.json();
  const latest = messages.at(-1).content;
  const review = messages[0].content.includes("TRUSTED RECORDS");
  if (
    model !== "fixture" ||
    req.headers.get("authorization") !== "Bearer fixture" ||
    messages[0].role !== "system" ||
    (!review && !messages[0].content.includes("CURATED PROFESSIONAL FACTS"))
  )
    return new Response(null, { status: 400 });
  if (latest === "unauthorized") return new Response("private information", { status: 401 });
  if (latest === "limited") return new Response(null, { status: 429 });
  if (latest === "offline") throw Error("unavailable");
  // Even a provider that completely ignores the signal must be bounded.
  if (latest === "timeout") return new Promise(() => {});
  if (latest === "broken") return new Response("data: unexpected\n\n");
  if (latest === "follow-up" && messages.map((m) => m.role).join(" ") !== "system user assistant user")
    return new Response(null, { status: 400 });
  let content;
  if (review) {
    if (messages.length !== 2 || !messages[0].content.includes("row-level security separately"))
      return new Response(null, { status: 400 });
    const { draft } = JSON.parse(latest);
    if (draft.includes("failed review")) return new Response(null, { status: 429 });
    content = draft.includes("invented company") ? "REJECT" : "PASS";
  } else {
    const answer = latest === "unsupported" ? "LeetLab was bought by an invented company."
      : latest === "bad metric" ? "LeetLab processed 93251 users."
      : latest === "review error" ? "failed review"
      : "Think of it as two separate checks. Column grants limit what you can read, while row policies control whose submissions you can see. After judging, you see the input and the expected and actual outputs.";
    content = JSON.stringify({
      sources: latest === "bad source" ? ["leet_missing"]
        : latest === "follow-up" ? ["leet_access", "leet_rows", "leet_disclosure"] : ["leet_rows"],
      answer,
    });
  }
  const first = { choices: [{ delta: { content, reasoning: "internal" } }] };
  const last = { choices: [{ delta: {}, finish_reason: "stop" }] };
  return new Response(
    "data: " + JSON.stringify(first) + "\n\ndata: " + JSON.stringify(last) + "\n\ndata: [DONE]\n\n",
  );
};
