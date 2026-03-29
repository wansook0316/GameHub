import { describe, expect, it } from "vitest";
import { getSwipeDirection } from "../src/game/input/swipe";

describe("swipe input", () => {
  it("rejects very short swipes", () => {
    const direction = getSwipeDirection(
      { x: 10, y: 10 },
      { x: 20, y: 20 },
      320,
    );

    expect(direction).toBeNull();
  });

  it("normalizes diagonal swipes to the dominant axis", () => {
    const direction = getSwipeDirection(
      { x: 10, y: 10 },
      { x: 90, y: 40 },
      320,
    );

    expect(direction).toBe("right");
  });
});
