"use client";

import { use } from "react";
import { StudentCoursesWorkspace } from "@/components/StudentCoursesWorkspace";

export default function DashboardCoursePlayerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  return <StudentCoursesWorkspace initialCourseSlug={slug} />;
}
