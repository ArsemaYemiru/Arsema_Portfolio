import type { Metadata } from "next";
import { ProjectsView } from "@/components/admin/projects-view";

// The dashboard waits for the session check before rendering, so it can't be instant: skip that validation.
export const instant = false;

export const metadata: Metadata = { title: "Projects" };

export default function Page() {
  return <ProjectsView />;
}
