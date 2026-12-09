import { describe, expect, test } from "vitest";

import { clientIp, retryAfterSeconds, waitText } from "./rate-limit";

const headers = (values: Record<string, string | undefined>) => ({
  get: (name: string) => values[name] ?? null,
});

describe("clientIp", () => {
  test("first entry of x-forwarded-for", () => {
    expect(clientIp(headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe("203.0.113.7");
  });

  test("IPv6 is fine", () => {
    expect(clientIp(headers({ "x-forwarded-for": "2001:db8::1" }))).toBe("2001:db8::1");
  });

  test("falls back to x-real-ip", () => {
    expect(clientIp(headers({ "x-real-ip": "198.51.100.4" }))).toBe("198.51.100.4");
  });

  test.each([
    {},
    { "x-forwarded-for": "" },
    { "x-forwarded-for": "<script>" },
    { "x-real-ip": "a".repeat(100) },
  ])("unreadable headers give 'unknown' (%j)", (values) => {
    expect(clientIp(headers(values))).toBe("unknown");
  });
});

describe("retryAfterSeconds", () => {
  const now = new Date("2026-12-09T10:00:00Z");
  test("time until the oldest attempt leaves the window", () => {
    expect(retryAfterSeconds(new Date("2026-12-09T09:50:00Z"), now, 15 * 60_000)).toBe(300);
  });
  test("never less than 1", () => {
    expect(retryAfterSeconds(new Date("2026-12-09T09:00:00Z"), now, 15 * 60_000)).toBe(1);
  });
});

test("waitText", () => {
  expect(waitText(30)).toBe("about a minute");
  expect(waitText(60)).toBe("about a minute");
  expect(waitText(301)).toBe("about 6 minutes");
});
