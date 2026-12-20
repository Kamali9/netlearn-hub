import { useCallback, useEffect, useMemo, useState } from "react";

const storageKey = "netlearn-hub:learning-progress:v1";
const progressChangedEvent = "netlearn-hub:learning-progress-changed";
const emptyProgress = { completedSubtopics: [], updatedAt: null };

export const getSubtopicProgressId = (topicId, subtopic) =>
  `${topicId}::${subtopic}`;

function readProgress() {
  const storedValue = window.localStorage.getItem(storageKey);
  if (storedValue === null) return emptyProgress;

  let parsed;
  try {
    parsed = JSON.parse(storedValue);
  } catch {
    throw new Error(
      "Saved learning progress is invalid. Clear this site's saved progress and try again."
    );
  }

  if (
    !parsed ||
    !Array.isArray(parsed.completedSubtopics) ||
    parsed.completedSubtopics.some((item) => typeof item !== "string")
  ) {
    throw new Error(
      "Saved learning progress has an unexpected format."
    );
  }

  return {
    completedSubtopics: [...new Set(parsed.completedSubtopics)],
    updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : null,
  };
}

function saveProgress(completedSubtopics) {
  const progress = {
    completedSubtopics: [...new Set(completedSubtopics)],
    updatedAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    throw new Error(
      "Unable to save learning progress in this browser."
    );
  }

  window.dispatchEvent(new Event(progressChangedEvent));
  return progress;
}

function getErrorMessage(error) {
  return error instanceof Error
    ? error.message
    : "Unable to load learning progress.";
}

function getInitialSnapshot() {
  try {
    return { progress: readProgress(), error: "" };
  } catch (error) {
    return { progress: emptyProgress, error: getErrorMessage(error) };
  }
}

export default function useLearningProgress() {
  const [snapshot, setSnapshot] = useState(getInitialSnapshot);
  const { progress, error } = snapshot;

  const refreshProgress = useCallback(() => {
    try {
      setSnapshot({ progress: readProgress(), error: "" });
    } catch (loadError) {
      setSnapshot((current) => ({
        ...current,
        error: getErrorMessage(loadError),
      }));
    }
  }, []);

  useEffect(() => {
    window.addEventListener(progressChangedEvent, refreshProgress);
    window.addEventListener("storage", refreshProgress);

    return () => {
      window.removeEventListener(progressChangedEvent, refreshProgress);
      window.removeEventListener("storage", refreshProgress);
    };
  }, [refreshProgress]);

  const toggleSubtopic = useCallback((progressId) => {
    try {
      const current = readProgress();
      const completed = new Set(current.completedSubtopics);
      if (completed.has(progressId)) {
        completed.delete(progressId);
      } else {
        completed.add(progressId);
      }

      setSnapshot({ progress: saveProgress(completed), error: "" });
    } catch (saveError) {
      setSnapshot((current) => ({
        ...current,
        error: getErrorMessage(saveError),
      }));
    }
  }, []);

  const completedSubtopicIds = useMemo(
    () => new Set(progress.completedSubtopics),
    [progress.completedSubtopics]
  );

  return {
    completedSubtopics: progress.completedSubtopics,
    completedSubtopicIds,
    updatedAt: progress.updatedAt,
    error,
    toggleSubtopic,
  };
}
