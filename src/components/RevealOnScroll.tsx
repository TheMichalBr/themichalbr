import React, { useEffect, useRef } from "react";

interface RevealOnScrollProps {
  children: React.ReactNode;
  once?: boolean;
  offset?: string;
  duration?: number;
  delay?: number;
  className?: string;
}

export const RevealOnScroll: React.FC<RevealOnScrollProps> = ({
  children,
  once = true,
  offset = "0px",
  duration = 600,
  delay = 0,
  className,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.opacity = "1";
      el.style.transform = "none";
      return;
    }

    const isSmallScreen = window.matchMedia("(max-width: 767px)").matches;
    const translateY = isSmallScreen ? 16 : 30;
    const threshold = isSmallScreen ? 0.05 : 0.1;

    let willChangeTimeout: number | undefined;

    const hide = () => {
      el.style.opacity = "0";
      el.style.transform = `translate3d(0, ${translateY}px, 0)`;
    };

    const reveal = () => {
      el.style.willChange = "opacity, transform";
      el.style.opacity = "1";
      el.style.transform = "translate3d(0, 0, 0)";

      if (willChangeTimeout !== undefined) {
        window.clearTimeout(willChangeTimeout);
      }
      willChangeTimeout = window.setTimeout(() => {
        el.style.willChange = "auto";
        willChangeTimeout = undefined;
      }, duration + delay);
    };

    el.style.backfaceVisibility = "hidden";
    el.style.webkitBackfaceVisibility = "hidden";
    el.style.transition = `opacity ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`;
    hide();

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          reveal();
          if (once) observer.unobserve(el);
        } else if (!once) {
          hide();
        }
      },
      {
        threshold,
        rootMargin: offset,
      },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (willChangeTimeout !== undefined) {
        window.clearTimeout(willChangeTimeout);
      }
      el.style.willChange = "auto";
    };
  }, [once, offset, duration, delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};