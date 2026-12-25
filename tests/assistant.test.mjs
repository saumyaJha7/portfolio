import test from "node:test";
import assert from "node:assert/strict";
import { validMessages, readMessages, contextFor, bodyLimit } from "../src/lib/chat.ts";
import { faqFor, questions } from "../src/lib/faq.ts";
import { createLimiter } from "../src/server/limit.ts";
import { answerTokens, completion, clientStream } from "../src/server/groq.ts";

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
    [{ ...user, content: "a".repeat(601) }],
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
  assert.equal(messages.length, 11);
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
  await completion({
    model: "configured-model",
    key: "unused",
    prompt: "trusted",
    messages,
    signal: new AbortController().signal,
  });
});

test("fragmented UTF-8, reasoning exclusion and a verified finish", async () => {
  const response = new Response(
    clientStream(
      answerTokens(source(event({ reasoning: "private" }) + event({ content: "résumé ✓" }) + stop), 100),
      new AbortController(),
    ),
  );
  assert.deepEqual(
    (await response.text())
      .trim()
      .split("\n")
      .map((x) => JSON.parse(x)),
    [{ text: "résumé ✓" }, { done: true }],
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
      for await (const chunk of answerTokens(source(text), 4)) assert.ok(chunk);
    });
  }
});

test("a deadline during a stalled stream closes the response with a safe error", async () => {
  const controller = new AbortController();
  let cancelled = false;
  const stalled = new ReadableStream({ cancel() { cancelled = true; } });
  const response = new Response(clientStream(answerTokens(stalled, 200, controller.signal), controller));
  const result = response.text();
  controller.abort(new DOMException("Deadline", "TimeoutError"));
  assert.equal(await result, '{"error":true}\n');
  assert.equal(cancelled, true);
});

test("cancelling the client stream aborts upstream work", async () => {
  const controller = new AbortController();
  const reader = clientStream(answerTokens(source(event({ content: "hi" }) + stop), 200), controller).getReader();
  await reader.read();
  await reader.cancel();
  assert.ok(controller.signal.aborted);
});
