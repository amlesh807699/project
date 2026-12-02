(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.ProdeskAmenities = Object.assign(root.ProdeskAmenities || {}, { data: api });
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  const CATEGORIES = Object.freeze([
    "Bath & Spa",
    "Bedding & Linen",
    "In-Room Dining",
    "Tech & Comfort",
    "Housekeeping",
    "Guest Welcome",
  ]);

  const STATUSES = Object.freeze(["Available", "Low Stock", "Unavailable"]);

  const INITIAL_AMENITIES = Object.freeze([
    {
      id: "amn-101",
      name: "Egyptian Cotton Bath Towel (700 GSM)",
      description: "Oversized combed white bath towel for suites and deluxe rooms.",
      category: "Bath & Spa",
      sku: "BTH-101",
      stock: 64,
      minStock: 20,
      status: "Available",
      lastUpdated: "2026-11-28T09:15:00.000Z",
    },
    {
      id: "amn-102",
      name: "Botanical Bergamot Body Wash (300ml)",
      description: "Refillable amber glass pump dispenser for walk-in rain showers.",
      category: "Bath & Spa",
      sku: "BTH-102",
      stock: 12,
      minStock: 18,
      status: "Low Stock",
      lastUpdated: "2026-11-29T14:20:00.000Z",
    },
    {
      id: "amn-103",
      name: "Goose Down Hypoallergenic Pillow",
      description: "King-size medium-firm chamber pillow with double-stitched piping.",
      category: "Bedding & Linen",
      sku: "BED-201",
      stock: 38,
      minStock: 12,
      status: "Available",
      lastUpdated: "2026-11-27T11:40:00.000Z",
    },
    {
      id: "amn-104",
      name: "Sateen 400-TC Duvet Cover (King)",
      description: "Crisp white long-staple cotton sateen duvet cover.",
      category: "Bedding & Linen",
      sku: "BED-204",
      stock: 8,
      minStock: 10,
      status: "Low Stock",
      lastUpdated: "2026-11-30T08:05:00.000Z",
    },
    {
      id: "amn-105",
      name: "Single-Origin Espresso Capsules (10pk)",
      description: "Compostable dark roast capsules compatible with in-room machines.",
      category: "In-Room Dining",
      sku: "DIN-301",
      stock: 90,
      minStock: 25,
      status: "Available",
      lastUpdated: "2026-11-30T16:45:00.000Z",
    },
    {
      id: "amn-106",
      name: "Artisanal Loose-Leaf Chamomile Tin",
      description: "Caffeine-free herbal evening tea tin for turndown service.",
      category: "In-Room Dining",
      sku: "DIN-308",
      stock: 6,
      minStock: 10,
      status: "Low Stock",
      lastUpdated: "2026-12-01T07:30:00.000Z",
    },
    {
      id: "amn-107",
      name: "Waffle-Weave Spa Slippers (One Size)",
      description: "Closed-toe non-slip cotton slippers individually wrapped.",
      category: "Tech & Comfort",
      sku: "CMF-401",
      stock: 52,
      minStock: 20,
      status: "Available",
      lastUpdated: "2026-11-26T13:10:00.000Z",
    },
    {
      id: "amn-108",
      name: "USB-C 45W Bedside Charging Hub",
      description: "Dual USB-C and USB-A braided charging station for guest nightstands.",
      category: "Tech & Comfort",
      sku: "TCH-409",
      stock: 0,
      minStock: 6,
      status: "Unavailable",
      lastUpdated: "2026-11-25T17:50:00.000Z",
    },
    {
      id: "amn-109",
      name: "Cedarwood Garment Hangers (Set of 4)",
      description: "Contoured matte-black hook cedar hangers for suite wardrobes.",
      category: "Housekeeping",
      sku: "HSK-502",
      stock: 44,
      minStock: 15,
      status: "Available",
      lastUpdated: "2026-11-28T10:00:00.000Z",
    },
    {
      id: "amn-110",
      name: "Handheld Garment Steamer Kit",
      description: "Compact 1200W quick-heat travel steamer for VIP requests.",
      category: "Housekeeping",
      sku: "HSK-511",
      stock: 3,
      minStock: 5,
      status: "Low Stock",
      lastUpdated: "2026-11-29T18:15:00.000Z",
    },
    {
      id: "amn-111",
      name: "Handwritten Linen Welcome Card & Seal",
      description: "Heavyweight cotton stationery with embossed Prodesk Aurelia crest.",
      category: "Guest Welcome",
      sku: "WEL-601",
      stock: 140,
      minStock: 40,
      status: "Available",
      lastUpdated: "2026-12-01T08:00:00.000Z",
    },
    {
      id: "amn-112",
      name: "Brass Luggage Tag Gift Set",
      description: "Engraved brushed-steel and leather luggage tag for repeat VIP guests.",
      category: "Guest Welcome",
      sku: "WEL-607",
      stock: 0,
      minStock: 8,
      status: "Unavailable",
      lastUpdated: "2026-11-24T12:00:00.000Z",
    },
  ]);

  function cloneInitialAmenities() {
    return INITIAL_AMENITIES.map((item) => ({ ...item }));
  }

  return {
    CATEGORIES,
    STATUSES,
    INITIAL_AMENITIES,
    cloneInitialAmenities,
  };
});
