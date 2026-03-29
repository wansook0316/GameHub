import fs from "node:fs/promises";
import path from "node:path";

async function main() {
  const rootDir = process.cwd();
  const curatedDir = path.join(rootDir, "data", "external", "letslogic", "curated");
  const pipelineApprovedDir = path.join(rootDir, "data", "pipeline", "approved");
  const outputPath = path.join(
    rootDir,
    "src",
    "game",
    "data",
    "generated",
    "worlds.generated.ts",
  );

  const pipelineWorlds = await loadPipelineWorlds(pipelineApprovedDir);
  const rawWorlds =
    pipelineWorlds.length > 0 ? pipelineWorlds : await loadCuratedWorlds(curatedDir);

  const content = `import type { WorldDefinition } from "../../core/types";

export const generatedWorlds: WorldDefinition[] = ${JSON.stringify(rawWorlds, null, 2)} as WorldDefinition[];
`;

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, content, "utf8");
}

async function loadPipelineWorlds(directoryPath) {
  const entries = await readApprovedEntries(directoryPath);

  return Promise.all(
    entries.map(async (fileName) => {
      const filePath = path.join(directoryPath, fileName);
      const parsed = JSON.parse(await fs.readFile(filePath, "utf8"));

      return {
        id: parsed.worldId,
        name: parsed.worldLabel ?? getConstraintFamilyLabel(parsed.constraintFamily),
        description: `${getConstraintFamilyLabel(parsed.constraintFamily)}: ${parsed.reviewSummary}`,
        theme: parsed.constraintFamily,
        highConcept: parsed.themeDirection ?? parsed.reviewSummary,
        learningGoal: parsed.worldLearningGoal ?? parsed.reviewSummary,
        bossStageId: parsed.bossStageId,
        stages: parsed.stages.map((stage) => ({
          id: stage.id,
          name: stage.name,
          grid: stage.grid,
          solution: stage.solutionSet.canonicalSolution,
          difficulty: stage.difficulty,
          role: stage.role ?? inferStageRole(stage),
          coreQuestion: stage.coreQuestion,
        })),
      };
    }),
  );
}

async function loadCuratedWorlds(directoryPath) {
  const entries = await readApprovedEntries(directoryPath);
  const approvedSets = [];

  for (const fileName of entries) {
    const filePath = path.join(directoryPath, fileName);
    const parsed = JSON.parse(await fs.readFile(filePath, "utf8"));
    approvedSets.push(parsed);
  }

  return approvedSets.map((set) => ({
    id: set.worldId,
    name: set.title,
    description: set.description,
    theme: set.theme,
    highConcept: set.description,
    learningGoal: set.description,
    bossStageId: set.stages.at(-1)?.id,
    stages: set.stages.map((stage) => ({
      id: stage.id,
      name: stage.name,
      grid: stage.grid,
      solution: stage.canonicalSolution,
      role: stage.id === set.stages.at(-1)?.id ? "boss" : "ramp",
    })),
  }));
}

async function readApprovedEntries(directoryPath) {
  try {
    const entries = await fs.readdir(directoryPath);
    return entries.filter((entry) => entry.endsWith(".approved.json")).sort();
  } catch {
    return [];
  }
}

function getConstraintFamilyLabel(constraintFamily) {
  switch (constraintFamily) {
    case "open-space-ordering":
      return "Open Space Ordering";
    case "corridor-pressure":
      return "Corridor Pressure";
    case "goal-commitment":
      return "Goal Commitment";
    case "multi-box-prioritization":
      return "Multi-Box Prioritization";
    case "repositioning-puzzle":
      return "Repositioning Puzzle";
    case "dense-room-planning":
      return "Dense Room Planning";
    default:
      return constraintFamily;
  }
}

function inferStageRole(stage) {
  if (Array.isArray(stage.teachingNotes)) {
    const roleNote = stage.teachingNotes.find((note) => note.startsWith("World role: "));
    if (typeof roleNote === "string") {
      return roleNote.replace("World role: ", "");
    }
  }

  return "ramp";
}

await main();
