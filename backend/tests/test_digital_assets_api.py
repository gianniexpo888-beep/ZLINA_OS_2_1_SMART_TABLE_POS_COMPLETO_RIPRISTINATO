"""Digital Assets API regression tests for CEO360 LAB registry/twin flows."""

import os
from pathlib import Path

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


BASE_URL = (
    os.environ.get("REACT_APP_BACKEND_URL")
    or os.environ.get("ZLINA_BASE_URL")
    or _read_frontend_env_backend_url()
    or ""
).rstrip("/")

if not BASE_URL:
    pytest.skip("REACT_APP_BACKEND_URL/ZLINA_BASE_URL required", allow_module_level=True)


@pytest.fixture(scope="module")
def api_client():
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


def _assert_no_mongo_objectid(payload):
    stack = [payload]
    while stack:
        current = stack.pop()
        if isinstance(current, dict):
            for key, value in current.items():
                assert key != "_id"
                stack.append(value)
        elif isinstance(current, list):
            stack.extend(current)
        elif isinstance(current, str):
            assert "ObjectId(" not in current


# Digital Assets registry endpoint contract
def test_get_digital_assets_registry_exact_single_lab001(api_client):
    response = api_client.get(f"{BASE_URL}/api/digital-assets", timeout=10)
    assert response.status_code == 200

    data = response.json()
    assert data["ok"] is True
    assert isinstance(data.get("assets"), list)
    assert len(data["assets"]) == 1

    asset = data["assets"][0]
    assert asset["code"] == "LAB-001"
    assert asset["name"] == "Banco lavoro principale refrigerato"
    _assert_no_mongo_objectid(data)


# LAB-001 digital twin detail contract
def test_get_digital_asset_lab001_official_metadata_and_live(api_client):
    response = api_client.get(f"{BASE_URL}/api/digital-assets/LAB-001", timeout=12)
    assert response.status_code == 200

    data = response.json()
    assert data["ok"] is True

    asset = data["asset"]
    live = data["live"]

    assert asset["code"] == "LAB-001"
    assert asset["capacity"]["totalKg"] == 51
    assert asset["capacity"]["documentedPortions"] == 271
    assert asset["capacity"]["display"] == "51 kg nominali · 271 porzioni documentate"
    assert asset["operatingTemperature"]["display"] == "+2°C / +4°C"
    assert asset["operatingTemperature"]["minC"] == 2
    assert asset["operatingTemperature"]["maxC"] == 4
    assert isinstance(asset.get("technicalSpecifications"), list)
    assert len(asset["technicalSpecifications"]) >= 1
    assert isinstance(asset.get("maintenance"), dict)

    assert "currentStatus" in live
    assert "temperature" in live
    assert "stockLevel" in live
    assert "availableCapacity" in live
    assert "alarms" in live
    assert "maintenance" in live
    assert "lastUpdate" in live
    assert isinstance(live.get("connectedModules"), list)
    assert len(live["connectedModules"]) == 6

    module_names = {item.get("name") for item in live["connectedModules"]}
    assert module_names == {
        "POS",
        "Warehouse",
        "Product Identity",
        "Kitchen",
        "Delivery",
        "CEO360 Data Bus",
    }
    assert live["temperature"]["sourceLabel"] == "Simulated / No live telemetry"
    _assert_no_mongo_objectid(data)


# Maintenance update persistence for LAB-001
def test_put_maintenance_persists_then_restore_default(api_client):
    before_response = api_client.get(f"{BASE_URL}/api/digital-assets/LAB-001", timeout=10)
    assert before_response.status_code == 200
    before = before_response.json()["asset"]["maintenance"]

    payload = {
        "status": "In manutenzione",
        "notes": "TEST_AUTOMATION maintenance note",
        "lastServiceDate": "2026-02-01",
        "nextServiceDate": "2026-03-01",
        "responsiblePerson": "QA Automation",
    }

    try:
        update_response = api_client.put(
            f"{BASE_URL}/api/digital-assets/LAB-001/maintenance",
            json=payload,
            timeout=12,
        )
        assert update_response.status_code == 200
        updated = update_response.json()["asset"]["maintenance"]
        for key, expected_value in payload.items():
            assert updated[key] == expected_value
        assert isinstance(updated.get("updatedAt"), str) and updated["updatedAt"]

        verify_response = api_client.get(f"{BASE_URL}/api/digital-assets/LAB-001", timeout=10)
        assert verify_response.status_code == 200
        persisted = verify_response.json()["asset"]["maintenance"]
        for key, expected_value in payload.items():
            assert persisted[key] == expected_value
    finally:
        restore_payload = {
            "status": before.get("status", "Non pianificata"),
            "notes": before.get("notes", ""),
            "lastServiceDate": before.get("lastServiceDate", ""),
            "nextServiceDate": before.get("nextServiceDate", ""),
            "responsiblePerson": before.get("responsiblePerson", ""),
        }
        restore_response = api_client.put(
            f"{BASE_URL}/api/digital-assets/LAB-001/maintenance",
            json=restore_payload,
            timeout=12,
        )
        assert restore_response.status_code == 200

        restored_check = api_client.get(f"{BASE_URL}/api/digital-assets/LAB-001", timeout=10)
        assert restored_check.status_code == 200
        restored = restored_check.json()["asset"]["maintenance"]
        for key, expected_value in restore_payload.items():
            assert restored[key] == expected_value


# Unknown digital asset handling
def test_unknown_digital_asset_returns_404(api_client):
    response = api_client.get(f"{BASE_URL}/api/digital-assets/LAB-999", timeout=8)
    assert response.status_code == 404
    data = response.json()
    assert "detail" in data
    assert data["detail"] == "Digital asset not found"
