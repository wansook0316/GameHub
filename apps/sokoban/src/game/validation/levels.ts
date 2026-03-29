import type {
  BaseTile,
  Coord,
  ParsedStage,
  StageDefinition,
} from "../core/types";

const ALLOWED_TOKENS = new Set(["#", ".", "G", "P", "Y", "*", "+"]);

export function validateStage(worldId: string, stage: StageDefinition): ParsedStage {
  const height = stage.grid.length;
  const width = stage.grid[0]?.length ?? 0;

  if (width === 0 || height === 0) {
    throw new Error(`Stage ${stage.id} must not be empty.`);
  }

  const baseTiles: BaseTile[] = [];
  const yarnStarts: Coord[] = [];
  let playerStart: Coord | null = null;
  let goalCount = 0;

  stage.grid.forEach((row, y) => {
    if (row.length !== width) {
      throw new Error(`Stage ${stage.id} has inconsistent row lengths.`);
    }

    [...row].forEach((cell, x) => {
      if (!ALLOWED_TOKENS.has(cell)) {
        throw new Error(`Stage ${stage.id} contains unsupported token "${cell}".`);
      }

      const coord = { x, y };

      switch (cell) {
        case "#":
          baseTiles.push("wall");
          break;
        case ".":
          baseTiles.push("floor");
          break;
        case "G":
          goalCount += 1;
          baseTiles.push("goal");
          break;
        case "P":
          ensureSinglePlayer(stage.id, playerStart);
          playerStart = coord;
          baseTiles.push("floor");
          break;
        case "+":
          ensureSinglePlayer(stage.id, playerStart);
          playerStart = coord;
          goalCount += 1;
          baseTiles.push("goal");
          break;
        case "Y":
          yarnStarts.push(coord);
          baseTiles.push("floor");
          break;
        case "*":
          yarnStarts.push(coord);
          goalCount += 1;
          baseTiles.push("goal");
          break;
      }
    });
  });

  if (playerStart === null) {
    throw new Error(`Stage ${stage.id} must contain exactly one player.`);
  }

  if (goalCount !== yarnStarts.length) {
    throw new Error(
      `Stage ${stage.id} must contain the same number of goals and yarns.`,
    );
  }

  return {
    id: stage.id,
    name: stage.name,
    worldId,
    grid: stage.grid,
    difficulty: stage.difficulty,
    role: stage.role,
    coreQuestion: stage.coreQuestion,
    width,
    height,
    baseTiles,
    playerStart,
    yarnStarts,
    solution: stage.solution,
  };
}

function ensureSinglePlayer(stageId: string, playerStart: Coord | null) {
  if (playerStart !== null) {
    throw new Error(`Stage ${stageId} must contain exactly one player.`);
  }
}
