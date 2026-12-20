"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const KEYS = ["clutch:onboarded", "clutch:favorites", "clutch:players", "clutch:spoiler-free"];

/** Presenting? Opening /demo wipes this browser's saved picks and starts the real first-visit flow. */
export default function DemoReset() {
  const router = useRouter();
  useEffect(() => {
    KEYS.forEach((k) => localStorage.removeItem(k));
    router.replace("/");
  }, [router]);
  return <p className="text-zinc-500">Starting fresh…</p>;
}
