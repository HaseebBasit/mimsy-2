/* eslint-disable @next/next/no-img-element */
import { Navbar } from "./Navbar";

interface PageHeroProps {
  title: React.ReactNode;
  lead?: React.ReactNode;
  bg?: string;
  color?: string;
  leadColor?: string;
  sticker?: "cardigan" | "rabbit" | "tote" | "doily";
  children?: React.ReactNode;
}

/** Coloured band at the top of a public page: floating nav, big title and a cut-out sticker. */
export function PageHero({ title, lead, bg = "#F8CDB5", color = "#B5132F", leadColor = "#240A12", sticker, children }: PageHeroProps) {
  return (
    <>
      <Navbar bg={bg} />
      <section style={{ background: bg }}>
        <div className="m-wrap flex flex-wrap items-center gap-x-[60px] gap-y-8 pt-[clamp(32px,3.6vw,50px)] pb-[clamp(44px,5vw,70px)]">
          <div className="m-reveal flex flex-col gap-6 flex-[1.9_1_480px] min-w-0 max-sm:basis-full">
            <h1 className="m-h1" style={{ color }}>{title}</h1>
            {lead && <p className="m-lead max-w-[540px]" style={{ color: leadColor }}>{lead}</p>}
            {children}
          </div>
          {sticker && (
            <div className="flex-[1_1_280px] min-w-0 flex justify-center">
              <img src={`/design/st-${sticker}.webp`} alt="" className="m-sticker m-drop [--d:.25s] h-[clamp(230px,28vw,400px)] object-contain rotate-[7deg]" style={{ maxWidth: "100%" }} />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
