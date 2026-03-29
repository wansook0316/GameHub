import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

async function main() {
  const proposalPath = process.argv[2];
  const reviewPath = process.argv[3];

  if (proposalPath === undefined || reviewPath === undefined) {
    throw new Error(
      "Usage: npm run promote:world -- <proposal-path> <review-path>",
    );
  }

  const absoluteProposalPath = path.resolve(process.cwd(), proposalPath);
  const absoluteReviewPath = path.resolve(process.cwd(), reviewPath);
  const proposal = JSON.parse(await fs.readFile(absoluteProposalPath, "utf8"));
  const review = JSON.parse(await fs.readFile(absoluteReviewPath, "utf8"));
  const gates = review.reviewGates ?? {};

  if (review.proposalPath !== undefined && review.proposalPath !== proposalPath) {
    throw new Error(
      `Review manifest does not match proposal path. Expected ${proposalPath}, received ${review.proposalPath}`,
    );
  }

  if (review.overallVerdict !== "approved") {
    throw new Error(
      `World review verdict must be approved before promotion. Current verdict: ${review.overallVerdict}`,
    );
  }

  const requiredGateNames = [
    "deterministicValidation",
    "aiWorldReview",
    "subagentReview",
    "worldProgressionReview",
    "bossReview",
  ];

  for (const gateName of requiredGateNames) {
    const gate = gates[gateName];
    if (gate?.status !== "pass") {
      throw new Error(
        `World promotion requires ${gateName} to pass. Current status: ${gate?.status ?? "missing"}`,
      );
    }
  }

  const approvedManifest = {
    worldId: proposal.brief.worldId,
    worldLabel: proposal.brief.worldName,
    constraintFamily: proposal.brief.constraintFamily,
    reviewedAt: review.reviewedAt,
    reviewSummary: review.worldSummary,
    worldLearningGoal: proposal.brief.worldLearningGoal,
    themeDirection: proposal.brief.themeDirection,
    stageCount: proposal.stages.length,
    bossStageId:
      proposal.stages.find((stage) => stage.role === "boss")?.candidateId.replace(
        `${proposal.brief.worldId}-proposal-`,
        `${proposal.brief.worldId}-`,
      ) ?? null,
    reviewGates: review.reviewGates,
    stages: proposal.stages.map((stage) => ({
      id: stage.candidateId.replace(`${proposal.brief.worldId}-proposal-`, `${proposal.brief.worldId}-`),
      name: stage.name,
      difficulty: stage.difficulty,
      role: stage.role,
      constraintFamily: proposal.brief.constraintFamily,
      coreQuestion: stage.intendedCoreQuestion,
      approvalReason: `Promoted from approved world proposal slot ${stage.slot} (${stage.role}).`,
      grid: stage.grid,
      solutionSet: {
        canonicalSolution: stage.canonicalSolution,
        solutionLength: stage.canonicalSolution.length,
        solverVerified: true,
        replayVerified: true,
      },
      teachingNotes: [
        `World role: ${stage.role}`,
        `Target learning beat: ${proposal.brief.stagePlan.find((item) => item.slot === stage.slot)?.targetLearningBeat ?? ""}`,
      ],
    })),
  };

  const outputDir = path.join(process.cwd(), "data", "pipeline", "approved");
  await fs.mkdir(outputDir, { recursive: true });
  const outputPath = path.join(
    outputDir,
    `${proposal.brief.worldId}-${proposal.brief.constraintFamily}.approved.json`,
  );
  await fs.writeFile(outputPath, `${JSON.stringify(approvedManifest, null, 2)}\n`, "utf8");
  process.stdout.write(`${outputPath}\n`);
}

await main();
