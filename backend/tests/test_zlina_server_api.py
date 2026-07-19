"""Core API regression tests for ZLINA shared server endpoints and order flow."""

import os
import time
import uuid
from pathlib import Path

import pytest
import requests


# Core shared backend base URL from environment (public preview URL)
def _read_frontend_env_backend_url() -> str:
    env_file = Path("/app/frontend/.env")
    if not env_file.exists():
        return ""
    for line in env_file.read_text(encoding="utf-8").splitlines():
        if line.startswith("REACT_APP_BACKEND_URL="):
            return line.split("=", 1)[1].strip()
    return ""


BASE_URL = (
    os.environ.get("REACT_APP_BACKEND_URL")
    or os.environ.get("ZLINA_BASE_URL")
    or _read_frontend_env_backend_url()
    or ""
).rstrip("/")

if not BASE_URL:
    pytest.skip("REACT_APP_BACKEND_URL or ZLINA_BASE_URL is required", allow_module_level=True)


@pytest.fixture(scope="session")
def api_client():
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


def test_ping(api_client):
    """Health endpoint should return ok payload."""
    response = api_client.get(f"{BASE_URL}/api/ping", timeout=5)
    assert response.status_code == 200
    data = response.json()
    assert data["ok"] is True
    assert data["server"] == "zlina_core"
    assert "time" in data


def test_catalog_non_empty(api_client):
    """Catalog endpoint should expose non-empty product list."""
    response = api_client.get(f"{BASE_URL}/api/catalog", timeout=8)
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data.get("products"), list)
    assert len(data["products"]) > 0
    first = data["products"][0]
    assert isinstance(first.get("name"), str)
    assert "price" in first


def test_table_orders_post_and_get_persistence(api_client):
    """Create table order and verify persistence through GET /api/table-orders."""
    table = "T22"
    request_id = f"PYTEST-{uuid.uuid4().hex}"
    payload = {
        "table": table,
        "requestId": request_id,
        "lines": [
            {
                "name": "Pommes Klein 100 g",
                "price": 4.5,
                "qty": 1,
                "category": "SNACKS",
                "station": "kitchen",
                "source": "SMART_TABLE",
            }
        ],
    }

    post_response = api_client.post(f"{BASE_URL}/api/table-orders", json=payload, timeout=8)
    assert post_response.status_code == 200
    posted = post_response.json()
    assert posted["ok"] is True
    assert posted["order"]["id"] == table
    assert posted["order"]["status"] == "occupato"
    assert posted["order"]["source"] == "SMART_TABLE"
    assert len(posted["kdsOrderIds"]) >= 1

    get_response = api_client.get(f"{BASE_URL}/api/table-orders", timeout=8)
    assert get_response.status_code == 200
    current = get_response.json()
    assert current["ok"] is True
    assert table in current["orders"]
    persisted = current["orders"][table]
    assert persisted["id"] == table
    assert persisted["status"] == "occupato"
    assert len(persisted.get("lines", [])) >= 1


def test_table_orders_duplicate_request_id_idempotent(api_client):
    """Duplicate requestId should return duplicate=true and avoid re-append."""
    table = "T21"
    request_id = f"PYTEST-DUP-{uuid.uuid4().hex}"
    payload = {
        "table": table,
        "requestId": request_id,
        "lines": [
            {
                "name": "Pepsi",
                "price": 3.2,
                "qty": 1,
                "category": "GETRANKE",
                "station": "bar",
                "source": "SMART_TABLE",
            }
        ],
    }

    first = api_client.post(f"{BASE_URL}/api/table-orders", json=payload, timeout=8)
    assert first.status_code == 200
    second = api_client.post(f"{BASE_URL}/api/table-orders", json=payload, timeout=8)
    assert second.status_code == 200
    second_data = second.json()
    assert second_data["ok"] is True
    assert second_data.get("duplicate") is True
    assert second_data["order"]["id"] == table


