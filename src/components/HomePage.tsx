"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  ChevronRight,
  Download,
  FileText,
  LayoutGrid,
  MessageSquare,
  Mic,
  Play,
  Upload,
  Video,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Scallop } from "@/components/Scallop";
import {
  fetchPublicCoursesApi,
  fetchPublicPatternsApi,
  fetchPublicResourcesApi,
  getStarterPdfDetailHref,
  type PublicCourseRecord,
  type PublicPatternRecord,
  type PublicResourcesResponse,
} from "@/lib/api";

const STITCHES = [
  { name: "Chain", us: "ch", uk: "ch", text: "The foundation of almost everything. An oval on the chart means one chain.", path: "M60 100A40 18 0 1 0 140 100A40 18 0 1 0 60 100" },
  { name: "Single crochet", us: "sc", uk: "dc", text: "Short and dense. Good for toys and baskets that have to hold their shape.", path: "M65 65L135 135M135 65L65 135" },
  { name: "Double crochet", us: "dc", uk: "tr", text: "Tall and quick, with one bar across the stem for the single yarn over.", path: "M100 165V35M65 35H135M78 112L122 88" },
  { name: "Treble crochet", us: "tr", uk: "dtr", text: "Two bars, two yarn overs. It makes an open fabric with lots of drape.", path: "M100 175V25M65 25H135M78 98L122 74M78 126L122 102" },
  { name: "Shell", us: "5 dc in one", uk: "5 tr in one", text: "Five tall stitches fanned out of a single stitch. Doily edges use it.", path: "M100 170L30 70M100 170L62 42M100 170V30M100 170L138 42M100 170L170 70M18 82L42 58M46 48L78 36M84 30H116M122 36L154 48M158 58L182 82" },
  { name: "Picot", us: "ch 3, sl st", uk: "ch 3, ss", text: "A tiny loop of chains that finishes an edge with a point.", path: "M70 130A16 26 -30 1 0 86 80A16 26 -30 1 0 70 130M84 66A16 26 0 1 0 116 66A16 26 0 1 0 84 66M130 130A16 26 30 1 0 114 80A16 26 30 1 0 130 130" },
];

const MARQUEE = [
  { label: "Chain", d: "M2 12A10 5 0 1 0 22 12A10 5 0 1 0 2 12" },
  { label: "Single crochet", d: "M5 5L19 19M19 5L5 19" },
  { label: "Half double", d: "M12 21V4M6 4H18" },
  { label: "Double crochet", d: "M12 21V3M6 3H18M8 14L16 10" },
  { label: "Shell", d: "M12 21L3 7M12 21V4M12 21L21 7M1 9L5 5M9 4H15M19 5L23 9" },
  { label: "Picot", d: "M5 16A3 5 0 1 0 11 16A3 5 0 1 0 5 16M13 16A3 5 0 1 0 19 16A3 5 0 1 0 13 16M9 8A3 5 0 1 0 15 8A3 5 0 1 0 9 8" },
];

const LESSON_FALLBACK = ["/design/hands.jpg", "/design/shell.jpg", "/design/doily.jpg"];

function patternPrice(p: PublicPatternRecord, tier: "beginner" | "advanced") {
  if (p.isFree) return "Free";
  const t = tier === "beginner" ? p.beginnerTier : p.advancedTier;
  const pkr = t?.pricePKR || p.pricePkr;
  const usd = t?.priceUSD || p.priceUsd;
  if (pkr) return `Rs ${Number(pkr).toLocaleString()}`;
  if (usd) return `$${usd}`;
  return "";
}

function Dots({ filled, label }: { filled: number; label: string }) {
  return (
    <span role="img" aria-label={label} className="inline-flex gap-1">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className="w-2.5 h-2.5 rounded-full border border-[#B54E30]" style={{ background: i < filled ? "#B54E30" : "transparent" }} />
      ))}
    </span>
  );
}

