import { AdminShell } from "@/components/admin/admin-shell";

// The dashboard waits for the session check before rendering, so it can't be instant: skip that validation.
export const instant = false;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
