import process from "node:process";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const inputPath = resolve(
  projectDirectory,
  process.argv[2] || "api/data/content-store.json"
);
const outputDirectory = resolve(projectDirectory, "src/data/questions");

function validateCollection(track, items) {
  if (!Array.isArray(items)) {
    throw new Error(`The ${track} collection must be an array.`);
  }

  const ids = new Set();
  for (const [index, item] of items.entries()) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new Error(`${track}[${index}] must be a question object.`);
    }
    if (typeof item.id !== "string" || !item.id.trim()) {
      throw new Error(`${track}[${index}] is missing a stable string id.`);
    }
    if (ids.has(item.id)) {
      throw new Error(`Duplicate ${track} question id: ${item.id}`);
    }
    ids.add(item.id);
  }

  return items;
}

async function writeJsonAtomically(filePath, value) {
  await mkdir(dirname(filePath), { recursive: true });
  const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(temporaryPath, filePath);
}

async function main() {
  const store = JSON.parse(await readFile(inputPath, "utf8"));
  if (
    !store ||
    store.schemaVersion !== 1 ||
    !store.collections ||
    typeof store.collections !== "object"
  ) {
    throw new Error("Input must be a NetLearn Hub content-store.json file.");
  }

  const ccna = validateCollection("ccna", store.collections.ccna);
  const general = validateCollection("general", store.collections.general);

  await writeJsonAtomically(resolve(outputDirectory, "ccna.json"), ccna);
  await writeJsonAtomically(resolve(outputDirectory, "general.json"), general);

  console.log("Question content synchronized successfully.");
  console.log(`Source: ${inputPath}`);
  console.log(`CCNA questions: ${ccna.length}`);
  console.log(`General questions: ${general.length}`);
  console.log("Updated: src/data/questions/ccna.json");
  console.log("Updated: src/data/questions/general.json");
}

main().catch((error) => {
  console.error(`Content sync failed: ${error.message}`);
  process.exitCode = 1;
});
