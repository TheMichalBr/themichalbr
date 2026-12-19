import { useEffect, useState } from "react";

export const useModrinthDownloads = (projectId: string) => {
  const [downloads, setDownloads] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      setError("The download statistics request timed out.");
      setLoading(false);
      controller.abort();
    }, 15000);

    const fetchDownloads = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(
          `https://api.modrinth.com/v2/project/${projectId}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = (await response.json()) as { downloads?: unknown };
        if (typeof data.downloads !== "number") {
          throw new Error("The download statistics response was invalid.");
        }
        setDownloads(data.downloads);
      } catch (requestError) {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Download statistics are unavailable.",
        );
      } finally {
        window.clearTimeout(timeoutId);
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void fetchDownloads();
    return () => {
      window.clearTimeout(timeoutId);
      if (!timedOut) controller.abort();
    };
  }, [projectId]);

  return { downloads, loading, error };
};