import { expect, test } from "vitest";

import { isSlug, MAX_SLUG_LENGTH } from "./slug";

test.each(["beans", "batangas-barako-500g", "a1-b2"])("%j is a slug", (value) => {
  expect(isSlug(value)).toBe(true);
});

test.each([
  "",
  "Beans",
  "-beans",
  "beans-",
  "a--b",
  "a b",
  "../admin",
  "x".repeat(MAX_SLUG_LENGTH + 1),
])("%j is not a slug", (value) => {
  expect(isSlug(value)).toBe(false);
});
