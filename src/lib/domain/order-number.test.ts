import { describe, expect, test } from "vitest";

import {
  generateOrderNumber,
  generatePublicToken,
  isOrderNumber,
  isPublicToken,
  manilaDateStamp,
} from "./order-number";

describe("manilaDateStamp", () => {
  test("uses Philippine time (UTC+8), not the server's UTC date", () => {
    // 16:30 UTC on Dec 9 is already 00:30 on Dec 10 in Manila
    expect(manilaDateStamp(new Date("2026-12-09T16:30:00Z"))).toBe("20261210");
    expect(manilaDateStamp(new Date("2026-12-09T15:59:59Z"))).toBe("20261209");
  });
});

describe("generateOrderNumber", () => {
  test("has the KK-YYYYMMDD-XXXX shape", () => {
    const number = generateOrderNumber(new Date("2026-12-09T02:00:00Z"));
    expect(number).toMatch(/^KK-20261209-[2-9A-Z]{4}$/);
    expect(isOrderNumber(number)).toBe(true);
  });

  test("never uses look-alike characters 0, O, 1, I or L", () => {
    for (let i = 0; i < 2000; i++) {
      expect(generateOrderNumber().slice(-4)).not.toMatch(/[01OIL]/);
    }
  });

  test("is deterministic with an injected random source", () => {
    const zeros = (length: number) => new Uint8Array(length); // every byte 0 -> first letter
    expect(generateOrderNumber(new Date("2026-12-09T02:00:00Z"), zeros)).toBe("KK-20261209-2222");
  });

  test("skips biased bytes (>= 248) instead of wrapping them", () => {
    let call = 0;
    const biasedThenZero = (length: number) => new Uint8Array(length).fill(call++ === 0 ? 255 : 0);
    expect(generateOrderNumber(new Date("2026-12-09T02:00:00Z"), biasedThenZero)).toBe(
      "KK-20261209-2222",
    );
  });
});

describe("generatePublicToken", () => {
  test("is 32 URL-safe characters", () => {
    const token = generatePublicToken();
    expect(token).toHaveLength(32);
    expect(isPublicToken(token)).toBe(true);
  });

  test("does not repeat across 10,000 tokens", () => {
    const tokens = new Set(Array.from({ length: 10_000 }, () => generatePublicToken()));
    expect(tokens.size).toBe(10_000);
  });
});

describe("format guards for untrusted URL input", () => {
  test.each(["", "abc", "x".repeat(31), "x".repeat(33), "a/b".padEnd(32, "x"), "' OR 1=1 --"])(
    "isPublicToken rejects %j",
    (value) => {
      expect(isPublicToken(value)).toBe(false);
    },
  );

  test.each(["KK-2026129-ABCD", "KK-20261209-AB1D", "kk-20261209-ABCD", "KK-20261209-ABCDE"])(
    "isOrderNumber rejects %j",
    (value) => {
      expect(isOrderNumber(value)).toBe(false);
    },
  );
});
