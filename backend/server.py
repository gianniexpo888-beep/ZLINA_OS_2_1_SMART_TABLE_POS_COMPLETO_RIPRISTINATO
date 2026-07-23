import csv
import json
import os
import re
import threading
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import bcrypt
import jwt
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pymongo import MongoClient, ReturnDocument, UpdateOne
from digital_assets_catalog import missing_digital_assets


ROOT = Path(__file__).resolve().parent.parent
load_dotenv(Path(__file__).resolve().parent / ".env")

MONGO_URL = os.environ.get("MONGO_URL")
DB_NAME = os.environ.get("DB_NAME")
if not MONGO_URL or not DB_NAME:
    raise RuntimeError("MONGO_URL and DB_NAME are required")

client = MongoClient(MONGO_URL, serverSelectionTimeoutMS=5000)
db = client[DB_NAME]
table_orders = db.table_orders
kds_orders = db.kds_orders
request_ids = db.request_ids
commands = db.commands
snapshots = db.snapshots
hub_sessions = db.hub_sessions
hub_config = db.hub_config
inventory_products = db.inventory_products
inventory_movements = db.inventory_movements
inventory_suppliers = db.inventory_suppliers
receipts = db.receipts
receipt_audits = db.receipt_audits
manager_users = db.manager_users
login_attempts = db.login_attempts
digital_assets = db.digital_assets
digital_asset_events = db.digital_asset_events
smart_table_sessions = db.smart_table_sessions
smart_table_requests = db.smart_table_requests
smart_table_events = db.smart_table_events
smart_table_staff_state = db.smart_table_staff_state
LOCK = threading.RLock()

JWT_SECRET = os.environ.get("JWT_SECRET")
MANAGER_EMAIL = os.environ.get("MANAGER_EMAIL")
MANAGER_PASSWORD = os.environ.get("MANAGER_PASSWORD")
if not JWT_SECRET or not MANAGER_EMAIL or not MANAGER_PASSWORD:
    raise RuntimeError("JWT_SECRET, MANAGER_EMAIL and MANAGER_PASSWORD are required")

