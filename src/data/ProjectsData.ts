import p1 from "/projects/P_tetris.webp";
import p2 from "/projects/P_snake.webp";
import p3 from "/projects/P_rocketmod.webp";
import p4 from "/projects/P_websites.webp";
import p5 from "/projects/P_mplayer.webp";
import p6 from "/projects/P_tracker.webp";

export type Platform =
  "windows" | "linux" | "macos" | "web" | "android" | "ios";

export const platformLabels: Record<Platform, string> = {
  windows: "Windows",
  linux: "Linux",
  macos: "macOS",
  web: "Web",
  android: "Android",
  ios: "iOS",
};

export const platformIconMarkup: Record<Platform, string> = {
  windows:
    '<path d="M3 5.2 10.7 4v7H3V5.2Zm9.3-1.4L21 2.5v8.5h-8.7V3.8ZM3 12.6h7.7v7L3 18.4v-5.8Zm9.3 0H21v8.5l-8.7-1.2v-7.3Z" fill="currentColor"/>',
  linux:
    '<ellipse cx="12" cy="6.7" rx="5.2" ry="5.1" fill="currentColor"/><path d="M7.8 10.2c-2.1 1.5-3.1 4.1-2.8 7.2.3 3.1 2.7 5 7 5s6.7-1.9 7-5c.3-3.1-.7-5.7-2.8-7.2-2.2-1.5-6.2-1.5-8.4 0Z" fill="currentColor"/><path d="M7.7 12c-2.3 1.1-4 3.4-4.8 6.1-.6 2.1.1 3.7 1.7 4.1 1.8.4 3.2-.7 4-2.8.8-2.2.7-5.2-.9-7.4Z" fill="currentColor"/><path d="M16.3 12c2.3 1.1 4 3.4 4.8 6.1.6 2.1-.1 3.7-1.7 4.1-1.8.4-3.2-.7-4-2.8-.8-2.2-.7-5.2.9-7.4Z" fill="currentColor"/><ellipse cx="9.7" cy="6.3" rx=".9" ry="1.2" fill="#18181b"/><ellipse cx="14.3" cy="6.3" rx=".9" ry="1.2" fill="#18181b"/><path d="M8.8 8.8c.8-.8 1.9-.6 3.2.7 1.3-1.3 2.4-1.5 3.2-.7-.4 1.5-1.5 2.4-3.2 2.4S9.2 10.3 8.8 8.8Z" fill="#18181b"/>',
  macos:
    '<path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.33.03-1.74-.79-3.23-.79-1.49 0-1.93.77-3.15.81-1.27.04-2.23-1.35-3.07-2.59-1.67-2.42-2.95-6.85-1.23-9.84.85-1.48 2.38-2.42 4.04-2.45 1.26-.02 2.45.85 3.23.85.78 0 2.24-1.05 3.78-.9.64.03 2.45.26 3.61 1.95-.09.06-2.15 1.25-2.13 3.73.02 2.97 2.61 3.96 2.64 3.97-.02.07-.41 1.4-1.44 2.79ZM13 3.5C13.73 2.67 14.94 2.03 15.94 2c.13 1.21-.35 2.42-1.07 3.28-.71.85-1.89 1.51-3.03 1.42-.14-1.16.34-2.35 1.16-3.2Z" fill="currentColor"/>',
  ios: 
    '<rect x="7" y="2" width="10" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M11 18h2" fill="none" stroke="currentColor" stroke-width="2"/>',
  web: 
    '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" fill="none" stroke="currentColor" stroke-width="2"/>',
  android:
    '<g transform="translate(0 4)" fill="currentColor"><path d="M8.1 5.2 6.3 2.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="m15.9 5.2 1.8-2.7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M4 11.8C4 7.1 7.6 3.8 12 3.8s8 3.3 8 8H4Z"/><circle cx="8.9" cy="8.7" r=".75" fill="#18181b"/><circle cx="15.1" cy="8.7" r=".75" fill="#18181b"/></g>',
};

export interface Project {
  id: string;
  order: number;
  title: string;
  version: string;
  desc: string;
  tech: string[];
  platforms?: Platform[];
  image: string | null;
  imageWidth?: number;
  imageHeight?: number;
  link: string;
  linkLabel: string;
  downloads: string | number | null;
  plays?: number | null;
  disabled?: boolean;
  status: "completed" | "development";
  featured: boolean;
}

