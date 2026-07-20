"""Smart Table Operations regression tests for customer/staff separation and lifecycle flows."""

import os
import time
import uuid
from pathlib import Path

import py_compile
import pytest
import requests


def _read_frontend_env_backend_url() -> str:
    env_file = Path("/app/frontend/.env")
    if not env_file.exists():
        return ""
    for line in env_file.read_text(encoding="utf-8").splitlines():
        if line.startswith("REACT_APP_BACKEND_URL="):
            return line.split("=", 1)[1].strip()
    return ""


BASE_URL = (os.environ.get("REACT_APP_BACKEND_URL") or _read_frontend_env_backend_url() or "").rstrip("/")

if not BASE_URL:
    pytest.skip("REACT_APP_BACKEND_URL is required", allow_module_level=True)


CANONICAL_TABLES = [*[f"T{n:02d}" for n in range(1, 20)], *[f"D{n:02d}" for n in range(1, 5)]]
TEST_TABLE = "T16"


@pytest.fixture(scope="module")
def api_client():
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


def _patch_table(api_client, action, payload=None):
    data = {"action": action}
    if payload:
        data.update(payload)
    response = api_client.patch(f"{BASE_URL}/api/smart-table/operations/{TEST_TABLE}", json=data, timeout=20)
    return response


def _detail(api_client):
    response = api_client.get(f"{BASE_URL}/api/smart-table/operations/{TEST_TABLE}", timeout=20)
    assert response.status_code == 200
    body = response.json()
    assert body.get("ok") is True
    assert body["table"]["id"] == TEST_TABLE
    return body["table"]


@pytest.fixture(scope="module", autouse=True)
def cleanup_test_table(api_client):
    # Smart Table reset for canonical test table lifecycle
    _patch_table(api_client, "resolve_assistance")
    _patch_table(api_client, "resolve_bill")
    _patch_table(api_client, "reset_table")
    yield
    _patch_table(api_client, "resolve_assistance")
    _patch_table(api_client, "resolve_bill")
    _patch_table(api_client, "reset_table")


def test_static_syntax_and_required_markup_present():
    # Static syntax validation for backend/server.py and Smart Table HTML pages
    py_compile.compile("/app/backend/server.py", doraise=True)

    kiosk = Path("/app/smart_table_kiosk.html").read_text(encoding="utf-8")
    ops = Path("/app/smart_table_operations.html").read_text(encoding="utf-8")

    assert "data-testid=\"smart-table-assistance-request-button\"" in kiosk
    assert "data-testid=\"smart-table-bill-request-button\"" in kiosk
    assert "setInterval(()=>smartHeartbeat(true),15000)" in kiosk
    assert "Smart Table Operations" in ops


def test_customer_menu_integrity_and_no_staff_shortcut(api_client):
    # Customer Smart Table catalog and UI separation from staff operations
    catalog_response = api_client.get(f"{BASE_URL}/api/catalog", timeout=20)
    assert catalog_response.status_code == 200
    catalog = catalog_response.json().get("products", [])
    assert len(catalog) == 65
    assert len({p.get("category") for p in catalog}) == 8

    kiosk = Path("/app/smart_table_kiosk.html").read_text(encoding="utf-8")
    assert "smart-table-send-order-button" in kiosk
    assert "smart-table-assistance-request-button" in kiosk
    assert "smart-table-bill-request-button" in kiosk
    assert "smart_table_operations.html" not in kiosk


def test_staff_page_has_no_customer_ordering_controls():
    # Staff page must not contain customer menu/cart/order placement controls
    ops = Path("/app/smart_table_operations.html").read_text(encoding="utf-8").lower()
    forbidden = [
        "smart-table-send-order-button",
        "smart-table-product-grid",
        "add-to-cart",
        "bestellung senden",
        "requeststaff(",
    ]
    for token in forbidden:
        assert token not in ops


def test_operations_overview_canonical_23_tables_and_no_tst(api_client):
    # Operations API canonical table inventory and summary connections
    response = api_client.get(f"{BASE_URL}/api/smart-table/operations", timeout=20)
    assert response.status_code == 200
    body = response.json()
    assert body.get("ok") is True

    tables = body.get("tables", [])
    ids = [row.get("id") for row in tables]
    assert len(ids) == 23
    assert sorted(ids) == sorted(CANONICAL_TABLES)
    assert not any(str(table_id).startswith("TST") for table_id in ids)

    summary = body.get("summary", {})
    assert summary.get("total") == 23
    assert isinstance(summary.get("states"), dict)

    connections = body.get("connections", [])
    names = [item.get("name") for item in connections]
    assert len(connections) == 5
    assert names == ["POS", "Kitchen", "Warehouse", "CEO360", "Smart Table customer"]


def test_operations_table_payload_has_required_fields(api_client):
    # Staff overview card fields contract for each table row
    response = api_client.get(f"{BASE_URL}/api/smart-table/operations", timeout=20)
    assert response.status_code == 200
    table = next(row for row in response.json()["tables"] if row["id"] == TEST_TABLE)

    required = [
        "id",
        "zone",
        "seats",
        "connectionStatus",
        "guests",
        "connectedAt",
        "state",
        "orderStatus",
        "orderTotal",
        "kitchenStatus",
        "assistanceRequest",
        "billRequest",
        "lastActivity",
        "guestSource",
    ]
    for field in required:
        assert field in table


