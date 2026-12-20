"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { firstRunTarget } from "@/lib/onboarding";
import { useFavorites } from "@/lib/useFavorites";
import { useHydrated } from "@/lib/useHydrated";
import { useOnboarded } from "@/lib/useOnboarded";
import Portal from "./Portal";

const MARQUEE = "WELCOME ✦ PICK YOUR TEAMS ✦ NO PAYWALL ✦ NO ACCOUNT ✦ ".repeat(8);

/** Home page: a splash that hands off to the team picker (first visit) or the scores. Same frame as onboarding, so the handoff is seamless. */
export default function FirstRun() {
  const router = useRouter();
  const hydrated = useHydrated();
  const [onboarded] = useOnboarded();
  const { favs } = useFavorites();

  useEffect(() => {
    if (!hydrated) return;
    const to = firstRunTarget({ onboarded, favCount: favs.length });
    router.prefetch(to);
    const t = setTimeout(() => router.replace(to), 900); // long enough for the wordmark to land
    return () => clearTimeout(t);
  }, [hydrated, onboarded, favs.length, router]);

  return (
    <Portal>
    <div className="fixed inset-0 z-[60] overflow-hidden bg-[#0a0a0a]">
      <div className="overflow-hidden bg-red-500 py-2 text-[13px] font-black uppercase tracking-widest text-black" aria-hidden>
        <div className="marquee-track">{MARQUEE}</div>
      </div>
      <div className="mx-auto max-w-3xl px-6 pt-4">
        <div className="mt-[22px] h-1 bg-zinc-800"><i className="block h-full bg-red-500" style={{ animation: "grow 1s cubic-bezier(.2,.9,.2,1) both", width: "33%" }} /></div>
        <p className="pt-[18vh] font-display text-[clamp(56px,16vw,150px)] uppercase leading-[.84] tracking-tighter" role="status">
          <span className="slide-in block">Clutch<span className="text-red-500">.</span></span>
        </p>
        <noscript><Link href="/nba" className="text-red-500">Go to scores</Link></noscript>
      </div>
    </div>
    </Portal>
  );
}
