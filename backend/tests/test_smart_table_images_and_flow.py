"""Smart Table image integrity + catalog parity + table-order persistence tests."""

import json
import os
import uuid
from pathlib import Path
from urllib.parse import urljoin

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


SMART_TABLE_HTML = Path("/app/smart_table_kiosk.html")


@pytest.fixture(scope="session")
def api_client():
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


@pytest.fixture(scope="session")
def catalog(api_client):
    # Catalog baseline assertions for Smart Table scope
    response = api_client.get(f"{BASE_URL}/api/catalog", timeout=15)
    assert response.status_code == 200
    payload = response.json()
    products = payload.get("products", [])
    assert isinstance(products, list)
    assert len(products) == 65
    categories = {p.get("category") for p in products}
    assert len(categories) == 8
    return products


def _extract_js_object(html_text: str, var_name: str) -> dict:
    needle = f"window.{var_name}="
    start = html_text.find(needle)
    assert start != -1, f"{var_name} object not found in smart_table_kiosk.html"

    obj_start = html_text.find("{", start)
    assert obj_start != -1, f"{var_name} object start brace not found"

    depth = 0
    in_string = False
    escape = False
    obj_end = -1

    for i in range(obj_start, len(html_text)):
        ch = html_text[i]
        if in_string:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == '"':
                in_string = False
            continue

        if ch == '"':
            in_string = True
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                obj_end = i
                break

    assert obj_end != -1, f"{var_name} object end brace not found"
    return json.loads(html_text[obj_start : obj_end + 1])


@pytest.fixture(scope="session")
def smart_image_maps():
    # Parse inline Smart Table image maps from the only changed static file
    html = SMART_TABLE_HTML.read_text(encoding="utf-8")
    product_map = _extract_js_object(html, "ZLINA_SMART_PRODUCT_IMAGES")
    category_map = _extract_js_object(html, "ZLINA_SMART_CATEGORY_IMAGES")
    assert isinstance(product_map, dict)
    assert isinstance(category_map, dict)
    return product_map, category_map


def test_catalog_has_exactly_65_products_in_8_categories(catalog):
    # Catalog contract for this feature
    assert len(catalog) == 65
    assert len({p["category"] for p in catalog}) == 8


def test_every_catalog_sku_has_local_mapping_and_no_external_urls(catalog, smart_image_maps):
    # Every Smart Table SKU must map to a local image path
    sku = None
    path = None
    product_map, _ = smart_image_maps
    catalog_skus = {p["sku"] for p in catalog}
    mapped_skus = set(product_map.keys())
    assert mapped_skus == catalog_skus

    bad_urls = [
        (sku, path)
        for sku, path in product_map.items()
        if str(path).startswith("http://") or str(path).startswith("https://") or str(path).startswith("data:")
    ]
    assert bad_urls == []


def test_all_mapped_paths_exist_locally_and_serve_valid_image_content(api_client, smart_image_maps):
    # Validate every mapped image exists and is publicly reachable as an image
    product_map, category_map = smart_image_maps
    all_paths = set(product_map.values()) | set(category_map.values())

    for rel in sorted(all_paths):
        local_path = Path("/app") / rel
        assert local_path.exists(), f"Missing mapped local file: {rel}"

        public_url = urljoin(f"{BASE_URL}/", rel)
        response = api_client.get(public_url, timeout=15)
        assert response.status_code == 200, f"Image URL not reachable: {public_url}"
        content_type = (response.headers.get("content-type") or "").lower()
        assert "image" in content_type, f"Non-image content-type for {public_url}: {content_type}"
        assert len(response.content) > 100, f"Image body too small/empty for {public_url}"


def test_representative_product_mappings_are_exact(smart_image_maps):
    # Representative mapping spot checks requested by review
    product_map, _ = smart_image_maps
    expected = {
        "DRK-004": "assets/product_photos/pepsi.webp",  # Pepsi
        "DRK-005": "assets/product_photos/pepsi-zero.webp",  # Pepsi Zero
        "DRK-006": "assets/product_photos/7up.webp",  # 7Up
        "DRK-007": "assets/product_photos/mirinda.webp",  # Mirinda
        "CAK-001": "assets/product_photos/kaesekuchen.webp",  # Käsekuchen
        "VIE-001": "assets/product_photos/viennetta-kirsch.webp",
        "VIE-002": "assets/product_photos/viennetta-erdbeer.webp",
        "VIE-003": "assets/product_photos/viennetta-waldfrucht.webp",
        "VIE-004": "assets/product_photos/viennetta-schoko.webp",
        "FIS-001": "assets/product_photos/matjesbroetchen.webp",
        "BUR-001": "assets/product_photos/star-burger.webp",
        "HOT-002": "assets/product_photos/jaeger-schnitzel-mit-pommes.webp",
        "SNK-001": "assets/product_photos/pommes-mittel-200-g.webp",
    }
    for sku, path in expected.items():
        assert product_map.get(sku) == path


def test_order_submission_persists_smart_table_lines_and_table_flow(api_client):
    # Unique table order submission persistence for SMART_TABLE flow
    unique_table = f"TST-{uuid.uuid4().hex[:6].upper()}"
    request_id = f"SMART-{unique_table}-{uuid.uuid4().hex[:8]}"
    payload = {
        "table": unique_table,
        "requestId": request_id,
        "lines": [
            {
                "name": "Pepsi",
                "price": 3.5,
                "qty": 2,
                "sku": "DRK-004",
                "category": "Getränke",
                "station": "bar",
                "source": "SMART_TABLE",
            },
            {
                "name": "Star Burger",
                "price": 8.9,
                "qty": 1,
                "sku": "BUR-001",
                "category": "Burger",
                "station": "kitchen",
                "source": "SMART_TABLE",
            },
        ],
    }

    create = api_client.post(f"{BASE_URL}/api/table-orders", json=payload, timeout=15)
    assert create.status_code == 200
    created = create.json()
    assert created.get("ok") is True
    assert created["order"]["id"] == unique_table
    assert created["order"]["status"] == "occupato"
    assert created["order"]["source"] == "SMART_TABLE"

    fetch = api_client.get(f"{BASE_URL}/api/table-orders", timeout=15)
    assert fetch.status_code == 200
    data = fetch.json()
    assert data.get("ok") is True
    assert unique_table in data.get("orders", {})
    order = data["orders"][unique_table]
    assert order["id"] == unique_table
    names = [line.get("name") for line in order.get("lines", [])]
    assert "Pepsi" in names
    assert "Star Burger" in names
    assert all(line.get("source") == "SMART_TABLE" for line in order.get("lines", []) if line.get("name") in {"Pepsi", "Star Burger"})
