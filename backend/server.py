import json
import os
import re
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient, ReturnDocument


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
LOCK = threading.RLock()

app = FastAPI(title="ZLINA Core", version="2.1")
cors_origins = [item.strip() for item in os.environ.get("CORS_ORIGINS", "*").split(",") if item.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


def now_iso():
    return datetime.now(timezone.utc).isoformat()


def read_catalog():
    source = (ROOT / "zlina_ready_centrale_pos.html").read_text(encoding="utf-8")
    match = re.search(
        r'<script id="zlina-official-catalog-embedded">window\.ZLINA_OFFICIAL_CATALOG=(.*?);</script>',
        source,
        re.S,
    )
    return json.loads(match.group(1)) if match else {"products": []}


def station_for(line):
    station = str(line.get("station", "")).strip().lower()
    if station in {"kitchen", "kdc", "cucina"}:
        return "kitchen"
    if station in {"bar", "drk"}:
        return "bar"
    category = str(line.get("category", "")).upper()
    return "bar" if category in {"GETRÄNKE", "GETRAENKE", "GETRANKE", "ALKOHOL", "KUCHEN", "EIS"} else "kitchen"


@app.on_event("startup")
def startup():
    client.admin.command("ping")
    request_ids.create_index("requestId", unique=True)
    kds_orders.create_index([("station", 1), ("createdAt", 1)])


@app.get("/api/ping")
@app.get("/api/status")
def ping():
    return {"ok": True, "server": "zlina_core", "time": now_iso()}


@app.get("/api/catalog")
def catalog():
    return read_catalog()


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