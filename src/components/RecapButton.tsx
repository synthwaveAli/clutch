"use client";

export const RECAP_EVENT = "clutch:recap";

/** Lives in the scoreboard. It asks the story section below to open (and write itself), then scrolls there. */
export default function RecapButton({ live }: { live: boolean }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(RECAP_EVENT))}
      className="group inline-flex items-center gap-3 bg-red-500 px-5 py-3 text-sm font-black uppercase tracking-widest text-black transition-transform hover:-translate-y-0.5"
    >
      <span aria-hidden className="text-lg leading-none">✦</span>
      {live ? "Catch me up" : "AI recap"}
      <span aria-hidden className="transition-transform group-hover:translate-y-1">↓</span>
    </button>
  );
}
