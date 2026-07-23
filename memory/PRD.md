# ZLINA OS – Product Requirements and Handoff

## 2026-07-23 — Complete Project ZIP Export
- Rebuilt `/app/downloads/zlina-os-complete-project-latest.zip` after the latest Speisen and Snack changes.
- Archive contains 1,755 entries (complete application source, assets, tests, memory documentation, and test reports) and passes ZIP integrity validation. SHA-256: `ad6cf5dc2642f9fc6d22e13265348068021a2d313f03004f11b64a78189d5319`.
- Security/size exclusions: runtime `.env` files, `memory/test_credentials.md`, `.git`, `.emergent`, dependency directories, Python environments/caches, and older generated downloads. Safe `.env.example` templates are included for frontend and backend.
- Public download route returns HTTP 200: `/downloads/zlina-os-complete-project-latest.zip`.

## 2026-07-23 — Snack Presentation-Only Fixed 3×6 Grid
- Added `SNACKS_VISUAL_LAYOUT` with the exact user-approved 18-button order across three rows. The category renderer now uses three rows and exposes `pos-snacks-slot-1` through `pos-snacks-slot-18`.
- Preserved every existing raw product name, price, image mapping, SKU/product ID, catalog/database record, category, search key, click target, sauce workflow, cart payload, and ordering path. No backend or business-logic code changed.
- `Fisch Frikadelle`, `Chicken Sticks 6`, `Frikadelle + Pommes`, and `Fisch Frikadelle + Pommes` remain in the raw product structures and search/order flows but are intentionally omitted from the Snack category grid per Option A.
- Added regression coverage at `backend/tests/test_pos_snacks_visual_layout_regression.py`. Focused regressions pass 27/27; browser validation confirms exact labels/order, all images, representative canonical payload/price, omitted-product search/order availability, no category regressions, no console errors, and no horizontal overflow.
- Final independent test report: `/app/test_reports/iteration_29.json` with backend 100%, frontend 100%, no defects, and no mocked APIs.

## 2026-07-23 — Speisen Fixed 3×6 Grid + Side-Dish Workflow
- Added the exact user-approved 18-slot Speisen presentation grid. Blank slots are Row 1 Column 3, Row 2 Columns 4–5, and Row 3 Column 4.
- Display-only mappings preserve existing raw products: `Hähnchenkeule Pommes` → `Hähnchenkeule mit Kartoffeln`; `Matjes Kartoffelsalat` → `Matjes mit Kartoffeln`; all requested `mit`-free labels remain searchable by either raw or visible name.
- Restored the side-dish selector exclusively for Row 2 `Schnitzel` and `Hähnchenfilet paniert`, with exactly `Gemüse` and `Kartoffelsalat`. The separate Row 1 `Hähnchenfilet paniert Pommes` button remains direct-add.
- Added `Backfisch Kartoffelsalat` as catalog product `HOT-021` at €9.90. FastAPI and the legacy local server both expose the addition exactly once while preserving the embedded catalog as the primary source.
- Added stable test hooks for categories, all Speisen product/blank slots, selection modal controls, side-dish options, raw product targets, and a read-only cart snapshot used for payload verification.
- Validation passes: JavaScript syntax, Python compilation, focused regressions 23/23, live catalog/API smoke, exact browser grid/modal/cart flow, raw payload targets for Hähnchenkeule and Matjes, raw/alias search, console monitoring, and desktop/narrow overflow checks. Testing iteration 28's initial payload observability gap was resolved and self-tested with explicit raw runtime evidence.

## 2026-07-23 — Drink mit Alkohol 3×6 Visual Layout
- Added presentation-only `ALKOHOL_VISUAL_LAYOUT` with 18 fixed slots. Empty positions are exactly Row 1 Columns 4–6, Row 2 Column 4, and Row 3 Column 3.
- Visual-to-raw mapping: `Jever` → `Jever 0,33`; `Jever Zitrone AF` → `Jever 0,50`; `Jever AF` → `Jever Alkoholfrei`; `Waizen` → `Weizen`; `Waizen AF` → `Büble`. Other display labels remain their existing product names.
- All 13 raw Alkohol products remain present exactly once. Visual aliases do not alter raw click targets, search keys, cart/order payloads, prices, images, product IDs/catalog, category, or backend/database records.
- Added slot/blank test hooks. Browser acceptance confirms exact 3×6 labels, blanks, original image/price, and raw cart payload when clicking aliases.
- Regression evidence: `backend/tests/test_pos_alkohol_visual_layout_regression.py` 11/11 passing; final focused regressions 25/25 passing; `test_reports/iteration_27.json` reports no application defects.

