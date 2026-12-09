import { describe, expect, test } from "vitest";

import {
  checkAllFields,
  checkFieldValue,
  EMPTY_CHECKOUT_VALUES,
  MAX_ITEMS_JSON_LENGTH,
  parseCheckoutSubmission,
} from "./checkout-form";

const filled = {
  customerName: "Ana Santos",
  email: "Ana@Example.com",
  phone: "+63 917 123 4567",
  address: "12 Mabini Street, Cebu City",
  paymentMethod: "CASH_ON_DELIVERY",
  notes: "",
};
const cart = JSON.stringify([{ productId: 16, quantity: 2, unitPriceCents: 52000 }]);

describe("checkFieldValue", () => {
  test("a valid value has no message", () => {
    expect(checkFieldValue("email", "ana@example.com")).toBeNull();
    expect(checkFieldValue("paymentMethod", "E_WALLET")).toBeNull();
    expect(checkFieldValue("notes", "")).toBeNull();
  });

  test.each([
    ["customerName", "   ", "Please enter your name."],
    ["email", "ana@", "Please enter a valid email address, like ana@example.com."],
    ["phone", "12", "A contact number has 7 to 15 digits."],
    ["phone", "0917-abc", "Use digits, spaces, +, -, ( ) only."],
    ["address", "Cebu", "Please enter your full delivery address."],
    ["paymentMethod", "", "Please choose a payment method."],
    ["paymentMethod", "BITCOIN", "Please choose a payment method."],
  ] as const)("%s %j -> %j", (field, value, message) => {
    expect(checkFieldValue(field, value)).toBe(message);
  });
});

describe("checkAllFields", () => {
  test("an empty form lists every required field, notes excepted", () => {
    expect(Object.keys(checkAllFields(EMPTY_CHECKOUT_VALUES))).toEqual([
      "customerName",
      "email",
      "phone",
      "address",
      "paymentMethod",
    ]);
  });

  test("a filled form has no messages", () => {
    expect(checkAllFields(filled)).toEqual({});
  });
});

describe("parseCheckoutSubmission", () => {
  test("a valid submission is tidied and accepted", () => {
    const result = parseCheckoutSubmission({ ...filled, items: cart, website: "" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.email).toBe("ana@example.com");
      expect(result.data.items).toEqual([{ productId: 16, quantity: 2, unitPriceCents: 52000 }]);
      expect(result.data.notes).toBeUndefined();
    }
  });

  test("field problems come back by field", () => {
    const result = parseCheckoutSubmission({ ...filled, email: "nope", phone: "", items: cart });
    expect(result).toEqual({
      ok: false,
      errors: {
        email: "Please enter a valid email address, like ana@example.com.",
        phone: "Please enter your contact number.",
      },
    });
  });

  test("an empty cart is refused", () => {
    expect(parseCheckoutSubmission({ ...filled, items: "[]" })).toEqual({
      ok: false,
      errors: { items: "Your cart is empty." },
    });
  });

  test("a tampered cart line gives one cart-level message", () => {
    const bad = JSON.stringify([{ productId: 16, quantity: 500, unitPriceCents: 52000 }]);
    const result = parseCheckoutSubmission({ ...filled, items: bad });
    expect(result).toEqual({
      ok: false,
      errors: { items: "Something in your cart is not valid. Please review your cart." },
    });
  });

  test.each(["{oops", "x".repeat(MAX_ITEMS_JSON_LENGTH + 1)])(
    "an unreadable cart is refused",
    (items) => {
      expect(parseCheckoutSubmission({ ...filled, items })).toEqual({
        ok: false,
        errors: { items: "Your cart could not be read. Please try again." },
      });
    },
  );

  test("a filled honeypot is refused without naming the field", () => {
    expect(
      parseCheckoutSubmission({ ...filled, items: cart, website: "http://spam.example" }),
    ).toEqual({ ok: false, errors: { _form: "We couldn't send your order. Please try again." } });
  });
});
