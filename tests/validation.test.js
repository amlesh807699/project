import { describe, it, expect } from "vitest";
import {
  sanitizeText,
  parseNonNegativeInteger,
  validateAmenityInput,
} from "../js/validation.js";

describe("validation.js", () => {
  const existing = [
    {
      id: "amn-1",
      name: "Egyptian Cotton Bath Towel",
      description: "700 GSM white bath towel",
      category: "Bath & Spa",
      sku: "BTH-001",
      stock: 40,
      minStock: 10,
      status: "Available",
      lastUpdated: "2026-11-01T10:00:00.000Z",
    },
    {
      id: "amn-2",
      name: "Artisanal Lavender Soap",
      description: "Cold-pressed 50g guest bar",
      category: "Bath & Spa",
      sku: "BTH-002",
      stock: 8,
      minStock: 15,
      status: "Low Stock",
      lastUpdated: "2026-11-01T10:00:00.000Z",
    },
  ];

  it("sanitizes control characters while keeping plain text intact", () => {
    expect(sanitizeText("  Plush Bathrobe\u0000\u0007  ")).toBe("Plush Bathrobe");
    expect(sanitizeText("<script>alert(1)</script>")).toBe("<script>alert(1)</script>");
    expect(sanitizeText(null)).toBe("");
  });

  it("validates non-negative integers strictly", () => {
    expect(parseNonNegativeInteger(0)).toEqual({ valid: true, value: 0 });
    expect(parseNonNegativeInteger("25")).toEqual({ valid: true, value: 25 });
    expect(parseNonNegativeInteger(-1)).toEqual({ valid: false, value: null });
    expect(parseNonNegativeInteger("-5")).toEqual({ valid: false, value: null });
    expect(parseNonNegativeInteger(1.5)).toEqual({ valid: false, value: null });
    expect(parseNonNegativeInteger("3.14")).toEqual({ valid: false, value: null });
    expect(parseNonNegativeInteger("")).toEqual({ valid: false, value: null });
    expect(parseNonNegativeInteger("abc")).toEqual({ valid: false, value: null });
  });

  it("rejects empty and whitespace-only required fields", () => {
    const res = validateAmenityInput(
      {
        name: "   ",
        description: "",
        category: "",
        sku: "  ",
        stock: "",
        minStock: "",
      },
      existing
    );

    expect(res.valid).toBe(false);
    expect(res.errors.name).toBeTruthy();
    expect(res.errors.description).toBeTruthy();
    expect(res.errors.category).toBeTruthy();
    expect(res.errors.sku).toBeTruthy();
    expect(res.errors.stock).toBeTruthy();
    expect(res.errors.minStock).toBeTruthy();
  });

  it("enforces case-insensitive unique SKU on creation", () => {
    const res = validateAmenityInput(
      {
        name: "Hand Towel",
        description: "Soft cotton towel",
        category: "Bath & Spa",
        sku: "bth-001",
        stock: 20,
        minStock: 5,
        status: "Available",
      },
      existing
    );

    expect(res.valid).toBe(false);
    expect(res.errors.sku).toMatch(/unique|exists|already/i);
  });

  it("allows keeping own SKU when editing, but rejects another item's SKU", () => {
    const sameSkuEdit = validateAmenityInput(
      {
        name: "Egyptian Cotton Bath Towel",
        description: "Updated 750 GSM towel",
        category: "Bath & Spa",
        sku: "BTH-001",
        stock: 45,
        minStock: 10,
        status: "Available",
      },
      existing,
      "amn-1"
    );
    expect(sameSkuEdit.valid).toBe(true);

    const conflictEdit = validateAmenityInput(
      {
        name: "Egyptian Cotton Bath Towel",
        description: "Updated 750 GSM towel",
        category: "Bath & Spa",
        sku: "BTH-002",
        stock: 45,
        minStock: 10,
        status: "Available",
      },
      existing,
      "amn-1"
    );
    expect(conflictEdit.valid).toBe(false);
    expect(conflictEdit.errors.sku).toBeTruthy();
  });

  it("rejects negative or decimal stock and minimum stock", () => {
    const res = validateAmenityInput(
      {
        name: "Slippers",
        description: "Waffle weave slippers",
        category: "Tech & Comfort",
        sku: "CMF-010",
        stock: -3,
        minStock: 2.5,
        status: "Available",
      },
      existing
    );

    expect(res.valid).toBe(false);
    expect(res.errors.stock).toBeTruthy();
    expect(res.errors.minStock).toBeTruthy();
  });

  it("accepts valid amenity input and normalizes SKU/fields", () => {
    const res = validateAmenityInput(
      {
        name: "  Espresso Pods  ",
        description: "  Single-origin dark roast capsules  ",
        category: "In-Room Dining",
        sku: "  din-101 ",
        stock: "30",
        minStock: "12",
        status: "Available",
      },
      existing
    );

    expect(res.valid).toBe(true);
    expect(res.errors).toEqual({});
    expect(res.sanitized.name).toBe("Espresso Pods");
    expect(res.sanitized.sku).toBe("DIN-101");
    expect(res.sanitized.stock).toBe(30);
    expect(res.sanitized.minStock).toBe(12);
  });
});
