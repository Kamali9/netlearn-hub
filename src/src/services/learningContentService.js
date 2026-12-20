import networkingDetails from "../data/networking/networkingDetails.json";

const localContentUrl = "/data/learningTopicDetails.json";
const localSubtopicDetailUrls = [
  "/data/learning-topic-details/network-access.json",
  "/data/learning-topic-details/ip-connectivity.json",
  "/data/learning-topic-details/ip-services.json",
  "/data/learning-topic-details/security.json",
  "/data/learning-topic-details/automation.json",
];
const apiBaseUrl = import.meta.env.VITE_LEARNING_CONTENT_API_URL;
let localCatalogPromise;

const networkComponentLessons = {
  Routers: "router",
  "Layer 2 and Layer 3 Switches": "switch",
};

async function loadLocalCatalog() {
  if (!localCatalogPromise) {
    localCatalogPromise = Promise.all(
      [localContentUrl, ...localSubtopicDetailUrls].map(async (url) => {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(
            `Unable to load lesson content from ${url} (${response.status}).`
          );
        }

        return response.json();
      })
    )
      .then(([catalog, ...subtopicDetailCatalogs]) => ({
        catalog,
        subtopicDetailCatalogs,
      }))
      .catch((error) => {
        localCatalogPromise = undefined;
        throw error;
      });
  }

  return localCatalogPromise;
}

export async function getLearningSubtopicDetails(topicId, subtopic) {
  if (apiBaseUrl) {
    const baseUrl = apiBaseUrl.replace(/\/$/, "");
    const url = `${baseUrl}/topics/${encodeURIComponent(topicId)}/subtopics/${encodeURIComponent(subtopic)}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Unable to load lesson content (${response.status}).`);
    }

    const result = await response.json();
    if (
      !result?.topic ||
      typeof result.topic !== "object" ||
      Array.isArray(result.topic) ||
      typeof result.concept?.brief !== "string" ||
      typeof result.concept?.detail !== "string"
    ) {
      throw new Error(
        "The lesson API must return topic data and subtopic brief/detail content."
      );
    }

    return result;
  }

  const { catalog, subtopicDetailCatalogs } = await loadLocalCatalog();
  const topic = catalog[topicId];

  if (!topic) {
    throw new Error(`No lesson data is available for topic "${topicId}".`);
  }

  const concepts = subtopicDetailCatalogs.reduce(
    (merged, detailCatalog) => ({
      ...merged,
      ...(detailCatalog[topicId] || {}),
    }),
    topic.concepts || {}
  );
  const concept = concepts[subtopic];
  if (!concept) {
    throw new Error(
      `No lesson data is available for subtopic "${subtopic}" in topic "${topicId}".`
    );
  }

  const lessonId =
    topicId === "network-components"
      ? networkComponentLessons[subtopic]
      : undefined;

  return {
    topic,
    concept,
    lesson: lessonId ? networkingDetails[lessonId] : null,
  };
}