export const projectsData: Project[] = [
  {
    id: "tetris",
    order: 1,
    title: "Tetris",
    version: "v1.1",
    desc: "Probably everyone has heard of Tetris. So this is my version of Tetris with some interesting changes.",
    tech: ["Web Game", "Godot"],
    platforms: ["web"],
    image: p1,
    imageWidth: 1600,
    imageHeight: 1080,
    link: "https://themichalbr.github.io/mgames/Tetris.html",
    linkLabel: "PLAY ONLINE",
    downloads: null,
    plays: 789,
    status: "completed",
    featured: false,
  },
  {
    id: "mplayer",
    order: 2,
    title: "MPlayer",
    version: "v1.0.3",
    desc: "Your library of your downloaded songs in one place. Create your own playlists and start listening now or just listen to any radio station.",
    tech: ["Application", "Kotlin"],
    platforms: ["android"],
    image: p5,
    imageWidth: 1200,
    imageHeight: 675,
    link: "",
    linkLabel: "DOWNLOAD",
    downloads: null,
    disabled: true,
    status: "completed",
    featured: false,
  },
  {
    id: "snake",
    order: 3,
    title: "Snake",
    version: "v1.0.4",
    desc: "The classic Snake you already know. Eat the food, let the snake grow.. get the highest score possible, and try not to bump into the walls or your own tail.",
    tech: ["Game", "Python"],
    platforms: ["windows"],
    image: p2,
    imageWidth: 1200,
    imageHeight: 675,
    link: "https://github.com/TheMichalBr/snake_game/releases/latest",
    linkLabel: "DOWNLOAD",
    downloads: null,
    status: "completed",
    featured: false,
  },
  {
    id: "rocketmod",
    order: 4,
    title: "NmS' Rocket Launcher Mod",
    version: "v1.0.3",
    desc: "This mod adds a rocket launcher to the game. You know what to do with it. Be nice to your friends.",
    tech: ["Game Mod", "Minecraft", "Java", "Involved"],
    platforms: ["windows", "linux", "macos"],
    image: p3,
    imageWidth: 1280,
    imageHeight: 720,
    link: "https://modrinth.com/mod/nms-rocket-launcher-mod/",
    linkLabel: "DOWNLOAD",
    downloads: "modrinth",
    status: "completed",
    featured: false,
  },
  {
    id: "websites",
    order: 5,
    title: "Websites",
    version: "",
    desc: "I have created several custom websites of various types, ranging from simple ones to more advanced.",
    tech: ["Website", "HTML", "CSS", "JS", "React"],
    platforms: ["web"],
    image: p4,
    imageWidth: 1180,
    imageHeight: 660,
    link: "#footer",
    linkLabel: "CONTACT ME",
    downloads: null,
    disabled: false,
    status: "completed",
    featured: false,
  },
  {
    id: "aimblueline",
    order: 6,
    title: "aim_blueline",
    version: "v0.21a",
    desc: "You just want to have a blast with your friends.. or have a thrilling duel to compare who is the better shooter?",
    tech: ["Game Map", "CS2", "Source 2"],
    platforms: ["windows", "linux"],
    image: null,
    link: "",
    linkLabel: "DOWNLOAD",
    downloads: null,
    disabled: true,
    status: "development",
    featured: false,
  },
  {
    id: "shooter",
    order: 7,
    title: "shooter game",
    version: "v0.03a",
    desc: "First person shooter game on unknown island. Game will be made in Unreal Engine.",
    tech: ["Game", "Unreal"],
    platforms: ["windows"],
    image: null,
    link: "",
    linkLabel: "DOWNLOAD",
    downloads: null,
    disabled: true,
    status: "development",
    featured: false,
  },
  {
    id: "tracker",
    order: 8,
    title: "Tracker",
    version: "v1.1.10",
    desc: "Your library of movies, series, and games. All stored in one place, well organized with many filters, and quick to access or manage.",
    tech: ["Application", "Rust - Tauri"],
    platforms: ["windows", "linux", "macos"],
    image: p6,
    imageWidth: 1200,
    imageHeight: 675,
    link: "https://github.com/TheMichalBr/tracker/releases/latest",
    linkLabel: "DOWNLOAD",
    downloads: null,
    disabled: false,
    status: "completed",
    featured: true,
  },
];