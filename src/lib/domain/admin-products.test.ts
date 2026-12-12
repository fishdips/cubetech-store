import { describe, expect, it } from "vitest";

import {
  parseAdminProductParams,
  parseProductId,
  parseProductNotice,
  productStatus,
} from "@/lib/domain/admin-products";

describe("productStatus", () => {
  it.each([
    [{ isActive: true, stock: 3 }, "active"],
    [{ isActive: true, stock: 0 }, "out-of-stock"],
    [{ isActive: false, stock: 3 }, "inactive"],
    [{ isActive: false, stock: 0 }, "inactive"],
  ] as const)("%j is %s", (product, status) => {
    expect(productStatus(product)).toBe(status);
  });
});

describe("parseAdminProductParams", () => {
  it("reads search, category and status together", () => {
    expect(
      parseAdminProductParams({ q: "  mug ", category: "mugs-and-merch", status: "inactive" }),
    ).toEqual({ q: "mug", category: "mugs-and-merch", status: "inactive" });
  });

  it("ignores unknown values", () => {
    expect(parseAdminProductParams({ status: "deleted", category: "../x" })).toEqual({
      q: "",
      category: null,
      status: null,
    });
  });

  it("uses the first of repeated values", () => {
    expect(parseAdminProductParams({ status: ["active", "inactive"] }).status).toBe("active");
  });
});

describe("parseProductNotice", () => {
  it("shows known notices only", () => {
    expect(parseProductNotice({ notice: "created" })).toBe("Product added.");
    expect(parseProductNotice({ notice: "You have been hacked" })).toBeNull();
    expect(parseProductNotice({ notice: "toString" })).toBeNull();
    expect(parseProductNotice({})).toBeNull();
  });
});

describe("parseProductId", () => {
  it("accepts plain positive ids", () => {
    expect(parseProductId("15")).toBe(15);
  });

  it.each(["0", "-1", "1.5", "1e3", "abc", "", "99999999999", 15, null])("refuses %j", (value) => {
    expect(parseProductId(value)).toBeNull();
  });
});
