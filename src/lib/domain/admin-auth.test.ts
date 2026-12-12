import { describe, expect, it } from "vitest";

import {
  adminProxyDecision,
  isAdminMetadata,
  LOGIN_LIMITS,
  parseLogin,
  safeAdminPath,
} from "@/lib/domain/admin-auth";

describe("parseLogin", () => {
  it("accepts an email and password, normalising the email only", () => {
    expect(parseLogin({ email: "  Admin@Example.COM ", password: " pass word " })).toEqual({
      ok: true,
      data: { email: "admin@example.com", password: " pass word " },
    });
  });

  it("asks for both fields when empty or missing", () => {
    expect(parseLogin({})).toEqual({
      ok: false,
      errors: { email: "Enter your email.", password: "Enter your password." },
    });
  });

  it("rejects a malformed email", () => {
    const result = parseLogin({ email: "not-an-email", password: "x" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.email).toBe("Enter a valid email.");
  });

  it("caps the lengths", () => {
    const longEmail = `${"a".repeat(LOGIN_LIMITS.email)}@x.co`;
    const longPassword = "p".repeat(LOGIN_LIMITS.password + 1);
    const result = parseLogin({ email: longEmail, password: longPassword });
    expect(result).toEqual({
      ok: false,
      errors: { email: "That email is too long.", password: "That password is too long." },
    });
  });

  it("ignores values that are not strings", () => {
    expect(parseLogin({ email: ["a@b.co"], password: 123 }).ok).toBe(false);
  });
});

describe("isAdminMetadata", () => {
  it("is true only for role admin", () => {
    expect(isAdminMetadata({ provider: "email", role: "admin" })).toBe(true);
  });

  it.each([undefined, null, "admin", {}, { role: "Admin" }, { role: "customer" }, { admin: true }])(
    "is false for %j",
    (value) => {
      expect(isAdminMetadata(value)).toBe(false);
    },
  );
});

describe("safeAdminPath", () => {
  it.each(["/admin", "/admin/orders", "/admin/orders/42", "/admin/products/new-item_2"])(
    "keeps %s",
    (path) => {
      expect(safeAdminPath(path)).toBe(path);
    },
  );

  it.each([
    undefined,
    "",
    "/",
    "/products",
    "/admin/login",
    "https://evil.example/admin",
    "//evil.example",
    "/admin//evil.example",
    "/admin/../products",
    "/admin\\evil",
    "/admin/orders?x=1",
    "/administrator",
    `/admin/${"a".repeat(300)}`,
  ])("falls back to /admin for %j", (path) => {
    expect(safeAdminPath(path)).toBe("/admin");
  });
});

describe("adminProxyDecision", () => {
  it("lets admins through and moves them off the login page", () => {
    expect(adminProxyDecision("/admin/orders", true)).toEqual({ action: "continue" });
    expect(adminProxyDecision("/admin/login", true)).toEqual({ action: "redirect", to: "/admin" });
  });

  it("shows the login page to everyone else", () => {
    expect(adminProxyDecision("/admin/login", false)).toEqual({ action: "continue" });
  });

  it("sends signed-out visitors to log in, remembering where they were going", () => {
    expect(adminProxyDecision("/admin", false)).toEqual({
      action: "redirect",
      to: "/admin/login",
    });
    expect(adminProxyDecision("/admin/orders/7", false)).toEqual({
      action: "redirect",
      to: "/admin/login?next=%2Fadmin%2Forders%2F7",
    });
  });

  it("leaves server actions to their own requireAdmin() check", () => {
    expect(adminProxyDecision("/admin/products/7", false, true)).toEqual({ action: "continue" });
  });

  it("does not remember odd paths", () => {
    expect(adminProxyDecision("/admin/a.b", false)).toEqual({
      action: "redirect",
      to: "/admin/login",
    });
  });
});