## 2026-07-23 — EIS 3×6 Visual Grid + SAHNE Add-on
- Added a visual-only `EIS_VISUAL_LAYOUT` matching the requested fixed 3×6 arrangement. Existing raw EIS layout order remains unchanged for search/order behavior; Sahne is appended as the only new runtime option.
- Row 3 column 5 is one intentional non-clickable blank slot. Row 3 column 6 is `Sahne`, category `EIS`, independently sellable at €1.00.
- Existing 16 EIS products, product IDs/catalog, categories, prices, images, search keys, database/backend, and all non-EIS category order/layouts remain unchanged. No image was added or reassigned for Sahne.
- Added stable test hooks for the new blank slot, Sahne button, and Sahne search result. The existing dynamic category hook `pos-eis-11` remains available.
- Browser acceptance passes: exact 18-slot order, blank slot, Sahne position/price, cart raw object `{label/name: Sahne, category: EIS, price: 1}`, and Sahne search result. Focused existing regressions: 14/14 passing; broader suite remains 59/60 with only the documented preview-edge credentialed CORS preflight failure.
- Iteration 26's frontend automation used an ambiguous text selector (`Eis` also matched `Speisen`); corrected main-agent testing with `pos-eis-11` passes. No application UI defect was found.

## 2026-07-22 — POS Product Name Display Cleanup (`MIT`)
- Added one presentation-only formatter, `marinaDisplayProductName`, removing standalone `mit/MIT` case-insensitively and normalizing whitespace. Substrings remain untouched (`Mittel` is unchanged).
- Applied only to visible POS product cards/search results, cart lines, kitchen/bar/cash print previews, delivery receipt display, and RG receipt-copy display.
- Raw product names remain byte-identical in `LAYOUTS`, catalog/API/database, search source keys, cart objects, stored receipt lines, IDs, categories, prices, images, and KDC/order payload construction.
- Search now normalizes both visible candidate text and query, so searches with the original name (`Jäger Schnitzel mit Pommes`) and cleaned name (`Jäger Schnitzel Pommes`) return the same product without mutating raw keys.
- Validation: all 11 affected Speisen titles display without standalone `MIT`; 117 prices and all layouts/categories/images/catalog data remain unchanged; browser confirms cards, both search forms, cart, print previews, and raw payload invariants. Regression `backend/tests/test_pos_mit_display_regression.py`: 6/6 passing.
- Iteration 25 initially identified the cleaned-query search gap; the main-agent fix was applied and verified through browser retest. No application API/database changes were required.

## 2026-07-22 — Backkartoffel/Speisen Deduplication
- Removed exactly three duplicate layout entries from `LAYOUTS.SPEISEN`: `Backkartoffel mit Matjes`, `Backkartoffel mit Stremellachs`, and `Backkartoffel mit mariniertem Lachs`.
- Dedicated `LAYOUTS.BACKKARTOFFEL` remains unchanged with all six products in the original order. Category ordering, all other layouts, the embedded catalog/product IDs, MongoDB/backend, prices, product image mapping, POS/KDC/Sala/CEO360 logic, and UI/layout remain unchanged.
- Static comparison: Speisen 14 → 11; zero Backkartoffel names remain in Speisen; Backkartoffel remains 6. Price audit: 117 prices, zero changed/missing/zero values.
- Browser verification passes: Speisen displays 11 without duplicates; Backkartoffel displays all six; global search returns only the six dedicated-category products; adding `Backkartoffel Classic` to the order preserves €7.50.
- Regression evidence: `test_reports/iteration_24.json`; the generated automation's strict uppercase/name assertion produced false negatives, but the corrected main-agent browser assertion passes. The only unrelated existing failure remains the preview-edge credentialed CORS preflight.

