(function (root, factory) {
  const dataMod =
    typeof require === "function" ? require("./data.js") : root.ProdeskAmenities.data;
  const valMod =
    typeof require === "function"
      ? require("./validation.js")
      : root.ProdeskAmenities.validation;
  const api = factory(dataMod, valMod);
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.ProdeskAmenities = Object.assign(root.ProdeskAmenities || {}, { amenities: api });
})(typeof globalThis !== "undefined" ? globalThis : window, function (dataMod, valMod) {
  "use strict";

  function generateId() {
    if (
      typeof globalThis !== "undefined" &&
      globalThis.crypto &&
      typeof globalThis.crypto.randomUUID === "function"
    ) {
      return "amn-" + globalThis.crypto.randomUUID().slice(0, 8);
    }
    return (
      "amn-" +
      Date.now().toString(36) +
      "-" +
      Math.random().toString(36).slice(2, 7)
    );
  }

  function deriveStatus(stock, minStock, requestedStatus) {
    if (requestedStatus === "Unavailable") {
      return "Unavailable";
    }
    if (stock <= minStock) {
      return "Low Stock";
    }
    return "Available";
  }

  function isLowStock(amenity) {
    return Boolean(amenity && Number.isFinite(amenity.stock) && amenity.stock <= amenity.minStock);
  }

  function createAmenity(list, input) {
    const current = Array.isArray(list) ? list : [];
    const validation = valMod.validateAmenityInput(input, current, null);
    if (!validation.valid) {
      return {
        ok: false,
        item: null,
        items: current,
        errors: validation.errors,
      };
    }

    const s = validation.sanitized;
    const item = {
      id: generateId(),
      name: s.name,
      description: s.description,
      category: s.category,
      sku: s.sku,
      stock: s.stock,
      minStock: s.minStock,
      status: deriveStatus(s.stock, s.minStock, s.status),
      lastUpdated: new Date().toISOString(),
    };

    return {
      ok: true,
      item,
      items: [item, ...current],
      errors: {},
    };
  }

  function updateAmenity(list, id, input) {
    const current = Array.isArray(list) ? list : [];
    const index = current.findIndex((item) => item.id === id);
    if (index === -1) {
      return {
        ok: false,
        item: null,
        items: current,
        errors: { general: "Amenity not found." },
      };
    }

    const validation = valMod.validateAmenityInput(input, current, id);
    if (!validation.valid) {
      return {
        ok: false,
        item: null,
        items: current,
        errors: validation.errors,
      };
    }

    const s = validation.sanitized;
    const updatedItem = {
      ...current[index],
      name: s.name,
      description: s.description,
      category: s.category,
      sku: s.sku,
      stock: s.stock,
      minStock: s.minStock,
      status: deriveStatus(s.stock, s.minStock, s.status),
      lastUpdated: new Date().toISOString(),
    };

    const nextItems = current.map((item, idx) => (idx === index ? updatedItem : item));

    return {
      ok: true,
      item: updatedItem,
      items: nextItems,
      errors: {},
    };
  }

  function deleteAmenity(list, id) {
    const current = Array.isArray(list) ? list : [];
    const removed = current.find((item) => item.id === id) || null;
    if (!removed) {
      return { ok: false, removed: null, items: current };
    }
    return {
      ok: true,
      removed,
      items: current.filter((item) => item.id !== id),
    };
  }

  function adjustStock(list, id, nextStockRaw) {
    const current = Array.isArray(list) ? list : [];
    const parsed = valMod.parseNonNegativeInteger(nextStockRaw);
    if (!parsed.valid) {
      return {
        ok: false,
        item: null,
        items: current,
        error: "Stock must be a valid non-negative integer.",
      };
    }

    const target = current.find((item) => item.id === id);
    if (!target) {
      return { ok: false, item: null, items: current, error: "Amenity not found." };
    }

    const updatedItem = {
      ...target,
      stock: parsed.value,
      status: deriveStatus(parsed.value, target.minStock, target.status),
      lastUpdated: new Date().toISOString(),
    };

    return {
      ok: true,
      item: updatedItem,
      items: current.map((item) => (item.id === id ? updatedItem : item)),
      error: null,
    };
  }

  function changeStatus(list, id, nextStatus) {
    const current = Array.isArray(list) ? list : [];
    if (!dataMod.STATUSES.includes(nextStatus)) {
      return { ok: false, item: null, items: current, error: "Invalid status value." };
    }

    const target = current.find((item) => item.id === id);
    if (!target) {
      return { ok: false, item: null, items: current, error: "Amenity not found." };
    }

    const updatedItem = {
      ...target,
      status: nextStatus,
      lastUpdated: new Date().toISOString(),
    };

    return {
      ok: true,
      item: updatedItem,
      items: current.map((item) => (item.id === id ? updatedItem : item)),
      error: null,
    };
  }

  function getLowStockAmenities(list) {
    const current = Array.isArray(list) ? list : [];
    return current.filter(isLowStock);
  }

  function getDashboardStats(list) {
    const current = Array.isArray(list) ? list : [];
    return current.reduce(
      (acc, item) => {
        acc.total += 1;
        acc.totalUnits += Number(item.stock) || 0;
        if (item.status === "Available") {
          acc.available += 1;
        } else if (item.status === "Low Stock") {
          acc.lowStock += 1;
        } else if (item.status === "Unavailable") {
          acc.unavailable += 1;
        }
        return acc;
      },
      { total: 0, available: 0, lowStock: 0, unavailable: 0, totalUnits: 0 }
    );
  }

  function filterAndSortAmenities(list, options) {
    const current = Array.isArray(list) ? list : [];
    const opts = options || {};
    const search = valMod.sanitizeText(opts.search || "").toLowerCase();
    const category = opts.category && opts.category !== "all" ? opts.category : "";
    const status = opts.status && opts.status !== "all" ? opts.status : "";
    const lowStockOnly = Boolean(opts.lowStockOnly);
    const sortBy = opts.sortBy || "lastUpdated";
    const sortDir = opts.sortDir === "asc" ? 1 : -1;

    const filtered = current.filter((item) => {
      if (lowStockOnly && !isLowStock(item)) {
        return false;
      }
      if (category && item.category !== category) {
        return false;
      }
      if (status && item.status !== status) {
        return false;
      }
      if (search) {
        const haystack = [item.name, item.description, item.sku, item.category]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(search)) {
          return false;
        }
      }
      return true;
    });

    const sorted = filtered.slice().sort((a, b) => {
      if (sortBy === "stock" || sortBy === "minStock") {
        return ((a[sortBy] || 0) - (b[sortBy] || 0)) * sortDir;
      }
      if (sortBy === "lastUpdated") {
        const timeA = Date.parse(a.lastUpdated || "") || 0;
        const timeB = Date.parse(b.lastUpdated || "") || 0;
        return (timeA - timeB) * sortDir;
      }
      const valA = String(a[sortBy] || "").toLowerCase();
      const valB = String(b[sortBy] || "").toLowerCase();
      return valA.localeCompare(valB) * sortDir;
    });

    return sorted;
  }

  function paginateAmenities(list, page, pageSize) {
    const current = Array.isArray(list) ? list : [];
    const size = Math.max(1, Number(pageSize) || 6);
    const totalItems = current.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / size));
    const requested = Math.max(1, Number(page) || 1);
    const currentPage = Math.min(requested, totalPages);
    const startIndex = (currentPage - 1) * size;
    const endIndex = Math.min(startIndex + size, totalItems);

    return {
      items: current.slice(startIndex, endIndex),
      totalItems,
      totalPages,
      currentPage,
      pageSize: size,
      startIndex: totalItems === 0 ? 0 : startIndex + 1,
      endIndex,
    };
  }

  return {
    generateId,
    deriveStatus,
    isLowStock,
    createAmenity,
    updateAmenity,
    deleteAmenity,
    adjustStock,
    changeStatus,
    getLowStockAmenities,
    getDashboardStats,
    filterAndSortAmenities,
    paginateAmenities,
  };
});
