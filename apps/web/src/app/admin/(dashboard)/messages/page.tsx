import type { Metadata } from "next";
import { MessagesView } from "@/components/admin/messages-view";

// The dashboard waits for the session check before rendering, so it can't be instant: skip that validation.
export const instant = false;

export const metadata: Metadata = { title: "Messages" };

export default function Page() {
  return <MessagesView />;
}
