import { statusTone } from "@/lib/playerStatus";

const TONE = {
  active: { dot: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400" },
  out: { dot: "bg-rose-500", text: "text-rose-600 dark:text-rose-400" },
  questionable: { dot: "bg-amber-500", text: "text-amber-600 dark:text-amber-400" },
} as const;

/** Availability: green Active, red Out (and IR/suspended), amber for day-to-day and questionable. */
export default function StatusBadge({ status, note }: { status?: string; note?: string }) {
  const label = status || "Active";
  const t = TONE[statusTone(status)];
  return (
    <span title={note} className={`inline-flex shrink-0 items-center gap-1 text-xs font-medium ${t.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} aria-hidden />
      {label}
    </span>
  );
}
