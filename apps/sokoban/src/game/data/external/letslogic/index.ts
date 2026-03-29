export type {
  CuratedExternalStage,
  CuratedStageSet,
  ExternalSourceProvider,
  ExternalStageSource,
  NormalizedExternalStage,
  RawLetsLogicCollection,
  RawLetsLogicLevel,
  StageDifficulty,
  StageReview,
  StageReviewStatus,
} from "./types";

export function createLetsLogicSourceUrl(
  collectionId: string,
  levelId?: string,
): string {
  if (levelId === undefined) {
    return `https://www.letslogic.com/collection/${collectionId}`;
  }

  return `https://www.letslogic.com/level/${levelId}`;
}
