import Link from "next/link";
import type { PatternItem } from "@/data/patterns";
import { PatternCard } from "./PatternCard";

/** "More to make" row under a pattern. */
export function MoreToMake({ patterns }: { patterns: PatternItem[] }) {
  if (patterns.length === 0) return null;
  return (
    <section className="m-wrap py-[clamp(56px,7vw,100px)] flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="m-h2">More to make</h2>
        <Link href="/patterns" className="m-link text-[17px]">See every pattern</Link>
      </div>
      <div className="grid gap-6 m-car" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,290px),1fr))" }}>
        {patterns.map((p, i) => (<PatternCard key={p.slug} pattern={p} index={i} />))}
      </div>
    </section>
  );
}
