"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Re-runs the server component on an interval; pass null to stay idle (see lib/refresh.ts).
export default function LiveRefresh({ everyMs }: { everyMs: number | null }) {
  const router = useRouter();
  useEffect(() => {
    if (everyMs === null) return;
    const t = setInterval(() => router.refresh(), everyMs);
    return () => clearInterval(t);
  }, [everyMs, router]);
  return null;
}
