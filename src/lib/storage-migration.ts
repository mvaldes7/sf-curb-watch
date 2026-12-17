/**
 * One-time move of on-device data from the SF Sweep key names to the SF Curb Watch key names.
 * The only localStorage key the app has ever written is the parked car (with its alert preference).
 * There are no sessionStorage, IndexedDB or cookie names to migrate.
 */
export const LEGACY_CAR_KEY = "sfsweep.car.v1";
export const NEW_CAR_KEY = "sf-curb-watch.car.v1";

/** Old key -> new key. */
export const STORAGE_KEY_MIGRATIONS: ReadonlyArray<readonly [string, string]> = [
  [LEGACY_CAR_KEY, NEW_CAR_KEY],
];

/**
 * For each pair: if the old key exists and the new key does not, copy the old value to the new key,
 * then remove the old key. If the new key already has a value, it is kept and the old key is dropped.
 * Idempotent: a second run finds no old keys and changes nothing. Returns the new keys that were written.
 */
export function migrateLegacyStorage(storage: Pick<Storage, "getItem" | "setItem" | "removeItem">): string[] {
  const moved: string[] = [];
  for (const [oldKey, newKey] of STORAGE_KEY_MIGRATIONS) {
    try {
      const oldValue = storage.getItem(oldKey);
      if (oldValue === null) continue;
      if (storage.getItem(newKey) === null) {
        storage.setItem(newKey, oldValue);
        moved.push(newKey);
      }
      storage.removeItem(oldKey);
    } catch { /* storage full or blocked: leave the old key so a later load can retry */ }
  }
  return moved;
}
