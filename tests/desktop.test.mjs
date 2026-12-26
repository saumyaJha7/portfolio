import test from "node:test";
import assert from "node:assert/strict";
import { windows, fit, finderPath, appIds } from "../src/desktop/registry.ts";
import { funnel, strips } from "../src/desktop/motion.ts";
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
  assert.equal(frames.at(-1).phase, "minimizing");
  frames = windows(frames, { type: "settled", id: "finder", phase: "minimizing" });
  assert.equal(frames.at(-1).phase, "minimized");
  dispatch("open", "finder");
  assert.equal(frames.at(-1).phase, "restoring");
  assert.equal(frames.at(-1).maximized, true);
  dispatch("maximize", "finder");
  assert.deepEqual(frames.at(-1).rect, rect);
  dispatch("close", "finder");
  assert.equal(frames.length, 5);
  frames = windows(frames, { type: "settled", id: "finder", phase: "closing" });
  assert.equal(frames.length, 4);
  dispatch("open", "finder");
  assert.equal(frames.at(-1).rect, undefined);
});

test("interrupting an exit invalidates its completion without duplicating frames", () => {
  for (const id of appIds) {
    let frames = windows([], { type: "open", id });
    for (const type of ["minimize", "close"]) {
      frames = windows(frames, { type, id });
      const stale = frames[0].phase;
      frames = windows(frames, { type: "open", id });
      const reopened = frames;
      frames = windows(frames, { type: "settled", id, phase: stale });
      assert.equal(frames, reopened);
      assert.equal(frames[0].phase, type === "close" ? "opening" : "restoring");
      assert.equal(windows(frames, { type: "open", id }), frames);
    }
  }
});

test("Genie bends the foot first and meets the icon from either side", () => {
  for (const x of [-240, 150, 1000]) {
    const at = p => funnel(p, 600, 400, x, 530, 38);
    const start = at(0);
    assert.equal(Math.abs(start.row(1).left), 0);
    assert.equal(start.row(1).width, 600);
    assert.equal(start.top, 0);
    assert.equal(start.bottom, 400);
    const bend = at(.4);
    assert.ok(bend.row(0).width > 540);
    assert.ok(bend.row(1).width < 190);
    assert.ok(bend.row(.5).width < (bend.row(0).width + bend.row(1).width) / 2);
    for (let n = 0; n < 100; n++) {
      const shape = at(n / 100);
      assert.ok(shape.top < shape.bottom && shape.bottom <= 530);
      assert.ok(shape.row(.5).width <= shape.row(0).width);
    }
    const end = at(1);
    assert.equal(end.top, 530);
    assert.equal(end.row(0).left + end.row(0).width / 2, x);
  }
});

test("Genie batches flat rows without gaps or half-pixel edge jumps", () => {
  for (const x of [-80, 400, 1020]) {
    for (const scale of [0.75, 1, 1.5]) {
      for (const progress of [0, .08, .3, .55, .8, .99, 1]) {
        const shape = funnel(progress, 800, 440, x, 530, 40);
        const rows = Math.round(shape.bottom * scale) - Math.round(shape.top * scale);
        let painted = 0, calls = 0;
        strips(shape, rows, scale, (start, count, left, width) => {
          assert.equal(start, painted);
          assert.ok(count > 0);
          for (let i = start; i < start + count; i++) {
            const expected = shape.row((i + .5) / rows);
            assert.ok(Math.abs(left - expected.left) * scale <= .5);
            assert.ok(Math.abs(left + width - expected.left - expected.width) * scale <= .5);
          }
          painted += count;
          calls++;
        });
        assert.equal(painted, rows);
        if (!progress) assert.equal(calls, 1);
      }
    }
  }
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
