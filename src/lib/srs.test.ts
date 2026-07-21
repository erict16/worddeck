import { describe, expect, it } from "vitest";
import { gradeCard, isDue, isKnown } from "./srs";

describe("gradeCard", () => {
  it("Again resets box and due now", () => {
    const now = 1_000_000;
    const g = gradeCard(
      { box: 3, due: now + 99, seen: 2, updatedAt: 1 },
      false,
      now,
    );
    expect(g.box).toBe(0);
    expect(g.due).toBe(now);
    expect(g.seen).toBe(3);
  });

  it("Got it increments box and schedules", () => {
    const now = 1_000_000;
    const g = gradeCard(undefined, true, now);
    expect(g.box).toBe(1);
    expect(g.due).toBe(now + 1 * 86_400_000);
  });

  it("caps box at 5", () => {
    const now = 1_000_000;
    const g = gradeCard(
      { box: 5, due: now, seen: 9, updatedAt: 1 },
      true,
      now,
    );
    expect(g.box).toBe(5);
    expect(g.due).toBe(now + 15 * 86_400_000);
  });
});

describe("isDue / isKnown", () => {
  it("new cards are not due", () => {
    expect(isDue(undefined)).toBe(false);
  });

  it("past due is due", () => {
    expect(isDue({ box: 1, due: 1, seen: 1, updatedAt: 1 }, 100)).toBe(true);
  });

  it("isKnown at box>=4", () => {
    expect(isKnown({ box: 4, due: 0, seen: 1, updatedAt: 1 })).toBe(true);
    expect(isKnown({ box: 3, due: 0, seen: 1, updatedAt: 1 })).toBe(false);
  });
});
