import type { AppData } from "../types";
import { createSeedData } from "../data/seed";

const KEY = "crust-me-data-v1";

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const seed = createSeedData();
      localStorage.setItem(KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as AppData;
  } catch {
    const seed = createSeedData();
    localStorage.setItem(KEY, JSON.stringify(seed));
    return seed;
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function resetToSeed(): AppData {
  const seed = createSeedData();
  localStorage.setItem(KEY, JSON.stringify(seed));
  return seed;
}
