import { createServer } from "node:http";
import { randomUUID, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ccnaDomains } from "../src/data/ccna/ccnaTopics.js";
import ccnaInterviewQuestions from "../src/data/questions/ccna.json" with { type: "json" };
import generalInterviewQuestions from "../src/data/questions/general.json" with { type: "json" };

const apiDirectory = dirname(fileURLToPath(import.meta.url));
const projectDirectory = resolve(apiDirectory, "..");
const defaultStorePath = resolve(apiDirectory, "data", "content-store.json");
const validTracks = new Set(["ccna", "general"]);
const validExperienceBands = new Set(["0-2 years", "2-4 years", "4-6 years"]);
const validCcnaTopicIds = new Set(
  ccnaDomains.flatMap((domain) => domain.topics.map((topic) => topic.id))
);

function stableCcnaSeeds() {
  const topicCounts = new Map();
  return ccnaInterviewQuestions.map((item) => {
    const index = (topicCounts.get(item.topicId) || 0) + 1;
    topicCounts.set(item.topicId, index);
    return {
      ...item,
      id: item.id || `${item.topicId}-${index}`,
      questionType: item.questionType || "Conceptual",
    };
  });
}

function getSeedCollections() {
  return {
    ccna: stableCcnaSeeds(),
    general: generalInterviewQuestions.map((item) => ({
      ...item,
      questionType: item.questionType || "Conceptual",
    })),
  };
}

function jsonResponse(response, status, payload, headers = {}) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    ...headers,
  });
  response.end(JSON.stringify(payload));
}

function createStore(seeds) {
  return {
    schemaVersion: 1,
    collections: {
      ccna: [...seeds.ccna],
      general: [...seeds.general],
    },
    seededIds: {
      ccna: seeds.ccna.map((item) => item.id),
      general: seeds.general.map((item) => item.id),
    },
    modifiedIds: {
      ccna: [],
      general: [],
    },
  };
}

function validateStore(store) {
  if (
    !store ||
    store.schemaVersion !== 1 ||
    !store.collections ||
    !Array.isArray(store.collections.ccna) ||
    !Array.isArray(store.collections.general) ||
    !store.seededIds ||
    !Array.isArray(store.seededIds.ccna) ||
    !Array.isArray(store.seededIds.general)
  ) {
    const error = new Error("The content store has an unsupported format.");
    error.statusCode = 500;
    throw error;
  }
  if (!store.modifiedIds) {
    store.modifiedIds = { ccna: [], general: [] };
  }
  for (const track of validTracks) {
    if (!Array.isArray(store.modifiedIds[track])) {
      const error = new Error("The content store has an unsupported format.");
      error.statusCode = 500;
      throw error;
    }
  }
  return store;
}

function cleanSeedItem(item, track) {
  const cleaned = { ...item };
  if (track === "ccna") {
    const domain = ccnaDomains.find((candidate) =>
      candidate.topics.some((topic) => topic.id === item.topicId)
    );
    if (domain) {
      cleaned.category = domain.title;
      cleaned.domainTitle = domain.title;
      cleaned.domainNumber = domain.number;
      const topic = domain.topics.find((candidate) => candidate.id === item.topicId);
      cleaned.topicCode = topic.code;
      cleaned.topicTitle = topic.title;
    }
  }
  return cleaned;
}

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readText(value, field, { required = false, maxLength = 10000 } = {}) {
  if (value === undefined && !required) return undefined;
  if (typeof value !== "string" || (required && !value.trim())) {
    throw new Error(`${field} must be a non-empty string.`);
  }
  if (value.length > maxLength) {
    throw new Error(`${field} must be ${maxLength} characters or fewer.`);
  }
  return value.trim();
}

function readStringArray(value, field) {
  if (value === undefined) return undefined;
  if (
    !Array.isArray(value) ||
    value.length > 100 ||
    value.some((item) => typeof item !== "string" || item.length > 2000)
  ) {
    throw new Error(`${field} must be an array of up to 100 text items.`);
  }
  return value.map((item) => item.trim()).filter(Boolean);
}

