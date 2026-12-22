import type { gsap as Gsap } from "gsap";
import { ease } from "@/lib/motion";

const SVG = "http://www.w3.org/2000/svg";
const CENTER = 134;
const RADIUS = 133;

function svgElement(name: string, attributes: Record<string, string | number>) {
  const element = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  return element;
}

/**
 * A3. The logo sits in a circle cut into quadrants, so a plotter arm turns once
 * around its center and draws that circle. The outline of each letter follows,
 * then the fill. Figma exports the letters as filled shapes, so the outline is
 * a stroke that exists only while this runs.
 *
 * Hides the letters at once and returns a paused timeline.
 */
export function createMonogramReveal(gsap: typeof Gsap, svg: SVGSVGElement) {
  const letters = [...svg.querySelectorAll<SVGPathElement>("path[data-letter]")];
  const circle = svgElement("circle", {
    cx: CENTER,
    cy: CENTER,
    r: RADIUS,
    fill: "none",
    stroke: "var(--ink-mute)",
    "stroke-width": 0.75,
    pathLength: 1,
    "stroke-dasharray": 1,
    "stroke-dashoffset": 1,
    transform: `rotate(-90 ${CENTER} ${CENTER})`,
  });
  const arm = svgElement("line", {
    x1: CENTER,
    y1: CENTER,
    x2: CENTER,
    y2: CENTER - RADIUS - 5,
    stroke: "var(--accent)",
    "stroke-width": 1.5,
  });
  svg.append(circle, arm);

  gsap.set(letters, {
    fillOpacity: 0,
    stroke: "var(--accent)",
    strokeWidth: 1.5,
    strokeDasharray: (_: number, path: SVGPathElement) => path.getTotalLength(),
    strokeDashoffset: (_: number, path: SVGPathElement) => path.getTotalLength(),
  });

  const removeHelpers = () => {
    circle.remove();
    arm.remove();
  };

  const timeline = gsap.timeline({
    paused: true,
    onComplete: () => {
      removeHelpers();
      gsap.set(letters, { clearProps: "all" });
    },
  });
  timeline
    .to(arm, { rotation: 360, svgOrigin: `${CENTER} ${CENTER}`, duration: 0.8, ease: "power2.inOut" }, 0)
    .to(circle, { attr: { "stroke-dashoffset": 0 }, duration: 0.8, ease: "power2.inOut" }, 0)
    .to(arm, { opacity: 0, duration: 0.2 }, 0.75)
    .to(letters, { strokeDashoffset: 0, duration: 0.9, stagger: 0.15, ease: "power2.inOut" }, 0.2)
    .to(letters, { fillOpacity: 1, duration: 0.3, stagger: 0.1, ease: ease.standard }, 1.4)
    .to(letters, { strokeOpacity: 0, duration: 0.3, stagger: 0.1, ease: ease.standard }, 1.4)
    .to(circle, { opacity: 0, duration: 0.4 }, 1.4);

  return { timeline, removeHelpers };
}
