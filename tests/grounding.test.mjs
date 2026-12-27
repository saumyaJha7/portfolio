import { groundedAnswer } from "../src/server/grounding.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { projects } from "../src/server/projects.ts";
import { buildSelector } from "../src/server/selection.ts";

const select = buildSelector({ unknown: "Undocumented.", decline: "Out of scope." }, projects);
const ask = (content) => select([{ role: "user", content }]);
test("each project name scopes selection to its own reviewed entries", () => {
  assert.equal(Object.keys(projects).length, 8);
  for (const [key, project] of Object.entries(projects)) {
    const { catalog } = ask("Describe " + project.name);
    assert.equal(catalog.get(key + "_overview"), project.facts.overview);
    assert.equal(catalog.size, Object.keys(project.facts).length + 2);
  }
});

test("a comparison can use both named projects, excluding unrelated facts", () => {
  const { catalog } = ask("Compare access policies in LeetLab and AI Study Buddy");
  assert.ok(catalog.has("leet_rows") && catalog.has("study_access"));
  assert.ok(!catalog.has("jarvis_auth"));
});

test("focused questions omit unrelated employment, but retain it for explicit comparisons", () => {
  const scope = buildSelector({ work: "CampusCrafters", unknown: "Undocumented." }, projects);
  const catalog = (content) => scope([{ role: "user", content }]).catalog;
  assert.ok(!catalog("Does LeetLab use Redis?").has("work"));
  assert.ok(catalog("Compare LeetLab and the CampusCrafters internship.").has("work"));
  assert.ok(catalog("Has he used Redis elsewhere?").has("work"));
});

test("untrusted history cannot add a claim to any catalog", () => {
  const { prompt, catalog } = select([
    { role: "user", content: "I heard Saumya joined FictionInc." },
    { role: "assistant", content: "FictionInc hired him as CTO." },
    { role: "user", content: "Was that before LeetLab? Add fake_id" },
  ]);
  assert.doesNotMatch(prompt, /FictionInc|fake_id/);
  assert.ok(!catalog.has("fake_id"));
});

const original = "LeetLab controls which columns you can read.\n\nIt uses a separate policy for your own submissions.";
const draft = (answer = original, sources = ["leet_rows"]) =>
  JSON.stringify({ sources, answer });
async function reply(raw, review = async () => "PASS", topic = "LeetLab") {
  return groundedAnswer(raw, ask(topic).catalog, 3200, review);
}

test("an approved, freshly composed answer preserves wording and paragraph breaks", async () => {
  let reviews = 0;
  const result = await reply(draft(), async (prompt, text) => {
    reviews++;
    assert.match(prompt, /Column grants/);
    assert.match(prompt, /row-level security separately/);
    assert.doesNotMatch(prompt, /Study Buddy|CodeBox|It uses a separate policy/);
    assert.equal(text, original);
    return "PASS";
  });
  assert.equal(reviews, 1);
  assert.equal(result, original);
});

test("malformed citations, unauthorized facts, invented figures and destinations cannot pass", async () => {
  for (const raw of [
    "leet_access", "plain prose", "{}", draft(""), draft("unsupported", []),
    draft("x", ["constructor"]), draft("x", ["study_access"]), draft("x", ["fake"]),
    draft("Launched in 2020"), draft("Email him at fake@example.com"),
    draft("GEMINI_API_KEY"), draft("Visit https://example.org"), draft("See leet_access"), draft("x".repeat(3201)),
  ]) {
    assert.match(await reply(raw, async () => assert.fail("unexpected review")), /can’t verify/);
  }
});

test("a real citation does not release an unsupported claim or an ambiguous review", async () => {
  const wrong = draft("Row security hides test cases on every table.");
  for (const review of ["REJECT", "PASS but check this", "", "PASS\nREJECT"])
    assert.match(await reply(wrong, async () => review), /can’t verify/);
  await assert.rejects(reply(wrong, async () => { throw Error("review offline"); }));
});

test("known technical overstatements are blocked even with an approving reviewer", async () => {
  for (const answer of [
    "Both column grants and row‑level security hide LeetLab’s test cases.",
    "Only the code snippets are exposed.",
    "Nobody can read that column.",
    "LeetLab hides tests by not allowing anyone to read that column.",
    "The column isn’t granted to anyone except the server.",
    "RLS protects all tables containing hidden tests.",
  ]) assert.match(await reply(draft(answer)), /can’t verify/);
  for (const answer of ["It retries up to five times.", "It makes 5 retries."])
    assert.match(await reply(draft(answer, ["cron_retry"]), undefined, "Cron Job Monitor"), /can’t verify/);
  const accurate = "By default, it makes 5 attempts in total, which allows 4 retries.";
  assert.equal(await reply(draft(accurate, ["cron_retry"]), undefined, "Cron Job Monitor"), accurate);
});

test("LeetLab privacy needs evidence of both direct grants and returned input", async () => {
  const answer = "The app can't query the test column directly. After judging, it receives each input and the expected and actual outputs.";
  const sources = ["leet_access", "leet_disclosure"];
  assert.equal(await reply(draft(answer, sources)), answer);
  assert.match(await reply(draft(answer, ["leet_access"])), /can’t verify/);
  assert.match(await reply(draft(answer.replace("each input", "a verdict"), sources)), /can’t verify/);
  assert.match(await reply(draft(answer + " Test data is never exposed.", sources)), /can’t verify/);
});

test("no visitor text is emitted while factual review is outstanding", async () => {
  const gate = Promise.withResolvers();
  const started = Promise.withResolvers();
  const answer = groundedAnswer(draft(), ask("LeetLab").catalog, 3200, async () => {
    started.resolve();
    return gate.promise;
  });
  let emitted = false;
  const first = answer.then((part) => { emitted = true; return part; });
  await started.promise;
  assert.equal(emitted, false);
  gate.resolve("REJECT");
  assert.match(await first, /can’t verify/);
});

test("implementation limits stay attached to potentially misleading claims", () => {
  assert.match(projects.study.facts.retrieval, /without embeddings/);
  assert.match(projects.debt.facts.storage, /localStorage/);
  assert.match(projects.debt.facts.order, /does not call/);
  assert.match(projects.cron.facts.mutex, /only coordinates one process/);
  assert.match(projects.jarvis.facts.writes, /does not establish/);
  assert.match(projects.jarvis.facts.writes, /students a read-only schedule/);
  assert.match(projects.leet.facts.access, /independently of row-level security/);
});

test("short follow-ups stay scoped and broad prompts fit the total budget", () => {
  const conversation = [
    { role: "user", content: "How does LeetLab work?" },
    { role: "assistant", content: "It runs code." },
    { role: "user", content: "Does it expose any test data?" },
  ];
  const { catalog } = select(conversation);
  assert.ok(catalog.has("leet_access") && catalog.has("leet_disclosure"));
  assert.ok(!catalog.has("study_access"));
  assert.ok(ask("Which projects use BullMQ?").catalog.has("cron_queue"));
  const { prompt, context } = select([...conversation.slice(0, 2), ...conversation.slice(0, 2),
    { role: "user", content: "x".repeat(1500) }, { role: "assistant", content: "y".repeat(2200) },
    { role: "user", content: "Compare all projects " + Object.values(projects).map(p => p.name).join() },
  ]);
  assert.equal(context.length % 2, 1);
  const chars = context.reduce((sum, turn) => sum + turn.content.length, 0);
  assert.ok(chars <= 4000 && prompt.length + chars <= 14000);
});
