import { getAllProjects, getProjectStats, projectCategories } from "@/lib/projects";
import { ProjectsClient } from "@/components/projects/ProjectsClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/projects" },
  title: "Dự Án Đã Thực Hiện | BT DECOM",
  description: "Khám phá các dự án tiêu biểu mà BT DECOM đã thực hiện trong lĩnh vực xây lắp, cơ điện, và trạm biến áp.",
};

export default async function ProjectsPage() {
  const projects = await getAllProjects();
  const stats = getProjectStats(projects);

  return (
    <ProjectsClient
      projects={projects}
      stats={stats}
      projectCategories={projectCategories}
    />
  );
}
