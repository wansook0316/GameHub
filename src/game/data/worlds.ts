import type { ParsedStage, StageDefinition, WorldDefinition } from "../core/types";
import { validateStage } from "../validation/levels";
import { generatedWorlds } from "./generated/worlds.generated";

const fallbackWorlds: WorldDefinition[] = [
  {
    id: "world-1",
    name: "Living Room",
    description: "Warm-up puzzles in a cozy room with easy sightlines.",
    theme: "living-room",
    stages: [
      {
        id: "1-1",
        name: "First Cushion",
        solution: "U",
        grid: ["#####", "#.G.#", "#.Y.#", "#.P.#", "#####"],
      },
      {
        id: "1-2",
        name: "Sofa Corner",
        solution: "RUU",
        grid: [
          "#######",
          "#..G..#",
          "#..Y..#",
          "#.#...#",
          "#.P...#",
          "#######",
        ],
      },
    ],
  },
  {
    id: "world-2",
    name: "Bedroom",
    description: "A tighter space with a second yarn ball to organize.",
    theme: "bedroom",
    stages: [
      {
        id: "2-1",
        name: "Twin Cushions",
        solution: "UDRRU",
        grid: [
          "########",
          "#..G.G.#",
          "#..Y.Y.#",
          "#..P...#",
          "########",
        ],
      },
      {
        id: "2-2",
        name: "Bedside Shuffle",
        solution: "RUU",
        grid: [
          "#######",
          "#..G..#",
          "#..Y..#",
          "#.....#",
          "#.P.#.#",
          "#######",
        ],
      },
    ],
  },
];

const rawWorlds = generatedWorlds.length > 0 ? generatedWorlds : fallbackWorlds;

export const worlds = rawWorlds.map((world) => ({
  ...world,
  stages: world.stages.map((stage) => validateStage(world.id, stage)),
}));

export function getAllStages(): ParsedStage[] {
  return worlds.flatMap((world) => world.stages);
}

export type { StageDefinition, WorldDefinition };
