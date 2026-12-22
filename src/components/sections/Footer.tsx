import React, { useEffect, useState } from "react";
import Tooltip from "@mui/material/Tooltip";
import Zoom from "@mui/material/Zoom";
import { Server } from "lucide-react";
import { RevealOnScroll } from "../RevealOnScroll";
import {
    fetchGithubStatus,
    type GithubStatus,
} from "../../service/other/githubStatus";

import Youtube from "/socials/S_1_YOUTUBE.svg";
import Instagram from "/socials/S_2_INSTAGRAM.svg";
import X from "/socials/S_3_X.svg";
import Steam from "/socials/S_4_STEAM.svg";
import GitHub from "/socials/S_5_GITHUB.svg";
import Gmail from "/socials/S_6_GMAIL.svg";

interface SocialLink {
    name: string;
    href: string;
    icon: string;
    glowClass: string;
    external?: boolean;
}

const SOCIAL_LINKS: SocialLink[] = [
    {
        name: "YouTube",
        href: "https://www.youtube.com/@MichalBr",
        icon: Youtube,
        glowClass: "group-hover:drop-shadow-[0_0_10px_rgba(255,0,0,0.8)]",
        external: true,
    },
    {
        name: "Instagram",
        href: "https://www.instagram.com/brmihal/",
        icon: Instagram,
        glowClass: "group-hover:drop-shadow-[0_0_10px_rgba(225,48,108,0.8)]",
        external: true,
    },
    {
        name: "X",
        href: "https://x.com/TheMichalBr",
        icon: X,
        glowClass: "group-hover:drop-shadow-[0_0_10px_rgba(29,161,242,0.8)]",
        external: true,
    },
    {
        name: "Steam",
        href: "https://steamcommunity.com/id/misakbr2/",
        icon: Steam,
        glowClass: "group-hover:drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]",
        external: true,
    },
    {
        name: "GitHub",
        href: "https://github.com/TheMichalBr",
        icon: GitHub,
        glowClass: "group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]",
        external: true,
    },
    {
        name: "Gmail",
        href: "mailto:biz.michalbr@gmail.com",
        icon: Gmail,
        glowClass: "group-hover:drop-shadow-[0_0_10px_rgba(115,30,240,0.8)]",
        external: false,
    },
];

export const Footer: React.FC = () => {
    const currentYear = new Date().getFullYear();
    const [githubStatus, setGithubStatus] = useState<GithubStatus>({
        level: "unknown",
        label: "Checking...",
    });
    type LoadTimeState = number | "measuring" | "unavailable";
    const [loadTimeState, setLoadTimeState] =
        useState<LoadTimeState>("measuring");

    useEffect(() => {
        let isMounted = true;
        let retryId: number | undefined;
        let retryCount = 0;

        fetchGithubStatus().then((status) => {
            if (isMounted) setGithubStatus(status);
        });

        const measureLoadTime = () => {
            const navigation = performance.getEntriesByType("navigation")[0] as
                PerformanceNavigationTiming | undefined;

            if (!navigation) {
                if (isMounted && retryCount < 10) {
                    retryCount += 1;
                    retryId = window.setTimeout(measureLoadTime, 100);
                } else if (isMounted) {
                    setLoadTimeState("unavailable");
                }
                return;
            }

            const measuredTime =
                navigation.loadEventEnd > 0
                    ? navigation.loadEventEnd - navigation.startTime
                    : navigation.domComplete > 0
                        ? navigation.domComplete - navigation.startTime
                        : navigation.duration > 0
                            ? navigation.duration
                            : null;

            if (measuredTime !== null && measuredTime > 0) {
                if (isMounted) setLoadTimeState(Math.max(1, Math.round(measuredTime)));
                return;
            }

            if (isMounted && retryCount < 10) {
                retryCount += 1;
                retryId = window.setTimeout(measureLoadTime, 100);
            } else if (isMounted) {
                setLoadTimeState("unavailable");
            }
        };

        const startMeasurement = () => requestAnimationFrame(measureLoadTime);
        if (document.readyState === "complete") startMeasurement();
        else window.addEventListener("load", startMeasurement, { once: true });

        return () => {
            isMounted = false;
            window.removeEventListener("load", startMeasurement);
            if (retryId !== undefined) window.clearTimeout(retryId);
        };
    }, []);

    const formattedLoadTime =
        loadTimeState === "measuring"
            ? "Measuring..."
            : loadTimeState === "unavailable"
                ? "Unavailable"
                : loadTimeState < 1000
                    ? `${loadTimeState} ms`
                    : `${(loadTimeState / 1000).toFixed(2)} s`;
    const statusDotClasses = {
        operational: "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]",
        issues: "bg-orange-500 shadow-[0_0_6px_rgba(249,115,22,0.8)]",
        outage: "bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.8)]",
        unknown: "bg-gray-500",
    }[githubStatus.level];

    return (
        <footer id="footer" className="relative w-full pb-9">
            <div className="mx-auto w-full max-w-7xl px-6 sm:px-8">
                <RevealOnScroll>
                    <div className="flex w-full flex-col items-center justify-between gap-4 border-t border-white/10 py-6 md:flex-row">
                        <div className="flex flex-wrap items-center justify-center gap-2">
                            <p className="text-center text-sm font-normal text-gray-400">
                                &copy; {currentYear}{" "}
                                <Tooltip
                                    title="Created in React with ❤️ by MichalBr."
                                    slots={{ transition: Zoom }}
                                >
                                    <span className="text-gray-300 transition-colors hover:text-white">
                                        MichalBr
                                    </span>
                                </Tooltip>
                                . All Rights Reserved.
                            </p>
                            <Tooltip
                                title={
                                    <div className="text-center">
                                        <div>Page load: {formattedLoadTime}</div>
                                        <div>GitHub: {githubStatus.label}</div>
                                    </div>
                                }
                                slots={{ transition: Zoom }}
                            >
                                <a
                                    href="https://www.githubstatus.com/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`Page load ${formattedLoadTime}. GitHub status: ${githubStatus.label}`}
                                    className="relative inline-flex items-center gap-1.5 rounded-md px-1 py-1 text-xs text-gray-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                                >
                                    <span className="relative">
                                        <Server aria-hidden="true" className="h-4 w-4" />
                                        <span
                                            aria-hidden="true"
                                            className={`absolute -right-0.5 -top-1.5 h-2 w-2 rounded-full ${statusDotClasses}`}
                                        />
                                    </span>
                                    <span>{formattedLoadTime}</span>
                                </a>
                            </Tooltip>
                        </div>

                        <nav
                            aria-label="Social networks"
                            className="flex items-center gap-3"
                        >
                            {SOCIAL_LINKS.map(({ name, href, icon, glowClass, external }) => (
                                <Tooltip
                                    key={name}
                                    title={name}
                                    slots={{ transition: Zoom }}
                                    arrow
                                >
                                    <a
                                        href={href}
                                        aria-label={name}
                                        {...(external && {
                                            target: "_blank",
                                            rel: "noopener noreferrer",
                                        })}
                                        className="group flex h-8 w-8 shrink-0 items-center justify-center rounded-md opacity-75 transition-opacity duration-300 ease-out hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                                    >
                                        <img
                                            src={icon}
                                            alt=""
                                            width={24}
                                            height={24}
                                            loading="lazy"
                                            className={`block h-6 w-6 shrink-0 invert transition-[filter] duration-300 ease-out ${glowClass}`}
                                        />
                                    </a>
                                </Tooltip>
                            ))}
                        </nav>
                    </div>
                </RevealOnScroll>
            </div>
        </footer>
    );
};

export default Footer;