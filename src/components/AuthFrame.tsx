/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

const PANELS = {
  login: { bg: "#F8CDB5", color: "#B5132F", text: "Your sleeves are still waiting.", sticker: "cardigan" },
  signup: { bg: "#FFE48A", color: "#B5132F", text: "Row one starts here.", sticker: "rabbit" },
  forgot: { bg: "#BCDDF5", color: "#240A12", text: "Dropped a stitch? Happens.", sticker: "tote" },
} as const;

/** Split screen shared by log in, sign up and password reset. */
export function AuthFrame({ panel, children }: { panel: keyof typeof PANELS; children: React.ReactNode }) {
  const p = PANELS[panel];
  return (
    <div className="min-h-screen bg-white text-[#240A12] grid lg:grid-cols-2">
      <main id="main-content" tabIndex={-1} className="box-border min-w-0 flex flex-col gap-10 px-[clamp(20px,5vw,72px)] py-8 lg:py-10 focus:outline-none">
        <Link href="/" aria-label="Mimsy home" className="self-start"><img src="/design/logo.png" alt="Mimsy" className="block w-[150px] lg:w-[176px] h-auto" /></Link>
        <div className="flex-1 flex flex-col justify-center items-center">{children}</div>
      </main>
      <aside className="relative overflow-hidden flex flex-col items-center gap-8 px-[clamp(24px,4vw,56px)] pt-12 lg:pt-16" style={{ background: p.bg }}>
        <p className="m-h2 m-up self-start max-w-[560px]" style={{ color: p.color }}>{p.text}</p>
        <img src={`/design/st-${p.sticker}.webp`} alt="" className="m-sticker m-drop [--d:.2s] mt-auto mb-8 lg:mb-12 h-[clamp(260px,39vw,560px)] object-contain -rotate-[5deg]" style={{ maxWidth: "100%" }} />
      </aside>
    </div>
  );
}