## 2026-07-20 — Hub Charge Full Validation
- Validated the latest Hub Charge implementation without changing application code. CEO360 Hub Charge and the dedicated ZHC monitor both load correctly against live MongoDB data.
- Verified full lifecycle: table/walk-in validation, reserve, start charging, complete, collect, free locker, move session to history, flat-fee amount calculation, duplicate occupied-locker protection, and invalid-transition protection.
- Verified CEO360/ZHC synchronization, 30-locker rendering, live KPIs, JSON export, POS/ZHC navigation, responsive desktop/mobile layouts, and cleanup/restoration of transient QA data.
- Added reusable regression baseline `backend/tests/test_hub_charge_regression.py`; final result is 8/8 passing. Evidence: `test_reports/iteration_23.json`.
- Non-blocking UX note: selecting an occupied locker in ZHC intentionally enters edit mode, so duplicate-create rejection is enforced by the API but is not exposed as a separate form error path.

## 2026-07-20 — Founder Story / Contest Narrative
- Added standalone `la_mia_storia.html` presenting only the user-selected excerpt beginning “Ogni funzione nasce da un problema…” and ending with “innovazione concreta.” All preceding and following narrative paragraphs were removed on request.
- Added the user-supplied ZLINA ecosystem infographic as a local production asset at `assets/story/zlina-ecosystem-story.png`, with contained responsive presentation, accessible alternative text, native dialog expansion, and full-resolution links.
- Added non-invasive entry points from `ZLINA_OS_2_0_SHELL.html` and CEO360. Operational modules, APIs, MongoDB, data models, routes, and business logic remain unchanged.
- Video/TTS work was explicitly cancelled by the user. No video, audio, TTS integration, API key, or generated media was added.
- Responsive browser checks pass at desktop and 320px mobile with no horizontal overflow; image modal and navigation work. Testing iteration 22 confirms all story/Shell/CEO360 integration flows and existing module navigation pass.
- Existing regression baseline remains 33/34 on public preview; the sole failure is the documented Cloudflare credentialed `OPTIONS` edge policy, unrelated to this feature. FastAPI origin CORS remains correct.

## 2026-07-20 — Production BuildImage Failure Fix
- Corrected only production build packaging after `InitialDeploy.BuildImage` failed with `TerminalCloudBuildFailure`; no UI, API, database, routing, operational configuration, or business behavior changed.
- Reduced `backend/requirements.txt` from 127 preview-environment packages to 17 cleanly resolved runtime dependencies required by the backend imports. Removed the unused internal remote wheel and unrelated AI/cloud/test packages from the production install set.
- Added `downloads/*.zip` exclusions to `.gitignore`, `.dockerignore`, and `.gcloudignore`. The two archives had already been committed, so ignore rules alone were insufficient; commit `39c8736` removed them from git tracking while preserving downloadable local copies. The tracked production source dropped from approximately 122 MB to 57 MB.
- Clean production verification passes: fresh Python virtual-environment install, backend import/start with 44 routes, fresh Yarn frozen-lock install, Node syntax, ZIP exclusion checks, and deployment readiness analysis all pass.
- Functional regression remains unchanged: 33/34 public-preview tests pass, with the sole pre-existing failure caused by Cloudflare intercepting credentialed `OPTIONS`; FastAPI origin CORS passes and this does not affect the BuildImage correction.
- Next deployment action: close the stale failed-deployment overlay, then use `Deploy / Redeploy → Deploy Now` for a new production attempt.

## 2026-07-20 — Builder's Contest Deployment Readiness
- The contest form correctly identifies `zlina-hub-central` but reports it as not yet published; `Pubblica e invia` redirects to chat to initiate the publication workflow.
- Deployment readiness analysis passes with no application blockers: frontend static server on port 3000, FastAPI backend on port 8001, MongoDB configuration, `/api` proxy routing, environment variables, CORS, compilation, dependencies, and supervisor configuration are valid.
- Required next action is platform publication of `zlina-hub-central`, followed by returning to the Builder's Contest form and submitting the now-published app.

## 2026-07-20 — Submission Readiness: Undefined-Variable P0
- Resolved exactly five static-analysis findings with inert initializations only: `row` and `meta` in `backend/server.py`, `k` in `tests/pos_price_audit.py`, and `sku` / `path` in `backend/tests/test_smart_table_images_and_flow.py`.
- No functions were split or restructured. APIs, UI, routing, MongoDB schemas, data models, and business behavior remain unchanged.
- Python compilation and Ruff F821 checks pass. The price audit confirms 117 products, zero price/layout/category drift, and no missing or zero prices.
- Complete focused application regression passes: 33 public-preview workflow tests plus the explicit credentialed CORS preflight at the FastAPI origin (34/34 checks), covering Smart Table Operations, customer flow, POS/KDS synchronization, Inventory, Digital Assets, CEO360, authentication, and receipt/void lifecycle.
- Frontend/proxy verification passes 10/10 across the public preview and local frontend service for root, `/api/ping`, Smart Table Operations, Smart Table kiosk, and CEO360.
- Public preview Cloudflare intercepts credentialed `OPTIONS` with wildcard CORS headers before FastAPI. The FastAPI origin returns the required explicit origin and `Access-Control-Allow-Credentials: true`; same-origin login and all application flows pass. This pre-existing edge-policy discrepancy is not caused by the five-variable patch and application code was intentionally left unchanged.
- Test evidence: `/app/test_reports/iteration_20.json`, focused pytest runs, browser smoke verification, origin/edge header comparison, and final layered regression command.

