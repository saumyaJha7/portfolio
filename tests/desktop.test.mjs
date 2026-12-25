import test from "node:test";
import assert from "node:assert/strict";
import { windows, fit, finderPath, appIds } from "../src/desktop/registry.ts";
import { resolveAddress, externalOnly } from "../src/lib/address.ts";
import { parse, completions, commands } from "../src/lib/commands.ts";
import { featuredProjects, site } from "../src/lib/content.ts";
import { posts } from "../src/lib/profile.ts";

test("one instance per app, focus order and restoration", () => {
  let frames = [];
  const dispatch = (type, id, rect) => {
    frames = windows(frames, { type, id, rect });
  };
  for (const id of appIds) dispatch("open", id);
  dispatch("open", "finder");
  assert.equal(frames.length, 5);
  assert.equal(frames.at(-1).id, "finder");
  const rect = { x: 100, y: 80, width: 400, height: 300 };
  dispatch("move", "finder", rect);
  dispatch("maximize", "finder");
  dispatch("minimize", "finder");
  assert.equal(frames.at(-1).minimized, true);
  dispatch("open", "finder");
  assert.equal(frames.at(-1).maximized, true);
  dispatch("maximize", "finder");
  assert.deepEqual(frames.at(-1).rect, rect);
  dispatch("close", "finder");
  assert.equal(frames.length, 4);
  dispatch("open", "finder");
  assert.equal(frames.at(-1).rect, undefined);
});

test("constrain both axes after drag or viewport change", () => {
  assert.deepEqual(fit({ x: 1000, y: -10, width: 300, height: 490 }, 510, 390), {
    x: 210,
    y: 0,
    width: 300,
    height: 390,
  });
});

test("four original case studies and writing links", () => {
  assert.deepEqual(
    featuredProjects.map((p) => finderPath(p.slug)),
    ["/projects/leetlab", "/projects/jarvis", "/projects/ai-study-buddy", "/projects/debtguardian"],
  );
  assert.equal(posts.length, 2);
  for (const post of posts) assert.equal(new URL(post.articleUrl).hostname, "medium.com");
  assert.equal(site.email, "saumyajha.error@gmail.com");
});

test("safe domain normalization, Google search and restricted sites", () => {
  assert.equal(resolveAddress(" saumyajha.xyz "), "https://saumyajha.xyz/");
  assert.equal(resolveAddress("http://example.com:8080/docs"), "http://example.com:8080/docs");
  assert.equal(
    resolveAddress("Node.js event loop"),
    "https://www.google.com/search?q=Node.js%20event%20loop",
  );
  for (const address of [
    site.github,
    site.x,
    site.linkedin,
    site.url,
    "https://www.google.com/",
    "http://example.com",
  ])
    assert.ok(externalOnly(address, site.url));
  assert.equal(externalOnly("https://example.com", site.url), false);
});

test("reject unsafe schemes and credentials", () => {
  for (const input of [
    "",
    "javascript:alert(1)",
    "javascript :alert(1)",
    "file:///etc",
    "data:text/html,abc",
    "ftp://host",
    "blob:http://test",
    "https://user:pass@example.com",
    "java\tscript:test",
    "//site",
    "https://",
  ])
    assert.equal(resolveAddress(input), null, input);
});

test("only registered commands and arguments are recognized", () => {
  for (const key of Object.keys(commands)) assert.equal(parse(key).name, key);
  for (const key of ["constructor", "__proto__", "eval('1')", "dir", "ls;echo"])
    assert.equal(parse(key).name, null);
  assert.deepEqual(parse("  SKILLS    database "), { name: "skills", arg: "database" });
  assert.deepEqual(completions("skills ba"), ["skills backend"]);
});
