import test from "node:test";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { themeScript } from "../src/desktop/theme.ts";

// Run the same pre-paint script as the root layout without a browser or React.
function firstAppearance(localStorage) {
  const documentElement = { dataset: { theme: "light" } };
  runInNewContext(themeScript, { document: { documentElement }, localStorage });
  return documentElement.dataset.theme;
}

test("first paint honors dark mode only for an explicit saved preference", () => {
  for (const saved of [null, "light", "invalid", "dark"]) {
    const theme = firstAppearance({ getItem: (key) => key === "saumyaos-theme" ? saved : null });
    assert.equal(theme, saved === "dark" ? "dark" : "light");
  }
});

test("the desktop still starts in light mode when storage access fails", () => {
  const blocked = { getItem() { throw new Error("Storage disabled"); } };
  assert.equal(firstAppearance(blocked), "light");
});
