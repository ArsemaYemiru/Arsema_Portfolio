import type { Metadata, Viewport } from "next";
import { Montserrat, Space_Mono, Syne } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast";
import { contact } from "@/data/site";
import { getPortfolioData } from "@/lib/api";
import { logoSrc } from "@/lib/logo";
import { siteDescription, siteTitle, siteUrl } from "@/lib/seo";
import { themeScript } from "@/lib/theme";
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

const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  applicationName: contact.name,
  authors: [{ name: contact.name, url: siteUrl }],
  creator: contact.name,
  // The share image comes from app/opengraph-image.png.
  openGraph: {
    type: "website",
    siteName: contact.name,
    title: siteTitle,
    description: siteDescription,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: siteTitle, description: siteDescription },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
};

export async function generateMetadata(): Promise<Metadata> {
  const icon = logoSrc((await getPortfolioData()).logo);
  return { ...metadata, icons: { icon, apple: icon } };
}

export const viewport: Viewport = {
  themeColor: "#121316",
  colorScheme: "dark light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script changes data-theme before React loads, so React must not complain about it.
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${syne.variable} ${montserrat.variable} ${spaceMono.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
