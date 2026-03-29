export type ExternalSourceProvider = "letslogic";

export type StageDifficulty =
  | "intro"
  | "easy"
  | "medium"
  | "hard"
  | "expert";

export type StageReviewStatus = "candidate" | "approved" | "rejected";

export type RawLetsLogicCollection = {
  source: ExternalSourceProvider;
  collectionId: string;
  title: string;
  author: string;
  sourceUrl: string;
  fetchedAt: string;
  levels: RawLetsLogicLevel[];
};

export type RawLetsLogicLevel = {
  source: ExternalSourceProvider;
  collectionId: string;
  levelId: string;
  title?: string;
  author?: string;
  sourceUrl: string;
  fetchedAt: string;
  rawMap: string[];
  rawSolution?: string;
  width?: number;
  height?: number;
  records?: {
    bestMoves?: number;
    bestPushes?: number;
  };
};

export type ExternalStageSource = {
  provider: ExternalSourceProvider;
  collectionId: string;
  collectionTitle: string;
  levelId: string;
  author: string;
  sourceUrl: string;
};

export type NormalizedExternalStage = {
  id: string;
  name: string;
  source: ExternalStageSource;
  width: number;
  height: number;
  grid: string[];
  canonicalSolution: string;
  difficulty: StageDifficulty;
  tags: string[];
};

export type StageReview = {
  status: StageReviewStatus;
  reason?: string;
  reviewedAt?: string;
  fit: {
    screenSize: boolean;
    themeAdaptable: boolean;
    solutionVerified: boolean;
    progressionFit: boolean;
  };
};

export type CuratedExternalStage = NormalizedExternalStage & {
  targetWorldId: string;
  review: StageReview;
};

export type CuratedStageSet = {
  worldId: string;
  title: string;
  description: string;
  sourceCollections: Array<{
    provider: ExternalSourceProvider;
    collectionId: string;
    collectionTitle: string;
  }>;
  stages: CuratedExternalStage[];
};
