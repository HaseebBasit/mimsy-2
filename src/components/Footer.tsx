import Link from "next/link";
import { Scallop } from "./Scallop";

const COLUMNS = [
  {
    title: "Learn",
    links: [
      { label: "Courses", href: "/courses" },
      { label: "Tutorials", href: "/tutorials" },
      { label: "Live 1-on-1", href: "/dashboard/live-class" },
    ],
  },
  {
    title: "Make",
    links: [
      { label: "Patterns", href: "/patterns" },
      { label: "Free resources", href: "/free-resources" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "About Mimsy", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Payment help", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
];

/** `above` is the background colour of the section right before the footer. */
export function Footer({ above = "#FFFFFF" }: { above?: string }) {
  return (
    <>
      <Scallop top={above} bottom="#3A241D" />
      <footer className="relative overflow-hidden bg-[#3A241D]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="absolute right-[-220px] top-[-60px] w-[680px] opacity-[.16] pointer-events-none" />
        <div className="m-wrap relative pt-[52px] flex flex-col gap-10">
          <div className="flex flex-wrap justify-between gap-10">
            <div className="flex flex-col gap-5 max-w-[360px]">
              <p className="m-h3 !text-white">Make something this week.</p>
              <p className="m-0 text-base leading-[1.55] text-[#EADCD2]">
                Crochet patterns, video lessons and live 1-on-1 help from Mimsy.
              </p>
              <div>
                <Link href="/signup" className="m-btn m-btn-peach">
                  Start learning free
                </Link>
              </div>
            </div>
            {COLUMNS.map((col) => (
              <div key={col.title} className="flex flex-col gap-1 min-w-[120px]">
                <p className="m-0 mb-1.5 text-[15px] font-semibold text-[#F8CDB5]">{col.title}</p>
                {col.links.map((l) => (
                  <Link key={l.label} href={l.href} className="text-base leading-[1.55] text-white no-underline py-1.5 hover:text-[#F8CDB5]">
                    {l.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-5 border-t-2 border-dashed border-[rgba(248,205,181,.35)] pt-5">
            <p className="m-0 text-sm text-[#EADCD2]">© 2026 Mimsy</p>
            <p className="m-0 text-sm text-[#EADCD2]">Prices in PKR and USD</p>
          </div>
          <div className="overflow-hidden" style={{ height: "clamp(60px,14vw,200px)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/design/wordmark-peach.svg" alt="Mimsy" className="block w-full h-auto" />
          </div>
        </div>
      </footer>
    </>
  );
}
