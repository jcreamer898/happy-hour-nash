import { describe, expect, it } from "vitest";
import { getDayOfWeek } from "~/utils/dates";

describe("getDayOfWeek", () => {
  it("returns the local weekday name", () => {
    expect(getDayOfWeek(new Date("2026-05-02T12:00:00"))).toBe("Saturday");
  });
});
