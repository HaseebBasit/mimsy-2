"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Download, Play } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HeroStickers } from "@/components/HeroStickers";
import {
  fetchLiveAvailability,
  fetchPublicCoursesApi,
  fetchPublicPatternsApi,
  fetchPublicResourcesApi,
  getStarterPdfDetailHref,
  type PublicCourseRecord,
  type PublicPatternRecord,
  type PublicResourcesResponse,
} from "@/lib/api";
import { resolvePatternCoverUrl } from "@/lib/patternMedia";

const STITCHES = ["chain", "slip stitch", "magic ring", "double crochet", "shell", "picot", "frog it", "weave the ends"];
const STITCH_COLORS = ["#F8CDB5", "#FFE48A", "#BCDDF5"];
const FLOWER_COLORS = ["#B5132F", "#F8CDB5", "#FFE48A"];
const LABEL_BG = ["#FFE48A", "#BCDDF5", "#F8CDB5", "#FFE48A", "#BCDDF5"];

const MOODS = [
  { name: "Bed rot", match: /doily|coaster/i, title: "Doilies and coasters", note: "Eight rounds, zero thoughts.", img: "doily", w: 500, left: 60, bg: "#FFE48A", fg: "#240A12" },
  { name: "Main character", match: /cardigan|sweater/i, title: "Cardigans", note: "Three weekends, worth it.", img: "cardigan", w: 440, left: 90, bg: "#B5132F", fg: "#FFFFFF" },
  { name: "Thrift run", match: /tote|bag/i, title: "Totes and bags", note: "One weekend, fits a lot.", img: "tote", w: 250, left: 180, bg: "#BCDDF5", fg: "#240A12" },
  { name: "Bestie gift", match: /rabbit|bunny|amigurumi|toy/i, title: "Amigurumi", note: "They will cry. In a good way.", img: "rabbit", w: 470, left: 76, bg: "#F8CDB5", fg: "#240A12" },
];

const COURSE_CARDS = [
  { match: /cardigan|sweater|wearable/i, img: "cardigan", bg: "#F8CDB5", tilt: -5, h: 330 },
  { match: /amigurumi|rabbit|toy/i, img: "rabbit", bg: "#FFE48A", tilt: 4, h: 310 },
  { match: /bag|tote/i, img: "tote", bg: "#BCDDF5", tilt: -3, h: 340 },
];

const CHAT = [
  { me: true, text: "help. my sleeve is giving oven mitt" },
  { me: false, text: "send pic" },
  { me: true, img: true },
  { me: false, text: "cute yarn! you skipped a decrease on row 6. frog two rows, then dc2tog each side" },
  { me: true, text: "ok that was literally it" },
];

function patternPrice(p: PublicPatternRecord, tier: "beginner" | "advanced") {
  if (p.isFree) return "Free";
  const t = tier === "beginner" ? p.beginnerTier : p.advancedTier;
  const pkr = t?.pricePKR || p.pricePkr;
  const usd = t?.priceUSD || p.priceUsd;
  if (pkr) return `Rs ${Number(pkr).toLocaleString()}`;
  if (usd) return `$${usd}`;
  return "";
}

function Flower({ color }: { color: string }) {
  return (
    <svg aria-hidden="true" width="26" height="26" viewBox="0 0 40 40" className="flex-none">
      {[0, 60, 120, 180, 240, 300].map((r) => (<ellipse key={r} cx="20" cy="9" rx="5" ry="8" fill={color} transform={`rotate(${r} 20 20)`} />))}
    </svg>
  );
}

