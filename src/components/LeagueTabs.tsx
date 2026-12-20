import Link from "next/link";
import { LEAGUES } from "@/lib/leagues";

export default function LeagueTabs({ active }: { active?: string }) {
  return (
    <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2" aria-label="Leagues">
      {LEAGUES.map((l) => (
        <Link
          key={l.id}
          href={`/${l.id}`}
          className={`whitespace-nowrap border-2 px-3 py-1 text-xs font-black uppercase tracking-wide transition-colors ${
            active === l.id ? "border-red-500 bg-red-500 text-black" : "border-zinc-700 hover:border-zinc-100"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
