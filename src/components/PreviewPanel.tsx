import type { Preview } from "@/lib/providers/types";

const RESULT = { W: "bg-emerald-500", L: "bg-rose-500", D: "bg-zinc-400", T: "bg-zinc-400" } as const;
const STATUS = (s: string) => (/^out|reserve/i.test(s) ? "text-rose-500" : /doubtful/i.test(s) ? "text-orange-500" : /question/i.test(s) ? "text-amber-500" : "text-zinc-500");
const MAX_INJURIES = 5;

export default function PreviewPanel({ preview }: { preview?: Preview }) {
  if (!preview) return null;
  const { form, injuries, series } = preview;
  return (
    <section className="space-y-3 text-sm">
      <h2 className="font-display text-xl uppercase tracking-tight">Preview</h2>
      <div className="space-y-4 border-2 border-zinc-800 p-4">
        {series && <p><span className="text-zinc-500">{series.title}:</span> {series.summary}</p>}
        {form.length > 0 && (
          <div>
            <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">Last 5</p>
            <ul className="space-y-1.5">
              {form.map((t) => (
                <li key={t.team} className="flex items-center gap-3">
                  <span className="w-10 font-medium">{t.team}</span>
                  <span className="flex gap-1.5">
                    {t.results.map((r, i) => (
                      <span
                        key={i}
                        title={`${r.result} ${r.score} ${r.atVs} ${r.opponent}`.trim()}
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-semibold text-white ${RESULT[r.result as keyof typeof RESULT] ?? "bg-zinc-400"}`}
                      >
                        {r.result || "–"}
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {injuries.length > 0 && (
          <div>
            <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">Injuries</p>
            <div className="space-y-2">
              {injuries.map((t) => (
                <div key={t.team}>
                  <p className="font-medium">{t.team}</p>
                  <ul className="text-zinc-600 dark:text-zinc-400">
                    {t.items.slice(0, MAX_INJURIES).map((i) => (
                      <li key={i.name} className="flex justify-between gap-3">
                        <span className="truncate">{i.name}{i.position && <span className="ml-1.5 text-xs text-zinc-500">{i.position}</span>}</span>
                        <span className={`shrink-0 text-xs ${STATUS(i.status)}`}>{i.status}</span>
                      </li>
                    ))}
                  </ul>
                  {t.items.length > MAX_INJURIES && <p className="text-xs text-zinc-500">+{t.items.length - MAX_INJURIES} more</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
