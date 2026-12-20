"use client";
import { createLocalStore } from "./localStore";

// Set once the visitor has finished or skipped the team picker.
export const useOnboarded = createLocalStore<boolean>("clutch:onboarded", false);
