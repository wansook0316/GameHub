import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

async function main() {
  const proposalPath = process.argv[2];
  if (proposalPath === undefined) {
    throw new Error(
      "Usage: npm run preview:world -- <path-to-world-proposal.json>",
    );
  }

  const absoluteProposalPath = path.resolve(process.cwd(), proposalPath);
  const proposal = JSON.parse(await fs.readFile(absoluteProposalPath, "utf8"));

  const world = {
    id: proposal.brief.worldId,
    name: proposal.brief.worldName,
    description: `[PREVIEW] ${proposal.brief.highConcept}`,
    theme: proposal.brief.constraintFamily,
    highConcept: proposal.brief.highConcept,
    learningGoal: proposal.brief.worldLearningGoal,
    bossStageId:
      proposal.stages.find((stage) => stage.role === "boss")?.candidateId ?? undefined,
    stages: proposal.stages
      .slice()
      .sort((left, right) => left.slot - right.slot)
      .map((stage) => ({
        id: stage.candidateId,
        name: stage.name,
        grid: stage.grid,
        solution: stage.canonicalSolution ?? "",
        difficulty: stage.difficulty,
        role: stage.role,
        coreQuestion: stage.intendedCoreQuestion,
      })),
  };

  const outputPath = path.join(
    process.cwd(),
    "src",
    "game",
    "data",
    "generated",
    "worlds.generated.ts",
  );

  const content = `import type { WorldDefinition } from "../../core/types";

export const generatedWorlds: WorldDefinition[] = ${JSON.stringify([world], null, 2)} as WorldDefinition[];
`;

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, content, "utf8");
  process.stdout.write(`${outputPath}\n`);
}

await main();
