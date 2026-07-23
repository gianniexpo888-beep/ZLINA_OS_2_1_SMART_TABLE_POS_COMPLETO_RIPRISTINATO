"""POS Speisen fixed-grid, aliases, side-dish workflow, and catalog regression checks."""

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
    opener = src[i]
    closer = "]" if opener == "[" else "}"
    depth = 0
    in_string = False
    escaped = False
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
        elif ch == opener:
            depth += 1
        elif ch == closer:
            depth -= 1
            if depth == 0:
                return json.loads(src[i : j + 1])
    raise AssertionError(f"Unable to parse const {const_name}")


@pytest.fixture(scope="module")
def pos_source() -> str:
    return POS_HTML_PATH.read_text(encoding="utf-8")


@pytest.fixture(scope="module")
def api_client():
    if not BASE_URL:
        pytest.skip("REACT_APP_BACKEND_URL is required")
    return requests.Session()


def test_speisen_visual_grid_is_exact_3_by_6(pos_source):
    visual = _extract_const(pos_source, "SPEISEN_VISUAL_LAYOUT")
    assert len(visual) == 18
    assert [i + 1 for i, row in enumerate(visual) if not row[0]] == [3, 10, 11, 16]

    expected_labels = [
        "Jäger Schnitzel Pommes",
        "Ungarisches Schnitzel Pommes",
        "",
        "2 Hähnchenspieße Pommes",
        "Hähnchenfilet paniert Pommes",
        "Frikadelle Pommes",
        "Schnitzel",
        "Hähnchenfilet paniert",
        "Hähnchenkeule Pommes",
        "",
        "",
        "Matjes Kartoffelsalat",
        "Backfisch Pommes",
        "Backfisch Gemüse",
        "Backfisch Kartoffelsalat",
        "",
        "Fischfrikadelle Pommes",
        "Fischfrikadelle Kartoffelsalat",
    ]
    actual_labels = [row[2] if len(row) > 2 and row[2] else row[0] for row in visual]
    assert actual_labels == expected_labels


def test_visual_aliases_keep_existing_raw_targets(pos_source):
    visual = _extract_const(pos_source, "SPEISEN_VISUAL_LAYOUT")
    assert visual[8][0] == "Hähnchenkeule mit Kartoffeln"
    assert visual[11][0] == "Matjes mit Kartoffeln"
    assert visual[4][0] == "Hähnchenfilet paniert mit Pommes"
    assert visual[7][0] == "Hähnchenfilet paniert mit Pommes"


def test_only_requested_side_dish_buttons_are_flagged(pos_source):
    visual = _extract_const(pos_source, "SPEISEN_VISUAL_LAYOUT")
    flagged = [(i + 1, row[2]) for i, row in enumerate(visual) if len(row) > 3 and row[3] == "SIDE_DISH"]
    assert flagged == [(7, "Schnitzel"), (8, "Hähnchenfilet paniert")]
    assert "const SPEISEN_BEILAGE=[['Gemüse',0],['Kartoffelsalat',0]];" in pos_source
    assert "options&&options.sideDishSelection" in pos_source
    assert "replace(/ü/g,'ue')" in pos_source


def test_new_backfisch_product_price_and_catalog_addition(pos_source):
    additions = _extract_const(pos_source, "ZLINA_CATALOG_ADDITIONS")
    product = next(item for item in additions if item["id"] == "HOT-021")
    assert product["name"] == "Backfisch Kartoffelsalat"
    assert product["price"] == 9.9
    assert 'PRICES.SPEISEN["Backfisch Kartoffelsalat"]=9.9;' in pos_source


def test_api_catalog_exposes_new_product_once(api_client):
    response = api_client.get(f"{BASE_URL}/api/catalog", timeout=20)
    assert response.status_code == 200
    products = response.json().get("products") or []
    matches = [product for product in products if product.get("id") == "HOT-021"]
    assert len(matches) == 1
    assert matches[0]["name"] == "Backfisch Kartoffelsalat"
    assert float(matches[0]["price"]) == 9.9


def test_speisen_test_hooks_and_search_alias_wiring(pos_source):
    assert "pos-speisen-slot-" in pos_source
    assert "pos-speisen-empty-slot-" in pos_source
    assert "pos-side-dish-" in pos_source
    assert "r.searchText" in pos_source
    assert "c.dataset.rawProductName=text" in pos_source
    assert "window.marinaPosCartSnapshot=marinaPosCartSnapshot" in pos_source