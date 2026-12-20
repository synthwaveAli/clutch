"use client";
import { useState } from "react";

/** Round headshot; falls back to initials when there's no photo or it fails to load (common for soccer). */
export default function PlayerAvatar({ src, name, className = "h-8 w-8" }: { src?: string; name: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const base = `${className} shrink-0 rounded-full bg-zinc-900`;
  if (src && !failed) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} className={`${base} object-cover object-top`} />;
  }
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
  return <span aria-hidden className={`${base} flex items-center justify-center text-[10px] font-medium text-zinc-500`}>{initials}</span>;
}