function validateCommands(value) {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.length > 100) {
    throw new Error("commands must be an array of up to 100 command objects.");
  }
  return value.map((entry, index) => {
    if (!isRecord(entry)) {
      throw new Error(`commands[${index}] must be an object.`);
    }
    const command = readText(entry.command, `commands[${index}].command`, {
      required: true,
      maxLength: 1000,
    });
    const purpose = readText(
      entry.purpose ?? entry.description,
      `commands[${index}].purpose`,
      { required: true, maxLength: 2000 }
    );
    return { command, purpose };
  });
}

function validateQuestion(input, track) {
  if (!isRecord(input)) {
    throw new Error("Question data must be a JSON object.");
  }
  const question = {
    question: readText(input.question, "question", { required: true }),
    answer: readText(input.answer, "answer", { required: true }),
    experience: readText(input.experience, "experience", {
      required: true,
      maxLength: 40,
    }),
    questionType: readText(input.questionType, "questionType", {
      required: true,
      maxLength: 80,
    }),
  };
  if (!validExperienceBands.has(question.experience)) {
    throw new Error("experience must be one of the supported experience bands.");
  }

  const category = readText(input.category, "category", { maxLength: 120 });
  if (track === "general" && !category) {
    throw new Error("category is required for general interview questions.");
  }
  if (category) question.category = category;

  for (const field of ["scenario", "example"]) {
    const text = readText(input[field], field);
    if (text !== undefined) question[field] = text;
  }
  for (const field of ["steps", "keyPoints"]) {
    const lines = readStringArray(input[field], field);
    if (lines !== undefined) question[field] = lines;
  }
  const commands = validateCommands(input.commands);
  if (commands !== undefined) question.commands = commands;

  if (track === "ccna") {
    const topicId = readText(input.topicId, "topicId", {
      required: true,
      maxLength: 120,
    });
    if (!validCcnaTopicIds.has(topicId)) {
      throw new Error("topicId must match a topic in the CCNA curriculum.");
    }
    question.topicId = topicId;
  }
  return question;
}

function safeTokenMatch(expected, actual) {
  if (!expected || !actual) return false;
  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(actual);
  return (
    expectedBuffer.length === actualBuffer.length &&
    timingSafeEqual(expectedBuffer, actualBuffer)
  );
}

function bearerToken(request) {
  const value = request.headers.authorization;
  return typeof value === "string" && value.startsWith("Bearer ")
    ? value.slice(7)
    : "";
}

async function readJsonBody(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > 1024 * 1024) {
      const error = new Error("Request body exceeds the 1 MB limit.");
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    const error = new Error("Request body must contain valid JSON.");
    error.statusCode = 400;
    throw error;
  }
}

function mergeNewSeedRecords(store, seeds) {
  for (const track of validTracks) {
    const knownIds = new Set(store.seededIds[track]);
    const modifiedIds = new Set(store.modifiedIds[track]);
    const storedIds = new Set(
      store.collections[track].map((item) => item.id)
    );
    for (const seed of seeds[track]) {
      if (!knownIds.has(seed.id)) {
        knownIds.add(seed.id);
        if (!storedIds.has(seed.id)) {
          store.collections[track].push(cleanSeedItem(seed, track));
          storedIds.add(seed.id);
        }
      } else if (storedIds.has(seed.id) && !modifiedIds.has(seed.id)) {
        const index = store.collections[track].findIndex(
          (item) => item.id === seed.id
        );
        store.collections[track][index] = cleanSeedItem(seed, track);
      }
    }
    store.seededIds[track] = [...knownIds];
    store.modifiedIds[track] = [...modifiedIds];
  }
  return store;
}

