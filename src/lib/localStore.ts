"use client";
import { useCallback, useSyncExternalStore } from "react";

// A tiny localStorage-backed store usable with useSyncExternalStore.
// Values are cached by raw string so getSnapshot returns a stable reference.
export function createLocalStore<T>(key: string, fallback: T) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null = null;
  let cachedVal: T = fallback;

  const read = (): T => {
    const raw = localStorage.getItem(key);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      try {
        cachedVal = raw === null ? fallback : (JSON.parse(raw) as T);
      } catch {
        cachedVal = fallback;
      }
    }
    return cachedVal;
  };

  const subscribe = (cb: () => void) => {
    listeners.add(cb);
    window.addEventListener("storage", cb);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", cb);
    };
  };

  const write = (next: T) => {
    localStorage.setItem(key, JSON.stringify(next));
    listeners.forEach((l) => l());
  };

  return function useLocalStore() {
    const value = useSyncExternalStore(subscribe, read, () => fallback);
    const set = useCallback((next: T | ((prev: T) => T)) => {
      write(typeof next === "function" ? (next as (p: T) => T)(read()) : next);
    }, []);
    return [value, set] as const;
  };
}
