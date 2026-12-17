/* eslint-disable @next/next/no-img-element */

const STICKERS = [
  { src: "/design/st-cardigan.webp", bg: "#F8CDB5", tilt: -4 },
  { src: "/design/st-rabbit.webp", bg: "#FFE48A", tilt: 4 },
  { src: "/design/st-tote.webp", bg: "#BCDDF5", tilt: 4 },
  { src: "/design/st-doily.webp", bg: "#B5132F", tilt: -3 },
];

/** The item's own name wins; its category is only a fallback. */
function pickSticker(name: string, hint: string, index: number) {
  return matchSticker(name) ?? matchSticker(hint) ?? STICKERS[index % STICKERS.length];
}

function matchSticker(text: string) {
  const h = text.toLowerCase();
  if (/cardigan|sweater|wearable|garment/.test(h)) return STICKERS[0];
  if (/rabbit|bunny|amigurumi|toy|plush/.test(h)) return STICKERS[1];
  if (/\b(tote|bag|wallet)/.test(h)) return STICKERS[2];
  if (/doily|doilies|coaster|lace|shawl|home decor|blanket/.test(h)) return STICKERS[3];
  return null;
}

/**
 * Card artwork: the uploaded cover when there is one, otherwise a cut-out
 * sticker on a coloured ground, matched to the item's name where possible.
 */
export function StickerCover({ src, alt, hint = "", index = 0, className = "h-[clamp(190px,25vw,360px)]", children }: {
  src?: string | null; alt: string; hint?: string; index?: number; className?: string; children?: React.ReactNode;
}) {
  const s = pickSticker(alt, hint, index);
  return (
    <span className={`relative flex items-center justify-center overflow-hidden rounded-[34px] ${className}`} style={{ background: src ? "#FDEDE2" : s.bg }}>
      {src ? (
        <img src={src} alt={alt} className="m-zoom block w-full h-full object-cover" />
      ) : (
        <img src={s.src} alt={alt} className="m-sticker max-w-[82%] h-[82%] mt-[9%] object-contain" style={{ transform: `rotate(${s.tilt}deg)`, maxWidth: "82%" }} />
      )}
      {children}
    </span>
  );
}
