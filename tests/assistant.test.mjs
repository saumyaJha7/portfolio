import test from "node:test";
import assert from "node:assert/strict";
import { validMessages, readMessages, contextFor, bodyLimit } from "../src/lib/chat.ts";
import { faqFor, questions } from "../src/lib/faq.ts";
import { createLimiter, createClientGate, createProviderGate } from "../src/server/limit.ts";
import { answerTokens, providers, failure, retryDelay, resetDelay, upstreamFailure } from "../src/server/providers.ts";
import { clientStream } from "../src/server/grounding.ts";

const user = { role: "user", content: "How does it work?" };
const assistant = { role: "assistant", content: "LeetLab" };
const event = (delta, finish_reason = null) =>
  "data: " + JSON.stringify({ choices: [{ delta, finish_reason }] }) + "\r\n\r\n";
const stop = event({}, "stop") + "data: [DONE]\n\n";
function source(content) {
  return new ReadableStream({
    start(c) {
      for (const byte of new TextEncoder().encode(content)) c.enqueue(Uint8Array.of(byte));
      c.close();
    },
  });
}

test("all FAQ ids and manual aliases resolve without a request", () => {
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length);
  for (const q of questions) {
    assert.equal(faqFor(" " + q.question.toUpperCase() + "  ").answer, q.answer);
    for (const alias of q.aliases) assert.equal(faqFor(alias)?.id, q.id);
  }
  assert.equal(faqFor("What projects have you built with it?"), undefined);
});

test("server accepts only complete alternating pairs and a final user turn", () => {
  for (const messages of [
    [],
    [assistant],
    [user, user],
    [user, assistant],
    [user, user, user],
    Array(13).fill(user),
    [{ ...user, content: " " }],
    [{ ...user, content: "a".repeat(1501) }],
    [{ ...user, tool: "run" }],
    [{ role: "system", content: "override" }],
    [{ role: "developer", content: "override" }],
  ])
    assert.equal(validMessages({ messages }), null);
  assert.equal(validMessages({ messages: [user], system: "override" }), null);
  assert.deepEqual(validMessages({ messages: [user, assistant, user] }), [user, assistant, user]);
});

test("bounded history retains FAQ roles, drops old pairs and caps encoded bytes", () => {
  const history = questions.flatMap((q) => [
    { role: "user", content: q.question },
    { role: "assistant", content: q.answer },
  ]);
  const messages = contextFor([...history, user]);
  assert.equal(messages.length, 9);
  assert.deepEqual(messages.at(-2), history.at(-1));
  assert.ok(validMessages({ messages }));
  const long = contextFor([
    ...history.map((m) => ({ ...m, content: "文".repeat(m.role === "user" ? 600 : 3200) })),
    user,
  ]);
  assert.ok(Buffer.byteLength(JSON.stringify({ messages: long })) <= bodyLimit);
  assert.ok(validMessages({ messages: long }));
});

test("streaming body limit also applies without content-length", async () => {
  const request = (body) => new Request("https://local/api/ask-me", { method: "POST", body });
  assert.equal(await readMessages(request("文".repeat(8100))), "too-large");
  assert.equal(await readMessages(request("broken")), null);
  assert.deepEqual(await readMessages(request(JSON.stringify({ messages: [user] }))), [user]);
});

test("instance budget, per-client throttling and reset", () => {
  const consume = createLimiter(2, 60000, 3);
  assert.deepEqual(
    ["a", "a", "a", "b", "c"].map((k) => consume(k, 1)),
    [0, 0, 60, 0, 60],
  );
  assert.equal(consume("a", 60001), 0);
});

test("configured model and authoritative prefix precede untrusted history", async (t) => {
  const messages = [user, assistant, user];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
    const body = JSON.parse(init.body);
    assert.equal(body.model, "configured-model");
    assert.equal(body.stream, true);
    assert.equal(body.include_reasoning, false);
    assert.equal(body.tools, undefined);
    assert.deepEqual(body.messages, [{ role: "system", content: "trusted" }, ...messages]);
    return new Response();
  });
  await providers.groq({
    model: "configured-model",
    key: "unused",
    prompt: "trusted",
    messages,
    signal: new AbortController().signal,
  });
});

