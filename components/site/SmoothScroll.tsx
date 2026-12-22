"use client";

import type Lenis from "lenis";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { media } from "@/lib/motion";

const LenisContext = createContext<Lenis | null>(null);

/** The active Lenis instance, or null while it loads or when it is off. */
export function useLenis(): Lenis | null {
  return useContext(LenisContext);
}

/**
 * Lenis smooths the mouse wheel. Touch screens scroll natively either way, so
 * they skip the download. GSAP's ticker drives it, in step with ScrollTrigger.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (reduced || !window.matchMedia(media.finePointer).matches) return;
    let cancelled = false;
    let stop: (() => void) | undefined;

    Promise.all([import("lenis"), import("@/lib/gsap-scroll")])
      .then(([{ default: LenisClass }, { gsap, ScrollTrigger }]) => {
        if (cancelled) return;
        // PageTransition handles anchors: next/link would jump before Lenis moves.
        const instance = new LenisClass({ stopInertiaOnNavigate: true });
        const raf = (time: number) => instance.raf(time * 1000);
        instance.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);
        setLenis(instance);
        stop = () => {
          gsap.ticker.remove(raf);
          gsap.ticker.lagSmoothing(500, 33);
          instance.destroy();
          setLenis(null);
        };
      })
      .catch(() => undefined); // The page scrolls natively without it.

    return () => {
      cancelled = true;
      stop?.();
    };
  }, [reduced]);

  return <LenisContext value={lenis}>{children}</LenisContext>;
}