app = FastAPI(title="ZLINA Core", version="2.1")
cors_origins = [item.strip() for item in os.environ.get("CORS_CREDENTIAL_ORIGINS", "").split(",") if item.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ManagerLoginResponse(BaseModel):
    ok: bool
    accessToken: str
    manager: dict[str, Any]


class InventoryResponse(BaseModel):
    ok: bool
    products: list[dict[str, Any]]
    suppliers: list[dict[str, Any]]
    summary: dict[str, Any]


class InventoryProductResponse(BaseModel):
    ok: bool
    product: dict[str, Any]


class InventoryMovementsResponse(BaseModel):
    ok: bool
    movements: list[dict[str, Any]]


class SupplierResponse(BaseModel):
    ok: bool
    supplier: dict[str, Any]


class ReceiptsResponse(BaseModel):
    ok: bool
    receipts: list[dict[str, Any]]
    summary: dict[str, Any]


class ReceiptResponse(BaseModel):
    ok: bool
    receipt: dict[str, Any]


class DigitalAssetsResponse(BaseModel):
    ok: bool
    assets: list[dict[str, Any]]


class DigitalAssetResponse(BaseModel):
    ok: bool
    asset: dict[str, Any]
    live: dict[str, Any]


class DigitalAssetMaintenanceResponse(BaseModel):
    ok: bool
    asset: dict[str, Any]


class DigitalAssetMaintenanceUpdate(BaseModel):
    status: str = ""
    notes: str = ""
    lastServiceDate: str = ""
    nextServiceDate: str = ""
    responsiblePerson: str = ""


class SmartTableOperationsResponse(BaseModel):
    ok: bool
    tables: list[dict[str, Any]]
    summary: dict[str, Any]
    connections: list[dict[str, Any]]
    updatedAt: str


class SmartTableOperationDetailResponse(BaseModel):
    ok: bool
    table: dict[str, Any]
    updatedAt: str


class SmartTableSessionResponse(BaseModel):
    ok: bool
    session: dict[str, Any]
    activeGuests: int


class SmartTableRequestResponse(BaseModel):
    ok: bool
    request: dict[str, Any]


class SmartTableActionResponse(BaseModel):
    ok: bool
    table: dict[str, Any]


def now_iso():
    return datetime.now(timezone.utc).isoformat()


def as_number(value, default=0.0):
    try:
        return float(value)
    except (TypeError, ValueError):
        return float(default)


def bool_value(value):
    return str(value or "").strip().lower() in {"1", "true", "yes", "si", "sì"}


def normalize_inventory_text(value):
    return re.sub(r"[^a-z0-9]+", " ", str(value or "").lower()).strip()


def ensure_manager_user():
    email = MANAGER_EMAIL.strip().lower()
    current = manager_users.find_one({"email": email}, {"_id": 0})
    encoded = MANAGER_PASSWORD.encode("utf-8")
    if current and bcrypt.checkpw(encoded, current["passwordHash"].encode("utf-8")):
        return current
    password_hash = bcrypt.hashpw(encoded, bcrypt.gensalt()).decode("utf-8")
    manager = {
        "id": current.get("id") if current else "MGR-" + uuid.uuid4().hex[:12],
        "email": email,
        "name": "ZLINA Manager",
        "role": "manager",
        "passwordHash": password_hash,
        "active": True,
        "updatedAt": now_iso(),
        "createdAt": current.get("createdAt") if current else now_iso(),
    }
    manager_users.replace_one({"email": email}, manager, upsert=True)
    return manager


def create_manager_token(manager):
    payload = {
        "sub": manager["id"],
        "email": manager["email"],
        "role": "manager",
        "type": "access",
        "exp": datetime.now(timezone.utc) + timedelta(minutes=15),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def require_manager(request: Request):
    authorization = request.headers.get("Authorization", "")
    token = authorization[7:] if authorization.startswith("Bearer ") else request.cookies.get("zlina_manager_access", "")
    if not token:
        raise HTTPException(status_code=401, detail="Manager authorization required")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Manager authorization expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid manager authorization")
    if payload.get("type") != "access" or payload.get("role") != "manager":
        raise HTTPException(status_code=403, detail="Manager role required")
    manager = manager_users.find_one(
        {"id": payload.get("sub"), "active": True},
        {"_id": 0, "passwordHash": 0},
    )
    if not manager:
        raise HTTPException(status_code=401, detail="Manager account is not active")
    return manager


def existing_product_images():
    try:
        source = (ROOT / "zlina_ready_centrale_pos.html").read_text(encoding="utf-8")
        match = re.search(
            r"const PROD=(\{.*?\});\s*window\.marinaGetCategoryImage",
            source,
            re.S,
        )
        return json.loads(match.group(1)) if match else {}
    except (OSError, ValueError, AttributeError):
        return {}


def ensure_inventory_seeded():
    csv_path = ROOT / "lista_prodotti_inventario_completo_v13_4.csv"
    if not csv_path.exists():
        return
    images = existing_product_images()
    rows = []
    suppliers = set()
    with csv_path.open(encoding="utf-8-sig", newline="") as stream:
        for raw in csv.DictReader(stream):
            sku = str(raw.get("sku") or "").strip().upper()
            name = str(raw.get("name") or "").strip()
            if not sku or not name:
                continue
            category = str(raw.get("category") or "").strip()
            supplier = str(raw.get("supplier") or "").strip()
            if supplier:
                suppliers.add(supplier)
            image_key = f"{category.upper().replace('Ä', 'AE')}|{name}"
            rows.append(
                {
                    "sku": sku,
                    "name": name,
                    "menuName": name,
                    "category": category,
                    "menuCategory": category.upper().replace("Ä", "AE"),
                    "supplier": supplier,
                    "unit": str(raw.get("unit") or "pz").strip() or "pz",
                    "pack": str(raw.get("pack") or "").strip(),
                    "qty": as_number(raw.get("qty")),
                    "min": max(0, as_number(raw.get("min"))),
                    "ideal": max(0, as_number(raw.get("ideal"))),
                    "price": max(0, as_number(raw.get("price"))),
                    "cost": max(0, as_number(raw.get("cost"))),
                    "avgCost": max(0, as_number(raw.get("cost"))),
                    "expiryEnabled": bool_value(raw.get("expiryEnabled")),
                    "inventoryOnly": bool_value(raw.get("inventoryOnly")),
                    "active": True,
                    "image": images.get(image_key, ""),
                    "recipeText": "",
                    "bom": [],
                    "createdAt": now_iso(),
                    "updatedAt": now_iso(),
                }
            )
    if rows:
        unique_rows = {row["sku"]: row for row in rows}
        inventory_products.bulk_write(
            [UpdateOne({"sku": sku}, {"$setOnInsert": row}, upsert=True) for sku, row in unique_rows.items()],
            ordered=False,
        )
    if suppliers:
        inventory_suppliers.bulk_write(
            [
                UpdateOne(
                    {"name": name},
                    {
                        "$setOnInsert": {
                            "id": "SUP-" + uuid.uuid4().hex[:10],
                            "name": name,
                            "email": "",
                            "phone": "",
                            "notes": "",
                            "createdAt": now_iso(),
                            "updatedAt": now_iso(),
                        }
                    },
                    upsert=True,
                )
                for name in sorted(suppliers)
            ],
            ordered=False,
        )


def inventory_product_for_line(line):
    sku = str(line.get("inventorySku") or line.get("sku") or "").strip().upper()
    if sku:
        product = inventory_products.find_one({"sku": sku}, {"_id": 0})
        if product:
            return product
    name = normalize_inventory_text(line.get("name") or line.get("label"))
    if not name:
        return None
    matches = list(inventory_products.find({}, {"_id": 0}).limit(1000))
    exact = [item for item in matches if normalize_inventory_text(item.get("menuName") or item.get("name")) == name]
    return exact[0] if len(exact) == 1 else None


def apply_inventory_sale(lines, reference):
    impact = []
    movement_rows = []
    for line in lines:
        if line.get("haus") or line.get("wr"):
            continue
        sold_qty = max(0, as_number(line.get("qty"), 1))
        if sold_qty <= 0:
            continue
        product = inventory_product_for_line(line)
        if not product:
            continue
        bom = product.get("bom") if isinstance(product.get("bom"), list) else []
        targets = []
        if bom:
            for component in bom:
                component_sku = str(component.get("sku") or "").strip().upper()
                component_qty = max(0, as_number(component.get("qty"))) * sold_qty
                if component_sku and component_qty:
                    targets.append((component_sku, component_qty, product["sku"]))
        else:
            targets.append((product["sku"], sold_qty, ""))
        for target_sku, quantity, recipe_sku in targets:
            target = inventory_products.find_one({"sku": target_sku}, {"_id": 0})
            if not target:
                continue
            before = as_number(target.get("qty"))
            after = before - quantity
            inventory_products.update_one(
                {"sku": target_sku},
                {"$set": {"qty": after, "updatedAt": now_iso()}},
            )
            record = {
                "id": "MOV-" + uuid.uuid4().hex[:14],
                "sku": target_sku,
                "type": "sale",
                "qty": -quantity,
                "beforeQty": before,
                "afterQty": after,
                "reference": reference,
                "recipeSku": recipe_sku,
                "note": "POS sale" if not recipe_sku else f"BOM consumption for {recipe_sku}",
                "createdAt": now_iso(),
            }
            movement_rows.append(record)
            impact.append({"sku": target_sku, "qty": quantity, "recipeSku": recipe_sku})
    if movement_rows:
        inventory_movements.insert_many([row.copy() for row in movement_rows])
    return impact


def restore_inventory_impact(impact, reference):
    restored = []
    for item in impact or []:
        sku = str(item.get("sku") or "").strip().upper()
        quantity = max(0, as_number(item.get("qty")))
        product = inventory_products.find_one({"sku": sku}, {"_id": 0})
        if not product or not quantity:
            continue
        before = as_number(product.get("qty"))
        after = before + quantity
        inventory_products.update_one(
            {"sku": sku},
            {"$set": {"qty": after, "updatedAt": now_iso()}},
        )
        movement = {
            "id": "MOV-" + uuid.uuid4().hex[:14],
            "sku": sku,
            "type": "void_restore",
            "qty": quantity,
            "beforeQty": before,
            "afterQty": after,
            "reference": reference,
            "recipeSku": str(item.get("recipeSku") or ""),
            "note": "Inventory restored by authorized Storn",
            "createdAt": now_iso(),
        }
        inventory_movements.insert_one(movement.copy())
        restored.append({"sku": sku, "qty": quantity})
    return restored


def receipt_summary():
    paid = list(receipts.find({"status": "paid"}, {"_id": 0, "total": 1}))
    voided = list(receipts.find({"status": "voided"}, {"_id": 0, "total": 1}))
    paid_total = round(sum(as_number(row.get("total")) for row in paid), 2)
    voided_total = round(sum(as_number(row.get("total")) for row in voided), 2)
    return {
        "paidCount": len(paid),
        "voidedCount": len(voided),
        "paidTotal": paid_total,
        "voidedTotal": voided_total,
        "netTotal": paid_total,
    }


DIGITAL_ASSET_DEFAULTS = [
    {
        "code": "LAB-001",
        "name": "Banco lavoro principale refrigerato",
        "category": "Refrigerazione e preparazione alimentare",
        "description": "Banco lavoro principale refrigerato con organizzazione lineare, quattro cassetti refrigerati, griglia liscia, friggitrici a due vasche e zona preparazione.",
        "capacity": {
            "display": "51 kg nominali · 271 porzioni documentate",
            "totalKg": 51,
            "documentedPortions": 271,
            "details": [
                {"name": "Pommes · cassetto 1", "quantity": "10 kg", "portions": "50 × 200 g"},
                {"name": "Kringol", "quantity": "10 kg", "portions": "50 × 200 g"},
                {"name": "Nugges / Chicken Nuggets", "quantity": "16 kg", "portions": "96 × 7 pezzi"},
                {"name": "Pommes aggiuntive", "quantity": "15 kg", "portions": "75 × 200 g"},
            ],
        },
        "operatingTemperature": {"minC": 2, "maxC": 4, "display": "+2°C / +4°C"},
        "status": "operational",
        "maintenance": {
            "status": "Non pianificata",
            "notes": "Nessuna informazione di manutenzione presente nella scheda tecnica ufficiale.",
            "lastServiceDate": "",
            "nextServiceDate": "",
            "responsiblePerson": "",
            "updatedAt": "",
        },
        "technicalSpecifications": [
            {"label": "Materiale", "value": "Acciaio Inox AISI 304 · facile da pulire"},
            {"label": "Refrigerazione", "value": "4 cassetti refrigerati"},
            {"label": "Ventilazione", "value": "Ventilazione assistita · temperatura uniforme"},
            {"label": "Controllo", "value": "Display digitale preciso e affidabile"},
            {"label": "Compressore", "value": "Alta efficienza · risparmio energetico"},
            {"label": "Sicurezza", "value": "Chiusura con chiave e protezione del contenuto"},
            {"label": "Linea operativa", "value": "Griglia liscia · friggitrici 2 vasche · banco preparazione"},
        ],
        "boardImage": "assets/lab/LAB001_banco_lavoro_refrigerato.jpg",
        "boardType": "Official LAB Technical Board",
        "connectedModules": ["POS", "Warehouse", "Product Identity", "Kitchen", "Delivery", "CEO360 Data Bus"],
        "createdAt": now_iso(),
        "updatedAt": now_iso(),
    }
]
DIGITAL_ASSET_DEFAULTS.extend(missing_digital_assets(now_iso()))


def ensure_digital_assets_seeded():
    for asset in DIGITAL_ASSET_DEFAULTS:
        if asset["code"] == "LAB-001":
            digital_assets.update_one(
                {"code": asset["code"]},
                {"$setOnInsert": asset.copy()},
                upsert=True,
            )
            continue
        maintenance = asset.get("maintenance", {}).copy()
        official = {key: value for key, value in asset.items() if key not in {"maintenance", "createdAt"}}
        digital_assets.update_one(
            {"code": asset["code"]},
            {
                "$set": official,
                "$setOnInsert": {"maintenance": maintenance, "createdAt": asset["createdAt"]},
            },
            upsert=True,
        )


def digital_asset_document(code):
    return digital_assets.find_one({"code": str(code).strip().upper()}, {"_id": 0})


def deterministic_asset_fallback(asset):
    code = asset["code"]
    bucket = int(datetime.now(timezone.utc).timestamp() // 300)
    seed = sum(ord(char) for char in code) + bucket
    temperature_range = asset.get("operatingTemperature") or {}
    minimum = as_number(temperature_range.get("minC"))
    maximum = as_number(temperature_range.get("maxC"))
    if code == "LAB-001":
        temperature = round(3 + ((seed % 9) - 4) * 0.08, 1)
    else:
        center = (minimum + maximum) / 2
        spread = max(0.1, abs(maximum - minimum) * 0.08)
        temperature = round(center + ((seed % 9) - 4) * spread / 4, 1)
    occupancy = 67 + (seed % 12)
    nominal = as_number((asset.get("capacity") or {}).get("nominalValue"))
    if code == "LAB-001":
        nominal = 51
    if nominal <= 0:
        nominal = 100
    stock_value = round(nominal * occupancy / 100, 1)
    return {
        "temperature": temperature,
        "stockValue": stock_value,
        "availableValue": round(nominal - stock_value, 1),
        "occupancyPercent": occupancy,
    }


def digital_asset_live(asset):
    code = asset["code"]
    fallback = deterministic_asset_fallback(asset)
    product_terms = tuple(asset.get("inventoryTerms") or ())
    row = None
    if code == "LAB-001":
        product_terms = ("pommes", "kringel", "nugget", "nagges", "nugges")
    inventory_rows = list(
        inventory_products.find(
            {},
            {"_id": 0, "sku": 1, "name": 1, "menuName": 1, "qty": 1, "min": 1, "ideal": 1, "unit": 1},
        ).limit(2000)
    )
    matched_inventory = [
        row
        for row in inventory_rows
        if product_terms and any(normalize_inventory_text(term) in normalize_inventory_text(row.get("menuName") or row.get("name")) for term in product_terms)
    ]
    low_inventory = [row for row in matched_inventory if as_number(row.get("qty")) <= as_number(row.get("min"))]
    ideal_rows = [row for row in matched_inventory if as_number(row.get("ideal")) > 0]
    stock_applicable = asset.get("stockApplicable", True)
    if not stock_applicable:
        stock_metric = {
            "value": "Non applicabile",
            "numeric": 0,
            "source": "derived",
            "sourceLabel": "Official asset configuration",
            "matchedProducts": 0,
        }
    elif matched_inventory:
        healthy_count = sum(
            1
            for row in matched_inventory
            if max(0, as_number(row.get("qty"))) > max(0, as_number(row.get("min")))
        )
        stock_percent = round(healthy_count / len(matched_inventory) * 100)
        stock_metric = {
            "value": f"{healthy_count}/{len(matched_inventory)} referenze sopra minimo",
            "numeric": stock_percent,
            "source": "real",
            "sourceLabel": "Warehouse · MongoDB live",
            "matchedProducts": len(matched_inventory),
        }
    else:
        fallback_stock_value = f"{fallback['stockValue']} kg stimati" if code == "LAB-001" else f"{fallback['occupancyPercent']}% stimato"
        stock_metric = {
            "value": fallback_stock_value,
            "numeric": fallback["occupancyPercent"],
            "source": "simulated",
            "sourceLabel": "Simulated / No live telemetry",
            "matchedProducts": 0,
        }
    if not stock_applicable:
        available_metric = {
            "value": str((asset.get("capacity") or {}).get("display") or "Non applicabile"),
            "numeric": as_number((asset.get("capacity") or {}).get("nominalValue")),
            "source": "real",
            "sourceLabel": "Official Technical Board",
        }
    elif ideal_rows:
        occupancy = round(
            sum(min(1, max(0, max(0, as_number(row.get("qty"))) / as_number(row.get("ideal")))) for row in ideal_rows)
            / len(ideal_rows)
            * 100
        )
        available_metric = {
            "value": f"{max(0, 100 - occupancy)}% disponibile",
            "numeric": max(0, 100 - occupancy),
            "source": "real",
            "sourceLabel": "Warehouse · capacità ideale",
        }
    else:
        fallback_capacity_value = f"{fallback['availableValue']} kg stimati" if code == "LAB-001" else f"{max(0, 100 - fallback['occupancyPercent'])}% disponibile"
        available_metric = {
            "value": fallback_capacity_value,
            "numeric": max(0, 100 - fallback["occupancyPercent"]),
            "source": "simulated",
            "sourceLabel": "Simulated / No live telemetry",
        }
    today = datetime.now(timezone.utc).date().isoformat()
    paid_receipts = receipts.count_documents({"status": "paid", "createdAt": {"$regex": f"^{today}"}})
    open_kitchen = kds_orders.count_documents({"station": "kitchen", "status": {"$nin": ["done", "served", "closed", "voided"]}})
    canonical_products = read_catalog().get("products", [])
    maintenance = asset.get("maintenance") or {}
    alarms = []
    if low_inventory:
        alarms.append(
            {
                "level": "warning",
                "title": "Scorta sotto minimo",
                "detail": ", ".join(str(row.get("name") or row.get("sku")) for row in low_inventory[:5]),
                "source": "Warehouse",
            }
        )
    next_service = str(maintenance.get("nextServiceDate") or "")
    if next_service and next_service < today:
        alarms.append(
            {
                "level": "danger",
                "title": "Manutenzione scaduta",
                "detail": f"Intervento previsto il {next_service}",
                "source": "Maintenance Registry",
            }
        )
    if not alarms:
        alarms.append(
            {
                "level": "ok",
                "title": "Nessun allarme attivo",
                "detail": "Controlli operativi nei limiti disponibili.",
                "source": "CEO360",
            }
        )
    status = "attention" if any(item["level"] in {"warning", "danger"} for item in alarms) else "operational"
    temperature_display = f"{fallback['temperature']:+.1f}°C"
    return {
        "code": code,
        "currentStatus": {
            "value": "ATTENZIONE" if status == "attention" else "OPERATIVO",
            "source": "derived",
            "sourceLabel": "CEO360 · stato derivato dai moduli reali",
        },
        "temperature": {
            "value": temperature_display,
            "numeric": fallback["temperature"],
            "source": "simulated",
            "sourceLabel": "Simulated / No live telemetry",
        },
        "stockLevel": stock_metric,
        "availableCapacity": available_metric,
        "alarms": alarms,
        "maintenance": maintenance,
        "lastUpdate": now_iso(),
        "connectedModules": [
            {"id": "pos", "name": "POS", "status": "connected", "value": f"{paid_receipts} ricevute pagate oggi", "source": "real", "sourceLabel": "MongoDB receipts"},
            {"id": "warehouse", "name": "Warehouse", "status": "connected" if matched_inventory else "fallback", "value": f"{len(matched_inventory)} prodotti LAB collegati", "source": "real" if matched_inventory else "simulated", "sourceLabel": "MongoDB inventory" if matched_inventory else "Simulated / No live telemetry"},
            {"id": "product-identity", "name": "Product Identity", "status": "connected", "value": f"{len(canonical_products)} prodotti canonici", "source": "real", "sourceLabel": "Catalogo ZLINA"},
            {"id": "kitchen", "name": "Kitchen", "status": "connected", "value": f"{open_kitchen} comande cucina aperte", "source": "real", "sourceLabel": "MongoDB KDS"},
            {"id": "delivery", "name": "Delivery", "status": "local", "value": "Dati completati dal client CEO360", "source": "local", "sourceLabel": "Local operational data"},
            {"id": "databus", "name": "CEO360 Data Bus", "status": "local", "value": "Eventi completati dal client CEO360", "source": "local", "sourceLabel": "Local operational data"},
        ],
    }


for collection, key in (
    (inventory_products, "sku"),
    (inventory_movements, "id"),
    (receipts, "id"),
    (manager_users, "email"),
    (digital_assets, "code"),
    (digital_asset_events, "id"),
):
    collection.create_index(key, unique=True)
login_attempts.create_index("identifier", unique=True)
ensure_manager_user()


def read_catalog():
    source = (ROOT / "zlina_ready_centrale_pos.html").read_text(encoding="utf-8")
    match = re.search(
        r'<script id="zlina-official-catalog-embedded">window\.ZLINA_OFFICIAL_CATALOG=(.*?);</script>',
        source,
        re.S,
    )
    catalog_data = json.loads(match.group(1)) if match else {"products": []}
    additions_match = re.search(r"const ZLINA_CATALOG_ADDITIONS=(\[.*?\]);", source, re.S)
    additions = json.loads(additions_match.group(1)) if additions_match else []
    existing_ids = {str(product.get("id") or "") for product in catalog_data.get("products", [])}
    catalog_data.setdefault("products", []).extend(
        product for product in additions if str(product.get("id") or "") not in existing_ids
    )
    return catalog_data


def station_for(line):
    station = str(line.get("station", "")).strip().lower()
    if station in {"kitchen", "kdc", "cucina"}:
        return "kitchen"
    if station in {"bar", "drk"}:
        return "bar"
    category = str(line.get("category", "")).upper()
    return "bar" if category in {"GETRÄNKE", "GETRAENKE", "GETRANKE", "ALKOHOL", "KUCHEN", "EIS"} else "kitchen"


SMART_TABLE_STATES = {
    "Free",
    "Customer connected",
    "Order submitted",
    "In preparation",
    "Ready",
    "Assistance requested",
    "Bill requested",
    "Closed",
}

SMART_TABLES = [
    *[{"id": f"T{number:02d}", "seats": seats, "zone": zone} for number, seats, zone in (
        (1, 2, "Finestra"), (2, 2, "Finestra"), (3, 4, "Finestra"), (4, 2, "Finestra"),
        (5, 4, "Finestra"), (6, 2, "Finestra"), (7, 4, "Finestra"), (8, 2, "Finestra"),
        (9, 4, "Finestra"), (10, 2, "Centro"), (11, 4, "Centro"), (12, 2, "Centro"),
        (13, 4, "Centro"), (14, 2, "Centro"), (15, 4, "Centro"), (16, 2, "Interno"),
        (17, 4, "Interno"), (18, 2, "Interno"), (19, 4, "Interno"),
    )],
    *[{"id": f"D{number:02d}", "seats": 6, "zone": "Divano"} for number in range(1, 5)],
]


def smart_table_event(table, event_type, actor="system", details=None):
    event = {
        "id": "STE-" + uuid.uuid4().hex[:14],
        "table": table,
        "type": event_type,
        "actor": actor,
        "details": details if isinstance(details, dict) else {},
        "createdAt": now_iso(),
    }
    smart_table_events.insert_one(event.copy())
    return event


def smart_table_total(lines):
    return round(sum(as_number(line.get("price")) * max(1, as_number(line.get("qty"))) for line in lines or []), 2)


def smart_table_active_sessions(rows, table):
    cutoff = (datetime.now(timezone.utc) - timedelta(seconds=45)).isoformat()
    return [row for row in rows if row.get("table") == table and row.get("active") is True and str(row.get("lastSeen") or "") >= cutoff]


def smart_table_kitchen_status(rows):
    if not rows:
        return "Not sent"
    statuses = [str(row.get("status") or "new").strip().lower() for row in rows]
    if any(status in {"ready", "pronto"} for status in statuses):
        return "Ready"
    if any(status in {"preparing", "preparazione", "in_preparation"} for status in statuses):
        return "In preparation"
    if all(status in {"done", "served", "servito", "closed"} for status in statuses):
        return "Served"
    return "New"


def smart_table_snapshot(table_meta, order, sessions, requests_rows, kds_rows, staff, receipt_rows):
    table_id = table_meta["id"]
    active_sessions = smart_table_active_sessions(sessions, table_id)
    guest_override = staff.get("guestOverride") if isinstance(staff, dict) else None
    if guest_override is not None:
        guests = max(0, int(guest_override))
        guest_source = "MANUAL STAFF OVERRIDE"
    elif active_sessions:
        guests = len({row.get("id") for row in active_sessions})
        guest_source = "LIVE CUSTOMER HEARTBEAT"
    else:
        guests = 0
        guest_source = "SIMULATED / NO LIVE TELEMETRY"
    connected_at_values = [str(row.get("connectedAt") or "") for row in active_sessions if row.get("connectedAt")]
    connected_at = min(connected_at_values) if connected_at_values else ""
    connected_seconds = 0
    if connected_at:
        try:
            connected_seconds = max(0, int((datetime.now(timezone.utc) - datetime.fromisoformat(connected_at.replace("Z", "+00:00"))).total_seconds()))
        except (TypeError, ValueError):
            connected_seconds = 0
    lines = list((order or {}).get("lines") or [])
    table_kds = [
        row
        for row in kds_rows
        if str(row.get("table") or "").strip().upper() == table_id and row.get("smartTableActive") is not False
    ]
    kitchen_status = smart_table_kitchen_status(table_kds)
    active_requests = [row for row in requests_rows if row.get("table") == table_id and row.get("status") in {"open", "acknowledged"}]
    assistance = next((row for row in active_requests if row.get("type") == "assistance"), None)
    bill = next((row for row in active_requests if row.get("type") == "bill"), None)
    payment_receipt = next(
        (
            row
            for row in receipt_rows
            if str(row.get("table") or row.get("tableId") or row.get("salaTable") or "").strip().upper() == table_id
            and row.get("status") == "paid"
        ),
        None,
    )
    payment_status = (staff or {}).get("paymentStatus") or ("Paid" if payment_receipt else "Pending")
    override = (staff or {}).get("statusOverride") or ""
    raw_order_status = str((order or {}).get("status") or "").lower()
    if override == "Closed" or raw_order_status == "closed":
        state = "Closed"
    elif bill:
        state = "Bill requested"
    elif assistance:
        state = "Assistance requested"
    elif override in SMART_TABLE_STATES:
        state = override
    elif kitchen_status == "Ready":
        state = "Ready"
    elif kitchen_status == "In preparation":
        state = "In preparation"
    elif lines:
        state = "Order submitted"
    elif active_sessions:
        state = "Customer connected"
    else:
        state = "Free"
    timestamps = [
        str((order or {}).get("updatedAt") or ""),
        str((staff or {}).get("updatedAt") or ""),
        *[str(row.get("lastSeen") or "") for row in active_sessions],
        *[str(row.get("updatedAt") or row.get("createdAt") or "") for row in table_kds],
        *[str(row.get("updatedAt") or row.get("createdAt") or "") for row in active_requests],
    ]
    last_activity = max((value for value in timestamps if value), default="")
    return {
        "id": table_id,
        "zone": table_meta.get("zone") or "External",
        "seats": int(table_meta.get("seats") or 0),
        "connectionStatus": "Connected" if active_sessions else "Disconnected",
        "guests": guests,
        "guestSource": guest_source,
        "connectedAt": connected_at,
        "connectedSeconds": connected_seconds,
        "state": state,
        "orderStatus": "Submitted" if lines else "No order",
        "orderTotal": smart_table_total(lines),
        "itemCount": int(sum(max(1, as_number(line.get("qty"))) for line in lines)),
        "kitchenStatus": kitchen_status,
        "assistanceRequest": bool(assistance),
        "billRequest": bool(bill),
        "paymentStatus": payment_status,
        "billStatus": "Requested" if bill else (staff or {}).get("billStatus") or "Not requested",
        "lastActivity": last_activity,
        "orderItems": lines,
        "requests": active_requests,
        "kdsOrders": table_kds,
    }


def smart_table_operation_data(include_history=False, selected_table=""):
    orders = list(table_orders.find({}, {"_id": 0}).sort("updatedAt", -1).limit(300))
    meta = None
    sessions = list(smart_table_sessions.find({}, {"_id": 0}).sort("lastSeen", -1).limit(500))
    requests_rows = list(smart_table_requests.find({}, {"_id": 0}).sort("createdAt", -1).limit(500))
    kds_rows = list(kds_orders.find({}, {"_id": 0}).sort("createdAt", -1).limit(500))
    staff_rows = list(smart_table_staff_state.find({}, {"_id": 0}).limit(300))
    receipt_rows = list(receipts.find({}, {"_id": 0}).sort("createdAt", -1).limit(500))
    order_map = {str(row.get("id") or "").upper(): row for row in orders if row.get("id")}
    staff_map = {str(row.get("table") or "").upper(): row for row in staff_rows if row.get("table")}
    table_map = {row["id"]: row for row in SMART_TABLES}
    dynamic_ids = {
        str(row.get("table") or "").strip().upper()
        for row in [*sessions, *requests_rows, *staff_rows]
        if str(row.get("table") or "").strip()
    }
    for table_id in dynamic_ids:
        if table_id.startswith("TST"):
            continue
        table_map.setdefault(table_id, {"id": table_id, "seats": 0, "zone": "External"})
    snapshots = [
        smart_table_snapshot(meta, order_map.get(table_id), sessions, requests_rows, kds_rows, staff_map.get(table_id, {}), receipt_rows)
        for table_id, meta in sorted(table_map.items())
    ]
    if selected_table:
        table_id = selected_table.strip().upper()
        snapshot = next((row for row in snapshots if row["id"] == table_id), None)
        if not snapshot:
            return None
        all_requests = [row for row in requests_rows if row.get("table") == table_id]
        events = list(smart_table_events.find({"table": table_id}, {"_id": 0}).sort("createdAt", -1).limit(200))
        kds_history = [
            {
                "id": "KDS-HISTORY-" + str(row.get("id") or ""),
                "table": table_id,
                "type": "kitchen_status",
                "actor": "Kitchen",
                "details": {"status": row.get("status"), "station": row.get("station"), "orderId": row.get("id")},
                "createdAt": row.get("updatedAt") or row.get("createdAt") or "",
            }
            for row in snapshot["kdsOrders"]
        ]
        snapshot["requests"] = all_requests
        snapshot["history"] = sorted([*events, *kds_history], key=lambda row: str(row.get("createdAt") or ""), reverse=True)
        return snapshot
    counts = {state: sum(1 for row in snapshots if row["state"] == state) for state in SMART_TABLE_STATES}
    connections = [
        {"id": "pos", "name": "POS", "status": "connected", "value": f"{len(orders)} table records", "source": "LIVE MONGODB"},
        {"id": "kitchen", "name": "Kitchen", "status": "connected", "value": f"{len(kds_rows)} KDS orders", "source": "LIVE MONGODB"},
        {"id": "warehouse", "name": "Warehouse", "status": "connected", "value": f"{inventory_products.count_documents({})} products", "source": "LIVE MONGODB"},
        {"id": "ceo360", "name": "CEO360", "status": "connected", "value": f"{commands.count_documents({'type': {'$regex': '^smart_table'}})} events", "source": "CEO360 DATA BUS"},
        {"id": "customer", "name": "Smart Table customer", "status": "connected" if any(row["connectionStatus"] == "Connected" for row in snapshots) else "standby", "value": f"{sum(1 for row in snapshots if row['connectionStatus'] == 'Connected')} active tables", "source": "LIVE CUSTOMER HEARTBEAT"},
    ]
    return snapshots, counts, connections


def hub_settings():
    settings = hub_config.find_one({"name": "main"}, {"_id": 0})
    if settings:
        return settings
    settings = {"name": "main", "lockerCount": 30, "updatedAt": now_iso()}
    hub_config.insert_one(settings.copy())
    return settings


def hub_amount(session, end_time=None):
    fee_mode = session.get("feeMode", "free")
    if fee_mode == "flat":
        return round(max(0, float(session.get("flatFee") or 0)), 2)
    if fee_mode != "time" or not session.get("startTime"):
        return 0.0
    try:
        start = datetime.fromisoformat(str(session["startTime"]).replace("Z", "+00:00"))
        end = datetime.fromisoformat(str(end_time).replace("Z", "+00:00")) if end_time else datetime.now(timezone.utc)
        hours = max(0, (end - start).total_seconds()) / 3600
        return round(hours * max(0, float(session.get("hourlyRate") or 0)), 2)
    except (TypeError, ValueError):
        return 0.0


def hub_session_response(session):
    if not session:
        return None
    result = {key: value for key, value in session.items() if key != "_id"}
    if result.get("status") == "charging":
        result["amount"] = hub_amount(result)
    return result


@app.on_event("startup")
def startup():
    client.admin.command("ping")
    request_ids.create_index("requestId", unique=True)
    kds_orders.create_index([("station", 1), ("createdAt", 1)])
    hub_sessions.create_index("id", unique=True)
    hub_sessions.create_index([("status", 1), ("updatedAt", -1)])
    hub_sessions.create_index([("tableNumber", 1), ("updatedAt", -1)])
    smart_table_sessions.create_index("id", unique=True)
    smart_table_sessions.create_index([("table", 1), ("lastSeen", -1)])
    smart_table_requests.create_index("id", unique=True)
    smart_table_requests.create_index([("table", 1), ("status", 1), ("createdAt", -1)])
    smart_table_events.create_index("id", unique=True)
    smart_table_events.create_index([("table", 1), ("createdAt", -1)])
    smart_table_staff_state.create_index("table", unique=True)
    hub_settings()
    ensure_digital_assets_seeded()


@app.get("/api/ping")
@app.get("/api/status")
def ping():
    return {"ok": True, "server": "zlina_core", "time": now_iso()}


@app.get("/api/catalog")
def catalog():
    return read_catalog()


@app.get("/api/digital-assets", response_model=DigitalAssetsResponse)
def get_digital_assets():
    ensure_digital_assets_seeded()
    rows = list(digital_assets.find({}, {"_id": 0}).sort("code", 1))
    return DigitalAssetsResponse(ok=True, assets=rows)


@app.get("/api/digital-assets/{code}", response_model=DigitalAssetResponse)
def get_digital_asset(code: str):
    ensure_digital_assets_seeded()
    asset = digital_asset_document(code)
    if not asset:
        raise HTTPException(status_code=404, detail="Digital asset not found")
    return DigitalAssetResponse(ok=True, asset=asset, live=digital_asset_live(asset))


@app.put("/api/digital-assets/{code}/maintenance", response_model=DigitalAssetMaintenanceResponse)
def update_digital_asset_maintenance(code: str, payload: DigitalAssetMaintenanceUpdate):
    ensure_digital_assets_seeded()
    asset = digital_asset_document(code)
    if not asset:
        raise HTTPException(status_code=404, detail="Digital asset not found")
    maintenance = {
        "status": payload.status.strip() or "Non pianificata",
        "notes": payload.notes.strip(),
        "lastServiceDate": payload.lastServiceDate.strip(),
        "nextServiceDate": payload.nextServiceDate.strip(),
        "responsiblePerson": payload.responsiblePerson.strip(),
        "updatedAt": now_iso(),
    }
    digital_assets.update_one(
        {"code": asset["code"]},
        {"$set": {"maintenance": maintenance, "updatedAt": now_iso()}},
    )
    event = {
        "id": "DAE-" + uuid.uuid4().hex[:14],
        "assetCode": asset["code"],
        "type": "maintenance_updated",
        "maintenance": maintenance,
        "createdAt": now_iso(),
    }
    digital_asset_events.insert_one(event.copy())
    updated = digital_asset_document(asset["code"])
    return DigitalAssetMaintenanceResponse(ok=True, asset=updated)


@app.get("/api/table-orders")
def get_table_orders():
    rows = list(table_orders.find({}, {"_id": 0}).sort("updatedAt", -1).limit(100))
    return {"ok": True, "orders": {row["id"]: row for row in rows}}


@app.post("/api/table-orders")
async def create_table_order(request: Request):
    payload = await request.json()
    table = str(payload.get("table") or payload.get("id") or "").strip().upper()
    lines = payload.get("lines") if isinstance(payload.get("lines"), list) else []
    request_id = str(payload.get("requestId") or "")
    if not table or not lines:
        raise HTTPException(status_code=400, detail="table and lines are required")

    with LOCK:
        if request_id:
            duplicate = request_ids.find_one({"requestId": request_id}, {"_id": 0})
            if duplicate:
                return {"ok": True, "duplicate": True, "order": table_orders.find_one({"id": table}, {"_id": 0})}

        current = table_orders.find_one({"id": table}, {"_id": 0}) or {"id": table, "lines": [], "phaseCount": 0}
        phase = int(current.get("phaseCount", 0)) + 1
        current.update(
            {
                "status": "occupato",
                "lines": current.get("lines", []) + lines,
                "phaseCount": phase,
                "source": "SMART_TABLE",
                "updatedAt": now_iso(),
            }
        )
        table_orders.replace_one({"id": table}, current, upsert=True)
        smart_table_event(
            table,
            "order_submitted",
            "customer",
            {"phase": phase, "lineCount": len(lines), "total": smart_table_total(lines)},
        )

        created_ids = []
        for station in ("kitchen", "bar"):
            station_lines = [line for line in lines if station_for(line) == station]
            if not station_lines:
                continue
            order_id = "KDS-" + uuid.uuid4().hex[:12]
            order = {
                "id": order_id,
                "table": table,
                "label": f"{table} · SMART · FASE {phase}",
                "type": "dine",
                "station": station,
                "status": "new",
                "source": "smart-table",
                "phase": phase,
                "createdAt": now_iso(),
                "updatedAt": now_iso(),
                "lines": station_lines,
            }
            kds_orders.insert_one(order.copy())
            created_ids.append(order_id)

        if request_id:
            request_ids.insert_one({"requestId": request_id, "createdAt": now_iso()})
        return {"ok": True, "order": current, "kdsOrderIds": created_ids}


@app.post("/api/smart-table/session", response_model=SmartTableSessionResponse)
async def smart_table_session_heartbeat(request: Request):
    payload = await request.json()
    table = str(payload.get("table") or "").strip().upper()
    session_id = str(payload.get("sessionId") or payload.get("id") or "").strip()
    if not table or not session_id:
        raise HTTPException(status_code=400, detail="table and sessionId are required")
    now = now_iso()
    existing = smart_table_sessions.find_one({"id": session_id}, {"_id": 0})
    session = {
        "id": session_id,
        "table": table,
        "active": bool(payload.get("active", True)),
        "connectedAt": (existing or {}).get("connectedAt") or str(payload.get("connectedAt") or now),
        "lastSeen": now,
        "userAgent": str(payload.get("userAgent") or "")[:240],
        "updatedAt": now,
    }
    smart_table_sessions.replace_one({"id": session_id}, session.copy(), upsert=True)
    if not existing:
        smart_table_event(table, "customer_connected", "customer", {"sessionId": session_id})
    cutoff = (datetime.now(timezone.utc) - timedelta(seconds=45)).isoformat()
    active_guests = smart_table_sessions.count_documents({"table": table, "active": True, "lastSeen": {"$gte": cutoff}})
    return SmartTableSessionResponse(ok=True, session=session, activeGuests=active_guests)


@app.post("/api/smart-table/requests", response_model=SmartTableRequestResponse)
async def create_smart_table_request(request: Request):
    payload = await request.json()
    table = str(payload.get("table") or "").strip().upper()
    request_type = str(payload.get("type") or "").strip().lower()
    session_id = str(payload.get("sessionId") or "").strip()
    if not table or request_type not in {"assistance", "bill"}:
        raise HTTPException(status_code=400, detail="table and valid request type are required")
    existing = smart_table_requests.find_one(
        {"table": table, "type": request_type, "status": {"$in": ["open", "acknowledged"]}},
        {"_id": 0},
    )
    if existing:
        return SmartTableRequestResponse(ok=True, request=existing)
    now = now_iso()
    record = {
        "id": "STR-" + uuid.uuid4().hex[:14],
        "table": table,
        "type": request_type,
        "status": "open",
        "sessionId": session_id,
        "createdAt": now,
        "updatedAt": now,
        "acknowledgedAt": "",
        "resolvedAt": "",
    }
    smart_table_requests.insert_one(record.copy())
    event_type = "assistance_requested" if request_type == "assistance" else "bill_requested"
    smart_table_event(table, event_type, "customer", {"requestId": record["id"]})
    command = {
        "id": "CMD-" + uuid.uuid4().hex[:14],
        "type": "smart_table_" + event_type,
        "table": table,
        "requestId": record["id"],
        "source": "SMART_TABLE",
        "createdAt": now,
    }
    commands.insert_one(command.copy())
    table_update = {
        "updatedAt": now,
        "source": "SMART_TABLE",
    }
    table_update["assistanceRequested" if request_type == "assistance" else "contoRequested"] = True
    if request_type == "bill":
        table_update["status"] = "conto"
    table_orders.update_one({"id": table}, {"$set": table_update, "$setOnInsert": {"id": table, "lines": [], "phaseCount": 0}}, upsert=True)
    return SmartTableRequestResponse(ok=True, request=record)


@app.get("/api/smart-table/operations", response_model=SmartTableOperationsResponse)
def get_smart_table_operations():
    snapshots, counts, connections = smart_table_operation_data()
    return SmartTableOperationsResponse(
        ok=True,
        tables=snapshots,
        summary={"total": len(snapshots), "states": counts, "openRequests": sum(1 for row in snapshots if row["assistanceRequest"] or row["billRequest"])},
        connections=connections,
        updatedAt=now_iso(),
    )


@app.get("/api/smart-table/operations/{table_id}", response_model=SmartTableOperationDetailResponse)
def get_smart_table_operation_detail(table_id: str):
    snapshot = smart_table_operation_data(include_history=True, selected_table=table_id)
    if not snapshot:
        raise HTTPException(status_code=404, detail="table not found")
    return SmartTableOperationDetailResponse(ok=True, table=snapshot, updatedAt=now_iso())


@app.patch("/api/smart-table/operations/{table_id}", response_model=SmartTableActionResponse)
async def patch_smart_table_operation(table_id: str, request: Request):
    table = table_id.strip().upper()
    payload = await request.json()
    action = str(payload.get("action") or "").strip().lower()
    now = now_iso()
    details = {key: value for key, value in payload.items() if key != "action"}
    if action == "set_guests":
        try:
            guests = max(0, int(payload.get("guests") or 0))
        except (TypeError, ValueError):
            raise HTTPException(status_code=400, detail="invalid guest count")
        smart_table_staff_state.update_one({"table": table}, {"$set": {"table": table, "guestOverride": guests, "updatedAt": now}}, upsert=True)
    elif action == "clear_guest_override":
        smart_table_staff_state.update_one({"table": table}, {"$unset": {"guestOverride": ""}, "$set": {"table": table, "updatedAt": now}}, upsert=True)
    elif action == "set_status":
        status = str(payload.get("status") or "")
        if status not in SMART_TABLE_STATES:
            raise HTTPException(status_code=400, detail="invalid table status")
        smart_table_staff_state.update_one({"table": table}, {"$set": {"table": table, "statusOverride": status, "updatedAt": now}}, upsert=True)
    elif action == "set_kitchen_status":
        kitchen_status = str(payload.get("status") or "").strip().lower()
        allowed = {"new", "preparing", "ready", "done", "served", "closed"}
        if kitchen_status not in allowed:
            raise HTTPException(status_code=400, detail="invalid kitchen status")
        kds_orders.update_many(
            {"table": table, "status": {"$nin": ["voided"]}, "smartTableActive": {"$ne": False}},
            {"$set": {"status": kitchen_status, "updatedAt": now}},
        )
    elif action in {"acknowledge_assistance", "resolve_assistance", "acknowledge_bill", "resolve_bill"}:
        request_type = "assistance" if "assistance" in action else "bill"
        status = "acknowledged" if action.startswith("acknowledge") else "resolved"
        updates = {"status": status, "updatedAt": now}
        updates["acknowledgedAt" if status == "acknowledged" else "resolvedAt"] = now
        smart_table_requests.update_many({"table": table, "type": request_type, "status": {"$in": ["open", "acknowledged"]}}, {"$set": updates})
        if request_type == "bill":
            smart_table_staff_state.update_one({"table": table}, {"$set": {"table": table, "billStatus": status.title(), "updatedAt": now}}, upsert=True)
        if status == "resolved":
            request_field = "assistanceRequested" if request_type == "assistance" else "contoRequested"
            table_orders.update_one({"id": table}, {"$set": {request_field: False, "updatedAt": now}})
    elif action == "set_payment_status":
        payment_status = str(payload.get("status") or "Pending").strip()
        smart_table_staff_state.update_one({"table": table}, {"$set": {"table": table, "paymentStatus": payment_status, "updatedAt": now}}, upsert=True)
    elif action == "close_table":
        smart_table_staff_state.update_one({"table": table}, {"$set": {"table": table, "statusOverride": "Closed", "paymentStatus": str(payload.get("paymentStatus") or "Paid"), "updatedAt": now}}, upsert=True)
        table_orders.update_one({"id": table}, {"$set": {"status": "closed", "updatedAt": now}})
        kds_orders.update_many({"table": table, "status": {"$nin": ["voided"]}}, {"$set": {"status": "closed", "updatedAt": now}})
        smart_table_sessions.update_many({"table": table}, {"$set": {"active": False, "updatedAt": now}})
        smart_table_requests.update_many({"table": table, "status": {"$in": ["open", "acknowledged"]}}, {"$set": {"status": "resolved", "resolvedAt": now, "updatedAt": now}})
    elif action == "reset_table":
        smart_table_staff_state.update_one({"table": table}, {"$set": {"table": table, "paymentStatus": "Pending", "billStatus": "Not requested", "updatedAt": now}, "$unset": {"guestOverride": "", "statusOverride": ""}}, upsert=True)
        table_orders.update_one({"id": table}, {"$set": {"status": "free", "lines": [], "phaseCount": 0, "updatedAt": now, "assistanceRequested": False, "contoRequested": False}})
        smart_table_sessions.update_many({"table": table}, {"$set": {"active": False, "updatedAt": now}})
        kds_orders.update_many({"table": table, "smartTableActive": {"$ne": False}}, {"$set": {"status": "closed", "smartTableActive": False, "smartTableArchivedAt": now, "updatedAt": now}})
    else:
        raise HTTPException(status_code=400, detail="invalid Smart Table action")
    smart_table_event(table, action, "staff", details)
    command = {"id": "CMD-" + uuid.uuid4().hex[:14], "type": "smart_table_" + action, "table": table, "details": details, "source": "SMART_TABLE_OPERATIONS", "createdAt": now}
    commands.insert_one(command.copy())
    snapshot = smart_table_operation_data(include_history=True, selected_table=table)
    if not snapshot:
        raise HTTPException(status_code=404, detail="table not found")
    return SmartTableActionResponse(ok=True, table=snapshot)


@app.get("/api/kds/orders")
def get_kds_orders(station: str = Query(default="")):
    query = {"station": station} if station else {}
    return {"ok": True, "orders": list(kds_orders.find(query, {"_id": 0}).sort("createdAt", -1).limit(200))}


@app.post("/api/kds/orders")
async def create_kds_order(request: Request):
    payload = await request.json()
    order_id = str(payload.get("id") or "KDS-" + uuid.uuid4().hex[:12])
    existing = kds_orders.find_one({"id": order_id}, {"_id": 0})
    if existing:
        return {"ok": True, "order": existing}
    order = {**payload, "id": order_id}
    order.setdefault("createdAt", now_iso())
    order["updatedAt"] = now_iso()
    kds_orders.insert_one(order.copy())
    return {"ok": True, "order": order}


@app.patch("/api/kds/orders/{order_id}")
async def patch_kds_order(order_id: str, request: Request):
    payload = await request.json()
    payload["updatedAt"] = now_iso()
    order = kds_orders.find_one_and_update(
        {"id": order_id},
        {"$set": payload},
        projection={"_id": 0},
        return_document=ReturnDocument.AFTER,
    )
    if not order:
        raise HTTPException(status_code=404, detail="order not found")
    return {"ok": True, "order": order}


@app.delete("/api/kds/orders/{order_id}")
def delete_kds_order(order_id: str):
    kds_orders.delete_one({"id": order_id})
    return {"ok": True}


@app.get("/api/latest")
@app.get("/api/snapshot")
def get_snapshot():
    snapshot = snapshots.find_one({"name": "latest"}, {"_id": 0, "name": 0})
    return snapshot or {"version": "empty", "createdAt": now_iso()}


@app.post("/api/snapshot")
async def save_snapshot(request: Request):
    payload = await request.json()
    received_at = now_iso()
    record = {**payload, "_serverReceivedAt": received_at}
    snapshots.replace_one({"name": "latest"}, {"name": "latest", **record}, upsert=True)
    return {"ok": True, "savedAt": received_at}


@app.get("/api/commands")
def get_commands(after: str = Query(default="")):
    rows = list(commands.find({}, {"_id": 0}).sort("createdAt", 1).limit(100))
    if after:
        index = next((i for i, item in enumerate(rows) if str(item.get("id")) == after), -1)
        rows = rows[index + 1 :] if index >= 0 else rows[-30:]
    return {"ok": True, "commands": rows}


@app.post("/api/command")
@app.post("/api/kds_status")
async def create_command(request: Request):
    payload = await request.json()
    command = {**payload, "id": payload.get("commandId") or uuid.uuid4().hex, "createdAt": now_iso()}
    commands.insert_one(command.copy())
    return {"ok": True, "commandId": command["id"]}


@app.post("/api/auth/manager-login", response_model=ManagerLoginResponse)
async def manager_login(request: Request, response: Response):
    payload = await request.json()
    email = str(payload.get("email") or "").strip().lower()
    password = str(payload.get("password") or "")
    identifier = email
    attempt = login_attempts.find_one({"identifier": identifier}, {"_id": 0})
    locked_until = (attempt or {}).get("lockedUntil")
    if locked_until and locked_until.tzinfo is None:
        locked_until = locked_until.replace(tzinfo=timezone.utc)
    if locked_until and locked_until > datetime.now(timezone.utc):
        raise HTTPException(status_code=429, detail="Manager login temporarily locked")
    manager = manager_users.find_one({"email": email, "active": True}, {"_id": 0})
    valid = bool(manager and bcrypt.checkpw(password.encode("utf-8"), manager["passwordHash"].encode("utf-8")))
    if not valid:
        failures = int((attempt or {}).get("failures") or 0) + 1
        update = {"identifier": identifier, "failures": failures, "updatedAt": datetime.now(timezone.utc)}
        if failures >= 5:
            update["lockedUntil"] = datetime.now(timezone.utc) + timedelta(minutes=15)
        login_attempts.replace_one({"identifier": identifier}, update, upsert=True)
        raise HTTPException(status_code=401, detail="Invalid manager credentials")
    login_attempts.delete_one({"identifier": identifier})
    public_manager = {key: value for key, value in manager.items() if key != "passwordHash"}
    receipt_audits.insert_one(
        {
            "id": "AUD-" + uuid.uuid4().hex[:14],
            "type": "manager_authorized",
            "managerId": manager["id"],
            "managerEmail": manager["email"],
            "createdAt": now_iso(),
        }
    )
    access_token = create_manager_token(manager)
    response.set_cookie(
        key="zlina_manager_access",
        value=access_token,
        max_age=900,
        httponly=True,
        secure=request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https",
        samesite="strict",
        path="/api",
    )
    return {"ok": True, "accessToken": access_token, "manager": public_manager}


@app.get("/api/inventory", response_model=InventoryResponse)
def get_inventory(search: str = Query(default=""), limit: int = Query(default=1000, ge=1, le=2000)):
    ensure_inventory_seeded()
    query = {}
    if search.strip():
        query = {"$or": [{field: {"$regex": re.escape(search.strip()), "$options": "i"}} for field in ("sku", "name", "category", "supplier")]}
    products = list(inventory_products.find(query, {"_id": 0}).sort("name", 1).limit(limit))
    suppliers = list(inventory_suppliers.find({}, {"_id": 0}).sort("name", 1).limit(500))
    summary = {
        "productCount": len(products),
        "stockUnits": round(sum(as_number(item.get("qty")) for item in products), 2),
        "stockValue": round(sum(as_number(item.get("qty")) * as_number(item.get("cost")) for item in products), 2),
        "lowStockCount": sum(1 for item in products if as_number(item.get("qty")) <= as_number(item.get("min"))),
    }
    return {"ok": True, "products": products, "suppliers": suppliers, "summary": summary}


@app.put("/api/inventory/products/{sku}", response_model=InventoryProductResponse)
async def put_inventory_product(sku: str, request: Request):
    ensure_inventory_seeded()
    payload = await request.json()
    current = inventory_products.find_one({"sku": sku.strip().upper()}, {"_id": 0})
    timestamp = now_iso()
    data = dict(current or {})
    data.update(
        {
            "sku": sku.strip().upper(),
            "name": str(payload.get("name") or data.get("name") or "").strip(),
            "menuName": str(payload.get("menuName") or payload.get("name") or data.get("menuName") or data.get("name") or "").strip(),
            "category": str(payload.get("category") or data.get("category") or "").strip(),
            "menuCategory": str(payload.get("menuCategory") or payload.get("category") or data.get("menuCategory") or "").strip().upper(),
            "supplier": str(payload.get("supplier") if "supplier" in payload else data.get("supplier") or "").strip(),
            "unit": str(payload.get("unit") or data.get("unit") or "pz").strip(),
            "pack": str(payload.get("pack") if "pack" in payload else data.get("pack") or "").strip(),
            "qty": as_number(payload.get("qty") if "qty" in payload else data.get("qty")),
            "min": max(0, as_number(payload.get("min") if "min" in payload else data.get("min"))),
            "ideal": max(0, as_number(payload.get("ideal") if "ideal" in payload else data.get("ideal"))),
            "price": max(0, as_number(payload.get("price") if "price" in payload else data.get("price"))),
            "cost": max(0, as_number(payload.get("cost") if "cost" in payload else data.get("cost"))),
            "avgCost": max(0, as_number(payload.get("cost") if "cost" in payload else data.get("avgCost"))),
            "image": str(payload.get("image") if "image" in payload else data.get("image") or "").strip(),
            "recipeText": str(payload.get("recipeText") if "recipeText" in payload else data.get("recipeText") or "").strip(),
            "bom": payload.get("bom") if isinstance(payload.get("bom"), list) else data.get("bom", []),
            "active": bool(payload.get("active", data.get("active", True))),
            "inventoryOnly": bool(payload.get("inventoryOnly", data.get("inventoryOnly", False))),
            "updatedAt": timestamp,
            "createdAt": data.get("createdAt") or timestamp,
        }
    )
    if not data["sku"] or not data["name"]:
        raise HTTPException(status_code=400, detail="SKU and name are required")
    inventory_products.replace_one({"sku": data["sku"]}, data, upsert=True)
    return {"ok": True, "product": data}


@app.post("/api/inventory/migrate", response_model=InventoryResponse)
async def migrate_legacy_inventory(request: Request):
    payload = await request.json()
    marker = receipt_audits.find_one({"type": "inventory_legacy_migration"}, {"_id": 0})
    if marker:
        return get_inventory(search="", limit=2000)
    legacy_products = payload.get("products") if isinstance(payload.get("products"), list) else []
    legacy_suppliers = payload.get("suppliers") if isinstance(payload.get("suppliers"), list) else []
    legacy_movements = payload.get("movements") if isinstance(payload.get("movements"), list) else []
    migrated_products = 0
    for raw in legacy_products[:2000]:
        sku = str(raw.get("sku") or "").strip().upper()
        name = str(raw.get("name") or raw.get("menuName") or "").strip()
        if not sku or not name:
            continue
        current = inventory_products.find_one({"sku": sku}, {"_id": 0}) or {}
        merged = dict(current)
        merged.update(
            {
                "sku": sku,
                "name": name,
                "menuName": str(raw.get("menuName") or name).strip(),
                "category": str(raw.get("category") or current.get("category") or "").strip(),
                "menuCategory": str(raw.get("menuCategory") or raw.get("category") or current.get("menuCategory") or "").strip().upper(),
                "supplier": str(raw.get("supplier") or current.get("supplier") or "").strip(),
                "unit": str(raw.get("unit") or current.get("unit") or "pz").strip(),
                "pack": str(raw.get("pack") or current.get("pack") or "").strip(),
                "qty": as_number(raw.get("qty"), current.get("qty", 0)),
                "min": max(0, as_number(raw.get("min"), current.get("min", 0))),
                "ideal": max(0, as_number(raw.get("ideal"), current.get("ideal", 0))),
                "price": max(0, as_number(raw.get("price"), current.get("price", 0))),
                "cost": max(0, as_number(raw.get("cost"), current.get("cost", 0))),
                "avgCost": max(0, as_number(raw.get("avgCost"), raw.get("cost", current.get("avgCost", 0)))),
                "image": str(raw.get("image") or current.get("image") or "").strip(),
                "recipeText": str(raw.get("recipeText") or raw.get("technicalSheet") or current.get("recipeText") or "").strip(),
                "bom": raw.get("bom") if isinstance(raw.get("bom"), list) else current.get("bom", []),
                "active": bool(raw.get("active", current.get("active", True))),
                "inventoryOnly": bool(raw.get("inventoryOnly", current.get("inventoryOnly", False))),
                "createdAt": current.get("createdAt") or now_iso(),
                "updatedAt": now_iso(),
                "migrationSource": "marina_inventory_products_v1",
            }
        )
        inventory_products.replace_one({"sku": sku}, merged, upsert=True)
        migrated_products += 1
    for raw in legacy_suppliers[:500]:
        name = str(raw.get("name") or "").strip()
        if not name:
            continue
        supplier = {
            "id": str(raw.get("id") or "SUP-" + uuid.uuid4().hex[:10]),
            "name": name,
            "email": str(raw.get("email") or "").strip(),
            "phone": str(raw.get("phone") or "").strip(),
            "notes": str(raw.get("notes") or "").strip(),
            "createdAt": str(raw.get("createdAt") or now_iso()),
            "updatedAt": now_iso(),
        }
        inventory_suppliers.replace_one({"name": name}, supplier, upsert=True)
    for raw in legacy_movements[:3000]:
        movement_id = str(raw.get("id") or "MOV-" + uuid.uuid4().hex[:14])
        movement = {
            "id": movement_id,
            "sku": str(raw.get("sku") or "").strip().upper(),
            "type": str(raw.get("type") or "legacy"),
            "qty": as_number(raw.get("qty")),
            "beforeQty": as_number(raw.get("beforeQty")),
            "afterQty": as_number(raw.get("afterQty")),
            "reference": str(raw.get("reference") or raw.get("ref") or "LEGACY"),
            "note": str(raw.get("note") or "Legacy movement migration"),
            "createdAt": str(raw.get("createdAt") or raw.get("at") or now_iso()),
        }
        if movement["sku"]:
            inventory_movements.replace_one({"id": movement_id}, movement, upsert=True)
    receipt_audits.insert_one(
        {
            "id": "AUD-" + uuid.uuid4().hex[:14],
            "type": "inventory_legacy_migration",
            "productCount": migrated_products,
            "supplierCount": len(legacy_suppliers),
            "movementCount": len(legacy_movements),
            "createdAt": now_iso(),
        }
    )
    return get_inventory(search="", limit=2000)


@app.post("/api/inventory/products/{sku}/adjust", response_model=InventoryProductResponse)
async def adjust_inventory_product(sku: str, request: Request):
    payload = await request.json()
    delta = as_number(payload.get("delta"))
    if not delta:
        raise HTTPException(status_code=400, detail="A non-zero adjustment is required")
    reason = str(payload.get("reason") or "Manual CEO360 adjustment").strip()
    with LOCK:
        current = inventory_products.find_one({"sku": sku.strip().upper()}, {"_id": 0})
        if not current:
            raise HTTPException(status_code=404, detail="Inventory product not found")
        before = as_number(current.get("qty"))
        after = before + delta
        product = inventory_products.find_one_and_update(
            {"sku": current["sku"]},
            {"$set": {"qty": after, "updatedAt": now_iso()}},
            projection={"_id": 0},
            return_document=ReturnDocument.AFTER,
        )
        movement = {
            "id": "MOV-" + uuid.uuid4().hex[:14],
            "sku": current["sku"],
            "type": "adjustment_in" if delta > 0 else "adjustment_out",
            "qty": delta,
            "beforeQty": before,
            "afterQty": after,
            "reference": str(payload.get("reference") or "CEO360"),
            "note": reason,
            "createdAt": now_iso(),
        }
        inventory_movements.insert_one(movement.copy())
    return {"ok": True, "product": product}


@app.get("/api/inventory/movements", response_model=InventoryMovementsResponse)
def get_inventory_movements(sku: str = Query(default=""), limit: int = Query(default=300, ge=1, le=2000)):
    query = {"sku": sku.strip().upper()} if sku.strip() else {}
    rows = list(inventory_movements.find(query, {"_id": 0}).sort("createdAt", -1).limit(limit))
    return {"ok": True, "movements": rows}


@app.post("/api/inventory/suppliers", response_model=SupplierResponse)
async def save_inventory_supplier(request: Request):
    payload = await request.json()
    name = str(payload.get("name") or "").strip()
    if not name:
        raise HTTPException(status_code=400, detail="Supplier name is required")
    current = inventory_suppliers.find_one({"name": name}, {"_id": 0})
    supplier = {
        "id": str(payload.get("id") or (current or {}).get("id") or "SUP-" + uuid.uuid4().hex[:10]),
        "name": name,
        "email": str(payload.get("email") or "").strip(),
        "phone": str(payload.get("phone") or "").strip(),
        "notes": str(payload.get("notes") or "").strip(),
        "createdAt": (current or {}).get("createdAt") or now_iso(),
        "updatedAt": now_iso(),
    }
    inventory_suppliers.replace_one({"name": name}, supplier, upsert=True)
    return {"ok": True, "supplier": supplier}


@app.get("/api/receipts", response_model=ReceiptsResponse)
def get_receipts(limit: int = Query(default=100, ge=1, le=1000)):
    rows = list(receipts.find({}, {"_id": 0}).sort("createdAt", -1).limit(limit))
    return {"ok": True, "receipts": rows, "summary": receipt_summary()}


@app.post("/api/receipts", response_model=ReceiptResponse)
async def create_receipt(request: Request):
    payload = await request.json()
    receipt_id = str(payload.get("id") or "RG-" + uuid.uuid4().hex[:14]).strip()
    existing = receipts.find_one({"id": receipt_id}, {"_id": 0})
    if existing:
        return {"ok": True, "receipt": existing}
    lines = payload.get("lines") if isinstance(payload.get("lines"), list) else []
    if not lines:
        raise HTTPException(status_code=400, detail="Receipt lines are required")
    total = round(as_number(payload.get("total"), sum(as_number(line.get("price")) * as_number(line.get("qty"), 1) for line in lines)), 2)
    timestamp = now_iso()
    with LOCK:
        impact = apply_inventory_sale(lines, receipt_id)
        receipt = {
            "id": receipt_id,
            "saleRef": str(payload.get("saleRef") or receipt_id),
            "abhol": int(as_number(payload.get("abhol"))),
            "table": str(payload.get("table") or "").strip(),
            "paymentMethod": str(payload.get("paymentMethod") or "BAR").strip().upper(),
            "status": "paid",
            "lines": lines,
            "total": total,
            "inventoryImpact": impact,
            "copyCount": 0,
            "kdsOrderIds": payload.get("kdsOrderIds") if isinstance(payload.get("kdsOrderIds"), list) else [],
            "createdAt": timestamp,
            "paidAt": timestamp,
            "updatedAt": timestamp,
        }
        receipts.insert_one(receipt.copy())
        receipt_audits.insert_one(
            {"id": "AUD-" + uuid.uuid4().hex[:14], "type": "receipt_paid", "receiptId": receipt_id, "amount": total, "createdAt": timestamp}
        )
    return {"ok": True, "receipt": receipt}


@app.post("/api/receipts/{receipt_id}/copies", response_model=ReceiptResponse)
async def create_receipt_copy(receipt_id: str, request: Request):
    payload = await request.json()
    method = str(payload.get("method") or "pos_overlay").strip()
    receipt = receipts.find_one_and_update(
        {"id": receipt_id},
        {"$inc": {"copyCount": 1}, "$set": {"lastCopyAt": now_iso(), "lastCopyMethod": method, "updatedAt": now_iso()}},
        projection={"_id": 0},
        return_document=ReturnDocument.AFTER,
    )
    if not receipt:
        raise HTTPException(status_code=404, detail="Receipt not found")
    receipt_audits.insert_one(
        {"id": "AUD-" + uuid.uuid4().hex[:14], "type": "receipt_copy", "receiptId": receipt_id, "method": method, "createdAt": now_iso()}
    )
    return {"ok": True, "receipt": receipt}


@app.post("/api/receipts/{receipt_id}/void", response_model=ReceiptResponse)
async def void_receipt(receipt_id: str, request: Request):
    manager = require_manager(request)
    payload = await request.json()
    reason = str(payload.get("reason") or "").strip()
    if not reason:
        raise HTTPException(status_code=400, detail="Storn reason is required")
    with LOCK:
        current = receipts.find_one({"id": receipt_id}, {"_id": 0})
        if not current:
            raise HTTPException(status_code=404, detail="Receipt not found")
        if current.get("status") == "voided":
            raise HTTPException(status_code=409, detail="Receipt is already voided")
        if current.get("status") != "paid":
            raise HTTPException(status_code=409, detail="Only paid receipts can be voided")
        restored = restore_inventory_impact(current.get("inventoryImpact", []), f"STORN-{receipt_id}")
        updates = {
            "status": "voided",
            "voidedAt": now_iso(),
            "voidReason": reason,
            "voidManagerId": manager["id"],
            "voidManagerEmail": manager["email"],
            "inventoryRestored": restored,
            "updatedAt": now_iso(),
        }
        receipt = receipts.find_one_and_update(
            {"id": receipt_id, "status": "paid"},
            {"$set": updates},
            projection={"_id": 0},
            return_document=ReturnDocument.AFTER,
        )
        receipt_audits.insert_one(
            {
                "id": "AUD-" + uuid.uuid4().hex[:14],
                "type": "authorized_storn",
                "receiptId": receipt_id,
                "managerId": manager["id"],
                "managerEmail": manager["email"],
                "reason": reason,
                "amount": current.get("total", 0),
                "restored": restored,
                "createdAt": now_iso(),
            }
        )
        station_ids = [str(value) for value in current.get("kdsOrderIds", []) if value]
        if station_ids:
            kds_orders.update_many(
                {"id": {"$in": station_ids}},
                {"$set": {"status": "voided", "voidedAt": now_iso(), "voidedBy": manager["email"], "voidReceiptId": receipt_id}},
            )
    return {"ok": True, "receipt": receipt}


@app.get("/api/hub/config")
def get_hub_config():
    return {"ok": True, "config": hub_settings()}


@app.patch("/api/hub/config")
async def patch_hub_config(request: Request):
    payload = await request.json()
    try:
        locker_count = int(payload.get("lockerCount"))
    except (TypeError, ValueError):
        raise HTTPException(status_code=400, detail="lockerCount must be an integer")
    if locker_count < 1 or locker_count > 100:
        raise HTTPException(status_code=400, detail="lockerCount must be between 1 and 100")
    active_above_limit = hub_sessions.count_documents({"lockerNumber": {"$gt": locker_count}, "status": {"$in": ["reserved", "charging", "completed"]}})
    if active_above_limit:
        raise HTTPException(status_code=409, detail="Collect active batteries in lockers above the new limit first")
    config = {"name": "main", "lockerCount": locker_count, "updatedAt": now_iso()}
    hub_config.replace_one({"name": "main"}, config, upsert=True)
    return {"ok": True, "config": config}


@app.get("/api/hub/sessions")
def get_hub_sessions(status: str = Query(default=""), table: str = Query(default=""), limit: int = Query(default=200, ge=1, le=500)):
    query = {}
    if status:
        query["status"] = status
    if table:
        query["tableNumber"] = table.strip().upper()
    rows = list(hub_sessions.find(query, {"_id": 0}).sort("updatedAt", -1).limit(limit))
    return {"ok": True, "sessions": [hub_session_response(row) for row in rows]}


@app.post("/api/hub/sessions")
async def create_hub_session(request: Request):
    payload = await request.json()
    customer_type = str(payload.get("customerType") or "").strip().lower()
    if customer_type not in {"table", "walk_in"}:
        raise HTTPException(status_code=400, detail="customerType must be table or walk_in")
    table_number = str(payload.get("tableNumber") or "").strip().upper()
    if customer_type == "table" and not table_number:
        raise HTTPException(status_code=400, detail="tableNumber is required for restaurant customers")
    try:
        locker_number = int(payload.get("lockerNumber"))
    except (TypeError, ValueError):
        raise HTTPException(status_code=400, detail="lockerNumber is required")
    if locker_number < 1 or locker_number > int(hub_settings()["lockerCount"]):
        raise HTTPException(status_code=400, detail="lockerNumber is outside configured range")
    battery_id = str(payload.get("batteryId") or "").strip()
    if not battery_id:
        raise HTTPException(status_code=400, detail="batteryId is required")
    initial_status = str(payload.get("status") or "reserved").strip().lower()
    if initial_status not in {"reserved", "charging"}:
        raise HTTPException(status_code=400, detail="New sessions must be reserved or charging")
    fee_mode = str(payload.get("feeMode") or "free").strip().lower()
    if fee_mode not in {"free", "flat", "time"}:
        raise HTTPException(status_code=400, detail="feeMode must be free, flat or time")
    occupied = hub_sessions.find_one({"lockerNumber": locker_number, "status": {"$in": ["reserved", "charging", "completed"]}}, {"_id": 0})
    if occupied:
        raise HTTPException(status_code=409, detail="Locker is already occupied")
    timestamp = now_iso()
    session = {
        "id": "HUB-" + uuid.uuid4().hex[:12], "customerType": customer_type,
        "tableNumber": table_number if customer_type == "table" else "", "customerReference": str(payload.get("customerReference") or "").strip(),
        "lockerNumber": locker_number, "lockerId": f"L{locker_number:02d}", "batteryId": battery_id,
        "batteryType": str(payload.get("batteryType") or "e-bike").strip(), "status": initial_status,
        "chargingStatus": "charging" if initial_status == "charging" else "waiting",
        "completionStatus": "in_progress" if initial_status == "charging" else "pending",
        "feeMode": fee_mode, "flatFee": max(0, float(payload.get("flatFee") or 0)),
        "hourlyRate": max(0, float(payload.get("hourlyRate") or 0)), "amount": 0.0,
        "startTime": timestamp if initial_status == "charging" else None, "endTime": None, "collectedAt": None,
        "notes": str(payload.get("notes") or "").strip(), "createdAt": timestamp, "updatedAt": timestamp,
    }
    hub_sessions.insert_one(session.copy())
    return {"ok": True, "session": session}


@app.patch("/api/hub/sessions/{session_id}")
async def patch_hub_session(session_id: str, request: Request):
    payload = await request.json()
    current = hub_sessions.find_one({"id": session_id}, {"_id": 0})
    if not current:
        raise HTTPException(status_code=404, detail="Hub Charge session not found")
    target_status = str(payload.get("status") or current.get("status") or "").strip().lower()
    transitions = {"reserved": "charging", "charging": "completed", "completed": "collected"}
    if target_status != current.get("status") and transitions.get(current.get("status")) != target_status:
        raise HTTPException(status_code=409, detail=f"Invalid transition {current.get('status')} -> {target_status}")
    updates = {"status": target_status, "updatedAt": now_iso()}
    if target_status == "charging":
        updates.update({"startTime": current.get("startTime") or now_iso(), "chargingStatus": "charging", "completionStatus": "in_progress"})
    elif target_status == "completed":
        end_time = current.get("endTime") or now_iso()
        updates.update({"endTime": end_time, "chargingStatus": "stopped", "completionStatus": "completed", "amount": hub_amount(current, end_time)})
    elif target_status == "collected":
        updates.update({"collectedAt": now_iso(), "chargingStatus": "stopped", "completionStatus": "collected"})
    editable = current.get("status") == "reserved" or target_status == current.get("status")
    if editable:
        if "customerReference" in payload:
            updates["customerReference"] = str(payload.get("customerReference") or "").strip()
        if "notes" in payload:
            updates["notes"] = str(payload.get("notes") or "").strip()
        if "batteryId" in payload:
            battery_id = str(payload.get("batteryId") or "").strip()
            if not battery_id:
                raise HTTPException(status_code=400, detail="batteryId is required")
            updates["batteryId"] = battery_id
        if "batteryType" in payload:
            updates["batteryType"] = str(payload.get("batteryType") or "e-bike").strip()
        if "feeMode" in payload:
            fee_mode = str(payload.get("feeMode") or "free").strip().lower()
            if fee_mode not in {"free", "flat", "time"}:
                raise HTTPException(status_code=400, detail="feeMode must be free, flat or time")
            updates["feeMode"] = fee_mode
        for field in ("flatFee", "hourlyRate"):
            if field in payload:
                try:
                    updates[field] = max(0, float(payload.get(field) or 0))
                except (TypeError, ValueError):
                    raise HTTPException(status_code=400, detail=f"{field} must be numeric")
        if "customerType" in payload or "tableNumber" in payload:
            customer_type = str(payload.get("customerType") or current.get("customerType") or "").strip().lower()
            table_number = str(payload.get("tableNumber") if "tableNumber" in payload else current.get("tableNumber") or "").strip().upper()
            if customer_type not in {"table", "walk_in"}:
                raise HTTPException(status_code=400, detail="customerType must be table or walk_in")
            if customer_type == "table" and not table_number:
                raise HTTPException(status_code=400, detail="tableNumber is required for restaurant customers")
            updates["customerType"] = customer_type
            updates["tableNumber"] = table_number if customer_type == "table" else ""
    session = hub_sessions.find_one_and_update({"id": session_id}, {"$set": updates}, projection={"_id": 0}, return_document=ReturnDocument.AFTER)
    return {"ok": True, "session": hub_session_response(session)}


@app.get("/api/hub/dashboard")
def get_hub_dashboard():
    config = hub_settings()
    active = list(hub_sessions.find({"status": {"$in": ["reserved", "charging", "completed"]}}, {"_id": 0}).sort("updatedAt", -1).limit(100))
    history = list(hub_sessions.find({"status": "collected"}, {"_id": 0}).sort("collectedAt", -1).limit(100))
    occupied = {int(item["lockerNumber"]) for item in active}
    completed_total = hub_sessions.count_documents({"status": {"$in": ["completed", "collected"]}})
    revenue = sum(float(item.get("amount") or 0) for item in history + [x for x in active if x.get("status") == "completed"])
    summary = {
        "lockerCount": int(config["lockerCount"]), "available": max(0, int(config["lockerCount"]) - len(occupied)),
        "active": sum(1 for item in active if item.get("status") in {"reserved", "charging"}),
        "reserved": sum(1 for item in active if item.get("status") == "reserved"),
        "charging": sum(1 for item in active if item.get("status") == "charging"),
        "completedAwaitingCollection": sum(1 for item in active if item.get("status") == "completed"),
        "completedTotal": completed_total, "historyCount": len(history), "revenueTotal": round(revenue, 2),
    }
    return {"ok": True, "config": config, "summary": summary, "activeSessions": [hub_session_response(item) for item in active], "history": [hub_session_response(item) for item in history]}