import type { Metadata, Viewport } from "next";
import { Montserrat, Space_Mono, Syne } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast";
import { contact } from "@/data/site";
import { logoPath, siteDescription, siteTitle, siteUrl } from "@/lib/seo";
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
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  applicationName: contact.name,
  authors: [{ name: contact.name, url: siteUrl }],
  creator: contact.name,
  // public/ay.png
  icons: { icon: logoPath, apple: logoPath },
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
