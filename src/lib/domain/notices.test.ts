import { describe, expect, it } from "vitest";

import { readNotice } from "@/lib/domain/notices";

describe("readNotice", () => {
  const notices = { created: "Product added." };

  it("shows known codes only", () => {
    expect(readNotice(notices, { notice: "created" })).toBe("Product added.");
    expect(readNotice(notices, { notice: ["created", "x"] })).toBe("Product added.");
    expect(readNotice(notices, { notice: "You have been hacked" })).toBeNull();
    expect(readNotice(notices, { notice: "toString" })).toBeNull();
    expect(readNotice(notices, {})).toBeNull();
  });
});
