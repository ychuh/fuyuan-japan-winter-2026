#!/usr/bin/env python3
"""Export data/gmaps-list.json into a styled, layered KML file for Google My Maps import.
Includes distinct Google My Maps icons & colors per category (dining, cafe, sight, stay, transit, backup)
plus structured ExtendedData fields (類型, 日期, 備選).
"""
from __future__ import annotations

import json
import xml.etree.ElementTree as ET
from pathlib import Path
from xml.dom import minidom

ROOT = Path(__file__).resolve().parent.parent
INPUT_JSON = ROOT / "data" / "gmaps-list.json"
OUTPUT_KML = ROOT / "data" / "20261207_Japan_Winter_Trip.kml"

KML_NS = "http://www.opengis.net/kml/2.2"
ET.register_namespace("", KML_NS)

# KML color format is aabbggrr
STYLES = {
    "food": {
        "label": "美食餐廳",
        "color": "ff2b63c4",  # warm terracotta (#C4632B)
        "icon": "https://maps.google.com/mapfiles/kml/shapes/dining.png",
    },
    "cafe": {
        "label": "咖啡甜點",
        "color": "ff38689c",  # warm coffee amber (#9C6838)
        "icon": "https://maps.google.com/mapfiles/kml/shapes/coffee.png",
    },
    "sight": {
        "label": "景點",
        "color": "ff6b6e2b",  # pine teal (#2B6E6B)
        "icon": "https://maps.google.com/mapfiles/kml/shapes/camera.png",
    },
    "stay": {
        "label": "住宿溫泉",
        "color": "ff593a16",  # Fuyuan deep azure (#163A59)
        "icon": "https://maps.google.com/mapfiles/kml/shapes/lodging.png",
    },
    "transit": {
        "label": "交通停車",
        "color": "ffa56f1d",  # sky navy (#1D6FA5)
        "icon": "https://maps.google.com/mapfiles/kml/shapes/parking_lot.png",
    },
    "backup": {
        "label": "備選景點",
        "color": "ff59a0c5",  # champagne gold (#C5A059)
        "icon": "https://maps.google.com/mapfiles/kml/shapes/star.png",
    },
}


def classify_style(item: dict) -> str:
    note = str(item.get("note") or "")
    name = str(item.get("name") or "")
    combined = f"{note} {name}"
    cat = item.get("parsedCategory") or "sight"

    if any(k in combined for k in ("☕", "咖啡", "星巴克", "Starbucks", "甜點", "霜淇淋", "ちどり屋", "蘋果派")):
        return "cafe"
    if cat == "food" or any(k in combined for k in ("🍴", "餐廳", "海鮮", "朝市", "炒麵", "烏龍麵", "餺飥", "牛舌", "燒肉", "鰻魚")):
        return "food"
    if cat == "stay" or any(k in combined for k in ("🏨", "住宿", "住一晚", "溫泉", "Onsen")):
        return "stay"
    if any(k in combined for k in ("🚗", "🚉", "停車", "Parking", "機場", "駅", "Station")) and "📍" not in note:
        return "transit"
    if item.get("isBackup"):
        return "backup"
    return "sight"


def pick_layer(item: dict) -> str:
    dates = item.get("parsedDates") or []
    lat = float(item.get("lat") or 0)
    for d in dates:
        try:
            day_num = int(str(d).split("/")[1])
            if 7 <= day_num <= 11:
                return "中部・富士山 (12/7–11)"
            if 12 <= day_num <= 13:
                return "東北・仙台青森 (12/12–13)"
            if 14 <= day_num <= 23:
                return "北海道 (12/14–23)"
        except (IndexError, ValueError):
            pass
    if lat >= 41.2:
        return "北海道 (12/14–23)"
    if lat >= 37.5:
        return "東北・仙台青森 (12/12–13)"
    if item.get("isBackup"):
        return "其他備選據點"
    return "中部・富士山 (12/7–11)"