def test_heartbeat_connects_customer_and_sets_guest_source(api_client):
    # Customer heartbeat to operations synchronization
    session_id = f"TEST-HB-{uuid.uuid4().hex[:8]}"
    beat = api_client.post(
        f"{BASE_URL}/api/smart-table/session",
        json={"table": TEST_TABLE, "sessionId": session_id, "active": True, "userAgent": "pytest"},
        timeout=20,
    )
    assert beat.status_code == 200
    beat_body = beat.json()
    assert beat_body.get("ok") is True
    assert beat_body["session"]["id"] == session_id
    assert beat_body["activeGuests"] >= 1

    time.sleep(1.0)
    table = _detail(api_client)
    assert table["connectionStatus"] == "Connected"
    assert table["guests"] >= 1
    assert table["guestSource"] == "LIVE CUSTOMER HEARTBEAT"
    assert table["state"] in {"Customer connected", "Order submitted", "In preparation", "Ready", "Assistance requested", "Bill requested"}


def test_multiple_sessions_count_and_cutoff_expiration(api_client):
    # Multi-session guest count and stale-session cutoff behavior
    s1 = f"TEST-MULTI-{uuid.uuid4().hex[:6]}"
    s2 = f"TEST-MULTI-{uuid.uuid4().hex[:6]}"

    r1 = api_client.post(f"{BASE_URL}/api/smart-table/session", json={"table": TEST_TABLE, "sessionId": s1, "active": True}, timeout=20)
    r2 = api_client.post(f"{BASE_URL}/api/smart-table/session", json={"table": TEST_TABLE, "sessionId": s2, "active": True}, timeout=20)
    assert r1.status_code == 200
    assert r2.status_code == 200

    table = _detail(api_client)
    assert table["guests"] >= 2

    deactivate = api_client.post(
        f"{BASE_URL}/api/smart-table/session",
        json={"table": TEST_TABLE, "sessionId": s2, "active": False},
        timeout=20,
    )
    assert deactivate.status_code == 200

    table_after_inactive = _detail(api_client)
    assert table_after_inactive["guests"] >= 1

    time.sleep(46)
    stale_table = _detail(api_client)
    assert stale_table["guests"] == 0
    assert stale_table["guestSource"] == "SIMULATED / NO LIVE TELEMETRY"


def test_manual_guest_override_label_and_clear(api_client):
    # Manual guest override source and restoration to heartbeat/fallback source
    set_guests = _patch_table(api_client, "set_guests", {"guests": 5})
    assert set_guests.status_code == 200
    detail_manual = _detail(api_client)
    assert detail_manual["guests"] == 5
    assert detail_manual["guestSource"] == "MANUAL STAFF OVERRIDE"

    clear = _patch_table(api_client, "clear_guest_override")
    assert clear.status_code == 200
    detail_cleared = _detail(api_client)
    assert detail_cleared["guestSource"] == "SIMULATED / NO LIVE TELEMETRY"


def test_assistance_request_lifecycle_and_ceo360_command(api_client):
    # Assistance request lifecycle from customer request to staff resolution
    session_id = f"TEST-REQ-{uuid.uuid4().hex[:8]}"
    request_response = api_client.post(
        f"{BASE_URL}/api/smart-table/requests",
        json={"table": TEST_TABLE, "type": "assistance", "sessionId": session_id},
        timeout=20,
    )
    assert request_response.status_code == 200
    request_body = request_response.json()
    assert request_body.get("ok") is True
    assert request_body["request"]["type"] == "assistance"
    assert request_body["request"]["status"] in {"open", "acknowledged"}

    detail_open = _detail(api_client)
    assert detail_open["assistanceRequest"] is True
    assert any(req.get("type") == "assistance" and req.get("status") in {"open", "acknowledged"} for req in detail_open["requests"])

    commands_response = api_client.get(f"{BASE_URL}/api/commands", timeout=20)
    assert commands_response.status_code == 200
    commands = commands_response.json().get("commands", [])
    assert any(cmd.get("type") == "smart_table_assistance_requested" and cmd.get("table") == TEST_TABLE for cmd in commands)

    ack = _patch_table(api_client, "acknowledge_assistance")
    assert ack.status_code == 200
    after_ack = _detail(api_client)
    assert any(req.get("type") == "assistance" and req.get("status") == "acknowledged" for req in after_ack["requests"])

    resolve = _patch_table(api_client, "resolve_assistance")
    assert resolve.status_code == 200
    after_resolve = _detail(api_client)
    assert not any(req.get("type") == "assistance" and req.get("status") in {"open", "acknowledged"} for req in after_resolve["requests"])


