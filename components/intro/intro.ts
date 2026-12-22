/**
 * Shared state between the boot script, the preloader and the hero.
 *
 * The boot script runs before the first paint and writes to <html>:
 *   data-motion="on"    motion is allowed, so the signature section may pin
 *   data-intro="on"     the preloader covers the page ("exit" while it leaves)
 *   data-hero="armed"   the hero name and monogram wait for their reveal
 *   data-hero="logo"    only the monogram waits: a load without the preloader
 *                       has nothing to cover the wait, and the name is the
 *                       largest paint, so it shows at once
 * Without JavaScript none of these exist and every element is visible.
 */

const SESSION_KEY = "intro-seen";
const MAX_MS = 3000;
const EXIT_MS = 700;
/** Without a preloader to cover the wait, the hero stays hidden no longer than this. */
const ARMED_MS = 1500;

type Boot = { start: number; timer: number };

declare global {
  interface Window {
    __boot?: Boot;
  }
}

/** Its timer shows the page even if the app bundle never arrives. */
export const bootScript = `(function(){try{
var r=document.documentElement,d=r.dataset;
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
d.motion="on";
if(location.pathname!=="/")return;
d.hero="logo";
if(!location.hash)try{if(!sessionStorage.getItem("${SESSION_KEY}")){sessionStorage.setItem("${SESSION_KEY}","1");d.intro="on";d.hero="armed"}}catch(e){}
window.__boot={start:performance.now(),timer:setTimeout(function(){
delete d.hero;
if(d.intro){d.intro="exit";setTimeout(function(){delete d.intro},${EXIT_MS})}
},d.intro?${MAX_MS}:${ARMED_MS})};
}catch(e){}})()`;

export type IntroTask = "type" | "monogram" | "image" | "shader";

const finished = new Set<IntroTask>();
const listeners = new Set<() => void>();

/** Report real work that is over, whether it succeeded or was skipped. */
export function finishTask(task: IntroTask) {
  if (finished.has(task)) return;
  finished.add(task);
  listeners.forEach((listener) => listener());
}

export const isFinished = (task: IntroTask) => finished.has(task);

export function onTaskFinished(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

let openGate: () => void;
const gate = new Promise<void>((resolve) => {
  openGate = resolve;
});

/** Resolves when the preloader starts to leave, or at once when there is none. */
export function introLeaving(): Promise<void> {
  return document.documentElement.dataset.intro === "on" ? gate : Promise.resolve();
}

export function leaveIntro() {
  const { dataset } = document.documentElement;
  // The animation code is late: show the finished hero and skip its reveal.
  if (!isFinished("monogram")) delete dataset.hero;
  dataset.intro = "exit";
  openGate();
  window.setTimeout(() => {
    delete dataset.intro;
  }, EXIT_MS);
}

/** Takes over from the boot script's timer. Returns the time left. */
export function claimIntro(minimum: number): { min: number; max: number } {
  const boot = window.__boot;
  if (boot) window.clearTimeout(boot.timer);
  const elapsed = performance.now() - (boot?.start ?? performance.now());
  return { min: Math.max(0, minimum - elapsed), max: Math.max(0, MAX_MS - elapsed) };
}

/** What still waits for the reveal. */
export function armedParts(): "all" | "logo" | null {
  const { hero } = document.documentElement.dataset;
  return hero === "armed" ? "all" : hero === "logo" ? "logo" : null;
}

export function armHero() {
  if (window.__boot) window.clearTimeout(window.__boot.timer);
  document.documentElement.dataset.hero = "armed";
  window.__boot = { start: performance.now(), timer: window.setTimeout(disarmHero, ARMED_MS) };
}

export function disarmHero() {
  if (window.__boot && document.documentElement.dataset.intro !== "on") {
    window.clearTimeout(window.__boot.timer);
  }
  delete document.documentElement.dataset.hero;
}