def main() -> None:
    data = json.loads(INPUT_JSON.read_text(encoding="utf-8"))
    items = data.get("items") or []

    kml = ET.Element(f"{{{KML_NS}}}kml")
    doc = ET.SubElement(kml, f"{{{KML_NS}}}Document")
    ET.SubElement(doc, f"{{{KML_NS}}}name").text = "20261207_Japan_Winter_Trip"
    ET.SubElement(doc, f"{{{KML_NS}}}description").text = (
        "富元旅遊 2026/12/7–12/23 日本冬季行程｜名古屋・富士山・東北・北海道"
    )

    # Emit KML styles for Google My Maps icons & colors
    for key, cfg in STYLES.items():
        st = ET.SubElement(doc, f"{{{KML_NS}}}Style", {"id": f"style-{key}"})
        ist = ET.SubElement(st, f"{{{KML_NS}}}IconStyle")
        ET.SubElement(ist, f"{{{KML_NS}}}color").text = cfg["color"]
        ET.SubElement(ist, f"{{{KML_NS}}}scale").text = "1.1"
        ic = ET.SubElement(ist, f"{{{KML_NS}}}Icon")
        ET.SubElement(ic, f"{{{KML_NS}}}href").text = cfg["icon"]

    layer_order = [
        "中部・富士山 (12/7–11)",
        "東北・仙台青森 (12/12–13)",
        "北海道 (12/14–23)",
        "其他備選據點",
    ]
    buckets: dict[str, list[dict]] = {name: [] for name in layer_order}
    for it in items:
        layer = pick_layer(it)
        buckets.setdefault(layer, []).append(it)

    counts: dict[str, int] = {}
    total = 0
    for layer_name in layer_order:
        layer_items = buckets.get(layer_name) or []
        if not layer_items:
            continue
        folder = ET.SubElement(doc, f"{{{KML_NS}}}Folder")
        ET.SubElement(folder, f"{{{KML_NS}}}name").text = layer_name
        for it in layer_items:
            lat = it.get("lat")
            lng = it.get("lng")
            if lat is None or lng is None:
                continue
            style_key = classify_style(it)
            counts[style_key] = counts.get(style_key, 0) + 1

            pm = ET.SubElement(folder, f"{{{KML_NS}}}Placemark")
            ET.SubElement(pm, f"{{{KML_NS}}}name").text = str(it.get("name") or "").strip()
            ET.SubElement(pm, f"{{{KML_NS}}}styleUrl").text = f"#style-{style_key}"

            desc_lines = []
            if it.get("note"):
                desc_lines.append(str(it["note"]).strip())
            if it.get("address"):
                desc_lines.append(f"地址：{it['address']}")
            if it.get("url"):
                desc_lines.append(f"Google Maps：{it['url']}")
            ET.SubElement(pm, f"{{{KML_NS}}}description").text = "\n".join(desc_lines)

            # ExtendedData so Google My Maps can also style/filter by 類型 or 日期
            ext = ET.SubElement(pm, f"{{{KML_NS}}}ExtendedData")
            ext_fields = [
                ("類型", STYLES[style_key]["label"]),
                ("日期", ", ".join(it.get("parsedDates") or []) or "彈性"),
                ("優先順序", "備選" if it.get("isBackup") else "主行程"),
            ]
            for k, v in ext_fields:
                d_el = ET.SubElement(ext, f"{{{KML_NS}}}Data", {"name": k})
                ET.SubElement(d_el, f"{{{KML_NS}}}value").text = v

            pt = ET.SubElement(pm, f"{{{KML_NS}}}Point")
            ET.SubElement(pt, f"{{{KML_NS}}}coordinates").text = f"{lng},{lat},0"
            total += 1

    raw_xml = ET.tostring(kml, encoding="utf-8")
    pretty_xml = minidom.parseString(raw_xml).toprettyxml(indent="  ", encoding="utf-8")
    OUTPUT_KML.write_bytes(pretty_xml)
    print(f"[export_to_mymaps_kml] Exported {total} styled places: {counts} -> {OUTPUT_KML}")


if __name__ == "__main__":
    main()
