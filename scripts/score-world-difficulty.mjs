import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const difficultyBaseScore = {
  intro: 0,
  easy: 10,
  medium: 20,
  hard: 35,
  expert: 50,
};

const directionOffsets = {
  U: [0, -1],
  D: [0, 1],
  L: [-1, 0],
  R: [1, 0],
};

async function main() {
  const targetDir =
    process.argv[2] ??
    path.join(process.cwd(), "data", "pipeline", "approved");

  const approvedFiles = (await fs.readdir(targetDir))
    .filter((entry) => entry.endsWith(".approved.json"))
    .sort();

  const worldReports = [];
  for (const fileName of approvedFiles) {
    const filePath = path.join(targetDir, fileName);
    const parsed = JSON.parse(await fs.readFile(filePath, "utf8"));
    worldReports.push(scoreWorld(parsed));
  }

  const ordering = buildOrderingAssessment(worldReports);
  const report = {
    generatedAt: new Date().toISOString(),
    worlds: worldReports,
    ordering,
  };

  const outputPath = path.join(
    process.cwd(),
    "data",
    "pipeline",
    "world-difficulty-report.json",
  );
  await fs.writeFile(outputPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
}

function scoreWorld(world) {
  const stageReports = world.stages.map(scoreStage);
  const totalScore = stageReports.reduce((sum, stage) => sum + stage.difficultyScore, 0);
  const averageScore = totalScore / Math.max(stageReports.length, 1);

  return {
    worldId: world.worldId,
    worldLabel: world.worldLabel,
    constraintFamily: world.constraintFamily,
    totalScore,
    averageScore,
    stageReports,
  };
}

function scoreStage(stage) {
  const width = stage.grid[0]?.length ?? 0;
  const height = stage.grid.length;
  const area = width * height;
  const boxCount = countBoxes(stage.grid);
  const solution = stage.solutionSet.canonicalSolution;
  const moveCount = solution.length;
  const pushCount = countPushes(stage.grid, solution);
  const density = area === 0 ? 0 : boxCount / area;

  const sizeScore = Math.round(area * 0.4);
  const moveScore = Math.round(moveCount * 0.7);
  const pushScore = pushCount * 3;
  const boxScore = boxCount * 6;
  const densityPenalty = Math.round(density * 10);
  const declaredDifficultyScore = difficultyBaseScore[stage.difficulty] ?? 0;

  const difficultyScore =
    declaredDifficultyScore + sizeScore + moveScore + pushScore + boxScore - densityPenalty;

  return {
    stageId: stage.id,
    name: stage.name,
    declaredDifficulty: stage.difficulty,
    width,
    height,
    area,
    boxCount,
    moveCount,
    pushCount,
    density,
    difficultyScore,
  };
}

function buildOrderingAssessment(worldReports) {
  const pairs = [];
  for (let index = 1; index < worldReports.length; index += 1) {
    const previous = worldReports[index - 1];
    const current = worldReports[index];
    pairs.push({
      previousWorldId: previous.worldId,
      currentWorldId: current.worldId,
      previousAverageScore: previous.averageScore,
      currentAverageScore: current.averageScore,
      passes:
        current.averageScore > previous.averageScore &&
        current.totalScore > previous.totalScore,
    });
  }

  return {
    monotonicIncreasing: pairs.every((pair) => pair.passes),
    pairs,
  };
}

function countBoxes(grid) {
  return grid.reduce(
    (sum, row) =>
      sum +
      [...row].filter((cell) => cell === "Y" || cell === "*").length,
    0,
  );
}

function countPushes(grid, solution) {
  const width = grid[0]?.length ?? 0;
  const walls = new Set();
  const yarns = [];
  let player = null;

  grid.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      const index = toIndex(width, x, y);
      if (cell === "#") {
        walls.add(index);
      }
      if (cell === "P" || cell === "+") {
        player = index;
      }
      if (cell === "Y" || cell === "*") {
        yarns.push(index);
      }
    });
  });

  if (player === null) {
    return 0;
  }

  let pushes = 0;
  let currentPlayer = player;
  let currentYarns = yarns.slice();

  for (const token of solution) {
    const offset = directionOffsets[token];
    if (offset === undefined) {
      continue;
    }

    const [dx, dy] = offset;
    const playerX = currentPlayer % width;
    const playerY = Math.floor(currentPlayer / width);
    const nextPlayer = toIndex(width, playerX + dx, playerY + dy);
    const yarnIndex = currentYarns.indexOf(nextPlayer);

    if (yarnIndex !== -1) {
      const yarnTarget = toIndex(width, playerX + dx * 2, playerY + dy * 2);
      if (!walls.has(yarnTarget) && !currentYarns.includes(yarnTarget)) {
        currentYarns[yarnIndex] = yarnTarget;
        pushes += 1;
      }
    }

    currentPlayer = nextPlayer;
  }

  return pushes;
}

function toIndex(width, x, y) {
  return y * width + x;
}

await main();
