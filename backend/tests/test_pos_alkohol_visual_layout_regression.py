"""POS Alkohol visual-layout regression checks (presentation-only aliases, raw-data integrity, route smoke)."""

import json
import os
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


# Backend/API and route smoke relevant to this scope
def test_ping_endpoint_ok(api_client):
    response = api_client.get(f"{BASE_URL}/api/ping", timeout=12)
    assert response.status_code == 200
    payload = response.json()
    assert payload.get("ok") is True


def test_core_pos_module_routes_respond_ok(api_client):
    pages = [
        "/",
        "/zlina_ready_centrale_pos.html",
        "/sala_aurich_os2.html",
        "/kdc_kiosk_ready_home_checked_pos.html",
        "/monitor_drk_ready_home_checked_pos.html",
        "/ceo360_control_center.html",
    ]
    for route in pages:
        response = api_client.get(f"{BASE_URL}{route}", timeout=15)
        assert response.status_code == 200, f"Route failed: {route}"
        assert "<html" in response.text.lower()


def test_catalog_contains_raw_alkohol_products_not_visual_aliases(api_client):
    response = api_client.get(f"{BASE_URL}/api/catalog", timeout=20)
    assert response.status_code == 200
    payload = response.json()
    products = payload.get("products") or []
    names = [str(item.get("name") or "") for item in products]

    # Visual aliases must not leak as independent products in API catalog
    assert "Jever" not in names
    assert "Jever Zitrone AF" not in names
    assert "Jever AF" not in names
    assert "Waizen" not in names
    assert "Waizen AF" not in names


def test_catalog_raw_prices_for_alias_mapped_products(api_client):
    # Source-of-truth for this scope is POS raw price map in the POS module
    src = POS_HTML_PATH.read_text(encoding="utf-8")
    prices = _extract_const(src, "PRICES")
    assert float(prices["ALKOHOL"]["Jever 0,50"]) == 3.5
    assert float(prices["ALKOHOL"]["Büble"]) == 3.5


# POS raw/visual layout integrity checks
def test_alkohol_raw_layout_exact_and_unchanged_shape(pos_source):
    layouts = _extract_const(pos_source, "LAYOUTS")
    raw = layouts.get("ALKOHOL") or []
    raw_names = [row[0] for row in raw]
    assert raw_names == [
        "Jever 0,33",
        "Jever 0,50",
        "Jever Alkoholfrei",
        "Radeberger",
        "Krombacher",
        "Krombacher Radler",
        "Büble",
        "Weizen",
        "Weißwein",
        "Rotwein",
        "Hugo",
        "Aperol Spritz",
        "Prosecco",
    ]
    assert len(raw) == 13


def test_alkohol_visual_layout_has_18_slots_and_exact_blank_positions(pos_source):
    visual = _extract_const(pos_source, "ALKOHOL_VISUAL_LAYOUT")
    assert len(visual) == 18
    blanks_1_based = [i + 1 for i, row in enumerate(visual) if not (row and row[0])]
    assert blanks_1_based == [4, 5, 6, 10, 15]


def test_alkohol_visual_labels_match_requested_positions(pos_source):
    visual = _extract_const(pos_source, "ALKOHOL_VISUAL_LAYOUT")
    expected = {
        1: "Jever",
        2: "Jever Zitrone AF",
        3: "Jever AF",
        7: "Radeberger",
        8: "Krombacher",
        9: "Krombacher Radler",
        11: "Waizen",
        12: "Waizen AF",
        13: "Weißwein",
        14: "Rotwein",
        16: "Hugo",
        17: "Aperol Spritz",
        18: "Prosecco",
    }
    for pos, label in expected.items():
        row = visual[pos - 1]
        shown = row[2] if len(row) > 2 and row[2] else row[0]
        assert shown == label


def test_alkohol_visual_maps_all_13_raw_products_once(pos_source):
    layouts = _extract_const(pos_source, "LAYOUTS")
    visual = _extract_const(pos_source, "ALKOHOL_VISUAL_LAYOUT")

    raw_names = [row[0] for row in layouts.get("ALKOHOL", [])]
    visual_raw_names = [row[0] for row in visual if row and row[0]]

    assert len(visual_raw_names) == 13
    assert sorted(visual_raw_names) == sorted(raw_names)
    assert len(set(visual_raw_names)) == 13


def test_alkohol_alias_mapping_targets_expected_raw_names(pos_source):
    visual = _extract_const(pos_source, "ALKOHOL_VISUAL_LAYOUT")
    alias_to_raw = {}
    for row in visual:
        if row and row[0]:
            alias = row[2] if len(row) > 2 and row[2] else row[0]
            alias_to_raw[alias] = row[0]

    assert alias_to_raw["Jever"] == "Jever 0,33"
    assert alias_to_raw["Jever Zitrone AF"] == "Jever 0,50"
    assert alias_to_raw["Jever AF"] == "Jever Alkoholfrei"
    assert alias_to_raw["Waizen"] == "Weizen"
    assert alias_to_raw["Waizen AF"] == "Büble"


def test_alkohol_prices_and_images_still_keyed_by_raw_names(pos_source):
    prices = _extract_const(pos_source, "PRICES")
    prod_images = _extract_const(pos_source, "ZLINA_PROD_IMAGES")

    alkohol_prices = prices.get("ALKOHOL") or {}
    assert "Jever 0,50" in alkohol_prices
    assert "Büble" in alkohol_prices
    assert "Jever Zitrone AF" not in alkohol_prices
    assert "Waizen AF" not in alkohol_prices

    assert "ALKOHOL|Jever 0,50" in prod_images
    assert "ALKOHOL|Büble" in prod_images
    assert "ALKOHOL|Jever Zitrone AF" not in prod_images
    assert "ALKOHOL|Waizen AF" not in prod_images


def test_alkohol_slot_data_testid_hooks_present(pos_source):
    assert "pos-alkohol-slot-" in pos_source
    assert "pos-alkohol-empty-slot-" in pos_source
