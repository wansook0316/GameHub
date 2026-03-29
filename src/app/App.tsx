import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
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

type Screen = "world-select" | "stage-select" | "game";

const DIRECTIONS: Array<{ label: string; value: Direction }> = [
  { label: "Up", value: "up" },
  { label: "Left", value: "left" },
  { label: "Down", value: "down" },
  { label: "Right", value: "right" },
];

const AUTO_SOLVE_STEP_MS = 140;

const firstWorld = worlds[0]!;

export function App() {
  const initialProgress = loadProgress();
  const touchStartRef = useRef<SwipePoint | null>(null);
  const [screen, setScreen] = useState<Screen>("world-select");
  const [progress, setProgress] = useState(initialProgress);
  const [selectedWorldId, setSelectedWorldId] = useState(initialProgress.lastWorldId);
  const [selectedStageId, setSelectedStageId] = useState(initialProgress.lastStageId);
  const [autoSolveIndex, setAutoSolveIndex] = useState<number | null>(null);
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

  useEffect(() => {
    setGameState(createInitialGameState(selectedStage));
    setAutoSolveIndex(null);
  }, [selectedStage]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    if (screen !== "game") {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const direction = keyToDirection(event.key);
      if (direction === null) {
        return;
      }

      event.preventDefault();
      setAutoSolveIndex(null);
      setGameState((current) => attemptMove(current, direction));
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [screen]);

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

  const clearLabel = isCleared(gameState) ? "Stage Cleared" : "In Progress";
  const nextStage = getNextStage(selectedWorld.id, selectedStage.id);
  const isAutoSolving = autoSolveIndex !== null;

  const applyMove = (direction: Direction) => {
    setAutoSolveIndex(null);
    setGameState((current) => attemptMove(current, direction));
  };

  if (screen === "world-select") {
    return (
      <main className="shell">
        <header className="hero">
          <p className="eyebrow">Retro Pixel Puzzle</p>
          <h1>Cat Yarn Sokoban</h1>
          <p>
            Push every yarn ball onto its cushion. This scaffold keeps the UI
            simple so the puzzle rules stay easy to inspect.
          </p>
        </header>
        <section className="panel">
          <h2>World Select</h2>
          <div className="stack">
            {worlds.map((world) => (
              <button
                key={world.id}
                className="listButton"
                disabled={!isWorldUnlocked(progress, world.id)}
                onClick={() => {
                  setSelectedWorldId(world.id);
                  setSelectedStageId(world.stages[0]!.id);
                  setScreen("stage-select");
                }}
                type="button"
              >
                <strong>{world.name}</strong>
                <span>{world.description}</span>
                <span>
                  {isWorldUnlocked(progress, world.id) ? "Unlocked" : "Locked"}
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>
    );
  }

  if (screen === "stage-select") {
    return (
      <main className="shell">
        <section className="panel">
          <div className="row">
            <h2>{selectedWorld.name}</h2>
            <button
              onClick={() => setScreen("world-select")}
              type="button"
              className="textButton"
            >
              Back
            </button>
          </div>
          <p>{selectedWorld.description}</p>
          <div className="stack">
            {selectedWorld.stages.map((stage) => (
              <button
                key={stage.id}
                className="listButton"
                onClick={() => {
                  setSelectedStageId(stage.id);
                  setScreen("game");
                }}
                type="button"
              >
                <strong>
                  {stage.id} {stage.name}
                </strong>
                <span>
                  {isStageCompleted(progress, stage.id) ? "Cleared" : "Uncleared"}
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="shell">
      <section className="panel gamePanel">
        <div className="row">
          <div>
            <p className="eyebrow">
              {selectedWorld.name} / {selectedStage.id}
            </p>
            <h2>{selectedStage.name}</h2>
          </div>
          <button
            onClick={() => setScreen("stage-select")}
            type="button"
            className="textButton"
          >
            Stage List
          </button>
        </div>

        <div className="stats">
          <span>Status: {clearLabel}</span>
          <span>Moves: {gameState.moveCount}</span>
          <span>Pushes: {gameState.pushCount}</span>
        </div>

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
          style={{ gridTemplateColumns: `repeat(${gameState.width}, 1fr)` }}
        >
          {gameState.tileViews.map((tile, index) => (
            <div key={`${tile.kind}-${index}`} className={`tile ${tile.kind}`}>
              {getTileView(tile)}
            </div>
          ))}
        </div>

        <div className="controls">
          {DIRECTIONS.map((direction) => (
            <button
              key={direction.value}
              onClick={() => applyMove(direction.value)}
              type="button"
            >
              {direction.label}
            </button>
          ))}
        </div>

        <div className="controls">
          <button
            onClick={() => {
              setAutoSolveIndex(null);
              setGameState((current) => undoMove(current));
            }}
            type="button"
          >
            Undo
          </button>
          <button
            onClick={() => {
              setAutoSolveIndex(null);
              setGameState((current) => restartStage(current));
            }}
            type="button"
          >
            Restart
          </button>
          <button
            onClick={() => {
              if (isAutoSolving) {
                setAutoSolveIndex(null);
                return;
              }

              setGameState(createInitialGameState(selectedStage));
              setAutoSolveIndex(0);
            }}
            type="button"
          >
            {isAutoSolving ? "Stop Solve" : "Auto Solve"}
          </button>
        </div>

        {isCleared(gameState) ? (
          <div className="clearCard">
            <strong>Stage Cleared</strong>
            <span>
              Moves {gameState.moveCount} / Pushes {gameState.pushCount}
            </span>
            <div className="controls">
              <button
                onClick={() => {
                  setAutoSolveIndex(null);
                  setGameState(createInitialGameState(selectedStage));
                }}
                type="button"
              >
                Retry
              </button>
              <button
                onClick={() => {
                  if (nextStage === null) {
                    setScreen("world-select");
                    return;
                  }

                  setSelectedWorldId(nextStage.worldId);
                  setSelectedStageId(nextStage.stageId);
                }}
                type="button"
              >
                {nextStage === null ? "World Select" : "Next Stage"}
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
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
