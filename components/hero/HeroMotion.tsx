"use client";

import { useEffect, useLayoutEffect } from "react";
import { armedParts, armHero, disarmHero, finishTask, introLeaving } from "@/components/intro/intro";
import { createMonogramReveal } from "@/components/monogram/reveal";
import { arrivedByLink } from "@/components/transition/navigation";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ease } from "@/lib/motion";

/** A3 and A4: the monogram draws itself, then the name rises out of its lines. */
export function HeroMotion() {
  const reduced = useReducedMotion();

  // The boot script arms the hero on a page load. After a link click the
  // transition panel covers the page, so this can still do it before a paint.
  useLayoutEffect(() => {
    if (!reduced && arrivedByLink()) armHero();
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    if (!armedParts()) {
      finishTask("monogram");
      return;
    }
    let cancelled = false;
    let cleanUp: (() => void) | undefined;

    async function start() {
      const { gsap, SplitText } = await import("@/lib/gsap");
      await document.fonts.ready;
      const name = document.querySelector("[data-hero-name]");
      const svg = document.querySelector<SVGSVGElement>('[data-monogram-reveal="hero"]');
      // Too late: the finished hero is on screen, and hiding it again would flash.
      const armed = armedParts();
      if (cancelled || !name || !svg || !armed) return;

      // SplitText puts the full name in aria-label while the letters are apart.
      const split =
        armed === "all"
          ? SplitText.create(name, { type: "chars", mask: "chars", aria: "auto" })
          : null;
      const monogram = createMonogramReveal(gsap, svg);
      const letters = split
        ? gsap.fromTo(
            split.chars,
            { yPercent: 105 },
            {
              yPercent: 0,
              duration: 0.8,
              stagger: window.innerWidth < 768 ? 0.02 : 0.03,
              ease: ease.entrance,
              paused: true,
              immediateRender: true,
              onComplete: () => split.revert(),
            },
          )
        : null;
      cleanUp = () => {
        letters?.kill();
        monogram.timeline.kill();
        monogram.removeHelpers();
        split?.revert();
      };

      // The inline start styles hold both hidden from here on.
      disarmHero();
      finishTask("monogram");
      await introLeaving();
      if (cancelled) return;
      monogram.timeline.play();
      letters?.delay(0.3).restart(true);
    }

    start().catch(() => {
      cleanUp?.();
      disarmHero();
      finishTask("monogram");
    });

    return () => {
      cancelled = true;
      cleanUp?.();
    };
  }, [reduced]);

  return null;
}
