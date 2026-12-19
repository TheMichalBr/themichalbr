import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { RevealOnScroll } from "../RevealOnScroll";
import { Project, projectsData } from "../../data/ProjectsData";
import { useGithubStats, type GithubData } from "../../service/projects/github";
import { useModrinthDownloads } from "../../service/projects/modrinth";

const statusStyles: Record<
  string,
  { dot: string; badge: string; label: string }
> = {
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

type Platform = "windows" | "linux" | "macos" | "web" | "android" | "ios";

const platformLabels: Record<Platform, string> = {
  windows: "Windows",
  linux: "Linux",
  macos: "macOS",
  web: "Web",
  android: "Android",
  ios: "iOS",
};

const PlatformIcon: React.FC<{ platform: Platform }> = ({ platform }) => {
  const icon = (() => {
    switch (platform) {
      case "windows":
        return (
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M3 5.2 10.7 4v7H3V5.2Zm9.3-1.4L21 2.5v8.5h-8.7V3.8ZM3 12.6h7.7v7L3 18.4v-5.8Zm9.3 0H21v8.5l-8.7-1.2v-7.3Z" />
          </svg>
        );
      case "linux":
        return (
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <ellipse cx="12" cy="6.7" rx="5.2" ry="5.1" />
            <path d="M7.8 10.2c-2.1 1.5-3.1 4.1-2.8 7.2.3 3.1 2.7 5 7 5s6.7-1.9 7-5c.3-3.1-.7-5.7-2.8-7.2-2.2-1.5-6.2-1.5-8.4 0Z" />
            <path d="M7.7 12c-2.3 1.1-4 3.4-4.8 6.1-.6 2.1.1 3.7 1.7 4.1 1.8.4 3.2-.7 4-2.8.8-2.2.7-5.2-.9-7.4Z" />
            <path d="M16.3 12c2.3 1.1 4 3.4 4.8 6.1.6 2.1-.1 3.7-1.7 4.1-1.8.4-3.2-.7-4-2.8-.8-2.2-.7-5.2.9-7.4Z" />
            <path d="M2.1 19.3c1.8-.5 3.8-.1 5.4 1.2 1.2 1 2 2.4 2.1 3.7-2.1.7-5.1.3-7-.9-1.3-.8-1.5-2.3-.5-4Zm19.8 0c-1.8-.5-3.8-.1-5.4 1.2-1.2 1-2 2.4-2.1 3.7 2.1.7 5.1.3 7-.9 1.3-.8 1.5-2.3.5-4Z" />

            <ellipse cx="9.7" cy="6.3" rx=".9" ry="1.2" fill="#18181b" />
            <ellipse cx="14.3" cy="6.3" rx=".9" ry="1.2" fill="#18181b" />
            <path d="M8.8 8.8c.8-.8 1.9-.6 3.2.7 1.3-1.3 2.4-1.5 3.2-.7-.4 1.5-1.5 2.4-3.2 2.4S9.2 10.3 8.8 8.8Z" fill="#18181b" />
          </svg>
        );
      case "macos":
        return (
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.33.03-1.74-.79-3.23-.79-1.49 0-1.93.77-3.15.81-1.27.04-2.23-1.35-3.07-2.59-1.67-2.42-2.95-6.85-1.23-9.84.85-1.48 2.38-2.42 4.04-2.45 1.26-.02 2.45.85 3.23.85.78 0 2.24-1.05 3.78-.9.64.03 2.45.26 3.61 1.95-.09.06-2.15 1.25-2.13 3.73.02 2.97 2.61 3.96 2.64 3.97-.02.07-.41 1.4-1.44 2.79ZM13 3.5C13.73 2.67 14.94 2.03 15.94 2c.13 1.21-.35 2.42-1.07 3.28-.71.85-1.89 1.51-3.03 1.42-.14-1.16.34-2.35 1.16-3.2Z" />
          </svg>
        );
      case "ios":
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="7" y="2" width="10" height="20" rx="2" />
            <path d="M11 18h2" />
          </svg>
        );
      case "web":
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
          </svg>
        );
      case "android":
        return (
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <g transform="translate(0 4)">
              <path d="M8.1 5.2 6.3 2.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              <path d="m15.9 5.2 1.8-2.7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              <path d="M4 11.8C4 7.1 7.6 3.8 12 3.8s8 3.3 8 8H4Z" />
              <circle cx="8.9" cy="8.7" r=".75" fill="#18181b" />
              <circle cx="15.1" cy="8.7" r=".75" fill="#18181b" />
            </g>
          </svg>
        );
    }
  })();

  return (
    <span
      title={platformLabels[platform]}
      aria-label={platformLabels[platform]}
      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 p-1.5 text-zinc-400"
    >
      {icon}
    </span>
  );
};

