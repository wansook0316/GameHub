import { readFileSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const API_BASE_URL = "https://www.letslogic.com/api/v1";
const COLLECTION_INDEX_FILENAME = "collections.json";
const VOID_TILE = "7";

const DIGIT_TO_TILE = {
  "0": ".",
  "1": "#",
  "2": "P",
  "3": "Y",
  "4": "G",
  "5": "*",
  "6": "+",
};

async function main() {
  const config = readConfig();
  const rootDir = process.cwd();
  const dataDir = path.join(rootDir, "data", "external", "letslogic");
  const rawDir = path.join(dataDir, "raw");
  const normalizedDir = path.join(dataDir, "normalized");
  const curatedDir = path.join(dataDir, "curated");

  await Promise.all([
    fs.mkdir(rawDir, { recursive: true }),
    fs.mkdir(normalizedDir, { recursive: true }),
    fs.mkdir(curatedDir, { recursive: true }),
  ]);

  const collections = await postJson("/collections", config.apiKey);
  await writeJson(path.join(rawDir, COLLECTION_INDEX_FILENAME), collections);

  const selectedCollections = selectCollections(collections, config.collectionSelectors);

  if (selectedCollections.length === 0) {
    throw new Error(
      `No collections matched selectors: ${config.collectionSelectors.join(", ")}`,
    );
  }

  for (const collection of selectedCollections) {
    const levels = await postJson(`/collection/${collection.id}`, config.apiKey);
    const fetchedAt = new Date().toISOString();
    const rawCollection = {
      source: "letslogic",
      collectionId: String(collection.id),
      title: collection.title,
      author: collection.author ?? "Unknown",
      sourceUrl: createCollectionUrl(collection.id),
      fetchedAt,
      levels: levels.map((level) => ({
        source: "letslogic",
        collectionId: String(collection.id),
        levelId: String(level.id),
        title: level.title ?? undefined,
        author: level.author ?? undefined,
        sourceUrl: createLevelUrl(level.id),
        fetchedAt,
        rawMap: chunkMap(level.map, level.width),
        rawSolution: undefined,
        width: level.width,
        height: level.height,
        records: {
          bestMoves: coerceNumber(level.green_moves) ?? coerceNumber(level.blue_moves),
          bestPushes:
            coerceNumber(level.green_pushes) ?? coerceNumber(level.blue_pushes),
        },
      })),
    };

    const normalizedStages = levels.map((level, index) =>
      normalizeLevel(level, collection, index),
    );

    const curatedStageSet = {
      worldId: slugify(collection.title),
      title: collection.title,
      description:
        collection.description && collection.description.trim().length > 0
          ? collection.description.trim()
          : `Candidate stages imported from Let's Logic collection "${collection.title}".`,
      sourceCollections: [
        {
          provider: "letslogic",
          collectionId: String(collection.id),
          collectionTitle: collection.title,
        },
      ],
      stages: normalizedStages.map((stage) => ({
        ...stage,
        targetWorldId: slugify(collection.title),
        review: {
          status: "candidate",
          fit: {
            screenSize: stage.width <= 16 && stage.height <= 16,
            themeAdaptable: true,
            solutionVerified: false,
            progressionFit: false,
          },
        },
      })),
    };

    await Promise.all([
      writeJson(
        path.join(rawDir, `collection-${collection.id}.json`),
        rawCollection,
      ),
      writeJson(
        path.join(normalizedDir, `collection-${collection.id}.normalized.json`),
        normalizedStages,
      ),
      writeJson(
        path.join(curatedDir, `collection-${collection.id}.candidates.json`),
        curatedStageSet,
      ),
    ]);
  }
}

function readConfig() {
  const envPath = path.join(process.cwd(), ".env.local");
  const envText = readFileIfExists(envPath);
  const envVars = parseEnvFile(envText);
  const apiKey = envVars.LETSLOGIC_API_KEY ?? process.env.LETSLOGIC_API_KEY;
  if (apiKey === undefined || apiKey.length === 0) {
    throw new Error("LETSLOGIC_API_KEY is missing.");
  }

  const selectors = process.argv.slice(2);
  return {
    apiKey,
    collectionSelectors: selectors.length > 0 ? selectors : ["Original + Extra", "Novoban"],
  };
}

function readFileIfExists(filePath) {
  try {
    return readFileSync(filePath, "utf8");
  } catch {
    return "";
  }
}

function parseEnvFile(text) {
  const entries = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"))
    .map((line) => {
      const separatorIndex = line.indexOf("=");
      if (separatorIndex === -1) {
        return null;
      }

      const key = line.slice(0, separatorIndex).trim();
      const value = line.slice(separatorIndex + 1).trim();
      return [key, value];
    })
    .filter(Boolean);

  return Object.fromEntries(entries);
}

async function postJson(endpoint, apiKey) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ key: apiKey }),
  });

  if (!response.ok) {
    throw new Error(`Let's Logic API request failed: ${response.status}`);
  }

  return response.json();
}

