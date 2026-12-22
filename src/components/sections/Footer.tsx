import React from "react";
import Tooltip from "@mui/material/Tooltip";
import Zoom from "@mui/material/Zoom";
import { RevealOnScroll } from "../RevealOnScroll";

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

    return (
        <footer id="footer" className="relative w-full pb-9">
            <div className="mx-auto w-full max-w-7xl px-6 sm:px-8">
                <RevealOnScroll>
                    <div className="flex w-full flex-col items-center justify-between gap-4 border-t border-white/10 py-6 md:flex-row">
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

                        <nav aria-label="Social networks" className="flex items-center gap-4">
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
                                        className="group rounded-md p-1 opacity-75 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-110 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 active:scale-95"
                                    >
                                        <img
                                            src={icon}
                                            alt=""
                                            width={24}
                                            height={24}
                                            loading="lazy"
                                            className={`h-6 w-6 invert transition-all duration-300 ease-out ${glowClass}`}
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

//nutné přidat counter na rychlost za jakou se to v ms s nacetlo, checkout github status proklik a status githubu treba s ikonkou zelenou oranzovou a cervenou like system status  v loadingu byly jeste procenta neni potreba / eta neni potreba / co se loadilo asi neni potreba / zelena tecka to bude.. vedle right reserved
// video section a loading screen section wip s footerem taky ofc