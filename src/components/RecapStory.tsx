"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Story } from "@/lib/recapStory";
import { RECAP_EVENT } from "./RecapButton";

const MESSAGES: Record<string, string> = {
  "no-key": "AI recaps aren't set up on this server, so here are the key scoring moments instead.",
  "rate-limited": "Too many requests. Try again in a minute. Showing key moments for now.",
  busy: "The recap service is busy. Showing key moments for now.",
};
const STEPS = ["Reading the plays", "Finding the turning points", "Writing the story"];

type View = { status: "idle" } | { status: "loading" } | { status: "ready"; story: Story; ai: boolean; note?: string };

/** Fades/slides an element in the first time it scrolls into view. */
function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`transition-all duration-700 ease-[cubic-bezier(.2,.9,.2,1)] ${seen ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"} ${className}`}>{children}</div>;
}

function Loading() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1600);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="relative space-y-6 pl-8" role="status" aria-live="polite">
      <div className="line-grow absolute bottom-2 left-[11px] top-2 w-0.5 origin-top bg-red-500/50" aria-hidden />
      {[0, 1, 2].map((i) => (
        <div key={i} className="slide-in relative" style={{ "--d": `${i * 200}ms` } as React.CSSProperties}>
          <span className="absolute -left-8 top-1 h-6 w-6 animate-pulse rounded-full border-2 border-red-500 bg-[#0a0a0a]" style={{ animationDelay: `${i * 300}ms` }} />
          <div className="mb-2 h-4 w-24 animate-pulse bg-zinc-800" />
          <div className="h-6 animate-pulse bg-zinc-800" style={{ width: `${70 - i * 12}%` }} />
        </div>
      ))}
      <p className="text-xs font-black uppercase tracking-widest text-red-500">{STEPS[step]}…</p>
    </div>
  );
}

/** "Game story": opens when the recap button is pressed, then scrolls into view and animates in. */
export default function RecapStory({ league, id, live, fallback }: { league: string; id: string; live: boolean; fallback: Story }) {
  const [view, setView] = useState<View>({ status: "idle" });
  const box = useRef<HTMLElement>(null);
  const busy = useRef(false);
  const status = view.status;

  const run = useCallback(async (force = false) => {
    if (busy.current) return;
    busy.current = true;
    setView({ status: "loading" });
    const started = Date.now();
    let next: View;
    try {
      const res = await fetch(`/api/recap/${league}/${id}${force ? "?fresh=1" : ""}`);
      const data = await res.json();
      next = res.ok && data.story
        ? { status: "ready", story: data.story as Story, ai: true }
        : { status: "ready", story: fallback, ai: false, note: MESSAGES[data.error] ?? "Couldn't write the AI recap. Showing key moments instead." };
    } catch {
      next = { status: "ready", story: fallback, ai: false, note: "Couldn't reach the server. Showing key moments instead." };
    }
    // Let the loading animation breathe so the reveal never feels like a flash.
    await new Promise((r) => setTimeout(r, Math.max(0, 1200 - (Date.now() - started))));
    busy.current = false;
    setView(next);
  }, [league, id, fallback]);

  useEffect(() => {
    const open = () => {
      box.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      if (status !== "loading") run();
    };
    window.addEventListener(RECAP_EVENT, open);
    return () => window.removeEventListener(RECAP_EVENT, open);
  }, [run, status]);

  if (status === "idle") return <section ref={box} id="recap" aria-hidden />;

  const story = view.status === "ready" ? view.story : null;
  return (
    <section ref={box} id="recap" className="slide-in relative scroll-mt-4 overflow-hidden border-2 border-red-500 p-5 sm:p-8" aria-label="Game story" aria-live="polite">
      <div className="mb-6 flex items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-red-500"><span aria-hidden>✦</span> {live ? "Live catch-up" : "Game story"}</p>
        {view.status === "ready" && <span className="border border-zinc-700 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-zinc-400">{view.ai ? "Written by AI" : "Key moments"}</span>}
      </div>

      {view.status === "loading" && <Loading />}

      {story && (
        <>
          {story.headline && (
            <h2 className="mb-4 font-display text-3xl uppercase leading-[.95] tracking-tighter sm:text-6xl">
              {story.headline.split(" ").map((w, i) => (
                <span key={i} className="slide-in mr-[.25em] inline-block" style={{ "--d": `${i * 70}ms` } as React.CSSProperties}>{w}</span>
              ))}
            </h2>
          )}
          {story.summary && <p className="slide-in max-w-prose text-base leading-relaxed text-zinc-300" style={{ "--d": "300ms" } as React.CSSProperties}>{story.summary}</p>}
          {view.status === "ready" && view.note && <p className="mt-3 text-sm text-amber-400">{view.note}</p>}

          {story.moments.length > 0 && (
            <ol className="relative mt-8 space-y-7 pl-8">
              <div className="line-grow absolute bottom-2 left-[11px] top-2 w-0.5 origin-top bg-gradient-to-b from-red-500 to-red-500/10" aria-hidden />
              {story.moments.map((m, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-8 top-1 grid h-6 w-6 place-items-center rounded-full border-2 border-red-500 bg-[#0a0a0a]"><span className="h-2 w-2 rounded-full bg-red-500" /></span>
                  <Reveal>
                    {m.when && <span className="mb-1.5 inline-block bg-red-500 px-2 py-0.5 text-[11px] font-black uppercase tracking-widest text-black">{m.when}</span>}
                    <p className="font-display text-xl uppercase leading-tight tracking-tight sm:text-2xl">{m.title}</p>
                    {m.text && <p className="mt-1 max-w-prose text-sm leading-relaxed text-zinc-400">{m.text}</p>}
                  </Reveal>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-4">
            <p className="text-xs text-zinc-500">{view.status === "ready" && view.ai ? "Written by AI from the play-by-play; it can make mistakes." : "Built from the play-by-play feed."}</p>
            <button type="button" onClick={() => run(true)} className="text-xs font-black uppercase tracking-widest text-red-500 hover:text-zinc-100">↻ {live ? "Update" : "Regenerate"}</button>
          </div>
        </>
      )}
    </section>
  );
}
