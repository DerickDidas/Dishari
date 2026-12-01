import assert from "node:assert/strict";
import { test } from "node:test";
import { getCspViolation } from "../tools/csp-console.mjs";

test("recognizes browser Content Security Policy violations", () => {
  assert.equal(
    getCspViolation({
      source: "security",
      text: "Refused to execute inline script because it violates the Content Security Policy.",
    }),
    "Refused to execute inline script because it violates the Content Security Policy.",
  );
});

test("ignores unrelated browser console entries", () => {
  assert.equal(getCspViolation({ source: "network", text: "Content Security Policy" }), null);
  assert.equal(getCspViolation({ source: "security", text: "Mixed content" }), null);
});
