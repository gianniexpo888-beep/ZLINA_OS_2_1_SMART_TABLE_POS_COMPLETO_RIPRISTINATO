import json
import re
import subprocess
from pathlib import Path


ROOT = Path("/app")
TARGET = ROOT / "zlina_ready_centrale_pos.html"


def read_rev(rev: str) -> str:
    if rev == "HEAD":
        return TARGET.read_text(encoding="utf-8")
    out = subprocess.check_output(
        ["git", "-C", str(ROOT), "show", f"{rev}:zlina_ready_centrale_pos.html"],
        text=True,
        encoding="utf-8",
    )
    return out


def extract_const(src: str, name: str):
    m = re.search(rf"const\s+{name}\s*=\s*(\{{.*?\}}|\[.*?\]);", src, re.S)
    if not m:
        raise RuntimeError(f"Unable to find const {name}")
    return json.loads(m.group(1))


def flatten_prices(prices_obj):
    rows = []
    for cat, items in prices_obj.items():
        for name, val in items.items():
            rows.append((cat, name, float(val)))
    return rows


def main():
    k = None
    prev_src = read_rev("HEAD~1")
    curr_src = read_rev("HEAD")

    prev_prices = extract_const(prev_src, "PRICES")
    curr_prices = extract_const(curr_src, "PRICES")
    prev_layouts = extract_const(prev_src, "LAYOUTS")
    curr_layouts = extract_const(curr_src, "LAYOUTS")
    prev_cats = extract_const(prev_src, "CATS")
    curr_cats = extract_const(curr_src, "CATS")

    prev_rows = {(c, n): v for c, n, v in flatten_prices(prev_prices)}
    curr_rows = {(c, n): v for c, n, v in flatten_prices(curr_prices)}

    all_keys = sorted(set(prev_rows.keys()) | set(curr_rows.keys()))
    changed = []
    changed_from_zero = []
    changed_existing_nonzero = []
    missing_now = []
    zero_now = []

    for key in all_keys:
        pv = prev_rows.get(key)
        cv = curr_rows.get(key)
        if cv is None:
            missing_now.append((key, pv))
            continue
        if cv <= 0:
            zero_now.append((key, cv))

        if pv is None:
            changed.append((key, pv, cv, "new_entry"))
            continue

        if abs(pv - cv) > 1e-9:
            changed.append((key, pv, cv, "changed"))
            if pv == 0 and cv > 0:
                changed_from_zero.append((key, pv, cv))
            if pv > 0:
                changed_existing_nonzero.append((key, pv, cv))

    expected_reasonable_ranges = {
        "GETRAENKE": (2.0, 8.0),
        "KUCHEN": (2.0, 8.0),
        "ALKOHOL": (3.0, 15.0),
        "SPEISEN": (5.0, 20.0),
        "SNACKS": (2.0, 15.0),
        "BACKKARTOFFEL": (6.0, 20.0),
        "FISCHBROETCHEN": (4.0, 12.0),
        "BURGER": (4.0, 15.0),
        "COMBO": (7.0, 25.0),
        "BACKWAREN": (2.0, 8.0),
        "EIS": (2.0, 10.0),
    }

    unrealistic = []
    for (cat, name), _, cv in changed_from_zero:
        lo, hi = expected_reasonable_ranges.get(cat, (0.01, 1000))
        if not (lo <= cv <= hi):
            unrealistic.append((cat, name, cv, lo, hi))

    report = {
        "total_prices_prev": len(prev_rows),
        "total_prices_curr": len(curr_rows),
        "changed_count": len(changed),
        "changed_from_zero_count": len(changed_from_zero),
        "changed_existing_nonzero_count": len(changed_existing_nonzero),
        "missing_now_count": len(missing_now),
        "zero_now_count": len(zero_now),
        "layouts_equal": prev_layouts == curr_layouts,
        "cats_equal": prev_cats == curr_cats,
        "changed_from_zero": [
            {"category": k[0], "name": k[1], "prev": pv, "curr": cv}
            for k, pv, cv in changed_from_zero
        ],
        "changed_existing_nonzero": [
            {"category": k[0], "name": k[1], "prev": pv, "curr": cv}
            for k, pv, cv in changed_existing_nonzero
        ],
        "unrealistic_changed_from_zero": [
            {
                "category": cat,
                "name": name,
                "price": cv,
                "expected_min": lo,
                "expected_max": hi,
            }
            for cat, name, cv, lo, hi in unrealistic
        ],
    }

    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