function TierCard({ title, blurb, image, bg, dots, items, tier }: {
  title: string; blurb: string; image: string; bg: string; dots: number; items: PublicPatternRecord[]; tier: "beginner" | "advanced";
}) {
  return (
    <div className="flex-[1_1_420px] min-w-0 rounded-[10px] overflow-hidden" style={{ background: bg }}>
      <img src={image} alt={title} className="block w-full h-[270px] object-cover" style={{ objectPosition: "center 48%" }} />
      <div className="relative -mt-16 mx-7 mb-7 bg-white rounded-lg px-[30px] pt-[30px] pb-3.5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="m-h3">{title}</h3>
          <Dots filled={dots} label={`Difficulty ${dots} of 5`} />
        </div>
        <p className="mt-2 mb-3.5 text-base leading-[1.55] text-[#6E5B53]">{blurb}</p>
        {items.length === 0 ? (
          <Link href="/patterns" className="flex justify-between items-center gap-3 min-h-[58px] border-t-2 border-dashed border-[#EADCD2] no-underline">
            <span className="text-[17px] font-semibold text-[#261A17]">New patterns are on the way</span>
            <ChevronRight className="w-5 h-5 text-[#B54E30]" aria-hidden="true" />
          </Link>
        ) : (
          items.map((p) => (
            <Link key={p.id} href={`/patterns/${encodeURIComponent(p.slug)}`} className="flex justify-between items-center gap-3 min-h-[58px] border-t-2 border-dashed border-[#EADCD2] no-underline group">
              <span className="text-[17px] font-semibold text-[#261A17] group-hover:text-[#B54E30]">{p.title}</span>
              <span className="flex items-center gap-3 whitespace-nowrap">
                <span className={`text-[15px] font-semibold ${p.isFree ? "text-[#4E6248]" : "text-[#261A17]"}`}>{patternPrice(p, tier)}</span>
                <ChevronRight className="w-5 h-5 text-[#B54E30]" aria-hidden="true" />
              </span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

export default function HomePage() {
  const [patterns, setPatterns] = useState<PublicPatternRecord[]>([]);
  const [courses, setCourses] = useState<PublicCourseRecord[]>([]);
  const [resources, setResources] = useState<PublicResourcesResponse>({ starterPdfs: [], stitchVideos: [], conversionChart: [], lmsTutorialVideo: null });
  const [split, setSplit] = useState(52);
  const [stitch, setStitch] = useState(2);

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublicPatternsApi(), fetchPublicCoursesApi(), fetchPublicResourcesApi()]).then(([p, c, r]) => {
      if (!active) return;
      setPatterns(p);
      setCourses(c);
      setResources(r);
    });
    return () => {
      active = false;
    };
  }, []);

  const beginner = patterns.filter((p) => p.isFree || p.beginnerTier).slice(0, 3);
  const advanced = patterns.filter((p) => !p.isFree && p.advancedTier).slice(0, 3);
  const lessons = resources.stitchVideos.slice(0, 3);
  const freePdf = resources.starterPdfs[0];
  const [featured, ...moreCourses] = courses;
  const s = STITCHES[stitch];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#261A17]">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#F8CDB5]">
          <img src="/design/doily-dark.svg" alt="" aria-hidden="true" className="absolute max-w-none pointer-events-none w-[900px] left-[-420px] bottom-[-520px] opacity-10" />
          <svg aria-hidden="true" viewBox="0 0 1000 190" preserveAspectRatio="none" className="absolute pointer-events-none left-0 bottom-6 w-[62%] h-[170px]">
            <path d="M-10 120C140 20 260 170 400 110S620 20 720 90C800 146 720 190 680 130S800 20 1000 60" fill="none" stroke="#B54E30" strokeWidth="7" strokeLinecap="round" />
            <path d="M-10 120C140 20 260 170 400 110S620 20 720 90C800 146 720 190 680 130S800 20 1000 60" fill="none" stroke="#F0B79C" strokeWidth="2" strokeDasharray="9 11" strokeLinecap="round" />
          </svg>
          <div className="m-wrap relative flex flex-wrap items-center gap-x-10 gap-y-14 pt-[60px] pb-[84px]">
            <div className="m-reveal flex flex-col gap-7 flex-[1_1_440px] min-w-0">
              <h1 className="m-h1" style={{ fontSize: "clamp(46px,6.3vw,92px)", lineHeight: 1.02 }}>Learn crochet at your own pace</h1>
              <p className="m-lead max-w-[480px]">Written patterns, video lessons and live 1-on-1 help from Mimsy, for your first chain or your fifth cardigan.</p>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/signup" className="m-btn m-btn-clay m-btn-lg">Start learning free</Link>
                <Link href="/patterns" className="m-btn m-btn-outline m-btn-lg">Explore patterns</Link>
              </div>
            </div>
            <div className="flex-[1.05_1_440px] min-w-0 relative">
              <div className="relative mx-auto aspect-square" style={{ width: "min(100%,640px)" }}>
                <div className="absolute rounded-full border-[3px] border-dashed border-[#B54E30] opacity-75 m-spin" style={{ inset: "-3%" }} />
                <div className="absolute rounded-full overflow-hidden bg-[#3A241D]" style={{ inset: "2%" }}>
                  <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="absolute max-w-none pointer-events-none w-[96%] left-[2%] top-[2%]" />
                  <div className="absolute inset-0 bg-[#F8CDB5]" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
                    <img src="/design/doily.jpg" alt="A finished crochet doily" className="absolute max-w-none object-cover w-[107%] left-[-3.35%] top-[-1.7%]" />
                  </div>
                  <div className="absolute top-0 bottom-0 w-[3px] -ml-px bg-white" style={{ left: `${split}%` }} />
                  <div className="absolute top-1/2 w-[60px] h-[60px] -mt-[30px] -ml-[30px] rounded-full bg-white flex items-center justify-center text-[#B54E30]" style={{ left: `${split}%` }}>
                    <ChevronRight className="w-5 h-5 rotate-180 -mr-1" aria-hidden="true" />
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <input
                    className="m-rng absolute inset-0 w-full h-full m-0 opacity-0 cursor-ew-resize"
                    type="range" min={0} max={100} value={split}
                    aria-label="Compare the finished piece with its stitch chart"
                    onChange={(e) => setSplit(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="absolute left-[-2%] bottom-[3%] bg-white rounded-lg p-3 flex gap-3.5 items-center max-w-[270px] shadow-[0_16px_34px_rgba(58,36,29,.2)]">
                <img src="/design/doily.jpg" alt="" className="block w-16 h-16 object-cover rounded flex-none" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-[15px] font-semibold">Drag to read it</span>
                  <span className="text-sm text-[#6E5B53]">Yarn on one side, its stitch chart on the other</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stitch marquee */}
        <div className="bg-[#B54E30] overflow-hidden py-[18px]">
          <div className="m-marq flex w-max">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex" aria-hidden={copy === 1 ? true : undefined}>
                {[...MARQUEE, ...MARQUEE].map((m, i) => (
                  <span key={i} className="flex items-center gap-3.5 px-[34px] text-white m-serif text-[22px] whitespace-nowrap">
                    <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#F8CDB5" strokeWidth="1.6" strokeLinecap="round"><path d={m.d} /></svg>
                    {m.label}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Free start */}
        <section className="bg-[#FBF4EE]">
          <div className="m-wrap py-[72px]">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-11">
              <div className="flex flex-col gap-3 max-w-[620px]">
                <h2 className="m-h2">Begin without paying anything</h2>
                <p className="m-lead text-[#6E5B53]">Free lessons, a starter pattern and a hook chart. That is enough for a first finished piece.</p>
              </div>
              <Link href="/signup" className="m-btn m-btn-cocoa">Create a free account</Link>
            </div>
            <div className="flex flex-wrap gap-5">
              {[0, 1, 2].map((i) => {
                const v = lessons[i];
                const big = i === 0;
                const card = (
                  <Link href="/tutorials" className="m-lift relative block h-full rounded-lg overflow-hidden no-underline" style={{ minHeight: big ? 540 : 260 }}>
                    <img src={LESSON_FALLBACK[i]} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    <div className={`absolute left-4 right-4 bottom-4 bg-white rounded-md flex items-center gap-4 ${big ? "px-6 py-[22px]" : "px-4 py-3.5"}`}>
                      <div className={`flex items-center justify-center rounded-full bg-[#F8CDB5] flex-none text-[#B54E30] ${big ? "w-[60px] h-[60px]" : "w-11 h-11"}`}>
                        <Play className={big ? "w-6 h-6" : "w-[18px] h-[18px]"} aria-hidden="true" />
                      </div>
                      <span className="flex flex-col gap-[3px] min-w-0">
                        <span className={big ? "m-serif text-2xl leading-[1.3]" : "text-[17px] font-semibold"}>{v ? v.title : ["Your first stitches", "Basic stitch lessons", "Reading a pattern"][i]}</span>
                        <span className="text-sm text-[#6E5B53]">{v ? `${v.skillLevel}${v.durationLabel ? `, ${v.durationLabel}` : ""}` : "Free video lesson"}</span>
                      </span>
                    </div>
                  </Link>
                );
                return big ? (
                  <div key={i} className="flex-[1.6_1_460px] min-w-0">{card}</div>
                ) : i === 1 ? (
                  <div key={i} className="flex flex-col gap-5 flex-[1_1_280px] min-w-0">
                    {card}
                    {(() => {
                      const v2 = lessons[2];
                      return (
                        <Link href="/tutorials" className="m-lift relative block h-full min-h-[260px] rounded-lg overflow-hidden no-underline">
                          <img src={LESSON_FALLBACK[2]} alt="" className="absolute inset-0 w-full h-full object-cover" />
                          <div className="absolute left-4 right-4 bottom-4 bg-white rounded-md flex items-center gap-4 px-4 py-3.5">
                            <div className="flex items-center justify-center w-11 h-11 rounded-full bg-[#F8CDB5] flex-none text-[#B54E30]"><Play className="w-[18px] h-[18px]" aria-hidden="true" /></div>
                            <span className="flex flex-col gap-[3px] min-w-0">
                              <span className="text-[17px] font-semibold">{v2 ? v2.title : "Reading a pattern"}</span>
                              <span className="text-sm text-[#6E5B53]">{v2 ? `${v2.skillLevel}${v2.durationLabel ? `, ${v2.durationLabel}` : ""}` : "Free video lesson"}</span>
                            </span>
                          </div>
                        </Link>
                      );
                    })()}
                  </div>
                ) : null;
              })}
              <div className="flex-[1_1_290px] min-w-0 relative bg-[#B54E30] rounded-lg overflow-hidden flex flex-col min-h-[540px]">
                <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[520px] right-[-250px] top-[-210px] opacity-50" />
                <img src={freePdf?.coverImage || freePdf?.thumbnailUrl || "/design/coasters.jpg"} alt={freePdf?.title || "Free starter pattern"} className="relative block object-cover mx-7 mt-7 h-[250px] rounded-md border-[6px] border-white box-border" style={{ width: "calc(100% - 56px)" }} />
                <div className="relative flex flex-col gap-3 px-7 pt-6 pb-7 flex-1">
                  <h3 className="m-h3 !text-white">{freePdf?.title || "Free starter patterns"}</h3>
                  <p className="m-0 text-base leading-[1.55] text-white">{freePdf?.subtitle || "Printable PDFs with a stitch count on every row."}</p>
                  <div className="mt-auto">
                    <Link href={freePdf ? getStarterPdfDetailHref(freePdf) : "/free-resources"} className="m-btn m-btn-peach w-full">
                      <Download className="w-[18px] h-[18px]" aria-hidden="true" />
                      Download free
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Scallop top="#FBF4EE" bottom="#3A241D" />

        {/* Stitch reader */}
        <section className="relative overflow-hidden bg-[#3A241D]">
          <div className="m-wrap pt-[60px] pb-[76px]">
            <div className="flex flex-wrap items-center gap-x-16 gap-y-12">
              <div className="flex flex-col gap-[22px] flex-[1_1_340px] min-w-0">
                <h2 className="m-h2 !text-white">Read crochet like a map</h2>
                <p className="m-lead text-[#EADCD2]">Charts look like a secret language for about ten minutes. Pick a stitch to see its symbol.</p>
                <div className="flex flex-col gap-2">
                  {STITCHES.map((st, i) => (
                    <button
                      key={st.name}
                      type="button"
                      onClick={() => setStitch(i)}
                      aria-pressed={i === stitch}
                      className="flex items-center w-full min-h-[58px] px-5 rounded-md border border-[rgba(248,205,181,.35)] text-[17px] font-semibold text-left transition-colors"
                      style={{ background: i === stitch ? "#F8CDB5" : "transparent", color: i === stitch ? "#261A17" : "#fff" }}
                    >
                      {st.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-[1.5_1_440px] min-w-0 flex flex-wrap bg-[#FBF4EE] rounded-[10px] overflow-hidden">
                <div className="flex-[1_1_260px] relative bg-[#F8CDB5] min-h-[440px] flex items-center justify-center overflow-hidden">
                  <img src="/design/doily-dark.svg" alt="" aria-hidden="true" className="absolute max-w-none pointer-events-none w-[760px] left-[-170px] top-[-160px] opacity-[.13]" />
                  <svg role="img" aria-label={`${s.name} chart symbol`} viewBox="0 0 200 200" className="relative w-[74%] max-w-[300px]">
                    <path key={s.name} d={s.path} fill="none" stroke="#B54E30" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" className="m-reveal" />
                  </svg>
                </div>
                <div className="flex flex-col gap-[18px] flex-[1_1_260px] min-w-0 p-9 justify-center">
                  <h3 className="m-h3">{s.name}</h3>
                  <p className="m-lead text-[#6E5B53]">{s.text}</p>
                  <div className="flex gap-3">
                    {[["US terms", s.us], ["UK terms", s.uk]].map(([k, v]) => (
                      <div key={k} className="flex flex-col gap-0.5 flex-1 bg-white rounded-md p-3.5">
                        <span className="text-sm text-[#6E5B53]">{k}</span>
                        <span className="text-[17px] font-semibold">{v}</span>
                      </div>
                    ))}
                  </div>
                  <Link href="/tutorials" className="m-btn m-btn-clay"><Play className="w-4 h-4" aria-hidden="true" />Watch it slowly</Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Scallop top="#3A241D" bottom="#FFFFFF" />

        {/* Tiers */}
        <section>
          <div className="m-wrap pt-[60px] pb-[76px]">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
              <div className="flex flex-col gap-3 max-w-[640px]">
                <h2 className="m-h2">Two tiers, one honest label</h2>
                <p className="m-lead text-[#6E5B53]">Beginner-friendly patterns spell out every round. Advanced ones give you the chart and get out of the way.</p>
              </div>
              <Link href="/patterns" className="m-btn m-btn-outline">Browse all patterns</Link>
            </div>
            <div className="flex flex-wrap gap-6">
              <TierCard title="Beginner-friendly" blurb="A photo for every new stitch, and a slower video." image="/design/coasters.jpg" bg="#FBF4EE" dots={2} items={beginner} tier="beginner" />
              <TierCard title="Advanced" blurb="Standard abbreviations, full charts and extra sizes." image="/design/shawl.jpg" bg="#F8CDB5" dots={4} items={advanced} tier="advanced" />
            </div>
          </div>
        </section>

        {/* Courses */}
        <section className="relative bg-[#FBF4EE] overflow-hidden">
          <img src="/design/doily-clay.svg" alt="" aria-hidden="true" className="absolute max-w-none pointer-events-none w-[900px] right-[-460px] top-[-200px] opacity-[.28]" />
          <div className="m-wrap relative py-[72px]">
            <h2 className="m-h2 max-w-[720px] mb-10">A course feels like sitting beside her</h2>
            {featured ? (
              <div className="flex flex-wrap bg-white rounded-[10px] overflow-hidden shadow-[0_24px_60px_rgba(58,36,29,.12)]">
                <div className="relative flex-[1.7_1_460px] min-w-0 min-h-[480px]">
                  <img src={featured.thumbnailUrl || "/design/cardigan.jpg"} alt={featured.title} className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: "center 42%" }} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex items-center justify-center w-[92px] h-[92px] rounded-full bg-white text-[#B54E30]"><Play className="w-9 h-9" aria-hidden="true" /></div>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 flex-[1_1_320px] min-w-0 px-[30px] py-[34px]">
                  <span className="m-tag bg-[#F8CDB5] self-start">{featured.level}, {featured.totalLectures} lessons</span>
                  <h3 className="m-h3 mt-2 mb-2.5">{featured.title}</h3>
                  <p className="m-0 text-base leading-[1.55] text-[#6E5B53] line-clamp-6">{featured.description}</p>
                  <div className="flex flex-wrap items-center justify-between gap-3 mt-auto pt-[18px]">
                    <span className="m-serif text-2xl">{featured.isFree ? "Free" : `Rs ${Number(featured.pricePKR).toLocaleString()} / $${featured.priceUSD}`}</span>
                    <Link href="/courses" className="m-btn m-btn-clay">View course</Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-[10px] p-10 text-center shadow-[0_24px_60px_rgba(58,36,29,.12)]">
                <p className="m-lead text-[#6E5B53]">Video courses are being filmed in the studio. They will appear here as soon as Mimsy publishes them.</p>
              </div>
            )}
            {moreCourses.length > 0 && (
              <div className="mt-6 grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,290px),1fr))" }}>
                {moreCourses.slice(0, 3).map((c, i) => (
                  <Link key={c.id} href="/courses" className="m-lift flex bg-white rounded-lg overflow-hidden no-underline border border-[#EADCD2]">
                    <img src={c.thumbnailUrl || ["/design/tote.jpg", "/design/rabbit.jpg", "/design/shell.jpg"][i]} alt="" className="block object-cover w-[118px] min-h-[132px] flex-none" />
                    <div className="flex flex-col gap-1 p-[18px] justify-center">
                      <span className="text-[17px] font-semibold text-[#261A17]">{c.title}</span>
                      <span className="text-sm text-[#6E5B53]">{c.level}, {c.totalLectures} lessons</span>
                      <span className="text-[15px] font-semibold text-[#B54E30]">{c.isFree ? "Free" : `Rs ${Number(c.pricePKR).toLocaleString()}`}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        <Scallop top="#FBF4EE" bottom="#3A241D" />

        {/* Live 1-on-1 */}
        <section className="relative overflow-hidden bg-[#3A241D]">
          <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[1000px] left-[-520px] top-[-160px] opacity-[.12]" />
          <div className="m-wrap relative pt-16 pb-20 flex flex-wrap items-center gap-x-16 gap-y-14">
            <div className="flex flex-col gap-6 flex-[1_1_360px] min-w-0">
              <h2 className="m-h2 !text-white" style={{ fontSize: "clamp(36px,4.2vw,60px)" }}>Hold your hands up to the camera</h2>
              <p className="m-lead text-[#EADCD2]">A private 1-on-1 on Google Meet or Zoom. Mimsy sees the mistake, marks the row on a shared chart and sends the notes after.</p>
              <div className="flex flex-wrap gap-2">
                <span className="m-tag bg-white">Google Meet or Zoom</span>
                <span className="m-tag bg-white">Your timezone</span>
                <span className="m-tag bg-white">Notes as PDF</span>
              </div>
              <div>
                <Link href="/dashboard/live-class" className="m-btn m-btn-peach m-btn-lg">Book a session</Link>
              </div>
            </div>
            <div className="flex-[1.4_1_480px] min-w-0">
              <div className="relative rounded-xl bg-[#1F1310] p-3.5 shadow-[0_30px_60px_rgba(0,0,0,.35)]">
                <div className="flex items-center justify-between gap-2.5 px-1.5 pt-0.5 pb-3">
                  <span className="text-[15px] font-semibold text-white">Live session with Mimsy</span>
                  <span className="m-tag bg-[#F8CDB5]">Live</span>
                </div>
                <div className="grid gap-3" style={{ gridTemplateColumns: "1.35fr 1fr" }}>
                  <div className="relative">
                    <img src="/design/hands.jpg" alt="Mimsy showing a stitch" className="block w-full h-full min-h-[330px] object-cover rounded-md" />
                    <span className="m-tag bg-white absolute left-3 bottom-3">Mimsy</span>
                    <div className="absolute right-3 top-3 w-[28%] border-[3px] border-white rounded-md overflow-hidden">
                      <img src="/design/cardigan.jpg" alt="You" className="block w-full aspect-square object-cover" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2.5 bg-[#FBF4EE] rounded-md p-3.5 min-w-0">
                    <span className="text-[13px] font-semibold">Shared chart</span>
                    <div className="relative overflow-hidden rounded bg-white h-[210px]">
                      <div className="absolute left-0 right-0 top-[40%] h-[10%] bg-[#F8CDB5]" />
                      <img src="/design/chart-dark.svg" alt="Stitch chart" className="relative block max-w-none w-[210%] h-[210px]" />
                    </div>
                    <p className="m-0 text-sm">Row 6: chain 3, double crochet across.</p>
                    <span className="m-btn m-btn-clay m-btn-sm w-full">Row done</span>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-3 pt-3.5 text-white" aria-hidden="true">
                  {[Mic, Video, MessageSquare].map((Icon, i) => (
                    <div key={i} className="w-[46px] h-[46px] rounded-full bg-white/[.14] flex items-center justify-center"><Icon className="w-5 h-5" /></div>
                  ))}
                  <div className="w-[74px] h-[46px] rounded-[23px] bg-[#A22A2A] flex items-center justify-center"><X className="w-5 h-5" /></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Scallop top="#3A241D" bottom="#F8CDB5" />

        {/* Portal */}
        <section className="relative overflow-hidden bg-[#F8CDB5]">
          <div className="m-wrap pt-[60px] pb-[70px] flex flex-wrap items-center gap-x-[72px] gap-y-14">
            <div className="flex-[1.3_1_480px] min-w-0">
              <div className="relative pb-10">
                <div className="rounded-[14px] bg-[#3A241D] p-3.5 shadow-[0_30px_60px_rgba(58,36,29,.25)]">
                  <div className="bg-white rounded-md overflow-hidden flex">
                    <div className="flex flex-col gap-3.5 basis-[22%] flex-none bg-[#FBF4EE] px-3 py-[18px]">
                      <img src="/design/logo.png" alt="Mimsy" className="block w-full h-auto object-contain" />
                      {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="h-9 rounded flex items-center pl-2.5 gap-2" style={{ background: i === 2 ? "#F8CDB5" : "transparent" }}>
                          <LayoutGrid className="w-[17px] h-[17px]" aria-hidden="true" />
                          <div className="h-[7px] w-[55%] rounded" style={{ background: i === 2 ? "#B54E30" : "#DDC9BD" }} />
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-col gap-3.5 flex-1 min-w-0 p-[22px]">
                      <div className="flex items-center justify-between gap-2.5">
                        <span className="text-[17px] font-semibold">Your pattern</span>
                        <span className="m-tag bg-[#F8CDB5]">Row 6 of 10</span>
                      </div>
                      <div className="relative bg-[#FBF4EE] rounded overflow-hidden">
                        <div className="absolute left-0 right-0 top-[40%] h-[10%] bg-[#F8CDB5]" />
                        <img src="/design/chart-dark.svg" alt="Stitch tracker" className="relative block w-full h-auto" />
                      </div>
                      <div className="h-2 rounded bg-[#EADCD2]"><div className="w-[60%] h-2 rounded bg-[#B54E30]" /></div>
                      <div className="flex items-center gap-2.5">
                        <span className="m-btn m-btn-outline m-btn-sm flex-1">Previous</span>
                        <span className="m-btn m-btn-clay m-btn-sm flex-1">Row done</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="absolute left-[-14px] bottom-0 bg-white rounded-lg px-[18px] py-3.5 shadow-[0_14px_30px_rgba(58,36,29,.2)] flex gap-3 items-center">
                  <FileText className="w-[26px] h-[26px] text-[#B54E30]" aria-hidden="true" />
                  <div className="flex flex-col">
                    <span className="text-[15px] font-semibold">Pattern unlocked</span>
                    <span className="text-sm text-[#4E6248]">Receipt approved</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-[22px] flex-[1_1_340px] min-w-0">
              <h2 className="m-h2">Put it down. Your row is saved.</h2>
              <p className="m-lead">Your student portal keeps every pattern, video and note together, and remembers the exact row you stopped on.</p>
              {[
                [LayoutGrid, "A stitch tracker for every pattern"],
                [MessageSquare, "Ask Mimsy under any lesson"],
                [Bookmark, "Bookmarks, notes and size charts"],
                [Download, "PDFs to print whenever you like"],
              ].map(([Icon, label]) => {
                const I = Icon as typeof LayoutGrid;
                return (
                  <div key={label as string} className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center flex-none text-[#B54E30]"><I className="w-5 h-5" aria-hidden="true" /></div>
                    <span className="text-[17px] font-semibold">{label as string}</span>
                  </div>
                );
              })}
              <div><Link href="/dashboard" className="m-btn m-btn-cocoa">See the portal</Link></div>
            </div>
          </div>
        </section>

        <Scallop top="#F8CDB5" bottom="#FFFFFF" />

        {/* About */}
        <section className="relative overflow-hidden">
          <div className="m-wrap pt-16 pb-[76px] flex flex-wrap items-center gap-x-20 gap-y-16">
            <div className="flex-[1.15_1_460px] min-w-0 relative" style={{ aspectRatio: "1.36" }}>
              <img src="/design/studio.jpg" alt="The studio" className="absolute left-0 top-0 w-[74%] h-[66%] object-cover rounded-lg" />
              <img src="/design/cardigan.jpg" alt="A striped cardigan" className="absolute right-0 top-[26%] w-[40%] h-[56%] object-cover rounded-lg border-8 border-white box-border" />
              <img src="/design/shell.jpg" alt="Shell stitch fabric" className="absolute left-[10%] bottom-0 w-[44%] h-[38%] object-cover rounded-lg border-8 border-white box-border" />
              <img src="/design/badge.png" alt="Mimsy badge" className="m-spin absolute right-[2%] top-[-2%] w-[27%] h-auto bg-[#FBF4EE] rounded-full" style={{ animationDuration: "60s" }} />
            </div>
            <div className="flex flex-col gap-[22px] flex-[1_1_360px] min-w-0">
              <h2 className="m-h2">From one kitchen table to a studio</h2>
              <p className="m-lead text-[#6E5B53]">Mimsy started with handmade orders. Customers kept asking how the pieces were made, so she began to teach.</p>
              <p className="m-0 text-base leading-[1.55] text-[#6E5B53]">Every pattern here was first made, worn and remade in her studio before it reached you.</p>
              <div><Link href="/about" className="m-btn m-btn-outline">Read her story</Link></div>
            </div>
          </div>
        </section>

        {/* Steps */}
        <section className="relative overflow-hidden">
          <img src="/design/shell.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="m-wrap relative py-[72px]">
            <div className="bg-[#FBF4EE] rounded-xl py-12 outline-2 outline-dashed outline-[#B54E30]" style={{ paddingLeft: "clamp(22px,4vw,52px)", paddingRight: "clamp(22px,4vw,52px)", outlineOffset: -14 }}>
              <div className="flex flex-wrap items-end justify-between gap-5 mb-[30px]">
                <h2 className="m-h2">Buying takes three small steps</h2>
                <Link href="/signup" className="m-btn m-btn-clay">Start learning free</Link>
              </div>
              <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))" }}>
                {[
                  [LayoutGrid, "Choose a tier", "Beginner or Advanced. Free items download straight away."],
                  [MessageSquare, "Send the payment", "JazzCash, EasyPaisa or bank transfer, in rupees or dollars."],
                  [Upload, "Upload the receipt", "Once it is approved, the item appears in your library."],
                ].map(([Icon, title, text], i) => {
                  const I = Icon as typeof LayoutGrid;
                  return (
                    <div key={i} className="m-lift relative bg-white rounded-lg px-7 pt-[34px] pb-[30px] outline-2 outline-dashed outline-[#EBC3AD]" style={{ outlineOffset: -12 }}>
                      <div className="flex items-center gap-4 mb-[18px]">
                        <div className="w-[58px] h-[58px] rounded-full bg-[#F8CDB5] flex items-center justify-center text-[#B54E30]"><I className="w-[26px] h-[26px]" aria-hidden="true" /></div>
                        <span className="m-h3 !text-[#B54E30]">{i + 1}</span>
                      </div>
                      <h3 className="m-serif text-2xl leading-[1.3] m-0">{title as string}</h3>
                      <p className="mt-2 mb-0 text-base leading-[1.55] text-[#6E5B53]">{text as string}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer above="#3A241D" />
    </div>
  );
}
