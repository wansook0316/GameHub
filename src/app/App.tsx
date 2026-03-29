import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import "./App.css";
import { AudioController } from "./audio";
import {
  attemptMove,
  createInitialGameState,
  getTileView,
  isCleared,
  restartStage,
  undoMove,
  type Direction,
  type GameState,
} from "../game/core/engine";
import type { TileViewKind } from "../game/core/types";
import { worlds } from "../game/data/worlds";
import { getSwipeDirection, type SwipePoint } from "../game/input/swipe";
import {
  getNextStage,
  isStageCompleted,
  isWorldUnlocked,
  loadProgress,
  markStageCompleted,
  saveProgress,
  updateLastSelection,
} from "../game/progression/progress";

type Screen = "title" | "worlds" | "game";

const AUTO_SOLVE_STEP_MS = 140;
const firstWorld = worlds[0]!;

export function App() {
  const initialProgress = loadProgress();
  const touchStartRef = useRef<SwipePoint | null>(null);
  const audioRef = useRef<AudioController | null>(null);
  const previousGameStateRef = useRef<GameState | null>(null);
  const [screen, setScreen] = useState<Screen>("title");
  const [progress, setProgress] = useState(initialProgress);
  const [selectedWorldId, setSelectedWorldId] = useState(initialProgress.lastWorldId);
  const [selectedStageId, setSelectedStageId] = useState(initialProgress.lastStageId);
  const [expandedWorldId, setExpandedWorldId] = useState("");
  const [autoSolveIndex, setAutoSolveIndex] = useState<number | null>(null);
  const [viewport, setViewport] = useState(() => ({
    width: typeof window === "undefined" ? 390 : window.innerWidth,
    height: typeof window === "undefined" ? 844 : window.innerHeight,
  }));
  const hasSaveData = progress.completedStageIds.length > 0;

  const selectedWorld = useMemo(
    () => worlds.find((world) => world.id === selectedWorldId) ?? firstWorld,
    [selectedWorldId],
  );
  const selectedStage = useMemo(
    () =>
      selectedWorld.stages.find((stage) => stage.id === selectedStageId) ??
      selectedWorld.stages[0]!,
    [selectedStageId, selectedWorld],
  );
  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialGameState(selectedStage),
  );
  const autoSolveDirections = useMemo(
    () => solutionToDirections(selectedStage.solution),
    [selectedStage.solution],
  );
  const nextStage = getNextStage(selectedWorld.id, selectedStage.id);
  const isAutoSolving = autoSolveIndex !== null;
  const boardStyle = getBoardStyle(gameState.width, gameState.height, viewport);
  const currentStageIsBoss =
    selectedStage.role === "boss" ||
    selectedStage.id === selectedWorld.bossStageId ||
    selectedStage.id === selectedWorld.stages.at(-1)?.id;

  useEffect(() => {
    setGameState(createInitialGameState(selectedStage));
    setAutoSolveIndex(null);
    previousGameStateRef.current = null;
  }, [selectedStage]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    void getAudio(audioRef).setMusicMode(screen === "game" ? "game" : "menu");
  }, [screen]);

  useEffect(() => {
    const unlockAudio = () => {
      void getAudio(audioRef)
        .unlock()
        .then(() =>
          getAudio(audioRef).setMusicMode(screen === "game" ? "game" : "menu"),
        );
    };

    window.addEventListener("pointerdown", unlockAudio, { passive: true });
    window.addEventListener("keydown", unlockAudio);

    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, [screen]);

  useEffect(() => {
    const onResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (screen !== "game") {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      if (event.key === "r" || event.key === "R") {
        event.preventDefault();
        performRestart();
        return;
      }

      if (event.key === "z" || event.key === "Z") {
        event.preventDefault();
        performUndo();
        return;
      }

      const direction = keyToDirection(event.key);
      if (direction === null) {
        return;
      }

      event.preventDefault();
      applyMove(direction);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [screen, selectedStage]);

  useEffect(() => {
    setProgress((current) =>
      updateLastSelection(current, selectedWorld.id, selectedStage.id),
    );
  }, [selectedStage.id, selectedWorld.id]);

  useEffect(() => {
    if (!isCleared(gameState)) {
      return;
    }

    setAutoSolveIndex(null);
    setProgress((current) =>
      markStageCompleted(current, selectedWorld.id, selectedStage.id),
    );
  }, [gameState, selectedStage.id, selectedWorld.id]);

  useEffect(() => {
    if (screen !== "game" || autoSolveIndex === null) {
      return;
    }

    if (autoSolveIndex >= autoSolveDirections.length || isCleared(gameState)) {
      setAutoSolveIndex(null);
      return;
    }

    const timer = window.setTimeout(() => {
      setGameState((current) => attemptMove(current, autoSolveDirections[autoSolveIndex]!));
      setAutoSolveIndex((current) => (current === null ? null : current + 1));
    }, AUTO_SOLVE_STEP_MS);

    return () => window.clearTimeout(timer);
  }, [autoSolveDirections, autoSolveIndex, gameState, screen]);

  useEffect(() => {
    const previous = previousGameStateRef.current;
    previousGameStateRef.current = gameState;

    if (screen !== "game" || previous === null) {
      return;
    }

    const audio = getAudio(audioRef);
    const previousGoalCount = countYarnsOnGoals(previous);
    const currentGoalCount = countYarnsOnGoals(gameState);

    if (!isCleared(previous) && isCleared(gameState)) {
      audio.playEffect(currentStageIsBoss ? "boss-clear" : "clear");
      return;
    }

    if (currentGoalCount > previousGoalCount) {
      audio.playEffect("goal");
      return;
    }

    if (gameState.pushCount > previous.pushCount) {
      audio.playEffect("push");
      return;
    }

    if (gameState.moveCount > previous.moveCount) {
      audio.playEffect("move");
    }
  }, [currentStageIsBoss, gameState, screen]);

  const playUiClick = async () => {
    const audio = getAudio(audioRef);
    await audio.unlock();
    audio.playEffect("ui-click");
  };

  const applyMove = (direction: Direction) => {
    setAutoSolveIndex(null);
    setGameState((current) => attemptMove(current, direction));
  };

  const performUndo = () => {
    getAudio(audioRef).playEffect("undo");
    setAutoSolveIndex(null);
    setGameState((current) => undoMove(current));
  };

  const performRestart = () => {
    getAudio(audioRef).playEffect("restart");
    setAutoSolveIndex(null);
    setGameState((current) => restartStage(current));
  };

  const openWorlds = () => {
    void playUiClick();
    setScreen("worlds");
  };

  const startStage = (worldId: string, stageId: string) => {
    void playUiClick();
    setSelectedWorldId(worldId);
    setSelectedStageId(stageId);
    setExpandedWorldId(worldId);
    setScreen("game");
  };

  if (screen === "title") {
    return (
      <main className="shell shell--title">
        <section className="titlePanel">
          <p className="eyebrow">Cozy Cat Puzzle</p>
          <h1>Cat Yarn Sokoban</h1>
          <p className="lede">
            The cat made a mess again. Roll each yarn ball back onto a soft
            cushion before the room gets even more tangled.
          </p>
          <StagePreview />
          <div className="titleActions">
            <button className="primaryButton" onClick={() => void openWorlds()} type="button">
              Start
            </button>
            {hasSaveData ? (
              <button
                className="secondaryButton"
                onClick={() => void startStage(selectedWorld.id, selectedStage.id)}
                type="button"
              >
                Continue
              </button>
            ) : null}
          </div>
        </section>
      </main>
    );
  }

  if (screen === "worlds") {
    return (
      <main className="shell">
        <section className="worldSheet">
          <div className="sheetHeader">
            <div>
              <p className="eyebrow">World List</p>
              <h1>Pick A Mess</h1>
            </div>
            <button
              className="textButton"
              onClick={() => {
                void playUiClick();
                setScreen("title");
              }}
              type="button"
            >
              Title
            </button>
          </div>

          <div className="accordionList">
            {worlds.map((world) => {
              const unlocked = isWorldUnlocked(progress, world.id);
              const expanded = expandedWorldId === world.id;
              const clearedCount = world.stages.filter((stage) =>
                isStageCompleted(progress, stage.id),
              ).length;

              return (
                <section
                  key={world.id}
                  className={`accordionCard${expanded ? " accordionCard--open" : ""}${unlocked ? "" : " accordionCard--locked"}`}
                >
                  <button
                    className="accordionTrigger"
                    disabled={!unlocked}
                    onClick={() => {
                      void playUiClick();
                      setExpandedWorldId((current) => (current === world.id ? "" : world.id));
                    }}
                    type="button"
                  >
                    <span>
                      <strong>{world.name}</strong>
                      <small>{getWorldSummary(world.id, world.theme, world.stages.length)}</small>
                    </span>
                    <span className="accordionMeta">
                      {unlocked ? `${clearedCount}/${world.stages.length}` : "Locked"}
                    </span>
                  </button>

                  {expanded ? (
                    <div className="dropdownPanel">
                      {world.stages.map((stage) => {
                        const cleared = isStageCompleted(progress, stage.id);
                        const isBoss =
                          stage.role === "boss" ||
                          stage.id === world.bossStageId ||
                          stage.id === world.stages.at(-1)?.id;

                        return (
                          <button
                            key={stage.id}
                            className="stageRow"
                            onClick={() => void startStage(world.id, stage.id)}
                            type="button"
                          >
                            <span className="stageRow__main">
                              <strong>
                                {stage.id} {stage.name}
                              </strong>
                              <small>
                                {stage.coreQuestion ?? getWorldSummary(world.id, world.theme, world.stages.length)}
                              </small>
                            </span>
                            <span className="stageRow__meta">
                              {isBoss ? <span className="tag">Boss</span> : null}
                              <span className="tag">{stage.difficulty ?? "curated"}</span>
                              <span className="tag">{cleared ? "Clear" : "Play"}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </section>
              );
            })}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="shell shell--game">
      <section className="gameScreen">
        <header className="gameTopbar">
          <button
            className="iconButton"
            onClick={() => {
              void playUiClick();
              setScreen("worlds");
            }}
            type="button"
          >
            Worlds
          </button>
          <div className="gameTitle">
            <h1>{selectedStage.name}</h1>
            <span>
              {selectedWorld.name} · {selectedStage.id}
            </span>
          </div>
          <span className="gameStat">
            Moves {gameState.moveCount} / Pushes {gameState.pushCount}
          </span>
        </header>

        <section className="boardStage">
          <div
            className="board"
            onTouchEnd={(event) => {
              const touchStart = touchStartRef.current;
              const touch = event.changedTouches[0];
              if (touchStart === null || touch === undefined) {
                return;
              }

              const shortSide = Math.min(window.innerWidth, window.innerHeight);
              const direction = getSwipeDirection(
                touchStart,
                { x: touch.clientX, y: touch.clientY },
                shortSide,
              );
              touchStartRef.current = null;

              if (direction !== null) {
                applyMove(direction);
              }
            }}
            onTouchStart={(event) => {
              const touch = event.touches[0];
              if (touch === undefined) {
                return;
              }

              touchStartRef.current = { x: touch.clientX, y: touch.clientY };
            }}
            style={boardStyle}
          >
            {gameState.tileViews.map((tile, index) => (
              <div key={`${tile.kind}-${index}`} className={`tile ${tile.kind}`}>
                {getTileView(tile)}
              </div>
            ))}
          </div>

          {isCleared(gameState) ? (
            <div className={`clearPanel${currentStageIsBoss ? " clearPanel--boss" : ""}`}>
              <p className="eyebrow">
                {currentStageIsBoss ? "Boss Cleared" : "Stage Cleared"}
              </p>
              <strong>{selectedStage.name}</strong>
              <span>
                Moves {gameState.moveCount} / Pushes {gameState.pushCount}
              </span>
              <div className="clearActions">
                <button
                  className="secondaryButton"
                  onClick={() => {
                    getAudio(audioRef).playEffect("restart");
                    setAutoSolveIndex(null);
                    setGameState(createInitialGameState(selectedStage));
                  }}
                  type="button"
                >
                  Retry
                </button>
                <button
                  className="secondaryButton"
                  onClick={() => {
                    void playUiClick();
                    setScreen("worlds");
                  }}
                  type="button"
                >
                  Stages
                </button>
                <button
                  className="primaryButton"
                  onClick={() => {
                    void playUiClick();
                    if (nextStage === null) {
                      setScreen("worlds");
                      return;
                    }

                    setSelectedWorldId(nextStage.worldId);
                    setSelectedStageId(nextStage.stageId);
                    setExpandedWorldId(nextStage.worldId);
                  }}
                  type="button"
                >
                  {nextStage === null ? "Worlds" : "Next"}
                </button>
              </div>
            </div>
          ) : null}
        </section>

        <footer className="controlDock">
          <div className="dockGroup">
            <button
              className="iconButton"
              onClick={performUndo}
              type="button"
            >
              Undo
            </button>
            <button
              className="iconButton"
              onClick={performRestart}
              type="button"
            >
              Reset
            </button>
            <button
              className="iconButton"
              onClick={() => {
                void playUiClick();
                if (isAutoSolving) {
                  setAutoSolveIndex(null);
                  return;
                }

                setGameState(createInitialGameState(selectedStage));
                setAutoSolveIndex(0);
              }}
              type="button"
            >
              {isAutoSolving ? "Stop" : "Solve"}
            </button>
          </div>
        </footer>
      </section>
    </main>
  );
}

function StagePreview() {
  const previewGrid = ["#####", "#.G.#", "#.Y.#", "#.P.#", "#####"];

  return (
    <div className="previewBoard" style={{ gridTemplateColumns: "repeat(5, 1fr)" }}>
      {previewGrid.flatMap((row, rowIndex) =>
        [...row].map((cell, columnIndex) => {
          const kind = mapCellToTileKind(cell);
          return (
            <div
              key={`${rowIndex}-${columnIndex}`}
              className={`tile tile--mini ${kind}`}
            >
              {getTileView({ kind })}
            </div>
          );
        }),
      )}
    </div>
  );
}

function mapCellToTileKind(cell: string): TileViewKind {
  switch (cell) {
    case "#":
      return "wall";
    case "G":
      return "goal";
    case "P":
      return "player";
    case "+":
      return "player-on-goal";
    case "Y":
      return "yarn";
    case "*":
      return "yarn-on-goal";
    default:
      return "floor";
  }
}

function keyToDirection(key: string): Direction | null {
  switch (key) {
    case "ArrowUp":
    case "w":
    case "W":
      return "up";
    case "ArrowDown":
    case "s":
    case "S":
      return "down";
    case "ArrowLeft":
    case "a":
    case "A":
      return "left";
    case "ArrowRight":
    case "d":
    case "D":
      return "right";
    default:
      return null;
  }
}

function solutionToDirections(solution: string): Direction[] {
  return [...solution].flatMap((token) => {
    switch (token) {
      case "U":
        return ["up"];
      case "D":
        return ["down"];
      case "L":
        return ["left"];
      case "R":
        return ["right"];
      default:
        return [];
    }
  });
}

function countYarnsOnGoals(state: GameState) {
  return state.yarns.filter((yarn) => {
    const index = yarn.y * state.width + yarn.x;
    return state.stage.baseTiles[index] === "goal";
  }).length;
}

function getAudio(ref: MutableRefObject<AudioController | null>) {
  if (ref.current === null) {
    ref.current = new AudioController();
  }

  return ref.current;
}

function getWorldSummary(worldId: string, theme: string, stageCount: number) {
  if (theme === "corridor-pressure" && worldId === "world-1") {
    return "거실 복도에 굴러간 털실을 방석 위로 정리하는 첫 소동.";
  }

  if (theme === "corridor-pressure" && worldId === "world-2") {
    return "더 깊은 방 안쪽까지 굴러간 털실을 차례대로 치워야 하는 구역.";
  }

  return `고양이가 어질러 놓은 털실 ${stageCount}개 구간.`;
}

function getBoardStyle(
  columns: number,
  rows: number,
  viewport: { width: number; height: number },
) {
  const isMobile = viewport.width < 640;
  const boardPadding = isMobile ? 20 : 24;
  const boardGap = 4;
  const horizontalPadding = isMobile ? 32 : 180;
  const verticalPadding = isMobile ? 160 : 260;
  const availableWidth = Math.max(
    180,
    viewport.width - horizontalPadding - boardPadding - boardGap * Math.max(columns - 1, 0),
  );
  const availableHeight = Math.max(
    180,
    viewport.height - verticalPadding - boardPadding - boardGap * Math.max(rows - 1, 0),
  );
  const widthLimitedTileSize = Math.floor(Math.min(availableWidth / columns, 56));
  const heightLimitedTileSize = Math.floor(availableHeight / rows);
  const tileSize = Math.max(24, Math.min(widthLimitedTileSize, heightLimitedTileSize));
  const desktopMaxTile = 52;
  const finalTileSize = isMobile ? tileSize : Math.min(tileSize, desktopMaxTile);

  return {
    gridTemplateColumns: `repeat(${columns}, ${finalTileSize}px)`,
    ["--tile-size" as string]: `${finalTileSize}px`,
    ["--tile-font-size" as string]: `${Math.max(14, Math.floor(finalTileSize * 0.52))}px`,
  };
}
