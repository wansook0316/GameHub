import { attemptMove, createInitialGameState, isCleared } from "./engine";
import type { Direction, ParsedStage } from "./types";

const DIRECTION_MAP: Record<string, Direction> = {
  U: "up",
  D: "down",
  L: "left",
  R: "right",
};

export function replaySolution(stage: ParsedStage) {
  let state = createInitialGameState(stage);

  for (const token of stage.solution) {
    const direction = DIRECTION_MAP[token];
    if (direction === undefined) {
      throw new Error(`Unsupported solution token "${token}" in stage ${stage.id}`);
    }

    state = attemptMove(state, direction);
  }

  return {
    cleared: isCleared(state),
    finalState: state,
  };
}
