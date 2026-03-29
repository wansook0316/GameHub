import type { WorldDefinition } from "../../core/types";

export const generatedWorlds: WorldDefinition[] = [
  {
    "id": "world-1",
    "name": "World 1",
    "description": "Corridor Pressure: 첫 월드. 좁은 공간을 막지 않도록 먼저 정리해야 하는 판단을 배우는 쉬운~중간 난이도 세트.",
    "theme": "corridor-pressure",
    "highConcept": "첫 월드. 좁은 공간을 막지 않도록 먼저 정리해야 하는 판단을 배우는 쉬운~중간 난이도 세트.",
    "learningGoal": "첫 월드. 좁은 공간을 막지 않도록 먼저 정리해야 하는 판단을 배우는 쉬운~중간 난이도 세트.",
    "stages": [
      {
        "id": "1-1",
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
        "solution": "LUUURRDLRDRDDLLURDRUU",
        "difficulty": "easy",
        "role": "intro",
        "coreQuestion": "병목을 막지 않으려면 어느 실타래를 먼저 정리해야 하는가"
      },
      {
        "id": "1-2",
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
        "solution": "RDDLURULDLLUUURRDDLDLURRRDLL",
        "difficulty": "easy",
        "role": "ramp",
        "coreQuestion": "회전 공간을 남기려면 어느 쪽을 먼저 처리해야 하는가"
      },
      {
        "id": "1-3",
        "name": "Hallway Split",
        "grid": [
          "#######",
          "#..####",
          "#.G...#",
          "#.PYY.#",
          "##..###",
          "##G.###",
          "##..###",
          "#######"
        ],
        "solution": "URDURRDLLDLDDRUULULUURDDDRURUL",
        "difficulty": "medium",
        "role": "twist",
        "coreQuestion": "가운데 통로를 살리려면 두 실타래를 어떤 순서로 움직여야 하는가"
      },
      {
        "id": "1-4",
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
        "solution": "LDDRUUDDRRULDLLUURDULUURDDLDDRRULULD",
        "difficulty": "medium",
        "role": "ramp",
        "coreQuestion": "이 하단 통로를 열어 두려면 무엇을 먼저 움직여야 하는가"
      },
      {
        "id": "1-5",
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
        "solution": "LUULUURDDDDRRUULRDDLLLDDRULURRDRULLUULUURDD",
        "difficulty": "hard",
        "role": "boss",
        "coreQuestion": "지금 목표를 확정해도 통로를 계속 유지할 수 있는가"
      }
    ]
  },
  {
    "id": "world-2",
    "name": "World 2",
    "description": "Corridor Pressure: 둘째 월드. 더 큰 맵, 긴 해법, 강한 통로 압박을 통해 첫 월드보다 확실히 어려운 세트.",
    "theme": "corridor-pressure",
    "highConcept": "둘째 월드. 더 큰 맵, 긴 해법, 강한 통로 압박을 통해 첫 월드보다 확실히 어려운 세트.",
    "learningGoal": "둘째 월드. 더 큰 맵, 긴 해법, 강한 통로 압박을 통해 첫 월드보다 확실히 어려운 세트.",
    "stages": [
      {
        "id": "2-1",
        "name": "Split Commitment",
        "grid": [
          "#########",
          "###...###",
          "###PYG..#",
          "#..*#...#",
          "#...YG.##",
          "#####..##",
          "#########"
        ],
        "solution": "RURDRDDLLLULLDRRRRDRUURULLDUULLDR",
        "difficulty": "hard",
        "role": "intro",
        "coreQuestion": "둘로 갈라진 좁은 공간 중 어느 쪽을 먼저 열어야 전체 동선이 살아남는가"
      },
      {
        "id": "2-2",
        "name": "Narrow Return",
        "grid": [
          "########",
          "##..####",
          "#......#",
          "#.GG#Y.#",
          "###..Y.#",
          "#####P.#",
          "########"
        ],
        "solution": "RULURULLLDDRLULLURURDRRDRDDLUURULLLULD",
        "difficulty": "hard",
        "role": "ramp",
        "coreQuestion": "우회 여지가 적은 복도에서 어떤 순서로 되돌아와야 하는가"
      },
      {
        "id": "2-3",
        "name": "Sealed Turn",
        "grid": [
          "########",
          "####...#",
          "####...#",
          "#G*...##",
          "#.Y#..##",
          "#P.#..##",
          "########"
        ],
        "solution": "UURRRDRULLLLDDRULURRRUURRDLULDRDLDDRUULLLRRUURRDLULDRDLL",
        "difficulty": "hard",
        "role": "twist",
        "coreQuestion": "코너와 막다른 길을 오가며 통로를 어떤 순서로 열고 닫아야 하는가"
      },
      {
        "id": "2-4",
        "name": "Back Hall Transfer",
        "grid": [
          "##########",
          "#####...##",
          "#####.#.##",
          "#..#.Y...#",
          "#...Y..#.#",
          "#.GG.#...#",
          "###P.#####",
          "###..#####",
          "##########"
        ],
        "solution": "UURURUURRDDLDLLLDLLUURDLDRURRRURRUULLDDRDLLLDLLUURDRDRDDLU",
        "difficulty": "expert",
        "role": "ramp",
        "coreQuestion": "큰 맵의 여러 좁은 통로를 건너며 두 실타래를 어떤 순서로 이송해야 하는가"
      },
      {
        "id": "2-5",
        "name": "Three-Yarn Squeeze",
        "grid": [
          "########",
          "###..###",
          "#....###",
          "#...G###",
          "###.#PG#",
          "###.YY.#",
          "###..Y.#",
          "###G.###",
          "########"
        ],
        "solution": "RDDLLDLUUUURUULDRDLDDDRRRUULDRDLLDLUUUURUULDDULLDRRDDDURRDRU",
        "difficulty": "expert",
        "role": "boss",
        "coreQuestion": "어떤 순서로 복도를 열고 닫아야 세 실타래가 모두 풀리는가"
      }
    ]
  }
] as WorldDefinition[];
