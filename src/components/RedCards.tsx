import type { RedCard } from "@/lib/providers/types";

/** Red-card icons for a soccer team, one per sending-off. `detail` adds the player and minute beside the icon. */
export default function RedCards({ cards, detail = false }: { cards?: RedCard[]; detail?: boolean }) {
  if (!cards?.length) return null;
  const label = (c: RedCard) => ["Red card", c.player, c.minute].filter(Boolean).join(" · ");
  return (
    <span className="inline-flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1 align-middle">
      {cards.map((c, i) => (
        <span key={i} className="pop-in inline-flex items-center gap-1.5" title={label(c)}>
          <span role="img" aria-label={label(c)} className="inline-block h-[1.1em] w-[0.8em] min-h-4 min-w-3 -rotate-6 rounded-[2px] bg-red-600 shadow-[0_0_10px_rgba(220,38,38,.7)]" />
          {detail && <span className="text-xs font-bold normal-case tracking-normal text-zinc-300">{[c.player, c.minute].filter(Boolean).join(" ")}</span>}
        </span>
      ))}
    </span>
  );
}
