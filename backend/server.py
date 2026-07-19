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
hub_sessions = db.hub_sessions
hub_config = db.hub_config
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
    hub_settings()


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