"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useLenis } from "@/components/site/SmoothScroll";
import { cssEase, media } from "@/lib/motion";
import { setArrival } from "./navigation";

const LEAVE_MS = 240;
const ENTER_MS = 340;
const FADE_MS = 75;
/** After this long the panel lifts, even if the new page has not arrived. */
const GIVE_UP_MS = 2000;

const prefersReduced = () => window.matchMedia(media.reducedMotion).matches;
const pageContent = () => document.querySelector<HTMLElement>("[data-page-content]");

/** The link behind a plain left click on this site, or null. */
function internalLink(event: MouseEvent): URL | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (!link?.href || link.hasAttribute("download")) return null;
  if (link.target && link.target !== "_self") return null;
  const url = new URL(link.href);
  if (url.origin !== window.location.origin) return null;
  // Files such as /projects/x/demo.mp4 are not routes.
  if (/\.[a-z0-9]+$/i.test(url.pathname)) return null;
  return url;
}

function hashTarget(hash: string): HTMLElement | null {
  if (hash.length < 2) return null;
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    return null;
  }
}

function moveFocus(target: HTMLElement | null) {
  if (!target) return;
  if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

type Pending = { url: URL; pushed: boolean; timers: number[] };

/**
 * A8. A paper panel crosses the screen while the route changes behind it.
 *
 * It uses the Web Animations API and not React's <ViewTransition>: transforms
 * run on the compositor, so the panel keeps moving while React renders the new
 * page, and one code path serves every browser.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const panelRef = useRef<HTMLDivElement>(null);
  const pending = useRef<Pending | null>(null);
  const running = useRef<Animation[]>([]);
  const lastPath = useRef(pathname);

  function play(
    element: HTMLElement | null,
    keyframes: PropertyIndexedKeyframes,
    options: KeyframeAnimationOptions,
  ) {
    if (!element) return;
    running.current.push(element.animate(keyframes, { fill: "both", ...options }));
  }

  /** Also hides the panel: without an animation it would cover the page. */
  function clearAnimations() {
    running.current.forEach((animation) => animation.cancel());
    running.current = [];
    if (panelRef.current) panelRef.current.hidden = true;
  }

  function enter(target: HTMLElement | null = null) {
    pending.current?.timers.forEach((timer) => window.clearTimeout(timer));
    pending.current = null;
    clearAnimations();
    // The router scrolled while the old transform still moved the page.
    target?.scrollIntoView({ behavior: "instant" });

    const panel = panelRef.current;
    const content = pageContent();
    if (prefersReduced()) {
      play(content, { opacity: [0, 1] }, { duration: FADE_MS });
    } else {
      if (panel) panel.hidden = false;
      play(panel, { transform: ["none", "translateX(-101%)"] }, { duration: ENTER_MS, easing: cssEase.panel });
      play(
        content,
        { opacity: [0, 1], transform: ["translateY(16px)", "none"] },
        { duration: ENTER_MS, easing: cssEase.standard },
      );
    }
    const batch = running.current;
    Promise.all(batch.map((animation) => animation.finished)).then(
      () => {
        // No transform may stay on <main>: it would break fixed children.
        if (running.current === batch) clearAnimations();
      },
      () => undefined,
    );
  }

  function leave(url: URL) {
    clearAnimations();
    const panel = panelRef.current;
    const content = pageContent();
    const reduced = prefersReduced();
    if (reduced) {
      play(content, { opacity: [1, 0] }, { duration: FADE_MS });
    } else {
      if (panel) panel.hidden = false;
      play(panel, { transform: ["translateX(101%)", "none"] }, { duration: LEAVE_MS, easing: cssEase.panel });
      play(
        content,
        { opacity: [1, 0], transform: ["none", "translateY(-24px)"] },
        { duration: LEAVE_MS, easing: cssEase.panel },
      );
    }

    const next: Pending = { url, pushed: false, timers: [] };
    pending.current = next;
    router.prefetch(url.pathname);
    next.timers.push(
      // Timers and not animation events: those pause in a hidden tab.
      window.setTimeout(
        () => {
          next.pushed = true;
          setArrival("push");
          router.push(next.url.pathname + next.url.search + next.url.hash);
        },
        reduced ? FADE_MS : LEAVE_MS,
      ),
      window.setTimeout(() => {
        if (pending.current === next) enter();
      }, GIVE_UP_MS),
    );
  }

  // The listeners below are attached once and call the latest closures.
  const onClick = (event: MouseEvent) => {
    const url = internalLink(event);
    if (!url) return;

    if (url.pathname === window.location.pathname) {
      const target = hashTarget(url.hash);
      // Without Lenis the browser and next/link handle the jump.
      if (!lenis || !target || pending.current) return;
      event.preventDefault();
      if (url.hash !== window.location.hash) window.history.pushState(null, "", url.hash);
      lenis.scrollTo(target, { immediate: target.id === "content" });
      moveFocus(target);
      return;
    }

    // Runs in the capture phase, so next/link sees defaultPrevented and stops.
    event.preventDefault();
    if (!pending.current) {
      leave(url);
      return;
    }
    pending.current.url = url;
    if (pending.current.pushed) router.push(url.pathname + url.search + url.hash);
  };

  const onPopState = () => {
    setArrival("pop");
    if (pending.current) enter();
  };

  const onPageShow = (event: PageTransitionEvent) => {
    if (event.persisted && pending.current) enter();
  };

  const handlers = useRef({ onClick, onPopState, onPageShow });
  useLayoutEffect(() => {
    handlers.current = { onClick, onPopState, onPageShow };
  });

  useEffect(() => {
    const click = (event: MouseEvent) => handlers.current.onClick(event);
    const pop = () => handlers.current.onPopState();
    const show = (event: PageTransitionEvent) => handlers.current.onPageShow(event);
    const motion = window.matchMedia(media.reducedMotion);
    const syncMotion = () => {
      document.documentElement.dataset.motion = motion.matches ? "off" : "on";
    };
    const animations = running;
    window.addEventListener("click", click, { capture: true });
    window.addEventListener("popstate", pop, { capture: true });
    window.addEventListener("pageshow", show);
    motion.addEventListener("change", syncMotion);
    return () => {
      window.removeEventListener("click", click, { capture: true });
      window.removeEventListener("popstate", pop, { capture: true });
      window.removeEventListener("pageshow", show);
      motion.removeEventListener("change", syncMotion);
      pending.current?.timers.forEach((timer) => window.clearTimeout(timer));
      pending.current = null;
      animations.current.forEach((animation) => animation.cancel());
      animations.current = [];
    };
  }, []);

  useLayoutEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    const arrived = pending.current;
    if (arrived) {
      const target = hashTarget(arrived.url.hash);
      enter(target);
      moveFocus(target ?? pageContent());
    } else if (panelRef.current?.hidden) {
      // Not while the panel still leaves: Back can arrive during a transition.
      // Back and forward: the swap is instant, a short fade softens it.
      clearAnimations();
      play(pageContent(), { opacity: [0, 1] }, { duration: 150, fill: "none" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new path starts this
  }, [pathname]);

  return <div ref={panelRef} className="transition-panel" aria-hidden="true" hidden />;
}
