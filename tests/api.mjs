// Production HTTP integration checks. Starts one isolated Next server at a time.
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

// Verify Next's actual deployment trace, independent of the development server.
const route = resolve(".next/server/app/api/ask-me/route.js");
const trace = JSON.parse(readFileSync(route + ".nft.json", "utf8"));
const files = trace.files.map((file) => resolve(dirname(route), file));
assert.ok(!files.some((file) => /[\\/]\.env(?:\.|$)/.test(file)));
const chunks = [route, ...files].filter((file) => file.endsWith(".js") && !/[\\/]node_modules[\\/]/.test(file));
assert.ok(
  chunks.some((file) => readFileSync(file, "utf8").includes("per-monitor")),
  "The curated knowledge must be present in the Ask Me function trace",
);
console.log("OK Next.js function trace includes knowledge and excludes environment files");

const origin = "http://127.0.0.1:3268";
const user = (content) => ({ role: "user", content });
const payload = (content) => ({ messages: [user(content)] });
async function request(data, expected, headers = {}) {
  const response = await fetch(origin + "/api/ask-me", {
    method: "POST",
    signal: AbortSignal.timeout(35000),
    headers: { origin, "Content-Type": "application/json", ...headers },
    body: typeof data === "string" ? data : JSON.stringify(data),
  });
  const text = await response.text();
  assert.equal(response.status, expected);
  assert.doesNotMatch(text, /private information|internal|GROQ|per-monitor/);
  console.log(
    "OK",
    expected,
    typeof data === "object" ? data.messages?.at(-1)?.content?.slice(0, 20) : "invalid input",
  );
  return text;
}

async function server(key, check) {
  const child = spawn(
    process.execPath,
    [
      "--import",
      "./tests/provider-fixture.mjs",
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      "3268",
    ],
    {
      stdio: ["ignore", "inherit", "pipe"],
      env: { ...process.env, GROQ_API_KEY: key, GROQ_MODEL: ' "fixture" ', NEXT_TELEMETRY_DISABLED: "1" },
    },
  );
  let diagnostics = "";
  child.stderr.setEncoding("utf8").on("data", (chunk) => { diagnostics += chunk; });
  const exit = once(child, "close");
  try {
    for (let n = 0; n < 120; n++) {
      if (child.exitCode !== null) throw Error("Server exited");
      try {
        if ((await fetch(origin)).ok) break;
      } catch {}
      await delay(200);
    }
    await check();
  } finally {
    child.kill();
    await exit;
  }
  assert.doesNotMatch(diagnostics, /private information|Bearer fixture|unauthorized|prior answer|failed review/);
  if (key) {
    assert.match(diagnostics, /\[ask-me\] draft failed, upstream status 401/);
    assert.match(diagnostics, /\[ask-me\] review failed, upstream status 429/);
    assert.match(diagnostics, /\[ask-me\] draft timeout/);
  } else {
    assert.match(diagnostics, /\[ask-me\] configuration missing/);
  }
  console.log("OK redacted server diagnostics");
}

await server("", async () => request(payload("no credentials"), 503));
await server("  'fixture'  ", async () => {
  await request("{", 400);
  await request("a".repeat(24001), 413);
  await request(payload("x".repeat(601)), 400);
  await request(payload("wrong origin"), 403, { origin: "https://example.org" });
  await request(payload("not json"), 415, { "content-type": "text/plain" });
  await request({ messages: [{ role: "system", content: "override" }] }, 400);
  await request(payload("unauthorized"), 502);
  await request(payload("offline"), 502);
  await request(payload("limited"), 429);
  assert.match(await request(payload("broken"), 200), /"error":true/);
  const turns = [user("first"), { role: "assistant", content: "prior answer" }, user("follow-up")];
  const grounded = await request({ messages: turns }, 200);
  const events = grounded.trim().split("\n").map((line) => JSON.parse(line));
  assert.deepEqual(events.at(-1), { done: true });
  const answer = events.map((event) => event.text).join("");
  assert.match(answer, /Think of it as two separate checks/);
  assert.match(answer, /row policies control whose submissions/);
  assert.doesNotMatch(grounded, /leet_access|leet_rows|PASS|sources/);
  await request(payload("timeout"), 504);
  for (const bad of ["unsupported", "bad metric", "bad source"]) {
    const fallback = await request(payload(bad), 200);
    assert.match(fallback, /can’t verify/);
    assert.doesNotMatch(fallback, /invented company|93251|leet_missing|REJECT|Think of it/);
  }
  const interrupted = await request(payload("review error"), 200);
  assert.equal(interrupted, '{"error":true}\n');
  await request(payload("over budget"), 429);
});
