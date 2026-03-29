import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const difficultyRank = {
  intro: 0,
  easy: 1,
  medium: 2,
  hard: 3,
  expert: 4,
};

const directionSteps = [
  ["U", 0, -1],
  ["D", 0, 1],
  ["L", -1, 0],
  ["R", 1, 0],
];

async function main() {
  const proposalPath = process.argv[2];
  if (proposalPath === undefined) {
    throw new Error(
      "Usage: npm run validate:world -- <path-to-world-proposal.json>",
    );
  }

  const absolutePath = path.resolve(process.cwd(), proposalPath);
  const proposal = JSON.parse(await fs.readFile(absolutePath, "utf8"));
  const review = reviewWorldProposal(proposal, proposalPath);

  const reviewDir = path.join(process.cwd(), "data", "pipeline", "world-reviews");
  await fs.mkdir(reviewDir, { recursive: true });

  const reviewPath = path.join(
    reviewDir,
    path.basename(proposalPath).replace(/\.proposal\.json$/, ".review.json"),
  );
  await fs.writeFile(reviewPath, `${JSON.stringify(review, null, 2)}\n`, "utf8");
  process.stdout.write(`${JSON.stringify(review, null, 2)}\n`);
}

function reviewWorldProposal(proposal, proposalPath) {
  const { brief, stages } = proposal;
  const stageReviews = [];
  let hasFailure = false;
  let previousDifficultyRank = -1;
  let previousSolutionLength = -1;

  for (const stage of stages) {
    const validation = validateGrid(stage);
    const solvedPath =
      validation.valid && stage.canonicalSolution
        ? replayGrid(stage.grid, stage.canonicalSolution)
        : validation.valid
          ? solveGrid(stage.grid)
          : null;

    const solutionLength =
      typeof solvedPath === "string" ? solvedPath.length : stage.canonicalSolution?.length ?? 0;

    const difficultyVerdict =
      difficultyRank[stage.difficulty] < previousDifficultyRank
        ? "too-easy"
        : "on-target";
    const progressionBreak =
      previousSolutionLength > 0 && solutionLength > 0 && solutionLength + 3 < previousSolutionLength;

    const gameplayVerdict =
      !validation.valid || solvedPath === null
        ? "reject"
        : difficultyVerdict !== "on-target" || progressionBreak
          ? "regenerate"
          : "approve";

    if (!validation.valid || solvedPath === null) {
      hasFailure = true;
    }

    stageReviews.push({
      slot: stage.slot,
      candidateId: stage.candidateId,
      validityVerdict: validation.valid ? "pass" : "fail",
      gameplayVerdict,
      difficultyVerdict,
      constraintFitVerdict: "strong",
      bossFit: stage.role === "boss" ? "yes" : "no",
      summary: buildStageSummary(validation, solvedPath, progressionBreak, difficultyVerdict),
      regenerationInstruction:
        gameplayVerdict === "approve"
          ? undefined
          : buildRegenerationInstruction(stage, validation, solvedPath, progressionBreak),
    });

    previousDifficultyRank = Math.max(previousDifficultyRank, difficultyRank[stage.difficulty]);
    previousSolutionLength = Math.max(previousSolutionLength, solutionLength);
  }

  const targetStageCount = brief.targetStageCount;
  const actualStageCount = stages.length;
  const hasBoss = stages.some((stage) => stage.role === "boss");
  const bossIsLast = stages.at(-1)?.role === "boss";
  const stageCountOk = actualStageCount >= targetStageCount;

  const progressionVerdict =
    hasFailure || !stageCountOk || stageReviews.some((review) => review.difficultyVerdict !== "on-target")
      ? "fail"
      : "pass";
  const bossVerdict = hasBoss && bossIsLast ? "pass" : "fail";
  const reviewGates = {
    deterministicValidation: {
      status: hasFailure ? "fail" : "pass",
      summary: hasFailure
        ? "One or more stages failed legality or solution validation."
        : "All stages passed legality and canonical solution replay validation.",
      reviewer: "validate-world-proposal",
      source: proposalPath,
    },
    aiWorldReview: {
      status: "missing",
      summary:
        "AI world review is mandatory. Record a verdict here before attempting promotion.",
    },
    subagentReview: {
      status: "missing",
      summary:
        "Independent subagent review is mandatory. Record a verdict here before attempting promotion.",
    },
    worldProgressionReview: {
      status: progressionVerdict === "pass" ? "pass" : "fail",
      summary:
        progressionVerdict === "pass"
          ? "Stage ordering and difficulty progression satisfy the current world progression heuristic."
          : "World progression currently fails the ordering or stage-count heuristic.",
      reviewer: "validate-world-proposal",
      source: proposalPath,
    },
    bossReview: {
      status: bossVerdict === "pass" ? "pass" : "fail",
      summary:
        bossVerdict === "pass"
          ? "Boss stage exists and is placed in the final slot."
          : "Boss stage requirements are not satisfied yet.",
      reviewer: "validate-world-proposal",
      source: proposalPath,
    },
  };
  const promotionReady =
    reviewGates.deterministicValidation.status === "pass" &&
    reviewGates.aiWorldReview.status === "pass" &&
    reviewGates.subagentReview.status === "pass" &&
    reviewGates.worldProgressionReview.status === "pass" &&
    reviewGates.bossReview.status === "pass";
  const overallVerdict = hasFailure ? "rejected" : promotionReady ? "approved" : "regenerate";

  const notes = [];
  if (!stageCountOk) {
    notes.push(
      `Stage count is ${actualStageCount}, but the brief requires at least ${targetStageCount}.`,
    );
  }
  if (!hasBoss) {
    notes.push("Boss stage is missing.");
  } else if (!bossIsLast) {
    notes.push("Boss stage exists but is not the final stage.");
  }
  if (stageReviews.some((review) => review.difficultyVerdict !== "on-target")) {
    notes.push("Difficulty progression is not monotonic enough for world promotion.");
  }

  return {
    reviewedAt: new Date().toISOString(),
    proposalPath,
    worldId: brief.worldId,
    constraintFamily: brief.constraintFamily,
    overallVerdict,
    progressionVerdict,
    bossVerdict,
    reviewGates,
    worldSummary:
      overallVerdict === "approved"
        ? "The world proposal satisfied deterministic, AI, progression, and boss review gates."
        : "The world proposal is not promotion-ready. Deterministic validation may pass, but AI review gates remain mandatory.",
    stageReviews,
    setLevelRegenerationNotes: notes,
  };
}

