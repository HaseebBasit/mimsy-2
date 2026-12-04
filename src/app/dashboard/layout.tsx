import type { Metadata } from "next";
import { StudentDashboardShell } from "@/components/StudentDashboardShell";

export const metadata: Metadata = {
  title: "Student Learning Studio",
  alternates: { canonical: "/dashboard" },
  robots: { index: false, follow: false },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StudentDashboardShell>{children}</StudentDashboardShell>;
}
