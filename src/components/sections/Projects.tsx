import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RevealOnScroll } from "../RevealOnScroll";
import { Project, projectsData } from "../../data/ProjectsData";

/* ---------- Status ---------- */

const statusStyles: Record<string, { dot: string; badge: string; label: string }> = {
  completed: {
    dot: "bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.6)]",
    badge: "border-green-400/30 bg-green-500/10 text-green-300",
    label: "Released",
  },
  development: {
    dot: "bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.6)]",
    badge: "border-yellow-400/30 bg-yellow-500/10 text-yellow-300",
    label: "Development",
  },
};

/* ---------- GitHub releases (latest version + total downloads) ---------- */

interface GithubStats {
  version: string;
  downloads: number;
}

interface GithubRelease {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  assets: { name: string; download_count: number }[];
}

/** Matches https://github.com/<owner>/<repo>/releases[/latest] */
const GITHUB_RELEASES_RE =
  /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/releases(?:\/latest)?\/?(?:[?#].*)?$/i;

/** Updater metadata is downloaded on every update check, so it would inflate the count. */
const IGNORED_ASSET_RE = /(^latest\.json$|\.sig$|\.blockmap$|\.ya?ml$)/i;

const GITHUB_CACHE_TTL = 10 * 60 * 1000; // unauthenticated API: 60 requests / hour / IP

const parseGithubReleases = (link: string): { owner: string; repo: string } | null => {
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
      const cached = JSON.parse(raw) as { t: number; data: GithubStats };
      if (Date.now() - cached.t < GITHUB_CACHE_TTL) return cached.data;
    }
  } catch {
    /* storage unavailable, just fetch */
  }

  const response = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/releases?per_page=100`,
    { signal, headers: { Accept: "application/vnd.github+json" } },
  );
  if (!response.ok) {
    throw new Error(`GitHub API status ${response.status}`);
  }

  const releases = (await response.json()) as GithubRelease[];
  const latest = releases.find((release) => !release.draft && !release.prerelease);
  if (!latest) {
    throw new Error("No published release found");
  }

  const downloads = releases.reduce(
    (total, release) =>
      total +
      release.assets.reduce(
        (sum, asset) => (IGNORED_ASSET_RE.test(asset.name) ? sum : sum + asset.download_count),
        0,
      ),
    0,
  );

  const data: GithubStats = {
    version: /^\d/.test(latest.tag_name) ? `v${latest.tag_name}` : latest.tag_name,
    downloads,
  };

  try {
    sessionStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), data }));
  } catch {
    /* ignore */
  }

  return data;
};

const useGithubStats = (projects: Project[]) => {
  const targets = useMemo(
    () =>
      projects.flatMap((project) => {
        const repo = parseGithubReleases(project.link);
        return repo ? [{ id: project.id, ...repo }] : [];
      }),
    [projects],
  );

  const ids = useMemo(() => new Set(targets.map((target) => target.id)), [targets]);
  const [stats, setStats] = useState<Record<string, GithubStats>>({});
  const [loading, setLoading] = useState(targets.length > 0);

  useEffect(() => {
    if (targets.length === 0) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    Promise.allSettled(
      targets.map((target) => fetchGithubStats(target.owner, target.repo, controller.signal)),
    ).then((results) => {
      if (controller.signal.aborted) return;

      const next: Record<string, GithubStats> = {};
      results.forEach((result, index) => {
        if (result.status === "fulfilled") {
          next[targets[index].id] = result.value;
        } else {
          console.warn(`GitHub stats failed for ${targets[index].id}:`, result.reason);
        }
      });
      setStats(next);
      setLoading(false);
    });

    return () => controller.abort();
  }, [targets]);

  return { ids, stats, loading };
};

type GithubData = ReturnType<typeof useGithubStats>;

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = statusStyles[status] ?? statusStyles.completed;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] backdrop-blur-md sm:px-2.5 sm:py-1 sm:text-xs ${s.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
};

/* ---------- Small pieces ---------- */

const ArrowIcon: React.FC<{ dir: "left" | "right" }> = ({ dir }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={dir === "left" ? "M15 18l-6-6 6-6" : "M9 6l6 6-6 6"} />
  </svg>
);

const NoPreview: React.FC<{ text: string }> = ({ text }) => (
  <div className="flex h-full w-full flex-col items-center justify-center bg-linear-to-br from-zinc-900 to-zinc-950 px-6 text-center">
    <svg
      className="mb-3 h-12 w-12 text-zinc-600"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
    <p className="text-sm text-zinc-500 select-none">{text}</p>
  </div>
);

interface StatCardProps {
  tone: "blue" | "emerald" | "zinc";
  icon: React.ReactNode;
  label: string;
  source: string;
  value: string;
}

const StatCard: React.FC<StatCardProps> = ({ tone, icon, label, source, value }) => {
  const iconWrap =
    tone === "blue"
      ? "border-blue-400/25 bg-blue-500/10 text-blue-400"
      : tone === "emerald"
        ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-300"
        : "border-white/10 bg-white/5 text-zinc-400";
  const valueColor =
    tone === "blue" ? "text-blue-300" : tone === "emerald" ? "text-emerald-300" : "text-zinc-300";

  return (
    <div className="flex items-center gap-3.5">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${iconWrap}`}
      >
        {icon}
      </div>
      <div className="leading-tight">
        <div className={`${tone === "zinc" ? "" : "min-w-24"} text-xl font-semibold tabular-nums select-none ${valueColor}`}>
          {value}
        </div>
        <div className="mt-0.5 text-xs text-zinc-500 select-none">
          {source ? `${label} ${source}` : label}
        </div>
      </div>
    </div>
  );
};

