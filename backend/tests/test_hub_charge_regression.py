import os
import time
import uuid

import pytest
import requests
from dotenv import dotenv_values


# Hub Charge core API lifecycle and validation regression
BASE_URL = os.environ.get("REACT_APP_BACKEND_URL")
if not BASE_URL:
    BASE_URL = (dotenv_values("/app/frontend/.env").get("REACT_APP_BACKEND_URL") or "").strip()
if not BASE_URL:
    pytest.skip("REACT_APP_BACKEND_URL is required", allow_module_level=True)
BASE_URL = BASE_URL.rstrip("/")


@pytest.fixture(scope="session")
def api_client():
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


@pytest.fixture()
def state_guard(api_client):
    config_resp = api_client.get(f"{BASE_URL}/api/hub/config", timeout=20)
    assert config_resp.status_code == 200
    original_config = config_resp.json()["config"]
    original_locker_count = int(original_config["lockerCount"])
    created_session_ids = []

    yield {"created_session_ids": created_session_ids, "original_locker_count": original_locker_count}

    # Cleanup created sessions by driving them to collected (if still active)
    for session_id in created_session_ids:
        get_resp = api_client.get(f"{BASE_URL}/api/hub/sessions", params={"limit": 500}, timeout=20)
        if get_resp.status_code != 200:
            continue
        all_rows = get_resp.json().get("sessions", [])
        row = next((item for item in all_rows if item.get("id") == session_id), None)
        if not row:
            continue
        status = row.get("status")
        try:
            if status == "reserved":
                api_client.patch(f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "charging"}, timeout=20)
                api_client.patch(f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "completed"}, timeout=20)
                api_client.patch(f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "collected"}, timeout=20)
            elif status == "charging":
                api_client.patch(f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "completed"}, timeout=20)
                api_client.patch(f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "collected"}, timeout=20)
            elif status == "completed":
                api_client.patch(f"{BASE_URL}/api/hub/sessions/{session_id}", json={"status": "collected"}, timeout=20)
        except requests.RequestException:
            pass

    # Restore locker configuration
    try:
        api_client.patch(
            f"{BASE_URL}/api/hub/config",
            json={"lockerCount": original_locker_count},
            timeout=20,
        )
    except requests.RequestException:
        pass


def _dashboard(client):
    response = client.get(f"{BASE_URL}/api/hub/dashboard", timeout=20)
    assert response.status_code == 200
    payload = response.json()
    assert payload.get("ok") is True
    return payload


def _pick_free_locker(client):
    payload = _dashboard(client)
    locker_count = int(payload["summary"]["lockerCount"])
    occupied = {int(item["lockerNumber"]) for item in payload.get("activeSessions", [])}
    for locker in range(1, locker_count + 1):
        if locker not in occupied:
            return locker
    pytest.skip("No free locker currently available")


def _create_session(client, locker_number, customer_type="table", status="reserved", fee_mode="flat", fee_value=7.5):
    qa_id = f"QA-HUB-{uuid.uuid4().hex[:8]}"
    payload = {
        "customerType": customer_type,
        "tableNumber": "T99" if customer_type == "table" else "",
        "lockerNumber": locker_number,
        "batteryId": qa_id,
        "batteryType": "e-bike",
        "status": status,
        "feeMode": fee_mode,
        "flatFee": fee_value if fee_mode == "flat" else 0,
        "hourlyRate": fee_value if fee_mode == "time" else 0,
        "customerReference": f"QA customer {qa_id}",
    }
    response = client.post(f"{BASE_URL}/api/hub/sessions", json=payload, timeout=20)
    return response, qa_id


def test_dashboard_shape_and_counts(api_client):
    payload = _dashboard(api_client)
    summary = payload.get("summary", {})
    for field in ["lockerCount", "available", "active", "reserved", "charging", "completedTotal", "historyCount", "revenueTotal"]:
        assert field in summary
    assert isinstance(summary["lockerCount"], int)
    assert summary["lockerCount"] >= 1


def test_locker_count_validation_bounds(api_client, state_guard):
    too_low = api_client.patch(f"{BASE_URL}/api/hub/config", json={"lockerCount": 0}, timeout=20)
    assert too_low.status_code == 400
    assert "between 1 and 100" in too_low.json().get("detail", "")

    too_high = api_client.patch(f"{BASE_URL}/api/hub/config", json={"lockerCount": 101}, timeout=20)
    assert too_high.status_code == 400
    assert "between 1 and 100" in too_high.json().get("detail", "")


