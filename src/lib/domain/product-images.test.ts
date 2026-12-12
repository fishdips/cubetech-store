import { readdirSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { isBundledImage, PRODUCT_IMAGES } from "@/lib/domain/product-images";

describe("bundled product images", () => {
  it("lists exactly the files in public/images/products", () => {
    const onDisk = readdirSync("public/images/products").map((f) => `/images/products/${f}`);
    expect(PRODUCT_IMAGES.map((image) => image.url).sort()).toEqual(onDisk.sort());
  });

  it.each([
    "",
    "/images/products/missing.webp",
    "/images/../../etc/passwd",
    "https://evil.example/image.png",
    "//evil.example/a.png",
    "javascript:alert(1)",
  ])("refuses %j", (url) => {
    expect(isBundledImage(url)).toBe(false);
  });
});
