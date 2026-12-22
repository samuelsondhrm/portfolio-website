"use client";

import { useEffect } from "react";
import { useLenis } from "@/components/site/SmoothScroll";
import { arrivedByHistory } from "@/components/transition/navigation";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { duration, ease, media } from "@/lib/motion";

type Parts = { section: HTMLElement; figure: HTMLElement; context: HTMLElement; title: HTMLElement };

function findParts(): Parts | null {
  const section = document.querySelector<HTMLElement>(".signature");
  const figure = section?.querySelector<HTMLElement>("[data-signature-media]");
  const context = section?.querySelector<HTMLElement>("[data-signature-context]");
  const title = section?.querySelector<HTMLElement>("[data-signature-title]");
  return section && figure && context && title ? { section, figure, context, title } : null;
}

/**
 * The stage sticks by CSS (position: sticky in a section two screens tall), so
 * this only ties the timeline to the scroll. Compared to ScrollTrigger's pin
 * there is no spacer to fight React, no jump on a fast scroll, and the page has
 * its final height before the first paint.
 */
async function pinned({ section, figure, context, title }: Parts, isCancelled: () => boolean) {
  const { gsap, ScrollTrigger } = await import("@/lib/gsap-scroll");
  if (isCancelled()) return undefined;

  const scope = gsap.context(() => {
    gsap
      .timeline({
        defaults: { ease: ease.scrub },
        scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 1 },
      })
      // The image fills the screen before the section lets go. The rest of the
      // scroll holds it still, which also gives the scrub time to catch up.
      .fromTo(figure, { scale: 0.28 }, { scale: 1, duration: 0.86 }, 0)
      .fromTo(context, { opacity: 1, y: 0 }, { opacity: 0, y: -24, duration: 0.3 }, 0)
      // The label wipes in opaque. A fade would mix its text with the image,
      // and a clipped area takes no clicks.
      .fromTo(
        title,
        { clipPath: "inset(100% 0% 0% 0%)", y: 16 },
        { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.2 },
        0.7,
      )
      .set({}, {}, 1);
  });
  // A late font swap can move the section.
  document.fonts.ready.then(() => {
    if (!isCancelled()) ScrollTrigger.refresh();
  });
  return () => scope.revert();
}

/** Small screens: the image grows into place once, and the scroll stays free. */
async function entrance({ figure }: Parts, isCancelled: () => boolean) {
  if (arrivedByHistory() || figure.getBoundingClientRect().top < window.innerHeight) return undefined;
  const { gsap } = await import("@/lib/gsap");
  if (isCancelled() || figure.getBoundingClientRect().top < window.innerHeight) return undefined;

  gsap.set(figure, { scale: 0.85, opacity: 0 });
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      gsap.to(figure, {
        scale: 1,
        opacity: 1,
        duration: duration.md + 0.2,
        ease: ease.entrance,
        clearProps: "all",
      });
    },
    { rootMargin: "0px 0px -20% 0px" },
  );
  observer.observe(figure);
  return () => {
    observer.disconnect();
    gsap.killTweensOf(figure);
    // Never on a detached node: see rowEntrance in ProjectListMotion.
    if (figure.isConnected) gsap.set(figure, { clearProps: "all" });
  };
}

/** A5: the one pinned moment on the site. */
export function SignatureMotion() {
  const reduced = useReducedMotion();
  const lenis = useLenis();

  useEffect(() => {
    const parts = findParts();
    if (reduced || !parts) return;
    const query = window.matchMedia(media.pin);
    let run = 0;
    let cleanUp: (() => void) | undefined;

    const setUp = () => {
      const id = ++run;
      cleanUp?.();
      cleanUp = undefined;
      const isCancelled = () => id !== run;
      (query.matches ? pinned : entrance)(parts, isCancelled)
        .then((revert) => {
          if (isCancelled()) revert?.();
          else cleanUp = revert;
        })
        .catch(() => undefined); // The finished layout stays on screen.
    };

    setUp();
    query.addEventListener("change", setUp);
    return () => {
      run += 1;
      query.removeEventListener("change", setUp);
      cleanUp?.();
    };
  }, [reduced]);

  // The link keeps its tab stop while the title is clipped. Focus moves the
  // page to the end of the stage, where the title shows.
  useEffect(() => {
    const parts = findParts();
    if (reduced || !parts) return;
    const { section, title } = parts;
    const onFocus = (event: FocusEvent) => {
      if (!window.matchMedia(media.pin).matches) return;
      if (event.target instanceof Element && !event.target.matches(":focus-visible")) return;
      const end = section.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
      if (lenis) lenis.scrollTo(end, { immediate: true, force: true });
      else window.scrollTo(0, end);
    };
    title.addEventListener("focusin", onFocus);
    return () => title.removeEventListener("focusin", onFocus);
  }, [reduced, lenis]);

  return null;
}
