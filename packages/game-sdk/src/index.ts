import type { ComponentType } from "react";

export type GameStatus = "prototype" | "playable" | "in-progress";

export type GameDefinition = {
  id: string;
  title: string;
  summary: string;
  description: string;
  status: GameStatus;
  route: string;
  owner: string;
  component: ComponentType;
  docsPath?: string;
  researchPath?: string;
};
