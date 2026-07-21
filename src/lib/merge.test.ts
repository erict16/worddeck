import { describe, expect, it } from "vitest";
import { mergeProgress } from "./merge";

describe("mergeProgress", () => {
  it("keeps newer updatedAt", () => {
    const a = {
      x: { box: 1, due: 1, seen: 1, updatedAt: 10 },
    };
    const b = {
      x: { box: 0, due: 2, seen: 2, updatedAt: 20 },
    };
    expect(mergeProgress(a, b).x.box).toBe(0);
    expect(mergeProgress(a, b).x.updatedAt).toBe(20);
  });

  it("tie on time prefers higher box", () => {
    const a = {
      x: { box: 2, due: 1, seen: 1, updatedAt: 10 },
    };
    const b = {
      x: { box: 4, due: 1, seen: 1, updatedAt: 10 },
    };
    expect(mergeProgress(a, b).x.box).toBe(4);
  });

  it("unions keys", () => {
    const m = mergeProgress(
      { a: { box: 1, due: 1, seen: 1, updatedAt: 1 } },
      { b: { box: 2, due: 1, seen: 1, updatedAt: 1 } },
    );
    expect(Object.keys(m).sort()).toEqual(["a", "b"]);
  });
});