def test_table_requires_table_number_and_walkin_allowed(api_client, state_guard):
    locker = _pick_free_locker(api_client)
    bad_table_payload = {
        "customerType": "table",
        "tableNumber": "",
        "lockerNumber": locker,
        "batteryId": f"QA-HUB-{uuid.uuid4().hex[:8]}",
        "status": "reserved",
        "feeMode": "free",
    }
    bad_resp = api_client.post(f"{BASE_URL}/api/hub/sessions", json=bad_table_payload, timeout=20)
    assert bad_resp.status_code == 400
    assert "tableNumber is required" in bad_resp.json().get("detail", "")

    walkin_resp, _ = _create_session(api_client, locker, customer_type="walk_in", status="reserved", fee_mode="free", fee_value=0)
    assert walkin_resp.status_code == 200
    body = walkin_resp.json().get("session", {})
    state_guard["created_session_ids"].append(body["id"])
    assert body["customerType"] == "walk_in"
    assert body["tableNumber"] == ""


def test_occupied_locker_rejects_duplicate_active_session(api_client, state_guard):
    locker = _pick_free_locker(api_client)
    create_resp, _ = _create_session(api_client, locker, customer_type="table", status="reserved", fee_mode="free", fee_value=0)
    assert create_resp.status_code == 200
    first = create_resp.json()["session"]
    state_guard["created_session_ids"].append(first["id"])

    dup_resp, _ = _create_session(api_client, locker, customer_type="walk_in", status="reserved", fee_mode="free", fee_value=0)
    assert dup_resp.status_code == 409
    assert "already occupied" in dup_resp.json().get("detail", "")


def test_reserved_to_charging_transition_updates_start(api_client, state_guard):
    locker = _pick_free_locker(api_client)
    create_resp, _ = _create_session(api_client, locker, customer_type="table", status="reserved", fee_mode="flat", fee_value=9)
    assert create_resp.status_code == 200
    session = create_resp.json()["session"]
    state_guard["created_session_ids"].append(session["id"])
    assert session["status"] == "reserved"
    assert session["startTime"] is None

    patch_resp = api_client.patch(
        f"{BASE_URL}/api/hub/sessions/{session['id']}",
        json={"status": "charging"},
        timeout=20,
    )
    assert patch_resp.status_code == 200
    updated = patch_resp.json()["session"]
    assert updated["status"] == "charging"
    assert isinstance(updated.get("startTime"), str) and updated["startTime"]


def test_charging_to_completed_computes_flat_amount(api_client, state_guard):
    locker = _pick_free_locker(api_client)
    create_resp, _ = _create_session(api_client, locker, customer_type="table", status="charging", fee_mode="flat", fee_value=12.5)
    assert create_resp.status_code == 200
    session = create_resp.json()["session"]
    state_guard["created_session_ids"].append(session["id"])

    time.sleep(1)
    complete_resp = api_client.patch(
        f"{BASE_URL}/api/hub/sessions/{session['id']}",
        json={"status": "completed"},
        timeout=20,
    )
    assert complete_resp.status_code == 200
    completed = complete_resp.json()["session"]
    assert completed["status"] == "completed"
    assert completed["amount"] == 12.5
    assert isinstance(completed.get("endTime"), str) and completed["endTime"]


def test_completed_to_collected_moves_to_history_and_frees_locker(api_client, state_guard):
    before = _dashboard(api_client)
    history_before = int(before["summary"]["historyCount"])

    locker = _pick_free_locker(api_client)
    create_resp, _ = _create_session(api_client, locker, customer_type="table", status="charging", fee_mode="flat", fee_value=5)
    assert create_resp.status_code == 200
    session = create_resp.json()["session"]
    state_guard["created_session_ids"].append(session["id"])

    complete_resp = api_client.patch(f"{BASE_URL}/api/hub/sessions/{session['id']}", json={"status": "completed"}, timeout=20)
    assert complete_resp.status_code == 200

    collect_resp = api_client.patch(f"{BASE_URL}/api/hub/sessions/{session['id']}", json={"status": "collected"}, timeout=20)
    assert collect_resp.status_code == 200
    collected = collect_resp.json()["session"]
    assert collected["status"] == "collected"
    assert isinstance(collected.get("collectedAt"), str) and collected["collectedAt"]

    after = _dashboard(api_client)
    active_lockers = {int(item["lockerNumber"]) for item in after.get("activeSessions", [])}
    assert locker not in active_lockers
    assert int(after["summary"]["historyCount"]) >= history_before + 1


def test_invalid_reserved_to_completed_transition_rejected(api_client, state_guard):
    locker = _pick_free_locker(api_client)
    create_resp, _ = _create_session(api_client, locker, customer_type="table", status="reserved", fee_mode="free", fee_value=0)
    assert create_resp.status_code == 200
    session = create_resp.json()["session"]
    state_guard["created_session_ids"].append(session["id"])

    bad_resp = api_client.patch(f"{BASE_URL}/api/hub/sessions/{session['id']}", json={"status": "completed"}, timeout=20)
    assert bad_resp.status_code == 409
    assert "Invalid transition" in bad_resp.json().get("detail", "")