## 2026-07-20 — Smart Table Operations Staff Control
- Corrected the operating model by keeping `smart_table_kiosk.html` customer-facing and adding the completely separate staff page `smart_table_operations.html`. The staff page contains no catalog, add-to-cart, or customer order-placement controls; the customer page contains no staff-panel link.
- Preserved the customer menu’s 8 categories, 65 products, prices, local thumbnails, cart, ordering submission, and responsive layout. Added only the user-authorized compact Assistance and Request Bill actions plus invisible 15-second device heartbeat telemetry.
- Added MongoDB collections for `smart_table_sessions`, `smart_table_requests`, `smart_table_events`, and `smart_table_staff_state`, with indexes and Pydantic response contracts. No MongoDB `_id` values are exposed.
- Added heartbeat, customer request, operations overview/detail, and staff action APIs. Customer requests create Smart Table events, CEO360 command records, and synchronized table-order flags without modifying the existing POS, CEO360, Warehouse, Kitchen, or Digital Assets frontend modules.
- Staff overview monitors the canonical 23 restaurant tables (T01–T19 and D01–D04) every three seconds and excludes legacy TST test tables. Each card includes table, connection, guests, connected time, state, order status/total, Kitchen status, assistance, bill, last activity, zone, seats, and telemetry source.
- Supported states: Free, Customer connected, Order submitted, In preparation, Ready, Assistance requested, Bill requested, and Closed. Staff can set state, set/clear guest overrides, update Kitchen status, acknowledge/resolve requests, mark payment, close, and reset a table.
- Detail view includes ordered items, customer requests, order/Kitchen event history, timestamps, connection/guest source, Kitchen status, bill/payment status, and all staff actions.
- Guest count uses active customer sessions. No heartbeat is labeled exactly `SIMULATED / NO LIVE TELEMETRY`; staff overrides are labeled `MANUAL STAFF OVERRIDE`; live devices are labeled `LIVE CUSTOMER HEARTBEAT`.
- Module connection health covers POS, Kitchen, Warehouse, CEO360 Data Bus, and Smart Table customer sessions using existing MongoDB records.
- Acceptance: `/app/backend/tests/test_smart_table_operations_regression.py` passes 14/14; customer/staff separation, 23-table aggregation, heartbeat expiry, multi-guest count, assistance/bill synchronization, order/KDS history, all eight states, payment/close/reset, desktop/tablet/mobile layouts, polling, and cleanup pass. The HIGH stale-KDS reset issue from `/app/test_reports/iteration_19.json` was fixed by archiving Smart Table KDS linkage on reset; targeted re-test confirms Free + Not sent + zero active KDS rows remains clean after a four-second polling cycle.

## 2026-07-20 — Smart Table Local Product Thumbnails
- Enhanced only `smart_table_kiosk.html`; CEO360, POS, Warehouse, Kitchen, Delivery, Digital Assets, catalog data, prices, categories, cart, and order business logic remain unchanged.
- Added a complete local SKU image map for all 65 Smart Table catalog products across 8 categories. Exact `assets/product_photos/*.webp` images are used where available; unmatched products use compact local category WebP fallbacks only. No external image URLs are permitted.
- Replaced decorative background images with semantic native `<img>` thumbnails using `object-fit: contain`, centered layout, intrinsic dimensions, `loading="lazy"`, `decoding="async"`, one-shot local error fallback, alt text, and stable image `data-testid` selectors.
- Reduced thumbnail containers to 132 px desktop and 92 px mobile and lowered card minimum heights, removing unnecessary empty image space without changing the two-column mobile grid or card actions.
- Acceptance: 65/65 products and 8/8 categories render one valid local image; all mapped/fallback files exist and return HTTP 200; no external image requests or console errors; names/categories/prices match `/api/catalog`; category switching, repeated cart additions, totals, checkout, backend SMART_TABLE persistence, desktop/tablet/mobile overflow, and compact sizing pass. See `/app/test_reports/iteration_18.json` and `/app/backend/tests/test_smart_table_images_and_flow.py`.

