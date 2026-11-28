import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { CheckoutModal } from "@/components/CheckoutModal";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-dm-sans",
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
      className={`${fraunces.variable} ${dmSans.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-[#FAF6F2] text-[#231915] font-sans antialiased overflow-x-clip">
        <AuthProvider>
          {children}
          <CheckoutModal />
        </AuthProvider>
      </body>
    </html>
  );
}
