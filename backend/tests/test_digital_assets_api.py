"""Digital Assets API regression tests for complete LAB registry/twin coverage."""

import os
import hashlib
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


BASE_URL = (os.environ.get("REACT_APP_BACKEND_URL") or _read_frontend_env_backend_url() or "").rstrip("/")

if not BASE_URL:
    pytest.skip("REACT_APP_BACKEND_URL required", allow_module_level=True)


EXPECTED_CODES = [
    "LAB-001",
    "LAB-003",
    "LAB-004",
    "LAB-005",
    "LAB-006",
    "LAB-007",
    "LAB-008",
    "LAB-009",
    "LAB-010",
    "LAB-011",
    "LAB-012",
    "LAB-013",
    "LAB-014",
]

EXPECTED_BOARD_COUNTS = {
    "LAB-001": 1,
    "LAB-003": 11,
    "LAB-004": 1,
    "LAB-005": 1,
    "LAB-006": 1,
    "LAB-007": 1,
    "LAB-008": 1,
    "LAB-009": 2,
    "LAB-010": 1,
    "LAB-011": 1,
    "LAB-012": 3,
    "LAB-013": 2,
    "LAB-014": 1,
}

EXPECTED_MODULES = {
    "POS",
    "Warehouse",
    "Product Identity",
    "Kitchen",
    "Delivery",
    "CEO360 Data Bus",
}


@pytest.fixture(scope="module")
def api_client():
    """Shared HTTP client for public Digital Assets APIs."""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


@pytest.fixture(scope="module")
def registry_assets(api_client):
    """Registry snapshot used by detail/board tests."""
    response = api_client.get(f"{BASE_URL}/api/digital-assets", timeout=15)
    assert response.status_code == 200
    payload = response.json()
    assert payload.get("ok") is True
    return payload["assets"]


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


def _board_paths(asset):
    board_images = asset.get("boardImages")
    if isinstance(board_images, list) and board_images:
        return board_images
    return [asset["boardImage"]]


# Registry contract: exact asset set, LAB-001 invariants and board count map.
def test_registry_exact_assets_and_board_counts(registry_assets):
    assert len(registry_assets) == 13
    by_code = {asset["code"]: asset for asset in registry_assets}
    assert sorted(by_code.keys()) == sorted(EXPECTED_CODES)
    assert "LAB-002" not in by_code

    lab001 = by_code["LAB-001"]
    assert lab001["name"] == "Banco lavoro principale refrigerato"
    assert lab001["capacity"]["display"] == "51 kg nominali · 271 porzioni documentate"
    assert lab001["boardImage"] == "assets/lab/LAB001_banco_lavoro_refrigerato.jpg"

    board_counts = {code: len(_board_paths(asset)) for code, asset in by_code.items()}
    assert board_counts == EXPECTED_BOARD_COUNTS
    assert sum(board_counts.values()) == 27
    _assert_no_mongo_objectid(registry_assets)


# Image availability contract: all technical board paths are valid images over public URL.
def test_all_board_paths_return_valid_image_content(api_client, registry_assets):
    for asset in registry_assets:
        for path in _board_paths(asset):
            image_url = f"{BASE_URL}/{path.lstrip('/')}"
            response = api_client.get(image_url, timeout=15)
            assert response.status_code == 200, f"{asset['code']} -> {path}"
            content_type = (response.headers.get("content-type") or "").lower()
            assert content_type.startswith("image/"), f"Unexpected content-type for {path}: {content_type}"
            assert len(response.content) > 500, f"Image looks too small/corrupt: {path}"


# Board preservation contract: served board bytes match the exact local original file.
def test_board_images_preserve_original_file_content(api_client, registry_assets):
    for asset in registry_assets:
        for path in _board_paths(asset):
            local_path = Path("/app") / path
            assert local_path.exists(), f"Missing local board file: {local_path}"

            local_bytes = local_path.read_bytes()
            local_hash = hashlib.sha256(local_bytes).hexdigest()

            image_url = f"{BASE_URL}/{path.lstrip('/')}"
            response = api_client.get(image_url, timeout=15)
            assert response.status_code == 200, f"{asset['code']} -> {path}"

            remote_hash = hashlib.sha256(response.content).hexdigest()
            assert remote_hash == local_hash, f"Byte mismatch for board path: {path}"


