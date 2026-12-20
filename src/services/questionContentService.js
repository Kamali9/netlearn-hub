import { ccnaDomains } from "../data/ccna/ccnaTopics";
import { ccnaInterviewQuestions } from "../data/ccnaInterviewQuestions";
import { interviewConceptQuestions } from "../data/interviewConceptQuestions";
import { interviewQuestions } from "../data/interviewQuestions";

const configuredApiUrl = import.meta.env.VITE_CONTENT_API_URL?.trim();
export const isQuestionApiEnabled = Boolean(configuredApiUrl);
const apiBaseUrl = configuredApiUrl?.replace(/\/+$/, "");

const experienceBands = ["0-2 years", "2-4 years", "4-6 years"];
const questionType = (item) => item.questionType || "Troubleshooting";

function attachCcnaMetadata(item) {
  const domain = ccnaDomains.find((candidate) =>
    candidate.topics.some((topic) => topic.id === item.topicId)
  );
  const topic = domain?.topics.find((candidate) => candidate.id === item.topicId);
  if (!domain || !topic) return { ...item, track: "ccna" };
  return {
    ...item,
    category: domain.title,
    domainTitle: domain.title,
    domainNumber: domain.number,
    topicCode: topic.code,
    topicTitle: topic.title,
    track: "ccna",
  };
}

function getLocalCcnaQuestions() {
  const topicCounts = new Map();
  return ccnaInterviewQuestions.map((item) => {
    const index = (topicCounts.get(item.topicId) || 0) + 1;
    topicCounts.set(item.topicId, index);
    return attachCcnaMetadata({
      ...item,
      id: item.id || `${item.topicId}-${index}`,
    });
  });
}

function getLocalGeneralQuestions() {
  return [
    ...interviewConceptQuestions.map((item) => ({
      ...item,
      questionType: questionType(item),
      track: "general",
    })),
    ...interviewQuestions.map((item) => ({
      ...item,
      questionType: questionType(item),
      track: "general",
    })),
  ];
}

async function request(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      typeof result?.error === "string"
        ? result.error
        : `Question API request failed (${response.status}).`
    );
  }
  return result;
}

export async function getQuestionCollection(track) {
  if (!isQuestionApiEnabled) {
    return track === "ccna"
      ? getLocalCcnaQuestions()
      : getLocalGeneralQuestions();
  }

  const items = await request(`/questions?track=${encodeURIComponent(track)}`);
  if (!Array.isArray(items)) {
    throw new Error("The question API returned an invalid question collection.");
  }
  return track === "ccna"
    ? items.map(attachCcnaMetadata)
    : items.map((item) => ({ ...item, track: "general" }));
}

export async function getTroubleshootingCollection(track = "all") {
  if (!isQuestionApiEnabled) {
    const collections = [];
    if (track === "all" || track === "general") {
      collections.push(...getLocalGeneralQuestions());
    }
    if (track === "all" || track === "ccna") {
      collections.push(...getLocalCcnaQuestions());
    }
    return collections.filter(
      (item) => questionType(item).toLowerCase() === "troubleshooting"
    );
  }

  const items = await request(
    `/troubleshooting?track=${encodeURIComponent(track)}`
  );
  if (!Array.isArray(items)) {
    throw new Error(
      "The question API returned an invalid troubleshooting collection."
    );
  }
  return items.map((item) =>
    item.track === "ccna"
      ? attachCcnaMetadata(item)
      : { ...item, track: "general" }
  );
}

export async function authenticateQuestionAdmin(token) {
  if (!isQuestionApiEnabled) {
    throw new Error("Configure VITE_CONTENT_API_URL to enable shared editing.");
  }
  const result = await request("/admin/session", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
  if (result?.authenticated !== true) {
    throw new Error("The API did not confirm admin authentication.");
  }
}

export async function createQuestion(track, question, token) {
  return request(`/questions/${encodeURIComponent(track)}`, {
    method: "POST",
    token,
    body: JSON.stringify(question),
  });
}

export async function updateQuestion(track, id, question, token) {
  return request(
    `/questions/${encodeURIComponent(track)}/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      token,
      body: JSON.stringify(question),
    }
  );
}

export async function deleteQuestion(track, id, token) {
  return request(
    `/questions/${encodeURIComponent(track)}/${encodeURIComponent(id)}`,
    { method: "DELETE", token }
  );
}

export function getExperienceBands() {
  return experienceBands;
}
