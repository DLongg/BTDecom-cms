import type { FeaturedProject } from "@/types";
import { ProjectsSectionClient } from "./ProjectsSectionClient";

export function ProjectsSection({ projects }: { projects: FeaturedProject[] }) {
  return <ProjectsSectionClient projects={projects} />;
}
