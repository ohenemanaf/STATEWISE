import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://statewise.vercel.app"),
  title: { default: "Statewise: draw an automaton, watch it run", template: "%s · Statewise" },
  description:
    "Draw finite automata (DFA, NFA, ε-NFA) and watch a token simulate through the states you drew. Learn with lessons, a sandbox, common mistakes and cheat codes.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col bg-slate-50 text-slate-900 antialiased">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
