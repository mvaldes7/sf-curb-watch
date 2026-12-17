/** Parked car, stored only on this device (localStorage). */
import { LEGACY_CAR_KEY, migrateLegacyStorage } from "./storage-migration";

export interface Car {
  id: number; cnn: string; side: "L" | "R"; lng: number; lat: number; savedAt: number;
  alert?: boolean; alertError?: string; alertNote?: "blocked";
}
export const CAR_KEY = "sf-curb-watch.car.v1";
/** Run once on app load, before anything reads the parked car, so a car saved under the SF Sweep key is kept. */
export function migrateStorage(): string[] {
  try { return migrateLegacyStorage(localStorage); } catch { return []; }
}
export function loadCar(): Car | null {
  try {
    migrateStorage();
    const v = localStorage.getItem(CAR_KEY);
    return v ? (JSON.parse(v) as Car) : null;
  } catch { return null; }
}
export function saveCar(c: Car) {
  migrateStorage();
  try { localStorage.setItem(CAR_KEY, JSON.stringify(c)); } catch { /* storage unavailable; the car stays in memory only */ }
}
export function clearCar() {
  try { localStorage.removeItem(CAR_KEY); localStorage.removeItem(LEGACY_CAR_KEY); } catch { /* storage unavailable */ }
}
