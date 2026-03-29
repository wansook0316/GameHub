export type Direction = "up" | "down" | "left" | "right";

export type Coord = {
  x: number;
  y: number;
};

export type BaseTile = "wall" | "floor" | "goal";

export type TileViewKind =
  | "wall"
  | "floor"
  | "goal"
  | "player"
  | "player-on-goal"
  | "yarn"
  | "yarn-on-goal";

export type TileView = {
  kind: TileViewKind;
};

export type ParsedStage = {
  id: string;
  name: string;
  worldId: string;
  grid: string[];
  difficulty?: string;
  role?: "intro" | "ramp" | "twist" | "boss";
  coreQuestion?: string;
  width: number;
  height: number;
  baseTiles: BaseTile[];
  playerStart: Coord;
  yarnStarts: Coord[];
  solution: string;
};

export type StageDefinition = {
  id: string;
  name: string;
  grid: string[];
  solution: string;
  difficulty?: string;
  role?: "intro" | "ramp" | "twist" | "boss";
  coreQuestion?: string;
};

export type WorldDefinition = {
  id: string;
  name: string;
  description: string;
  theme: string;
  highConcept?: string;
  learningGoal?: string;
  bossStageId?: string;
  stages: StageDefinition[];
};

export type GameState = {
  stage: ParsedStage;
  width: number;
  height: number;
  player: Coord;
  yarns: Coord[];
  moveCount: number;
  pushCount: number;
  history: ReadonlyArray<Snapshot>;
  tileViews: TileView[];
};

export type Snapshot = {
  player: Coord;
  yarns: Coord[];
  moveCount: number;
  pushCount: number;
};
