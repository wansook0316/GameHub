import fs from "node:fs";
import process from "node:process";

const directionSteps = [
  ["U", 0, -1],
  ["D", 0, 1],
  ["L", -1, 0],
  ["R", 1, 0],
];

function main() {
  const targetPath = process.argv[2];
  if (targetPath === undefined) {
    throw new Error("Usage: npm run solve:stages -- <path-to-stage-json>");
  }

  const stages = JSON.parse(fs.readFileSync(targetPath, "utf8"));
  const stageList = Array.isArray(stages) ? stages : stages.stages;
  if (!Array.isArray(stageList)) {
    throw new Error("Expected a stage array or an object with a stages array.");
  }

  for (const stage of stageList) {
    const solution = solveStage(stage);
    console.log(`${stage.id}: ${solution ?? "UNSOLVED"}`);
  }
}

function solveStage(stage) {
  const width = stage.width ?? stage.grid[0]?.length ?? 0;
  const height = stage.height ?? stage.grid.length ?? 0;
  const walls = new Set();
  const goals = new Set();
  const yarns = [];
  let player = null;

  stage.grid.forEach((row, y) => {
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
    throw new Error(`Stage ${stage.id} is missing a player.`);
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

main();
