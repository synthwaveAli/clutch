"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { monthLabel, monthMatrix, shiftMonth, toYearMonth, type YearMonth } from "@/lib/calendar";
import { etDate, shiftDate } from "@/lib/dates";

const SPAN = 21; // days shown on each side of the selected date
const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const parts = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-US", { ...o, timeZone: "UTC" });
  return { weekday: f({ weekday: "short" }), day: d.getUTCDate(), month: f({ month: "short" }), full: f({ weekday: "long", month: "long", day: "numeric", year: "numeric" }) };
};

/** A swipeable strip of days plus a calendar popover. `viewing` is the date on screen; `custom` is true when it came from ?date=. */
export default function DateBar({ leagueId, viewing, custom }: { leagueId: string; viewing: string; custom: boolean }) {
  const strip = useRef<HTMLUListElement>(null);
  const active = useRef<HTMLAnchorElement>(null);
  const first = useRef(true);
  const lastAnchor = useRef(viewing);
  const [open, setOpen] = useState(false);
  const [ym, setYm] = useState<YearMonth>(() => toYearMonth(viewing));
  // The strip keeps its window of days fixed while you step through nearby dates (so it slides),
  // and only re-centers when you jump somewhere far away (e.g. from the calendar).
  const [anchor, setAnchor] = useState(viewing);
  const away = Math.abs(Date.parse(`${viewing}T00:00:00Z`) - Date.parse(`${anchor}T00:00:00Z`)) / 86_400_000;
  if (away > SPAN - 6) setAnchor(viewing);
  const wrap = useRef<HTMLDivElement>(null);
  const today = etDate(new Date().toISOString())!;
  const href = (d: string) => (d === today && !custom ? `/${leagueId}` : `/${leagueId}?date=${d}`);
  const days = Array.from({ length: SPAN * 2 + 1 }, (_, i) => shiftDate(anchor, i - SPAN));

  // Keep the selected day centered: instantly on first paint, smoothly afterwards.
  useEffect(() => {
    const s = strip.current;
    const a = active.current;
    if (!s || !a) return;
    const reanchored = lastAnchor.current !== anchor;
    s.scrollTo({ left: a.offsetLeft - s.clientWidth / 2 + a.clientWidth / 2, behavior: first.current || reanchored ? "instant" : "smooth" });
    first.current = false;
    lastAnchor.current = anchor;
  }, [viewing, anchor]);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);

  const nudge = (dir: 1 | -1) => strip.current?.scrollBy({ left: dir * (strip.current.clientWidth * 0.7), behavior: "smooth" });
  const arrow = "grid h-14 w-9 shrink-0 place-items-center border-2 border-zinc-700 text-lg font-black transition-colors hover:border-zinc-100 hover:bg-zinc-100 hover:text-black";

  return (
    <nav aria-label="Date" className="relative flex items-stretch gap-2" ref={wrap}>
      <button type="button" onClick={() => nudge(-1)} className={arrow} aria-label="Earlier dates">‹</button>
      <ul
        ref={strip}
        className="no-scrollbar flex min-w-0 flex-1 snap-x gap-1.5 overflow-x-auto scroll-smooth [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
      >
        {days.map((d) => {
          const p = parts(d);
          const on = d === viewing;
          const isToday = d === today;
          return (
            <li key={d} className="snap-center">
              <Link
                ref={on ? active : undefined}
                href={href(d)}
                scroll={false}
                aria-current={on ? "date" : undefined}
                aria-label={p.full}
                className={`relative flex h-14 w-14 flex-col items-center justify-center border-2 transition-all duration-200 ${on ? "scale-110 border-red-500 bg-red-500 text-black" : "border-zinc-800 text-zinc-300 hover:border-zinc-100"}`}
              >
                <span className="text-[9px] font-black uppercase tracking-widest opacity-70">{p.day === 1 ? p.month : p.weekday}</span>
                <span className="font-display text-xl leading-none tabular-nums">{p.day}</span>
                {isToday && <span className={`absolute bottom-1 h-1 w-1 rounded-full ${on ? "bg-black" : "bg-red-500"}`} aria-hidden />}
              </Link>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={() => nudge(1)} className={arrow} aria-label="Later dates">›</button>
      <button
        type="button"
        onClick={() => { setYm(toYearMonth(viewing)); setOpen((o) => !o); }}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`flex h-14 shrink-0 items-center gap-2 border-2 px-3 text-xs font-black uppercase tracking-widest transition-colors ${open ? "border-red-500 bg-red-500 text-black" : "border-zinc-100 hover:bg-zinc-100 hover:text-black"}`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><rect x="3" y="5" width="18" height="16" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
        <span className="hidden sm:inline">Calendar</span>
      </button>

      {open && (
        <div role="dialog" aria-label="Pick a date" className="slide-in absolute right-0 top-full z-30 mt-2 w-[19.5rem] border-2 border-zinc-100 bg-[#0a0a0a] p-3 shadow-[8px_8px_0_#ff2d2d]">
          <div className="mb-3 flex items-center justify-between gap-1">
            <button type="button" onClick={() => setYm(shiftMonth(ym, -12))} className="px-1.5 text-zinc-500 hover:text-red-500" aria-label="Previous year">«</button>
            <button type="button" onClick={() => setYm(shiftMonth(ym, -1))} className="px-1.5 text-lg font-black hover:text-red-500" aria-label="Previous month">‹</button>
            <span className="flex-1 text-center font-display text-sm uppercase tracking-tight" aria-live="polite">{monthLabel(ym)}</span>
            <button type="button" onClick={() => setYm(shiftMonth(ym, 1))} className="px-1.5 text-lg font-black hover:text-red-500" aria-label="Next month">›</button>
            <button type="button" onClick={() => setYm(shiftMonth(ym, 12))} className="px-1.5 text-zinc-500 hover:text-red-500" aria-label="Next year">»</button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((w, i) => <span key={i} className="pb-1 text-[10px] font-black text-zinc-500">{w}</span>)}
            {monthMatrix(ym).flat().map((d, i) =>
              d ? (
                <Link
                  key={d}
                  href={href(d)}
                  scroll={false}
                  onClick={() => setOpen(false)}
                  aria-current={d === viewing ? "date" : undefined}
                  aria-label={parts(d).full}
                  className={`grid h-9 place-items-center text-sm font-bold tabular-nums transition-colors ${d === viewing ? "bg-red-500 text-black" : d === today ? "border border-red-500 text-red-500 hover:bg-red-500 hover:text-black" : "hover:bg-zinc-100 hover:text-black"}`}
                >
                  {Number(d.slice(8))}
                </Link>
              ) : (
                <span key={`e${i}`} />
              ),
            )}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-zinc-800 pt-3 text-xs font-black uppercase tracking-widest">
            <Link href={`/${leagueId}`} scroll={false} onClick={() => setOpen(false)} className="text-red-500 hover:text-zinc-100">Today</Link>
            <button type="button" onClick={() => setOpen(false)} className="text-zinc-500 hover:text-zinc-100">Close</button>
          </div>
        </div>
      )}
    </nav>
  );
}
