import type { Metadata } from "next";
import { CvsView } from "@/components/admin/cvs-view";

// The dashboard waits for the session check before rendering, so it can't be instant: skip that validation.
export const instant = false;

export const metadata: Metadata = { title: "CVs" };

export default function Page() {
  return <CvsView />;
}
