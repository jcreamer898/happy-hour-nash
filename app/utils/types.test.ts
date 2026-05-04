import { describe, expect, it } from "vitest";
import { daysOfWeek } from "~/utils/types";

describe("daysOfWeek", () => {
  it("keeps weekdays in display order", () => {
    expect(daysOfWeek).toEqual([
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ]);
  });
});
