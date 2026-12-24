import type { Metadata, Viewport } from "next";
import { Montserrat, Space_Mono, Syne } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Arsema Yemiru — Full-Stack Software Engineer",
  description:
    "Full-Stack Software Engineer in Addis Ababa, Ethiopia, building reliable web applications, business management systems, and cross-platform software with Next.js, NestJS, PostgreSQL, and React Native.",
  authors: [{ name: "Arsema Yemiru" }],
  openGraph: {
    title: "Arsema Yemiru — Full-Stack Software Engineer",
    description:
      "Reliable, maintainable web applications, business management systems, and cross-platform software.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#121316",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${syne.variable} ${montserrat.variable} ${spaceMono.variable} antialiased`}>
      <body className="min-h-dvh">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