const PlatformIcons: React.FC<{ platforms?: Platform[] }> = ({ platforms }) => {
  if (!platforms?.length) return null;
  return (
    <div className="flex items-center gap-1.5" aria-label="Supported platforms">
      {platforms.map((platform) => (
        <PlatformIcon key={platform} platform={platform} />
      ))}
    </div>
  );
};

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

const StatCard: React.FC<StatCardProps> = ({
  tone,
  icon,
  label,
  source,
  value,
}) => {
  const iconWrap =
    tone === "blue"
      ? "border-blue-400/25 bg-blue-500/10 text-blue-400"
      : tone === "emerald"
        ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-300"
        : "border-white/10 bg-white/5 text-zinc-400";
  const valueColor =
    tone === "blue"
      ? "text-blue-300"
      : tone === "emerald"
        ? "text-emerald-300"
        : "text-zinc-300";

  return (
    <div className="flex items-center gap-3.5">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${iconWrap}`}
      >
        {icon}
      </div>
      <div className="leading-tight">
        <div
          className={`${tone === "zinc" ? "" : "min-w-24"} text-xl font-semibold tabular-nums select-none ${valueColor}`}
        >
          {value}
        </div>
        <div className="mt-0.5 text-xs text-zinc-500 select-none">
          {source ? `${label} ${source}` : label}
        </div>
      </div>
    </div>
  );
};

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
  version: string;
  githubDownloads: string | null;
  imageState: ImageState | undefined;
  onImageState: (id: string, state: ImageState) => void;
  showSpinner: boolean;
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
      className={`relative col-start-1 row-start-1 flex min-w-0 flex-col ${active ? "z-10" : "pointer-events-none z-0"
        }`}
    >
      {loadImage && project.image && !imageFailed && (
        <img
          src={project.image}
          alt=""
          aria-hidden="true"
          draggable="false"
          decoding="async"
          width={project.imageWidth}
          height={project.imageHeight}
          className={`pointer-events-none absolute inset-x-0 top-0 h-96 w-full scale-125 object-cover object-center blur-3xl saturate-150 transition-opacity duration-500 select-none ${active ? "opacity-30" : "opacity-0"
            }`}
        />
      )}

      <div
        className={`relative p-3 pb-0 transition-opacity duration-500 ease-out sm:p-4 sm:pb-0 ${active ? "opacity-100" : "opacity-0"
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
                width={project.imageWidth}
                height={project.imageHeight}
                onDragStart={(event) => event.preventDefault()}
                onContextMenu={(event) => event.preventDefault()}
                onLoad={() => onImageState(project.id, "loaded")}
                onError={() => onImageState(project.id, "error")}
                className={`h-full w-full object-cover object-center transition-transform duration-1200 ease-[cubic-bezier(0.22,1,0.36,1)] ${active ? "scale-100" : "scale-[1.04]"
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
            <div
              className="absolute inset-0 z-20 animate-pulse bg-linear-to-br from-zinc-800/80 via-zinc-900/90 to-zinc-950"
              aria-hidden="true"
            >
              <div className="absolute inset-x-5 bottom-5 h-3 rounded-full bg-white/5" />
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-white/10 ring-inset" />

          <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5 select-none sm:top-4 sm:left-4 sm:gap-2">
            <StatusBadge status={project.status} />
          </div>
        </div>
      </div>

      <div
        aria-hidden={!active}
        className={`@container relative flex flex-1 flex-col gap-6 px-5 pt-5 pb-5 sm:gap-8 sm:px-8 sm:pt-6 sm:pb-8 ${active ? "visible" : "invisible"
          }`}
      >
        <div className="space-y-4">
          <div className="flex w-full items-center justify-between gap-3">
            <h3 className="min-w-0 text-2xl leading-tight font-semibold tracking-tight text-zinc-100 select-none sm:text-3xl">
              {project.title}
            </h3>
            <PlatformIcons platforms={project.platforms} />
          </div>
          <ProjectDescription text={project.desc} />

          <div className="flex flex-wrap gap-2">
            {project.tech.map((tech, key) => (
              <span
                key={tech}
                className={`cursor-default rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-300 select-none ${key === 0
                    ? "border-blue-500/25 bg-blue-500/10 text-blue-200 hover:border-blue-400/40 hover:bg-blue-500/15"
                    : "border-white/10 bg-white/5 text-zinc-400 hover:border-white/20 hover:bg-white/8 hover:text-zinc-200"
                  }`}
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-auto flex flex-col gap-5 rounded-2xl border border-white/6 bg-white/3 p-4 @2xl:flex-row @2xl:items-center @2xl:justify-between @2xl:gap-4 @2xl:pl-5">
          <div className="flex flex-col gap-4 @md:min-h-11 @md:flex-row @md:items-center @md:gap-5">
            <StatCard
              tone="zinc"
              label="Version"
              source=""
              value={version}
              icon={
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth="0.5"
                >
                  <path d="M21.007 8.222A3.738 3.738 0 0 0 15.045 5.2a3.737 3.737 0 0 0 1.156 6.583 2.988 2.988 0 0 1-2.668 1.67h-2.99a4.456 4.456 0 0 0-2.989 1.165V7.4a3.737 3.737 0 1 0-1.494 0v9.117a3.776 3.776 0 1 0 1.816.099 2.99 2.99 0 0 1 2.668-1.667h2.99a4.484 4.484 0 0 0 4.223-3.039 3.736 3.736 0 0 0 3.25-3.687zM4.565 3.738a2.242 2.242 0 1 1 4.484 0 2.242 2.242 0 0 1-4.484 0zm4.484 16.441a2.242 2.242 0 1 1-4.484 0 2.242 2.242 0 0 1 4.484 0zm8.221-9.715a2.242 2.242 0 1 1 0-4.485 2.242 2.242 0 0 1 0 4.485z" />
                </svg>
              }
            />
            {(project.downloads === "modrinth" ||
              githubDownloads !== null ||
              typeof project.plays === "number") && (
                <>
                  <div
                    className="h-px w-full bg-white/8 @md:hidden"
                    aria-hidden="true"
                  />
                  <div
                    className="hidden h-8 w-px bg-white/10 @md:block"
                    aria-hidden="true"
                  />
                </>
              )}
            {project.downloads === "modrinth" ? (
              <StatCard
                tone="blue"
                label="Downloads"
                source="from Modrinth"
                value={downloadValue}
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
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
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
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
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 3v18l15-9L5 3z" />
                  </svg>
                }
              />
            ) : null}
          </div>

          {active && project.disabled ? (
            <span
              className="inline-flex w-full cursor-not-allowed items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 py-2.5 px-5 text-sm font-semibold text-zinc-500 @2xl:w-auto select-none"
              aria-disabled="true"
            >
              {project.linkLabel || "Open project"}
            </span>
          ) : active ? (
            <a
              href={project.link}
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-blue-500/30 bg-blue-500/10 py-2.5 pr-2.5 pl-5 @2xl:w-auto text-sm font-semibold text-blue-300 transition-all duration-300 select-none hover:bg-blue-500/20 hover:shadow-[0_0_20px_rgba(59,130,246,0.18)]"
              target={project.link.startsWith("http") ? "_blank" : undefined}
              rel={
                project.link.startsWith("http")
                  ? "noopener noreferrer"
                  : undefined
              }
            >
              <span>{project.linkLabel || "Open project"}</span>
              {project.link.startsWith("http") && (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 4h6v6" />
                    <path d="M10 14 20 4" />
                    <path d="M20 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4" />
                  </svg>
                  <span className="sr-only">(opens in a new tab)</span>
                </>
              )}
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-blue-400/20 bg-zinc-950/60 text-blue-300 transition-transform group-hover:translate-x-0.5">
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14" />
                  <path d="M13 5l7 7-7 7" />
                </svg>
              </span>
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
};

const ProjectDetail = memo(ProjectDetailBase);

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
      id={`project-tab-${project.id}`}
      aria-controls="project-panel"
      aria-selected={isActive}
      tabIndex={isActive ? 0 : -1}
      onClick={() => onSelect(index)}
      className={`group relative flex min-w-48 shrink-0 snap-center cursor-pointer items-center gap-2.5 rounded-2xl border py-1.5 pr-3.5 pl-1.5 text-left transition-all duration-300 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0c] lg:min-w-0 lg:snap-align-none lg:gap-3 lg:rounded-xl lg:px-4 lg:py-3.5 ${isActive
          ? "border-blue-500/30 bg-blue-500/10 lg:border-blue-400/10 lg:bg-linear-to-r lg:from-blue-500/12 lg:to-transparent"
          : "border-transparent hover:border-white/10 hover:bg-white/4 lg:hover:border-white/5 lg:hover:bg-white/3"
        }`}
    >
      <span
        className={`absolute top-1/2 left-0 hidden h-7 w-0.5 -translate-y-1/2 rounded-full bg-blue-400 transition-opacity duration-300 lg:block ${isActive ? "opacity-100" : "opacity-0"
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
            width={project.imageWidth}
            height={project.imageHeight}
            className={`h-full w-full object-cover object-center transition-opacity duration-300 ${isActive ? "opacity-100" : "opacity-60 group-hover:opacity-90"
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
          className={`truncate text-sm font-medium transition-colors duration-300 ${isActive
              ? "text-zinc-100"
              : "text-zinc-400 group-hover:text-zinc-200"
            }`}
        >
          {project.title}
        </div>
        <div className="truncate text-xs text-zinc-500">{project.tech[0]}</div>
      </div>

      <span
        aria-hidden="true"
        className={`hidden h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all duration-200 lg:flex ${isActive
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
  const [autoplayPaused, setAutoplayPaused] = useState(() =>
    typeof window === "undefined"
      ? false
      : window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window === "undefined"
      ? false
      : window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [imageStates, setImageStates] = useState<Record<string, ImageState>>(
    {},
  );
  const [showSpinner, setShowSpinner] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const activeIndexRef = useRef(0);
  activeIndexRef.current = activeIndex;

  const activeProject = projects[activeIndex] ?? projects[0];
  const activeImageState = activeProject
    ? imageStates[activeProject.id]
    : undefined;

  const handleImageState = useCallback((id: string, state: ImageState) => {
    setImageStates((prev) =>
      prev[id] === state ? prev : { ...prev, [id]: state },
    );
  }, []);

  const switchProject = useCallback((index: number) => {
    if (index === activeIndexRef.current) return;
    setLastInteraction(Date.now());
    setActiveIndex(index);
  }, []);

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

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      setPrefersReducedMotion(media.matches);
      if (media.matches) setAutoplayPaused(true);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!activeProject?.image || activeImageState) {
      setShowSpinner(false);
      return;
    }
    setShowSpinner(true);
    return () => setShowSpinner(false);
  }, [activeProject?.id, activeProject?.image, activeImageState]);

  useEffect(() => {
    if (projects.length === 0) {
      setActiveIndex(0);
      return;
    }
    if (activeIndex >= projects.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, projects.length]);

  useEffect(() => {
    if (
      projects.length <= 1 ||
      !inView ||
      !pageVisible ||
      autoplayPaused ||
      prefersReducedMotion
    )
      return;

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
  }, [
    projects.length,
    lastInteraction,
    inView,
    pageVisible,
    autoplayPaused,
    prefersReducedMotion,
  ]);

  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[activeIndex] as HTMLElement | undefined;
    if (!list || !item) return;

    if (window.matchMedia("(min-width: 1024px)").matches) {
      const top =
        item.offsetTop - list.clientHeight / 2 + item.clientHeight / 2;
      list.scrollTo({ top, behavior: "smooth" });
    } else {
      const left =
        item.offsetLeft - list.clientWidth / 2 + item.clientWidth / 2;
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
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Project {activeIndex + 1} of {projects.length}: {activeProject.title}
      </p>
      {error && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400 select-none">
          ERROR: Failed to load download statistics! ({error})
        </div>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div
          className={`${glass} relative min-w-0 p-2 lg:flex lg:h-full lg:min-h-0 lg:flex-col lg:overflow-hidden lg:p-0`}
        >
          <div className="hidden shrink-0 border-b border-white/6 px-5 py-4 lg:block">
            <span className="text-[11px] font-semibold tracking-[0.16em] text-zinc-500">
              PROJECTS
            </span>
          </div>
          <div
            ref={listRef}
            role="tablist"
            aria-label="Projects"
            onKeyDown={(event) => {
              if (projects.length === 0) return;
              let nextIndex: number | null = null;
              if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                nextIndex = (activeIndex + 1) % projects.length;
              } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                nextIndex =
                  (activeIndex - 1 + projects.length) % projects.length;
              } else if (event.key === "Home") {
                nextIndex = 0;
              } else if (event.key === "End") {
                nextIndex = projects.length - 1;
              }
              if (nextIndex === null) return;
              event.preventDefault();
              switchProject(nextIndex);
              listRef.current
                ?.querySelector<HTMLElement>(
                  `[id="project-tab-${projects[nextIndex].id}"]`,
                )
                ?.focus();
            }}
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

        <div
          id="project-panel"
          role="tabpanel"
          aria-labelledby={`project-tab-${activeProject.id}`}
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
                  downloadValue={
                    project.downloads === "modrinth" ? downloadValue : ""
                  }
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
                  loadImage={nearIds.has(project.id)}
                />
              );
            })}
          </div>

          <div className="absolute top-6 right-6 z-30 flex items-center gap-1 rounded-full border border-white/10 bg-black/50 p-0.5 backdrop-blur-md sm:top-8 sm:right-8 sm:gap-1.5 sm:p-1">
            <button
              type="button"
              onClick={() => setAutoplayPaused((paused) => !paused)}
              disabled={prefersReducedMotion}
              className="cursor-pointer rounded-full p-1.5 text-zinc-300 sm:p-2 transition-all duration-200 select-none hover:bg-blue-500/15 hover:text-blue-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black/60 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label={
                autoplayPaused
                  ? "Resume project autoplay"
                  : "Pause project autoplay"
              }
              title={
                autoplayPaused
                  ? "Resume automatic project changes"
                  : "Pause automatic project changes"
              }
              aria-pressed={autoplayPaused}
            >
              {autoplayPaused ? (
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                </svg>
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                switchProject(
                  (activeIndex - 1 + projects.length) % projects.length,
                )
              }
              className="cursor-pointer rounded-full p-1.5 text-zinc-300 sm:p-2 transition-all duration-200 select-none hover:bg-blue-500/15 hover:text-blue-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black/60"
              aria-label="Previous project"
            >
              <ArrowIcon dir="left" />
            </button>
            <button
              type="button"
              onClick={() => switchProject((activeIndex + 1) % projects.length)}
              className="cursor-pointer rounded-full p-1.5 text-zinc-300 sm:p-2 transition-all duration-200 select-none hover:bg-blue-500/15 hover:text-blue-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black/60"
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

export const Projects: React.FC = () => {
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
  const modrinth = useModrinthDownloads("G4nmS8ee");

  return (
    <section
      id="projects"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden py-12 sm:py-20"
    >
      <RevealOnScroll>
        <div className="relative z-10 mx-auto w-full min-w-0 max-w-6xl px-4">
          <ProjectShowcase
            projects={orderedProjects}
            downloads={modrinth.downloads}
            loading={modrinth.loading}
            error={modrinth.error}
            github={github}
          />
        </div>
      </RevealOnScroll>
    </section>
  );
};