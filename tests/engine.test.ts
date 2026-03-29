import { describe, expect, it } from "vitest";
import {
  attemptMove,
  createInitialGameState,
  isCleared,
  restartStage,
  undoMove,
} from "../src/game/core/engine";
import { validateStage } from "../src/game/validation/levels";

describe("engine", () => {
  it("pushes a yarn ball onto a goal", () => {
    const stage = validateStage("test-world", {
      id: "push-test",
      name: "Push Test",
      solution: "U",
      grid: ["#####", "#.G.#", "#.Y.#", "#.P.#", "#####"],
    });
    const state = createInitialGameState(stage);

    const next = attemptMove(state, "up");

    expect(next.moveCount).toBe(1);
    expect(next.pushCount).toBe(1);
    expect(isCleared(next)).toBe(true);
  });

  it("supports undo and restart", () => {
    const stage = validateStage("test-world", {
      id: "undo-test",
      name: "Undo Test",
      solution: "RUU",
      grid: [
        "#######",
        "#..G..#",
        "#..Y..#",
        "#.#...#",
        "#.P...#",
        "#######",
      ],
    });
    const initial = createInitialGameState(stage);
    const moved = attemptMove(attemptMove(initial, "right"), "up");
    const undone = undoMove(moved);
    const restarted = restartStage(moved);

    expect(undone.moveCount).toBe(1);
    expect(restarted.moveCount).toBe(0);
    expect(restarted.player).toEqual(initial.player);
  });
});
