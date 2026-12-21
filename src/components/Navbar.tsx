import React, { useEffect, useRef, useState } from "react";

interface NavbarProps {
  menuOpen: boolean;
  setMenuOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
}

const NAV_LINKS = [
  { id: "aboutme", label: "About me" },
  { id: "equipment", label: "Equipment" },
  { id: "games", label: "Games" },
  { id: "projects", label: "Projects" },
] as const;

export const Navbar: React.FC<NavbarProps> = ({ menuOpen, setMenuOpen }) => {
  const [activeSection, setActiveSection] = useState<string>("");
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  const openScrollYRef = useRef<number>(0);
  const menuOpenRef = useRef<boolean>(menuOpen);

  // Udržení aktuální hodnoty menuOpen pro scroll listener bez jeho znovuzaregistrování
  useEffect(() => {
    menuOpenRef.current = menuOpen;
    if (menuOpen) {
      openScrollYRef.current = window.scrollY;
    }
  }, [menuOpen]);

  // Zavření při přechodu na desktop nebo stisknutí Escape
  useEffect(() => {
    if (!menuOpen) return;

    const handleResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, setMenuOpen]);

  // Optimalizovaný scroll listener – registruje se jen jednou
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("section[id]")
    );
    let ticking = false;

    const updateOnScroll = () => {
      const scrollY = window.scrollY;
      const isScrolled = scrollY > 20;
      setScrolled((prev) => (prev !== isScrolled ? isScrolled : prev));

      // Automatické zavření mobilního menu při scrollu o víc než 30px
      if (
        menuOpenRef.current &&
        Math.abs(scrollY - openScrollYRef.current) > 30
      ) {
        setMenuOpen(false);
      }

      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(
        docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0
      );

      let current = "";
      for (const section of sections) {
        if (scrollY >= section.offsetTop - 160) {
          current = section.id;
        }
      }
      setActiveSection((prev) => (prev !== current ? current : prev));

      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateOnScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [setMenuOpen]);

  const isGlassActive = scrolled || menuOpen;

  return (
    <header className="fixed top-0 inset-x-0 z-40 flex justify-center pointer-events-none px-4">
      {/* Lehce ubraný hladký přechod (vícebodový gradient + postupně mizící jemný blur) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 inset-x-0 h-40 backdrop-blur-xs transition-opacity duration-500 ${
          isGlassActive ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "linear-gradient(to bottom, rgba(13,13,16,0.68) 0%, rgba(13,13,16,0.38) 32%, rgba(13,13,16,0.12) 68%, rgba(13,13,16,0) 100%)",
          maskImage:
            "linear-gradient(to bottom, black 25%, rgba(0,0,0,0.4) 65%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, black 25%, rgba(0,0,0,0.4) 65%, transparent 100%)",
        }}
      />

      <nav
        aria-label="Primary navigation"
        className={`pointer-events-auto relative z-10 overflow-hidden w-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isGlassActive
            ? "mt-3 max-w-4xl rounded-2xl bg-[#0d0d10]/65 backdrop-blur-2xl backdrop-saturate-180 border border-white/8 shadow-[0_4px_14px_rgba(0,0,0,0.18),0_14px_36px_rgba(0,0,0,0.26),inset_0_1px_0_rgba(255,255,255,0.1)]"
            : "mt-0 max-w-5xl rounded-none bg-transparent border border-transparent"
        }`}
      >
        {/* Jemný horní odlesk */}
        <div
          className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-white/20 to-transparent transition-opacity duration-500 ${
            isGlassActive ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Velmi decentní spodní odlesk */}
        <div
          className={`pointer-events-none absolute inset-x-10 bottom-0 h-px bg-linear-to-r from-transparent via-white/[0.07] to-transparent transition-opacity duration-500 ${
            isGlassActive ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Horní lišta (Logo + Desktop odkazy + Hamburger) */}
        <div className="flex justify-between items-center h-16 px-4 sm:px-6">
          {/* Logo – statické, čisté */}
          <a
            href="#home"
            aria-label="Home"
            onClick={() => setMenuOpen(false)}
            className="text-3xl leading-none text-white/90 hover:text-white transition-colors duration-200 select-none"
            style={{ fontFamily: "Bellibish, monospace" }}
          >
            M
          </a>

          {/* Desktop navigace */}
          <div className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map(({ id, label }) => {
              const isActive = activeSection === id;
              return (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={`group relative py-1.5 text-sm tracking-wide transition-colors duration-200 select-none ${
                    isActive
                      ? "text-white font-medium"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  {label}
                  <span
                    className={`pointer-events-none absolute left-0 right-0 -bottom-0.5 h-[1.5px] rounded-full transition-opacity duration-200 ${
                      isActive
                        ? "bg-white/90 opacity-100"
                        : "bg-white/40 opacity-0 group-hover:opacity-100"
                    }`}
                  />
                </a>
              );
            })}
          </div>

          {/* Mobilní hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close mobile menu" : "Open mobile menu"}
            aria-expanded={menuOpen}
            className="relative w-8 h-8 md:hidden flex items-center justify-center rounded-lg hover:bg-white/10 active:bg-white/15 transition-colors cursor-pointer z-50 touch-manipulation focus:outline-none"
          >
            <div className="relative w-6 h-4">
              <span
                className={`block absolute left-0 h-0.5 w-6 bg-white rounded-full transition-all duration-300 ease-[cubic-bezier(.77,0,.18,1)] ${
                  menuOpen ? "top-2 rotate-45" : "top-0 rotate-0"
                }`}
              />
              <span
                className={`block absolute left-0 top-2 h-0.5 w-4 bg-white rounded-full transition-all duration-300 ease-[cubic-bezier(.77,0,.18,1)] ${
                  menuOpen ? "opacity-0 translate-x-2" : "opacity-100"
                }`}
              />
              <span
                className={`block absolute left-0 h-0.5 w-6 bg-white rounded-full transition-all duration-300 ease-[cubic-bezier(.77,0,.18,1)] ${
                  menuOpen ? "top-2 -rotate-45" : "top-4 rotate-0"
                }`}
              />
            </div>
          </button>
        </div>

        {/* Rozbalovací mobilní menu přímo z navbaru (CSS grid animace) */}
        <div
          className={`md:hidden grid transition-[grid-template-rows,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            menuOpen
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0 pointer-events-none"
          }`}
          aria-hidden={!menuOpen}
        >
          <div className="overflow-hidden">
            <div className="mx-4 h-px bg-white/6" />
            <ul className="flex flex-col items-center py-3 px-4">
              {NAV_LINKS.map(({ id, label }, i) => {
                const isActive = activeSection === id;
                return (
                  <li
                    key={id}
                    className={`w-full transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      menuOpen
                        ? "opacity-100 translate-y-0"
                        : "opacity-0 -translate-y-2 pointer-events-none"
                    }`}
                    style={{
                      transitionDelay: menuOpen ? `${i * 40 + 40}ms` : "0ms",
                    }}
                  >
                    <a
                      href={`#${id}`}
                      onClick={() => setMenuOpen(false)}
                      aria-current={isActive ? "true" : undefined}
                      tabIndex={menuOpen ? 0 : -1}
                      className={`flex items-center justify-center w-full py-3.5 rounded-xl text-lg tracking-wide select-none touch-manipulation transition-[color,background-color,transform] duration-150 active:scale-[0.98] ${
                        isActive
                          ? "text-white font-medium bg-white/6"
                          : "text-white/65 hover:text-white hover:bg-white/4 active:text-white active:bg-white/8"
                      }`}
                    >
                      <span className="relative">
                        {label}
                        <span
                          className={`pointer-events-none absolute left-0 right-0 -bottom-1 h-[1.5px] rounded-full bg-white/85 transition-opacity duration-200 ${
                            isActive ? "opacity-100" : "opacity-0"
                          }`}
                        />
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Decentní spodní progress bar (GPU scaleX) */}
        <div
          className={`pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-white/30 origin-left transition-opacity duration-300 ${
            scrolled && !menuOpen ? "opacity-100" : "opacity-0"
          }`}
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </nav>
    </header>
  );
};


/*
import React from "react";
import { useEffect, useState } from "react";

interface NavbarProps {
  menuOpen: boolean;
  setMenuOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ menuOpen, setMenuOpen }) => {
  const [activeSection, setActiveSection] = useState<string>("");

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    const handleScroll = (): void => {
      const sections = document.querySelectorAll("section");
      let current = "";
      sections.forEach((section) => {
        const sectionTop = section.offsetTop - 100;
        if (window.scrollY >= sectionTop) {
          current = section.getAttribute("id") || "";
        }
      });
      setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [menuOpen]);
  return (
    <nav className="fixed top-0 w-full z-40 bg-[rgba(10, 10, 10, 0.8)] backdrop-blur-lg border-b border-white/10 shadow-lg px-3.5 py-0.5">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <a
            href="#home"
            className="font-mono text-4xl text-white hover:scale-106 transition-colors duration-100 select-none cursor-pointer"
            style={{ fontFamily: "Bellibish" }}
          >
            M
          </a>

          <div
            className="w-7 h-5 relative cursor-pointer z-40 md:hidden flex flex-col justify-between group navbar-hamburger"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Open mobile menu"
          >
            <span
              className={`block absolute left-0 h-1 w-7 bg-white rounded transition-all duration-400 ease-[cubic-bezier(.77,0,.18,1)] 
                ${menuOpen ? "top-2.5 rotate-45 shadow-lg" : "top-0 rotate-0"}`}
              style={{
                boxShadow: menuOpen
                  ? "0 2px 12px 0 rgba(6,182,212,0.18)"
                  : undefined,
              }}
            />
            <span
              className={`block absolute left-0 h-1 w-7 bg-white rounded transition-all duration-400 ease-[cubic-bezier(.77,0,.18,1)] 
                ${menuOpen ? "opacity-0 left-3 scale-x-50" : "top-2 scale-x-100"}`}
            />
            <span
              className={`block absolute left-0 h-1 w-7 bg-white rounded transition-all duration-400 ease-[cubic-bezier(.77,0,.18,1)] 
                ${menuOpen ? "top-2.5 -rotate-45 shadow-lg" : "top-4 rotate-0"}`}
              style={{
                boxShadow: menuOpen
                  ? "0 2px 12px 0 rgba(6,182,212,0.18)"
                  : undefined,
              }}
            />
          </div>
          <div className="hidden md:flex items-center space-x-8 select-none cursor-pointer">
            <a
              href="#aboutme"
              className={`text-gray-300 hover:text-white transition-colors hover:scale-102 duration-300 ${activeSection === "aboutme" ? "font-bold" : ""}`}
            >
              About me
            </a>
            <a
              href="#equipment"
              className={`text-gray-300 hover:text-white transition-colors hover:scale-102 duration-300 ${activeSection === "equipment" ? "font-bold" : ""}`}
            >
              Equipment
            </a>
            <a
              href="#games"
              className={`text-gray-300 hover:text-white transition-colors hover:scale-102 duration-300 ${activeSection === "games" ? "font-bold" : ""}`}
            >
              Games
            </a>
            <a
              href="#projects"
              className={`text-gray-300 hover:text-white transition-colors hover:scale-102 duration-300 ${activeSection === "projects" ? "font-bold" : ""}`}
            >
              Projects
            </a>
          </div>
        </div>
      </div>
      <style>
        {`
          .navbar-hamburger.group:hover span {
            background: #38a8ff;
          }
          @supports (backdrop-filter: blur(0)) { 
            nav {
              backdrop-filter: blur(20px);
            }
          }
          @supports not (backdrop-filter: blur(0)) {
            nav {
              background: rgba(10, 10, 10, 0.9) !important;
            }
          }
        `}
      </style>
    </nav>
  );
};
*/