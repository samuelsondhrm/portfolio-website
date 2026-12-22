"use client";

import { useEffect, useRef } from "react";
import { media } from "@/lib/motion";
import {
  claimIntro,
  finishTask,
  isFinished,
  leaveIntro,
  onTaskFinished,
  type IntroTask,
} from "./intro";

const MIN_MS = 600;

const lines: { task: IntroTask; label: string }[] = [
  { task: "type", label: "loading type" },
  { task: "monogram", label: "measuring monogram" },
  { task: "image", label: "decoding first image" },
  { task: "shader", label: "compiling shader" },
];

/**
 * A1. The markup is in the server HTML and CSS hides it. The boot script shows
 * it once per session. The counter moves only when a task finishes.
 */
export function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const count = countRef.current;
    if (!root || !count || document.documentElement.dataset.intro !== "on") return;

    const usesShader = window.matchMedia(media.shader).matches;
    const tasks = lines.map((line) => line.task).filter((task) => usesShader || task !== "shader");

    let frame = 0;
    let shown = 0;
    let target = 0;
    let left = false;
    let minimumOver = false;

    const step = () => {
      shown = Math.min(target, shown + 4);
      count.textContent = String(Math.round(shown)).padStart(3, "0");
      frame = shown < target ? requestAnimationFrame(step) : 0;
    };

    const leave = () => {
      if (left) return;
      left = true;
      stop();
      leaveIntro();
    };

    const update = () => {
      const done = tasks.filter(isFinished);
      for (const task of done) {
        const status = root.querySelector(`[data-intro-task="${task}"]`);
        if (status) status.textContent = "ok";
      }
      target = (done.length / tasks.length) * 100;
      if (!frame) frame = requestAnimationFrame(step);
      if (minimumOver && done.length === tasks.length) leave();
    };

    const { min, max } = claimIntro(MIN_MS);
    const minTimer = window.setTimeout(() => {
      minimumOver = true;
      update();
    }, min);
    const maxTimer = window.setTimeout(leave, max);
    const unsubscribe = onTaskFinished(update);
    // A visitor who scrolls, taps or types has waited long enough.
    const skipEvents = ["wheel", "pointerdown", "keydown"] as const;
    skipEvents.forEach((type) => window.addEventListener(type, leave, { passive: true }));

    function stop() {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
      unsubscribe();
      skipEvents.forEach((type) => window.removeEventListener(type, leave));
    }

    document.fonts.ready.then(() => finishTask("type"));
    const image = document.querySelector<HTMLImageElement>("[data-signature-media] img");
    // A broken image must not hold the page.
    (image ? image.decode().catch(() => undefined) : Promise.resolve()).then(() =>
      finishTask("image"),
    );
    update();

    return () => {
      stop();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={rootRef} className="preloader" data-preloader-mount="" aria-hidden="true">
      <ul className="text-label">
        {lines.map(({ task, label }) => (
          <li key={task} className="flex gap-2" data-intro-line={task}>
            <span>&gt;</span>
            <span className="w-[22ch]">{label}</span>
            <span data-intro-task={task}>...</span>
          </li>
        ))}
      </ul>
      <span ref={countRef} className="preloader-count">
        000
      </span>
    </div>
  );
}
