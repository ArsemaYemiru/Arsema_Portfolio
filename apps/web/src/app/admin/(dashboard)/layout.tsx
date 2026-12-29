import { AdminShell } from "@/components/admin/admin-shell";
import { getPortfolioData } from "@/lib/api";

// The dashboard waits for the session check before rendering, so it can't be instant: skip that validation.
export const instant = false;

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { logo } = await getPortfolioData();
  return <AdminShell initialLogo={logo}>{children}</AdminShell>;
}
