import { worlds } from "../data/worlds";

const STORAGE_KEY = "sokoban-web-progress";

export type ProgressData = {
  completedStageIds: string[];
  lastWorldId: string;
  lastStageId: string;
};

export function createDefaultProgress(): ProgressData {
  const firstWorld = worlds[0]!;
  const firstStage = firstWorld.stages[0]!;

  return {
    completedStageIds: [],
    lastWorldId: firstWorld.id,
    lastStageId: firstStage.id,
  };
}

export function loadProgress(): ProgressData {
  if (typeof window === "undefined") {
    return createDefaultProgress();
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    return createDefaultProgress();
  }

  try {
    const parsed = JSON.parse(raw) as Partial<ProgressData>;
    return normalizeProgress(parsed);
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: ProgressData) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function markStageCompleted(
  progress: ProgressData,
  worldId: string,
  stageId: string,
): ProgressData {
  const completedStageIds = progress.completedStageIds.includes(stageId)
    ? progress.completedStageIds
    : [...progress.completedStageIds, stageId];

  return {
    completedStageIds,
    lastWorldId: worldId,
    lastStageId: stageId,
  };
}

export function updateLastSelection(
  progress: ProgressData,
  worldId: string,
  stageId: string,
): ProgressData {
  return {
    ...progress,
    lastWorldId: worldId,
    lastStageId: stageId,
  };
}

export function isWorldUnlocked(progress: ProgressData, worldId: string): boolean {
  const targetIndex = worlds.findIndex((world) => world.id === worldId);
  if (targetIndex <= 0) {
    return true;
  }

  const previousWorld = worlds[targetIndex - 1]!;
  return previousWorld.stages.every((stage) =>
    progress.completedStageIds.includes(stage.id),
  );
}

export function isStageCompleted(progress: ProgressData, stageId: string): boolean {
  return progress.completedStageIds.includes(stageId);
}

export function getNextStage(worldId: string, stageId: string) {
  const worldIndex = worlds.findIndex((world) => world.id === worldId);
  if (worldIndex === -1) {
    return null;
  }

  const world = worlds[worldIndex]!;
  const stageIndex = world.stages.findIndex((stage) => stage.id === stageId);
  if (stageIndex === -1) {
    return null;
  }

  const nextStage = world.stages[stageIndex + 1];
  if (nextStage !== undefined) {
    return {
      worldId,
      stageId: nextStage.id,
    };
  }

  const nextWorld = worlds[worldIndex + 1];
  if (nextWorld === undefined) {
    return null;
  }

  return {
    worldId: nextWorld.id,
    stageId: nextWorld.stages[0]!.id,
  };
}

function normalizeProgress(parsed: Partial<ProgressData>): ProgressData {
  const fallback = createDefaultProgress();
  const worldExists = worlds.some((world) => world.id === parsed.lastWorldId);
  const stageExists = worlds.some((world) =>
    world.stages.some((stage) => stage.id === parsed.lastStageId),
  );

  return {
    completedStageIds: Array.isArray(parsed.completedStageIds)
      ? parsed.completedStageIds.filter((value): value is string => typeof value === "string")
      : fallback.completedStageIds,
    lastWorldId: worldExists ? parsed.lastWorldId! : fallback.lastWorldId,
    lastStageId: stageExists ? parsed.lastStageId! : fallback.lastStageId,
  };
}
