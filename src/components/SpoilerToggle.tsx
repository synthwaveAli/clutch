"use client";
import { useSpoilerMode } from "@/lib/useSpoilerMode";

/** Spoiler-free switch: hides scores for your starred teams until you tap a game. */
export default function SpoilerToggle() {
  const [on, setOn] = useSpoilerMode();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setOn(!on)}
      title="Hides scores for games with your teams until you tap them"
      className={`group flex items-center gap-3 border-2 py-1.5 pl-3 pr-2 text-xs font-black uppercase tracking-widest transition-colors duration-200 ${on ? "border-red-500 bg-red-500 text-black" : "border-zinc-600 text-zinc-300 hover:border-zinc-100"}`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" aria-hidden>
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
        <path d="M3 3l18 18" className={`origin-center transition-opacity duration-200 ${on ? "opacity-100" : "opacity-0"}`} />
      </svg>
      <span className="text-left leading-tight">
        Spoiler-free
        <span className={`block text-[9px] tracking-widest ${on ? "text-black/70" : "text-zinc-500"}`}>{on ? "Scores hidden" : "Scores shown"}</span>
      </span>
      <span aria-hidden className={`relative h-5 w-9 border-2 transition-colors ${on ? "border-black bg-black" : "border-zinc-500"}`}>
        <span className={`absolute top-0.5 h-3 w-3 transition-all duration-200 ${on ? "left-[18px] bg-red-500" : "left-0.5 bg-zinc-400"}`} />
      </span>
    </button>
  );
}
