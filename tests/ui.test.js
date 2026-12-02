// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";

const htmlPath = path.resolve(process.cwd(), "index.html");

function loadDom() {
  const html = fs.readFileSync(htmlPath, "utf8");
  document.documentElement.innerHTML = html;
}

describe("UI, Accessibility, XSS, Offline & Analytics integration", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("renders dashboard without crashing and prevents XSS via textContent", async () => {
    loadDom();
    const { initApp } = await import("../js/app.js");
    const controller = initApp({ asyncDelayMs: 0 });

    const addBtn = document.querySelector("[data-action='open-add-modal']");
    expect(addBtn).not.toBeNull();
    addBtn.click();

    const form = document.querySelector("#amenity-form");
    form.querySelector("#amenity-name").value = "<img src=x onerror=alert(1)>";
    form.querySelector("#amenity-description").value = "<script>window.__xss=true</script>";
    form.querySelector("#amenity-category").value = "Bath & Spa";
    form.querySelector("#amenity-sku").value = "XSS-001";
    form.querySelector("#amenity-stock").value = "12";
    form.querySelector("#amenity-min-stock").value = "4";
    form.querySelector("#amenity-status").value = "Available";

    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));

    const tableBody = document.querySelector("#inventory-tbody");
    expect(tableBody.querySelector("img")).toBeNull();
    expect(tableBody.querySelector("script")).toBeNull();
    expect(tableBody.textContent).toContain("<img src=x onerror=alert(1)>");
    expect(window.__xss).toBeUndefined();
    controller.destroy();
  });

  it("shows explicit empty state when search has no matches and never renders blank area", async () => {
    loadDom();
    const { initApp } = await import("../js/app.js");
    const controller = initApp({ asyncDelayMs: 0 });

    const searchInput = document.querySelector("#inventory-search");
    searchInput.value = "nonexistent-amenity-xyz-999";
    searchInput.dispatchEvent(new Event("input", { bubbles: true }));

    const emptyState = document.querySelector("#inventory-empty-state");
    expect(emptyState.hidden).toBe(false);
    expect(emptyState.textContent.trim().length).toBeGreaterThan(10);
    controller.destroy();
  });

  it("marks invalid form fields with aria-invalid and visible error messages", async () => {
    loadDom();
    const { initApp } = await import("../js/app.js");
    const controller = initApp({ asyncDelayMs: 0 });

    document.querySelector("[data-action='open-add-modal']").click();
    const form = document.querySelector("#amenity-form");
    form.querySelector("#amenity-name").value = "";
    form.querySelector("#amenity-stock").value = "-5";
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));

    const nameInput = form.querySelector("#amenity-name");
    const stockInput = form.querySelector("#amenity-stock");
    expect(nameInput.getAttribute("aria-invalid")).toBe("true");
    expect(stockInput.getAttribute("aria-invalid")).toBe("true");
    expect(nameInput.classList.contains("is-invalid")).toBe(true);
    expect(document.querySelector("#error-amenity-name").textContent.trim()).not.toBe("");
    controller.destroy();
  });

  it("closes modal on Escape key and restores focus to trigger", async () => {
    loadDom();
    const { initApp } = await import("../js/app.js");
    const controller = initApp({ asyncDelayMs: 0 });

    const addBtn = document.querySelector("[data-action='open-add-modal']");
    addBtn.focus();
    addBtn.click();

    const modal = document.querySelector("#amenity-modal");
    expect(modal.hidden).toBe(false);
    expect(modal.getAttribute("aria-modal")).toBe("true");

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(modal.hidden).toBe(true);
    expect(document.activeElement).toBe(addBtn);
    controller.destroy();
  });

  it("updates connection indicator on offline/online events and logs analytics", async () => {
    loadDom();
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    const { initApp } = await import("../js/app.js");
    const controller = initApp({ asyncDelayMs: 0 });

    window.dispatchEvent(new Event("offline"));
    const statusEl = document.querySelector("[data-connection-status]");
    expect(statusEl.textContent.toLowerCase()).toContain("offline");

    window.dispatchEvent(new Event("online"));
    expect(statusEl.textContent.toLowerCase()).toContain("online");

    // Add an amenity and check analytics log
    document.querySelector("[data-action='open-add-modal']").click();
    const form = document.querySelector("#amenity-form");
    form.querySelector("#amenity-name").value = "Cedar Shoe Horn";
    form.querySelector("#amenity-description").value = "Hand-finished cedar shoe horn";
    form.querySelector("#amenity-category").value = "Guest Welcome";
    form.querySelector("#amenity-sku").value = "WEL-777";
    form.querySelector("#amenity-stock").value = "18";
    form.querySelector("#amenity-min-stock").value = "5";
    form.querySelector("#amenity-status").value = "Available";
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));

    expect(logSpy).toHaveBeenCalledWith(
      "[Analytics] User interacted with Boutique Hotel Amenities UI"
    );
    controller.destroy();
  });

  it("supports details modal, editing, stock adjustment, status change, and delete confirmation", async () => {
    loadDom();
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    const { initApp } = await import("../js/app.js");
    const controller = initApp({ asyncDelayMs: 0 });

    // Open details modal for first visible item
    const viewBtn = document.querySelector("[data-action='view-item']");
    viewBtn.click();
    const detailModal = document.querySelector("#detail-modal");
    expect(detailModal.hidden).toBe(false);
    expect(detailModal.textContent).toContain("SKU");
    expect(detailModal.textContent).toContain("Minimum Threshold");
    detailModal.querySelector("[data-close-modal]").click();
    expect(detailModal.hidden).toBe(true);

    // Inline stock increment
    const incBtn = document.querySelector("[data-action='inc-stock']");
    incBtn.click();
    expect(logSpy).toHaveBeenCalledTimes(1);

    // Inline status change
    const statusSelect = document.querySelector("[data-action='change-status']");
    statusSelect.value = "Unavailable";
    statusSelect.dispatchEvent(new Event("change", { bubbles: true }));
    expect(logSpy).toHaveBeenCalledTimes(2);

    // Delete confirmation: cancel keeps item, confirm removes item
    const initialCount = controller.getState().amenities.length;
    document.querySelector("[data-action='delete-item']").click();
    const confirmModal = document.querySelector("#confirm-modal");
    expect(confirmModal.hidden).toBe(false);
    confirmModal.querySelector("[data-close-modal]").click();
    expect(controller.getState().amenities.length).toBe(initialCount);

    document.querySelector("[data-action='delete-item']").click();
    document.querySelector("#confirm-accept-btn").click();
    expect(controller.getState().amenities.length).toBe(initialCount - 1);
    expect(logSpy).toHaveBeenCalledTimes(3);

    controller.destroy();
  });

  it("shows non-blank empty state in Low Stock section when all items are well stocked", async () => {
    loadDom();
    const { initApp } = await import("../js/app.js");
    const { resetAmenities } = await import("../js/storage.js");
    const seeded = resetAmenities(localStorage).items.map((item) => ({
      ...item,
      stock: item.minStock + 20,
      status: "Available",
    }));
    localStorage.setItem("prodesk_hotel_amenities_v1", JSON.stringify(seeded));

    const controller = initApp({ asyncDelayMs: 0 });
    document.querySelector("[data-nav-section='low-stock']").click();

    const lowEmpty = document.querySelector("#low-stock-empty-state");
    expect(lowEmpty.hidden).toBe(false);
    expect(lowEmpty.textContent).toContain("No low-stock amenities");
    controller.destroy();
  });
});
