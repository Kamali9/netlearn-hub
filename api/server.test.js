import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createApiServer } from "./server.js";
import ccnaInterviewQuestions from "../src/data/questions/ccna.json" with { type: "json" };
import generalInterviewQuestions from "../src/data/questions/general.json" with { type: "json" };

const adminToken = "test-admin-token-for-content-api";
const seededQuestions = {
  ccna: [
    {
      id: "vlan-seed",
      topicId: "vlan",
      question: "Seed CCNA question",
      answer: "Seed answer",
      experience: "0-2 years",
      questionType: "Conceptual",
    },
  ],
  general: [
    {
      id: "seed-troubleshooting",
      category: "Routing",
      question: "Seed troubleshooting scenario",
      answer: "Seed response",
      experience: "2-4 years",
      questionType: "Troubleshooting",
    },
    {
      id: "seed-concept",
      category: "Fundamentals",
      question: "Seed concept question",
      answer: "Seed response",
      experience: "0-2 years",
      questionType: "Conceptual",
    },
  ],
};

async function withApi(run, options = {}) {
  const directory = await mkdtemp(join(tmpdir(), "netlearn-question-api-"));
  const dataFile = join(directory, "content-store.json");
  const server = createApiServer({
    dataFile,
    adminToken,
    allowedOrigins: ["http://localhost:5173"],
    seeds: seededQuestions,
    ...options,
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}/api`;
  try {
    await run({ baseUrl, dataFile });
  } finally {
    await new Promise((resolveClose, rejectClose) =>
      server.close((error) => (error ? rejectClose(error) : resolveClose()))
    );
    await rm(directory, { recursive: true, force: true });
  }
}

async function jsonRequest(url, options = {}) {
  const response = await fetch(url, options);
  return { response, body: await response.json() };
}

test("serves seeded collections and filters troubleshooting records", async () => {
  await withApi(async ({ baseUrl }) => {
    const questions = await jsonRequest(`${baseUrl}/questions?track=general`);
    assert.equal(questions.response.status, 200);
    assert.equal(questions.body.length, 2);

    const scenarios = await jsonRequest(`${baseUrl}/troubleshooting`);
    assert.equal(scenarios.response.status, 200);
    assert.equal(scenarios.body.length, 1);
    assert.equal(scenarios.body[0].id, "seed-troubleshooting");
    assert.equal(scenarios.body[0].track, "general");
  });
});

test("seeds all current application question banks with unique IDs", async () => {
  await withApi(
    async ({ baseUrl }) => {
      const ccna = await jsonRequest(`${baseUrl}/questions?track=ccna`);
      const general = await jsonRequest(`${baseUrl}/questions?track=general`);
      assert.equal(ccna.body.length, ccnaInterviewQuestions.length);
      assert.equal(general.body.length, generalInterviewQuestions.length);
      assert.equal(
        new Set(ccna.body.map((item) => item.id)).size,
        ccna.body.length
      );
      assert.equal(
        new Set(general.body.map((item) => item.id)).size,
        general.body.length
      );
      assert.ok(ccna.body.every((item) => item.topicId && item.questionType));
    },
    { seeds: undefined }
  );
});

test("requires admin authentication and validates question data", async () => {
  await withApi(async ({ baseUrl }) => {
    const url = `${baseUrl}/questions/general`;
    const unauthorized = await jsonRequest(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(unauthorized.response.status, 401);

    const invalid = await jsonRequest(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ question: "Missing required fields" }),
    });
    assert.equal(invalid.response.status, 400);
  });
});

test("creates, updates, and deletes shared question content", async () => {
  await withApi(async ({ baseUrl }) => {
    const endpoint = `${baseUrl}/questions/general`;
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    };
    const created = await jsonRequest(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        category: "Routing",
        question: "Created question",
        answer: "Created answer",
        experience: "4-6 years",
        questionType: "Troubleshooting",
        commands: [{ command: "show ip route", purpose: "Inspect routes." }],
      }),
    });
    assert.equal(created.response.status, 201);
    assert.ok(created.body.id);

    const updated = await jsonRequest(
      `${endpoint}/${created.body.id}`,
      {
        method: "PUT",
        headers,
        body: JSON.stringify({
          category: "Routing",
          question: "Updated question",
          answer: "Updated answer",
          experience: "4-6 years",
          questionType: "Troubleshooting",
        }),
      }
    );
    assert.equal(updated.response.status, 200);
    assert.equal(updated.body.question, "Updated question");

    const scenarios = await jsonRequest(`${baseUrl}/troubleshooting`);
    assert.ok(scenarios.body.some((item) => item.id === created.body.id));

    const deleted = await jsonRequest(
      `${endpoint}/${created.body.id}`,
      { method: "DELETE", headers }
    );
    assert.equal(deleted.response.status, 200);
    assert.equal(deleted.body.id, created.body.id);
  });
});

test("persists API edits while syncing untouched and newly added source seeds", async () => {
  const directory = await mkdtemp(join(tmpdir(), "netlearn-question-api-"));
  const dataFile = join(directory, "content-store.json");
  const persistedSeeds = {
    ccna: seededQuestions.ccna,
    general: [
      ...seededQuestions.general,
      {
        id: "source-managed",
        category: "Operations",
        question: "Original source question",
        answer: "Original source answer",
        experience: "2-4 years",
        questionType: "Conceptual",
      },
    ],
  };
  const server = createApiServer({
    dataFile,
    adminToken,
    allowedOrigins: [],
    seeds: persistedSeeds,
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const baseUrl = `http://127.0.0.1:${server.address().port}/api`;
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${adminToken}`,
  };
  try {
    const deleted = await jsonRequest(
      `${baseUrl}/questions/general/seed-troubleshooting`,
      { method: "DELETE", headers }
    );
    assert.equal(deleted.response.status, 200);
    const updated = await jsonRequest(
      `${baseUrl}/questions/general/seed-concept`,
      {
        method: "PUT",
        headers,
        body: JSON.stringify({
          category: "Fundamentals",
          question: "API-managed question",
          answer: "API-managed answer",
          experience: "0-2 years",
          questionType: "Conceptual",
        }),
      }
    );
    assert.equal(updated.response.status, 200);
    await new Promise((resolveClose) => server.close(resolveClose));

    const updatedSeeds = {
      ccna: seededQuestions.ccna,
      general: [
        {
          ...seededQuestions.general[1],
          question: "Changed in code",
          answer: "This source update must not overwrite an API edit.",
        },
        {
          ...persistedSeeds.general[2],
          answer: "Updated by a code release",
        },
        {
          id: "new-code-seed",
          category: "Operations",
          question: "Added in a code release",
          answer: "New seed answer",
          experience: "2-4 years",
          questionType: "Conceptual",
        },
      ],
    };
    const restartedServer = createApiServer({
      dataFile,
      adminToken,
      allowedOrigins: [],
      seeds: updatedSeeds,
    });
    restartedServer.listen(0, "127.0.0.1");
    await once(restartedServer, "listening");
    try {
      const currentUrl = `http://127.0.0.1:${restartedServer.address().port}/api`;
      const collection = await jsonRequest(
        `${currentUrl}/questions?track=general`
      );
      assert.deepEqual(
        collection.body.map((item) => item.id).sort(),
        ["new-code-seed", "seed-concept", "source-managed"]
      );
      assert.equal(
        collection.body.find((item) => item.id === "seed-concept").answer,
        "API-managed answer"
      );
      assert.equal(
        collection.body.find((item) => item.id === "source-managed").answer,
        "Updated by a code release"
      );
      const stored = JSON.parse(await readFile(dataFile, "utf8"));
      assert.ok(stored.seededIds.general.includes("seed-troubleshooting"));
      assert.ok(stored.seededIds.general.includes("new-code-seed"));
      assert.ok(stored.modifiedIds.general.includes("seed-concept"));
    } finally {
      await new Promise((resolveClose) => restartedServer.close(resolveClose));
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});


test("exports the current content store only to an authenticated admin", async () => {
  await withApi(async ({ baseUrl }) => {
    const denied = await jsonRequest(`${baseUrl}/admin/export`);
    assert.equal(denied.response.status, 401);

    const allowed = await jsonRequest(`${baseUrl}/admin/export`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(allowed.response.status, 200);
    assert.equal(allowed.body.schemaVersion, 1);
    assert.equal(allowed.body.collections.ccna.length, 1);
    assert.equal(allowed.body.collections.general.length, 2);
  });
});

test("rejects browser origins not in the CORS allowlist", async () => {
  await withApi(async ({ baseUrl }) => {
    const response = await fetch(`${baseUrl}/health`, {
      headers: { Origin: "https://untrusted.example" },
    });
    assert.equal(response.status, 403);
  });
});
