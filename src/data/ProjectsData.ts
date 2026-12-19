import p1 from "/projects/P_tetris.webp";
import p2 from "/projects/P_snake.webp";
import p3 from "/projects/P_rocketmod.webp";
import p4 from "/projects/P_websites.webp";
import p5 from "/projects/P_mplayer.webp";
import p6 from "/projects/P_tracker.webp";

export interface Project {
  id: string;
  order: number;
  title: string;
  version: string;
  desc: string;
  tech: string[];
  platforms?: ("windows" | "linux" | "macos" | "web" | "android" | "ios")[];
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