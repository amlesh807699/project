(function (root, factory) {
  const dataMod =
    typeof require === "function" ? require("./data.js") : root.ProdeskAmenities.data;
  const api = factory(dataMod);
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.ProdeskAmenities = Object.assign(root.ProdeskAmenities || {}, { validation: api });
})(typeof globalThis !== "undefined" ? globalThis : window, function (dataMod) {
  "use strict";

  const ALLOWED_STATUSES = (dataMod && dataMod.STATUSES) || [
    "Available",
    "Low Stock",
    "Unavailable",
  ];

  function sanitizeText(value) {
    if (value === null || value === undefined) {
      return "";
    }
    return String(value)
      .replace(/[\u0000-\u001F\u007F]/g, "")
      .trim();
  }

  function parseNonNegativeInteger(value) {
    if (value === null || value === undefined || value === "") {
      return { valid: false, value: null };
    }
    if (typeof value === "boolean") {
      return { valid: false, value: null };
    }
    const str = String(value).trim();
    if (!/^\d+$/.test(str)) {
      return { valid: false, value: null };
    }
    const parsed = Number(str);
    if (!Number.isSafeInteger(parsed) || parsed < 0) {
      return { valid: false, value: null };
    }
    return { valid: true, value: parsed };
  }

  function validateAmenityInput(input, existingAmenities, editingId) {
    const data = input || {};
    const list = Array.isArray(existingAmenities) ? existingAmenities : [];
    const errors = {};

    const name = sanitizeText(data.name);
    const description = sanitizeText(data.description);
    const category = sanitizeText(data.category);
    const sku = sanitizeText(data.sku).toUpperCase();
    const status = sanitizeText(data.status) || "Available";

    if (!name) {
      errors.name = "Amenity name is required.";
    } else if (name.length > 100) {
      errors.name = "Amenity name must be 100 characters or fewer.";
    }

    if (!description) {
      errors.description = "Description is required.";
    } else if (description.length > 500) {
      errors.description = "Description must be 500 characters or fewer.";
    }

    if (!category) {
      errors.category = "Please select an amenity category.";
    }

    if (!sku) {
      errors.sku = "SKU is required.";
    } else if (/\s/.test(sku)) {
      errors.sku = "SKU cannot contain spaces.";
    } else {
      const duplicate = list.find(
        (item) =>
          item &&
          item.id !== editingId &&
          String(item.sku || "").trim().toUpperCase() === sku
      );
      if (duplicate) {
        errors.sku = "SKU already exists. Each amenity must have a unique SKU.";
      }
    }

    const stockParsed = parseNonNegativeInteger(data.stock);
    if (!stockParsed.valid) {
      errors.stock = "Stock must be a valid non-negative whole number.";
    }

    const minStockParsed = parseNonNegativeInteger(data.minStock);
    if (!minStockParsed.valid) {
      errors.minStock = "Minimum stock must be a valid non-negative whole number.";
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      errors.status = "Select a valid availability status.";
    }

    const valid = Object.keys(errors).length === 0;

    return {
      valid,
      errors,
      sanitized: valid
        ? {
            name,
            description,
            category,
            sku,
            stock: stockParsed.value,
            minStock: minStockParsed.value,
            status,
          }
        : null,
    };
  }

  return {
    sanitizeText,
    parseNonNegativeInteger,
    validateAmenityInput,
  };
});