/* ---------- One project layer (all layers are stacked, height = tallest) ---------- */

type ImageState = "loaded" | "error";

const ProjectDescription: React.FC<{ text: string }> = ({ text }) => {
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const element = descriptionRef.current;
    if (!element) return;

    const measureOverflow = () => {
      setIsOverflowing(element.scrollHeight > element.clientHeight + 1);
    };

    measureOverflow();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measureOverflow);
      return () => window.removeEventListener("resize", measureOverflow);
    }

    const observer = new ResizeObserver(measureOverflow);
    observer.observe(element);
    return () => observer.disconnect();
  }, [text]);

  return (
    <div className="group/description relative min-h-14 max-w-2xl">
      <p
        ref={descriptionRef}
        className="line-clamp-2 min-h-14 text-sm leading-7 text-zinc-400 select-none sm:text-base"
      >
        {text}
      </p>
      {isOverflowing && (
        <p
          aria-hidden="true"
          className="pointer-events-none invisible absolute inset-x-0 top-0 z-30 rounded-xl border border-white/10 bg-[#111114]/95 px-4 py-3 text-sm leading-7 text-zinc-300 opacity-0 shadow-xl backdrop-blur-xl transition-[opacity,visibility] duration-150 group-hover/description:visible group-hover/description:opacity-100"
        >
          {text}
        </p>
      )}
    </div>
  );
};

interface ProjectDetailProps {
  project: Project;
  active: boolean;
  downloadValue: string;
  /** version shown in the action bar (GitHub tag when available) */
  version: string;
  /** formatted GitHub download count, or null when the project is not a GitHub release project */
  githubDownloads: string | null;
  imageState: ImageState | undefined;
  onImageState: (id: string, state: ImageState) => void;
  showSpinner: boolean;
  /** false = the image is not requested yet (layer is far from the active one) */
  loadImage: boolean;
}

