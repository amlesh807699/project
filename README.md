# Boutique Hotel Amenities Management Dashboard

**Ticket**: `ENG-19777` · **Epic**: Core Infrastructure Overhaul · **Priority**: P1  
**Client**: Prodesk IT  

A lightweight, offline-capable, monochromatic enterprise web application built with **semantic HTML5**, **vanilla CSS**, and **vanilla JavaScript** to replace manual paper and Excel-based hotel amenity tracking for floor staff and hotel managers.

---

## Features

- **Dashboard Overview**: Real-time summary cards (`Total Amenities`, `Available Amenities`, `Low Stock Items`, `Unavailable Items`), low-stock priority watchlist, and department category distribution.
- **Full Inventory Management**:
  - Instant search across name, description, SKU, and category (header global search synced with table search).
  - Multi-criteria filtering by category and availability status.
  - Column-header and dropdown sorting (`Name`, `Category`, `SKU`, `Stock`, `Minimum Stock`, `Status`, `Last Updated`).
  - Configurable pagination (`6`, `10`, `20` items per page) with dynamic page controls.
  - Quick inline stock `+`/`−` controls and inline availability status selector.
- **Add / Edit Amenity Modal**:
  - Strict client-side validation for required fields, unique SKUs (case-insensitive), and non-negative whole-number stock quantities.
  - Visible red error borders, field-level error messages, and `aria-invalid` states.
- **Amenity Details & Safe Delete**:
  - Read-only detail dialog displaying full item metadata and timestamps.
  - Confirmation modal preventing accidental deletions and accidental demo resets.
- **Low Stock Report**: Dedicated view listing every amenity whose stock is at or below its minimum reorder threshold, with one-click `+10 Units` restocking.
- **Offline & Storage Resilience**:
  - Online/offline status detection (`online` / `offline` browser events) with full local functionality offline.
  - Persistent `localStorage` storage with automatic recovery to safe demo data if stored JSON is corrupted, plus graceful fallback to in-memory state if storage is blocked.
- **Security & Accessibility**:
  - Zero `innerHTML` usage for user-supplied strings (`textContent` and DOM element builders only).
  - Semantic landmarks, skip link, modal focus trapping, `Escape` closing, focus restoration, `aria-live="polite"` announcements, and symbol + text status badges.
- **Analytics Simulation**: Emits `[Analytics] User interacted with Boutique Hotel Amenities UI` on add, edit, delete, stock update, and status change.

---

## Technology Stack

- **Application**: Semantic HTML5, Vanilla CSS (`styles.css`, `responsive.css`), Vanilla JavaScript (ES5/ES6 UMD modules loaded via `<script defer>` — zero runtime dependencies, zero build step).
- **Testing (Dev Only)**: Vitest + `jsdom`.

---

## Installation & Running Locally

### 1. Run Directly (No Build Required)
Because the application uses zero runtime dependencies and loads scripts cleanly via `<script defer>`, you can open `index.html` directly in any modern browser, or serve it with any static file server:

```bash
# Optional: serve over HTTP
npx serve .
```

### 2. Install Dev Dependencies & Run Tests
Requires **Node.js 18+** and **npm**:

```bash
npm install
npm test
```

Watch mode during development:

```bash
npm run test:watch
```

---

## Project Structure

```text
/
├── index.html               # Semantic HTML5 application shell and modals
├── css/
│   ├── styles.css           # Monochromatic design tokens, layout, components
│   └── responsive.css       # Tablet/mobile drawer and responsive table cards
├── js/
│   ├── data.js              # Categories, statuses, and initial demo dataset
│   ├── validation.js        # Input sanitization, integer checks, SKU uniqueness
│   ├── storage.js           # localStorage persistence, corruption recovery
│   ├── amenities.js         # Pure CRUD, search, filter, sort, stats, pagination
│   ├── ui.js                # Safe DOM rendering helpers (textContent only)
│   └── app.js               # State orchestration, events, modals, analytics
├── tests/
│   ├── validation.test.js   # Form validation & sanitization tests
│   ├── amenities.test.js    # Domain CRUD, stats, filter/sort/pagination tests
│   ├── storage.test.js      # Persistence & corrupted JSON recovery tests
│   └── ui.test.js           # DOM integration, XSS, modal a11y, offline & analytics
├── package.json
├── vitest.config.mjs
├── PROMPTS.md
└── README.md
```

---

## Key Implementation Decisions

1. **Zero-Build UMD Modules**: Each `/js/*.js` file attaches to `globalThis.ProdeskAmenities` for browser `<script defer>` execution (working over both `http://` and `file://` without CORS module errors) while exporting via `module.exports` for Vitest unit/integration tests.
2. **XSS-Safe Rendering**: All dynamic DOM nodes are built via `document.createElement` and `textContent` in `js/ui.js`, ensuring HTML/script strings render as inert text.
3. **Resilient State & Storage**: Domain operations in `js/amenities.js` are pure and immutable; `js/storage.js` catches `SecurityError`/`QuotaExceededError` and malformed JSON so the in-memory session never crashes or loses user context.
4. **Non-Color-Only Status Indicators**: Status badges combine distinct glyphs (`✓`, `▲`, `⊘`), border patterns (solid vs. dashed), and explicit labels.

---

## Known Limitations

- Persistence is scoped to the user's browser `localStorage` (no multi-device backend synchronization in this standalone client deliverable).
- Simulated asynchronous operation feedback uses a lightweight local timer (`160ms` default) rather than real network latency.