export function createApiServer({
  dataFile = process.env.API_DATA_FILE
    ? resolve(projectDirectory, process.env.API_DATA_FILE)
    : defaultStorePath,
  adminToken = process.env.API_ADMIN_TOKEN || "",
  allowedOrigins = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  seeds = getSeedCollections(),
} = {}) {
  if (adminToken && Buffer.byteLength(adminToken) < 32) {
    throw new Error("API_ADMIN_TOKEN must be at least 32 characters long.");
  }
  const originAllowlist = new Set(
    allowedOrigins.length
      ? allowedOrigins
      : ["http://localhost:5173", "http://localhost:4173"]
  );
  let storePromise;
  let writeQueue = Promise.resolve();

  async function saveStore(store) {
    try {
      await mkdir(dirname(dataFile), { recursive: true });
      const temporaryFile = `${dataFile}.${randomUUID()}.tmp`;
      await writeFile(temporaryFile, JSON.stringify(store, null, 2), "utf8");
      await rename(temporaryFile, dataFile);
    } catch (error) {
      error.statusCode = 500;
      throw error;
    }
  }

  async function loadStore() {
    if (!storePromise) {
      storePromise = (async () => {
        await mkdir(dirname(dataFile), { recursive: true });
        let store;
        try {
          store = validateStore(
            JSON.parse(await readFile(dataFile, "utf8"))
          );
        } catch (error) {
          if (error.code !== "ENOENT") {
            if (!error.statusCode) error.statusCode = 500;
            throw error;
          }
          store = createStore(seeds);
        }
        mergeNewSeedRecords(store, seeds);
        await saveStore(store);
        return store;
      })().catch((error) => {
        storePromise = undefined;
        throw error;
      });
    }
    return storePromise;
  }

  function mutateStore(mutator) {
    const operation = writeQueue.then(async () => {
      const store = await loadStore();
      const result = await mutator(store);
      await saveStore(store);
      return result;
    });
    writeQueue = operation.catch(() => {});
    return operation;
  }

  const server = createServer(async (request, response) => {
    const origin = request.headers.origin;
    if (origin && !originAllowlist.has(origin)) {
      jsonResponse(response, 403, { error: "Origin is not allowed." });
      return;
    }
    const corsHeaders = origin
      ? {
          "access-control-allow-origin": origin,
          "access-control-allow-methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
          "access-control-allow-headers": "Content-Type, Authorization",
          vary: "Origin",
        }
      : {};
    if (request.method === "OPTIONS") {
      response.writeHead(204, corsHeaders);
      response.end();
      return;
    }

    let url;
    try {
      url = new URL(request.url, "http://localhost");
    } catch {
      jsonResponse(response, 400, { error: "Invalid request URL." }, corsHeaders);
      return;
    }
    const segments = url.pathname.split("/").filter(Boolean);
    const send = (status, payload) =>
      jsonResponse(response, status, payload, corsHeaders);

    try {
      if (request.method === "GET" && url.pathname === "/api/health") {
        const store = await loadStore();
        send(200, {
          status: "ok",
          writable: Boolean(adminToken),
          counts: {
            ccna: store.collections.ccna.length,
            general: store.collections.general.length,
          },
        });
        return;
      }

      if (
        request.method === "POST" &&
        url.pathname === "/api/admin/session"
      ) {
        const body = await readJsonBody(request);
        if (!adminToken) {
          send(503, { error: "Content editing is disabled on this API." });
        } else if (!safeTokenMatch(adminToken, body?.token)) {
          send(401, { error: "The admin token is invalid." });
        } else {
          send(200, { authenticated: true });
        }
        return;
      }

      if (segments[0] !== "api") {
        send(404, { error: "API route not found." });
        return;
      }
      const isQuestionRoute = segments[1] === "questions";
      const isTroubleshootingRoute = segments[1] === "troubleshooting";

      if (
        request.method === "GET" &&
        url.pathname === "/api/admin/export"
      ) {
        if (!adminToken) {
          send(503, { error: "Content editing is disabled on this API." });
          return;
        }
        if (!safeTokenMatch(adminToken, bearerToken(request))) {
          send(401, { error: "Admin authentication is required." });
          return;
        }
        const store = await loadStore();
        send(200, store);
        return;
      }

      if (
        request.method === "GET" &&
        isQuestionRoute &&
        segments.length === 2
      ) {
        const track = url.searchParams.get("track");
        if (!validTracks.has(track)) {
          send(400, { error: "Specify track=ccna or track=general." });
          return;
        }
        const store = await loadStore();
        send(200, store.collections[track]);
        return;
      }

      if (
        request.method === "GET" &&
        isTroubleshootingRoute &&
        segments.length === 2
      ) {
        const requestedTrack = url.searchParams.get("track") || "all";
        if (requestedTrack !== "all" && !validTracks.has(requestedTrack)) {
          send(400, { error: "track must be all, ccna, or general." });
          return;
        }
        const store = await loadStore();
        const tracks =
          requestedTrack === "all" ? [...validTracks] : [requestedTrack];
        const scenarios = tracks.flatMap((track) =>
          store.collections[track]
            .filter(
              (item) =>
                item.questionType?.toLowerCase() === "troubleshooting"
            )
            .map((item) => ({ ...item, track }))
        );
        send(200, scenarios);
        return;
      }

      if (
        isQuestionRoute &&
        request.method === "POST" &&
        segments.length === 3
      ) {
        const track = segments[2];
        if (!validTracks.has(track)) {
          send(400, { error: "Track must be ccna or general." });
          return;
        }
        if (!adminToken) {
          send(503, { error: "Content editing is disabled on this API." });
          return;
        }
        if (!safeTokenMatch(adminToken, bearerToken(request))) {
          send(401, { error: "Admin authentication is required." });
          return;
        }
        const data = validateQuestion(await readJsonBody(request), track);
        const created = await mutateStore((store) => {
          const item = { id: randomUUID(), ...data };
          store.collections[track].push(item);
          return item;
        });
        send(201, created);
        return;
      }

      if (
        isQuestionRoute &&
        ["PUT", "PATCH", "DELETE"].includes(request.method) &&
        segments.length === 4
      ) {
        const track = segments[2];
        const id = decodeURIComponent(segments[3]);
        if (!validTracks.has(track) || !id) {
          send(400, { error: "A valid track and question ID are required." });
          return;
        }
        if (!adminToken) {
          send(503, { error: "Content editing is disabled on this API." });
          return;
        }
        if (!safeTokenMatch(adminToken, bearerToken(request))) {
          send(401, { error: "Admin authentication is required." });
          return;
        }
        const updatedData =
          request.method === "DELETE"
            ? undefined
            : validateQuestion(await readJsonBody(request), track);
        const result = await mutateStore((store) => {
          const collection = store.collections[track];
          const index = collection.findIndex((item) => item.id === id);
          if (index < 0) return null;
          if (request.method === "DELETE") {
            const [deleted] = collection.splice(index, 1);
            return deleted;
          }
          const updated = { id, ...updatedData };
          collection[index] = updated;
          if (!store.modifiedIds[track].includes(id)) {
            store.modifiedIds[track].push(id);
          }
          return updated;
        });
        if (!result) {
          send(404, { error: "Question not found." });
        } else {
          send(200, result);
        }
        return;
      }

      send(404, { error: "API route not found." });
    } catch (error) {
      const status = error.statusCode || 400;
      send(status, {
        error:
          status >= 500
            ? "Unable to access the question store."
            : error.message,
      });
    }
  });

  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createApiServer();
  const port = Number(process.env.PORT || 3001);
  const host = process.env.HOST || "0.0.0.0";
  server.listen(port, host, () => {
    console.log(`Question content API listening on http://${host}:${port}`);
    if (!process.env.API_ADMIN_TOKEN) {
      console.warn(
        "API_ADMIN_TOKEN is not set; API writes are disabled. Set it in api/.env or the hosting service environment and restart the API."
      );
    }
  });
}