function selectCollections(collections, selectors) {
  return collections.filter((collection) =>
    selectors.some((selector) => matchesSelector(collection.title, selector, collection.id)),
  );
}

function matchesSelector(title, selector, id) {
  const normalizedSelector = selector.trim().toLowerCase();
  return (
    String(id) === selector ||
    title.trim().toLowerCase() === normalizedSelector ||
    slugify(title) === slugify(selector)
  );
}

function normalizeLevel(level, collection, index) {
  const rawRows = chunkMap(level.map, level.width);
  const trimmedRows = trimVoidBorder(rawRows);
  const grid = trimmedRows.map((row) => mapDigitsToGrid(row));

  return {
    id: `${slugify(collection.title)}-${String(index + 1).padStart(3, "0")}`,
    name: level.title ?? `Level ${index + 1}`,
    source: {
      provider: "letslogic",
      collectionId: String(collection.id),
      collectionTitle: collection.title,
      levelId: String(level.id),
      author: level.author ?? collection.author ?? "Unknown",
      sourceUrl: createLevelUrl(level.id),
    },
    width: grid[0]?.length ?? 0,
    height: grid.length,
    grid,
    canonicalSolution: "",
    difficulty: inferDifficulty(level),
    tags: buildTags(level, grid),
  };
}

function chunkMap(map, width) {
  const rows = [];
  for (let offset = 0; offset < map.length; offset += width) {
    rows.push(map.slice(offset, offset + width));
  }
  return rows;
}

function trimVoidBorder(rows) {
  let top = 0;
  let bottom = rows.length - 1;
  let left = 0;
  let right = (rows[0]?.length ?? 1) - 1;

  while (top <= bottom && isVoidRow(rows[top])) {
    top += 1;
  }

  while (bottom >= top && isVoidRow(rows[bottom])) {
    bottom -= 1;
  }

  while (left <= right && isVoidColumn(rows, left, top, bottom)) {
    left += 1;
  }

  while (right >= left && isVoidColumn(rows, right, top, bottom)) {
    right -= 1;
  }

  return rows.slice(top, bottom + 1).map((row) => row.slice(left, right + 1));
}

function isVoidRow(row = "") {
  return [...row].every((cell) => cell === VOID_TILE);
}

function isVoidColumn(rows, columnIndex, top, bottom) {
  for (let rowIndex = top; rowIndex <= bottom; rowIndex += 1) {
    if (rows[rowIndex]?.[columnIndex] !== VOID_TILE) {
      return false;
    }
  }

  return true;
}

function mapDigitsToGrid(row) {
  return [...row]
    .map((cell) => {
      if (cell === VOID_TILE) {
        return "#";
      }

      const mapped = DIGIT_TO_TILE[cell];
      if (mapped === undefined) {
        throw new Error(`Unsupported Let's Logic tile "${cell}" encountered.`);
      }

      return mapped;
    })
    .join("");
}

function inferDifficulty(level) {
  const pushes =
    coerceNumber(level.green_pushes) ??
    coerceNumber(level.blue_pushes) ??
    coerceNumber(level.green_moves) ??
    0;

  if (pushes <= 6) {
    return "intro";
  }

  if (pushes <= 14) {
    return "easy";
  }

  if (pushes <= 28) {
    return "medium";
  }

  if (pushes <= 45) {
    return "hard";
  }

  return "expert";
}

function buildTags(level, grid) {
  const tags = [];
  const width = grid[0]?.length ?? 0;
  const height = grid.length;
  const yarnCount = grid.join("").split("").filter((cell) => cell === "Y" || cell === "*").length;

  tags.push(`size:${width}x${height}`);
  tags.push(`boxes:${yarnCount}`);

  if (width <= 8 && height <= 8) {
    tags.push("small");
  }

  if (yarnCount >= 3) {
    tags.push("multi-box");
  }

  if ((coerceNumber(level.green_pushes) ?? 0) >= 20) {
    tags.push("higher-push-count");
  }

  return tags;
}

function slugify(value) {
  return value
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createCollectionUrl(collectionId) {
  return `https://www.letslogic.com/collection/${collectionId}`;
}

function createLevelUrl(levelId) {
  return `https://www.letslogic.com/level/${levelId}`;
}

function coerceNumber(value) {
  return typeof value === "number" ? value : null;
}

async function writeJson(filePath, value) {
  await fs.writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

await main();
