import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { CheckoutModal } from "@/components/CheckoutModal";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MIMSY — Crochet Patterns & Classes",
  description:
    "Download easy-to-follow PDF patterns, watch step-by-step video lessons, and book live 1-on-1 help whenever you get stuck on a row.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${fraunces.variable} scroll-smooth overflow-x-clip`}
    >
      <body className="min-h-screen bg-[#FAF6F2] text-[#231915] font-sans antialiased overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-xl focus:bg-[#9E4427] focus:text-white focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:shadow-lg"
        >
          Skip to main content
        </a>
        <AuthProvider>
          {children}
          <CheckoutModal />
        </AuthProvider>
      </body>
    </html>
  );
}
