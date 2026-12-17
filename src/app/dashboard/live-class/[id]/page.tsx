"use client";
/* eslint-disable @next/next/no-img-element */

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, Video } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function LiveClassRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { liveBookings } = useAuth();
  const booking = liveBookings.find((item) => item.id === id) ?? liveBookings[0];

  if (!booking) {
    return (
      <div className="bg-[#FBF4EE] rounded-[10px] p-12 text-center flex flex-col items-center gap-4">
        <h1 className="m-h3">No session found</h1>
        <Link href="/dashboard/live-class" className="m-btn m-btn-clay">Book a session</Link>
      </div>
    );
  }

  const joinHref = booking.meetingLink || (booking.platform === "Zoom" ? "https://zoom.us" : "https://meet.google.com");

  return (
    <div className="flex flex-col gap-8">
      <Link href="/dashboard/live-class" className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#B54E30]">
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />Live classes
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-h2">{booking.title || "Live session"}</h1>
          <p className="m-0 mt-1 text-base text-[#6E5B53]">{booking.dateLabel}, {booking.pktTime}</p>
        </div>
        <a href={joinHref} target="_blank" rel="noopener noreferrer" className="m-btn m-btn-clay m-btn-lg">
          <Video className="w-4 h-4" aria-hidden="true" />Join on {booking.platform || "Google Meet"}
        </a>
      </div>

      <section className="relative overflow-hidden rounded-[10px] bg-[#3A241D] p-[clamp(24px,3vw,40px)] flex flex-col gap-4 text-white">
        <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[620px] right-[-240px] top-[-300px] opacity-[.16]" />
        <span className="relative text-[15px] font-semibold text-[#F8CDB5]">Session details</span>
        <div className="relative grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))" }}>
          {[
            { Icon: Calendar, label: "Date", value: booking.dateLabel },
            { Icon: Clock, label: "Time", value: `${booking.pktTime} (${booking.gmt8Time} China)` },
            { Icon: Video, label: "Platform", value: booking.platform },
          ].map(({ Icon, label, value }) => (
            <div key={label} className="rounded-lg bg-white/10 p-5 flex flex-col gap-1">
              <span className="flex items-center gap-2 text-[14px] text-[#EADCD2]"><Icon className="w-4 h-4 text-[#F8CDB5]" aria-hidden="true" />{label}</span>
              <span className="text-[18px] font-semibold">{value}</span>
            </div>
          ))}
        </div>
        {booking.topic && <p className="relative m-0 text-base text-[#EADCD2]">Topic: {booking.topic}</p>}
      </section>

      <p className="m-0 text-base text-[#6E5B53]">Need a different time? <Link href="/dashboard/live-class" className="font-semibold text-[#B54E30]">Book another session</Link>.</p>
    </div>
  );
}
