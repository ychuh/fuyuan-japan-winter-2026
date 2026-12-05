#!/usr/bin/env python3
"""
Fetch a public Google Maps Saved List via Google's entitylist endpoint
and emit a deterministic, clean JSON file for the Japan Winter Trip 2026 PWA.

Usage:
  python scripts/sync_gmaps_list.py
  python scripts/sync_gmaps_list.py --list-id ZUUgQ5KNEnp5emVGWnfCRw --output data/gmaps-list.json
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

DEFAULT_LIST_ID = "ZUUgQ5KNEnp5emVGWnfCRw"
DEFAULT_OUTPUT = Path(__file__).resolve().parent.parent / "data" / "gmaps-list.json"

ENDPOINT_TEMPLATE = (
    "https://www.google.com/maps/preview/entitylist/getlist"
    "?authuser=0&hl=zh-TW&gl=tw&pb=!1m1!1s{list_id}!2e2!3e2!4i500!16b1"
)

FOOD_HINTS = (
    "🍴", "☕", "🍜", "🍣", "🍰", "餐廳", "海鮮", "市場", "朝市",
    "咖啡", "點心", "烏龍麵", "餺飥", "牛舌", "燒肉", "鰻魚", "早餐", "午餐", "晚餐",
)
STAY_HINTS = ("🏨", "🛏", "住宿", "飯店", "旅館", "酒店", "住一晚")


def to_uint64(signed_str: str) -> int:
    return int(signed_str) & 0xFFFFFFFFFFFFFFFF


def epoch_to_iso(ts_pair: Any) -> str | None:
    if not isinstance(ts_pair, list) or not ts_pair:
        return None
    sec = ts_pair[0]
    if not isinstance(sec, (int, float)):
        return None
    return dt.datetime.fromtimestamp(int(sec), tz=dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def parse_dates_from_note(note: str) -> list[str]:
    """Extract trip dates like 12/7, 12/8–9, 12/14-15, 12/9 或 12/10 into sorted unique ['12/8', '12/9']."""
    if not note:
        return []
    found: list[str] = []
    # Match month/day optionally followed by range –end or -end (with optional month/)
    pattern = re.compile(r"(\d{1,2})/(\d{1,2})(?:\s*[–\-~〜]\s*(?:(\d{1,2})/)?(\d{1,2}))?")
    for m in pattern.finditer(note):
        m1, d1 = int(m.group(1)), int(m.group(2))
        if m.group(4):
            m2 = int(m.group(3)) if m.group(3) else m1
            d2 = int(m.group(4))
            if m1 == m2 and d1 <= d2 <= d1 + 10:
                for d in range(d1, d2 + 1):
                    label = f"{m1}/{d}"
                    if label not in found:
                        found.append(label)
            else:
                for label in (f"{m1}/{d1}", f"{m2}/{d2}"):
                    if label not in found:
                        found.append(label)
        else:
            label = f"{m1}/{d1}"
            if label not in found:
                found.append(label)
    return found


def parse_category_from_note(note: str, name: str = "") -> str:
    combined = f"{note} {name}"
    if any(h in combined for h in FOOD_HINTS):
        return "food"
    if any(h in combined for h in STAY_HINTS):
        return "stay"
    return "sight"


def strip_xssi(raw_text: str) -> str:
    idx = raw_text.find("[")
    if idx == -1:
        raise ValueError("Unexpected Google Maps response: no JSON array found")
    return raw_text[idx:]


def parse_entitylist_payload(raw_text: str, fallback_list_id: str) -> dict[str, Any]:
    data = json.loads(strip_xssi(raw_text))
    if not isinstance(data, list) or not data or not isinstance(data[0], list):
        raise ValueError("Unexpected Google Maps entitylist structure")

    root = data[0]
    list_id = (
        root[0][0]
        if len(root) > 0 and isinstance(root[0], list) and root[0]
        else fallback_list_id
    )
    canonical_url = (
        root[2][2]
        if len(root) > 2 and isinstance(root[2], list) and len(root[2]) > 2 and root[2][2]
        else f"https://www.google.com/maps/placelists/list/{list_id}"
    )
    author = (
        root[3][0]
        if len(root) > 3 and isinstance(root[3], list) and root[3]
        else ""
    )
    title = root[4] if len(root) > 4 and isinstance(root[4], str) else ""
    description = root[5] if len(root) > 5 and isinstance(root[5], str) else ""
    created_at = epoch_to_iso(root[10]) if len(root) > 10 else None
    updated_at = epoch_to_iso(root[11]) if len(root) > 11 else None
    raw_items = root[8] if len(root) > 8 and isinstance(root[8], list) else []

    items: list[dict[str, Any]] = []
    for it in raw_items:
        if not isinstance(it, list) or len(it) < 3:
            continue
        geo = it[1] if isinstance(it[1], list) else []
        name = it[2] if isinstance(it[2], str) else ""
        note = it[3] if len(it) > 3 and isinstance(it[3], str) else ""
        address = geo[4] if len(geo) > 4 and isinstance(geo[4], str) else ""

        coords = geo[5] if len(geo) > 5 and isinstance(geo[5], list) else []
        lat = coords[2] if len(coords) > 2 and isinstance(coords[2], (int, float)) else None
        lng = coords[3] if len(coords) > 3 and isinstance(coords[3], (int, float)) else None
        if lat is None or lng is None:
            continue

        ftid = None
        cid = None
        ftid_pair = geo[6] if len(geo) > 6 and isinstance(geo[6], list) and len(geo[6]) >= 2 else None
        if ftid_pair and ftid_pair[0] is not None and ftid_pair[1] is not None:
            u1 = to_uint64(str(ftid_pair[0]))
            u2 = to_uint64(str(ftid_pair[1]))
            ftid = f"0x{u1:x}:0x{u2:x}"
            cid = str(u2)

        mid = geo[7] if len(geo) > 7 and isinstance(geo[7], str) else None
        item_created = epoch_to_iso(it[9]) if len(it) > 9 else None
        item_updated = epoch_to_iso(it[10]) if len(it) > 10 else None

        place_url = (
            f"https://www.google.com/maps?cid={cid}"
            if cid
            else f"https://www.google.com/maps/search/?api=1&query={lat},{lng}"
        )
        dir_url = f"https://www.google.com/maps/dir/?api=1&destination={lat},{lng}"

        items.append(
            {
                "name": name.strip(),
                "note": note.strip(),
                "address": address.strip(),
                "lat": round(float(lat), 7),
                "lng": round(float(lng), 7),
                "cid": cid,
                "ftid": ftid,
                "mid": mid,
                "url": place_url,
                "dirUrl": dir_url,
                "createdAt": item_created,
                "updatedAt": item_updated,
                "parsedDates": parse_dates_from_note(note),
                "parsedCategory": parse_category_from_note(note, name),
                "isBackup": "備選" in note,
            }
        )

    return {
        "schemaVersion": 1,
        "listMeta": {
            "id": list_id,
            "title": title,
            "description": description,
            "author": author,
            "count": len(items),
            "createdAt": created_at,
            "updatedAt": updated_at,
            "url": canonical_url,
        },
        "items": items,
    }


def fetch_raw_list(list_id: str, timeout: int = 20) -> str:
    url = ENDPOINT_TEMPLATE.format(list_id=list_id)
    req = urllib.request.Request(
        url,
        headers={
            "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8",
            "User-Agent": "JapanWinterTrip2026-Sync/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        if resp.status != 200:
            raise RuntimeError(f"HTTP {resp.status} fetching Google Maps list")
        return resp.read().decode("utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync Google Maps Saved List to JSON")
    parser.add_argument(
        "--list-id",
        default=os.environ.get("GMAPS_LIST_ID", DEFAULT_LIST_ID),
        help="Google Maps saved list ID",
    )
    parser.add_argument(
        "--output",
        default=str(DEFAULT_OUTPUT),
        help="Output JSON path (default: data/gmaps-list.json)",
    )
    args = parser.parse_args()

    try:
        raw = fetch_raw_list(args.list_id)
        parsed = parse_entitylist_payload(raw, args.list_id)
    except (urllib.error.URLError, ValueError, RuntimeError) as exc:
        print(f"[sync_gmaps_list] ERROR: {exc}", file=sys.stderr)
        return 1

    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    serialized = json.dumps(parsed, ensure_ascii=False, indent=2) + "\n"
    out_path.write_text(serialized, encoding="utf-8", newline="\n")

    meta = parsed["listMeta"]
    print(
        f"[sync_gmaps_list] Synced {meta['count']} places from '{meta['title']}' "
        f"(updatedAt={meta['updatedAt']}) -> {out_path}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
