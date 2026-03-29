import fs from "node:fs/promises";
import path from "node:path";

async function main() {
  const rootDir = process.cwd();
  const curatedDir = path.join(rootDir, "data", "external", "letslogic", "curated");
  const outputPath = path.join(
    rootDir,
    "src",
    "game",
    "data",
    "generated",
    "worlds.generated.ts",
  );

  const entries = await fs.readdir(curatedDir);
  const approvedFiles = entries
    .filter((entry) => entry.endsWith(".approved.json"))
    .sort();

  const approvedSets = [];
  for (const fileName of approvedFiles) {
    const filePath = path.join(curatedDir, fileName);
    const parsed = JSON.parse(await fs.readFile(filePath, "utf8"));
    approvedSets.push(parsed);
  }

  const rawWorlds = approvedSets.map((set) => ({
    id: set.worldId,
    name: set.title,
    description: set.description,
    theme: set.theme,
    stages: set.stages.map((stage) => ({
      id: stage.id,
      name: stage.name,
      grid: stage.grid,
      solution: stage.canonicalSolution,
    })),
  }));

  const content = `import type { WorldDefinition } from "../../core/types";

export const generatedWorlds: WorldDefinition[] = ${JSON.stringify(rawWorlds, null, 2)} as WorldDefinition[];
`;

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, content, "utf8");
}

await main();
