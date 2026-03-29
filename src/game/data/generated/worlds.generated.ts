import type { WorldDefinition } from "../../core/types";

export const generatedWorlds: WorldDefinition[] = [
  {
    "id": "world-1",
    "name": "Living Room",
    "description": "Curated entry set imported from Novoban and adapted as the first game world.",
    "theme": "living-room",
    "stages": [
      {
        "id": "1-1",
        "name": "Cozy Warm-Up",
        "grid": [
          "######",
          "#..###",
          "#..YP#",
          "#.*G.#",
          "##...#",
          "######"
        ],
        "solution": "DDLLULUURDLDRDRRUULRDDLLULUURD"
      },
      {
        "id": "1-2",
        "name": "Cushion Loop",
        "grid": [
          "######",
          "#..###",
          "#..###",
          "#..Y.#",
          "##*#G#",
          "#..P.#",
          "#....#",
          "#..###",
          "######"
        ],
        "solution": "LUULUURDDDDRRUULRDDLLLDDRULURRDRULLUULUURDD"
      },
      {
        "id": "1-3",
        "name": "Twin Yarn Hall",
        "grid": [
          "######",
          "#..###",
          "#..###",
          "#.P###",
          "#.YY.#",
          "#G..G#",
          "######"
        ],
        "solution": "LDDRUUDDRRULDLLUURDULUURDDLDDRRULULD"
      },
      {
        "id": "1-4",
        "name": "Bookshelf Turn",
        "grid": [
          "######",
          "#...##",
          "#G#Y##",
          "#..P.#",
          "#G.Y.#",
          "###..#",
          "######"
        ],
        "solution": "RDDLURULDLLUUURRDDLDLURRRDLL"
      },
      {
        "id": "1-5",
        "name": "Cabinet Shuffle",
        "grid": [
          "######",
          "#...##",
          "#GYYG#",
          "#.#..#",
          "#.P..#",
          "##...#",
          "######"
        ],
        "solution": "LUUURRDLRDRDDLLURDRUU"
      }
    ]
  }
] as WorldDefinition[];
