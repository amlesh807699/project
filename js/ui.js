(function (root, factory) {
  const amenitiesMod =
    typeof require === "function"
      ? require("./amenities.js")
      : root.ProdeskAmenities.amenities;
  const api = factory(amenitiesMod);
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.ProdeskAmenities = Object.assign(root.ProdeskAmenities || {}, { ui: api });
})(typeof globalThis !== "undefined" ? globalThis : window, function (amenitiesMod) {
  "use strict";

  function el(tag, options, children) {
    const node = document.createElement(tag);
    const opts = options || {};
    if (opts.className) {
      node.className = opts.className;
    }
    if (opts.text !== undefined && opts.text !== null) {
      node.textContent = String(opts.text);
    }
    if (opts.attrs) {
      Object.entries(opts.attrs).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          node.setAttribute(key, String(val));
        }
      });
    }
    if (opts.dataset) {
      Object.entries(opts.dataset).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          node.dataset[key] = String(val);
        }
      });
    }
    if (Array.isArray(children)) {
      children.forEach((child) => {
        if (child) {
          node.appendChild(child);
        }
      });
    }
    return node;
  }

  function clearElement(node) {
    if (!node) return;
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function formatTimestamp(isoString) {
    if (!isoString) return "—";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function createStatusBadge(status) {
    let variantClass = "status-badge--available";
    let symbol = "✓";
    if (status === "Low Stock") {
      variantClass = "status-badge--low";
      symbol = "▲";
    } else if (status === "Unavailable") {
      variantClass = "status-badge--unavailable";
      symbol = "⊘";
    }

    return el("span", { className: `status-badge ${variantClass}` }, [
      el("span", {
        className: "status-badge__icon",
        text: symbol,
        attrs: { "aria-hidden": "true" },
      }),
      el("span", { text: status }),
    ]);
  }

  function renderStats(containerMap, stats) {
    if (containerMap.total) {
      containerMap.total.textContent = String(stats.total);
    }
    if (containerMap.available) {
      containerMap.available.textContent = String(stats.available);
    }
    if (containerMap.lowStock) {
      containerMap.lowStock.textContent = String(stats.lowStock);
    }
    if (containerMap.unavailable) {
      containerMap.unavailable.textContent = String(stats.unavailable);
    }
    if (containerMap.totalUnits) {
      containerMap.totalUnits.textContent = `${stats.totalUnits} total units on floor`;
    }
    if (containerMap.lowStockNavBadge) {
      containerMap.lowStockNavBadge.textContent = String(stats.lowStock);
    }
  }

  function renderOverviewInsights(watchlistEl, breakdownEl, allItems) {
    if (watchlistEl) {
      clearElement(watchlistEl);
      const lowItems = amenitiesMod.getLowStockAmenities(allItems).slice(0, 4);
      if (lowItems.length === 0) {
        watchlistEl.appendChild(
          el("p", {
            className: "muted-note",
            text: "All amenities are currently stocked above reorder thresholds.",
          })
        );
      } else {
        lowItems.forEach((item) => {
          const row = el("li", { className: "insight-list__item" }, [
            el("div", { className: "insight-list__meta" }, [
              el("strong", { text: item.name }),
              el("span", {
                className: "insight-list__sub",
                text: `${item.sku} · ${item.category}`,
              }),
            ]),
            el("div", { className: "insight-list__right" }, [
              el("span", {
                className: "stock-fraction",
                text: `${item.stock} / ${item.minStock} min`,
              }),
              createStatusBadge(item.status),
            ]),
          ]);
          watchlistEl.appendChild(row);
        });
      }
    }

    if (breakdownEl) {
      clearElement(breakdownEl);
      const total = allItems.length || 1;
      const counts = new Map();
      allItems.forEach((item) => {
        counts.set(item.category, (counts.get(item.category) || 0) + 1);
      });

      if (allItems.length === 0) {
        breakdownEl.appendChild(
          el("p", {
            className: "muted-note",
            text: "No category data to display while inventory is empty.",
          })
        );
        return;
      }

      Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .forEach(([category, count]) => {
          const pct = Math.round((count / total) * 100);
          const barWrap = el("div", { className: "breakdown-row" }, [
            el("div", { className: "breakdown-row__head" }, [
              el("span", { text: category }),
              el("span", { className: "breakdown-row__count", text: `${count} items` }),
            ]),
            el(
              "div",
              {
                className: "breakdown-bar",
                attrs: {
                  role: "progressbar",
                  "aria-valuenow": pct,
                  "aria-valuemin": "0",
                  "aria-valuemax": "100",
                  "aria-label": `${category}: ${count} items`,
                },
              },
              [
                el("div", {
                  className: "breakdown-bar__fill",
                  attrs: { style: `width: ${pct}%` },
                }),
              ]
            ),
          ]);
          breakdownEl.appendChild(barWrap);
        });
    }
  }

  function createInventoryRow(item, statuses) {
    const tr = el("tr", { dataset: { id: item.id } });

    const tdAmenity = el("td", { dataset: { label: "Amenity" } }, [
      el("div", { className: "amenity-cell" }, [
        el("span", { className: "amenity-cell__name", text: item.name }),
        el("span", { className: "amenity-cell__desc", text: item.description }),
      ]),
    ]);

    const tdCategory = el("td", { dataset: { label: "Category" } }, [
      el("span", { className: "category-tag", text: item.category }),
    ]);

    const tdSku = el("td", { dataset: { label: "SKU" } }, [
      el("code", { className: "sku-code", text: item.sku }),
    ]);

    const decBtn = el("button", {
      className: "qty-btn",
      text: "−",
      attrs: {
        type: "button",
        "aria-label": `Decrease stock for ${item.name}`,
      },
      dataset: { action: "dec-stock", id: item.id },
    });

    const incBtn = el("button", {
      className: "qty-btn",
      text: "+",
      attrs: {
        type: "button",
        "aria-label": `Increase stock for ${item.name}`,
      },
      dataset: { action: "inc-stock", id: item.id },
    });

    const tdStock = el("td", { dataset: { label: "Stock" } }, [
      el("div", { className: "stock-control" }, [
        decBtn,
        el("span", {
          className: "stock-control__value",
          text: String(item.stock),
          attrs: { "aria-label": `Current stock ${item.stock}` },
        }),
        incBtn,
      ]),
    ]);

    const tdMinStock = el("td", { dataset: { label: "Minimum Stock" } }, [
      el("span", { className: "min-stock-val", text: String(item.minStock) }),
    ]);

    const statusSelect = el("select", {
      className: "inline-status-select",
      attrs: {
        "aria-label": `Change availability status for ${item.name}`,
      },
      dataset: { action: "change-status", id: item.id },
    });
    statuses.forEach((st) => {
      const opt = el("option", { text: st, attrs: { value: st } });
      if (st === item.status) {
        opt.selected = true;
      }
      statusSelect.appendChild(opt);
    });

    const tdStatus = el("td", { dataset: { label: "Status" } }, [
      el("div", { className: "status-cell" }, [
        createStatusBadge(item.status),
        statusSelect,
      ]),
    ]);

    const tdUpdated = el("td", { dataset: { label: "Last Updated" } }, [
      el("span", {
        className: "timestamp-text",
        text: formatTimestamp(item.lastUpdated),
      }),
    ]);

    const tdActions = el("td", { dataset: { label: "Actions" } }, [
      el("div", { className: "row-actions" }, [
        el("button", {
          className: "btn btn--ghost btn--sm",
          text: "View",
          attrs: { type: "button", "aria-label": `View details for ${item.name}` },
          dataset: { action: "view-item", id: item.id },
        }),
        el("button", {
          className: "btn btn--ghost btn--sm",
          text: "Edit",
          attrs: { type: "button", "aria-label": `Edit ${item.name}` },
          dataset: { action: "edit-item", id: item.id },
        }),
        el("button", {
          className: "btn btn--ghost-danger btn--sm",
          text: "Delete",
          attrs: { type: "button", "aria-label": `Delete ${item.name}` },
          dataset: { action: "delete-item", id: item.id },
        }),
      ]),
    ]);

    tr.append(
      tdAmenity,
      tdCategory,
      tdSku,
      tdStock,
      tdMinStock,
      tdStatus,
      tdUpdated,
      tdActions
    );
    return tr;
  }

  function renderInventoryTable(tbody, tableWrap, emptyStateEl, emptyTitleEl, emptyDescEl, pageResult, context) {
    clearElement(tbody);

    if (pageResult.items.length === 0) {
      if (tableWrap) tableWrap.hidden = true;
      if (emptyStateEl) emptyStateEl.hidden = false;

      if (context.totalMasterCount === 0) {
        if (emptyTitleEl) emptyTitleEl.textContent = "No amenities in inventory";
        if (emptyDescEl) {
          emptyDescEl.textContent =
            "Your catalog is currently empty. Add a new amenity or restore the demo dataset to begin.";
        }
      } else if (context.search) {
        if (emptyTitleEl) emptyTitleEl.textContent = "No matching amenities found";
        if (emptyDescEl) {
          emptyDescEl.textContent = `No items matched "${context.search}". Try clearing your search query or adjusting filters.`;
        }
      } else if (context.category !== "all" || context.status !== "all") {
        if (emptyTitleEl) emptyTitleEl.textContent = "No amenities match active filters";
        if (emptyDescEl) {
          emptyDescEl.textContent =
            "No amenities match the selected category or availability filter. Reset filters to view all items.";
        }
      } else {
        if (emptyTitleEl) emptyTitleEl.textContent = "No amenities to display";
        if (emptyDescEl) {
          emptyDescEl.textContent = "Adjust your current view or add a new amenity.";
        }
      }
      return;
    }

    if (tableWrap) tableWrap.hidden = false;
    if (emptyStateEl) emptyStateEl.hidden = true;

    pageResult.items.forEach((item) => {
      tbody.appendChild(createInventoryRow(item, context.statuses));
    });
  }

  function renderPagination(infoEl, pagesContainer, prevBtn, nextBtn, pageResult) {
    if (infoEl) {
      if (pageResult.totalItems === 0) {
        infoEl.textContent = "Showing 0 of 0 amenities";
      } else {
        infoEl.textContent = `Showing ${pageResult.startIndex}–${pageResult.endIndex} of ${pageResult.totalItems} amenities`;
      }
    }

    if (prevBtn) {
      prevBtn.disabled = pageResult.currentPage <= 1 || pageResult.totalItems === 0;
    }
    if (nextBtn) {
      nextBtn.disabled =
        pageResult.currentPage >= pageResult.totalPages || pageResult.totalItems === 0;
    }

    if (pagesContainer) {
      clearElement(pagesContainer);
      for (let p = 1; p <= pageResult.totalPages; p += 1) {
        const isCurrent = p === pageResult.currentPage;
        const btn = el("button", {
          className: `btn btn--sm ${isCurrent ? "btn--primary" : "btn--ghost"}`,
          text: String(p),
          attrs: {
            type: "button",
            "aria-label": `Page ${p}`,
            "aria-current": isCurrent ? "page" : null,
          },
          dataset: { action: "goto-page", page: String(p) },
        });
        pagesContainer.appendChild(btn);
      }
    }
  }

  function renderLowStockSection(tbody, tableWrap, emptyEl, lowStockItems) {
    if (!tbody) return;
    clearElement(tbody);

    if (lowStockItems.length === 0) {
      if (tableWrap) tableWrap.hidden = true;
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (tableWrap) tableWrap.hidden = false;
    if (emptyEl) emptyEl.hidden = true;

    lowStockItems.forEach((item) => {
      const deficit = Math.max(0, item.minStock - item.stock);
      const tr = el("tr", { dataset: { id: item.id } }, [
        el("td", { dataset: { label: "Amenity" } }, [
          el("div", { className: "amenity-cell" }, [
            el("span", { className: "amenity-cell__name", text: item.name }),
            el("span", { className: "amenity-cell__desc", text: item.category }),
          ]),
        ]),
        el("td", { dataset: { label: "SKU" } }, [
          el("code", { className: "sku-code", text: item.sku }),
        ]),
        el("td", { dataset: { label: "Stock" } }, [
          el("strong", { text: String(item.stock) }),
        ]),
        el("td", { dataset: { label: "Minimum Stock" } }, [
          el("span", { text: String(item.minStock) }),
        ]),
        el("td", { dataset: { label: "Reorder Need" } }, [
          el("span", {
            className: "deficit-pill",
            text: deficit === 0 ? "At threshold" : `${deficit} below min`,
          }),
        ]),
        el("td", { dataset: { label: "Status" } }, [createStatusBadge(item.status)]),
        el("td", { dataset: { label: "Quick Restock" } }, [
          el("div", { className: "row-actions" }, [
            el("button", {
              className: "btn btn--secondary btn--sm",
              text: "+10 Units",
              attrs: {
                type: "button",
                "aria-label": `Add 10 units to ${item.name}`,
              },
              dataset: { action: "restock-10", id: item.id },
            }),
            el("button", {
              className: "btn btn--ghost btn--sm",
              text: "View",
              attrs: { type: "button", "aria-label": `View ${item.name}` },
              dataset: { action: "view-item", id: item.id },
            }),
            el("button", {
              className: "btn btn--ghost btn--sm",
              text: "Edit",
              attrs: { type: "button", "aria-label": `Edit ${item.name}` },
              dataset: { action: "edit-item", id: item.id },
            }),
          ]),
        ]),
      ]);
      tbody.appendChild(tr);
    });
  }

  function renderDetailsModal(container, item) {
    if (!container || !item) return;
    clearElement(container);

    const fields = [
      ["Amenity Name", item.name],
      ["SKU", item.sku],
      ["Category", item.category],
      ["Current Stock", `${item.stock} units`],
      ["Minimum Threshold", `${item.minStock} units`],
      ["Availability Status", item.status],
      ["Last Updated", formatTimestamp(item.lastUpdated)],
      ["Description", item.description],
    ];

    const dl = el("dl", { className: "detail-grid" });
    fields.forEach(([label, value]) => {
      const wrap = el("div", {
        className: label === "Description" ? "detail-grid__item detail-grid__item--full" : "detail-grid__item",
      }, [
        el("dt", { className: "detail-grid__label", text: label }),
        label === "Availability Status"
          ? el("dd", { className: "detail-grid__value" }, [createStatusBadge(value)])
          : el("dd", { className: "detail-grid__value", text: value }),
      ]);
      dl.appendChild(wrap);
    });

    container.appendChild(dl);
  }

  return {
    el,
    clearElement,
    formatTimestamp,
    createStatusBadge,
    renderStats,
    renderOverviewInsights,
    renderInventoryTable,
    renderPagination,
    renderLowStockSection,
    renderDetailsModal,
  };
});