## 2026-07-20 — Remaining Official LAB Digital Assets Registered
- Received 29 uploaded artifacts, identified 28 unique images, removed one byte-identical duplicate, and excluded one unrelated POS screenshot. The remaining 26 original files were copied without recompression into `assets/lab`.
- Added 12 missing MongoDB-backed Digital Assets using the existing LAB-001 architecture: LAB-003, LAB-004, LAB-005, LAB-006, LAB-007, LAB-008, LAB-009, LAB-010, LAB-011, LAB-012, LAB-013, and LAB-014. No LAB-002 board was present in the uploaded set, so no unsupported asset was invented.
- LAB-001 was explicitly protected from updates with insert-only seed behavior; its name, 51 kg / 271 portions metadata, board path, maintenance data, and original temperature fallback algorithm remain unchanged.
- The registry now contains 13 assets and 27 preserved official Technical Boards: LAB-001 (1), LAB-003 (11), LAB-004 (1), LAB-005 (1), LAB-006 (1), LAB-007 (1), LAB-008 (1), LAB-009 (2), LAB-010 (1), LAB-011 (1), LAB-012 (3), LAB-013 (2), LAB-014 (1).
- Extended the existing Technical Board view into a responsive multi-document gallery. Every board remains byte-identical to the uploaded source and has an individual full-resolution link.
- Every new Digital Twin uses the existing Live Dashboard, editable MongoDB maintenance, alarms, asset status, POS/Warehouse/Product Identity/Kitchen/Delivery/Data Bus module links, and clearly labeled deterministic telemetry fallback.
- Added asset-specific capacity, temperature ranges, stock applicability, inventory matching terms, and technical specifications for preparation/service, fish/freezer storage, dessert, pizza, washing, dry storage, extraction, chemicals, beverage display, and Smart Table assets.
- Acceptance: `/app/backend/tests/test_digital_assets_api.py` passes 10/10; all 13 registry cards and 27 images pass API/image integrity tests; maintenance persistence/restore passes for LAB-003/009/013/014; all cards/twins, multi-board galleries, six module links, source labels, desktop and mobile layouts pass frontend regression. See `/app/test_reports/iteration_17.json`.

## 2026-07-20 — CEO360 Digital Assets / Digital Twin Platform
- Extended the existing CEO360 visual system with a new `Digital Assets` sidebar section, registry, and per-asset Digital Twin pages without replacing the existing LAB Manager or changing any existing module.
- Registered every official LAB technical board currently available in the workspace: `LAB-001 — Banco lavoro principale refrigerato`. Its original board remains unchanged at `assets/lab/LAB001_banco_lavoro_refrigerato.jpg` and is displayed in a dedicated Technical Board view with a full-resolution link.
- Added MongoDB-backed `digital_assets` and `digital_asset_events` collections plus registry, detail/live, and editable-maintenance APIs. Responses exclude MongoDB `_id` values and use Pydantic response models.
- LAB-001 official metadata includes category, description, 51 kg nominal capacity, 271 documented portions, +2°C/+4°C operating range, status, capacity breakdown, maintenance record, and extracted technical specifications.
- Each twin has two views: exact Technical Board documentation and Live Dashboard. Live metrics include status, temperature, stock, available capacity, alarms, maintenance, update time, and connected modules.
- Live integrations read real MongoDB data from POS receipts, Warehouse inventory, Product Identity catalog, and Kitchen/KDS. Delivery and CEO360 Data Bus enrich the twin from live local operational data. Missing equipment temperature telemetry uses a deterministic five-minute fallback labeled exactly `Simulated / No live telemetry`.
- Maintenance is editable and persistent for status, notes, last service date, next service date, and responsible person. Updates create an asset event audit record.
- Connected module actions cover POS, Warehouse, Product Identity, Kitchen, Delivery, and CEO360 Data Bus. All new critical/interactive elements have stable `data-testid` selectors.
- Acceptance: backend Digital Assets regression suite passes 4/4; frontend registry, board, live dashboard, all six module links, maintenance persistence, back navigation, existing-module regression, and desktop/mobile overflow tests pass. The single casing issue from `/app/test_reports/iteration_16.json` was fixed and selector-level retesting confirms exact visible fallback text.

