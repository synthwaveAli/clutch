import type { FireTier } from "@/lib/excitement";

/** An animated flame. "hot" is bigger and brighter than "good". Decorative; pair it with a text label. */
export default function Fire({ tier, className = "" }: { tier: FireTier; className?: string }) {
  const hot = tier === "hot";
  return (
    <svg
      viewBox="0 0 24 32"
      aria-hidden
      className={`fire ${hot ? "fire-hot h-7 w-5" : "fire-good h-5 w-4"} inline-block shrink-0 ${className}`}
    >
      <path className="fire-outer" d="M12 1c1 5 7 8 7 16a7 7 0 0 1-14 0c0-3 1.5-5 3-6.5C8.5 13 10 12 10 9c0-3 1-5 2-8Z" fill={hot ? "#ff4d1a" : "#ff8a1a"} />
      <path className="fire-inner" d="M12 14c.6 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-2 1-3 2-4 .3 1.2 1 1.7 1.6 1.7C11.2 18 11.6 16.5 12 14Z" fill="#ffd23f" />
    </svg>
  );
}
