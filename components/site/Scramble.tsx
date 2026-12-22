"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const GLYPHS = "!<>-_\\/[]{}—=+*^?#$%&";
const FRAME = 1000 / 60;
/** New random glyphs every third frame. Faster reads as noise. */
const TICK = FRAME * 3;
const TOTAL = 600;

/** Each visual that runs now, with the function that restores its text. */
const running = new Map<Element, () => void>();

function randomGlyph() {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
}

function scramble(visual: Element) {
  const original = visual.firstChild;
  if (running.has(visual) || !(original instanceof Text)) return;

  // The fonts are monospace, so a swapped glyph keeps its width. Glyphs like "-"
  // add places to break a line, so each word gets a nowrap box.
  const words = original.data.split(/(\s+)/).map((part) => {
    if (part.trim() === "") return document.createTextNode(part);
    const word = document.createElement("span");
    word.style.whiteSpace = "nowrap";
    word.textContent = part;
    return word;
  });
  const chars = words.flatMap((word, w) =>
    word instanceof Text
      ? []
      : [...(word.textContent ?? "")].map((char, c) => ({ w, c, char, settle: 0 })),
  );
  // A character settles after 8 to 24 frames, from left to right.
  const spread = TOTAL - 24 * FRAME;
  chars.forEach((item, i) => {
    item.settle = (8 + Math.random() * 16) * FRAME + (i / chars.length) * spread;
  });

  let frame = 0;
  let start = 0;
  let last = -Infinity;

  const restore = () => {
    cancelAnimationFrame(frame);
    running.delete(visual);
    visual.replaceChildren(original);
  };

  const draw = (now: number) => {
    start ||= now;
    const elapsed = now - start;
    if (elapsed >= TOTAL) {
      restore();
      return;
    }
    if (now - last >= TICK) {
      last = now;
      const output = words.map(() => "");
      for (const { w, char, settle } of chars) output[w] += elapsed >= settle ? char : randomGlyph();
      words.forEach((word, w) => {
        if (word instanceof HTMLElement) word.textContent = output[w];
      });
    }
    frame = requestAnimationFrame(draw);
  };

  running.set(visual, restore);
  visual.replaceChildren(...words);
  frame = requestAnimationFrame(draw);
}

const visualIn = (root: Element) => root.querySelector("[data-scramble-visual]");

/** A6. One set of listeners serves every <ScrambleText> on the page. */
export function Scramble() {
  const reduced = useReducedMotion();
  const pathname = usePathname();

  useEffect(() => {
    if (reduced) return;

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !(event.target instanceof Element)) return;
      const host = event.target.closest("[data-project-row][data-linked], a, button");
      if (!host || (event.relatedTarget instanceof Node && host.contains(event.relatedTarget))) return;
      const target = host.querySelector('[data-scramble="hover"]');
      const visual = target && visualIn(target);
      if (visual) scramble(visual);
    };
    document.addEventListener("pointerover", onPointerOver);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          const visual = visualIn(entry.target);
          if (visual) scramble(visual);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    document.querySelectorAll('[data-scramble="view"]').forEach((el) => observer.observe(el));

    return () => {
      document.removeEventListener("pointerover", onPointerOver);
      observer.disconnect();
      running.forEach((restore) => restore());
    };
  }, [reduced, pathname]);

  return null;
}
