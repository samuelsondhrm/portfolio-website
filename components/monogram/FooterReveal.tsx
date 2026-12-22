"use client";

import { useEffect } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { createMonogramReveal } from "./reveal";

/** A3, footer copy. The footer lives in the layout, so this plays once per visit. */
export function FooterReveal() {
  const reduced = useReducedMotion();

  useEffect(() => {
    const svg = document.querySelector<SVGSVGElement>('[data-monogram-reveal="footer"]');
    if (reduced || !svg) return;
    let cancelled = false;
    let cleanUp: (() => void) | undefined;

    const visible = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        visible.disconnect();
        play?.();
      },
      { threshold: 0.4 },
    );
    let play: (() => void) | undefined;

    // Fetch and hide one screen ahead. If the logo shows up first, leave it alone.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        if (svg.getBoundingClientRect().top < window.innerHeight) return;
        import("@/lib/gsap")
          .then(({ gsap }) => {
            if (cancelled || svg.getBoundingClientRect().top < window.innerHeight) return;
            const { timeline, removeHelpers } = createMonogramReveal(gsap, svg);
            const letters = svg.querySelectorAll("path[data-letter]");
            play = () => timeline.play();
            cleanUp = () => {
              timeline.kill();
              removeHelpers();
              gsap.set(letters, { clearProps: "all" });
            };
            visible.observe(svg);
          })
          .catch(() => undefined);
      },
      { rootMargin: "0px 0px 100% 0px" },
    );
    near.observe(svg);

    return () => {
      cancelled = true;
      near.disconnect();
      visible.disconnect();
      cleanUp?.();
    };
  }, [reduced]);

  return null;
}
