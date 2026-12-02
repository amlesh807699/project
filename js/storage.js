(function (root, factory) {
  const dataMod =
    typeof require === "function" ? require("./data.js") : root.ProdeskAmenities.data;
  const api = factory(dataMod);
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.ProdeskAmenities = Object.assign(root.ProdeskAmenities || {}, { storage: api });
})(typeof globalThis !== "undefined" ? globalThis : window, function (dataMod) {
  "use strict";

  const STORAGE_KEY = "prodesk_hotel_amenities_v1";

  function getDefaultStorage() {
    try {
      if (typeof globalThis !== "undefined" && globalThis.localStorage) {
        return globalThis.localStorage;
      }
      if (typeof window !== "undefined" && window.localStorage) {
        return window.localStorage;
      }
    } catch (_err) {
      return null;
    }
    return null;
  }

  function isValidAmenityRecord(record) {
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      return false;
    }
    return (
      typeof record.id === "string" &&
      record.id.trim().length > 0 &&
      typeof record.name === "string" &&
      typeof record.sku === "string" &&
      typeof record.category === "string" &&
      Number.isInteger(record.stock) &&
      record.stock >= 0 &&
      Number.isInteger(record.minStock) &&
      record.minStock >= 0 &&
      dataMod.STATUSES.includes(record.status)
    );
  }

  function saveAmenities(items, storageOverride) {
    const storage = storageOverride !== undefined ? storageOverride : getDefaultStorage();
    if (!storage || typeof storage.setItem !== "function") {
      return {
        ok: false,
        error: "Browser localStorage is unavailable. Changes are kept in memory for this session.",
      };
    }

    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(items));
      return { ok: true, error: null };
    } catch (err) {
      return {
        ok: false,
        error:
          (err && err.message) ||
          "Unable to write to localStorage. Changes remain in memory.",
      };
    }
  }

  function loadAmenities(storageOverride) {
    const storage = storageOverride !== undefined ? storageOverride : getDefaultStorage();
    if (!storage || typeof storage.getItem !== "function") {
      return {
        items: dataMod.cloneInitialAmenities(),
        recoveredFromCorruption: false,
        storageError: "Browser localStorage is unavailable. Running in temporary memory mode.",
      };
    }

    let raw = null;
    try {
      raw = storage.getItem(STORAGE_KEY);
    } catch (err) {
      return {
        items: dataMod.cloneInitialAmenities(),
        recoveredFromCorruption: false,
        storageError:
          (err && err.message) || "Unable to read from localStorage. Loaded demo data.",
      };
    }

    if (raw === null || raw === "") {
      const seed = dataMod.cloneInitialAmenities();
      const saveRes = saveAmenities(seed, storage);
      return {
        items: seed,
        recoveredFromCorruption: false,
        storageError: saveRes.ok ? null : saveRes.error,
      };
    }

    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || !parsed.every(isValidAmenityRecord)) {
        throw new Error("Stored amenities schema is invalid.");
      }
      return {
        items: parsed.map((item) => ({ ...item })),
        recoveredFromCorruption: false,
        storageError: null,
      };
    } catch (_err) {
      const fallback = dataMod.cloneInitialAmenities();
      const saveRes = saveAmenities(fallback, storage);
      return {
        items: fallback,
        recoveredFromCorruption: true,
        storageError: saveRes.ok ? null : saveRes.error,
      };
    }
  }

  function resetAmenities(storageOverride) {
    const seed = dataMod.cloneInitialAmenities();
    const saveRes = saveAmenities(seed, storageOverride);
    return {
      items: seed,
      ok: saveRes.ok,
      error: saveRes.error,
    };
  }

  return {
    STORAGE_KEY,
    isValidAmenityRecord,
    loadAmenities,
    saveAmenities,
    resetAmenities,
  };
});
