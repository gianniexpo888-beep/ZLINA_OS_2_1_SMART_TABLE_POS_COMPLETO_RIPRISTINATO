"""P0 acceptance tests for shell/auth/inventory/receipt lifecycle and synchronization."""

import os
import uuid
from pathlib import Path

import pytest
import requests
from pymongo import MongoClient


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
    pytest.skip("REACT_APP_BACKEND_URL/ZLINA_BASE_URL required", allow_module_level=True)


def _read_backend_env_value(key: str) -> str:
    env_path = Path("/app/backend/.env")
    if not env_path.exists():
        return ""
    for raw in env_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith(f"{key}="):
            return line.split("=", 1)[1].strip()
    return ""


@pytest.fixture(scope="session")
def api_client():
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


@pytest.fixture(scope="session")
def manager_credentials():
    return {
        "email": "manager@zlina.local",
        "password": "ZlinaAdmin123!",
    }


# Auth & security playbook checks
def test_auth_login_success_and_cookie_policy(api_client, manager_credentials):
    response = api_client.post(
        f"{BASE_URL}/api/auth/manager-login",
        json=manager_credentials,
        timeout=10,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["ok"] is True
    assert isinstance(data.get("accessToken"), str) and data["accessToken"]
    assert data["manager"]["email"] == manager_credentials["email"]
    # Playbook expectation: httpOnly cookie should be set on login.
    assert "set-cookie" in response.headers
    assert "httponly" in response.headers.get("set-cookie", "").lower()


def test_auth_bruteforce_lockout_after_five_failures(api_client):
    bad_email = f"lock-{uuid.uuid4().hex[:8]}@zlina.local"
    payload = {"email": bad_email, "password": "wrong-pass"}
    statuses = []
    for _ in range(6):
        result = api_client.post(f"{BASE_URL}/api/auth/manager-login", json=payload, timeout=8)
        statuses.append(result.status_code)
    assert statuses[:5] == [401, 401, 401, 401, 401]
    assert statuses[5] == 429


def test_auth_cors_credentials_enabled_for_explicit_origin(api_client):
    response = api_client.options(
        f"{BASE_URL}/api/auth/manager-login",
        headers={
            "Origin": BASE_URL,
            "Access-Control-Request-Method": "POST",
        },
        timeout=8,
    )
    assert response.status_code in (200, 204)
    assert response.headers.get("access-control-allow-credentials") == "true"
    allow_origin = response.headers.get("access-control-allow-origin", "")
    assert allow_origin and allow_origin != "*"


def test_manager_bcrypt_hash_prefix_in_db():
    mongo_url = _read_backend_env_value("MONGO_URL") or os.environ.get("MONGO_URL")
    db_name = _read_backend_env_value("DB_NAME") or os.environ.get("DB_NAME")
    if not mongo_url or not db_name:
        pytest.skip("MONGO_URL/DB_NAME not available for Mongo validation")
    db = MongoClient(mongo_url, serverSelectionTimeoutMS=5000)[db_name]
    manager = db.manager_users.find_one({"email": "manager@zlina.local"}, {"_id": 0, "passwordHash": 1})
    assert manager is not None
    password_hash = str(manager.get("passwordHash") or "")
    assert password_hash.startswith("$2b$")


# Inventory + receipts + RG KOPIE + void sync checks
def test_inventory_receipt_copy_void_full_lifecycle(api_client, manager_credentials):
    suffix = uuid.uuid4().hex[:8].upper()
    ing_sku = f"TEST-ING-{suffix}"
    prod_sku = f"TEST-PROD-{suffix}"
    receipt_id = f"RG-TEST-{suffix}"
    kdc_id = f"KDS-TEST-K-{suffix}"
    drk_id = f"KDS-TEST-B-{suffix}"

    # Define ingredient + BOM product in Mongo-backed inventory.
    ing_payload = {
        "name": f"TEST Ingredient {suffix}",
        "category": "TEST",
        "supplier": "TEST_SUPP",
        "qty": 10,
        "min": 1,
        "price": 0,
        "cost": 1.25,
        "bom": [],
    }
    ing_resp = api_client.put(f"{BASE_URL}/api/inventory/products/{ing_sku}", json=ing_payload, timeout=10)
    assert ing_resp.status_code == 200
    assert ing_resp.json()["product"]["qty"] == 10

    prod_payload = {
        "name": f"TEST Recipe Product {suffix}",
        "category": "TEST",
        "supplier": "TEST_SUPP",
        "qty": 5,
        "min": 0,
        "price": 12.5,
        "cost": 3.0,
        "bom": [{"sku": ing_sku, "qty": 2}],
    }
    prod_resp = api_client.put(f"{BASE_URL}/api/inventory/products/{prod_sku}", json=prod_payload, timeout=10)
    assert prod_resp.status_code == 200
    assert prod_resp.json()["product"]["sku"] == prod_sku

    # Create linked KDC/DRK orders that should be void-synced.
    kdc_order = {
        "id": kdc_id,
        "table": "T99",
        "label": "T99 · POS TEST",
        "type": "dine",
        "station": "kitchen",
        "status": "new",
        "source": "pos",
        "phase": 1,
        "lines": [{"name": "Recipe dish", "qty": 1}],
    }
    drk_order = {
        "id": drk_id,
        "table": "T99",
        "label": "T99 · POS TEST",
        "type": "dine",
        "station": "bar",
        "status": "new",
        "source": "pos",
        "phase": 1,
        "lines": [{"name": "Drink", "qty": 1}],
    }
    assert api_client.post(f"{BASE_URL}/api/kds/orders", json=kdc_order, timeout=8).status_code == 200
    assert api_client.post(f"{BASE_URL}/api/kds/orders", json=drk_order, timeout=8).status_code == 200

    # Paid sale should reduce BOM ingredient only for exact mapped item.
    paid_payload = {
        "id": receipt_id,
        "saleRef": f"SALE-{suffix}",
        "table": "T99",
        "paymentMethod": "BAR",
        "kdsOrderIds": [kdc_id, drk_id],
        "lines": [
            {
                "name": f"BOM Product {suffix}",
                "qty": 1,
                "price": 12.5,
                "inventorySku": prod_sku,
            },
            {
                "name": "Unmapped line should not block",
                "qty": 1,
                "price": 2,
                "inventorySku": "NO-MATCH-SKU",
            },
        ],
    }
    paid_resp = api_client.post(f"{BASE_URL}/api/receipts", json=paid_payload, timeout=12)
    assert paid_resp.status_code == 200
    paid_receipt = paid_resp.json()["receipt"]
    assert paid_receipt["status"] == "paid"
    assert paid_receipt["id"] == receipt_id
    assert isinstance(paid_receipt.get("inventoryImpact"), list)
    assert any(row["sku"] == ing_sku and row["qty"] == 2 for row in paid_receipt["inventoryImpact"])

    ing_after_sale = api_client.get(f"{BASE_URL}/api/inventory?search={ing_sku}&limit=20", timeout=10)
    assert ing_after_sale.status_code == 200
    products = ing_after_sale.json()["products"]
    assert len(products) >= 1
    assert float(products[0]["qty"]) == 8

    # RG KOPIE copy recording for both print methods.
    copy_pos = api_client.post(
        f"{BASE_URL}/api/receipts/{receipt_id}/copies",
        json={"method": "pos_overlay"},
        timeout=8,
    )
    assert copy_pos.status_code == 200
    assert copy_pos.json()["receipt"]["copyCount"] == 1

    copy_window = api_client.post(
        f"{BASE_URL}/api/receipts/{receipt_id}/copies",
        json={"method": "window_print"},
        timeout=8,
    )
    assert copy_window.status_code == 200
    assert copy_window.json()["receipt"]["copyCount"] == 2
    assert copy_window.json()["receipt"]["lastCopyMethod"] == "window_print"

    # Receipt history should include the created receipt.
    history = api_client.get(f"{BASE_URL}/api/receipts?limit=300", timeout=10)
    assert history.status_code == 200
    rows = history.json()["receipts"]
    matched = [row for row in rows if row.get("id") == receipt_id]
    assert len(matched) == 1
    assert matched[0]["copyCount"] == 2

    # Manager authorization and Storn flow.
    login = api_client.post(f"{BASE_URL}/api/auth/manager-login", json=manager_credentials, timeout=8)
    assert login.status_code == 200
    token = login.json()["accessToken"]
    void_resp = api_client.post(
        f"{BASE_URL}/api/receipts/{receipt_id}/void",
        json={"reason": "TEST authorized storn"},
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        timeout=12,
    )
    assert void_resp.status_code == 200
    voided = void_resp.json()["receipt"]
    assert voided["status"] == "voided"
    assert voided["voidManagerEmail"] == manager_credentials["email"]
    assert any(row["sku"] == ing_sku and row["qty"] == 2 for row in voided.get("inventoryRestored", []))

    # Exact inventory restoration and movement audit.
    ing_after_void = api_client.get(f"{BASE_URL}/api/inventory?search={ing_sku}&limit=20", timeout=10)
    assert ing_after_void.status_code == 200
    after_products = ing_after_void.json()["products"]
    assert len(after_products) >= 1
    assert float(after_products[0]["qty"]) == 10

    movements = api_client.get(f"{BASE_URL}/api/inventory/movements?sku={ing_sku}&limit=200", timeout=10)
    assert movements.status_code == 200
    move_rows = movements.json()["movements"]
    move_types = [row.get("type") for row in move_rows]
    assert "sale" in move_types
    assert "void_restore" in move_types

    # Linked KDC/DRK orders must be synchronized to voided.
    kitchen_orders = api_client.get(f"{BASE_URL}/api/kds/orders?station=kitchen", timeout=8)
    bar_orders = api_client.get(f"{BASE_URL}/api/kds/orders?station=bar", timeout=8)
    assert kitchen_orders.status_code == 200 and bar_orders.status_code == 200
    kitchen_match = [o for o in kitchen_orders.json()["orders"] if o.get("id") == kdc_id]
    bar_match = [o for o in bar_orders.json()["orders"] if o.get("id") == drk_id]
    assert len(kitchen_match) == 1 and len(bar_match) == 1
    assert kitchen_match[0]["status"] == "voided"
    assert bar_match[0]["status"] == "voided"
