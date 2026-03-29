import { describe, expect, it } from "vitest";
import { replaySolution } from "../src/game/core/replay";
import { getAllStages } from "../src/game/data/worlds";

describe("level definitions", () => {
  it("replays every authored solution to a clear state", () => {
    const stages = getAllStages();

    stages.forEach((stage) => {
      const result = replaySolution(stage);
      expect(result.cleared, `Stage ${stage.id} should clear`).toBe(true);
    });
  });
});
