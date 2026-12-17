"use client";
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from "react";

type Key = "doily" | "cardigan" | "tote" | "rabbit" | "burst" | "msg";

/** Seconds before each sticker lands. */
const DELAY: Record<Key, number> = { cardigan: 0.25, tote: 0.4, doily: 0.52, rabbit: 0.64, burst: 0.85, msg: 1.05 };

const BASE: Record<Key, { tilt: number; z: number; cls: string }> = {
  cardigan: { tilt: -5, z: 3, cls: "w-[58%] left-[4%] top-0 lg:left-auto lg:w-[32%] lg:right-[15.5%] lg:top-[26px]" },
  tote: { tilt: 9, z: 4, cls: "w-[28%] right-[2%] top-[2%] lg:w-[15.5%] lg:right-[1%] lg:top-[20px]" },
  rabbit: { tilt: 6, z: 5, cls: "w-[40%] left-0 bottom-0 lg:left-auto lg:w-[20%] lg:right-[30%] lg:bottom-[-40px]" },
  doily: { tilt: 8, z: 2, cls: "w-[43%] right-0 bottom-[2%] lg:w-[21%] lg:bottom-[6px]" },
  burst: { tilt: -12, z: 6, cls: "w-[104px] h-[104px] right-[-4px] top-[42%] lg:w-[150px] lg:h-[150px] lg:right-[-14px] lg:top-[350px]" },
  msg: { tilt: -4, z: 7, cls: "left-[33%] bottom-[14%] lg:left-auto lg:right-[15.5%] lg:bottom-[70px]" },
};

const PHOTOS: { key: Key; alt: string }[] = [
  { key: "doily", alt: "Crocheted doily" },
  { key: "cardigan", alt: "Striped crochet cardigan" },
  { key: "tote", alt: "Mesh crochet tote" },
  { key: "rabbit", alt: "Crocheted rabbit" },
];

const BURST =
  "M100.0 0.0L118.2 20.1L143.4 9.9L151.1 35.9L178.2 37.7L173.9 64.4L197.5 77.7L182.0 100.0L197.5 122.3L173.9 135.6L178.2 162.3L151.1 164.1L143.4 190.1L118.2 179.9L100.0 200.0L81.8 179.9L56.6 190.1L48.9 164.1L21.8 162.3L26.1 135.6L2.5 122.3L18.0 100.0L2.5 77.7L26.1 64.4L21.8 37.7L48.9 35.9L56.6 9.9L81.8 20.1Z";

/** Cut-out photos in the hero that can be picked up and moved around. */
export function HeroStickers() {
  const [pos, setPos] = useState<Partial<Record<Key, [number, number]>>>({});
  const [top, setTop] = useState<Key | null>(null);
  const drag = useRef<{ key: Key; id: number; x: number; y: number; from: [number, number] } | null>(null);

  const props = (key: Key) => {
    const [x, y] = pos[key] ?? [0, 0];
    return {
      className: `m-grab m-drop pointer-events-auto absolute ${BASE[key].cls}`,
      style: { transform: `translate(${x}px,${y}px) rotate(${BASE[key].tilt}deg)`, zIndex: top === key ? 9 : BASE[key].z, "--d": `${DELAY[key]}s` } as React.CSSProperties,
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { key, id: e.pointerId, x: e.clientX, y: e.clientY, from: [x, y] };
        setTop(key);
      },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        const d = drag.current;
        if (!d || d.key !== key || d.id !== e.pointerId) return;
        const next: [number, number] = [d.from[0] + e.clientX - d.x, d.from[1] + e.clientY - d.y];
        setPos((p) => ({ ...p, [key]: next }));
      },
      onPointerUp: () => { drag.current = null; },
      onPointerCancel: () => { drag.current = null; },
    };
  };

  return (
    <div className="relative lg:absolute lg:inset-0 h-[112vw] max-h-[620px] lg:h-auto lg:max-h-none mt-10 lg:mt-0 mx-auto max-w-[560px] lg:max-w-none w-full pointer-events-none">
      {PHOTOS.map(({ key, alt }) => {
        const p = props(key);
        return <img key={key} draggable={false} src={`/design/st-${key}.webp`} alt={alt} {...p} className={`m-sticker ${p.className}`} />;
      })}
      {(() => {
        const p = props("burst");
        return (
          <div {...p} className={`${p.className} flex items-center justify-center text-center`}>
            <svg aria-hidden="true" viewBox="0 0 200 200" className="absolute inset-0 w-full h-full"><path d={BURST} fill="#FFE48A" stroke="#FFE48A" strokeWidth="10" strokeLinejoin="round" /></svg>
            <span className="relative m-serif text-[14px] lg:text-[20px] leading-[1.08]">first<br />one’s<br />free</span>
          </div>
        );
      })()}
      {(() => {
        const p = props("msg");
        return (
          <div {...p} className={`m-sticker ${p.className} bg-white text-[15px] lg:text-[19px] font-semibold px-4 py-3 lg:px-[22px] lg:py-4 rounded-[26px_26px_26px_6px] whitespace-nowrap`}>
            wait, you MADE that?
          </div>
        );
      })()}
    </div>
  );
}
