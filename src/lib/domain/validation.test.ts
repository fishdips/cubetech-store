import { describe, expect, test } from "vitest";

import {
  LIMITS,
  cartSchema,
  categoryInputSchema,
  categoryNameKey,
  checkoutCustomerSchema,
  fieldErrors,
  isAllowedImageUrl,
  normalizeEmail,
  productInputSchema,
} from "./validation";

const validCustomer = {
  customerName: "Ana Santos",
  email: "ana@example.com",
  phone: "+63 917 123 4567",
  address: "12 Mabini St., Brgy. San Roque, Cebu City",
  paymentMethod: "CASH_ON_DELIVERY",
};

/** Parse and return the error message for one field (or undefined if that field is valid). */
function customerError(field: string, value: unknown) {
  const result = checkoutCustomerSchema.safeParse({ ...validCustomer, [field]: value });
  return result.success ? undefined : fieldErrors(result.error)[field];
}

describe("checkout customer details", () => {
  test("accepts a valid customer and normalizes it", () => {
    const result = checkoutCustomerSchema.parse({
      ...validCustomer,
      customerName: "  Ana   Santos ",
      email: "  Ana@Example.COM ",
      notes: "   ",
    });
    expect(result.customerName).toBe("Ana Santos");
    expect(result.email).toBe("ana@example.com");
    expect(result.notes).toBeUndefined(); // blank optional notes are dropped
  });

  test.each(["", "   ", "\n\t"])("name: rejects blank or whitespace-only %j", (value) => {
    expect(customerError("customerName", value)).toBe("Please enter your name.");
  });

  test("name: rejects overly long input", () => {
    expect(customerError("customerName", "a".repeat(LIMITS.customerName + 1))).toMatch(/under/);
  });

  test.each(["", "ana", "ana@", "@example.com", "ana@example", "ana @example.com"])(
    "email: rejects %j",
    (value) => {
      expect(customerError("email", value)).toBeDefined();
    },
  );

  test.each(["09171234567", "+63 917 123 4567", "(02) 8123-4567", "0917.123.4567"])(
    "phone: accepts common formatting %j",
    (value) => {
      expect(customerError("phone", value)).toBeUndefined();
    },
  );

  test.each([
    ["", "Please enter your contact number."],
    ["   ", "Please enter your contact number."],
    ["call me", "Use digits, spaces, +, -, ( ) only."],
    ["12345", "A contact number has 7 to 15 digits."],
    ["+-() ", "A contact number has 7 to 15 digits."],
  ])("phone: rejects %j", (value, message) => {
    expect(customerError("phone", value)).toBe(message);
  });

  test.each(["", "   ", "Cebu"])("address: rejects %j", (value) => {
    expect(customerError("address", value)).toBeDefined();
  });

  test.each(["", "CASH", "cash_on_delivery", "PAYPAL", undefined])(
    "payment method: rejects %j",
    (value) => {
      expect(customerError("paymentMethod", value)).toBe("Please choose a payment method.");
    },
  );

  test("notes: optional but limited in length", () => {
    expect(customerError("notes", undefined)).toBeUndefined();
    expect(customerError("notes", "Leave at the gate")).toBeUndefined();
    expect(customerError("notes", "x".repeat(LIMITS.notes + 1))).toBeDefined();
  });

  test("honeypot: any value in the hidden field is rejected", () => {
    expect(customerError("website", "")).toBeUndefined();
    expect(customerError("website", "http://spam.example")).toBeDefined();
  });
});

