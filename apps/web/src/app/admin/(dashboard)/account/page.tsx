import type { Metadata } from "next";
import { AccountView } from "@/components/admin/account-view";

// The dashboard waits for the session check before rendering, so it can't be instant: skip that validation.
export const instant = false;

export const metadata: Metadata = { title: "Account" };

export default function Page() {
  return <AccountView />;
}
