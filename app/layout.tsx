import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { site } from "@/lib/site";
import { ThemeProvider } from "@/components/theme-provider";
import { PageTransition } from "@/components/motion/page-transition";
import { CustomCursor } from "@/components/custom-cursor";
import "./globals.css";

// Slussen and Slussen Mono (Blaze Type). These are the TRIAL files — swap in
// the licensed web fonts before this deploys. See docs/design/typography.md.
const slussen = localFont({
  variable: "--font-slussen",
  src: [
    { path: "./fonts/Slussen-Regular-TRIAL.otf", weight: "400", style: "normal" },
    { path: "./fonts/Slussen-Regular-Italic-TRIAL.otf", weight: "400", style: "italic" },
    { path: "./fonts/Slussen-Medium-TRIAL.otf", weight: "500", style: "normal" },
    { path: "./fonts/Slussen-Medium-Italic-TRIAL.otf", weight: "500", style: "italic" },
    { path: "./fonts/Slussen-Semibold-TRIAL.otf", weight: "600", style: "normal" },
    { path: "./fonts/Slussen-Semibold-Italic-TRIAL.otf", weight: "600", style: "italic" },
    { path: "./fonts/Slussen-Bold-TRIAL.otf", weight: "700", style: "normal" },
    { path: "./fonts/Slussen-Bold-Italic-TRIAL.otf", weight: "700", style: "italic" },
  ],
});

const slussenMono = localFont({
  variable: "--font-slussen-mono",
  src: [
    { path: "./fonts/Slussen-Mono-Regular.otf", weight: "400", style: "normal" },
    { path: "./fonts/Slussen-Mono-Medium.otf", weight: "500", style: "normal" },
    { path: "./fonts/Slussen-Mono-Semibold.otf", weight: "600", style: "normal" },
    { path: "./fonts/Slussen-Mono-Bold.otf", weight: "700", style: "normal" },
  ],
});

export const metadata: Metadata = {
  // Required for OG images and canonical URLs to resolve to absolute URLs.
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.role}`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: site.url,
    siteName: site.name,
    title: `${site.name} — ${site.role}`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.role}`,
    description: site.description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${slussen.variable} ${slussenMono.variable} h-full antialiased`}
    >
      <body className="bg-background text-foreground flex min-h-full flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <main id="content" className="flex-1">
            <PageTransition>{children}</PageTransition>
          </main>
          <CustomCursor />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
