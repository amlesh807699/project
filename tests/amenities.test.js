import { describe, it, expect } from "vitest";
import {
  createAmenity,
  updateAmenity,
  deleteAmenity,
  adjustStock,
  changeStatus,
  getLowStockAmenities,
  getDashboardStats,
  filterAndSortAmenities,
  paginateAmenities,
} from "../js/amenities.js";

const sampleList = [
  {
    id: "a-1",
    name: "Egyptian Cotton Bath Towel",
    description: "700 GSM white bath towel",
    category: "Bath & Spa",
    sku: "BTH-001",
    stock: 42,
    minStock: 15,
    status: "Available",
    lastUpdated: "2026-11-10T09:00:00.000Z",
  },
  {
    id: "a-2",
    name: "Artisanal Lavender Soap",
    description: "Cold-pressed botanical guest soap",
    category: "Bath & Spa",
    sku: "BTH-002",
    stock: 10,
    minStock: 12,
    status: "Low Stock",
    lastUpdated: "2026-11-11T09:00:00.000Z",
  },
  {
    id: "a-3",
    name: "Nespresso Vertuo Capsules",
    description: "Assorted decaf and dark roast pods",
    category: "In-Room Dining",
    sku: "DIN-004",
    stock: 5,
    minStock: 5,
    status: "Low Stock",
    lastUpdated: "2026-11-12T09:00:00.000Z",
  },
  {
    id: "a-4",
    name: "USB-C Fast Charging Dock",
    description: "Bedside 30W multi-port dock",
    category: "Tech & Comfort",
    sku: "TCH-009",
    stock: 0,
    minStock: 4,
    status: "Unavailable",
    lastUpdated: "2026-11-09T09:00:00.000Z",
  },
];

describe("amenities.js", () => {
  it("creates a new amenity with unique ID and timestamp", () => {
    const res = createAmenity(sampleList, {
      name: "Silk Sleep Mask",
      description: "Charcoal mulberry silk eye mask",
      category: "Tech & Comfort",
      sku: "TCH-012",
      stock: 20,
      minStock: 6,
      status: "Available",
    });

    expect(res.ok).toBe(true);
    expect(res.item.id).toBeTruthy();
    expect(res.item.lastUpdated).toBeTruthy();
    expect(res.items).toHaveLength(sampleList.length + 1);
    expect(sampleList).toHaveLength(4); // immutable
  });

  it("rejects creating an amenity with duplicate SKU", () => {
    const res = createAmenity(sampleList, {
      name: "Duplicate Towel",
      description: "Test",
      category: "Bath & Spa",
      sku: "bth-001",
      stock: 10,
      minStock: 5,
      status: "Available",
    });

    expect(res.ok).toBe(false);
    expect(res.errors.sku).toBeTruthy();
    expect(res.items).toHaveLength(sampleList.length);
  });

  it("updates an existing amenity and preserves ID", () => {
    const res = updateAmenity(sampleList, "a-1", {
      name: "Egyptian Cotton Bath Sheet",
      description: "800 GSM oversized towel",
      category: "Bath & Spa",
      sku: "BTH-001",
      stock: 12,
      minStock: 15,
      status: "Available",
    });

    expect(res.ok).toBe(true);
    expect(res.item.id).toBe("a-1");
    expect(res.item.name).toBe("Egyptian Cotton Bath Sheet");
    // stock <= minStock should reflect Low Stock automatically when not Unavailable
    expect(res.item.status).toBe("Low Stock");
  });

  it("deletes an amenity by ID", () => {
    const res = deleteAmenity(sampleList, "a-2");
    expect(res.ok).toBe(true);
    expect(res.removed.id).toBe("a-2");
    expect(res.items.find((i) => i.id === "a-2")).toBeUndefined();
    expect(res.items).toHaveLength(3);
  });

  it("adjusts stock quantity and updates low-stock status automatically", () => {
    const dropRes = adjustStock(sampleList, "a-1", 10);
    expect(dropRes.ok).toBe(true);
    expect(dropRes.item.stock).toBe(10);
    expect(dropRes.item.status).toBe("Low Stock");

    const restockRes = adjustStock(dropRes.items, "a-1", 30);
    expect(restockRes.ok).toBe(true);
    expect(restockRes.item.stock).toBe(30);
    expect(restockRes.item.status).toBe("Available");

    const invalidRes = adjustStock(sampleList, "a-1", -2);
    expect(invalidRes.ok).toBe(false);
  });

  it("changes availability status explicitly", () => {
    const res = changeStatus(sampleList, "a-1", "Unavailable");
    expect(res.ok).toBe(true);
    expect(res.item.status).toBe("Unavailable");

    const bad = changeStatus(sampleList, "a-1", "Archived");
    expect(bad.ok).toBe(false);
  });

  it("identifies all low-stock items at or below minimum threshold", () => {
    const low = getLowStockAmenities(sampleList);
    expect(low.map((i) => i.id)).toEqual(["a-2", "a-3", "a-4"]);
  });

  it("computes dashboard statistics accurately", () => {
    const stats = getDashboardStats(sampleList);
    expect(stats).toEqual({
      total: 4,
      available: 1,
      lowStock: 2,
      unavailable: 1,
      totalUnits: 57,
    });
  });

  it("searches, filters, and sorts amenities", () => {
    const searched = filterAndSortAmenities(sampleList, { search: "lavender" });
    expect(searched.map((i) => i.id)).toEqual(["a-2"]);

    const byCat = filterAndSortAmenities(sampleList, { category: "Bath & Spa" });
    expect(byCat).toHaveLength(2);

    const byStatus = filterAndSortAmenities(sampleList, { status: "Low Stock" });
    expect(byStatus.map((i) => i.id)).toEqual(["a-3", "a-2"]);

    const sortedStockAsc = filterAndSortAmenities(sampleList, {
      sortBy: "stock",
      sortDir: "asc",
    });
    expect(sortedStockAsc.map((i) => i.stock)).toEqual([0, 5, 10, 42]);

    const sortedNameDesc = filterAndSortAmenities(sampleList, {
      sortBy: "name",
      sortDir: "desc",
    });
    expect(sortedNameDesc[0].id).toBe("a-4");
  });

  it("paginates amenities and clamps out-of-range pages", () => {
    const page1 = paginateAmenities(sampleList, 1, 2);
    expect(page1.items).toHaveLength(2);
    expect(page1.totalPages).toBe(2);
    expect(page1.currentPage).toBe(1);

    const clamped = paginateAmenities(sampleList, 99, 2);
    expect(clamped.currentPage).toBe(2);
    expect(clamped.items).toHaveLength(2);

    const empty = paginateAmenities([], 1, 5);
    expect(empty.items).toEqual([]);
    expect(empty.totalItems).toBe(0);
    expect(empty.totalPages).toBe(1);
    expect(empty.currentPage).toBe(1);
  });
});
