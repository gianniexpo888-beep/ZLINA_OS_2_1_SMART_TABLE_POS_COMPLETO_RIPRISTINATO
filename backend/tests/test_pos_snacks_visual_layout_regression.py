"""POS Snack presentation-only fixed 3x6 layout regression checks."""

import json
from pathlib import Path

import pytest


POS_HTML_PATH = Path("/app/zlina_ready_centrale_pos.html")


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


def test_snacks_visual_grid_is_exact_3_by_6(pos_source):
    visual = _extract_const(pos_source, "SNACKS_VISUAL_LAYOUT")
    assert [row[0] for row in visual] == [
        "Pommes Klein 100 g",
        "Pommes Mittel 200 g",
        "Pommes Groß 300 g",
        "Kringel Klein 200 g",
        "Kringel Groß 300 g",
        "Nuggets + Pommes",
        "Nuggets 4",
        "Nuggets 6",
        "Nuggets 8",
        "Chicken Sticks 2",
        "Chicken Sticks 4",
        "Chicken Box XXL",
        "Chicken Wings 6",
        "Chicken Wings 12",
        "Chicken Wings 18",
        "Chicken Tender 2",
        "Chicken Tender 4",
        "Chicken Tender 8",
    ]


def test_omitted_buttons_remain_in_raw_layout_and_prices(pos_source):
    prices = _extract_const(pos_source, "PRICES")
    omitted = [
        "Fisch Frikadelle",
        "Chicken Sticks 6",
        "Frikadelle + Pommes",
        "Fisch Frikadelle + Pommes",
    ]
    for name in omitted:
        assert f'["{name}","red"]' in pos_source
        assert name in prices["SNACKS"]
    visual_names = [row[0] for row in _extract_const(pos_source, "SNACKS_VISUAL_LAYOUT")]
    assert not set(omitted).intersection(visual_names)


def test_visual_layout_preserves_raw_names_prices_and_images(pos_source):
    visual = _extract_const(pos_source, "SNACKS_VISUAL_LAYOUT")
    prices = _extract_const(pos_source, "PRICES")
    images = _extract_const(pos_source, "ZLINA_PROD_IMAGES")
    for name, _color in visual:
        assert name in prices["SNACKS"]
        assert f"SNACKS|{name}" in images


def test_snacks_renderer_is_presentation_only(pos_source):
    assert "current==='SNACKS'?SNACKS_VISUAL_LAYOUT" in pos_source
    assert "const slotCount=18;" in pos_source
    assert "repeat(3,minmax(0,1fr))" in pos_source
    assert "pos-snacks-slot-" in pos_source
    assert "marinaAllSearchableProducts" in pos_source
    assert "Object.keys(LAYOUTS||{})" in pos_source