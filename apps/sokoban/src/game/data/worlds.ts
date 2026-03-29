import type { ParsedStage, StageDefinition, WorldDefinition } from "../core/types";
import { validateStage } from "../validation/levels";
import { generatedWorlds } from "./generated/worlds.generated";

const fallbackWorlds: WorldDefinition[] = [
  {
    id: "world-1",
    name: "Living Room",
    description: "Warm-up puzzles in a cozy room with easy sightlines.",
    theme: "living-room",
    highConcept: "Open the room and learn the first clean pushes.",
    learningGoal: "Teach first cushion placement and simple corridor awareness.",
    bossStageId: "1-2",
    stages: [
      {
        id: "1-1",
        name: "First Cushion",
        solution: "U",
        grid: ["#####", "#.G.#", "#.Y.#", "#.P.#", "#####"],
        difficulty: "intro",
        role: "intro",
        coreQuestion: "Can you line up the first direct push?",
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
        difficulty: "easy",
        role: "boss",
        coreQuestion: "Can you keep one corner open before committing to the cushion?",
      },
    ],
  },
  {
    id: "world-2",
    name: "Bedroom",
    description: "A tighter space with a second yarn ball to organize.",
    theme: "bedroom",
    highConcept: "Small furniture lanes force cleaner order decisions.",
    learningGoal: "Introduce multi-yarn handling in a more constrained room.",
    bossStageId: "2-2",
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
        difficulty: "easy",
        role: "ramp",
        coreQuestion: "Which yarn should claim the open lane first?",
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
        difficulty: "medium",
        role: "boss",
        coreQuestion: "Can you manage the bedside corner without sealing it?",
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