def test_kds_orders_filter_patch_and_delete(api_client):
    """Validate KDS list/filter plus PATCH status update and DELETE removal."""
    table = "T20"
    create_payload = {
        "table": table,
        "requestId": f"PYTEST-KDS-{uuid.uuid4().hex}",
        "lines": [
            {
                "name": "Backfisch mit Pommes",
                "price": 11.9,
                "qty": 1,
                "category": "SPEISEN",
                "station": "kitchen",
                "source": "SMART_TABLE",
            }
        ],
    }
    create = api_client.post(f"{BASE_URL}/api/table-orders", json=create_payload, timeout=8)
    assert create.status_code == 200
    order_id = create.json()["kdsOrderIds"][0]

    list_response = api_client.get(f"{BASE_URL}/api/kds/orders?station=kitchen", timeout=8)
    assert list_response.status_code == 200
    listed = list_response.json()
    assert listed["ok"] is True
    target = [o for o in listed["orders"] if o.get("id") == order_id]
    assert len(target) == 1
    assert target[0]["station"] == "kitchen"
    assert target[0]["status"] == "new"

    patch_payload = {"status": "preparing"}
    patch_response = api_client.patch(
        f"{BASE_URL}/api/kds/orders/{order_id}", json=patch_payload, timeout=8
    )
    assert patch_response.status_code == 200
    patched = patch_response.json()
    assert patched["ok"] is True
    assert patched["order"]["status"] == "preparing"

    delete_response = api_client.delete(f"{BASE_URL}/api/kds/orders/{order_id}", timeout=8)
    assert delete_response.status_code == 200
    deleted = delete_response.json()
    assert deleted["ok"] is True

    verify = api_client.get(f"{BASE_URL}/api/kds/orders?station=kitchen", timeout=8)
    assert verify.status_code == 200
    remaining = verify.json()["orders"]
    assert all(o.get("id") != order_id for o in remaining)


def test_snapshot_and_latest(api_client):
    """Snapshot should be saved and returned by both /api/snapshot and /api/latest."""
    marker = f"pytest-{uuid.uuid4().hex[:8]}"
    payload = {
        "version": marker,
        "kpis": {"orders": 1, "tables": 23},
        "createdAt": time.strftime("%Y-%m-%dT%H:%M:%S"),
    }
    save_response = api_client.post(f"{BASE_URL}/api/snapshot", json=payload, timeout=8)
    assert save_response.status_code == 200
    saved = save_response.json()
    assert saved["ok"] is True
    assert "savedAt" in saved

    snap_response = api_client.get(f"{BASE_URL}/api/snapshot", timeout=8)
    assert snap_response.status_code == 200
    snap = snap_response.json()
    assert snap["version"] == marker
    assert snap["kpis"]["tables"] == 23
    assert "_serverReceivedAt" in snap

    latest_response = api_client.get(f"{BASE_URL}/api/latest", timeout=8)
    assert latest_response.status_code == 200
    latest = latest_response.json()
    assert latest["version"] == marker
    assert latest["kpis"]["orders"] == 1


def test_invalid_table_orders_payload_returns_400(api_client):
    """Missing required fields should return validation error."""
    response = api_client.post(f"{BASE_URL}/api/table-orders", json={"table": ""}, timeout=8)
    assert response.status_code == 400
    data = response.json()
    assert "detail" in data
    assert isinstance(data["detail"], str)


# Hub Charge configuration and lifecycle critical flow coverage
def test_hub_config_get_and_patch(api_client):
    """Hub config should load and support safe lockerCount update."""
    get_response = api_client.get(f"{BASE_URL}/api/hub/config", timeout=8)
    assert get_response.status_code == 200
    current = get_response.json()
    assert current["ok"] is True
    assert isinstance(current["config"]["lockerCount"], int)

    new_count = min(100, max(1, int(current["config"]["lockerCount"]) + 1))
    patch_response = api_client.patch(
        f"{BASE_URL}/api/hub/config", json={"lockerCount": new_count}, timeout=8
    )
    assert patch_response.status_code == 200
    patched = patch_response.json()
    assert patched["ok"] is True
    assert patched["config"]["lockerCount"] == new_count