const ProjectDetailBase: React.FC<ProjectDetailProps> = ({
  project,
  active,
  downloadValue,
  version,
  githubDownloads,
  imageState,
  onImageState,
  showSpinner,
  loadImage,
}) => {
  const imageFailed = imageState === "error";

  return (
    <div
      aria-hidden={!active}
      className={`relative col-start-1 row-start-1 flex min-w-0 flex-col ${
        active ? "z-10" : "pointer-events-none z-0"
      }`}
    >
      {/* Ambient glow: the project's own colors bleed into the panel */}
      {loadImage && project.image && !imageFailed && (
        <img
          src={project.image}
          alt=""
          aria-hidden="true"
          draggable="false"
          decoding="async"
          className={`pointer-events-none absolute inset-x-0 top-0 h-96 w-full scale-125 object-cover object-center blur-3xl saturate-150 transition-opacity duration-500 select-none ${
            active ? "opacity-30" : "opacity-0"
          }`}
        />
      )}

      {/* Hero image: framed, full brightness */}
      <div
        className={`relative p-3 pb-0 transition-opacity duration-500 ease-out sm:p-4 sm:pb-0 ${
          active ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="relative h-56 overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.85)] sm:h-80">
          {project.image && !imageFailed ? (
            loadImage ? (
            <img
              src={project.image}
              alt={project.title}
              draggable="false"
              decoding="async"
              onDragStart={(event) => event.preventDefault()}
              onContextMenu={(event) => event.preventDefault()}
              onLoad={() => onImageState(project.id, "loaded")}
              onError={() => onImageState(project.id, "error")}
              className={`h-full w-full object-cover object-center transition-transform duration-1200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                active ? "scale-100" : "scale-[1.04]"
              }`}
            />
            ) : null
          ) : (
            <NoPreview
              text={
                project.image
                  ? `Unable to load preview for ${project.title}`
                  : `Preview not available for ${project.title}`
              }
            />
          )}

          {active && showSpinner && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/20">
              <div className="h-8 w-8 animate-spin rounded-full border-3 border-white/10 border-t-blue-500" />
            </div>
          )}

          {/* thin inner highlight instead of a dark fade */}
          <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-white/10 ring-inset" />

          {/* badges */}
          <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5 select-none sm:top-4 sm:left-4 sm:gap-2">
            <StatusBadge status={project.status} />
          </div>
        </div>
      </div>

      {/* Body */}
      <div
        aria-hidden={!active}
        className={`@container relative flex flex-1 flex-col gap-6 px-5 pt-5 pb-5 sm:gap-8 sm:px-8 sm:pt-6 sm:pb-8 ${
          active ? "visible" : "invisible"
        }`}
      >
        <div className="space-y-4">
          <h3 className="text-2xl leading-tight font-semibold tracking-tight text-zinc-100 select-none sm:text-3xl">
            {project.title}
          </h3>
          <ProjectDescription text={project.desc} />

          <div className="flex flex-wrap gap-2">
            {project.tech.map((tech, key) => (
              <span
                key={key}
                className={`cursor-default rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-300 select-none ${
                  key === 0
                    ? "border-blue-500/25 bg-blue-500/10 text-blue-200 hover:border-blue-400/40 hover:bg-blue-500/15"
                    : "border-white/10 bg-white/5 text-zinc-400 hover:border-white/20 hover:bg-white/8 hover:text-zinc-200"
                }`}
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Action bar: pinned to the bottom, same place in every project */}
        <div className="mt-auto flex flex-col gap-5 rounded-2xl border border-white/6 bg-white/3 p-4 @2xl:flex-row @2xl:items-center @2xl:justify-between @2xl:gap-4 @2xl:pl-5">
          <div className="flex flex-col gap-4 @md:min-h-11 @md:flex-row @md:items-center @md:gap-5">
            <StatCard
              tone="zinc"
              label="Version"
              source=""
              value={version}
              icon={
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" stroke="currentColor" strokeWidth="0.5">
                  <path d="M21.007 8.222A3.738 3.738 0 0 0 15.045 5.2a3.737 3.737 0 0 0 1.156 6.583 2.988 2.988 0 0 1-2.668 1.67h-2.99a4.456 4.456 0 0 0-2.989 1.165V7.4a3.737 3.737 0 1 0-1.494 0v9.117a3.776 3.776 0 1 0 1.816.099 2.99 2.99 0 0 1 2.668-1.667h2.99a4.484 4.484 0 0 0 4.223-3.039 3.736 3.736 0 0 0 3.25-3.687zM4.565 3.738a2.242 2.242 0 1 1 4.484 0 2.242 2.242 0 0 1-4.484 0zm4.484 16.441a2.242 2.242 0 1 1-4.484 0 2.242 2.242 0 0 1 4.484 0zm8.221-9.715a2.242 2.242 0 1 1 0-4.485 2.242 2.242 0 0 1 0 4.485z" />
                </svg>
              }
            />
            {(project.downloads === "modrinth" ||
              githubDownloads !== null ||
              typeof project.plays === "number") && (
              <>
                <div className="h-px w-full bg-white/8 @md:hidden" aria-hidden="true" />
                <div className="hidden h-8 w-px bg-white/10 @md:block" aria-hidden="true" />
              </>
            )}
            {project.downloads === "modrinth" ? (
              <StatCard
                tone="blue"
                label="Downloads"
                source="from Modrinth"
                value={downloadValue}
                icon={
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3v14" />
                    <path d="m7 10 5 5 5-5" />
                    <path d="M5 19h14" />
                  </svg>
                }
              />
            ) : githubDownloads !== null ? (
              <StatCard
                tone="blue"
                label="Downloads"
                source="from GitHub"
                value={githubDownloads}
                icon={
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3v14" />
                    <path d="m7 10 5 5 5-5" />
                    <path d="M5 19h14" />
                  </svg>
                }
              />
            ) : typeof project.plays === "number" ? (
              <StatCard
                tone="emerald"
                label="Played"
                source="from Statistics"
                value={project.plays.toLocaleString()}
                icon={
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 3v18l15-9L5 3z" />
                  </svg>
                }
              />
            ) : null}
          </div>

          {active && (
            <a
              href={project.link}
              className={`group inline-flex w-full items-center justify-center gap-2.5 rounded-full py-2.5 pr-2.5 pl-5 @2xl:w-auto text-sm font-semibold transition-all duration-300 select-none ${
                project.disabled
                  ? "cursor-not-allowed border border-zinc-800 bg-zinc-900 text-zinc-500"
                  : "border border-blue-500/30 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20 hover:shadow-[0_0_20px_rgba(59,130,246,0.18)]"
              }`}
              style={project.disabled ? { pointerEvents: "none" } : {}}
              tabIndex={project.disabled ? -1 : 0}
              aria-disabled={project.disabled}
            >
              <span>{project.linkLabel || "Open project"}</span>
              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-full border transition-transform ${
                  project.disabled
                    ? "border-zinc-800 bg-zinc-900 text-zinc-500"
                    : "border-blue-400/20 bg-zinc-950/60 text-blue-300 group-hover:translate-x-0.5"
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" />
                  <path d="M13 5l7 7-7 7" />
                </svg>
              </span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

const ProjectDetail = memo(ProjectDetailBase);

/* ---------- Showcase ---------- */

/** Optional: add `thumb` (a small image) to a project in ProjectsData to make the list lighter. */
type ProjectWithThumb = Project & { thumb?: string | null };

interface ProjectListItemProps {
  project: Project;
  index: number;
  isActive: boolean;
  onSelect: (index: number) => void;
}

const ProjectListItem = memo<ProjectListItemProps>(function ProjectListItem({
  project,
  index,
  isActive,
  onSelect,
}) {
  const thumb = (project as ProjectWithThumb).thumb ?? project.image;

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => onSelect(index)}
      className={`group relative flex min-w-48 shrink-0 snap-center cursor-pointer items-center gap-2.5 rounded-2xl border py-1.5 pr-3.5 pl-1.5 text-left transition-all duration-300 select-none lg:min-w-0 lg:snap-align-none lg:gap-3 lg:rounded-xl lg:px-4 lg:py-3.5 ${
        isActive
          ? "border-blue-500/30 bg-blue-500/10 lg:border-blue-400/10 lg:bg-linear-to-r lg:from-blue-500/12 lg:to-transparent"
          : "border-transparent hover:border-white/10 hover:bg-white/4 lg:hover:border-white/5 lg:hover:bg-white/3"
      }`}
    >
      <span
        className={`absolute top-1/2 left-0 hidden h-7 w-0.5 -translate-y-1/2 rounded-full bg-blue-400 transition-opacity duration-300 lg:block ${
          isActive ? "opacity-100" : "opacity-0"
        }`}
      />

      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 lg:hidden">
        {thumb ? (
          <img
            src={thumb}
            alt=""
            draggable="false"
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-cover object-center transition-opacity duration-300 ${
              isActive ? "opacity-100" : "opacity-60 group-hover:opacity-90"
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-zinc-600">
            {project.title.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1 pr-2 lg:pr-0">
        <div
          className={`truncate text-sm font-medium transition-colors duration-300 ${
            isActive ? "text-zinc-100" : "text-zinc-400 group-hover:text-zinc-200"
          }`}
        >
          {project.title}
        </div>
        <div className="truncate text-xs text-zinc-500">{project.tech[0]}</div>
      </div>

      <span
        aria-hidden="true"
        className={`hidden h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all duration-200 lg:flex ${
          isActive
            ? "bg-blue-400/10 text-blue-300"
            : "text-zinc-600 opacity-0 group-hover:translate-x-0.5 group-hover:opacity-100"
        }`}
      >
        <ArrowIcon dir="right" />
      </span>
    </button>
  );
});

interface ProjectShowcaseProps {
  projects: Project[];
  downloads: number | null;
  loading: boolean;
  error: string | null;
  github: GithubData;
}

const ProjectShowcase: React.FC<ProjectShowcaseProps> = ({
  projects,
  downloads,
  loading,
  error,
  github,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lastInteraction, setLastInteraction] = useState(Date.now());
  const [imageStates, setImageStates] = useState<Record<string, ImageState>>({});
  const [showSpinner, setShowSpinner] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );
  const [visitedIds, setVisitedIds] = useState<Set<string>>(() => new Set());

  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const activeIndexRef = useRef(0);
  activeIndexRef.current = activeIndex;

  const activeProject = projects[activeIndex] ?? projects[0];
  const activeImageState = activeProject ? imageStates[activeProject.id] : undefined;

  const handleImageState = useCallback((id: string, state: ImageState) => {
    setImageStates((prev) => (prev[id] === state ? prev : { ...prev, [id]: state }));
  }, []);

  /* stable, so memoized list items / layers don't re-render needlessly */
  const switchProject = useCallback((index: number) => {
    if (index === activeIndexRef.current) return;
    setLastInteraction(Date.now());
    setActiveIndex(index);
  }, []);

  /* images are requested only for the active project and its two neighbours,
     everything visited once stays mounted (no reload when going back) */
  const nearIds = useMemo(() => {
    const ids = new Set<string>();
    const n = projects.length;
    if (n === 0) return ids;
    [activeIndex, activeIndex + 1, activeIndex - 1].forEach((i) => {
      const project = projects[((i % n) + n) % n];
      if (project) ids.add(project.id);
    });
    return ids;
  }, [projects, activeIndex]);

  useEffect(() => {
    setVisitedIds((prev) => {
      let changed = false;
      const next = new Set(prev);
      nearIds.forEach((id) => {
        if (!next.has(id)) {
          next.add(id);
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [nearIds]);

  /* pause autoplay when the section is off-screen or the tab is in the background */
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  /* spinner only if the active image is really still loading */
  useEffect(() => {
    if (!activeProject?.image || activeImageState) {
      setShowSpinner(false);
      return;
    }
    const timer = window.setTimeout(() => setShowSpinner(true), 150);
    return () => {
      clearTimeout(timer);
      setShowSpinner(false);
    };
  }, [activeProject?.id, activeProject?.image, activeImageState]);

  /* index guard */
  useEffect(() => {
    if (projects.length === 0) {
      setActiveIndex(0);
      return;
    }
    if (activeIndex >= projects.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, projects.length]);

  /* autoplay (20s idle, then every 10s) */
  useEffect(() => {
    if (projects.length <= 1 || !inView || !pageVisible) return;

    let intervalId: number | undefined;
    const timerId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        setActiveIndex((current) => (current + 1) % projects.length);
      }, 10000);
    }, 20000);

    return () => {
      window.clearTimeout(timerId);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, [projects.length, lastInteraction, inView, pageVisible]);

  /* keep the active list item visible (horizontal list on mobile, vertical on desktop) */
  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[activeIndex] as HTMLElement | undefined;
    if (!list || !item) return;

    if (window.matchMedia("(min-width: 1024px)").matches) {
      const top = item.offsetTop - list.clientHeight / 2 + item.clientHeight / 2;
      list.scrollTo({ top, behavior: "smooth" });
    } else {
      const left = item.offsetLeft - list.clientWidth / 2 + item.clientWidth / 2;
      list.scrollTo({ left, behavior: "smooth" });
    }
  }, [activeIndex]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    switchProject(
      dx < 0
        ? (activeIndex + 1) % projects.length
        : (activeIndex - 1 + projects.length) % projects.length,
    );
  };

  if (!activeProject) return null;

  const glass =
    "rounded-[1.75rem] border border-white/[0.06] bg-[#0a0a0c]/85 backdrop-blur-xl shadow-xl";

  const downloadValue = loading
    ? "Loading.."
    : downloads !== null
      ? downloads.toLocaleString()
      : "Unavailable";

  return (
    <div ref={rootRef} className="space-y-4">
      {error && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400 select-none">
          ERROR: Failed to load download statistics! ({error})
        </div>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* ---------- Project list (same height as the detail panel) ---------- */}
        <div className={`${glass} relative min-w-0 p-2 lg:flex lg:h-full lg:min-h-0 lg:flex-col lg:overflow-hidden lg:p-0`}>
          <div className="hidden shrink-0 items-center justify-between border-b border-white/6 px-5 py-4 lg:flex">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-blue-400/15 bg-blue-500/8 text-blue-300">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="h-3.5 w-3.5"
                  fill="currentColor"
                >
                  <circle cx="3" cy="3" r="1.25" />
                  <circle cx="8" cy="3" r="1.25" />
                  <circle cx="13" cy="3" r="1.25" />
                  <circle cx="3" cy="8" r="1.25" />
                  <circle cx="8" cy="8" r="1.25" />
                  <circle cx="13" cy="8" r="1.25" />
                  <circle cx="3" cy="13" r="1.25" />
                  <circle cx="8" cy="13" r="1.25" />
                  <circle cx="13" cy="13" r="1.25" />
                </svg>
              </span>
              <span className="text-[11px] font-semibold tracking-[0.16em] text-zinc-500">
                PROJECTS
              </span>
            </div>
            <span className="rounded-md border border-white/8 bg-white/3 px-2 py-1 font-mono text-[10px] tabular-nums text-zinc-500">
              {String(projects.length).padStart(2, "0")}
            </span>
          </div>
          <div
            ref={listRef}
            role="tablist"
            aria-label="Projects"
            className="relative flex snap-x gap-1.5 overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden lg:relative lg:min-h-0 lg:flex-1 lg:snap-none lg:flex-col lg:gap-1 lg:overflow-x-hidden lg:overflow-y-auto lg:p-2"
          >
            {projects.map((project, index) => (
              <ProjectListItem
                key={project.id}
                project={project}
                index={index}
                isActive={index === activeIndex}
                onSelect={switchProject}
              />
            ))}
          </div>
        </div>

        {/* ---------- Detail: all projects stacked, the tallest sets the height ---------- */}
        <div
          className={`${glass} relative min-w-0 touch-pan-y overflow-hidden`}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="grid grid-cols-[minmax(0,1fr)]">
            {projects.map((project, index) => {
              const isActive = index === activeIndex;
              const isGithub = github.ids.has(project.id);
              const githubStats = github.stats[project.id];
              return (
                <ProjectDetail
                  key={project.id}
                  project={project}
                  active={isActive}
                  downloadValue={project.downloads === "modrinth" ? downloadValue : ""}
                  version={githubStats?.version ?? project.version}
                  githubDownloads={
                    isGithub
                      ? githubStats
                        ? githubStats.downloads.toLocaleString()
                        : github.loading
                          ? "Loading.."
                          : "Unavailable"
                      : null
                  }
                  imageState={imageStates[project.id]}
                  onImageState={handleImageState}
                  showSpinner={isActive && showSpinner}
                  loadImage={nearIds.has(project.id) || visitedIds.has(project.id)}
                />
              );
            })}
          </div>

          {/* prev / next */}
          <div className="absolute top-6 right-6 z-30 flex items-center gap-1 rounded-full border border-white/10 bg-black/50 p-0.5 backdrop-blur-md sm:top-8 sm:right-8 sm:gap-1.5 sm:p-1">
            <button
              type="button"
              onClick={() => switchProject((activeIndex - 1 + projects.length) % projects.length)}
              className="cursor-pointer rounded-full p-1.5 text-zinc-300 sm:p-2 transition-all duration-200 select-none hover:bg-blue-500/15 hover:text-blue-200 active:scale-95"
              aria-label="Previous project"
            >
              <ArrowIcon dir="left" />
            </button>
            <button
              type="button"
              onClick={() => switchProject((activeIndex + 1) % projects.length)}
              className="cursor-pointer rounded-full p-1.5 text-zinc-300 sm:p-2 transition-all duration-200 select-none hover:bg-blue-500/15 hover:text-blue-200 active:scale-95"
              aria-label="Next project"
            >
              <ArrowIcon dir="right" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------- Section ---------- */

export const Projects: React.FC = () => {
  const [downloads, setDownloads] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchModrinthData = async (): Promise<void> => {
      try {
        setLoading(true);
        const response = await fetch("https://api.modrinth.com/v2/project/G4nmS8ee", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setDownloads(data.downloads);
      } catch (err) {
        if (controller.signal.aborted) return;
        const error = err instanceof Error ? err : new Error(String(err));
        console.error("Error fetching Modrinth data:", error);
        setError(error.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    fetchModrinthData();

    return () => controller.abort();
  }, []);

  const orderedProjects = useMemo(() => {
    return [...projectsData]
      .filter((project) => project.order >= 0)
      .sort((a, b) => {
        if (a.featured !== b.featured) {
          return Number(b.featured) - Number(a.featured);
        }
        return a.order - b.order;
      });
  }, []);

  const github = useGithubStats(orderedProjects);

  return (
    <section
      id="projects"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden py-12 sm:py-20"
    >
      <RevealOnScroll>
        <div className="relative z-10 mx-auto w-full min-w-0 max-w-6xl px-4">
          <ProjectShowcase
            projects={orderedProjects}
            downloads={downloads}
            loading={loading}
            error={error}
            github={github}
          />
        </div>
      </RevealOnScroll>
    </section>
  );
};