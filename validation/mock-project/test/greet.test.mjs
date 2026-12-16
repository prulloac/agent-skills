import assert from "node:assert/strict";
import { test } from "node:test";

import { greet } from "../src/greet.mjs";

test("greets a named person", () => {
  assert.equal(greet("Ada"), "hello, Ada");
});

test("trims surrounding whitespace", () => {
  assert.equal(greet("  Ada  "), "hello, Ada");
});

test("falls back to a stranger for an empty name", () => {
  assert.equal(greet("   "), "hello, stranger");
  assert.equal(greet(undefined), "hello, stranger");
});

test("reads the prefix from the environment", () => {
  process.env.GREETING_PREFIX = "hi";
  assert.equal(greet("Ada"), "hi, Ada");
  delete process.env.GREETING_PREFIX;
});
