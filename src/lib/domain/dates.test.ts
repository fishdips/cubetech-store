import { describe, expect, it } from "vitest";

import { formatDateTime, formatDateTimeLong } from "@/lib/domain/dates";

describe("dates in Philippine time", () => {
  // 2026-12-10 05:58 UTC is 1:58 PM in Manila (UTC+8)
  const date = new Date("2026-12-10T05:58:00Z");

  it("formats compactly for tables", () => {
    expect(formatDateTime(date)).toMatch(/^Dec 10, 2026,? 1:58\s?PM$/);
  });

  it("formats in full for sentences", () => {
    expect(formatDateTimeLong(date)).toMatch(/^December 10, 2026,? at 1:58\s?PM$/);
  });

  it("moves to the next day in Manila when UTC is still on the previous one", () => {
    expect(formatDateTime(new Date("2026-12-10T17:30:00Z"))).toMatch(/^Dec 11, 2026/);
  });
});
