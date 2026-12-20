"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/nba", label: "Scores", match: (p: string) => !["/my-teams", "/news", "/search", "/welcome"].some((x) => p.startsWith(x)) },
  { href: "/my-teams", label: "My Teams", match: (p: string) => p.startsWith("/my-teams") },
  { href: "/news", label: "News", match: (p: string) => p.startsWith("/news") },
  { href: "/search", label: "Search", match: (p: string) => p.startsWith("/search") },
];

/** Thumb-reach navigation for phones; the header links cover larger screens. */
export default function MobileNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t-[3px] border-zinc-100 bg-[#0a0a0a] pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="mx-auto flex max-w-4xl">
        {TABS.map((t) => {
          const active = t.match(path);
          return (
            <li key={t.href} className="flex-1">
              <Link href={t.href} aria-current={active ? "page" : undefined} className={`block py-3 text-center text-[11px] font-black uppercase tracking-widest ${active ? "bg-red-500 text-black" : "text-zinc-400"}`}>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
