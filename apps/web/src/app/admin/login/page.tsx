import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getPortfolioData } from "@/lib/api";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  const { logo } = await getPortfolioData();
  return (
    <main className="bg-grid flex min-h-dvh items-center justify-center px-5 py-16">
      <div className="fixed top-4 right-4">
        <ThemeToggle className="bg-card shadow-lg" />
      </div>
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center gap-3">
          <Logo logo={logo} />
          <div>
            <p className="font-display font-semibold">Portfolio admin</p>
            <p className="text-xs text-text-3">Sign in to manage your site</p>
          </div>
        </div>
        <div className="rounded-[16px] border border-line bg-card p-6 sm:p-8">
          <LoginForm />
        </div>
        <Link href="/" className="mt-6 inline-block text-sm text-text-3 hover:text-amber">
          ← Back to the portfolio
        </Link>
      </div>
    </main>
  );
}
