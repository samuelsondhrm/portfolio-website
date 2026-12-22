"use client";

import { useEffect } from "react";
import { arrivedByHistory } from "@/components/transition/navigation";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { duration, ease, media } from "@/lib/motion";

const GAP = 12;

/** A9, entrance: rows rise once, staggered when several arrive together. */
async function rowEntrance(list: HTMLElement, isCancelled: () => boolean) {
  const { gsap } = await import("@/lib/gsap");
  if (isCancelled()) return undefined;
  // A row that is on screen or above it stays as it is.
  const rows = [...list.querySelectorAll<HTMLElement>("[data-project-row]")].filter(
    (row) => row.getBoundingClientRect().top > window.innerHeight,
  );
  gsap.set(rows, { y: 24, opacity: 0 });
  const observer = new IntersectionObserver(
    (entries) => {
      const arrived = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
      arrived.forEach((row) => observer.unobserve(row));
      if (arrived.length === 0) return;
      gsap.to(arrived, {
        y: 0,
        opacity: 1,
        duration: duration.md,
        stagger: 0.06,
        ease: ease.entrance,
        clearProps: "transform,opacity",
      });
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  rows.forEach((row) => observer.observe(row));
  return () => {
    observer.disconnect();
    gsap.killTweensOf(rows);
    // GSAP puts a detached element back into the page to measure it, and Chrome
    // then keeps the old rows in memory. After a route change there is no need.
    if (list.isConnected) gsap.set(rows, { clearProps: "transform,opacity" });
  };
}

/** A9, hover: the project's image follows the cursor. */
async function cursorPreview(
  list: HTMLElement,
  mount: HTMLElement,
  isCancelled: () => boolean,
) {
  const { gsap } = await import("@/lib/gsap");
  if (isCancelled()) return undefined;

  const frame = document.createElement("div");
  frame.className = "row-preview";
  const images = new Map<string, HTMLImageElement>();
  let active: Element | null = null;
  let moveX: ((value: number) => void) | undefined;
  let moveY: ((value: number) => void) | undefined;

  /**
   * Under the hovered row, or above it near the bottom of the screen, and in the
   * right half. The hovered row and the names of its neighbors stay readable.
   */
  const place = (event: PointerEvent, row: HTMLElement) => {
    const { offsetWidth: width, offsetHeight: height } = frame;
    const box = row.getBoundingClientRect();
    const drift = (event.clientY - box.top - box.height / 2) * 0.15;
    const below = box.bottom + GAP + drift;
    const y = below + height <= window.innerHeight ? below : box.top - GAP - height + drift;
    const x = gsap.utils.clamp(box.left + box.width * 0.55, box.right - width, event.clientX + GAP);
    return { x, y };
  };

  const build = () => {
    for (const row of list.querySelectorAll<HTMLElement>("[data-linked][data-preview]")) {
      const image = new Image();
      image.alt = "";
      image.decoding = "async";
      image.src = row.dataset.preview ?? "";
      images.set(row.dataset.projectRow ?? "", image);
      frame.append(image);
    }
    mount.append(frame);
    moveX = gsap.quickTo(frame, "x", { duration: 0.4, ease: ease.standard });
    moveY = gsap.quickTo(frame, "y", { duration: 0.4, ease: ease.standard });
  };

  const hide = () => {
    active = null;
    delete frame.dataset.visible;
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch" || !(event.target instanceof Element)) return;
    const row = event.target.closest<HTMLElement>("[data-linked][data-preview]");
    if (!row) {
      hide();
      return;
    }
    if (!moveX) build();
    const { x, y } = place(event, row);
    if (!active) gsap.set(frame, { x, y });
    moveX?.(x);
    moveY?.(y);
    if (row === active) return;
    active = row;
    frame.dataset.visible = "";
    images.forEach((image, slug) => {
      image.toggleAttribute("data-active", slug === row.dataset.projectRow);
    });
  };

  list.addEventListener("pointermove", onMove);
  list.addEventListener("pointerleave", hide);
  return () => {
    list.removeEventListener("pointermove", onMove);
    list.removeEventListener("pointerleave", hide);
    gsap.killTweensOf(frame);
    frame.remove();
  };
}

export function ProjectListMotion() {
  const reduced = useReducedMotion();

  useEffect(() => {
    const list = document.querySelector<HTMLElement>("[data-project-list]");
    const mount = document.querySelector<HTMLElement>("[data-row-preview-mount]");
    if (reduced || !list) return;
    let cancelled = false;
    const isCancelled = () => cancelled;
    const cleanUps: (() => void)[] = [];
    const collect = (cleanUp: (() => void) | undefined) => {
      if (!cleanUp) return;
      if (cancelled) cleanUp();
      else cleanUps.push(cleanUp);
    };

    if (!arrivedByHistory()) rowEntrance(list, isCancelled).then(collect, () => undefined);
    if (mount && window.matchMedia(media.finePointer).matches) {
      cursorPreview(list, mount, isCancelled).then(collect, () => undefined);
    }
    return () => {
      cancelled = true;
      cleanUps.forEach((cleanUp) => cleanUp());
    };
  }, [reduced]);

  return null;
}
