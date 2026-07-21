import { describe, expect, it } from "vitest";
import { applyStudyDay, localDateKey } from "./streak";

describe("applyStudyDay", () => {
  it("starts streak at 1", () => {
    expect(applyStudyDay(0, null, "2026-07-21")).toEqual({
      streak: 1,
      lastStudyDate: "2026-07-21",
    });
  });

  it("increments on consecutive day", () => {
    expect(applyStudyDay(3, "2026-07-20", "2026-07-21")).toEqual({
      streak: 4,
      lastStudyDate: "2026-07-21",
    });
  });

  it("resets after a gap", () => {
    expect(applyStudyDay(5, "2026-07-18", "2026-07-21")).toEqual({
      streak: 1,
      lastStudyDate: "2026-07-21",
    });
  });

  it("same day keeps streak", () => {
    expect(applyStudyDay(2, "2026-07-21", "2026-07-21")).toEqual({
      streak: 2,
      lastStudyDate: "2026-07-21",
    });
  });
});

describe("localDateKey", () => {
  it("formats", () => {
    expect(localDateKey(new Date(2026, 6, 21))).toBe("2026-07-21");
  });
});
