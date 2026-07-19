# ZLINA OS P0 Final Acceptance — 2026-07-19

## Environment
- Public preview: `https://zlina-hub-central.preview.emergentagent.com`
- Backend: FastAPI + MongoDB
- Frontend: static HTML modules through Shell and direct URLs
- Manager test account: documented in `/app/memory/test_credentials.md`

## Acceptance matrix

| Flow | Result | Evidence |
|---|---|---|
| Exact seven-module Shell order | PASS | POS → Sala → Smart Table → KDC → ZHC → DRK → CEO360; no duplicate HUB button |
| Create POS order | PASS | Browser selected a real POS product and total changed from `0,00` to `3,00` |
| POS/Sala/KDC/DRK synchronization | PASS | Automated lifecycle created linked kitchen/bar orders and verified API synchronization |
| Complete payment | PASS | Browser confirmed Bar payment and created a MongoDB receipt |
| Receipt history | PASS | Paid receipt appeared immediately in RG KOPIE history |
| RG KOPIE replaces Magazzino | PASS | POS exposes `pos-rg-kopie-button`; no `btnMagazzino` control remains |
| Reprint — POS overlay | PASS | UI action available; copy audit increments through `pos_overlay` |
| Reprint — print window | PASS | UI action available; copy audit increments through window print method |
| Inventory reduction | PASS | Defined BOM test reduced ingredient stock `10 → 8`; exact mapping/unmapped-safe behavior verified |
| Manager authorization | PASS | Bcrypt account, 15-minute JWT, httpOnly cookie/bearer fallback, and deterministic 5-attempt lockout verified |
| Existing Storn handoff | PASS | RG KOPIE authorizes manager first, activates existing POS Storn mode, then performs server void |
| POS/backend totals correction | PASS | Receipt becomes `voided`; POS sale total is corrected and receipt net totals exclude voided sale |
| Exact inventory restoration | PASS | Ingredient stock restored `8 → 10`; no BOM recomputation is used during reversal |
| Movement and audit history | PASS | `sale`, `void_restore`, `receipt_copy`, `manager_authorized`, and `authorized_storn` records verified |
| KDC/DRK void sync | PASS | Linked kitchen and bar order statuses synchronize to `voided` |
| ZHC and CEO360 availability | PASS | ZHC remains the sole Hub Charge module; CEO360 inventory loaded 500+ MongoDB products |
| Normal/direct-open mode | PASS | Direct POS payment and RG KOPIE flow verified |
| Shell iframe mode | PASS | Shell module navigation, CEO inventory, and RG KOPIE verified |
| Fullscreen/kiosk-like mode | PASS | Active iframe/sidebar stacking fixed; RG KOPIE and CEO inventory controls remained clickable |
| New control test IDs | PASS | New inventory, receipt, auth, copy, void, and Shell controls expose stable `data-testid` values |

## Automated results
- `REACT_APP_BACKEND_URL=http://127.0.0.1:8001 pytest -q /app/backend/tests/test_zlina_p0_acceptance.py` → **5 passed**.
- Public preview application tests excluding edge-preflight infrastructure assertion → **4 passed**.
- HTML inline JavaScript syntax checks → **PASS** for POS, CEO360, and Shell.

## External edge limitation
- The public preview Cloudflare/ingress layer intercepts OPTIONS and emits wildcard CORS headers before FastAPI.
- FastAPI itself returns explicit allowed origin and `Access-Control-Allow-Credentials: true`; the same-origin ZLINA UI and bearer-token Storn flow work.
- This is not fixable inside the application repository and requires preview edge/ingress policy changes.

## Mocking
- No APIs or product flows are mocked.