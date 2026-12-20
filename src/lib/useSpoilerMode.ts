"use client";
import { createLocalStore } from "./localStore";

// When on, games involving a favorite team hide their score until tapped.
export const useSpoilerMode = createLocalStore<boolean>("clutch:spoiler-free", false);
