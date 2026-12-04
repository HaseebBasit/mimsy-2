import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Studio Admin Portal",
  alternates: { canonical: "/admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
