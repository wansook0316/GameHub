import type {
  BaseTile,
  Coord,
  Direction,
  GameState,
  ParsedStage,
  Snapshot,
  TileView,
} from "./types";

export type { Direction, GameState } from "./types";

const DIRECTION_OFFSETS: Record<Direction, Coord> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export function createInitialGameState(stage: ParsedStage): GameState {
  const yarns = cloneCoords(stage.yarnStarts);
  return {
    stage,
    width: stage.width,
    height: stage.height,
    player: { ...stage.playerStart },
    yarns,
    moveCount: 0,
    pushCount: 0,
    history: [],
    tileViews: buildTileViews(stage, stage.playerStart, yarns),
  };
}

export function attemptMove(state: GameState, direction: Direction): GameState {
  const offset = DIRECTION_OFFSETS[direction];
  const nextPlayer = addCoord(state.player, offset);
  const nextTile = getBaseTile(state.stage, nextPlayer);
  if (nextTile === "wall") {
    return state;
  }

  const yarnIndex = findCoordIndex(state.yarns, nextPlayer);
  if (yarnIndex === -1) {
    return commitState(
      state,
      nextPlayer,
      state.yarns,
      state.moveCount + 1,
      state.pushCount,
    );
  }

  const pushedYarnTarget = addCoord(nextPlayer, offset);
  const pushedTargetTile = getBaseTile(state.stage, pushedYarnTarget);
  const isBlockedByYarn = findCoordIndex(state.yarns, pushedYarnTarget) !== -1;
  if (pushedTargetTile === "wall" || isBlockedByYarn) {
    return state;
  }

  const nextYarns = cloneCoords(state.yarns);
  nextYarns[yarnIndex] = pushedYarnTarget;

  return commitState(
    state,
    nextPlayer,
    nextYarns,
    state.moveCount + 1,
    state.pushCount + 1,
  );
}

export function undoMove(state: GameState): GameState {
  const previous = state.history[state.history.length - 1];
  if (previous === undefined) {
    return state;
  }

  const nextHistory = state.history.slice(0, -1);
  return {
    ...state,
    player: { ...previous.player },
    yarns: cloneCoords(previous.yarns),
    moveCount: previous.moveCount,
    pushCount: previous.pushCount,
    history: nextHistory,
    tileViews: buildTileViews(state.stage, previous.player, previous.yarns),
  };
}

export function restartStage(state: GameState): GameState {
  return createInitialGameState(state.stage);
}

export function isCleared(state: GameState): boolean {
  return state.yarns.every((yarn) => getBaseTile(state.stage, yarn) === "goal");
}

export function getTileView(tile: TileView): string {
  switch (tile.kind) {
    case "wall":
      return "🪑";
    case "floor":
      return "";
    case "goal":
      return "🛏️";
    case "player":
    case "player-on-goal":
      return "🐈";
    case "yarn":
    case "yarn-on-goal":
      return "🧶";
  }
}

function commitState(
  state: GameState,
  player: Coord,
  yarns: Coord[],
  moveCount: number,
  pushCount: number,
): GameState {
  const snapshot: Snapshot = {
    player: { ...state.player },
    yarns: cloneCoords(state.yarns),
    moveCount: state.moveCount,
    pushCount: state.pushCount,
  };

  return {
    ...state,
    player,
    yarns: cloneCoords(yarns),
    moveCount,
    pushCount,
    history: [...state.history, snapshot],
    tileViews: buildTileViews(state.stage, player, yarns),
  };
}

function buildTileViews(stage: ParsedStage, player: Coord, yarns: Coord[]): TileView[] {
  const tiles = stage.baseTiles.map<TileView>((tile) => ({ kind: tile }));

  yarns.forEach((yarn) => {
    const index = toIndex(stage.width, yarn);
    tiles[index] = {
      kind: getBaseTile(stage, yarn) === "goal" ? "yarn-on-goal" : "yarn",
    };
  });

  const playerIndex = toIndex(stage.width, player);
  tiles[playerIndex] = {
    kind: getBaseTile(stage, player) === "goal" ? "player-on-goal" : "player",
  };

  return tiles;
}

function getBaseTile(stage: ParsedStage, coord: Coord): BaseTile {
  return stage.baseTiles[toIndex(stage.width, coord)] ?? "wall";
}

function addCoord(left: Coord, right: Coord): Coord {
  return { x: left.x + right.x, y: left.y + right.y };
}

function findCoordIndex(coords: Coord[], target: Coord): number {
  return coords.findIndex((coord) => coord.x === target.x && coord.y === target.y);
}

function cloneCoords(coords: Coord[]): Coord[] {
  return coords.map((coord) => ({ ...coord }));
}

function toIndex(width: number, coord: Coord): number {
  return coord.y * width + coord.x;
}
