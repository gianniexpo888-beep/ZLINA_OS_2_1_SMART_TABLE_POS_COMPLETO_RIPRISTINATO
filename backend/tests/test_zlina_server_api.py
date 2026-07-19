"""Core API regression tests for ZLINA shared server endpoints and order flow."""

import os
import time
import uuid

import pytest
import requests


BASE_URL = os.environ.get("ZLINA_BASE_URL") or "http://127.0.0.1:8080"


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
    assert data["ok"] is False
    assert "error" in data
