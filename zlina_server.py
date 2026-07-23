import http.server
import json
import os
import re
import socketserver
import threading
import time
import urllib.parse
import uuid
import webbrowser
from pathlib import Path

PORT = int(os.environ.get("ZLINA_PORT", "8080"))
ROOT = Path(__file__).resolve().parent
STATE_FILE = ROOT / "zlina_shared_state.json"
LOCK = threading.RLock()
os.chdir(ROOT)


def now_iso():
    return time.strftime("%Y-%m-%dT%H:%M:%S%z")


def empty_state():
    return {"tableOrders": {}, "kdsOrders": [], "requestIds": [], "commands": [], "snapshot": None}


def read_state():
    with LOCK:
        try:
            data = json.loads(STATE_FILE.read_text(encoding="utf-8"))
            return {**empty_state(), **data}
        except Exception:
            return empty_state()


def write_state(state):
    with LOCK:
        STATE_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")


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
    return "bar" if category in {"GETRÄNKE", "GETRAENKE", "ALKOHOL", "KUCHEN", "EIS"} else "kitchen"


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, format, *args):
        print("[ZLINA CORE]", format % args)

    def json_response(self, data, status=200):
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def body_json(self):
        length = int(self.headers.get("Content-Length", "0") or 0)
        return json.loads(self.rfile.read(length).decode("utf-8")) if length else {}

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip("/") or "/"
        state = read_state()
        if path in {"/api/ping", "/api/status"}:
            self.json_response({"ok": True, "server": "zlina_core", "time": now_iso()})
            return
        if path == "/api/catalog":
            self.json_response(read_catalog())
            return
        if path == "/api/table-orders":
            self.json_response({"ok": True, "orders": state["tableOrders"]})
            return
        if path == "/api/kds/orders":
            station = urllib.parse.parse_qs(parsed.query).get("station", [""])[0]
            orders = state["kdsOrders"]
            if station:
                orders = [order for order in orders if order.get("station") == station]
            self.json_response({"ok": True, "orders": orders})
            return
        if path in {"/api/latest", "/api/snapshot"}:
            self.json_response(state["snapshot"] or {"version": "empty", "createdAt": now_iso()})
            return
        if path == "/api/commands":
            after = urllib.parse.parse_qs(parsed.query).get("after", [""])[0]
            commands = state["commands"]
            if after:
                index = next((i for i, item in enumerate(commands) if str(item.get("id")) == after), -1)
                commands = commands[index + 1 :] if index >= 0 else commands[-30:]
            self.json_response({"ok": True, "commands": commands[-100:]})
            return
        if path == "/manager":
            self.path = "/manager_mobile_bericht.html"
        super().do_GET()

    def do_POST(self):
        path = urllib.parse.urlparse(self.path).path.rstrip("/")
        try:
            payload = self.body_json()
            state = read_state()
            if path == "/api/table-orders":
                table = str(payload.get("table") or payload.get("id") or "").strip().upper()
                lines = payload.get("lines") if isinstance(payload.get("lines"), list) else []
                request_id = str(payload.get("requestId") or "")
                if not table or not lines:
                    self.json_response({"ok": False, "error": "table and lines are required"}, 400)
                    return
                if request_id and request_id in state["requestIds"]:
                    self.json_response({"ok": True, "duplicate": True, "order": state["tableOrders"].get(table)})
                    return
                current = state["tableOrders"].get(table, {"id": table, "lines": [], "phaseCount": 0})
                phase = int(current.get("phaseCount", 0)) + 1
                current = {
                    **current,
                    "id": table,
                    "status": "occupato",
                    "lines": current.get("lines", []) + lines,
                    "phaseCount": phase,
                    "source": "SMART_TABLE",
                    "updatedAt": now_iso(),
                }
                state["tableOrders"][table] = current
                created_ids = []
                for station in ("kitchen", "bar"):
                    station_lines = [line for line in lines if station_for(line) == station]
                    if not station_lines:
                        continue
                    order_id = "KDS-" + uuid.uuid4().hex[:12]
                    state["kdsOrders"].append({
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
                    })
                    created_ids.append(order_id)
                if request_id:
                    state["requestIds"] = (state["requestIds"] + [request_id])[-500:]
                write_state(state)
                self.json_response({"ok": True, "order": current, "kdsOrderIds": created_ids})
                return
            if path == "/api/kds/orders":
                payload.setdefault("id", "KDS-" + uuid.uuid4().hex[:12])
                payload.setdefault("createdAt", now_iso())
                payload["updatedAt"] = now_iso()
                if not any(str(item.get("id")) == str(payload["id"]) for item in state["kdsOrders"]):
                    state["kdsOrders"].append(payload)
                    write_state(state)
                self.json_response({"ok": True, "order": payload})
                return
            if path == "/api/snapshot":
                payload["_serverReceivedAt"] = now_iso()
                state["snapshot"] = payload
                write_state(state)
                self.json_response({"ok": True, "savedAt": payload["_serverReceivedAt"]})
                return
            if path in {"/api/command", "/api/kds_status"}:
                payload["id"] = payload.get("commandId") or uuid.uuid4().hex
                payload["createdAt"] = now_iso()
                state["commands"] = (state["commands"] + [payload])[-200:]
                write_state(state)
                self.json_response({"ok": True, "commandId": payload["id"]})
                return
            self.send_error(404)
        except Exception as error:
            self.json_response({"ok": False, "error": str(error)}, 400)

    def do_PATCH(self):
        path = urllib.parse.urlparse(self.path).path
        prefix = "/api/kds/orders/"
        if not path.startswith(prefix):
            self.send_error(404)
            return
        order_id = urllib.parse.unquote(path[len(prefix) :])
        payload = self.body_json()
        state = read_state()
        order = next((item for item in state["kdsOrders"] if str(item.get("id")) == order_id), None)
        if not order:
            self.json_response({"ok": False, "error": "order not found"}, 404)
            return
        order.update(payload)
        order["updatedAt"] = now_iso()
        write_state(state)
        self.json_response({"ok": True, "order": order})

    def do_DELETE(self):
        path = urllib.parse.urlparse(self.path).path
        prefix = "/api/kds/orders/"
        if not path.startswith(prefix):
            self.send_error(404)
            return
        order_id = urllib.parse.unquote(path[len(prefix) :])
        state = read_state()
        state["kdsOrders"] = [item for item in state["kdsOrders"] if str(item.get("id")) != order_id]
        write_state(state)
        self.json_response({"ok": True})


def open_browser():
    time.sleep(1.2)
    webbrowser.open(f"http://127.0.0.1:{PORT}/ZLINA_OS_2_0_SHELL.html")


if __name__ == "__main__":
    print(f"ZLINA CORE attivo su http://127.0.0.1:{PORT}")
    print("Chiudi questa finestra per arrestare il server.")
    threading.Thread(target=open_browser, daemon=True).start()
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(("0.0.0.0", PORT), Handler) as httpd:
        httpd.serve_forever()
