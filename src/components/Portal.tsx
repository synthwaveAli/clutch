"use client";
import { createPortal } from "react-dom";
import { useHydrated } from "@/lib/useHydrated";

/** Renders children straight into <body>. Full-screen flows use it so no ancestor's transform/animation can re-anchor `position: fixed`. */
export default function Portal({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  return hydrated ? createPortal(children, document.body) : null;
}