# Detail contract: every LAB detail includes required metadata/live fields and exactly six modules.
def test_every_asset_detail_contract_and_live_shape(api_client):
    for code in EXPECTED_CODES:
        response = api_client.get(f"{BASE_URL}/api/digital-assets/{code}", timeout=15)
        assert response.status_code == 200
        data = response.json()
        assert data["ok"] is True

        asset = data["asset"]
        live = data["live"]

        assert asset["code"] == code
        assert isinstance(asset.get("name"), str) and asset["name"].strip()
        assert isinstance(asset.get("category"), str) and asset["category"].strip()
        assert isinstance(asset.get("description"), str) and asset["description"].strip()
        assert isinstance(asset.get("status"), str) and asset["status"].strip()
        assert isinstance(asset.get("capacity"), dict)
        assert isinstance(asset.get("operatingTemperature"), dict)
        assert isinstance(asset.get("technicalSpecifications"), list)
        assert isinstance(asset.get("maintenance"), dict)
        assert isinstance(asset.get("connectedModules"), list) and len(asset["connectedModules"]) == 6

        assert isinstance(live.get("currentStatus"), dict)
        assert isinstance(live.get("temperature"), dict)
        assert isinstance(live.get("stockLevel"), dict)
        assert isinstance(live.get("availableCapacity"), dict)
        assert isinstance(live.get("alarms"), list)
        assert isinstance(live.get("maintenance"), dict)
        assert isinstance(live.get("lastUpdate"), str) and live["lastUpdate"]
        assert isinstance(live.get("connectedModules"), list)
        assert len(live["connectedModules"]) == 6
        assert {module.get("name") for module in live["connectedModules"]} == EXPECTED_MODULES

        _assert_no_mongo_objectid(data)


# Telemetry/fallback contract: exact source label and no malformed +- temperature formatting.
def test_temperature_fallback_labels_and_negative_rendering(api_client):
    for code in EXPECTED_CODES:
        response = api_client.get(f"{BASE_URL}/api/digital-assets/{code}", timeout=15)
        assert response.status_code == 200
        payload = response.json()
        live_temp = payload["live"]["temperature"]

        assert live_temp.get("sourceLabel") == "Simulated / No live telemetry"
        temp_value = str(live_temp.get("value") or "")
        assert "+-" not in temp_value


# Maintenance persistence contract for newly added LAB assets.
@pytest.mark.parametrize("code", ["LAB-003", "LAB-009", "LAB-013", "LAB-014"])
def test_maintenance_put_get_persistence_and_restore(api_client, code):
    before_response = api_client.get(f"{BASE_URL}/api/digital-assets/{code}", timeout=12)
    assert before_response.status_code == 200
    before = before_response.json()["asset"]["maintenance"]

    payload = {
        "status": "In manutenzione",
        "notes": f"TEST_AUTOMATION note for {code}",
        "lastServiceDate": "2026-02-01",
        "nextServiceDate": "2026-03-01",
        "responsiblePerson": "QA Automation",
    }

    try:
        put_response = api_client.put(
            f"{BASE_URL}/api/digital-assets/{code}/maintenance",
            json=payload,
            timeout=15,
        )
        assert put_response.status_code == 200
        updated = put_response.json()["asset"]["maintenance"]
        for key, expected in payload.items():
            assert updated[key] == expected

        verify_response = api_client.get(f"{BASE_URL}/api/digital-assets/{code}", timeout=12)
        assert verify_response.status_code == 200
        persisted = verify_response.json()["asset"]["maintenance"]
        for key, expected in payload.items():
            assert persisted[key] == expected
    finally:
        restore_payload = {
            "status": before.get("status", "Non pianificata"),
            "notes": before.get("notes", ""),
            "lastServiceDate": before.get("lastServiceDate", ""),
            "nextServiceDate": before.get("nextServiceDate", ""),
            "responsiblePerson": before.get("responsiblePerson", ""),
        }
        restore_response = api_client.put(
            f"{BASE_URL}/api/digital-assets/{code}/maintenance",
            json=restore_payload,
            timeout=15,
        )
        assert restore_response.status_code == 200

        check_response = api_client.get(f"{BASE_URL}/api/digital-assets/{code}", timeout=12)
        assert check_response.status_code == 200
        restored = check_response.json()["asset"]["maintenance"]
        for key, expected in restore_payload.items():
            assert restored[key] == expected


# Error handling contract for unknown LAB code.
def test_unknown_digital_asset_returns_404(api_client):
    response = api_client.get(f"{BASE_URL}/api/digital-assets/LAB-999", timeout=10)
    assert response.status_code == 404
    assert response.json().get("detail") == "Digital asset not found"
