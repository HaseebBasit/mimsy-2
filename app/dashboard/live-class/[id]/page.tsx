"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, Video } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";

export default function LiveClassRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { liveBookings } = useAuth();

  const booking =
    liveBookings.find((item) => item.id === id) ?? liveBookings[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#231915]">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#C86442] hover:text-[#B25333]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Student Dashboard
        </Link>

        <div className="mt-6 bg-white border border-[#EFE4DD] rounded-2xl p-6 sm:p-8 shadow-card">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#DCE3D6] text-[#4D5E46]">
            1-on-1 Live Mentorship Room
          </span>

          <h1 className="mt-3 font-serif font-bold text-2xl sm:text-3xl text-[#231915]">
            {booking?.title || "Live Mentorship & Stitch Review"}
          </h1>

          <div className="mt-5 bg-[#F4E7E0] border border-[#EBD7CC] rounded-xl p-4 space-y-2 text-sm">
            <p className="flex items-center gap-2 font-bold text-[#231915]">
              <Calendar className="w-4 h-4 text-[#C86442]" aria-hidden="true" />
              {booking?.dateLabel}
            </p>
            <p className="flex items-center gap-2 text-[#5E504A]">
              <Clock className="w-4 h-4 text-[#C86442]" aria-hidden="true" />
              {booking?.gmt8Time} ({booking?.pktTime})
            </p>
            <p className="flex items-center gap-2 text-[#5E504A]">
              <Video className="w-4 h-4 text-[#C86442]" aria-hidden="true" />
              Platform: <strong className="text-[#231915]">{booking?.platform}</strong> • Topic:{" "}
              {booking?.topic}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={
                booking?.platform === "Zoom"
                  ? "https://zoom.us"
                  : "https://meet.google.com"
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C86442] hover:bg-[#B25333] text-white font-bold text-sm px-6 py-3.5 shadow-sm transition-colors"
            >
              <Video className="w-4 h-4" aria-hidden="true" />
              Launch {booking?.platform || "Google Meet"} Call
            </a>
            <Link
              href="/courses#live-coaching"
              className="inline-flex items-center justify-center rounded-xl border border-[#D9C5B9] bg-[#FAF6F2] hover:border-[#C86442] text-[#231915] font-bold text-sm px-5 py-3.5 transition-colors"
            >
              Reschedule Slot
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
