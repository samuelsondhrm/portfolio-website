/** Motion tokens. app/globals.css holds the CSS copies: change both. */

/** Seconds, the unit GSAP reads. */
export const duration = {
  md: 0.6,
} as const;

/** GSAP ease names. Use "none" only for scrubbed timelines. */
export const ease = {
  entrance: "expo.out",
  standard: "power3.out",
  scrub: "none",
} as const;

/** CSS equivalents for the Web Animations API. */
export const cssEase = {
  standard: "cubic-bezier(0.22, 1, 0.36, 1)",
  /** Full-screen paper panels: the preloader exit and the page transition. */
  panel: "cubic-bezier(0.65, 0, 0.35, 1)",
} as const;

export const media = {
  reducedMotion: "(prefers-reduced-motion: reduce)",
  /**
   * The only screens where the signature section may pin. The height rule keeps
   * phones in landscape out. app/globals.css repeats this query: change both.
   */
  pin: "(min-width: 768px) and (min-height: 480px)",
  finePointer: "(hover: hover) and (pointer: fine)",
  /** The hero shader needs a pointer to react to and a wide screen. */
  shader: "(min-width: 768px) and (hover: hover) and (pointer: fine)",
} as const;
