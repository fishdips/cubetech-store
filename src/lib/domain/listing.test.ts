import { describe, expect, test } from "vitest";

import {
  DEFAULT_SORT,
  isFiltered,
  listingHref,
  MAX_SEARCH_LENGTH,
  parseListingParams,
} from "./listing";

describe("parseListingParams", () => {
  test("no params gives the defaults", () => {
    expect(parseListingParams({})).toEqual({ q: "", category: null, sort: DEFAULT_SORT });
  });

  test("reads search, category and sort together", () => {
    expect(parseListingParams({ q: "barako", category: "beans", sort: "price-asc" })).toEqual({
      q: "barako",
      category: "beans",
      sort: "price-asc",
    });
  });

  test("tidies search text: trims and collapses spaces", () => {
    expect(parseListingParams({ q: "   kape   barako  " }).q).toBe("kape barako");
  });

  test("caps long search text instead of rejecting it", () => {
    const q = parseListingParams({ q: "a".repeat(500) }).q;
    expect(q).toHaveLength(MAX_SEARCH_LENGTH);
  });

  test("uses the first value when a param is repeated", () => {
    expect(parseListingParams({ q: ["mug", "tote"], sort: ["newest", "price-asc"] })).toEqual({
      q: "mug",
      category: null,
      sort: "newest",
    });
  });

  test.each(["cheapest", "PRICE-ASC", "", "price-asc; DROP TABLE"])(
    "unknown sort %j falls back to the default",
    (sort) => {
      expect(parseListingParams({ sort }).sort).toBe(DEFAULT_SORT);
    },
  );

  test("category is lower-cased", () => {
    expect(parseListingParams({ category: "Brewing-Gear" }).category).toBe("brewing-gear");
  });

  test.each(["../admin", "beans%20", "a b", "-beans", "beans--x", "x".repeat(81), ""])(
    "malformed category %j is ignored",
    (category) => {
      expect(parseListingParams({ category }).category).toBeNull();
    },
  );
});

describe("isFiltered", () => {
  test("sort alone does not count as filtering", () => {
    expect(isFiltered({ q: "", category: null, sort: "price-desc" })).toBe(false);
  });

  test("search or category does", () => {
    expect(isFiltered({ q: "mug", category: null, sort: DEFAULT_SORT })).toBe(true);
    expect(isFiltered({ q: "", category: "beans", sort: DEFAULT_SORT })).toBe(true);
  });
});

describe("listingHref", () => {
  test("defaults give the bare path", () => {
    expect(listingHref({})).toBe("/products");
    expect(listingHref({ q: "", category: null, sort: DEFAULT_SORT })).toBe("/products");
  });

  test("encodes every filter", () => {
    expect(listingHref({ q: "kape & co", category: "beans", sort: "newest" })).toBe(
      "/products?q=kape+%26+co&category=beans&sort=newest",
    );
  });

  test("round-trips through the parser", () => {
    const filters = { q: "barako", category: "beans", sort: "price-desc" } as const;
    const params = Object.fromEntries(new URL(listingHref(filters), "http://x").searchParams);
    expect(parseListingParams(params)).toEqual(filters);
  });
});
