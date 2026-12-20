import { useCallback, useEffect, useRef, useState } from "react";
import {
  getQuestionCollection,
  getTroubleshootingCollection,
  isQuestionApiEnabled,
} from "../services/questionContentService";

export default function useQuestionCollection({
  track,
  troubleshooting = false,
}) {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const requestId = useRef(0);
  const queryKey = `${troubleshooting ? "troubleshooting" : "questions"}:${track || "all"}`;

  const loadCollection = useCallback(
    () =>
      troubleshooting
        ? getTroubleshootingCollection(track || "all")
        : getQuestionCollection(track),
    [track, troubleshooting]
  );

  const refresh = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    setIsLoading(true);
    setError("");
    try {
      const result = await loadCollection();
      if (currentRequestId === requestId.current) {
        setItems(result);
        setLoadedKey(queryKey);
      }
    } catch (loadError) {
      if (currentRequestId === requestId.current) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load question content."
        );
      }
    } finally {
      if (currentRequestId === requestId.current) setIsLoading(false);
    }
  }, [loadCollection, queryKey]);

  useEffect(() => {
    let active = true;
    const currentRequestId = ++requestId.current;
    const loadInitialCollection = async () => {
      try {
        const result = await loadCollection();
        if (active && currentRequestId === requestId.current) {
          setItems(result);
          setError("");
          setLoadedKey(queryKey);
        }
      } catch (loadError) {
        if (active && currentRequestId === requestId.current) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load question content."
          );
        }
      } finally {
        if (active && currentRequestId === requestId.current) {
          setIsLoading(false);
        }
      }
    };

    loadInitialCollection();
    const intervalId = isQuestionApiEnabled
      ? window.setInterval(refresh, 30000)
      : undefined;
    return () => {
      active = false;
      requestId.current += 1;
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, [loadCollection, queryKey, refresh]);

  return {
    items,
    setItems,
    isLoading: isLoading || loadedKey !== queryKey,
    error,
    refresh,
    apiEnabled: isQuestionApiEnabled,
  };
}
