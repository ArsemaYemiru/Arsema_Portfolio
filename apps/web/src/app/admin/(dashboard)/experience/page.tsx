import type { Metadata } from "next";
import { ExperienceView } from "@/components/admin/experience-view";

// The dashboard waits for the session check before rendering, so it can't be instant: skip that validation.
export const instant = false;

export const metadata: Metadata = { title: "Experience" };

export default function Page() {
  return <ExperienceView />;
}
