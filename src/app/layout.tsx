import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import "./globals.css";
const sans = localFont({
  src: "../../fonts/schibsted-grotesk-latin.woff2",
  variable: "--font-schibsted",
  weight: "400 900",
  display: "swap",
});
const mono = localFont({
  src: "../../fonts/jetbrains-mono-latin.woff2",
  variable: "--font-jetbrains",
  weight: "100 800",
  display: "swap",
});
export const metadata: Metadata = {
  metadataBase: new URL("https://statewise.vercel.app"),
  title: {
    default: "Statewise: make sense of finite automata",
    template: "%s · Statewise",
  },
  description:
    "Learn finite automata by building them. Draw states, follow each symbol, and see why a string is accepted. Free lessons, an interactive sandbox, and a clear reference.",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
