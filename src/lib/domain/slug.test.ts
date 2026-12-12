import { expect, test } from "vitest";

import { isSlug, MAX_SLUG_LENGTH, slugify } from "./slug";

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

test.each([
  ["Batangas Barako 500g", "batangas-barako-500g"],
  ["  Café Señor & Co.! ", "cafe-senor-co"],
  ["---", "product"],
  ["咖啡", "product"],
])("slugify(%j) is %j", (name, slug) => {
  expect(slugify(name)).toBe(slug);
});

test("slugify always gives a valid slug, with room for a suffix", () => {
  const slug = slugify("long name ".repeat(40));
  expect(isSlug(slug)).toBe(true);
  expect(isSlug(`${slug}-12345`)).toBe(true);
});
