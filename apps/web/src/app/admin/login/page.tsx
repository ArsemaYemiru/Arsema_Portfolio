import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="bg-grid flex min-h-dvh items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-[10px] border border-amber/30 bg-amber/[0.06] font-display text-sm font-bold text-amber">AY</span>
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
