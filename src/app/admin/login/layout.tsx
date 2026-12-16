import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Instructor & Admin Sign In | MIMSY Crochet" },
  alternates: { canonical: "/admin/login" },
  robots: { index: false, follow: false },
};

export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
