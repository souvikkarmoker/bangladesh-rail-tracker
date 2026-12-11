#!/usr/bin/env python3
"""Extract HOTOSM Bangladesh railway=rail LineStrings from a GeoPackage.

Uses only Python's standard library. The output is reference geometry, not proof
that a line is operational or served by a passenger train.
"""
import argparse
import hashlib
import json
import sqlite3
import struct
import urllib.request
import zipfile
from pathlib import Path

SOURCE_URL = "https://production-raw-data-api.s3.amazonaws.com/ISO3/BGD/railways/hotosm_bgd_railways_osm_gpkg.zip"
SNAPSHOT = "2026-12-01"
EXPECTED_ARCHIVE_SHA256 = "2031c0df3fde4957cd6b6def11c0c160ada68f8b358d36025b5356aaa9f29b08"


def geometry_wkb(blob):
    if not blob or blob[:2] != b"GP":
        raise ValueError("Invalid GeoPackage geometry header")
    flags = blob[3]
    envelope_code = (flags >> 1) & 7
    envelope_bytes = {0: 0, 1: 32, 2: 48, 3: 48, 4: 64, 5: 64, 6: 64, 7: 64}[envelope_code]
    offset = 8 + envelope_bytes
    endian = blob[offset]
    fmt = "<" if endian == 1 else ">"
    geometry_type = struct.unpack(fmt + "I", blob[offset + 1:offset + 5])[0] & 0xFF
    if geometry_type != 2:
        return None
    count = struct.unpack(fmt + "I", blob[offset + 5:offset + 9])[0]
    offset += 9
    coords = []
    for _ in range(count):
        x, y = struct.unpack(fmt + "dd", blob[offset:offset + 16])
        offset += 16
        coords.append([round(x, 7), round(y, 7)])
    return coords


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", help="Local HOTOSM GeoPackage ZIP; downloads snapshot if omitted")
    parser.add_argument("--output", default="data/geo/hotosm-bgd-railway-lines-2026-12-01.geojson")
    parser.add_argument("--allow-new-checksum", action="store_true")
    args = parser.parse_args()

    archive = Path(args.input).read_bytes() if args.input else urllib.request.urlopen(SOURCE_URL, timeout=120).read()
    archive_sha = hashlib.sha256(archive).hexdigest()
    if not args.allow_new_checksum and archive_sha != EXPECTED_ARCHIVE_SHA256:
        raise SystemExit(f"Archive checksum mismatch: {archive_sha}")

    with zipfile.ZipFile(__import__("io").BytesIO(archive)) as zf:
        gpkg = zf.read("railways.gpkg")
    db = sqlite3.connect(":memory:")
    db.deserialize(gpkg)
    rows = db.execute(
        "SELECT fid, geom, id, name, name_en, name_bn, railway, source, adm1_name, adm2_name "
        "FROM railways WHERE railway = 'rail' ORDER BY fid"
    ).fetchall()

    features, invalid, duplicate_ids = [], [], []
    coordinate_count = 0
    seen_ids = set()
    for row in rows:
        fid, blob, osm_id, name, name_en, name_bn, railway, source, division, district = row
        coords = geometry_wkb(blob)
        if coords is None:
            continue
        valid = len(coords) >= 2 and len({(p[0], p[1]) for p in coords}) >= 2
        valid = valid and all(87.5 <= x <= 93.2 and 20.0 <= y <= 27.0 for x, y in coords)
        feature_id = osm_id or str(fid)
        if feature_id in seen_ids:
            duplicate_ids.append(feature_id)
            continue
        if not valid:
            invalid.append(feature_id)
            continue
        seen_ids.add(feature_id)
        coordinate_count += len(coords)
        features.append({
            "type": "Feature",
            "id": feature_id,
            "geometry": {"type": "LineString", "coordinates": coords},
            "properties": {
                "osm_id": osm_id, "name": name, "name_en": name_en, "name_bn": name_bn,
                "railway": railway, "source": source, "division": division, "district": district,
            },
        })

    if invalid:
        raise SystemExit(f"Invalid features: {invalid[:10]}")
    if not features:
        raise SystemExit("No railway LineString features extracted")

    collection = {
        "type": "FeatureCollection",
        "name": "HOTOSM Bangladesh railway=rail LineStrings",
        "license": "Open Database License (ODbL) 1.0",
        "source": "OpenStreetMap contributors via HOTOSM / OEX export",
        "source_url": "https://data.humdata.org/dataset/hotosm_bgd_railways",
        "snapshot_date": SNAPSHOT,
        "source_archive_sha256": archive_sha,
        "attribution": (
            "© OpenStreetMap contributors. HOTOSM Bangladesh Railways, snapshot 2026-12-01, "
            "ODbL 1.0. Changes made: railway=rail LineString features extracted from the "
            "GeoPackage and normalized to RFC 7946 GeoJSON."
        ),
        "data_status": (
            "Community-mapped reference geometry only; not verified for operational status, "
            "passenger service, track condition, or timetable/train-route matching."
        ),
        "feature_count": len(features),
        "coordinate_count": coordinate_count,
        "features": features,
    }
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(collection, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(json.dumps({
        "output": str(output), "archive_sha256": archive_sha, "features": len(features),
        "coordinates": coordinate_count, "duplicate_ids_skipped": len(duplicate_ids), "invalid": len(invalid),
        "output_sha256": hashlib.sha256(output.read_bytes()).hexdigest(),
    }, indent=2))


if __name__ == "__main__":
    main()