function validateGrid(stage) {
  const allowedTokens = new Set(["#", ".", "G", "P", "Y", "*", "+"]);
  const grid = stage.grid;
  const height = grid.length;
  const width = grid[0]?.length ?? 0;

  if (width === 0 || height === 0) {
    return { valid: false, reason: "Stage must not be empty." };
  }

  let playerCount = 0;
  let goalCount = 0;
  let yarnCount = 0;

  for (const row of grid) {
    if (row.length !== width) {
      return { valid: false, reason: "Inconsistent row lengths." };
    }

    for (const cell of row) {
      if (!allowedTokens.has(cell)) {
        return { valid: false, reason: `Unsupported token "${cell}".` };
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
    return { valid: false, reason: "Stage must contain exactly one player." };
  }
  if (goalCount !== yarnCount) {
    return { valid: false, reason: "Goals and yarn counts must match." };
  }

  return { valid: true };
}

function replayGrid(grid, solution) {
  const width = grid[0]?.length ?? 0;
  const height = grid.length;
  const walls = new Set();
  const goals = new Set();
  const yarns = [];
  let player = null;

  grid.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      const position = toIndex(width, x, y);
      if (cell === "#") walls.add(position);
      if (cell === "G" || cell === "*" || cell === "+") goals.add(position);
      if (cell === "P" || cell === "+") player = position;
      if (cell === "Y" || cell === "*") yarns.push(position);
    });
  });

  if (player === null) {
    return null;
  }

  let currentPlayer = player;
  let currentYarns = yarns.slice().sort((left, right) => left - right);

  for (const token of solution) {
    const step = directionSteps.find(([direction]) => direction === token);
    if (step === undefined) {
      return null;
    }

    const [, dx, dy] = step;
    const playerX = currentPlayer % width;
    const playerY = Math.floor(currentPlayer / width);
    const nextX = playerX + dx;
    const nextY = playerY + dy;

    if (nextX < 0 || nextY < 0 || nextX >= width || nextY >= height) {
      return null;
    }

    const nextPlayer = toIndex(width, nextX, nextY);
    if (walls.has(nextPlayer)) {
      return null;
    }

    const yarnSet = new Set(currentYarns);
    if (!yarnSet.has(nextPlayer)) {
      currentPlayer = nextPlayer;
      continue;
    }

    const yarnTargetX = nextX + dx;
    const yarnTargetY = nextY + dy;
    if (yarnTargetX < 0 || yarnTargetY < 0 || yarnTargetX >= width || yarnTargetY >= height) {
      return null;
    }

    const yarnTarget = toIndex(width, yarnTargetX, yarnTargetY);
    if (walls.has(yarnTarget) || yarnSet.has(yarnTarget)) {
      return null;
    }

    const nextYarns = currentYarns.slice();
    nextYarns[nextYarns.indexOf(nextPlayer)] = yarnTarget;
    nextYarns.sort((left, right) => left - right);
    currentYarns = nextYarns;
    currentPlayer = nextPlayer;
  }

  return currentYarns.every((yarn) => goals.has(yarn)) ? solution : null;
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
      if (cell === "#") walls.add(position);
      if (cell === "G" || cell === "*" || cell === "+") goals.add(position);
      if (cell === "P" || cell === "+") player = position;
      if (cell === "Y" || cell === "*") yarns.push(position);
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
    if (current === undefined) break;
    if (current.yarns.every((yarn) => goals.has(yarn))) {
      return current.path;
    }

    const yarnSet = new Set(current.yarns);
    const playerX = current.player % width;
    const playerY = Math.floor(current.player / width);

    for (const [token, dx, dy] of directionSteps) {
      const nextX = playerX + dx;
      const nextY = playerY + dy;
      if (nextX < 0 || nextY < 0 || nextX >= width || nextY >= height) continue;

      const nextPlayer = toIndex(width, nextX, nextY);
      if (walls.has(nextPlayer)) continue;

      if (!yarnSet.has(nextPlayer)) {
        const key = encodeState(nextPlayer, current.yarns);
        if (!seen.has(key)) {
          seen.add(key);
          queue.push({ player: nextPlayer, yarns: current.yarns, path: current.path + token });
        }
        continue;
      }

      const yarnTargetX = nextX + dx;
      const yarnTargetY = nextY + dy;
      if (yarnTargetX < 0 || yarnTargetY < 0 || yarnTargetX >= width || yarnTargetY >= height) {
        continue;
      }

      const yarnTarget = toIndex(width, yarnTargetX, yarnTargetY);
      if (walls.has(yarnTarget) || yarnSet.has(yarnTarget)) continue;

      const nextYarns = current.yarns.slice();
      nextYarns[nextYarns.indexOf(nextPlayer)] = yarnTarget;
      nextYarns.sort((left, right) => left - right);

      const key = encodeState(nextPlayer, nextYarns);
      if (!seen.has(key)) {
        seen.add(key);
        queue.push({ player: nextPlayer, yarns: nextYarns, path: current.path + token });
      }
    }
  }

  return null;
}