## 2026-07-20 — Final 117-Product POS Photography Catalog
- Replaced generic, placeholder, screenshot-style, and mismatched POS product imagery with 117 local, optimized 900×600 WebP assets; branded products use official manufacturer or clean retail packshots where available, and generic products use realistic food photography.
- Updated `ZLINA_PROD_IMAGES` without changing any product name, category, or price. The active `photo_edition` runtime asset paths were synchronized to the same approved catalog so the live POS displays the final images.
- Restored only the four user-authorized missing Snacks entries: Chicken Wings 18, Chicken Box XXL, Frikadelle + Pommes, and Fisch Frikadelle + Pommes. Snacks alone uses the existing grid with a fourth row; all other category layouts remain unchanged.
- Final frontend acceptance: 117/117 cards render across 11 categories, 117 unique local image paths return HTTP 200 valid WebP content, all restored products retain their original prices and add the correct order line, and desktop/narrow viewport overflow checks pass. See `/app/test_reports/iteration_15.json`.

## 2026-07-19 — POS Missing Price Completion
- Populated all 37 previously zero/missing entries in the POS selling-price map with realistic category-based demo values.
- Preserved every existing non-zero price, product name, category, layout, and interface element exactly.
- Zero-valued local menu overrides can no longer erase an existing valid selling price.

## 2026-07-19 — Bike Delivery Icon Restoration
- Restored the original `bike_link_logo_round.png` artwork as explicit image elements inside both existing circular delivery controls: the order-panel Bike Delivery shortcut and the bottom-right Kitchen Delivery action.
- Existing positions, dimensions, click behavior, CSS backgrounds, and every unrelated interface element remain unchanged.

## 2026-07-19 — POS Brand Header Refinement
- Replaced only the top-left oversized `ZLINA POS` overlay with a compact premium lockup: white `ZLINA`, green `OS 2.0`, and letter-spaced green `POS PRO`.
- The brand remains fixed and non-interactive, so POS layout geometry, categories, controls, colors, and spacing are unchanged.

## 2026-07-19 — P0 Final Corrections

### Scope completed
- Preserved exactly seven Shell modules in order: POS → Sala → Smart Table → KDC → ZHC → DRK → CEO360; no duplicate HUB module.
- Moved the usable Magazzino interface exclusively into CEO360 and replaced the former POS inventory control with RG KOPIE.
- Added MongoDB-backed products, stock, suppliers, pricing, image paths, structured BOMs, adjustments, movements, receipts, print copies, manager authorization, Storn audits, exact inventory restoration, and KDC/DRK void synchronization.
- Paid POS receipts reduce exact mapped stock or explicitly defined BOM ingredients. Unmapped sales are accepted without inferred consumption.
- Added Shell iframe stacking fixes and verified relevant controls in normal, direct-open, Shell, fullscreen, and kiosk-like viewport modes.

### Implementation map
- `backend/server.py`: inventory/receipt/auth APIs, legacy localStorage migration, bcrypt manager seed, 15-minute JWT + httpOnly cookie/bearer fallback, deterministic brute-force lockout, copy/void audit, and exact stock reversal.
- `ceo360_control_center.html`: CEO360 Magazzino tab with stock KPIs, product/image/pricing/BOM editor, supplier controls, carico/scarico, and movement history.
- `zlina_ready_centrale_pos.html`: RG KOPIE history, both existing print approaches, manager authorization followed by Storn mode, paid-receipt persistence, outbox retry, and totals correction.
- `ZLINA_OS_2_0_SHELL.html`: active iframe/sidebar z-index and pointer-event hardening without changing module count or order.

### Acceptance status
- `/app/backend/tests/test_zlina_p0_acceptance.py`: 5/5 tests pass against the application origin, covering manager auth/cookie/lockout/CORS, BOM stock reduction, both receipt copies, authorized Storn, exact inventory restore, movement audit, and linked KDC/DRK void sync.
- Public preview: all application lifecycle/auth tests pass except a credentialed CORS OPTIONS assertion intercepted by the preview Cloudflare/ingress edge. FastAPI returns explicit origin + credentials internally; same-origin and bearer-token flows work. Resolution requires edge policy changes, not application code.
- Browser acceptance: a real POS payment persisted into RG KOPIE; the seven-module Shell, CEO360 inventory, direct POS, fullscreen, and kiosk-like clicks passed.