function LevelCard({ title, blurb, sticker, stickerClass, dark = false, items, loading, tier }: {
  title: string; blurb: string; sticker: string; stickerClass: string; dark?: boolean; items: PublicPatternRecord[]; loading: boolean; tier: "beginner" | "advanced";
}) {
  const line = dark ? "border-[rgba(248,205,181,.28)]" : "border-[rgba(36,10,18,.18)]";
  const row = `flex justify-between gap-4 py-[18px] border-t-2 ${line} text-[17px] sm:text-[19px] font-bold no-underline hover:underline underline-offset-4`;
  return (
    <div data-rise className="relative flex flex-col rounded-[40px] p-6 sm:p-10" style={{ background: dark ? "#240A12" : "#BCDDF5", color: dark ? "#F8CDB5" : "#240A12" }}>
      <img src={`/design/st-${sticker}.webp`} alt="" data-pop className={`m-sticker m-wig absolute right-4 sm:right-[26px] ${stickerClass}`} />
      <h3 className="m-serif m-0 text-[clamp(27px,3.5vw,50px)] leading-[1.04] max-w-[62%]">{title}</h3>
      <p className="mt-4 mb-8 text-[17px] sm:text-[18px] font-medium leading-[1.45] max-w-[min(62%,330px)]">{blurb}</p>
      {loading ? (
        <p className={row} role="status">Loading patterns...</p>
      ) : items.length === 0 ? (
        <Link href="/patterns" className={row}>New patterns are on the way<ChevronRight className="w-5 h-5" aria-hidden="true" /></Link>
      ) : (
        items.map((p) => (
          <Link key={p.id} href={`/patterns/${encodeURIComponent(p.slug)}`} className={row}>
            <span>{p.title}</span>
            <span className="whitespace-nowrap">{patternPrice(p, tier)}</span>
          </Link>
        ))
      )}
      <div className="mt-auto pt-7">
        <Link href="/patterns" className={`m-btn !min-h-[54px] self-start ${dark ? "m-btn-peach" : "bg-[#240A12] text-[#BCDDF5] hover:bg-[#45202B]"}`}>See them all</Link>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [patterns, setPatterns] = useState<PublicPatternRecord[]>([]);
  const [courses, setCourses] = useState<PublicCourseRecord[]>([]);
  const [resources, setResources] = useState<PublicResourcesResponse>({ starterPdfs: [], stitchVideos: [], conversionChart: [], lmsTutorialVideo: null });
  const [session, setSession] = useState<{ pkr: number; usd: number } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [mood, setMood] = useState(1);

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublicPatternsApi(), fetchPublicCoursesApi(), fetchPublicResourcesApi()]).then(([p, c, r]) => {
      if (!active) return;
      setPatterns(p);
      setCourses(c);
      setResources(r);
      setLoaded(true);
    });
    fetchLiveAvailability().then((res) => {
      if (!active || res.source !== "api") return;
      setSession({ pkr: res.availability.sessionPricePKR || 0, usd: res.availability.sessionPriceUSD });
    });
    return () => {
      active = false;
    };
  }, []);

  const beginner = patterns.filter((p) => p.isFree || p.beginnerTier).slice(0, 3);
  const advanced = patterns.filter((p) => !p.isFree && p.advancedTier).slice(0, 3);

  const videos = ["Your first stitches", "Basic stitch lessons", "Reading a pattern"].map((fallback, i) => {
    const v = resources.stitchVideos[i];
    return {
      key: `v${i}`, href: "/tutorials", video: true,
      title: v?.title || fallback,
      tag: v?.durationLabel ? `Tutorial, ${v.durationLabel}` : "Free tutorial",
      img: ["/design/hands.jpg", "/design/doily.jpg", "/design/shell.jpg"][i],
    };
  });
  const pdfs = ["Free starter patterns", "Hook and yarn chart"].map((fallback, i) => {
    const p = resources.starterPdfs[i];
    return {
      key: `p${i}`, href: p ? getStarterPdfDetailHref(p) : "/free-resources", video: false,
      title: p?.title || fallback,
      tag: p ? "Free pattern" : "Free download",
      img: resolvePatternCoverUrl(p?.coverImage || p?.thumbnailUrl, "") || ["/design/coasters.jpg", "/design/hooks.jpg"][i],
    };
  });
  const freeCards = [...videos, ...pdfs];

  const m = MOODS[mood];
  const moodPattern = patterns.find((p) => m.match.test(p.title)) ?? null;
  const moodTier = moodPattern && !moodPattern.beginnerTier && moodPattern.advancedTier ? "advanced" : "beginner";

  const display = "m-serif m-0 leading-[1.04]";
  const big = { fontSize: "clamp(38px,6.6vw,96px)", letterSpacing: "-.03em" };
  const h84 = { fontSize: "clamp(36px,5.8vw,84px)" };
  const pad = "px-[clamp(16px,3.4vw,48px)] py-[clamp(64px,7.6vw,110px)]";
  const inner = "mx-auto max-w-[1344px]";

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#240A12] overflow-x-clip">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* Hero */}
        <section className="bg-[#F8CDB5] pb-12 lg:pb-16">
          <div className="m-wrap">
            <div className="relative lg:h-[790px] pt-9 lg:pt-12 flex flex-col">
              <h1 className={`${display} text-[#B5132F] lg:-ml-1`} style={{ fontSize: "clamp(50px,8.75vw,126px)", lineHeight: 1.02, letterSpacing: "-.035em" }}>
                {["Learn", "crochet at", "your own", "pace"].map((line, i) => (
                  <span key={line} className="m-up block" style={{ "--d": `${i * 0.08}s` } as React.CSSProperties}>{line} </span>
                ))}
              </h1>
              <div className="m-up [--d:.35s] relative z-[8] lg:mt-auto mt-7 flex flex-col gap-[22px] lg:max-w-[520px]">
                <p className="m-0 text-[18px] sm:text-[20px] font-medium leading-[1.45]">Patterns, video courses and live 1-on-1 help from Mimsy. Make it, wear it, post it.</p>
                <div className="flex flex-wrap gap-3">
                  <Link href="/signup" className="m-btn m-btn-clay !min-h-[60px] lg:!min-h-[64px] !px-[34px] !text-[18px]">Start learning free</Link>
                  <Link href="/patterns" className="m-btn bg-white hover:bg-[#FDEDE2] !min-h-[60px] lg:!min-h-[64px] !px-[34px] !text-[18px]">Explore patterns</Link>
                </div>
              </div>
              <HeroStickers />
            </div>
          </div>
        </section>

        {/* Stitch marquee */}
        <div className="bg-[#240A12] overflow-hidden">
          <div className="m-marq flex w-max">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex" aria-hidden={copy === 1 ? true : undefined}>
                {STITCHES.map((s, i) => (
                  <span key={s} className="flex items-center gap-[30px] px-[15px] py-5 m-serif text-[20px] sm:text-[25px] whitespace-nowrap" style={{ color: STITCH_COLORS[i % 3] }}>
                    {s}<Flower color={FLOWER_COLORS[i % 3]} />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Free start */}
        <section id="free" className={pad}>
          <div className={inner}>
            <div className="flex flex-wrap items-end justify-between gap-6 mb-10 lg:mb-12">
              <h2 className={`${display} max-w-[900px]`} style={h84}>Start with the free stuff</h2>
              <p className="m-0 text-[18px] sm:text-[19px] font-medium leading-[1.45] max-w-[330px]">Beginner tutorials and starter patterns. No card, no catch.</p>
            </div>
            <div className="grid gap-[18px] lg:grid-cols-5 sm:grid-cols-3 m-car">
              {freeCards.map((c, i) => (
                <Link key={c.key} href={c.href} className="m-hop relative block h-[400px] lg:h-[470px] rounded-[30px] overflow-hidden text-[#240A12] no-underline">
                  <img src={c.img} alt="" className="m-zoom block w-full h-full object-cover" />
                  <span className="m-pill absolute left-4 top-4 bg-[rgba(36,10,18,.8)] text-white">{c.tag}</span>
                  <span className="absolute left-1/2 top-[40%] -ml-[34px] -mt-[34px] w-[68px] h-[68px] rounded-full bg-white text-[#B5132F] flex items-center justify-center">
                    {c.video ? <Play className="w-6 h-6 ml-0.5" aria-hidden="true" /> : <Download className="w-6 h-6" aria-hidden="true" />}
                  </span>
                  <span className="absolute left-3 right-3 bottom-3 rounded-[20px] px-[17px] py-4 m-serif text-[19px] leading-[1.15]" style={{ background: LABEL_BG[i] }}>{c.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Mood picker */}
        <section id="mood" className={`${pad} transition-colors duration-300`} style={{ background: m.bg, color: m.fg }}>
          <div className={`${inner} grid lg:grid-cols-[1.05fr_1fr] gap-10 items-center`}>
            <div>
              <h2 className="m-0 mb-6 !font-sans text-[19px] sm:text-[21px] !font-semibold">What’s the mood tonight?</h2>
              {MOODS.map((x, i) => (
                <button key={x.name} type="button" onClick={() => setMood(i)} aria-pressed={i === mood}
                  className="block text-left py-1 m-serif leading-[1.12] transition-opacity hover:!opacity-100"
                  style={{ fontSize: "clamp(38px,6.1vw,88px)", letterSpacing: "-.03em", opacity: i === mood ? 1 : 0.64 }}>
                  {x.name}
                </button>
              ))}
            </div>
            <div className="relative h-[440px] sm:h-[620px] w-full max-w-[640px] mx-auto">
              {MOODS.map((x, i) => (
                <img key={x.img} src={`/design/st-${x.img}.webp`} alt="" className="m-sticker absolute top-0"
                  style={{ width: `${x.w / 6.4}%`, left: `${x.left / 6.4}%`, opacity: i === mood ? 1 : 0, transform: i === mood ? "rotate(-4deg)" : "translateY(40px) rotate(6deg) scale(.9)", transition: "opacity .2s, transform .4s cubic-bezier(.3,1.5,.5,1)" }} />
              ))}
              <div className="absolute left-0 right-0 bottom-0 rounded-[32px] bg-white text-[#240A12] px-6 py-5 sm:px-7 sm:py-[26px] flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-5 gap-y-3" aria-live="polite">
                <div className="flex flex-col gap-1.5 min-w-0">
                  <p className="m-serif m-0 text-[22px] sm:text-[29px] leading-[1.04]">{moodPattern?.title || m.title}</p>
                  <p className="m-0 text-[16px] sm:text-[17px] font-medium">{m.note}</p>
                </div>
                <Link href={moodPattern ? `/patterns/${encodeURIComponent(moodPattern.slug)}` : "/patterns"} className="m-btn m-btn-clay !min-h-[54px] !px-7 whitespace-nowrap">
                  {(moodPattern && patternPrice(moodPattern, moodTier)) || "See patterns"}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Levels */}
        <section className={pad}>
          <div className={inner}>
            <h2 className={`${display} mb-[78px] lg:mb-24`} style={h84}>Pick your level</h2>
            <div className="grid lg:grid-cols-2 gap-[70px] lg:gap-[22px]">
              <LevelCard title="Beginner-friendly" blurb="Every round written out, a photo for each new stitch, slower videos." sticker="tote" stickerClass="-top-[44px] lg:-top-[54px] h-[200px] lg:h-[270px] rotate-[8deg]" items={beginner} loading={!loaded} tier="beginner" />
              <LevelCard title="Advanced" blurb="Standard abbreviations, full charts, extra sizes." sticker="cardigan" stickerClass="-top-[44px] lg:-top-[54px] h-[160px] lg:h-[225px] -rotate-6" dark items={advanced} loading={!loaded} tier="advanced" />
            </div>
          </div>
        </section>

        {/* Courses */}
        <section id="courses" className={`${pad} bg-[#B5132F]`}>
          <div className={inner}>
            <h2 className={`${display} text-[#F8CDB5] max-w-[1150px] mb-[120px] lg:mb-[150px]`} style={big}>Courses you can pause at 2 am</h2>
            {!loaded ? (
              <div className="h-[400px] rounded-[36px] bg-white/10" aria-busy="true" />
            ) : courses.length > 0 ? (
              <div className="grid lg:grid-cols-3 gap-x-[22px] gap-y-[110px]">
                {courses.slice(0, 3).map((c, i) => {
                  const art = COURSE_CARDS.find((x) => x.match.test(c.title)) ?? COURSE_CARDS[i];
                  return (
                    <Link key={c.id} href="/courses" className="m-hop relative flex flex-col justify-end h-[400px] lg:h-[440px] p-7 rounded-[36px] text-[#240A12] no-underline" style={{ background: COURSE_CARDS[i].bg }}>
                      <img src={`/design/st-${art.img}.webp`} alt="" data-pop className="m-sticker absolute left-1/2 -top-[80px] lg:-top-[90px]" style={{ height: art.h, transform: `translateX(-50%) rotate(${art.tilt}deg)` }} />
                      <h3 className="m-0 text-[26px] lg:text-[31px] leading-[1.12] tracking-[-.02em] pb-1 line-clamp-3">{c.title}</h3>
                      <span className="flex flex-wrap items-center gap-2.5 mt-4">
                        <span className="m-pill bg-white">{c.totalLectures} {c.totalLectures === 1 ? "lesson" : "lessons"}</span>
                        <span className="m-pill bg-[#240A12] text-white">{c.isFree ? "Free" : Number(c.pricePKR) > 0 ? `Rs ${Number(c.pricePKR).toLocaleString()}` : `$${c.priceUSD}`}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="relative rounded-[36px] bg-[#F8CDB5] px-7 pb-8 pt-[210px] lg:p-12 lg:min-h-[260px] flex flex-col lg:pr-[380px] justify-center items-start gap-5">
                <img src="/design/st-cardigan.webp" alt="" data-pop className="m-sticker absolute left-1/2 -translate-x-1/2 lg:translate-x-0 lg:left-auto lg:right-12 -top-[70px] h-[260px] lg:h-[350px] -rotate-[5deg]" />
                <p className="m-serif m-0 text-[26px] lg:text-[31px] leading-[1.1]">New courses are being filmed in the studio.</p>
                <Link href="/courses" className="m-btn m-btn-cocoa">See the courses page</Link>
              </div>
            )}
          </div>
        </section>

        {/* Live 1-on-1 */}
        <section id="live" className={`${pad} bg-[#BCDDF5]`}>
          <div className={`${inner} grid lg:grid-cols-2 gap-14 lg:gap-[70px] items-center`}>
            <div className="flex flex-col gap-7">
              <h2 className={display} style={big}>Send the pic. She’ll spot it.</h2>
              <p className="m-0 text-[18px] sm:text-[20px] font-medium leading-[1.5] max-w-[470px]">Live 1-on-1 on Google Meet or Zoom. 45 minutes, your piece, your timezone, notes in PDF after.</p>
              <div className="flex flex-wrap items-center gap-3.5">
                <Link href="/dashboard/live-class" className="m-btn m-btn-clay !min-h-[62px] !px-7 !text-[18px]">Book a session</Link>
                {session && <span className="inline-block rounded-full bg-white px-5 py-[13px] text-[17px] font-bold whitespace-nowrap">{session.pkr > 0 ? `Rs ${session.pkr.toLocaleString()} / ` : ""}${session.usd}</span>}
              </div>
            </div>
            <div data-rise className="w-full max-w-[460px] justify-self-center rounded-[54px] bg-[#240A12] p-3.5 rotate-[2.5deg]">
              <div className="rounded-[42px] bg-[#DDEFFB] px-5 pt-[22px] pb-6 flex flex-col gap-3">
                <div className="flex items-center gap-3 mb-2">
                  <img src="/design/badge.png" alt="" className="w-[50px] h-[50px] rounded-full bg-white" />
                  <div>
                    <p className="m-0 text-[18px] font-bold">Mimsy</p>
                    <p className="m-0 text-[15px] font-medium text-[#3B5566]">Replies in a day</p>
                  </div>
                </div>
                {CHAT.map((c, i) => c.img ? (
                  <img key={i} data-rise="260" src="/design/hands.jpg" alt="Crochet in progress" className="self-end block w-[210px] h-[170px] rounded-[24px] object-cover" />
                ) : (
                  <p key={i} data-rise="260" className={`m-0 max-w-[85%] px-[19px] py-3.5 text-[16px] sm:text-[18px] font-medium leading-[1.35] ${c.me ? "self-end bg-[#B5132F] text-white rounded-[24px_24px_6px_24px]" : "self-start bg-white rounded-[24px_24px_24px_6px]"}`}>{c.text}</p>
                ))}
                <div className="mt-2 flex items-center justify-between rounded-full bg-white p-[9px] pl-5" aria-hidden="true">
                  <span className="text-[17px] font-medium text-[#6B5560]">Message</span>
                  <span className="w-[42px] h-[42px] rounded-full bg-[#B5132F] text-white flex items-center justify-center"><ChevronRight className="w-5 h-5" /></span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About */}
        <section className={`${pad} bg-[#F8CDB5]`}>
          <div className={`${inner} grid lg:grid-cols-[1fr_1.15fr] gap-12 lg:gap-[70px] items-center`}>
            <div className="relative h-[400px] sm:h-[560px]">
              <img src="/design/studio.jpg" alt="The Mimsy studio table" data-rise className="absolute left-0 top-0 w-[88%] h-[77%] object-cover rounded-[40px] -rotate-2" />
              <img src="/design/hands.jpg" alt="Hands crocheting" data-pop className="absolute right-0 bottom-0 w-[46%] h-[45%] object-cover rounded-[34px] border-[10px] border-white rotate-[4deg]" />
              <img src="/design/badge.png" alt="" data-pop className="absolute left-3.5 bottom-0 w-[130px] h-[130px] sm:w-[190px] sm:h-[190px] rounded-full bg-white -rotate-[10deg]" />
            </div>
            <div className="flex flex-col items-start gap-7">
              <h2 className={`${display} text-[#B5132F]`} style={h84}>One hook. A waiting list. Now a studio.</h2>
              <p className="m-0 text-[18px] sm:text-[20px] font-medium leading-[1.5] max-w-[540px]">Mimsy started with handmade orders. Customers kept asking how, so she began to teach. Every pattern here was made, worn and remade first.</p>
              <Link href="/about" className="m-btn m-btn-cocoa !min-h-[54px] !px-7">Read her story</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
