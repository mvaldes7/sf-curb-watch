import { describe, expect, it } from "vitest";
import { LEGACY_CAR_KEY, NEW_CAR_KEY, migrateLegacyStorage } from "../src/lib/storage-migration";

class MemoryStorage {
  map = new Map<string, string>();
  writes = 0;
  getItem(k: string) { return this.map.has(k) ? this.map.get(k)! : null; }
  setItem(k: string, v: string) { this.writes++; this.map.set(k, v); }
  removeItem(k: string) { this.map.delete(k); }
}

// A saved car pin with its alert preference, as saveCar() writes it.
const carPin = JSON.stringify({ id: 42, cnn: "1642000", side: "L", lng: -122.4955, lat: 37.7793, savedAt: 1796000000000, alert: true });
const newerPin = JSON.stringify({ id: 7, cnn: "5001000", side: "R", lng: -122.42, lat: 37.76, savedAt: 1796100000000, alert: false, alertNote: "blocked" });

describe("storage migration from SF Sweep keys", () => {
  it("maps sfsweep.car.v1 to sf-curb-watch.car.v1", () => {
    expect(LEGACY_CAR_KEY).toBe("sfsweep.car.v1");
    expect(NEW_CAR_KEY).toBe("sf-curb-watch.car.v1");
  });

  it("copies a saved car pin and its alert preference to the new key, then removes the old key", () => {
    const s = new MemoryStorage();
    s.setItem(LEGACY_CAR_KEY, carPin);
    expect(migrateLegacyStorage(s)).toEqual([NEW_CAR_KEY]);
    expect(s.getItem(NEW_CAR_KEY)).toBe(carPin);
    expect(JSON.parse(s.getItem(NEW_CAR_KEY)!).alert).toBe(true);
    expect(s.getItem(LEGACY_CAR_KEY)).toBeNull();
  });

  it("is idempotent: a second run changes nothing", () => {
    const s = new MemoryStorage();
    s.setItem(LEGACY_CAR_KEY, carPin);
    migrateLegacyStorage(s);
    const before = new Map(s.map);
    const writes = s.writes;
    expect(migrateLegacyStorage(s)).toEqual([]);
    expect(migrateLegacyStorage(s)).toEqual([]);
    expect([...s.map]).toEqual([...before]);
    expect(s.writes).toBe(writes);
  });

  it("never overwrites data already saved under the new key", () => {
    const s = new MemoryStorage();
    s.setItem(LEGACY_CAR_KEY, carPin);
    s.setItem(NEW_CAR_KEY, newerPin);
    expect(migrateLegacyStorage(s)).toEqual([]);
    expect(s.getItem(NEW_CAR_KEY)).toBe(newerPin);
    expect(s.getItem(LEGACY_CAR_KEY)).toBeNull();
  });

  it("does nothing when there is no old key", () => {
    const s = new MemoryStorage();
    expect(migrateLegacyStorage(s)).toEqual([]);
    expect(s.map.size).toBe(0);
    s.setItem(NEW_CAR_KEY, newerPin);
    expect(migrateLegacyStorage(s)).toEqual([]);
    expect(s.getItem(NEW_CAR_KEY)).toBe(newerPin);
  });

  it("does not resurrect a car the user cleared after migrating", () => {
    const s = new MemoryStorage();
    s.setItem(LEGACY_CAR_KEY, carPin);
    migrateLegacyStorage(s);
    s.removeItem(NEW_CAR_KEY); // "I moved my car"
    migrateLegacyStorage(s);
    expect(s.getItem(NEW_CAR_KEY)).toBeNull();
  });

  it("keeps the old key if writing the new key fails", () => {
    const s = new MemoryStorage();
    s.setItem(LEGACY_CAR_KEY, carPin);
    const failing = {
      getItem: (k: string) => s.getItem(k),
      setItem: () => { throw new Error("quota"); },
      removeItem: (k: string) => s.removeItem(k),
    };
    expect(migrateLegacyStorage(failing)).toEqual([]);
    expect(s.getItem(LEGACY_CAR_KEY)).toBe(carPin);
  });
});