### Remaining roadmap
- P1: operational audit reporting and extended offline/error reconciliation. Start only after user accepts P0.
- P2: production printer adapters and richer CEO360 historical reporting. Start only after user accepts P0.

## Original problem statement
Review and improve the uploaded ZLINA OS restaurant operating system. The priority journey is POS → Sala → Smart Table → Kitchen Display, followed by CEO360 and Hub Charge. Assess the existing synchronization model first, then apply the safest solution. Complete code review, functional testing, bug fixes, and UI improvements.

Final user request: retain the existing POS design and behavior while replacing only weak product imagery with locally stored premium photos, then ensure all 117 mapped products are visible and selectable.

Latest CEO360 request: transform CEO360 into a Digital Twin platform by registering every available official LAB board as a Digital Asset with unchanged documentation, live operational state, editable maintenance, and connections across the ZLINA operating modules.

## Architecture decisions
- Preserved the existing standalone HTML modules and their localStorage compatibility.
- Upgraded `zlina_server.py` into a unified, persistent shared core for catalog, table orders, KDS orders, snapshots, and commands.
- Kept localStorage as an offline/same-browser fallback while adding HTTP synchronization for multiple devices on the same ZLINA server.
- Reused the canonical embedded POS catalog so Smart Table cannot drift to a separate product database.
- Retained `ZLINA_OS_2_0_SHELL.html` as the central module launcher and corrected its Hub route.
- Added the managed cloud runtime contract: static frontend on port 3000 and FastAPI/MongoDB backend on port 8001.

## Implemented
- Fixed the POS JavaScript syntax error that prevented a complete script block from loading.
- Added shared APIs for health, catalog, table orders, KDS lifecycle, snapshots, and commands, with persistent JSON state.
- Connected Smart Table orders to Sala/POS shared table state and automatically routed food/drink lines to kitchen/bar queues.
- Fixed KDC server discovery, reduced excessive polling, prevented click-loss during rerenders, and verified status progression.
- Rebuilt Smart Table and Hub Charge presentation; refined Shell, Sala, POS, and KDC operational UI and responsive behavior.
- Added stable `data-testid` selectors for critical controls and values.
- Added backend regression coverage; all seven API tests pass, all edited scripts pass syntax checks, and the full browser ordering flow passes.
- Added cloud-ready frontend/backend entrypoints and verified the public preview root and `/api/ping` both return HTTP 200.
- Verified the production flow in isolated browser sessions: Smart Table order persisted in MongoDB, appeared with correct labels/totals in POS and Sala, reached KDC, and retained its updated KDC status in a fresh session.
- Completed Hub Charge as a MongoDB-backed e-mobility service: configurable lockers and fees; table and walk-in sessions; reserved → charging → completed → collected lifecycle; start/end times; POS controls; Sala association; CEO360 KPIs and history; verified in isolated browser sessions.
- Architecture correction: ZHC is the single primary Hub Charge module. POS navigation remains KDC → ZHC → DRK only; standalone Hub links redirect to ZHC. CEO360 keeps a synchronized operational overview and opens ZHC for session management.
- Final navigation contract: exactly POS → Sala → Smart Table → KDC → ZHC → DRK → CEO360. Cameriere/Manager remain internal capabilities, not top-level modules. No separate HUB navigation entry exists.

## Prioritized backlog
### P0
- None. The requested core ordering and kitchen workflow, including the final Speisen layout and side-dish flow, is operational.

### P1
- Add authenticated staff roles and an audit trail for voids, discounts, and KDS overrides.
- Replace JSON-file persistence with a transactional database for multi-location/high-concurrency operation.
- Add automatic retry/outbox indicators when a device is temporarily offline.
- Register additional LAB Digital Twins as soon as further official technical boards are added to `assets/lab`.

### P2
- Feed CEO360 with historical shared-core metrics rather than only current browser state.
- Add QR table onboarding and localized customer menus.
- Add printer adapters and kitchen bump-bar support.

## Next tasks
1. User acceptance review of the finalized Snack and Speisen 3×6 category grids.
2. Configure the preview edge to pass credentialed CORS preflight headers through unchanged if cross-origin cookie testing is required; no application-code change is needed.
3. Upload LAB-002 only if an official technical board becomes available.
4. Pilot on two physical devices connected to the same restaurant network.