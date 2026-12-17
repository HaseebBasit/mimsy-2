"use client";

import { useEffect, useRef } from "react";

const D = "M-10 120C140 20 260 170 400 110S620 20 720 90C800 146 720 190 680 130S800 20 1000 60";

/**
 * Hero yarn that unspools as the page scrolls. A mask path (pathLength 1) is
 * revealed by its dash offset, so the yarn and its stitch line draw together.
 */
export function YarnThread({ className = "" }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const maskRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const mask = maskRef.current;
    const svg = svgRef.current;
    if (!mask || !svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      mask.style.strokeDashoffset = "0";
      return;
    }
    const START = 0.3;
    let frame = 0;
    let shown = 0;
    let target = START;

    const measure = () => {
      const section = svg.parentElement;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      // 0 when the hero top is at the viewport top, 1 once 55% of it has scrolled past
      const scrolled = Math.min(1, Math.max(0, -rect.top / (rect.height * 0.55)));
      target = START + (1 - START) * scrolled;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const tick = () => {
      // ease toward the target so the yarn glides instead of jumping
      shown += (target - shown) * 0.12;
      if (Math.abs(target - shown) < 0.001) shown = target;
      mask.style.strokeDashoffset = String(1 - shown);
      frame = shown === target ? 0 : requestAnimationFrame(tick);
    };

    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg ref={svgRef} aria-hidden="true" viewBox="0 0 1000 190" preserveAspectRatio="none" className={className}>
      <defs>
        <mask id="yarn-reveal" maskUnits="userSpaceOnUse" x="-20" y="-20" width="1040" height="230">
          <path ref={maskRef} d={D} fill="none" stroke="#fff" strokeWidth="18" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" style={{ strokeDashoffset: 1 }} />
        </mask>
      </defs>
      <g mask="url(#yarn-reveal)">
        <path d={D} fill="none" stroke="#B54E30" strokeWidth="7" strokeLinecap="round" />
        <path d={D} fill="none" stroke="#F0B79C" strokeWidth="2" strokeDasharray="9 11" strokeLinecap="round" />
      </g>
    </svg>
  );
}
