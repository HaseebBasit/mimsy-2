import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import { CheckoutModal } from "@/components/CheckoutModal";
import "./globals.css";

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
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400;1,9..144,500;1,9..144,600;1,9..144,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#FAF6F2] text-[#231915] font-sans antialiased overflow-x-hidden">
        <AuthProvider>
          {children}
          <CheckoutModal />
        </AuthProvider>
      </body>
    </html>
  );
}
