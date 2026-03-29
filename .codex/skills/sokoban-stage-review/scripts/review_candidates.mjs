import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const directionSteps = [
  ["U", 0, -1],
  ["D", 0, 1],
  ["L", -1, 0],
  ["R", 1, 0],
];

async function main() {
  const manifestPath = process.argv[2];

  if (manifestPath === undefined) {
    throw new Error(
      "Usage: node .codex/skills/sokoban-stage-review/scripts/review_candidates.mjs <candidate-manifest-path>",
    );
  }

  const absoluteManifestPath = path.resolve(process.cwd(), manifestPath);
  const manifest = JSON.parse(await fs.readFile(absoluteManifestPath, "utf8"));

  const report = {
    manifestPath,
    reviewedAt: new Date().toISOString(),
    constraintFamily: manifest.constraintFamily,
    difficulty: manifest.difficulty,
    worldId: manifest.worldId,
    results: manifest.candidates.map((candidate) => reviewCandidate(manifest, candidate)),
  };

  const reportDir = path.join(process.cwd(), "data", "pipeline", "reviews");
  await fs.mkdir(reportDir, { recursive: true });

  const reportFileName = path.basename(manifestPath).replace(/\.json$/, ".review.json");
  const reportPath = path.join(reportDir, reportFileName);
  await fs.writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");

  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
}

function reviewCandidate(manifest, candidate) {
  const issues = [];
  const parsedStage = validateCandidateGrid(manifest.worldId, candidate, issues);

  const solvedPath = parsedStage === null ? null : solveGrid(candidate.grid);
  if (parsedStage !== null && solvedPath === null) {
    issues.push("Solver could not find a solution.");
  }

  return {
    candidateId: candidate.candidateId,
    name: candidate.name,
    intendedCoreQuestion: candidate.intendedCoreQuestion,
    valid: issues.length === 0,
    solverFound: solvedPath !== null,
    solutionLength: solvedPath?.length ?? null,
    issues,
  };
}

function validateCandidateGrid(worldId, candidate, issues) {
  const allowedTokens = new Set(["#", ".", "G", "P", "Y", "*", "+"]);
  const grid = candidate.grid;
  const height = grid.length;
  const width = grid[0]?.length ?? 0;

  if (width === 0 || height === 0) {
    issues.push(`Stage ${candidate.candidateId} must not be empty.`);
    return null;
  }

  let playerCount = 0;
  let goalCount = 0;
  let yarnCount = 0;

  for (const row of grid) {
    if (row.length !== width) {
      issues.push(`Stage ${candidate.candidateId} has inconsistent row lengths.`);
      return null;
    }

    for (const cell of row) {
      if (!allowedTokens.has(cell)) {
        issues.push(
          `Stage ${candidate.candidateId} contains unsupported token "${cell}".`,
        );
        return null;
      }

      if (cell === "P" || cell === "+") {
        playerCount += 1;
      }

      if (cell === "G" || cell === "*" || cell === "+") {
        goalCount += 1;
      }

      if (cell === "Y" || cell === "*") {
        yarnCount += 1;
      }
    }
  }

  if (playerCount !== 1) {
    issues.push(`Stage ${candidate.candidateId} must contain exactly one player.`);
  }

  if (goalCount !== yarnCount) {
    issues.push(
      `Stage ${candidate.candidateId} must contain the same number of goals and yarns.`,
    );
  }

  if (issues.length > 0) {
    return null;
  }

  return {
    worldId,
    id: candidate.candidateId,
    name: candidate.name,
    width,
    height,
  };
}

function solveGrid(grid) {
  const width = grid[0]?.length ?? 0;
  const height = grid.length;
  const walls = new Set();
  const goals = new Set();
  const yarns = [];
  let player = null;

  grid.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      const position = toIndex(width, x, y);

      if (cell === "#") {
        walls.add(position);
      }
      if (cell === "G" || cell === "*" || cell === "+") {
        goals.add(position);
      }
      if (cell === "P" || cell === "+") {
        player = position;
      }
      if (cell === "Y" || cell === "*") {
        yarns.push(position);
      }
    });
  });

  if (player === null) {
    return null;
  }

  const start = {
    player,
    yarns: yarns.slice().sort((left, right) => left - right),
    path: "",
  };

  const queue = [start];
  const seen = new Set([encodeState(start.player, start.yarns)]);

  while (queue.length > 0) {
    const current = queue.shift();
    if (current === undefined) {
      break;
    }

    if (current.yarns.every((yarn) => goals.has(yarn))) {
      return current.path;
    }

    const yarnSet = new Set(current.yarns);
    const playerX = current.player % width;
    const playerY = Math.floor(current.player / width);

    for (const [token, dx, dy] of directionSteps) {
      const nextX = playerX + dx;
      const nextY = playerY + dy;
      if (nextX < 0 || nextY < 0 || nextX >= width || nextY >= height) {
        continue;
      }

      const nextPlayer = toIndex(width, nextX, nextY);
      if (walls.has(nextPlayer)) {
        continue;
      }

      if (!yarnSet.has(nextPlayer)) {
        const key = encodeState(nextPlayer, current.yarns);
        if (!seen.has(key)) {
          seen.add(key);
          queue.push({
            player: nextPlayer,
            yarns: current.yarns,
            path: current.path + token,
          });
        }
        continue;
      }

      const yarnTargetX = nextX + dx;
      const yarnTargetY = nextY + dy;
      if (
        yarnTargetX < 0 ||
        yarnTargetY < 0 ||
        yarnTargetX >= width ||
        yarnTargetY >= height
      ) {
        continue;
      }

      const yarnTarget = toIndex(width, yarnTargetX, yarnTargetY);
      if (walls.has(yarnTarget) || yarnSet.has(yarnTarget)) {
        continue;
      }

      const nextYarns = current.yarns.slice();
      const movedIndex = nextYarns.indexOf(nextPlayer);
      nextYarns[movedIndex] = yarnTarget;
      nextYarns.sort((left, right) => left - right);

      const key = encodeState(nextPlayer, nextYarns);
      if (!seen.has(key)) {
        seen.add(key);
        queue.push({
          player: nextPlayer,
          yarns: nextYarns,
          path: current.path + token,
        });
      }
    }
  }

  return null;
}

function encodeState(player, yarns) {
  return `${player}|${yarns.join(",")}`;
}

function toIndex(width, x, y) {
  return y * width + x;
}

await main();
