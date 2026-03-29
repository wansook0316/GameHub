export type ConstraintFamily =
  | "open-space-ordering"
  | "corridor-pressure"
  | "goal-commitment"
  | "multi-box-prioritization"
  | "repositioning-puzzle"
  | "dense-room-planning";

export type PipelineDifficulty =
  | "intro"
  | "easy"
  | "medium"
  | "hard"
  | "expert";

export type CandidateReviewStatus = "candidate" | "approved" | "rejected";
export type WorldReviewVerdict = "approved" | "rejected" | "regenerate";
export type ReviewGateStatus = "pass" | "fail" | "missing";

export type MapSizeRange = {
  minWidth: number;
  maxWidth: number;
  minHeight: number;
  maxHeight: number;
};

export type BoxCountRange = {
  min: number;
  max: number;
};

export type SolutionLengthRange = {
  min: number;
  max: number;
};

export type ConstraintGenerationSpec = {
  constraintFamily: ConstraintFamily;
  worldId: string;
  worldLabel: string;
  worldLearningGoal: string;
  difficulty: PipelineDifficulty;
  mapSizeRange: MapSizeRange;
  boxCountRange: BoxCountRange;
  requiredFeatures: string[];
  forbiddenPatterns: string[];
  targetSolutionLength: SolutionLengthRange;
  expectedCoreQuestion: string;
};

export type StageSolutionSet = {
  canonicalSolution: string;
  solutionLength: number;
  solverVerified: boolean;
  replayVerified: boolean;
  alternateSolutions?: string[];
};

export type CandidateStageManifestEntry = {
  candidateId: string;
  name: string;
  grid: string[];
  intendedCoreQuestion: string;
  authorNotes: string;
  reviewStatus: CandidateReviewStatus;
};

export type ConstraintCandidateManifest = ConstraintGenerationSpec & {
  generatedAt: string;
  generator: {
    kind: "ai";
    model: string;
    promptVersion: string;
  };
  candidates: CandidateStageManifestEntry[];
};

export type ApprovedStageManifestEntry = {
  id: string;
  name: string;
  difficulty: PipelineDifficulty;
  role: "intro" | "ramp" | "twist" | "boss";
  constraintFamily: ConstraintFamily;
  coreQuestion: string;
  approvalReason: string;
  grid: string[];
  solutionSet: StageSolutionSet;
  teachingNotes?: string[];
};

export type ConstraintApprovedManifest = {
  worldId: string;
  worldLabel: string;
  constraintFamily: ConstraintFamily;
  reviewedAt: string;
  reviewSummary: string;
  worldLearningGoal?: string;
  themeDirection?: string;
  stageCount?: number;
  bossStageId?: string;
  reviewGates?: WorldReviewGateSummary;
  stages: ApprovedStageManifestEntry[];
};

export type WorldStagePlan = {
  slot: number;
  stageId: string;
  role: "intro" | "ramp" | "twist" | "boss";
  difficulty: PipelineDifficulty;
  targetLearningBeat: string;
  targetCoreQuestion: string;
  targetSolutionLength: SolutionLengthRange;
  boxCount: number;
};

export type WorldGenerationBrief = {
  worldId: string;
  constraintFamily: ConstraintFamily;
  worldName: string;
  highConcept: string;
  worldLearningGoal: string;
  themeDirection: string;
  targetStageCount: number;
  bossStageRequired: boolean;
  stagePlan: WorldStagePlan[];
  requiredFeatures: string[];
  forbiddenPatterns: string[];
};

export type WorldStageCandidate = {
  slot: number;
  candidateId: string;
  name: string;
  role: "intro" | "ramp" | "twist" | "boss";
  difficulty: PipelineDifficulty;
  grid: string[];
  intendedCoreQuestion: string;
  authorNotes: string;
  canonicalSolution?: string;
};

export type WorldProposalManifest = {
  generatedAt: string;
  generator: {
    kind: "ai";
    model: string;
    promptVersion: string;
  };
  brief: WorldGenerationBrief;
  stages: WorldStageCandidate[];
};

export type WorldStageReview = {
  slot: number;
  candidateId: string;
  validityVerdict: "pass" | "fail";
  gameplayVerdict: "approve" | "reject" | "regenerate";
  difficultyVerdict: "on-target" | "too-easy" | "too-hard";
  constraintFitVerdict: "strong" | "weak";
  bossFit?: "yes" | "no";
  summary: string;
  regenerationInstruction?: string;
};

export type WorldReviewGate = {
  status: ReviewGateStatus;
  summary: string;
  reviewer?: string;
  source?: string;
};

export type WorldReviewGateSummary = {
  deterministicValidation: WorldReviewGate;
  aiWorldReview: WorldReviewGate;
  subagentReview: WorldReviewGate;
  worldProgressionReview: WorldReviewGate;
  bossReview: WorldReviewGate;
};

export type WorldReviewManifest = {
  reviewedAt: string;
  proposalPath?: string;
  worldId: string;
  constraintFamily: ConstraintFamily;
  overallVerdict: WorldReviewVerdict;
  progressionVerdict: "pass" | "fail";
  bossVerdict: "pass" | "fail";
  worldSummary: string;
  reviewGates: WorldReviewGateSummary;
  stageReviews: WorldStageReview[];
  setLevelRegenerationNotes?: string[];
};
