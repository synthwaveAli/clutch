import type { Metadata } from "next";
import Link from "next/link";
import MobileNav from "@/components/MobileNav";
import SearchBox from "@/components/SearchBox";
import "./globals.css";

export const metadata: Metadata = {
  title: "Clutch",
  description: "Live scores, play-by-play and news, free for everyone.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#0a0a0a] text-zinc-100 antialiased">
        <div className="overflow-hidden bg-red-500 py-2 text-[11px] font-black uppercase tracking-widest text-black" aria-hidden>
          <div className="marquee-track">{"LIVE SCORES ✦ NO PAYWALL ✦ EVERY LEAGUE ✦ ".repeat(8)}</div>
        </div>
        <header className="border-b-[3px] border-zinc-100">
          <div className="mx-auto flex max-w-4xl items-center gap-5 px-4 py-3">
            <Link href="/" className="font-display text-xl uppercase leading-none tracking-tighter">Clutch<span className="text-red-500">.</span></Link>
            <nav aria-label="Sections" className="hidden gap-5 text-xs font-black uppercase tracking-widest md:flex">
              <Link href="/nba" className="hover:text-red-500">Scores</Link>
              <Link href="/my-teams" className="hover:text-red-500">My Teams</Link>
              <Link href="/news" className="hover:text-red-500">News</Link>
            </nav>
            <div className="ml-auto hidden w-64 md:block">
              <SearchBox />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-4xl px-4 pb-24 pt-6 md:pb-10">{children}</main>
        <MobileNav />
      </body>
    </html>
  );
}
