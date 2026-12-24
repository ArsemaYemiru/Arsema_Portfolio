import type { Metadata } from "next";
import { OverviewView } from "@/components/admin/overview-view";

// The dashboard waits for the session check before rendering, so it can't be instant: skip that validation.
export const instant = false;

export const metadata: Metadata = { title: "Overview" };

export default function AdminHome() {
  return <OverviewView />;
}
