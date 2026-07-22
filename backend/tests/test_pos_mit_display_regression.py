"""POS MIT display regression checks for API/raw catalog integrity and display formatter wiring."""

import json
import os
import re
from pathlib import Path

import pytest
import requests


POS_HTML_PATH = Path("/app/zlina_ready_centrale_pos.html")


def _frontend_env_backend_url() -> str:
    env_file = Path("/app/frontend/.env")
    if not env_file.exists():
        return ""
    for line in env_file.read_text(encoding="utf-8").splitlines():
        if line.startswith("REACT_APP_BACKEND_URL="):
            return line.split("=", 1)[1].strip()
    return ""


BASE_URL = (os.environ.get("REACT_APP_BACKEND_URL") or _frontend_env_backend_url()).rstrip("/")


def _extract_const(src: str, const_name: str):
    marker = f"const {const_name}="
    start = src.find(marker)
    assert start >= 0, f"Missing const {const_name}"
    i = start + len(marker)
    while i < len(src) and src[i].isspace():
        i += 1
    assert i < len(src), f"Malformed const {const_name}"
    opener = src[i]
    assert opener in "[{", f"Unexpected opener for {const_name}: {opener}"
    closer = "]" if opener == "[" else "}"
    depth = 0
    in_string = False
    escaped = False
    end = -1
    for j in range(i, len(src)):
        ch = src[j]
        if in_string:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                in_string = False
            continue
        if ch == '"':
            in_string = True
            continue
        if ch == opener:
            depth += 1
        elif ch == closer:
            depth -= 1
            if depth == 0:
                end = j + 1
                break
    assert end > i, f"Unable to parse const {const_name}"
    return json.loads(src[i:end])


@pytest.fixture(scope="module")
def pos_source() -> str:
    assert POS_HTML_PATH.exists(), "POS html file missing"
    return POS_HTML_PATH.read_text(encoding="utf-8")


@pytest.fixture(scope="module")
def api_client():
    if not BASE_URL:
        pytest.skip("REACT_APP_BACKEND_URL is required")
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


# Backend API smoke relevant to this scope
def test_ping_endpoint_ok(api_client):
    response = api_client.get(f"{BASE_URL}/api/ping", timeout=10)
    assert response.status_code == 200
    payload = response.json()
    assert payload.get("ok") is True
    assert payload.get("server") == "zlina_core"


def test_catalog_keeps_raw_mit_product_name(api_client):
    response = api_client.get(f"{BASE_URL}/api/catalog", timeout=15)
    assert response.status_code == 200
    payload = response.json()
    products = payload.get("products") or []
    names = [str(item.get("name") or "") for item in products]
    # API catalog is intentionally independent of POS raw layout labels.
    assert "Jäger Schnitzel" in names
    assert "Jäger Schnitzel Pommes" not in names


# POS raw data integrity checks (no product-data mutation)
def test_prices_count_and_zero_regression(pos_source):
    prices = _extract_const(pos_source, "PRICES")
    flat_prices = [float(value) for cat_map in prices.values() for value in cat_map.values()]
    assert len(flat_prices) == 117
    assert all(value > 0 for value in flat_prices)


def test_speisen_raw_layout_still_contains_11_mit_names(pos_source):
    layouts = _extract_const(pos_source, "LAYOUTS")
    speisen_names = [row[0] for row in layouts.get("SPEISEN", [])]
    mit_names = [name for name in speisen_names if re.search(r"\bmit\b", name, re.I)]
    assert len(speisen_names) == 11
    assert len(mit_names) == 11
    assert "Jäger Schnitzel mit Pommes" in speisen_names


def test_display_formatter_definition_and_word_boundary_rule(pos_source):
    assert "function marinaDisplayProductName(value)" in pos_source
    assert r"replace(/\bmit\b/gi,' ')" in pos_source
    assert r"replace(/\s+/g,' ')" in pos_source


def test_standalone_rule_does_not_change_substrings():
    pattern = re.compile(r"\bmit\b", re.I)
    value = "Pommes Mittel 200 g"
    transformed = re.sub(pattern, " ", value)
    transformed = re.sub(r"\s+", " ", transformed).strip()
    assert transformed == "Pommes Mittel 200 g"