def test_bill_request_lifecycle_table_flag_and_command(api_client):
    # Bill request lifecycle and table-order bill signal propagation
    session_id = f"TEST-BILL-{uuid.uuid4().hex[:8]}"
    request_response = api_client.post(
        f"{BASE_URL}/api/smart-table/requests",
        json={"table": TEST_TABLE, "type": "bill", "sessionId": session_id},
        timeout=20,
    )
    assert request_response.status_code == 200
    request_body = request_response.json()
    assert request_body.get("ok") is True
    assert request_body["request"]["type"] == "bill"

    detail_open = _detail(api_client)
    assert detail_open["billRequest"] is True
    assert detail_open["state"] == "Bill requested"

    orders = api_client.get(f"{BASE_URL}/api/table-orders", timeout=20)
    assert orders.status_code == 200
    order_row = orders.json().get("orders", {}).get(TEST_TABLE, {})
    assert order_row.get("contoRequested") is True

    commands_response = api_client.get(f"{BASE_URL}/api/commands", timeout=20)
    assert commands_response.status_code == 200
    commands = commands_response.json().get("commands", [])
    assert any(cmd.get("type") == "smart_table_bill_requested" and cmd.get("table") == TEST_TABLE for cmd in commands)

    ack = _patch_table(api_client, "acknowledge_bill")
    assert ack.status_code == 200
    resolve = _patch_table(api_client, "resolve_bill")
    assert resolve.status_code == 200

    orders_after = api_client.get(f"{BASE_URL}/api/table-orders", timeout=20)
    assert orders_after.status_code == 200
    order_row_after = orders_after.json().get("orders", {}).get(TEST_TABLE, {})
    assert order_row_after.get("contoRequested") is False


def test_submit_order_visible_in_operations_with_total_and_history(api_client):
    # Customer order submission visibility in operations and history
    req_id = f"TEST-ORDER-{uuid.uuid4().hex[:10]}"
    lines = [
        {"name": "Pepsi", "price": 3.0, "qty": 2, "sku": "DRK-004", "category": "Getränke", "station": "bar", "source": "SMART_TABLE"},
        {"name": "Star Burger", "price": 8.9, "qty": 1, "sku": "BUR-001", "category": "Burger", "station": "kitchen", "source": "SMART_TABLE"},
    ]
    submit = api_client.post(
        f"{BASE_URL}/api/table-orders",
        json={"table": TEST_TABLE, "requestId": req_id, "lines": lines},
        timeout=20,
    )
    assert submit.status_code == 200
    payload = submit.json()
    assert payload.get("ok") is True
    assert payload["order"]["id"] == TEST_TABLE
    assert len(payload.get("kdsOrderIds", [])) >= 1

    detail = _detail(api_client)
    assert detail["itemCount"] >= 3
    assert detail["orderTotal"] >= 14.9
    assert detail["orderStatus"] == "Submitted"
    assert any(item.get("name") == "Pepsi" for item in detail["orderItems"])
    assert any((event.get("type") or "") == "order_submitted" for event in detail.get("history", []))


def test_kitchen_status_actions_and_state_transitions(api_client):
    # Kitchen status update integration through existing KDS records
    prep = _patch_table(api_client, "set_kitchen_status", {"status": "preparing"})
    assert prep.status_code == 200
    prep_detail = _detail(api_client)
    assert prep_detail["kitchenStatus"] == "In preparation"
    assert prep_detail["state"] in {"In preparation", "Bill requested", "Assistance requested", "Closed"}

    ready = _patch_table(api_client, "set_kitchen_status", {"status": "ready"})
    assert ready.status_code == 200
    ready_detail = _detail(api_client)
    assert ready_detail["kitchenStatus"] == "Ready"


def test_all_eight_table_states_are_settable(api_client):
    # Explicit settable table state controls validation
    states = [
        "Free",
        "Customer connected",
        "Order submitted",
        "In preparation",
        "Ready",
        "Assistance requested",
        "Bill requested",
        "Closed",
    ]
    for state_name in states:
        updated = _patch_table(api_client, "set_status", {"status": state_name})
        assert updated.status_code == 200
        table = _detail(api_client)
        assert table["state"] == state_name


def test_payment_close_and_reset_lifecycle(api_client):
    # Payment marking, close table, and full reset back to free state
    paid = _patch_table(api_client, "set_payment_status", {"status": "Paid"})
    assert paid.status_code == 200
    detail_paid = _detail(api_client)
    assert detail_paid["paymentStatus"] == "Paid"

    close = _patch_table(api_client, "close_table", {"paymentStatus": "Paid"})
    assert close.status_code == 200
    detail_closed = _detail(api_client)
    assert detail_closed["state"] == "Closed"

    reset = _patch_table(api_client, "reset_table")
    assert reset.status_code == 200
    detail_reset = _detail(api_client)
    assert detail_reset["state"] == "Free"
    assert detail_reset["orderTotal"] == 0
    assert detail_reset["itemCount"] == 0
    assert detail_reset["assistanceRequest"] is False
    assert detail_reset["billRequest"] is False
    assert detail_reset["guestSource"] == "SIMULATED / NO LIVE TELEMETRY"
