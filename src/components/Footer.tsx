import Link from "next/link";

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

export function Footer() {
  return (
    <footer className="bg-[#B5132F] overflow-hidden">
      <div className="px-[clamp(16px,3.4vw,48px)] pt-[clamp(52px,5.3vw,76px)] flex flex-col gap-[clamp(36px,4.4vw,64px)]">
        <div className="flex flex-wrap justify-between gap-11">
          <div className="flex flex-col items-start gap-[22px] max-w-[800px]">
            <p className="m-h2 !text-[#F8CDB5]">Go on. One more row.</p>
            <Link href="/signup" className="m-btn m-btn-butter !min-h-[54px] !px-7">Start learning free</Link>
          </div>
          <div className="grid grid-cols-2 sm:flex gap-x-[clamp(32px,5vw,76px)] gap-y-8">
            {COLUMNS.map((col) => (
              <div key={col.title} className="flex flex-col gap-1">
                <p className="m-0 mb-1 text-[16px] font-bold text-[#FFE48A]">{col.title}</p>
                {col.links.map((l) => (
                  <Link key={l.label} href={l.href} className="py-1.5 text-[17px] leading-[1.4] font-medium text-white no-underline hover:underline underline-offset-4">
                    {l.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="overflow-hidden" style={{ height: "18vw" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/design/wordmark-peach.svg" alt="Mimsy" className="block w-full h-auto" />
        </div>
      </div>
    </footer>
  );
}