def pick_free_locker(api_client):
    """Return a currently free locker number from hub dashboard."""
    dashboard = api_client.get(f"{BASE_URL}/api/hub/dashboard", timeout=8)
    assert dashboard.status_code == 200
    data = dashboard.json()
    count = int(data["config"]["lockerCount"])
    occupied = {int(s["lockerNumber"]) for s in data.get("activeSessions", [])}
    for locker in range(1, count + 1):
        if locker not in occupied:
            return locker
    pytest.skip("No free lockers available for hub session test")


def test_hub_walkin_conflict_lifecycle_and_release(api_client):
    """Walk-in session should conflict on same locker until collected then release."""
    locker = pick_free_locker(api_client)

    create_payload = {
        "customerType": "walk_in",
        "tableNumber": "",
        "lockerNumber": locker,
        "batteryId": f"TEST-BAT-{uuid.uuid4().hex[:8]}",
        "batteryType": "e-bike",
        "status": "reserved",
        "feeMode": "flat",
        "flatFee": 5.5,
    }
    created = api_client.post(f"{BASE_URL}/api/hub/sessions", json=create_payload, timeout=8)
    assert created.status_code == 200
    created_data = created.json()
    assert created_data["ok"] is True
    session = created_data["session"]
    assert session["customerType"] == "walk_in"
    assert session["tableNumber"] == ""
    assert session["status"] == "reserved"
    assert session["chargingStatus"] == "waiting"
    assert session["completionStatus"] == "pending"
    session_id = session["id"]

    # same locker should fail while reserved/charging/completed
    conflict_payload = {
        **create_payload,
        "batteryId": f"TEST-BAT-{uuid.uuid4().hex[:8]}",
    }
    conflict = api_client.post(f"{BASE_URL}/api/hub/sessions", json=conflict_payload, timeout=8)
    assert conflict.status_code == 409
    assert "detail" in conflict.json()

    to_charging = api_client.patch(
        f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "charging"}, timeout=8
    )
    assert to_charging.status_code == 200
    charging = to_charging.json()["session"]
    assert charging["status"] == "charging"
    assert charging["chargingStatus"] == "charging"
    assert charging["completionStatus"] == "in_progress"

    to_completed = api_client.patch(
        f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "completed"}, timeout=8
    )
    assert to_completed.status_code == 200
    completed = to_completed.json()["session"]
    assert completed["status"] == "completed"
    assert completed["chargingStatus"] == "stopped"
    assert completed["completionStatus"] == "completed"
    assert completed["endTime"] is not None
    assert float(completed["amount"]) >= 0

    # still conflict while completed but not collected
    conflict2 = api_client.post(f"{BASE_URL}/api/hub/sessions", json=conflict_payload, timeout=8)
    assert conflict2.status_code == 409

    to_collected = api_client.patch(
        f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "collected"}, timeout=8
    )
    assert to_collected.status_code == 200
    collected = to_collected.json()["session"]
    assert collected["status"] == "collected"
    assert collected["completionStatus"] == "collected"
    assert collected["collectedAt"] is not None

    # locker is free again
    recreate_payload = {
        **create_payload,
        "batteryId": f"TEST-BAT-{uuid.uuid4().hex[:8]}",
    }
    recreate = api_client.post(f"{BASE_URL}/api/hub/sessions", json=recreate_payload, timeout=8)
    assert recreate.status_code == 200
    assert recreate.json()["session"]["lockerNumber"] == locker


