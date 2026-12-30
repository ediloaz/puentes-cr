interface VerticalBox {
  top: number;
  bottom: number;
}

/**
 * Whether at least half of the box is on screen; for a box taller than the
 * viewport, whether it fills at least half of the viewport.
 */
export function isMostlyVisible(box: VerticalBox, viewportHeight: number) {
  const visible = Math.min(box.bottom, viewportHeight) - Math.max(box.top, 0);
  return visible >= Math.min(box.bottom - box.top, viewportHeight) / 2;
}

/**
 * Scrolls the element into view only when it is mostly out of sight, and
 * without animation when the person prefers reduced motion.
 */
export function revealIfHidden(element: HTMLElement | null) {
  if (!element) return;
  if (isMostlyVisible(element.getBoundingClientRect(), window.innerHeight)) {
    return;
  }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({
    behavior: reduce ? "auto" : "smooth",
    block: "start",
  });
}
