(function (root, factory) {
  const isCjs = typeof module === "object" && module.exports;
  const dataMod = isCjs ? require("./data.js") : root.ProdeskAmenities.data;
  const storageMod = isCjs ? require("./storage.js") : root.ProdeskAmenities.storage;
  const valMod = isCjs ? require("./validation.js") : root.ProdeskAmenities.validation;
  const amenitiesMod = isCjs
    ? require("./amenities.js")
    : root.ProdeskAmenities.amenities;
  const uiMod = isCjs ? require("./ui.js") : root.ProdeskAmenities.ui;

  const api = factory(dataMod, storageMod, valMod, amenitiesMod, uiMod);
  if (isCjs) {
    module.exports = api;
  }
  root.ProdeskAmenities = Object.assign(root.ProdeskAmenities || {}, { app: api });

  if (typeof document !== "undefined" && !isCjs) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => api.initApp());
    } else {
      api.initApp();
    }
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function (
  dataMod,
  storageMod,
  valMod,
  amenitiesMod,
  uiMod
) {
  "use strict";

  const ANALYTICS_MESSAGE =
    "[Analytics] User interacted with Boutique Hotel Amenities UI";

  const SECTION_META = {
    overview: { title: "Dashboard Overview", breadcrumb: "Dashboard / Overview" },
    amenities: { title: "All Amenities", breadcrumb: "Dashboard / All Amenities" },
    inventory: { title: "Inventory Management", breadcrumb: "Dashboard / Inventory" },
    "low-stock": { title: "Low Stock Alerts", breadcrumb: "Dashboard / Low Stock" },
    settings: { title: "System & Data Settings", breadcrumb: "Dashboard / Settings" },
  };

  function logAnalytics() {
    console.log(ANALYTICS_MESSAGE);
  }

  function initApp(options) {
    const opts = options || {};
    const asyncDelayMs =
      typeof opts.asyncDelayMs === "number" ? opts.asyncDelayMs : 160;
    const storageTarget = opts.storage;

    const loadResult = storageMod.loadAmenities(storageTarget);

    const state = {
      amenities: loadResult.items,
      activeSection: "overview",
      search: "",
      category: "all",
      status: "all",
      sortBy: "lastUpdated",
      sortDir: "desc",
      page: 1,
      pageSize: 6,
      editingId: null,
      detailId: null,
      confirmAction: null,
      lastFocusEl: null,
      userRole: "Floor Staff",
      storageWarning: loadResult.recoveredFromCorruption
        ? "Recovered from corrupted local data by restoring safe demo amenities."
        : loadResult.storageError,
    };

    const dom = {
      sidebar: document.getElementById("sidebar"),
      sidebarBackdrop: document.getElementById("sidebar-backdrop"),
      mobileNavToggle: document.getElementById("mobile-nav-toggle"),
      navButtons: Array.from(document.querySelectorAll("[data-nav-section]")),
      pageTitle: document.getElementById("page-title"),
      breadcrumbCurrent: document.getElementById("breadcrumb-current"),
      globalSearch: document.getElementById("global-search"),
      connectionStatus: document.querySelector("[data-connection-status]"),
      connectionText: document.querySelector("[data-connection-text]"),
      profileMenuBtn: document.getElementById("profile-menu-btn"),
      profileMenu: document.getElementById("profile-menu"),
      profileRoleLabel: document.getElementById("profile-role-label"),
      storageBanner: document.getElementById("storage-banner"),
      storageBannerText: document.getElementById("storage-banner-text"),
      storageBannerClose: document.getElementById("storage-banner-close"),
      loadingIndicator: document.getElementById("loading-indicator"),
      srAnnouncer: document.getElementById("sr-announcer"),

      sectionOverview: document.getElementById("section-overview"),
      sectionOverviewInsights: document.getElementById("overview-insights"),
      sectionInventory: document.getElementById("section-inventory"),
      sectionLowStock: document.getElementById("section-low-stock"),
      sectionSettings: document.getElementById("section-settings"),

      statTotal: document.getElementById("stat-total"),
      statAvailable: document.getElementById("stat-available"),
      statLowStock: document.getElementById("stat-low-stock"),
      statUnavailable: document.getElementById("stat-unavailable"),
      statTotalUnits: document.getElementById("stat-total-units"),
      lowStockNavBadge: document.getElementById("low-stock-nav-badge"),
      overviewWatchlist: document.getElementById("overview-watchlist"),
      overviewBreakdown: document.getElementById("overview-breakdown"),

      inventorySearch: document.getElementById("inventory-search"),
      filterCategory: document.getElementById("filter-category"),
      filterStatus: document.getElementById("filter-status"),
      sortBy: document.getElementById("sort-by"),
      sortDir: document.getElementById("sort-dir"),
      pageSizeSelect: document.getElementById("page-size-select"),
      inventoryTbody: document.getElementById("inventory-tbody"),
      inventoryTableWrap: document.getElementById("inventory-table-wrap"),
      inventoryEmptyState: document.getElementById("inventory-empty-state"),
      inventoryEmptyTitle: document.getElementById("inventory-empty-title"),
      inventoryEmptyDesc: document.getElementById("inventory-empty-desc"),
      paginationInfo: document.getElementById("pagination-info"),
      paginationPages: document.getElementById("pagination-pages"),
      paginationPrev: document.getElementById("pagination-prev"),
      paginationNext: document.getElementById("pagination-next"),
      sortableHeaders: Array.from(document.querySelectorAll("th[data-sort-key]")),

      lowStockTbody: document.getElementById("low-stock-tbody"),
      lowStockTableWrap: document.getElementById("low-stock-table-wrap"),
      lowStockEmptyState: document.getElementById("low-stock-empty-state"),
      settingsStorageStatus: document.getElementById("settings-storage-status"),

      amenityModal: document.getElementById("amenity-modal"),
      amenityModalTitle: document.getElementById("amenity-modal-title"),
      amenityForm: document.getElementById("amenity-form"),
      amenitySubmitBtn: document.getElementById("amenity-submit-btn"),
      inputName: document.getElementById("amenity-name"),
      inputDesc: document.getElementById("amenity-description"),
      inputCategory: document.getElementById("amenity-category"),
      inputSku: document.getElementById("amenity-sku"),
      inputStock: document.getElementById("amenity-stock"),
      inputMinStock: document.getElementById("amenity-min-stock"),
      inputStatus: document.getElementById("amenity-status"),

      detailModal: document.getElementById("detail-modal"),
      detailModalBody: document.getElementById("detail-modal-body"),
      detailEditBtn: document.getElementById("detail-edit-btn"),

      confirmModal: document.getElementById("confirm-modal"),
      confirmTitle: document.getElementById("confirm-modal-title"),
      confirmMessage: document.getElementById("confirm-modal-message"),
      confirmAcceptBtn: document.getElementById("confirm-accept-btn"),
    };

    const formFieldMap = {
      name: { input: dom.inputName, error: document.getElementById("error-amenity-name") },
      description: {
        input: dom.inputDesc,
        error: document.getElementById("error-amenity-description"),
      },
      category: {
        input: dom.inputCategory,
        error: document.getElementById("error-amenity-category"),
      },
      sku: { input: dom.inputSku, error: document.getElementById("error-amenity-sku") },
      stock: { input: dom.inputStock, error: document.getElementById("error-amenity-stock") },
      minStock: {
        input: dom.inputMinStock,
        error: document.getElementById("error-amenity-min-stock"),
      },
      status: {
        input: dom.inputStatus,
        error: document.getElementById("error-amenity-status"),
      },
    };

    let loadingTimer = null;

    function announce(message) {
      if (dom.srAnnouncer) {
        dom.srAnnouncer.textContent = "";
        dom.srAnnouncer.textContent = message;
      }
    }

    function runSimulatedAsync(taskFn) {
      if (asyncDelayMs <= 0) {
        if (dom.loadingIndicator) dom.loadingIndicator.hidden = true;
        taskFn();
        return;
      }
      if (loadingTimer) {
        clearTimeout(loadingTimer);
      }
      if (dom.loadingIndicator) {
        dom.loadingIndicator.hidden = false;
      }
      loadingTimer = setTimeout(() => {
        if (dom.loadingIndicator) {
          dom.loadingIndicator.hidden = true;
        }
        taskFn();
        loadingTimer = null;
      }, asyncDelayMs);
    }

    function populateStaticSelects() {
      if (dom.filterCategory && dom.filterCategory.options.length <= 1) {
        dataMod.CATEGORIES.forEach((cat) => {
          dom.filterCategory.appendChild(
            uiMod.el("option", { text: cat, attrs: { value: cat } })
          );
        });
      }
      if (dom.inputCategory && dom.inputCategory.options.length <= 1) {
        dataMod.CATEGORIES.forEach((cat) => {
          dom.inputCategory.appendChild(
            uiMod.el("option", { text: cat, attrs: { value: cat } })
          );
        });
      }
    }

    function persistAmenities() {
      const saveRes = storageMod.saveAmenities(state.amenities, storageTarget);
      if (!saveRes.ok) {
        state.storageWarning = saveRes.error;
      }
      renderStorageBanner();
    }

    function renderStorageBanner() {
      if (!dom.storageBanner || !dom.storageBannerText) return;
      if (state.storageWarning) {
        dom.storageBannerText.textContent = state.storageWarning;
        dom.storageBanner.hidden = false;
      } else {
        dom.storageBanner.hidden = true;
      }
      if (dom.settingsStorageStatus) {
        dom.settingsStorageStatus.textContent = state.storageWarning
          ? `Warning: ${state.storageWarning}`
          : "Healthy — Changes persist automatically to browser localStorage.";
      }
    }

    function updateConnectionStatus(explicitOnline) {
      const online =
        typeof explicitOnline === "boolean"
          ? explicitOnline
          : typeof navigator !== "undefined"
          ? navigator.onLine !== false
          : true;
      if (dom.connectionStatus) {
        dom.connectionStatus.classList.toggle("is-offline", !online);
        dom.connectionStatus.setAttribute("aria-label", online ? "Online" : "Offline");
      }
      if (dom.connectionText) {
        dom.connectionText.textContent = online ? "Online" : "Offline (Local Mode)";
      }
    }

    function syncNavigationView() {
      const sec = state.activeSection;
      const meta = SECTION_META[sec] || SECTION_META.overview;
      if (dom.pageTitle) dom.pageTitle.textContent = meta.title;
      if (dom.breadcrumbCurrent) dom.breadcrumbCurrent.textContent = meta.breadcrumb;

      dom.navButtons.forEach((btn) => {
        const isActive = btn.dataset.navSection === sec;
        btn.classList.toggle("is-active", isActive);
        if (isActive) {
          btn.setAttribute("aria-current", "page");
        } else {
          btn.removeAttribute("aria-current");
        }
      });

      if (dom.sectionOverview) {
        dom.sectionOverview.hidden = sec !== "overview" && sec !== "inventory";
      }
      if (dom.sectionOverviewInsights) {
        dom.sectionOverviewInsights.hidden = sec !== "overview";
      }
      if (dom.sectionInventory) {
        dom.sectionInventory.hidden =
          sec !== "overview" && sec !== "amenities" && sec !== "inventory";
      }
      if (dom.sectionLowStock) {
        dom.sectionLowStock.hidden = sec !== "low-stock";
      }
      if (dom.sectionSettings) {
        dom.sectionSettings.hidden = sec !== "settings";
      }
    }

    function renderSortIndicators() {
      dom.sortableHeaders.forEach((th) => {
        const key = th.dataset.sortKey;
        if (key === state.sortBy) {
          th.setAttribute(
            "aria-sort",
            state.sortDir === "asc" ? "ascending" : "descending"
          );
        } else {
          th.setAttribute("aria-sort", "none");
        }
      });
      if (dom.sortBy) dom.sortBy.value = state.sortBy;
      if (dom.sortDir) dom.sortDir.value = state.sortDir;
    }

    function render() {
      const stats = amenitiesMod.getDashboardStats(state.amenities);
      uiMod.renderStats(
        {
          total: dom.statTotal,
          available: dom.statAvailable,
          lowStock: dom.statLowStock,
          unavailable: dom.statUnavailable,
          totalUnits: dom.statTotalUnits,
          lowStockNavBadge: dom.lowStockNavBadge,
        },
        stats
      );

      uiMod.renderOverviewInsights(
        dom.overviewWatchlist,
        dom.overviewBreakdown,
        state.amenities
      );

      const filtered = amenitiesMod.filterAndSortAmenities(state.amenities, {
        search: state.search,
        category: state.category,
        status: state.status,
        sortBy: state.sortBy,
        sortDir: state.sortDir,
      });

      const pageResult = amenitiesMod.paginateAmenities(
        filtered,
        state.page,
        state.pageSize
      );
      state.page = pageResult.currentPage;

      uiMod.renderInventoryTable(
        dom.inventoryTbody,
        dom.inventoryTableWrap,
        dom.inventoryEmptyState,
        dom.inventoryEmptyTitle,
        dom.inventoryEmptyDesc,
        pageResult,
        {
          totalMasterCount: state.amenities.length,
          search: state.search,
          category: state.category,
          status: state.status,
          statuses: dataMod.STATUSES,
        }
      );

      uiMod.renderPagination(
        dom.paginationInfo,
        dom.paginationPages,
        dom.paginationPrev,
        dom.paginationNext,
        pageResult
      );

      const lowItems = amenitiesMod.getLowStockAmenities(state.amenities);
      uiMod.renderLowStockSection(
        dom.lowStockTbody,
        dom.lowStockTableWrap,
        dom.lowStockEmptyState,
        lowItems
      );

      renderSortIndicators();
      syncNavigationView();
      renderStorageBanner();
    }

    function clearFormErrors() {
      Object.values(formFieldMap).forEach(({ input, error }) => {
        if (input) {
          input.classList.remove("is-invalid");
          input.removeAttribute("aria-invalid");
        }
        if (error) {
          error.textContent = "";
        }
      });
    }

    function showFormErrors(errors) {
      clearFormErrors();
      let firstInvalid = null;
      Object.entries(errors || {}).forEach(([field, msg]) => {
        const entry = formFieldMap[field];
        if (!entry) return;
        if (entry.input) {
          entry.input.classList.add("is-invalid");
          entry.input.setAttribute("aria-invalid", "true");
          if (!firstInvalid) firstInvalid = entry.input;
        }
        if (entry.error) {
          entry.error.textContent = msg;
        }
      });
      if (firstInvalid && typeof firstInvalid.focus === "function") {
        firstInvalid.focus();
      }
    }

    function getOpenModal() {
      const modals = [dom.amenityModal, dom.detailModal, dom.confirmModal];
      return modals.find((m) => m && !m.hidden) || null;
    }

    function closeAllModals(restoreFocus) {
      [dom.amenityModal, dom.detailModal, dom.confirmModal].forEach((m) => {
        if (m) m.hidden = true;
      });
      if (document.body) {
        document.body.classList.remove("modal-open");
      }
      if (
        restoreFocus !== false &&
        state.lastFocusEl &&
        typeof state.lastFocusEl.focus === "function"
      ) {
        state.lastFocusEl.focus();
      }
      state.lastFocusEl = null;
    }

    function openModalElement(modalEl, focusTarget) {
      const prevFocus = document.activeElement;
      closeAllModals(false);
      state.lastFocusEl = prevFocus || null;
      modalEl.hidden = false;
      if (document.body) {
        document.body.classList.add("modal-open");
      }
      const target =
        focusTarget ||
        modalEl.querySelector(
          "input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])"
        );
      if (target && typeof target.focus === "function") {
        target.focus();
      }
    }

    function openAddModal(triggerEl) {
      state.editingId = null;
      if (dom.amenityForm) dom.amenityForm.reset();
      if (dom.inputStatus) dom.inputStatus.value = "Available";
      clearFormErrors();
      if (dom.amenityModalTitle) dom.amenityModalTitle.textContent = "Add New Amenity";
      if (dom.amenitySubmitBtn) dom.amenitySubmitBtn.textContent = "Save Amenity";
      openModalElement(dom.amenityModal, dom.inputName);
      if (triggerEl) state.lastFocusEl = triggerEl;
    }

    function openEditModal(id, triggerEl) {
      const item = state.amenities.find((a) => a.id === id);
      if (!item) return;
      state.editingId = id;
      clearFormErrors();
      if (dom.amenityModalTitle) dom.amenityModalTitle.textContent = "Edit Amenity";
      if (dom.amenitySubmitBtn) dom.amenitySubmitBtn.textContent = "Update Amenity";
      if (dom.inputName) dom.inputName.value = item.name;
      if (dom.inputDesc) dom.inputDesc.value = item.description;
      if (dom.inputCategory) dom.inputCategory.value = item.category;
      if (dom.inputSku) dom.inputSku.value = item.sku;
      if (dom.inputStock) dom.inputStock.value = String(item.stock);
      if (dom.inputMinStock) dom.inputMinStock.value = String(item.minStock);
      if (dom.inputStatus) dom.inputStatus.value = item.status;
      openModalElement(dom.amenityModal, dom.inputName);
      if (triggerEl) state.lastFocusEl = triggerEl;
    }

    function openDetailModal(id, triggerEl) {
      const item = state.amenities.find((a) => a.id === id);
      if (!item) return;
      state.detailId = id;
      uiMod.renderDetailsModal(dom.detailModalBody, item);
      openModalElement(
        dom.detailModal,
        dom.detailModal.querySelector("[data-close-modal]")
      );
      if (triggerEl) state.lastFocusEl = triggerEl;
    }

    function openConfirmModal(title, message, confirmLabel, onConfirm, triggerEl) {
      if (dom.confirmTitle) dom.confirmTitle.textContent = title;
      if (dom.confirmMessage) dom.confirmMessage.textContent = message;
      if (dom.confirmAcceptBtn) dom.confirmAcceptBtn.textContent = confirmLabel;
      state.confirmAction = onConfirm;
      openModalElement(dom.confirmModal, dom.confirmAcceptBtn);
      if (triggerEl) state.lastFocusEl = triggerEl;
    }

    function setMobileMenuOpen(open) {
      if (!dom.sidebar) return;
      dom.sidebar.classList.toggle("is-open", open);
      if (dom.sidebarBackdrop) {
        dom.sidebarBackdrop.hidden = !open;
      }
      if (dom.mobileNavToggle) {
        dom.mobileNavToggle.setAttribute("aria-expanded", open ? "true" : "false");
      }
    }

    function closeProfileMenu() {
      if (dom.profileMenu) dom.profileMenu.hidden = true;
      if (dom.profileMenuBtn) dom.profileMenuBtn.setAttribute("aria-expanded", "false");
    }

    function handleSearchInput(value) {
      state.search = value;
      state.page = 1;
      if (dom.globalSearch && dom.globalSearch.value !== value) {
        dom.globalSearch.value = value;
      }
      if (dom.inventorySearch && dom.inventorySearch.value !== value) {
        dom.inventorySearch.value = value;
      }
      if (
        value.trim() &&
        state.activeSection !== "overview" &&
        state.activeSection !== "amenities" &&
        state.activeSection !== "inventory"
      ) {
        state.activeSection = "inventory";
      }
      render();
    }

    function handleAmenitySubmit(event) {
      event.preventDefault();
      const payload = {
        name: dom.inputName ? dom.inputName.value : "",
        description: dom.inputDesc ? dom.inputDesc.value : "",
        category: dom.inputCategory ? dom.inputCategory.value : "",
        sku: dom.inputSku ? dom.inputSku.value : "",
        stock: dom.inputStock ? dom.inputStock.value : "",
        minStock: dom.inputMinStock ? dom.inputMinStock.value : "",
        status: dom.inputStatus ? dom.inputStatus.value : "Available",
      };

      const isEdit = Boolean(state.editingId);
      const validation = valMod.validateAmenityInput(
        payload,
        state.amenities,
        state.editingId
      );

      if (!validation.valid) {
        showFormErrors(validation.errors);
        announce("Form validation failed. Please review highlighted fields.");
        return;
      }

      runSimulatedAsync(() => {
        const res = isEdit
          ? amenitiesMod.updateAmenity(state.amenities, state.editingId, payload)
          : amenitiesMod.createAmenity(state.amenities, payload);

        if (!res.ok) {
          showFormErrors(res.errors);
          return;
        }

        state.amenities = res.items;
        if (!isEdit) {
          state.page = 1;
        }
        persistAmenities();
        closeAllModals(true);
        render();
        logAnalytics();
        announce(
          isEdit
            ? `Updated amenity ${res.item.name}.`
            : `Added amenity ${res.item.name}.`
        );
      });
    }

    function handleDocumentClick(event) {
      const target = event.target;
      if (!target || typeof target.closest !== "function") return;

      const navBtn = target.closest("[data-nav-section]");
      if (navBtn) {
        state.activeSection = navBtn.dataset.navSection;
        setMobileMenuOpen(false);
        render();
        return;
      }

      const closeModalBtn = target.closest("[data-close-modal]");
      if (closeModalBtn) {
        closeAllModals(true);
        return;
      }

      const sortTh = target.closest("th[data-sort-key]");
      if (sortTh) {
        const key = sortTh.dataset.sortKey;
        if (state.sortBy === key) {
          state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
        } else {
          state.sortBy = key;
          state.sortDir = "asc";
        }
        render();
        return;
      }

      const actionEl = target.closest("[data-action]");
      if (!actionEl) {
        if (
          dom.profileMenu &&
          !dom.profileMenu.hidden &&
          !target.closest(".profile-dropdown")
        ) {
          closeProfileMenu();
        }
        return;
      }

      const action = actionEl.dataset.action;
      const id = actionEl.dataset.id;

      if (action === "open-add-modal") {
        openAddModal(actionEl);
      } else if (action === "view-item") {
        openDetailModal(id, actionEl);
      } else if (action === "edit-item") {
        openEditModal(id, actionEl);
      } else if (action === "delete-item") {
        const item = state.amenities.find((a) => a.id === id);
        if (!item) return;
        openConfirmModal(
          "Delete Amenity",
          `Are you sure you want to permanently remove "${item.name}" (${item.sku}) from inventory?`,
          "Delete Amenity",
          () => {
            runSimulatedAsync(() => {
              const res = amenitiesMod.deleteAmenity(state.amenities, id);
              if (res.ok) {
                state.amenities = res.items;
                persistAmenities();
                render();
                logAnalytics();
                announce(`Deleted amenity ${item.name}.`);
              }
            });
          },
          actionEl
        );
      } else if (action === "inc-stock" || action === "dec-stock") {
        const item = state.amenities.find((a) => a.id === id);
        if (!item) return;
        const nextStock =
          action === "inc-stock" ? item.stock + 1 : Math.max(0, item.stock - 1);
        if (nextStock === item.stock) return;
        const res = amenitiesMod.adjustStock(state.amenities, id, nextStock);
        if (res.ok) {
          state.amenities = res.items;
          persistAmenities();
          render();
          logAnalytics();
          announce(`Updated ${item.name} stock to ${nextStock}.`);
        }
      } else if (action === "restock-10") {
        const item = state.amenities.find((a) => a.id === id);
        if (!item) return;
        runSimulatedAsync(() => {
          const res = amenitiesMod.adjustStock(state.amenities, id, item.stock + 10);
          if (res.ok) {
            state.amenities = res.items;
            persistAmenities();
            render();
            logAnalytics();
            announce(`Restocked ${item.name} to ${res.item.stock} units.`);
          }
        });
      } else if (action === "clear-filters") {
        state.search = "";
        state.category = "all";
        state.status = "all";
        state.page = 1;
        if (dom.globalSearch) dom.globalSearch.value = "";
        if (dom.inventorySearch) dom.inventorySearch.value = "";
        if (dom.filterCategory) dom.filterCategory.value = "all";
        if (dom.filterStatus) dom.filterStatus.value = "all";
        render();
        announce("Cleared search and filters.");
      } else if (action === "reset-demo-data") {
        closeProfileMenu();
        openConfirmModal(
          "Reset Demo Data",
          "Restore the default Boutique Hotel Amenities dataset? All custom edits in localStorage will be replaced.",
          "Reset Dataset",
          () => {
            runSimulatedAsync(() => {
              const res = storageMod.resetAmenities(storageTarget);
              state.amenities = res.items;
              state.search = "";
              state.category = "all";
              state.status = "all";
              state.page = 1;
              if (dom.globalSearch) dom.globalSearch.value = "";
              if (dom.inventorySearch) dom.inventorySearch.value = "";
              if (dom.filterCategory) dom.filterCategory.value = "all";
              if (dom.filterStatus) dom.filterStatus.value = "all";
              state.storageWarning = res.ok ? null : res.error;
              render();
              announce("Demo dataset restored.");
            });
          },
          actionEl
        );
      } else if (action === "goto-page") {
        state.page = Number(actionEl.dataset.page) || 1;
        render();
      } else if (action === "switch-role") {
        state.userRole = actionEl.dataset.role || "Floor Staff";
        if (dom.profileRoleLabel) dom.profileRoleLabel.textContent = state.userRole;
        closeProfileMenu();
        announce(`Switched workspace view to ${state.userRole}.`);
      }
    }

    function handleDocumentChange(event) {
      const target = event.target;
      if (!target) return;

      if (target.dataset && target.dataset.action === "change-status") {
        const id = target.dataset.id;
        const res = amenitiesMod.changeStatus(state.amenities, id, target.value);
        if (res.ok) {
          state.amenities = res.items;
          persistAmenities();
          render();
          logAnalytics();
          announce(`Changed ${res.item.name} availability to ${res.item.status}.`);
        }
        return;
      }

      if (target === dom.filterCategory) {
        state.category = target.value;
        state.page = 1;
        render();
      } else if (target === dom.filterStatus) {
        state.status = target.value;
        state.page = 1;
        render();
      } else if (target === dom.sortBy) {
        state.sortBy = target.value;
        render();
      } else if (target === dom.sortDir) {
        state.sortDir = target.value;
        render();
      } else if (target === dom.pageSizeSelect) {
        state.pageSize = Number(target.value) || 6;
        state.page = 1;
        render();
      }
    }

    function handleKeydown(event) {
      const openModal = getOpenModal();
      if (event.key === "Escape") {
        if (openModal) {
          event.preventDefault();
          closeAllModals(true);
          return;
        }
        if (dom.profileMenu && !dom.profileMenu.hidden) {
          closeProfileMenu();
          if (dom.profileMenuBtn) dom.profileMenuBtn.focus();
          return;
        }
        if (dom.sidebar && dom.sidebar.classList.contains("is-open")) {
          setMobileMenuOpen(false);
          if (dom.mobileNavToggle) dom.mobileNavToggle.focus();
        }
      }

      if (event.key === "Tab" && openModal) {
        const focusables = Array.from(
          openModal.querySelectorAll(
            "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"
          )
        ).filter((node) => !node.hidden && node.offsetParent !== null);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    const onGlobalSearch = (e) => handleSearchInput(e.target.value);
    const onInventorySearch = (e) => handleSearchInput(e.target.value);
    const onOnline = () => {
      updateConnectionStatus(true);
      announce("Connection restored. Operating online.");
    };
    const onOffline = () => {
      updateConnectionStatus(false);
      announce("Network connection unavailable. Running in offline local mode.");
    };

    const onMobileToggle = () => {
      const isOpen = dom.sidebar && dom.sidebar.classList.contains("is-open");
      setMobileMenuOpen(!isOpen);
    };
    const onBackdropClick = () => setMobileMenuOpen(false);
    const onProfileToggle = () => {
      if (!dom.profileMenu || !dom.profileMenuBtn) return;
      const nextHidden = !dom.profileMenu.hidden;
      dom.profileMenu.hidden = nextHidden;
      dom.profileMenuBtn.setAttribute("aria-expanded", nextHidden ? "false" : "true");
    };
    const onBannerClose = () => {
      state.storageWarning = null;
      renderStorageBanner();
    };
    const onPrevPage = () => {
      if (state.page > 1) {
        state.page -= 1;
        render();
      }
    };
    const onNextPage = () => {
      state.page += 1;
      render();
    };
    const onDetailEdit = () => {
      const id = state.detailId;
      if (!id) return;
      const trigger = state.lastFocusEl;
      closeAllModals(false);
      openEditModal(id, trigger);
    };
    const onConfirmAccept = () => {
      const fn = state.confirmAction;
      state.confirmAction = null;
      closeAllModals(true);
      if (typeof fn === "function") fn();
    };

    populateStaticSelects();
    updateConnectionStatus();
    render();

    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("change", handleDocumentChange);
    document.addEventListener("keydown", handleKeydown);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    if (dom.amenityForm) dom.amenityForm.addEventListener("submit", handleAmenitySubmit);
    if (dom.globalSearch) dom.globalSearch.addEventListener("input", onGlobalSearch);
    if (dom.inventorySearch) dom.inventorySearch.addEventListener("input", onInventorySearch);
    if (dom.mobileNavToggle) dom.mobileNavToggle.addEventListener("click", onMobileToggle);
    if (dom.sidebarBackdrop) dom.sidebarBackdrop.addEventListener("click", onBackdropClick);
    if (dom.profileMenuBtn) dom.profileMenuBtn.addEventListener("click", onProfileToggle);
    if (dom.storageBannerClose) dom.storageBannerClose.addEventListener("click", onBannerClose);
    if (dom.paginationPrev) dom.paginationPrev.addEventListener("click", onPrevPage);
    if (dom.paginationNext) dom.paginationNext.addEventListener("click", onNextPage);
    if (dom.detailEditBtn) dom.detailEditBtn.addEventListener("click", onDetailEdit);
    if (dom.confirmAcceptBtn) dom.confirmAcceptBtn.addEventListener("click", onConfirmAccept);

    return {
      getState: () => ({ ...state, amenities: state.amenities.slice() }),
      destroy: () => {
        if (loadingTimer) clearTimeout(loadingTimer);
        document.removeEventListener("click", handleDocumentClick);
        document.removeEventListener("change", handleDocumentChange);
        document.removeEventListener("keydown", handleKeydown);
        window.removeEventListener("online", onOnline);
        window.removeEventListener("offline", onOffline);
        if (dom.amenityForm) dom.amenityForm.removeEventListener("submit", handleAmenitySubmit);
        if (dom.globalSearch) dom.globalSearch.removeEventListener("input", onGlobalSearch);
        if (dom.inventorySearch) dom.inventorySearch.removeEventListener("input", onInventorySearch);
        if (dom.mobileNavToggle) dom.mobileNavToggle.removeEventListener("click", onMobileToggle);
        if (dom.sidebarBackdrop) dom.sidebarBackdrop.removeEventListener("click", onBackdropClick);
        if (dom.profileMenuBtn) dom.profileMenuBtn.removeEventListener("click", onProfileToggle);
        if (dom.storageBannerClose) dom.storageBannerClose.removeEventListener("click", onBannerClose);
        if (dom.paginationPrev) dom.paginationPrev.removeEventListener("click", onPrevPage);
        if (dom.paginationNext) dom.paginationNext.removeEventListener("click", onNextPage);
        if (dom.detailEditBtn) dom.detailEditBtn.removeEventListener("click", onDetailEdit);
        if (dom.confirmAcceptBtn) dom.confirmAcceptBtn.removeEventListener("click", onConfirmAccept);
      },
    };
  }

  return {
    ANALYTICS_MESSAGE,
    initApp,
  };
});
