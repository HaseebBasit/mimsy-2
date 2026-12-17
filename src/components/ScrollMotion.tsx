"use client";

import { useEffect } from "react";

const RISE = "h2, .m-lift, .m-hop, [data-rise]";
const TARGETS = `:is(main, footer) :is(${RISE}, [data-pop])`;
const RISE_FRAMES: Keyframe[] = [{ opacity: 0, translate: "0 36px" }, { opacity: 1, translate: "0 0" }];
const POP_FRAMES: Keyframe[] = [
  { opacity: 0, scale: 0.6, rotate: "-16deg" },
  { opacity: 1, scale: 1.06, rotate: "3deg", offset: 0.6 },
  { opacity: 1, scale: 1, rotate: "0deg" },
];

/**
 * Plays an entrance when content scrolls into view on the public pages.
 * Nothing is hidden in the markup or CSS, so if this never runs the page is
 * simply static. Mark extras with data-rise (slide up) or data-pop (sticker).
 */
export function ScrollMotion() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || !Element.prototype.animate) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const seen = new WeakSet<Element>();

    const play = (els: Element[]) => {
      if (calm.matches) return;
      const order = new Map<Element | null, number>();
      for (const el of els) {
        const i = order.get(el.parentElement) ?? 0;
        order.set(el.parentElement, i + 1);
        const pop = el.hasAttribute("data-pop");
        const step = Number(el.getAttribute("data-rise")) || 80;
        el.animate(pop ? POP_FRAMES : RISE_FRAMES, {
          duration: pop ? 620 : 650,
          delay: Math.min(i * step, step * 8) + (pop ? 180 : 0),
          easing: "cubic-bezier(.22,1,.36,1)",
          fill: "backwards",
        });
      }
    };

    const io = new IntersectionObserver((entries) => {
      const arrived: Element[] = [];
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        arrived.push(e.target);
      }
      play(arrived);
    });

    const scan = (first: boolean) => {
      // The portals have their own entrance; lists there should stay put.
      if (/^\/(dashboard|admin)/.test(window.location.pathname)) return;
      const now: Element[] = [];
      document.querySelectorAll(TARGETS).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        const r = el.getBoundingClientRect();
        const inView = r.top < window.innerHeight && r.bottom > 0;
        // Already painted on first load: leave it. Added later: animate before it paints.
        if (!inView) io.observe(el);
        else if (!first) now.push(el);
      });
      play(now);
    };

    scan(true);
    const mo = new MutationObserver((list) => {
      if (list.some((m) => m.addedNodes.length)) scan(false);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
