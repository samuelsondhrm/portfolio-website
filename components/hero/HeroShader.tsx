"use client";

import { useEffect } from "react";
import { finishTask } from "@/components/intro/intro";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { media } from "@/lib/motion";

/** A2. Loads the WebGL paper after the first paint, on wide screens with a mouse. */
export function HeroShader() {
  const reduced = useReducedMotion();

  useEffect(() => {
    const query = window.matchMedia(media.shader);
    let cancelled = false;
    let stop: (() => void) | undefined;

    const start = () => {
      const mount = document.querySelector<HTMLElement>("[data-hero-canvas]");
      if (cancelled || stop || !mount || !query.matches) return;
      stop = () => undefined;
      import("./shader")
        .then(({ startPaperShader }) => {
          if (cancelled || !query.matches) stop = undefined;
          else stop = startPaperShader(mount, { still: reduced });
        })
        // No WebGL: the CSS grain stays.
        .catch(() => undefined)
        .finally(() => finishTask("shader"));
    };
    const onChange = () => {
      if (query.matches) {
        start();
      } else {
        stop?.();
        stop = undefined;
      }
    };

    // One frame, then a task: the first paint is out by then.
    let timer = 0;
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(start);
    });
    query.addEventListener("change", onChange);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      query.removeEventListener("change", onChange);
      stop?.();
    };
  }, [reduced]);

  return null;
}