def test_hub_invalid_transition_rejected(api_client):
    """Invalid lifecycle transition should return 409."""
    locker = pick_free_locker(api_client)

    create_payload = {
        "customerType": "table",
        "tableNumber": "T14",
        "lockerNumber": locker,
        "batteryId": f"TEST-BAT-{uuid.uuid4().hex[:8]}",
        "batteryType": "e-bike",
        "status": "reserved",
        "feeMode": "flat",
        "flatFee": 4.0,
    }
    created = api_client.post(f"{BASE_URL}/api/hub/sessions", json=create_payload, timeout=8)
    assert created.status_code == 200
    session_id = created.json()["session"]["id"]

    invalid = api_client.patch(
        f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "completed"}, timeout=8
    )
    assert invalid.status_code == 409
    assert "detail" in invalid.json()

    # cleanup transition to release locker
    assert api_client.patch(
        f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "charging"}, timeout=8
    ).status_code == 200
    assert api_client.patch(
        f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "completed"}, timeout=8
    ).status_code == 200
    assert api_client.patch(
        f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "collected"}, timeout=8
    ).status_code == 200


def test_hub_config_rejects_unsafe_shrink_then_allows_after_release(api_client):
    """Shrink should fail when occupied lockers are above new limit, then pass after collect."""
    cfg = api_client.get(f"{BASE_URL}/api/hub/config", timeout=8).json()
    locker_count = int(cfg["config"]["lockerCount"])
    if locker_count < 2:
        pytest.skip("lockerCount too small for shrink-safety test")

    # occupy top locker so shrinking to locker_count-1 becomes unsafe
    create_payload = {
        "customerType": "walk_in",
        "tableNumber": "",
        "lockerNumber": locker_count,
        "batteryId": f"TEST-SHRINK-{uuid.uuid4().hex[:8]}",
        "batteryType": "e-bike",
        "status": "reserved",
        "feeMode": "flat",
        "flatFee": 1.0,
    }
    created = api_client.post(f"{BASE_URL}/api/hub/sessions", json=create_payload, timeout=8)
    assert created.status_code == 200
    session_id = created.json()["session"]["id"]

    unsafe_target = locker_count - 1
    unsafe = api_client.patch(
        f"{BASE_URL}/api/hub/config", json={"lockerCount": unsafe_target}, timeout=8
    )
    assert unsafe.status_code == 409
    assert "detail" in unsafe.json()

    # release locker
    assert api_client.patch(
        f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "charging"}, timeout=8
    ).status_code == 200
    assert api_client.patch(
        f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "completed"}, timeout=8
    ).status_code == 200
    assert api_client.patch(
        f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "collected"}, timeout=8
    ).status_code == 200

    safe = api_client.patch(
        f"{BASE_URL}/api/hub/config", json={"lockerCount": unsafe_target}, timeout=8
    )
    assert safe.status_code == 200
    assert safe.json()["config"]["lockerCount"] == unsafe_target


def test_hub_session_creation_does_not_auto_create_table_order(api_client):
    """Creating hub sessions must not auto-create /api/table-orders entries."""
    unique_table = f"T{uuid.uuid4().hex[:3].upper()}"

    before = api_client.get(f"{BASE_URL}/api/table-orders", timeout=8)
    assert before.status_code == 200
    before_orders = before.json().get("orders", {})
    assert unique_table not in before_orders

    locker = pick_free_locker(api_client)

    create_table_session = {
        "customerType": "table",
        "tableNumber": unique_table,
        "lockerNumber": locker,
        "batteryId": f"TEST-TABLE-{uuid.uuid4().hex[:8]}",
        "batteryType": "e-bike",
        "status": "reserved",
        "feeMode": "flat",
        "flatFee": 3.0,
    }

    created = api_client.post(f"{BASE_URL}/api/hub/sessions", json=create_table_session, timeout=8)
    assert created.status_code == 200
    session_id = created.json()["session"]["id"]

    after = api_client.get(f"{BASE_URL}/api/table-orders", timeout=8)
    assert after.status_code == 200
    after_orders = after.json().get("orders", {})
    assert unique_table not in after_orders

    # cleanup lifecycle
    assert api_client.patch(
        f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "charging"}, timeout=8
    ).status_code == 200
    assert api_client.patch(
        f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "completed"}, timeout=8
    ).status_code == 200
    assert api_client.patch(
        f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "collected"}, timeout=8
    ).status_code == 200