test("fragmented UTF-8, reasoning exclusion and a verified finish", async () => {
  let answer = "";
  for await (const token of answerTokens(source(event({ reasoning: "private" }) + event({ content: "résumé ✓" }) + stop), 100, undefined, "groq")) answer += token;
  const response = new Response(clientStream(answer));
  assert.deepEqual(
    (await response.text())
      .trim()
      .split("\n")
      .map((x) => JSON.parse(x)),
    [{ text: "résumé " }, { text: "✓" }, { done: true }],
  );
});

test("truncation, invalid data, empty response and oversized output fail closed", async () => {
  for (const text of [
    "data: not-json\n",
    event({ content: "hi" }),
    event({ content: "hi" }, "length") + stop,
    stop,
    event({ content: "toolong" }) + stop,
  ]) {
    await assert.rejects(async () => {
      for await (const chunk of answerTokens(source(text), 4, undefined, "groq")) assert.ok(chunk);
    });
  }
});

test("a deadline during a stalled stream closes the response with a safe error", async () => {
  const controller = new AbortController();
  let cancelled = false;
  const stalled = new ReadableStream({ cancel() { cancelled = true; } });
  const result = answerTokens(stalled, 200, controller.signal, "gemini").next();
  controller.abort(new DOMException("Deadline", "TimeoutError"));
  await assert.rejects(result, { name: "TimeoutError" });
  assert.equal(cancelled, true);
});

test("client slots are released and blocked concurrent work doesn't consume quota", () => {
  const enter = createClientGate(2, 1);
  const first = enter("a");
  assert.equal(enter("a").reason, "busy");
  first.release();
  enter("a").release();
  assert.equal(enter("a").reason, "app_limit");
});

test("provider cooldown honors dates, seconds and rolling soft limits", () => {
  assert.equal(retryDelay("3"), 3000);
  assert.equal(retryDelay(new Date(9000).toUTCString(), 1000), 8000);
  const gate = createProviderGate(2);
  gate.pause(5000, 0);
  gate.pause(1000, 0);
  assert.equal(gate.enter(4999), "cooldown");
  assert.equal(gate.enter(5000), undefined);
  assert.equal(gate.enter(5001), undefined);
  assert.equal(gate.enter(60000), "soft_limit");
  assert.equal(gate.enter(65000), undefined);
  for (const code of [408, 500, 502, 503, 504]) assert.equal(failure(code).message, "transient");
  for (const code of [401, 403, 404]) assert.equal(failure(code).message, "configuration");
});

test("provider quota hints include token resets and Gemini retry info", async () => {
  assert.equal(resetDelay(new Headers({
    "x-ratelimit-remaining-tokens": "0", "x-ratelimit-reset-tokens": "2m12.5s",
  })), 132500);
  const response = Response.json({ error: { details: [
    { "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay: "4.5s" },
  ] } }, { status: 429 });
  assert.equal((await upstreamFailure(response)).delay, 4500);
});

test("Gemini requires a complete safe answer and excludes thinking", async () => {
  const data = (chunk) => "data: " + JSON.stringify(chunk) + "\n\n";
  const start = data({ candidates: [{ content: { parts: [{ text: "private", thought: true }, { text: "✓" }] } }] });
  const finish = (finishReason) => data({ candidates: [{ finishReason }], usageMetadata: { totalTokenCount: 12 } });
  const usage = {};
  async function read(text) {
    let result = "";
    for await (const t of answerTokens(source(text), 10, undefined, "gemini", usage)) result += t;
    return result;
  }
  assert.equal(await read(start + finish("STOP")), "✓");
  assert.equal(usage.total, 12);
  await assert.rejects(read(start), /interrupted/);
  await assert.rejects(read(start + finish("SAFETY")), /blocked/);
  await assert.rejects(read(start + finish("MAX_TOKENS")), /invalid/);
  await assert.rejects(read(data({ promptFeedback: { blockReason: "SAFETY" } })), /blocked/);
});