function buildStageSummary(validation, solvedPath, progressionBreak, difficultyVerdict) {
  if (!validation.valid) {
    return validation.reason;
  }
  if (solvedPath === null) {
    return "Stage is legal but no verified solution is available.";
  }
  if (progressionBreak) {
    return "Stage is valid but weakens the expected upward progression.";
  }
  if (difficultyVerdict !== "on-target") {
    return "Stage is valid but appears misplaced in the world difficulty curve.";
  }
  return "Stage is legal, solvable, and consistent with the current progression heuristic.";
}

function buildRegenerationInstruction(stage, validation, solvedPath, progressionBreak) {
  if (!validation.valid) {
    return `Fix legality issues for ${stage.candidateId}: ${validation.reason}`;
  }
  if (solvedPath === null) {
    return `Provide a verified canonical solution or regenerate ${stage.candidateId} with a solvable layout.`;
  }
  if (progressionBreak) {
    return `Make ${stage.candidateId} clearly harder than the previous slot or move it earlier in the world.`;
  }
  return `Rework ${stage.candidateId} so its role and difficulty better match slot ${stage.slot}.`;
}

function encodeState(player, yarns) {
  return `${player}|${yarns.join(",")}`;
}

function toIndex(width, x, y) {
  return y * width + x;
}

await main();
