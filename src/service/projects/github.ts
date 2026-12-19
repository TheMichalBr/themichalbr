import { useEffect, useMemo, useState } from "react";
import type { Project } from "../../data/ProjectsData";

export interface GithubStats {
  version: string;
  downloads: number;
}

interface GithubRelease {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  assets: { name: string; download_count: number }[];
}

const GITHUB_RELEASES_RE =
  /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/releases(?:\/latest)?\/?(?:[?#].*)?$/i;
const IGNORED_ASSET_RE = /(^latest\.json$|\.sig$|\.blockmap$|\.ya?ml$)/i;
const GITHUB_CACHE_TTL = 10 * 60 * 1000;

const parseGithubReleases = (
  link: string,
): { owner: string; repo: string } | null => {
  const match = link.match(GITHUB_RELEASES_RE);
  return match ? { owner: match[1], repo: match[2] } : null;
};

const fetchGithubStats = async (
  owner: string,
  repo: string,
  signal: AbortSignal,
): Promise<GithubStats> => {
  const cacheKey = `gh-releases:${owner}/${repo}`;

  try {
    const raw = sessionStorage.getItem(cacheKey);
    if (raw) {
      const cached = JSON.parse(raw) as {
        t?: number;
        data?: Partial<GithubStats>;
      };
      if (
        typeof cached.t === "number" &&
        typeof cached.data?.version === "string" &&
        typeof cached.data.downloads === "number" &&
        Date.now() - cached.t < GITHUB_CACHE_TTL
      ) {
        return cached.data as GithubStats;
      }
    }
  } catch {
    void 0;
  }

  const response = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/releases?per_page=100`,
    { signal, headers: { Accept: "application/vnd.github+json" } },
  );
  if (!response.ok) throw new Error(`GitHub API status ${response.status}`);

  const releases = (await response.json()) as GithubRelease[];
  const latest = releases.find(
    (release) => !release.draft && !release.prerelease,
  );
  if (!latest) throw new Error("No published release found");

  const downloads = releases.reduce(
    (total, release) =>
      total +
      release.assets.reduce(
        (sum, asset) =>
          IGNORED_ASSET_RE.test(asset.name) ? sum : sum + asset.download_count,
        0,
      ),
    0,
  );
  const data: GithubStats = {
    version: /^\d/.test(latest.tag_name)
      ? `v${latest.tag_name}`
      : latest.tag_name,
    downloads,
  };

  try {
    sessionStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), data }));
  } catch {
    void 0;
  }

  return data;
};

export const useGithubStats = (projects: Project[]) => {
  const targets = useMemo(
    () =>
      projects.flatMap((project) => {
        const repo = parseGithubReleases(project.link);
        return repo ? [{ id: project.id, ...repo }] : [];
      }),
    [projects],
  );
  const ids = useMemo(
    () => new Set(targets.map((target) => target.id)),
    [targets],
  );
  const [stats, setStats] = useState<Record<string, GithubStats>>({});
  const [loading, setLoading] = useState(targets.length > 0);
  const [failedIds, setFailedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    if (targets.length === 0) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setFailedIds(new Set());
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    Promise.allSettled(
      targets.map((target) =>
        fetchGithubStats(target.owner, target.repo, controller.signal),
      ),
    ).then((results) => {
      window.clearTimeout(timeoutId);
      if (controller.signal.aborted) {
        setLoading(false);
        setFailedIds(new Set(targets.map((target) => target.id)));
        return;
      }

      const next: Record<string, GithubStats> = {};
      const failed = new Set<string>();
      results.forEach((result, index) => {
        if (result.status === "fulfilled") {
          next[targets[index].id] = result.value;
        } else {
          failed.add(targets[index].id);
        }
      });
      setStats(next);
      setFailedIds(failed);
      setLoading(false);
    });

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [targets]);

  return { ids, stats, loading, failedIds };
};

export type GithubData = ReturnType<typeof useGithubStats>;