#!/usr/bin/env python3
"""Export data/gmaps-list.json (51 places) into a layered KML file for Google My Maps import."""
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


def pick_layer(item: dict) -> str:
    dates = item.get("parsedDates") or []
    lat = float(item.get("lat") or 0)
    # Group by trip segment (dates first, then latitude fallback)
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
            pm = ET.SubElement(folder, f"{{{KML_NS}}}Placemark")
            ET.SubElement(pm, f"{{{KML_NS}}}name").text = str(it.get("name") or "").strip()

            desc_lines = []
            if it.get("note"):
                desc_lines.append(str(it["note"]).strip())
            if it.get("address"):
                desc_lines.append(f"地址：{it['address']}")
            if it.get("url"):
                desc_lines.append(f"Google Maps：{it['url']}")
            ET.SubElement(pm, f"{{{KML_NS}}}description").text = "\n".join(desc_lines)

            pt = ET.SubElement(pm, f"{{{KML_NS}}}Point")
            ET.SubElement(pt, f"{{{KML_NS}}}coordinates").text = f"{lng},{lat},0"
            total += 1

    raw_xml = ET.tostring(kml, encoding="utf-8")
    pretty_xml = minidom.parseString(raw_xml).toprettyxml(indent="  ", encoding="utf-8")
    OUTPUT_KML.write_bytes(pretty_xml)
    print(f"[export_to_mymaps_kml] Exported {total} places across {sum(1 for v in buckets.values() if v)} layers -> {OUTPUT_KML}")


if __name__ == "__main__":
    main()
