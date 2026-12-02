import { describe, it, expect } from "vitest";
import {
  STORAGE_KEY,
  loadAmenities,
  saveAmenities,
  resetAmenities,
} from "../js/storage.js";
import { INITIAL_AMENITIES } from "../js/data.js";

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

describe("storage.js", () => {
  it("seeds initial demo data when storage is empty", () => {
    const mockStorage = createMemoryStorage();
    const res = loadAmenities(mockStorage);

    expect(res.recoveredFromCorruption).toBe(false);
    expect(res.storageError).toBeNull();
    expect(res.items.length).toBe(INITIAL_AMENITIES.length);
    expect(mockStorage.getItem(STORAGE_KEY)).toBeTruthy();
  });

  it("persists and reloads amenities accurately", () => {
    const mockStorage = createMemoryStorage();
    const custom = [
      {
        id: "custom-1",
        name: "Chamomile Tea Tin",
        description: "Organic loose leaf",
        category: "In-Room Dining",
        sku: "DIN-999",
        stock: 15,
        minStock: 5,
        status: "Available",
        lastUpdated: "2026-11-15T12:00:00.000Z",
      },
    ];

    const saveRes = saveAmenities(custom, mockStorage);
    expect(saveRes).toEqual({ ok: true, error: null });

    const loadRes = loadAmenities(mockStorage);
    expect(loadRes.items).toEqual(custom);
    expect(loadRes.recoveredFromCorruption).toBe(false);
  });

  it("recovers gracefully with demo data when stored JSON is corrupted", () => {
    const mockStorage = createMemoryStorage({
      [STORAGE_KEY]: "{not valid json!!",
    });

    const res = loadAmenities(mockStorage);
    expect(res.recoveredFromCorruption).toBe(true);
    expect(res.items.length).toBe(INITIAL_AMENITIES.length);
    expect(JSON.parse(mockStorage.getItem(STORAGE_KEY))).toHaveLength(
      INITIAL_AMENITIES.length
    );
  });

  it("recovers gracefully when stored JSON has invalid schema", () => {
    const mockStorage = createMemoryStorage({
      [STORAGE_KEY]: JSON.stringify({ unexpected: true }),
    });

    const res = loadAmenities(mockStorage);
    expect(res.recoveredFromCorruption).toBe(true);
    expect(res.items.length).toBe(INITIAL_AMENITIES.length);
  });

  it("handles storage read/write exceptions without losing in-memory resilience", () => {
    const failingStorage = {
      getItem() {
        throw new Error("SecurityError: storage disabled");
      },
      setItem() {
        throw new Error("QuotaExceededError");
      },
    };

    const loadRes = loadAmenities(failingStorage);
    expect(loadRes.items.length).toBe(INITIAL_AMENITIES.length);
    expect(loadRes.storageError).toBeTruthy();

    const saveRes = saveAmenities(loadRes.items, failingStorage);
    expect(saveRes.ok).toBe(false);
    expect(saveRes.error).toBeTruthy();
  });

  it("resets storage back to initial demo data", () => {
    const mockStorage = createMemoryStorage({
      [STORAGE_KEY]: JSON.stringify([]),
    });

    const res = resetAmenities(mockStorage);
    expect(res.ok).toBe(true);
    expect(res.items.length).toBe(INITIAL_AMENITIES.length);
  });
});
