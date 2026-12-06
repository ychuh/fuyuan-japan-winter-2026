#!/usr/bin/env python3
"""
Sync a public Google My Maps map (KML) into data/gmaps-list.json.
Default map: 20261207_Japan_Winter_Trip (mid=1wgTf_b6xifPFz2_o8vpu5dRLdVTpwsU)

Usage:
  python scripts/sync_gmaps_list.py
  python scripts/sync_gmaps_list.py --mid 1wgTf_b6xifPFz2_o8vpu5dRLdVTpwsU
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

DEFAULT_MYMAPS_ID = "1wgTf_b6xifPFz2_o8vpu5dRLdVTpwsU"
ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = ROOT / "data" / "gmaps-list.json"

FOOD_HINTS = (
    "🍴", "☕", "🍜", "🍣", "🍰", "餐廳", "海鮮", "市場", "朝市",
    "咖啡", "點心", "甜點", "烏龍麵", "餺飥", "牛舌", "燒肉", "鰻魚", "早餐", "午餐", "晚餐",
)
STAY_HINTS = ("🏨", "🛏", "住宿", "飯店", "旅館", "酒店", "住一晚")
DATE_RE = re.compile(r"(\d{1,2})/(\d{1,2})(?:\s*[–\-~〜]\s*(?:(\d{1,2})/)?(\d{1,2}))?")
CID_RE = re.compile(r"[?&]cid=(\d+)")
HTML_TAG_RE = re.compile(r"<[^>]+>")


def parse_dates(note: str) -> list[str]:
    if not note:
        return []
    found: list[str] = []
    for m in DATE_RE.finditer(note):
        m1, d1 = int(m.group(1)), int(m.group(2))
        if m.group(4):
            m2 = int(m.group(3)) if m.group(3) else m1
            d2 = int(m.group(4))
            if m1 == m2 and d1 <= d2 <= d1 + 10:
                for d in range(d1, d2 + 1):
                    lbl = f"{m1}/{d}"
                    if lbl not in found:
                        found.append(lbl)
            else:
                for lbl in (f"{m1}/{d1}", f"{m2}/{d2}"):
                    if lbl not in found:
                        found.append(lbl)
        else:
            lbl = f"{m1}/{d1}"
            if lbl not in found:
                found.append(lbl)
    return found


def parse_category(note: str, name: str) -> str:
    combined = f"{note} {name}"
    if any(h in combined for h in FOOD_HINTS):
        return "food"
    if any(h in combined for h in STAY_HINTS):
        return "stay"
    return "sight"


def clean_description(raw_desc: str) -> tuple[str, str, str | None]:
    """Return (clean_note, address, cid) from KML Placemark description."""
    text = (raw_desc or "").replace("<br>", "\n").replace("<br/>", "\n").replace("<br />", "\n")
    text = HTML_TAG_RE.sub("", text).strip()
    cid_match = CID_RE.search(text)
    cid = cid_match.group(1) if cid_match else None

    note_lines: list[str] = []
    address = ""
    for line in text.splitlines():
        s = line.strip()
        if not s:
            continue
        if s.startswith("地址："):
            address = s.replace("地址：", "", 1).strip()
            continue
        if s.startswith("Google Maps：") or s.startswith("https://www.google.com/maps"):
            continue
        note_lines.append(s)

    return ("\n".join(note_lines).strip(), address, cid)


def fetch_mymaps_kml(mid: str) -> str:
    url = f"https://www.google.com/maps/d/kml?mid={mid}&forcekml=1"
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8",
        },
    )
    with urllib.request.urlopen(req, timeout=25) as resp:
        return resp.read().decode("utf-8", errors="replace")


def parse_kml(kml_text: str, mid: str) -> dict:
    root = ET.fromstring(kml_text)
    ns = {"k": "http://www.opengis.net/kml/2.2"}
    doc = root.find("k:Document", ns)
    if doc is None:
        doc = root.find("Document")
        ns = {}

    def find_text(el: ET.Element | None, tag: str) -> str:
        if el is None:
            return ""
        child = el.find(f"k:{tag}", ns) if ns else el.find(tag)
        return (child.text or "").strip() if child is not None else ""

    title = find_text(doc, "name") or "20261207_Japan_Winter_Trip"
    description = find_text(doc, "description")

    items: list[dict] = []
    folders = (doc.findall("k:Folder", ns) if ns else doc.findall("Folder")) if doc is not None else []
    containers = [(find_text(f, "name"), f) for f in folders] if folders else [("", doc)]

    for layer_name, container in containers:
        if container is None:
            continue
        placemarks = container.findall("k:Placemark", ns) if ns else container.findall("Placemark")
        for pm in placemarks:
            name = find_text(pm, "name")
            raw_desc = find_text(pm, "description")
            point = pm.find("k:Point", ns) if ns else pm.find("Point")
            coords_text = find_text(point, "coordinates")
            if not coords_text:
                continue
            parts = coords_text.split(",")
            if len(parts) < 2:
                continue
            try:
                lng = round(float(parts[0].strip()), 7)
                lat = round(float(parts[1].strip()), 7)
            except ValueError:
                continue

            note, address, cid = clean_description(raw_desc)
            if not cid:
                # Deterministic synthetic ID from coordinates + name for stable matching
                cid = str(int(hashlib.sha1(f"{name}:{lat}:{lng}".encode("utf-8")).hexdigest()[:15], 16))
                maps_url = f"https://www.google.com/maps/search/?api=1&query={lat},{lng}"
            else:
                maps_url = f"https://www.google.com/maps?cid={cid}"

            dir_url = f"https://www.google.com/maps/dir/?api=1&destination={lat},{lng}"
            items.append(
                {
                    "name": name,
                    "note": note,
                    "address": address,
                    "layer": layer_name,
                    "lat": lat,
                    "lng": lng,
                    "cid": cid,
                    "ftid": None,
                    "mid": mid,
                    "url": maps_url,
                    "dirUrl": dir_url,
                    "createdAt": None,
                    "updatedAt": None,
                    "parsedDates": parse_dates(note),
                    "parsedCategory": parse_category(note, name),
                    "isBackup": "備選" in note,
                }
            )

    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return {
        "schemaVersion": 2,
        "sourceType": "mymaps-kml",
        "listMeta": {
            "id": mid,
            "title": title,
            "description": description,
            "author": "富元旅遊",
            "count": len(items),
            "createdAt": None,
            "updatedAt": now_iso,
            "url": f"https://www.google.com/maps/d/viewer?mid={mid}",
            "editUrl": f"https://www.google.com/maps/d/edit?mid={mid}",
            "kmlUrl": f"https://www.google.com/maps/d/kml?mid={mid}&forcekml=1",
        },
        "items": items,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync Google My Maps KML to data/gmaps-list.json")
    parser.add_argument("--mid", default=os.environ.get("GMAPS_MYMAPS_ID", DEFAULT_MYMAPS_ID))
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    args = parser.parse_args()

    out_path = Path(args.out)
    kml_text = fetch_mymaps_kml(args.mid)
    payload = parse_kml(kml_text, args.mid)

    # Safety guard: if My Maps KML currently has 0 placemarks (e.g. before initial KML import)
    # and we already have populated places on disk, preserve existing items while updating metadata URL.
    if payload["listMeta"]["count"] == 0 and out_path.exists():
        existing = json.loads(out_path.read_text(encoding="utf-8"))
        if existing.get("items"):
            existing["listMeta"]["id"] = args.mid
            existing["listMeta"]["title"] = payload["listMeta"]["title"]
            existing["listMeta"]["description"] = payload["listMeta"]["description"]
            existing["listMeta"]["url"] = payload["listMeta"]["url"]
            existing["listMeta"]["editUrl"] = payload["listMeta"]["editUrl"]
            existing["listMeta"]["kmlUrl"] = payload["listMeta"]["kmlUrl"]
            out_path.write_text(json.dumps(existing, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            print(
                f"[sync_gmaps_list] My Maps '{payload['listMeta']['title']}' has 0 placemarks yet; "
                f"preserved {len(existing['items'])} existing places and linked My Maps URL -> {out_path}"
            )
            return 0

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"[sync_gmaps_list] Synced {payload['listMeta']['count']} places from Google My Maps "
        f"'{payload['listMeta']['title']}' (mid={args.mid}) -> {out_path}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
