"use client";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
/** False on the server and during hydration, true once on the client (when localStorage stores can be trusted). */
export const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);
