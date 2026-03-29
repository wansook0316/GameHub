import type { Direction } from "../core/types";

export type SwipePoint = {
  x: number;
  y: number;
};

const MIN_DISTANCE_PX = 24;
const MIN_DISTANCE_RATIO = 0.06;

export function getSwipeDirection(
  start: SwipePoint,
  end: SwipePoint,
  shortViewportSide: number,
): Direction | null {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  const threshold = Math.max(MIN_DISTANCE_PX, shortViewportSide * MIN_DISTANCE_RATIO);

  if (Math.abs(deltaX) < threshold && Math.abs(deltaY) < threshold) {
    return null;
  }

  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    return deltaX > 0 ? "right" : "left";
  }

  return deltaY > 0 ? "down" : "up";
}
