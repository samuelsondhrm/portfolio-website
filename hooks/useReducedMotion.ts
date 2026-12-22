"use client";

import { useSyncExternalStore } from "react";
import { media } from "@/lib/motion";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(media.reducedMotion);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * True when the visitor asks for less motion. The server renders `true`, so
 * nothing animates before the browser answers.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(media.reducedMotion).matches,
    () => true,
  );
}
