import type { GameDefinition } from "@gamehub/game-sdk";
import { App } from "./app/App";
import "./app/theme.css";

export { App as SokobanApp } from "./app/App";

export const sokobanGame: GameDefinition = {
  id: "sokoban",
  title: "Cat Yarn Sokoban",
  summary: "Playable Sokoban prototype with an AI-assisted puzzle pipeline.",
  description:
    "Classic push-only Sokoban rules wrapped in a puzzle-system-first workflow for world generation, review gates, and canonical solution validation.",
  status: "playable",
  route: "/games/sokoban",
  owner: "GameHub core",
  docsPath: "apps/sokoban/docs",
  researchPath: "apps/sokoban/docs",
  component: App,
};
