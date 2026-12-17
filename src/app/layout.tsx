import type { Metadata } from "next";
import { Dela_Gothic_One, Instrument_Sans } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { CheckoutModal } from "@/components/CheckoutModal";
import { PaymentSubmittedDialog } from "@/components/PaymentSubmittedDialog";
import { ScrollMotion } from "@/components/ScrollMotion";
import { safeJsonLd, SITE_URL } from "@/lib/seo";
import { SUPPORT_EMAIL } from "@/lib/contact";
import "./globals.css";

const body = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const display = Dela_Gothic_One({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "MIMSY — Crochet Patterns & Classes",
    template: "%s | MIMSY Crochet",
  },
  description:
    "Download easy-to-follow PDF patterns, watch step-by-step video lessons, and book live 1-on-1 help whenever you get stuck on a row.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "MIMSY Crochet",
    title: "MIMSY — Crochet Patterns & Classes",
    description:
      "Download easy-to-follow PDF patterns, watch step-by-step video lessons, and book live 1-on-1 help whenever you get stuck on a row.",
    images: [
      {
        url: "/images/hero-crochet.jpg",
        width: 1200,
        height: 675,
        alt: "Handcrafted crochet projects and yarn by Mimsy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MIMSY — Crochet Patterns & Classes",
    description:
      "Download easy-to-follow PDF patterns, watch step-by-step video lessons, and book live 1-on-1 help whenever you get stuck on a row.",
    images: ["/images/hero-crochet.jpg"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${body.variable} ${display.variable} scroll-smooth overflow-x-clip`}
    >
      <body className="min-h-screen bg-white text-[#240A12] font-sans antialiased overflow-x-clip">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  name: "MIMSY Crochet",
                  url: SITE_URL,
                  logo: `${SITE_URL}/icon.svg`,
                  ...(SUPPORT_EMAIL ? { email: SUPPORT_EMAIL } : {}),
                },
                {
                  "@type": "WebSite",
                  name: "MIMSY — Crochet Patterns & Classes",
                  url: SITE_URL,
                  potentialAction: {
                    "@type": "SearchAction",
                    target: `${SITE_URL}/patterns?q={search_term_string}`,
                    "query-input": "required name=search_term_string",
                  },
                },
              ],
            }),
          }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-[26px] focus:bg-[#B5132F] focus:text-white focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:shadow-lg"
        >
          Skip to main content
        </a>
        <AuthProvider>
          {children}
          <CheckoutModal />
          <PaymentSubmittedDialog />
          <ScrollMotion />
        </AuthProvider>
      </body>
    </html>
  );
}