describe("cart", () => {
  const line = { productId: 1, quantity: 2, unitPriceCents: 12000 };

  test("accepts a normal cart", () => {
    expect(cartSchema.safeParse([line, { ...line, productId: 2 }]).success).toBe(true);
  });

  test("rejects an empty cart", () => {
    const result = cartSchema.safeParse([]);
    expect(result.success).toBe(false);
    expect(fieldErrors(result.error!)._form).toBe("Your cart is empty.");
  });

  test.each([0, -1, 1.5, Number.NaN, LIMITS.maxQuantityPerLine + 1])(
    "rejects quantity %s",
    (quantity) => {
      expect(cartSchema.safeParse([{ ...line, quantity }]).success).toBe(false);
    },
  );

  test(`allows up to ${LIMITS.maxQuantityPerLine} of one product (anti-hoarding)`, () => {
    expect(cartSchema.safeParse([{ ...line, quantity: LIMITS.maxQuantityPerLine }]).success).toBe(
      true,
    );
  });

  test(`rejects more than ${LIMITS.maxLinesPerOrder} different products`, () => {
    const lines = Array.from({ length: LIMITS.maxLinesPerOrder + 1 }, (_, i) => ({
      ...line,
      productId: i + 1,
    }));
    expect(cartSchema.safeParse(lines).success).toBe(false);
  });

  test("rejects the same product on two lines (they must be merged)", () => {
    expect(cartSchema.safeParse([line, line]).success).toBe(false);
  });
});

describe("admin product form", () => {
  const validProduct = {
    name: "French Press 600ml",
    description: "Glass and steel.",
    imageUrl: "/images/products/french-press-600ml.svg",
    categoryId: "2",
    priceCents: "890.00",
    stock: "10",
    isActive: "on",
  };

  function productError(field: string, value: unknown) {
    const result = productInputSchema.safeParse({ ...validProduct, [field]: value });
    return result.success ? undefined : fieldErrors(result.error)[field];
  }

  test("parses form strings into typed values", () => {
    expect(productInputSchema.parse(validProduct)).toEqual({
      name: "French Press 600ml",
      description: "Glass and steel.",
      imageUrl: "/images/products/french-press-600ml.svg",
      categoryId: 2,
      priceCents: 89000,
      stock: 10,
      isActive: true,
      isFeatured: false,
    });
  });

  test.each(["0", "0.00", "-5", "abc", "12.345", ""])("price: rejects %j", (value) => {
    expect(productError("priceCents", value)).toBe("Enter a price greater than 0, like 85.50.");
  });

  test("stock: zero is allowed (shows Out of Stock)", () => {
    expect(productError("stock", "0")).toBeUndefined();
  });

  test.each(["-1", "1.5", "ten", ""])("stock: rejects %j", (value) => {
    expect(productError("stock", value)).toBeDefined();
  });

  test.each(["", "   "])("name and description are required (%j)", (value) => {
    expect(productError("name", value)).toBeDefined();
    expect(productError("description", value)).toBeDefined();
  });

  test("unticked checkbox means inactive", () => {
    const { isActive: _, ...withoutCheckbox } = validProduct;
    expect(productInputSchema.parse(withoutCheckbox).isActive).toBe(false);
  });
});

describe("image URL allowlist", () => {
  test.each([
    "/images/products/kanto-enamel-mug.svg",
    "https://ysnwolwtpndolipddpmg.supabase.co/storage/v1/object/public/products/mug.webp",
  ])("allows %s", (url) => {
    expect(isAllowedImageUrl(url)).toBe(true);
  });

  test.each([
    "http://ysnwolwtpndolipddpmg.supabase.co/storage/v1/object/public/a.png", // not https
    "https://evil.example/image.png",
    "https://supabase.co.evil.example/storage/v1/object/public/a.png",
    "https://abc.supabase.co/rest/v1/products", // not a storage file
    "/images/../../etc/passwd",
    "javascript:alert(1)",
    "//evil.example/a.png",
  ])("refuses %s", (url) => {
    expect(isAllowedImageUrl(url)).toBe(false);
  });
});

describe("categories", () => {
  test("name key ignores case and extra spaces", () => {
    expect(categoryNameKey("  Coffee   BEANS ")).toBe("coffee beans");
    expect(categoryNameKey("Coffee Beans")).toBe(categoryNameKey("coffee beans"));
  });

  test("blank names are rejected", () => {
    expect(categoryInputSchema.safeParse({ name: "   " }).success).toBe(false);
  });
});

test("normalizeEmail trims and lower-cases", () => {
  expect(normalizeEmail("  Ana@Example.COM ")).toBe("ana@example.com");
});
