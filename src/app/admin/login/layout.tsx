import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Instructor & Admin Sign In",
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
