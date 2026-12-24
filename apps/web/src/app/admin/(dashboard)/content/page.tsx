import type { Metadata } from "next";
import { ContentView } from "@/components/admin/content-view";

// The dashboard waits for the session check before rendering, so it can't be instant: skip that validation.
export const instant = false;

export const metadata: Metadata = { title: "Site text" };

export default function Page() {
  return <ContentView />;
}
